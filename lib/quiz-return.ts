import type { SupabaseClient } from '@supabase/supabase-js';

// Lien de retour personnel (migration 118) : …/quiz#r-JETON. Le jeton est tiré au hasard dans le navigateur, pour que le
// bouton WhatsApp soit un vrai lien dès l'affichage ; la porte /api/quiz/return n'en garde que l'empreinte.
// Un joueur sans e-mail reçoit alors une adresse technique, jamais montrée ni utilisée pour écrire : il reste « sans e-mail ».
export const TECH_EMAIL_DOMAIN = 'players.statlasresearch.com';
export const isTechEmail = (email?: string | null) => !!email && email.toLowerCase().endsWith(`@${TECH_EMAIL_DOMAIN}`);
export const RETURN_HASH = /^#r-([A-Za-z0-9_-]{43})$/;
const KEY = 'statlas-quiz-return';

type Kept = { u: string; t: string; ok: boolean };
const read = (): Kept | null => { try { const k = JSON.parse(window.localStorage.getItem(KEY) ?? 'null'); return k && typeof k.u === 'string' && /^[A-Za-z0-9_-]{43}$/.test(k.t) ? k : null; } catch { return null; } };
const write = (k: Kept) => { try { window.localStorage.setItem(KEY, JSON.stringify(k)); } catch { /* sans stockage : un nouveau lien à chaque fois */ } };

// Le jeton de ce joueur sur cet appareil : le même d'une fois sur l'autre, pour que l'ancien message reste le bon.
export function returnToken(userId: string): string {
  const kept = read();
  if (kept && kept.u === userId) return kept.t;
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  let s = '';
  bytes.forEach((b) => { s += String.fromCharCode(b); });
  const t = window.btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  write({ u: userId, t, ok: false });
  return t;
}
export const returnRegistered = (userId: string) => { const k = read(); return !!k && k.u === userId && k.ok; };
export const returnLinkOf = (token: string) => `${window.location.origin}/quiz#r-${token}`;

const call = (body: unknown, bearer?: string) => fetch('/api/quiz/return', {
  method: 'POST', keepalive: true, cache: 'no-store',
  headers: { 'content-type': 'application/json', ...(bearer ? { authorization: `Bearer ${bearer}` } : {}) },
  body: JSON.stringify(body),
});

// Fait connaître le lien à la base. Part au moment où le joueur touche le bouton, sans retarder l'ouverture de WhatsApp.
export async function registerReturn(userId: string, token: string, accessToken: string): Promise<boolean> {
  try {
    const res = await call({ action: 'new', token }, accessToken);
    if (res.ok) write({ u: userId, t: token, ok: true });
    return res.ok;
  } catch { return false; }
}

export type ReturnPeek = { id: string; username: string };
// À qui est ce lien ? null : lien inconnu ou éteint ; undefined : panne.
export async function peekReturn(token: string): Promise<ReturnPeek | null | undefined> {
  try {
    const res = await call({ action: 'peek', token });
    if (res.status === 404) return null;
    return res.ok ? ((await res.json()) as ReturnPeek) : undefined;
  } catch { return undefined; }
}

// Rouvre la session du joueur sur cet appareil.
export async function openReturn(sb: SupabaseClient, token: string): Promise<'ok' | 'gone' | 'error'> {
  try {
    const res = await call({ action: 'open', token });
    if (res.status === 404) return 'gone';
    if (!res.ok) return 'error';
    const s = (await res.json()) as { access_token: string; refresh_token: string; id: string };
    const { error } = await sb.auth.setSession({ access_token: s.access_token, refresh_token: s.refresh_token });
    if (error) return 'error';
    write({ u: s.id, t: token, ok: true });
    return 'ok';
  } catch { return 'error'; }
}
