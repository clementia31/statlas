'use client';

import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { QuizInvite, QuizRematch } from '@/lib/quiz';
import { countryName, type QuizLang } from '@/lib/quiz-i18n';
import { QUIZ_REMATCH_UI } from '@/lib/quiz-rematch-i18n';
import { QUIZ_FRIEND_UI } from '@/lib/quiz-friend-i18n';

// Revanche (migration 075, maquette validée par Clem le 21 déc. 2026). Toujours en différé : celui qui la demande joue
// tout de suite cinq nouvelles questions, l'adversaire les reçoit à sa prochaine visite, accepte ou refuse.
// Rien n'est lu en plus : l'état arrive avec le bilan du joueur (get_my_quiz_score).
const primary = 'inline-flex h-12 items-center justify-center rounded-lg bg-accent px-6 text-[15.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60';
const secondary = 'inline-flex h-11 items-center justify-center rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium text-text hover:border-text disabled:opacity-60';
const SEEN_KEY = 'statlas-quiz-rematch-seen';

function readSeen(): string[] {
  try { return JSON.parse(window.localStorage.getItem(SEEN_KEY) ?? '[]') as string[]; } catch { return []; }
}

// Après un duel contre un vrai joueur : proposer la revanche. onPlay lance la partie (cinq nouvelles questions).
export function RematchAfter({ sb, lang, rematch, onPlay }: { sb: SupabaseClient | null; lang: QuizLang; rematch: QuizRematch | null | undefined; onPlay: () => void }) {
  const t = QUIZ_REMATCH_UI[lang];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const a = rematch?.after;
  if (!a) return null;
  if (a.pending) return <p className="mt-5 rounded-lg border border-border bg-panel2 px-4 py-3 text-[15px] text-textSecondary" data-testid="rematch-sent">{t.sent(a.name)}</p>;
  const ask = async () => {
    if (!sb || busy) return;
    setBusy(true);
    setError('');
    const { error: err } = await sb.rpc('quiz_rematch_ask', { p_duel: a.duel });
    setBusy(false);
    if (err) return setError(t.failed);
    onPlay();
  };
  return (
    <div className="mt-5 rounded-lg border border-border bg-panel2 px-4 py-3.5" data-testid="rematch-after">
      <p className="flex items-center gap-2 text-[14.5px] text-textSecondary">
        {a.online && <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-green" />}
        <span data-testid="rematch-presence">{a.online ? t.online(a.name) : t.later(a.name)}</span>
      </p>
      <button type="button" onClick={ask} disabled={busy} className={`mt-3 ${primary}`} data-testid="rematch-ask">{t.ask(a.name)}</button>
      <p className="mt-2 text-[13.5px] text-textMuted">{t.askNote(a.name)}</p>
      <p aria-live="polite" className="text-[14px] text-red">{error}</p>
    </div>
  );
}

// Ce qui attend le joueur : revanches qu'on lui demande, refus et résultats de celles qu'il a demandées.
export function RematchInbox({ sb, lang, rematch, onPlay, onChange }: {
  sb: SupabaseClient | null; lang: QuizLang; rematch: QuizRematch | null | undefined; onPlay: () => void; onChange?: () => void;
}) {
  const t = QUIZ_REMATCH_UI[lang];
  const [seen, setSeen] = useState<string[]>([]);
  const [gone, setGone] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { setSeen(readSeen()); }, []);
  if (!rematch) return null;
  const dismiss = (key: string) => {
    const next = [...seen, key].slice(-60);
    setSeen(next);
    try { window.localStorage.setItem(SEEN_KEY, JSON.stringify(next)); } catch { /* navigation privée : la note reviendra, sans gravité */ }
  };
  const incoming = rematch.incoming.filter((r) => !gone.includes(r.duel));
  const declined = rematch.declined.filter((r) => !seen.includes(`d:${r.duel}`));
  const played = rematch.played.filter((r) => !seen.includes(`p:${r.duel}`));
  const waiting = rematch.waiting.filter((r) => r.duel !== rematch.after?.duel);
  const ft = QUIZ_FRIEND_UI[lang];
  const friends = (rematch.friends ?? []).filter((r) => !seen.includes(`f:${r.duel}`));
  if (!incoming.length && !declined.length && !played.length && !waiting.length && !friends.length) return null;
  const accept = async (duel: string) => {
    if (!sb || busy) return;
    setBusy(true);
    setError('');
    const { error: err } = await sb.rpc('quiz_rematch_accept', { p_duel: duel });
    setBusy(false);
    if (err) return setError(t.failed);
    onPlay();
  };
  const decline = async (duel: string) => {
    if (!sb || busy) return;
    setBusy(true);
    await sb.rpc('quiz_rematch_decline', { p_duel: duel });
    setBusy(false);
    setGone((g) => [...g, duel]);
    onChange?.();
  };
  const note = 'flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-panel2 px-4 py-2.5 text-[15px]';
  return (
    <div className="mt-5 space-y-2.5" data-testid="rematch-inbox">
      {incoming.map((r) => (
        <div key={r.duel} className="rounded-lg border border-accent bg-panel2 px-4 py-3.5" data-testid="rematch-incoming">
          <p className="text-[15.5px] font-semibold text-text">{t.incoming(r.name, countryName(r.iso, lang, r.country))}</p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button type="button" onClick={() => accept(r.duel)} disabled={busy} className={primary} data-testid="rematch-accept">{t.accept}</button>
            <button type="button" onClick={() => decline(r.duel)} disabled={busy} className={secondary + ' h-12'} data-testid="rematch-decline">{t.decline}</button>
          </div>
          <p className="mt-2 text-[13.5px] text-textMuted">{t.incomingNote(r.name)}</p>
        </div>
      ))}
      {played.map((r) => (
        <div key={r.duel} className={note} data-testid="rematch-played">
          <span>{(r.result === 'won' ? t.won : r.result === 'lost' ? t.lost : t.tie)(r.name, r.you, r.them)}</span>
          <button type="button" onClick={() => dismiss(`p:${r.duel}`)} className={secondary}>{t.ok}</button>
        </div>
      ))}
      {friends.map((r) => (
        <div key={r.duel} className={note} data-testid="friend-played">
          <span>{(r.result === 'won' ? ft.pWon : r.result === 'lost' ? ft.pLost : ft.pTie)(r.name, r.you, r.them)}</span>
          <button type="button" onClick={() => dismiss(`f:${r.duel}`)} className={secondary}>{t.ok}</button>
        </div>
      ))}
      {declined.map((r) => (
        <div key={r.duel} className={note} data-testid="rematch-declined">
          <span>{t.declined(r.name)}</span>
          <button type="button" onClick={() => dismiss(`d:${r.duel}`)} className={secondary}>{t.ok}</button>
        </div>
      ))}
      {waiting.map((r) => (
        <p key={r.duel} className="rounded-lg border border-border bg-panel2 px-4 py-2.5 text-[15px] text-textSecondary" data-testid="rematch-waiting">{t.sent(r.name)}</p>
      ))}
      <p aria-live="polite" className="text-[14px] text-red">{error}</p>
    </div>
  );
}

export const CHALLENGE_KEY = 'statlas-quiz-challenge';

// Lien d'un défi entre amis, sous l'adresse du jeu : …/quiz#d-CODE.
export function challengeLink(code: string): string {
  // « utm_source=friend » : la visite de l'ami est comptée à part dans le tableau de suivi (31 déc. 2026).
  return `${window.location.origin}/quiz?utm_source=friend#d-${code}`;
}

// Après la partie du défieur : le lien à envoyer (maquette validée par Clem le 22 déc. 2026).
export function ChallengeReady({ lang, code }: { lang: QuizLang; code: string | null | undefined }) {
  const t = QUIZ_FRIEND_UI[lang];
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => { setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function'); }, []);
  // undefined : le bilan n'est pas encore arrivé ; null : la partie n'a pas donné de lien (rien à montrer).
  if (code === undefined) return <p className="mt-5 rounded-lg border border-border bg-panel2 px-4 py-3 text-[15px] text-textSecondary" data-testid="challenge-preparing">{t.preparing}</p>;
  if (!code) return null;
  const link = challengeLink(code);
  const text = t.shareText(link);
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); }
  };
  return (
    <div className="mt-5 rounded-lg border border-accent bg-panel2 px-4 py-3.5" data-testid="challenge-ready">
      <p className="text-[16px] font-semibold text-text">{t.readyTitle}</p>
      <p className="mt-2 select-all break-all rounded-md border border-border bg-panel px-3 py-2 font-mono text-[13px] text-text" data-testid="challenge-link">{link}</p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <button type="button" onClick={copy} className={primary} data-testid="challenge-copy">{copied ? t.copied : t.copy}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={secondary + ' h-12'} data-testid="challenge-whatsapp">{t.whatsapp}</a>
        {canShare && <button type="button" onClick={() => { navigator.share({ text }).catch(() => {}); }} className={secondary + ' h-12'}>{t.share}</button>}
      </div>
      <p aria-live="polite" className="sr-only">{copied ? t.copied : ''}</p>
      <p className="mt-2 text-[13.5px] text-textMuted">{t.readyNote}</p>
    </div>
  );
}

// Celui qui ouvre un lien de défi : qui le défie, et le bouton pour le relever. onTake s'occupe de la connexion si besoin.
export function ChallengeInvite({ lang, invite, busy, error, onTake, onDismiss }: {
  lang: QuizLang; invite: QuizInvite; busy: boolean; error: string; onTake: () => void; onDismiss: () => void;
}) {
  const t = QUIZ_FRIEND_UI[lang];
  if (invite.played) return null;
  const closed = !invite.open || invite.mine === true;
  return (
    <div className="mb-4 rounded-lg border border-accent bg-panel2 px-4 py-3.5" data-testid="challenge-invite">
      <p className="text-[15.5px] font-semibold text-text">{invite.mine === true ? t.own : !invite.open ? t.closed : t.invite(invite.name, countryName(invite.iso, lang, invite.country))}</p>
      {!closed && <p className="mt-1 text-[14px] text-textSecondary">{t.inviteNote}</p>}
      <div className="mt-3 flex flex-wrap gap-2.5">
        {!closed && <button type="button" onClick={onTake} disabled={busy} className={primary} data-testid="challenge-take">{t.take}</button>}
        <button type="button" onClick={onDismiss} className={secondary + ' h-12'} data-testid="challenge-dismiss">{closed ? QUIZ_REMATCH_UI[lang].ok : t.later}</button>
      </div>
      <p aria-live="polite" className="text-[14px] text-red">{error}</p>
    </div>
  );
}
