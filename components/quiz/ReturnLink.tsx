'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { QuizLang } from '@/lib/quiz-i18n';
import { QUIZ_RETURN_UI, fillReturn } from '@/lib/quiz-return-i18n';
import { RETURN_HASH, openReturn, peekReturn, registerReturn, returnLinkOf, returnToken, type ReturnPeek } from '@/lib/quiz-return';
import { trackStep } from '@/lib/quiz-funnel';
import { KeepScore } from '@/components/quiz/FreePlay';

const primary = 'inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-lg bg-accent px-4 py-2.5 text-center text-[16px] font-semibold text-white hover:opacity-90';
const secondary = 'inline-flex min-h-[46px] w-full items-center justify-center rounded-lg border border-borderStrong bg-panel px-4 py-2 text-center text-[15px] font-medium text-text disabled:opacity-60';
const SENT_KEY = 'statlas-quiz-return-sent';

const Bubble = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.2A8.5 8.5 0 1 1 21 11.5z" />
  </svg>
);

// Le bouton « M'envoyer mon lien sur WhatsApp ». C'est un vrai lien dès l'affichage (le jeton est tiré dans le navigateur) :
// WhatsApp s'ouvre au toucher, pendant que le lien est enregistré auprès de la base.
function useReturnLink(sb: SupabaseClient | null, userId: string) {
  const [token] = useState(() => returnToken(userId));
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'fail'>('idle');
  const access = useRef<string | null>(null);
  const tries = useRef(0);
  const register = async () => {
    if (!sb) return;
    setState('busy');
    if (!access.current) access.current = (await sb.auth.getSession()).data.session?.access_token ?? null;
    const ok = !!access.current && (await registerReturn(userId, token, access.current));
    if (ok) { setState('ok'); sb.auth.refreshSession().then(() => undefined, () => undefined); return; }
    // Le message est peut-être déjà parti : on réessaie sans rien demander, pour que le lien envoyé marche.
    if (tries.current < 2) { tries.current += 1; setTimeout(register, tries.current * 2500); } else setState('fail');
  };
  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => { access.current = data.session?.access_token ?? null; });
    // Un envoi précédent n'a pas pu être enregistré (réseau coupé) : on le rattrape.
    let sent = false;
    try { sent = window.localStorage.getItem(SENT_KEY) === token; } catch { sent = false; }
    if (sent) register();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sb]);
  const tapped = () => {
    trackStep(sb, 'w_sent');
    try { window.localStorage.setItem(SENT_KEY, token); } catch { /* le lien est enregistré tout de suite de toute façon */ }
    tries.current = 0;
    register();
  };
  const href = (message: string) => `https://wa.me/?text=${encodeURIComponent(`${message}\n${returnLinkOf(token)}`)}`;
  return { state, tapped, href };
}

export function ReturnCard({ lang, sb, userId, compact = false, onSaved, onLater }: { lang: QuizLang; sb: SupabaseClient | null; userId: string; compact?: boolean; onSaved?: () => void; onLater?: () => void }) {
  const t = QUIZ_RETURN_UI[lang];
  const { state, tapped, href } = useReturnLink(sb, userId);
  const [mail, setMail] = useState(false);
  useEffect(() => { if (!compact) trackStep(sb, 'w_shown'); }, [sb, compact]);
  if (mail) return <KeepScore lang={lang} sb={sb} open onSaved={onSaved} onNotNow={() => setMail(false)} />;
  const button = (
    <a href={href(t.message)} target="_blank" rel="noopener noreferrer" onClick={tapped} className={compact ? secondary : primary} data-testid="return-whatsapp"><Bubble />{t.send}</a>
  );
  const status = (
    <>
      {state === 'ok' && <p role="status" className="mt-3 rounded-lg border border-green bg-[#E8F5EE] px-3 py-2.5 text-[14.5px] text-text" data-testid="return-ready">{t.ready}</p>}
      {state === 'fail' && <p role="alert" className="mt-3 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14.5px] text-red" data-testid="return-fail">{t.eLink}</p>}
    </>
  );
  if (compact) return <div className="mt-4" data-testid="return-compact">{button}{status}<p className="mt-2 text-[13px] leading-snug text-textMuted">{t.note}</p></div>;
  return (
    <section className="mt-5 rounded-xl border-2 border-accent bg-panel p-4 sm:p-6" data-testid="return-card">
      <h3 className="font-serif text-[22px] font-semibold leading-tight text-text sm:text-[24px]">{t.title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-textSecondary">{t.lead}</p>
      <div className="mt-4 flex flex-col gap-2.5">
        {button}
        <button type="button" onClick={() => setMail(true)} className={secondary} data-testid="return-mail">{t.byMail}</button>
        {onLater && <button type="button" onClick={onLater} className="min-h-[44px] text-[15px] font-medium text-textSecondary underline" data-testid="return-later">{t.later}</button>}
      </div>
      {status}
      <p className="mt-3 text-[13px] leading-snug text-textMuted">{t.note}</p>
    </section>
  );
}

// L'arrivée par un lien de retour (…/quiz#r-JETON). Le jeton est retiré de l'adresse aussitôt lu.
// Joueur déjà présent sur l'appareil : on demande avant de changer. Sinon la session s'ouvre toute seule.
export function ReturnArrival({ lang, sb, ready, user, current, onPending }: {
  lang: QuizLang; sb: SupabaseClient | null; ready: boolean; user: User | null; current: string | null | undefined; onPending: (on: boolean) => void;
}) {
  const t = QUIZ_RETURN_UI[lang];
  const [token, setToken] = useState<string | null>(null);
  const [st, setSt] = useState<'idle' | 'wait' | 'ask' | 'opening' | 'back' | 'gone' | 'error'>('idle');
  const [peek, setPeek] = useState<ReturnPeek | null>(null);
  const working = useRef(false);
  useLayoutEffect(() => {
    const read = () => {
      const m = window.location.hash.match(RETURN_HASH);
      if (!m) return;
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      working.current = false;
      setToken(m[1]);
      setPeek(null);
      setSt('wait');
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const pending = st === 'wait' || st === 'opening';
  useEffect(() => { onPending(pending); return () => onPending(false); }, [pending, onPending]);
  const open = async (tok: string) => {
    if (!sb) return;
    setSt('opening');
    const r = await openReturn(sb, tok);
    if (r === 'ok') trackStep(sb, 'w_back');
    setSt(r === 'ok' ? 'back' : r);
  };
  useEffect(() => {
    if (st !== 'wait' || !ready || !sb || !token || working.current) return;
    // Un joueur est connecté : on attend de savoir qui, pour ne pas le remplacer sans demander.
    if (user && current === undefined) return;
    working.current = true;
    (async () => {
      const p = await peekReturn(token);
      if (p === null) return setSt('gone');
      if (p === undefined) return setSt('error');
      setPeek(p);
      if (user && p.id === user.id) return setSt('back');
      if (user && current) return setSt('ask');
      await open(token);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, ready, sb, token, user, current]);

  if (st === 'back' && peek) return (
    <div role="status" className="mb-4 rounded-lg border border-green bg-[#E8F5EE] px-3.5 py-3" data-testid="return-back">
      <p className="font-serif text-[20px] font-semibold leading-tight text-text">{fillReturn(t.back, { name: peek.username })}</p>
      <p className="mt-1 text-[14.5px] leading-snug text-textSecondary">{t.backLead}</p>
    </div>
  );
  if (st === 'gone' || st === 'error') return <p role="alert" className="mb-4 rounded-lg bg-[#FBE9E7] px-3 py-2.5 text-[14.5px] text-red" data-testid={`return-${st}`}>{st === 'gone' ? t.gone : t.eOpen}</p>;
  if (st === 'ask' && peek && token) return (
    <section className="mb-4 rounded-xl border-2 border-accent bg-panel p-4 sm:p-6" data-testid="return-ask">
      <h3 className="font-serif text-[22px] font-semibold leading-tight text-text">{fillReturn(t.askTitle, { name: peek.username })}</h3>
      <p className="mt-2 text-[15px] text-textSecondary">{fillReturn(t.askLead, { current: current ?? '' })}</p>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <button type="button" onClick={() => open(token)} className={primary + ' sm:w-auto'} data-testid="return-yes">{fillReturn(t.askYes, { name: peek.username })}</button>
        <button type="button" onClick={() => setSt('idle')} className={secondary + ' sm:w-auto'} data-testid="return-no">{fillReturn(t.askNo, { current: current ?? '' })}</button>
      </div>
    </section>
  );
  return null;
}

export const ReturnWait = ({ lang }: { lang: QuizLang }) => (
  <p role="status" aria-busy="true" className="rounded-xl border-2 border-accent bg-panel p-5 text-[15.5px] text-textSecondary" data-testid="return-wait">{QUIZ_RETURN_UI[lang].opening}</p>
);
