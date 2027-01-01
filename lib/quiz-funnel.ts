import type { SupabaseClient } from '@supabase/supabase-js';
import { sourceOf } from '@/lib/visits';

// Où les visiteurs sans compte s'arrêtent avant de jouer (migration 100). Totaux anonymes par jour, provenance et pays.
// view : écran de départ vu ; tap : bouton touché, formulaire bien rempli ; form : formulaire refusé (champ vide, pseudo pris) ;
// check : test anti-robot non passé ; error : panne ; start / finish : première partie commencée / finie ; again : une deuxième.
export type FunnelStep = 'view' | 'tap' | 'form' | 'check' | 'error' | 'start' | 'finish' | 'again'
  // Défi entre amis (migration 104) : fenêtre montrée, partage touché, lien ouvert par un ami, défi relevé.
  | 'f_shown' | 'f_sent' | 'f_open' | 'f_join'
  // Fenêtres de félicitations (migration 113) : classement, cap du joueur, bouton de partage touché.
  | 'c_rank' | 'c_mile' | 'c_share'
  // Lien de retour par WhatsApp (migration 118) : encadré montré, bouton touché, joueur rentré par son lien.
  | 'w_shown' | 'w_sent' | 'w_back';

const sent = new Set<FunnelStep>();

// L'étiquette du lien d'arrivée, même si le visiteur est passé par l'accueil avant le jeu :
// adresse de la page ouverte en premier, sinon celle de la page du site d'où il vient.
function landing(): string {
  const tagOf = (url: string) => {
    try {
      const u = new URL(url);
      return u.host === window.location.host ? u.searchParams.get('utm_source') : null;
    } catch { return null; }
  };
  const tag = tagOf(performance.getEntriesByType?.('navigation')[0]?.name ?? '') ?? tagOf(window.location.href) ?? tagOf(document.referrer);
  return sourceOf(document.referrer, tag, window.location.host, true);
}

// Chaque étape est comptée une fois par ouverture du site, et seulement pour qui a vu l'écran de départ des visiteurs.
export function trackStep(sb: SupabaseClient | null, step: FunnelStep) {
  if (!sb || sent.has(step)) return;
  // Toucher le bouton prouve que l'écran de départ a été vu ; les étapes suivantes ne comptent que pour ces visiteurs.
  if (step === 'tap' || step === 'form') trackStep(sb, 'view');
  else if (step !== 'view' && !step.startsWith('f_') && !step.startsWith('c_') && !step.startsWith('w_') && !sent.has('view')) return;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return;
  sent.add(step);
  // Un comptage manqué ne doit jamais gêner le joueur.
  sb.rpc('quiz_step', { p_step: step, p_source: landing() }).then(() => undefined, () => undefined);
}
