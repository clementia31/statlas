'use client';

import { useEffect, useRef } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { trackStep } from '@/lib/quiz-funnel';
import ShareImage, { SHARE_SITE, shareLink } from '@/components/quiz/ShareImage';
import { QUIZ_BOARD_UI } from '@/lib/quiz-board-i18n';
import { fillFree } from '@/lib/quiz-free-i18n';
import { QUIZ_FRIEND_UI } from '@/lib/quiz-friend-i18n';
import { countryName, localeOf, type QuizLang } from '@/lib/quiz-i18n';
import { drawRankCard, MEDAL, type RankCard } from '@/lib/quiz-rank-card';
import { QUIZ_RACE_UI } from '@/lib/quiz-race-i18n';
import { QUIZ_RANK_UI, type Milestone, type RankEvent } from '@/lib/quiz-rank-i18n';
import { QUIZ_SHEET_UI } from '@/lib/quiz-sheet-i18n';
import { flagEmoji, type QuizBoard } from '@/lib/quiz';

// Fenêtre de félicitations du classement des joueurs (29 déc. 2026, maquette validée par Clem) : entrée dans le Top 100, 50, 10 ou
// sur le podium, tout changement de place dans les trois premiers, dix places gagnées. Une seule par partie (lib/quiz-rank-i18n.ts).
const primary = 'inline-flex h-[52px] w-full items-center justify-center rounded-lg bg-accent px-5 text-center text-[15.5px] font-semibold leading-tight text-white hover:opacity-90';
const secondary = 'inline-flex h-12 min-w-0 flex-1 items-center justify-center rounded-lg border border-borderStrong bg-panel px-3 text-center text-[14.5px] font-medium leading-tight text-text hover:bg-panel2';

function Medal({ n }: { n: 1 | 2 | 3 }) {
  const [outer, inner, ink] = MEDAL[n];
  return (
    <svg viewBox="0 0 120 140" className="h-[112px] w-[96px] sm:h-[130px] sm:w-[112px]" aria-hidden="true">
      <path d="M38 4h20l8 40H50z" fill="#1F4FD1" /><path d="M82 4H62l-8 40h16z" fill="#163A9C" />
      <circle cx="60" cy="88" r="46" fill={outer} /><circle cx="60" cy="88" r="40" fill={inner} /><circle cx="60" cy="88" r="33" fill="none" stroke={outer} strokeWidth="2" />
      <text x="60" y="104" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="46" fill={ink}>{n}</text>
    </svg>
  );
}
function Badge({ top, big, green }: { top: string; big: string; green: boolean }) {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24 sm:h-28 sm:w-28" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill={green ? '#1F6B3A' : '#1F4FD1'} /><circle cx="60" cy="60" r="47" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.6" />
      {top && <text x="60" y="48" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="17" letterSpacing="2" fill="#FFFFFF">{top}</text>}
      <text x="60" y={top ? 86 : 74} textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="40" fill="#FFFFFF">{big}</text>
    </svg>
  );
}

export default function RankSheet({ lang, event, board, mile, facts, who, again, sb, onAgain, onClose }: { lang: QuizLang; event?: RankEvent | null; board?: QuizBoard | null; mile?: Milestone | null; facts?: [string, string][]; who: { username: string; iso: string; country: string }; again: string; sb: SupabaseClient | null; onAgain: () => void; onClose: () => void }) {
  const t = QUIZ_RANK_UI[lang], bt = QUIZ_BOARD_UI[lang], fr = QUIZ_FRIEND_UI[lang];
  const nf = new Intl.NumberFormat(localeOf(lang));
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    trackStep(sb, event ? 'c_rank' : 'c_mile');
    const back = document.activeElement as HTMLElement | null;
    box.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('[data-testid=share-preview]')) return; // l'image à partager est ouverte par-dessus : elle gère ses touches
      if (e.key === 'Escape') return onClose();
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
  }, []);

  const cName = countryName(who.iso, lang, who.country);
  const no = (n: number) => fillFree(t.no, { n: nf.format(n) });
  const kind = event ? event.kind : 'mile';
  let title: string, text: string, tag = t.tag, medal: 1 | 2 | 3 | null = null, badge: [string, string] | null = null, tiles: [string, string][], card: RankCard, shareText: string;
  if (event && board) {
    const { rank, from, tier } = event;
    const v = { n: nf.format(kind === 'top' ? tier : rank), t: nf.format(board.world_players), k: nf.format(from - rank), a: nf.format(from), b: nf.format(rank) };
    title = fillFree(kind === 'first' ? t.first : kind === 'podium' ? t.podium : kind === 'passed' ? t.passed : kind === 'top' ? t.top : t.climb, v);
    text = fillFree(kind === 'first' ? t.firstText : kind === 'podium' ? t.podiumText : kind === 'passed' ? t.passedText : kind === 'top' ? t.topText : t.climbText, { ...v, n: nf.format(rank) });
    medal = rank <= 3 && kind !== 'top' && kind !== 'climb' ? (rank as 1 | 2 | 3) : null;
    badge = medal ? null : kind === 'top' ? ['TOP', String(tier)] : ['', `+${from - rank}`];
    tiles = [[board.rating != null ? nf.format(Math.round(board.rating)) : '–', bt.rating], [no(rank), bt.world]];
    if (board.country_rank) tiles.push([no(board.country_rank), cName]);
    // « Essaie de me prendre la place » ne vaut que pour le n° 1 ; pour les autres, « Tu fais mieux ? ».
    card = { tag: t.tag, title: kind === 'passed' ? fillFree(t.podium, v) : title, who: who.username, iso: who.iso, line: [board.rating != null ? `${bt.rating} ${nf.format(Math.round(board.rating))}` : '', board.country_rank ? `${no(board.country_rank)} · ${cName}` : cName].filter(Boolean).join('  ·  '), dare: rank === 1 ? t.dare : t.beat, site: SHARE_SITE, medal, badge, green: kind === 'climb' };
    shareText = `${bt.shareText(nf.format(rank), nf.format(board.country_rank ?? rank), cName, flagEmoji(who.iso))} ${shareLink('share-rank')}`;
  } else {
    const m = mile ?? { kind: 'games' as const, n: 0 };
    const v = { n: nf.format(m.n) };
    tag = t.mTag;
    title = fillFree(m.kind === 'wins' ? t.wins : t.games, v);
    text = fillFree(m.kind === 'wins' ? t.winsText : t.gamesText, v);
    badge = ['', String(m.n)];
    tiles = facts ?? [];
    card = { tag: t.mTag, title, who: who.username, iso: who.iso, line: cName, dare: t.beat, site: SHARE_SITE, medal: null, badge, green: m.kind === 'wins' };
    shareText = `${title} · Know the World ${flagEmoji(who.iso)} ${t.beat} ${shareLink('share-cap')}`;
  }
  const green = kind === 'climb' || (kind === 'mile' && mile?.kind === 'wins');
  const tone = medal === 1 ? 'text-[#7A5A00]' : medal === 2 ? 'text-[#4A515C]' : medal === 3 ? 'text-[#7A4A1E]' : green ? 'text-[#1F6B3A]' : 'text-accent';
  const share = <ShareImage lang={lang} card={{ title: card.title, note: `${card.who}, ${cName}. ${card.line}` }} draw={(serif, sans) => drawRankCard(card, serif, sans)} label={kind === 'mile' ? QUIZ_RACE_UI[lang].shareImage : bt.share} className={kind === 'passed' ? secondary : primary} />;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 sm:items-center sm:p-6" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="rank-sheet-title" tabIndex={-1} lang={localeOf(lang)} className="max-h-full w-full max-w-md overflow-y-auto rounded-t-[22px] bg-panel px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 text-center outline-none sm:rounded-2xl" data-testid="rank-sheet" data-kind={kind}>
        <div className="flex justify-end">
          <button type="button" onClick={onClose} aria-label={QUIZ_SHEET_UI[lang].close} className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-textSecondary hover:text-text" data-testid="rank-close">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="-mt-6 flex justify-center">{medal ? <Medal n={medal} /> : badge && <Badge top={badge[0]} big={badge[1]} green={green} />}</div>
        <p className={`mt-2 text-[12.5px] font-bold uppercase tracking-wide ${tone}`}>{tag}</p>
        <h2 id="rank-sheet-title" className="mt-1.5 text-balance font-serif text-[28px] font-bold leading-[1.12] text-text sm:text-[32px]" data-testid="rank-title">{title}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-textSecondary" data-testid="rank-text">{text}</p>
        <div className="mt-3 flex items-stretch gap-2">
          {tiles.map(([a, b], i) => (
            <div key={i} className="min-w-0 flex-1 rounded-lg bg-panel2 px-1.5 py-2">
              <div className="truncate text-[19px] font-bold text-text">{a}</div><div className="hyphens-auto break-words text-[12.5px] leading-tight text-textSecondary" data-testid="rank-label">{b}</div>
            </div>
          ))}
        </div>
        {/* Un bouton de partage touché (image ou WhatsApp) : compté une fois, sans savoir si le message est parti. */}
        <div className="mt-3 flex flex-col gap-2.5" onClickCapture={(e) => { if ((e.target as HTMLElement).closest('[data-testid=share-image], [data-testid=rank-whatsapp]')) trackStep(sb, 'c_share'); }}>
          {kind === 'passed' ? <button type="button" onClick={() => { onClose(); onAgain(); }} className={primary} data-testid="rank-retake">{t.retake}</button> : share}
          <div className="flex gap-2.5">
            {kind === 'passed' && share}
            {kind !== 'passed' && <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer" className={secondary} data-testid="rank-whatsapp">{fr.whatsapp}</a>}
            {kind === 'mile' ? <button type="button" onClick={() => { onClose(); onAgain(); }} className={secondary} data-testid="rank-again">{again}</button> : <a href="#players" onClick={onClose} className={secondary} data-testid="rank-board">{bt.title}</a>}
          </div>
        </div>
        <button type="button" onClick={onClose} className="mx-auto mt-1 flex h-11 items-center px-4 text-[14.5px] font-medium text-textSecondary underline hover:text-text" data-testid="rank-go">{t.go}</button>
      </div>
    </div>
  );
}
