'use client';

import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { challengeLink } from '@/components/quiz/QuizRematch';
import { trackStep } from '@/lib/quiz-funnel';
import { QUIZ_FREE_UI, fillFree } from '@/lib/quiz-free-i18n';
import { QUIZ_FRIEND_UI } from '@/lib/quiz-friend-i18n';
import type { QuizLang } from '@/lib/quiz-i18n';
import { QUIZ_SHEET_UI } from '@/lib/quiz-sheet-i18n';

// Fenêtre « Défier un ami » (28 déc. 2026, maquette validée par Clem). L'ami joue les cinq questions que le joueur vient de jouer.
// Règles : après une victoire à partir de la 4e partie, sinon à la 6e ; jamais avec « Garder mon score » de la 3e partie.
// Fermée ou utilisée : elle revient au plus tôt dix parties plus loin ; fermée trois fois : plus jamais.
const KEY = 'statlas-quiz-friend';
const read = (): { next: number; no: number } => { try { const v = JSON.parse(window.localStorage.getItem(KEY) ?? '{}'); return { next: Number(v.next) || 0, no: Number(v.no) || 0 }; } catch { return { next: 0, no: 0 }; } };
export const friendSheetDue = (games: number, won: boolean) => { const s = read(); return s.no < 3 && games >= s.next && (won ? games >= 4 : games >= 6); };

const primary = 'inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-6 text-[15.5px] font-semibold text-white hover:opacity-90';
const secondary = 'inline-flex h-12 flex-1 items-center justify-center rounded-lg border border-borderStrong bg-panel px-3 text-[14.5px] font-medium text-text hover:border-text';

export default function FriendSheet({ lang, sb, gameId, games, score, of, won, onClose }: { lang: QuizLang; sb: SupabaseClient | null; gameId: string; games: number; score: number; of: number; won: boolean; onClose: () => void }) {
  const s = QUIZ_SHEET_UI[lang], fr = QUIZ_FRIEND_UI[lang];
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const used = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  // Le lien est prêt avant d'ouvrir la fenêtre : un partage doit partir dans le geste du joueur, sans attendre la base.
  useEffect(() => {
    let off = false;
    setCanShare(typeof navigator.share === 'function');
    sb?.rpc('quiz_challenge_from', { p_game: gameId }).then(({ data }) => { if (off) return; if (data?.code) { setCode(data.code); trackStep(sb, 'f_shown'); } else onClose(); });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId]);
  const close = () => {
    const was = read();
    try { window.localStorage.setItem(KEY, JSON.stringify({ next: games + 10, no: was.no + (used.current ? 0 : 1) })); } catch { /* sans stockage : elle pourra revenir */ }
    onClose();
  };
  useEffect(() => {
    if (!code) return;
    const back = document.activeElement as HTMLElement | null;
    box.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab' || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>('button, a[href]')], first = all[0], last = all[all.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    const o = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.documentElement.style.overflow = o; back?.focus?.({ preventScroll: true }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);
  if (!code) return null;
  const link = challengeLink(code);
  const text = fillFree(s.share, { s: String(score), n: String(of), l: link });
  const sent = () => { used.current = true; trackStep(sb, 'f_sent'); };
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 sm:items-center sm:p-6" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="friend-sheet-title" tabIndex={-1} className="max-h-full w-full max-w-md overflow-y-auto rounded-t-2xl bg-panel p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] outline-none sm:rounded-2xl" data-testid="friend-sheet">
        <div className="flex items-start gap-3">
          <h2 id="friend-sheet-title" className="min-w-0 flex-1 font-serif text-[23px] font-semibold leading-snug text-text">{won ? fillFree(s.won, { s: String(score), n: String(of) }) : s.other}</h2>
          <button type="button" onClick={close} aria-label={s.close} className="-mr-2 -mt-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-textSecondary hover:text-text" data-testid="friend-close">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <p className="mt-1.5 text-[15px] leading-relaxed text-textSecondary">{s.text}</p>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" onClick={sent} className={primary + ' mt-4'} data-testid="friend-whatsapp">{fr.whatsapp}</a>
        <div className="mt-2.5 flex gap-2.5">
          <button type="button" onClick={async () => { sent(); try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); } }} className={secondary} data-testid="friend-copy">{copied ? fr.copied : fr.copy}</button>
          {canShare && <button type="button" onClick={() => { sent(); navigator.share({ text }).catch(() => {}); }} className={secondary} data-testid="friend-share">{fr.share}</button>}
        </div>
        <p aria-live="polite" className="sr-only">{copied ? fr.copied : ''}</p>
        <p className="mt-3 select-text break-words rounded-lg border border-border bg-panel2 px-3 py-2.5 text-[13.5px] leading-snug text-textSecondary">{text}</p>
        <button type="button" onClick={close} className="mx-auto mt-1.5 flex h-11 items-center px-4 text-[14.5px] font-medium text-textSecondary hover:text-text" data-testid="friend-later">{QUIZ_FREE_UI[lang].notNow}</button>
      </div>
    </div>
  );
}
