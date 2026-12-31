'use client';

import { useEffect, useState } from 'react';
import Flag from '@/components/ui/Flag';
import { QUIZ_RATED_MIN, flagEmoji, type QuizTopPlayer } from '@/lib/quiz';
import { QUIZ_UI, countryName, localeOf } from '@/lib/quiz-i18n';
import { QUIZ_BOARD_UI } from '@/lib/quiz-board-i18n';
import { useQuizBoard } from '@/lib/quiz-board-store';
import { useQuizLang } from '@/lib/quiz-lang';

// Classement des joueurs (migration 081, maquette validée par Clem le 22 déc. 2026).
// Le classement mondial arrive avec la page (gardé une heure). La place du joueur et le classement de son pays
// arrivent avec son bilan (get_my_quiz_score) : le navigateur ne lit rien de plus.
export default function QuizPlayers({ players }: { players: QuizTopPlayer[] }) {
  const [lang] = useQuizLang();
  const t = QUIZ_BOARD_UI[lang];
  const board = useQuizBoard();
  const [tab, setTab] = useState<'world' | 'home'>('world');
  const [origin, setOrigin] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => { if (!board) setTab('world'); }, [board]);

  const nf = new Intl.NumberFormat(localeOf(lang));
  const home = board ? countryName(board.iso, lang, board.country) : '';
  const ranked = !!board && board.world_rank !== null && board.country_rank !== null;
  const left = board ? Math.max(1, board.needed - board.rated) : 0;
  const rows = tab === 'home' && board
    ? board.home.map((r) => ({ key: r.username, rank: r.rank, username: r.username, iso: board.iso, country: board.country, rating: r.rating, duels: r.duels, accuracy: r.accuracy, me: r.me }))
    : players.map((r) => ({ key: r.username, rank: r.rank, username: r.username, iso: r.iso, country: r.country, rating: r.rating, duels: r.duels, accuracy: r.accuracy, me: !!board && ranked && r.username === board.username }));
  const chip = (on: boolean) => `inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[14px] font-medium ${on ? 'border-text bg-text font-semibold text-white' : 'border-borderStrong bg-panel text-text hover:border-text'}`;
  const shareText = ranked && board ? t.shareText(nf.format(board.world_rank!), nf.format(board.country_rank!), home, flagEmoji(board.iso)) : '';
  const link = 'inline-flex h-11 items-center justify-center rounded-full border border-borderStrong bg-panel px-5 text-[14.5px] font-semibold text-text hover:border-text';

  return (
    <section id="players" aria-labelledby="players-title" className="mt-14 max-w-3xl scroll-mt-24" lang={localeOf(lang)}>
      <h2 id="players-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">{t.title}</h2>
      <p className="mt-3 text-[14.5px] text-textSecondary">{t.lead(QUIZ_RATED_MIN)}</p>

      <div className="mt-4 rounded-xl border border-border bg-panel px-4 py-4 sm:px-6" data-testid="board-mine">
        {!board ? (
          <p className="text-[15px] text-textSecondary">{t.signIn}</p>
        ) : board.hidden ? (
          <p className="text-[15px] text-textSecondary">{t.hidden}</p>
        ) : ranked ? (
          <>
            <p className="text-[16px] font-semibold text-text" data-testid="board-place">{t.mine(nf.format(board.world_rank!), nf.format(board.country_rank!), home)}</p>
            <p className="mt-0.5 text-[14px] tabular-nums text-textSecondary">{t.rating} {board.rating} · {t.duels} {nf.format(board.rated)}{board.accuracy != null && ` · ${t.right(nf.format(board.accuracy))}`}</p>
            {origin && (
              <div className="mt-3 flex flex-wrap gap-2.5">
                <a className={link} target="_blank" rel="noopener noreferrer" data-testid="board-share-x"
                  href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(`${origin}/quiz?utm_source=share-x`)}`}>{QUIZ_UI[lang].shareX}</a>
                <a className={link} target="_blank" rel="noopener noreferrer" data-testid="board-share-fb"
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${origin}/quiz?utm_source=share-fb`)}`}>{QUIZ_UI[lang].shareFacebook}</a>
              </div>
            )}
          </>
        ) : (
          <p className="text-[15px] text-textSecondary" data-testid="board-need">{t.need(left)}</p>
        )}
      </div>

      {board && (
        <div role="group" aria-label={t.title} className="mt-4 flex flex-wrap gap-2">
          <button type="button" aria-pressed={tab === 'world'} onClick={() => setTab('world')} className={chip(tab === 'world')} data-testid="board-tab-world">{t.world}</button>
          <button type="button" aria-pressed={tab === 'home'} onClick={() => setTab('home')} className={chip(tab === 'home')} data-testid="board-tab-home">
            <Flag iso={board.iso} /> {home}
          </button>
        </div>
      )}

      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl border border-border bg-panel px-4 py-6 text-[15px] text-textSecondary sm:px-6" data-testid="board-empty">
          {tab === 'home' ? t.emptyHome(home, QUIZ_RATED_MIN) : t.empty(QUIZ_RATED_MIN)}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-panel">
          <table className="w-full text-left text-[15px]" data-testid="board-table">
            <thead className="text-[12px] uppercase text-textMuted sm:text-[13px] sm:tracking-wide">
              <tr className="border-b border-border">
                <th scope="col" className="py-2.5 pl-3 pr-1 font-semibold sm:px-4">#</th>
                <th scope="col" className="px-2 py-2.5 font-semibold">{t.player}</th>
                <th scope="col" className="px-2 py-2.5 text-right font-semibold">{t.rating}</th>
                <th scope="col" className="py-2.5 pl-2 pr-3 text-right font-semibold sm:px-4">{t.duels}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className={`border-b border-border last:border-0 ${r.me ? 'bg-panel2' : ''}`}>
                  <td className="py-2.5 pl-3 pr-1 tabular-nums text-textSecondary sm:px-4">{r.rank}</td>
                  <td className="px-2 py-2.5">
                    <span className="inline-flex items-center gap-2.5 font-medium text-text">
                      <Flag iso={r.iso} />
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="break-words">{r.username}</span>
                        <span className="sr-only">{countryName(r.iso, lang, r.country)}</span>
                        {r.me && <span className="rounded-full border border-borderStrong px-2 py-0.5 text-[12px] font-semibold text-textSecondary">{t.you}</span>}
                        {r.accuracy != null && <span className="basis-full text-[12.5px] font-normal tabular-nums text-textMuted" data-testid="board-accuracy">{t.right(nf.format(r.accuracy))}</span>}
                      </span>
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-right font-semibold tabular-nums">{r.rating}</td>
                  <td className="py-2.5 pl-2 pr-3 text-right tabular-nums text-textSecondary sm:px-4">{nf.format(r.duels)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
