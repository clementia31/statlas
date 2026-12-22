'use client';

import { useState } from 'react';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import Flag from '@/components/ui/Flag';
import { QUIZ_MIN_GAMES, QUIZ_NAME, QUIZ_RATED_MIN, QUIZ_THEMES, type QuizRankRow } from '@/lib/quiz';
import { QUIZ_BOARD_UI } from '@/lib/quiz-board-i18n';
import { QUIZ_UI, countryName, localeOf } from '@/lib/quiz-i18n';
import { QUIZ_FAIR_UI } from '@/lib/quiz-fair-i18n';
import { QUIZ_REMATCH_UI } from '@/lib/quiz-rematch-i18n';
import { QUIZ_SCORE_UI } from '@/lib/quiz-score-i18n';
import { useQuizLang } from '@/lib/quiz-lang';
import { QUIZ_PAGE_UI } from '@/lib/quiz-page-i18n';

// Textes de la page du jeu hors de la carte : préparés en anglais, puis affichés dans la langue choisie par le joueur.
export function QuizIntro() {
  const [lang] = useQuizLang();
  const t = QUIZ_PAGE_UI[lang];
  return <div lang={localeOf(lang)}><PageHeader kicker={t.kicker} title={QUIZ_NAME} description={t.description} /></div>;
}

export function QuizRanking({ rankings, games }: { rankings: Record<string, QuizRankRow[]>; games: number }) {
  const [lang] = useQuizLang();
  const t = QUIZ_PAGE_UI[lang];
  const s = QUIZ_SCORE_UI[lang];
  const themes = QUIZ_UI[lang].themes as Record<string, string>;
  // Thème affiché : tous les classements sont arrivés avec la page, le changement ne lit rien de plus.
  const [theme, setTheme] = useState('all');
  const ranking = rankings[theme] ?? [];
  const chip = (on: boolean) => `inline-flex h-10 items-center rounded-full border px-4 text-[14px] font-medium ${on ? 'border-text bg-text font-semibold text-white' : 'border-borderStrong bg-panel text-text hover:border-text'}`;
  const nf = new Intl.NumberFormat(localeOf(lang));
  return (
    <section id="ranking" aria-labelledby="ranking-title" className="mt-14 max-w-3xl scroll-mt-24" lang={localeOf(lang)}>
      <h2 id="ranking-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">{theme === 'all' ? t.rankingTitle : s.rankingOf(themes[theme] ?? theme)}</h2>
      <p className="mt-3 text-[14.5px] text-textSecondary">{t.rankingLead(nf.format(games), games, QUIZ_MIN_GAMES)}</p>
      <div role="group" aria-label={s.themesLabel} className="mt-4 flex flex-wrap gap-2">
        {QUIZ_THEMES.map((th) => {
          const id = th.id ?? 'all';
          return <button key={id} type="button" aria-pressed={theme === id} onClick={() => setTheme(id)} className={chip(theme === id)}>{themes[id] ?? th.label}</button>;
        })}
      </div>
      {theme !== 'all' && <p className="mt-3 text-[14px] text-textSecondary">{s.themeNote}</p>}
      {ranking.length === 0 ? (
        <p className="mt-4 rounded-xl border border-border bg-panel px-4 py-6 text-[15px] text-textSecondary sm:px-6">{theme === 'all' ? t.rankingEmpty(QUIZ_MIN_GAMES) : s.themeEmpty}</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-panel">
          <table className="w-full text-left text-[15px]">
            <thead className="text-[13px] uppercase tracking-wide text-textMuted">
              <tr className="border-b border-border">
                <th scope="col" className="px-4 py-2.5 font-semibold">#</th>
                <th scope="col" className="px-2 py-2.5 font-semibold">{t.country}</th>
                <th scope="col" className="px-2 py-2.5 text-right font-semibold">{s.pointsWon}</th>
                <th scope="col" className="px-4 py-2.5 text-right font-semibold">{t.games}</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((r) => (
                <tr key={r.slug} className="border-b border-border last:border-0">
                  <td className="px-4 py-2.5 tabular-nums text-textSecondary">{r.rank}</td>
                  <td className="px-2 py-2.5">
                    <Link href={`/countries/${r.slug}`} className="inline-flex items-center gap-2.5 font-medium text-text hover:text-accent">
                      <Flag iso={r.iso} /> {countryName(r.iso, lang, r.country)}
                    </Link>
                  </td>
                  <td className="px-2 py-2.5 text-right font-semibold tabular-nums">{nf.format(Math.round(r.pct * 10) / 10)}%</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-textSecondary">{nf.format(r.games)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function QuizHow() {
  const [lang] = useQuizLang();
  const t = QUIZ_PAGE_UI[lang];
  const rule = QUIZ_SCORE_UI[lang].rule;
  const duel = QUIZ_REMATCH_UI[lang].rule;
  const board = QUIZ_BOARD_UI[lang].rule(QUIZ_RATED_MIN);
  const strong = 'font-semibold text-text';
  return (
    <section id="how" aria-labelledby="how-title" className="mt-14 max-w-3xl scroll-mt-24" lang={localeOf(lang)}>
      <h2 id="how-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">{t.howTitle}</h2>
      <div className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-textSecondary">
        {t.how.map(([head, body]) => (
          <p key={head}><strong className={strong}>{head}</strong> {body}</p>
        ))}
        <p><strong className={strong}>{rule[0]}</strong> {rule[1]}</p>
        <p><strong className={strong}>{duel[0]}</strong> {duel[1]}</p>
        <p><strong className={strong}>{QUIZ_FAIR_UI[lang].head}</strong> {QUIZ_FAIR_UI[lang].body}</p>
        <p data-testid="board-rule"><strong className={strong}>{board[0]}</strong> {board[1]}</p>
        <p>
          <strong className={strong}>{t.keepTitle}</strong> {t.keepBefore}
          <Link href="/polls#how" className="font-semibold text-accent hover:underline">{t.keepLink}</Link>
          {t.keepAfter}
        </p>
      </div>
    </section>
  );
}
