'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Flag from '@/components/ui/Flag';
import QuizMap from '@/components/quiz/QuizMap';
import ShareImage, { SHARE_SITE } from '@/components/quiz/ShareImage';
import { QUIZ_NAME, QUIZ_QUESTIONS, QUIZ_RATED_MIN, QUIZ_THEMES, type QuizRace, type QuizRankRow } from '@/lib/quiz';
import { useQuizBoard } from '@/lib/quiz-board-store';
import { QUIZ_BOARD_UI } from '@/lib/quiz-board-i18n';
import { QUIZ_LANGS, QUIZ_UI, countryName, localeOf, type QuizLang } from '@/lib/quiz-i18n';
import { QUIZ_FAIR_UI } from '@/lib/quiz-fair-i18n';
import { QUIZ_REMATCH_UI } from '@/lib/quiz-rematch-i18n';
import { QUIZ_SCORE_UI } from '@/lib/quiz-score-i18n';
import { QUIZ_FREE_UI, fillFree } from '@/lib/quiz-free-i18n';
import { QUIZ_RACE_UI } from '@/lib/quiz-race-i18n';
import type { ShareCard } from '@/lib/share-card';
import { useQuizLang } from '@/lib/quiz-lang';
import { QUIZ_PAGE_UI } from '@/lib/quiz-page-i18n';

// Textes de la page du jeu hors de la carte : préparés en anglais, puis affichés dans la langue choisie par le joueur.
export function QuizIntro() {
  const [lang, setLang] = useQuizLang();
  const t = QUIZ_PAGE_UI[lang];
  return (
    <div lang={localeOf(lang)} className="-mt-4 mb-4 max-w-3xl sm:mb-7 sm:mt-0">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="text-[14px] font-semibold uppercase tracking-[0.14em] text-accent">{t.kicker}</span>
        <select value={lang} onChange={(e) => setLang(e.target.value as QuizLang)} aria-label={QUIZ_UI[lang].language} className="h-11 rounded-lg border border-borderStrong bg-panel px-2.5 text-[15px] text-text outline-none focus:border-accent" data-testid="quiz-lang">
          {QUIZ_LANGS.map((l) => <option key={l.id} value={l.id} lang={l.locale}>{l.label}</option>)}
        </select>
      </div>
      <h1 className="font-serif text-[34px] font-semibold leading-[1.05] tracking-[-0.02em] text-text sm:text-[44px]">{QUIZ_NAME}</h1>
      {/* Navigateur interne de Facebook (écran très bas) : la phrase s'efface pour que le bouton de départ reste visible. */}
      <p className="mt-2.5 text-[15px] leading-relaxed text-textSecondary sm:text-[16px] [@media(max-width:639px)_and_(max-height:600px)]:hidden">{t.description}</p>
    </div>
  );
}

export function QuizRanking({ rankings, race, games }: { rankings: Record<string, QuizRankRow[]>; race: QuizRace; games: number }) {
  const [lang] = useQuizLang();
  const t = QUIZ_PAGE_UI[lang];
  const s = QUIZ_SCORE_UI[lang];
  const themes = QUIZ_UI[lang].themes as Record<string, string>;
  // Thème affiché : tous les classements sont arrivés avec la page, le changement ne lit rien de plus.
  const [theme, setTheme] = useState('all');
  const ranking = rankings[theme] ?? [];
  const chip = (on: boolean) => `inline-flex h-10 items-center rounded-full border px-4 text-[14px] font-medium ${on ? 'border-text bg-text font-semibold text-white' : 'border-borderStrong bg-panel text-text hover:border-text'}`;
  const nf = new Intl.NumberFormat(localeOf(lang));
  const r = QUIZ_RACE_UI[lang];
  // Pays du joueur connecté : il arrive avec son bilan, lu par la carte du jeu. Rien de plus n'est demandé à la base.
  const home = useQuizBoard()?.iso?.toLowerCase() ?? '';
  const all = theme === 'all';
  const themeName = all ? null : themes[theme] ?? theme;
  // Seuils tenus par la base (en réponses). Au classement général, on compte en parties.
  const min = all ? race.min_all : race.min_theme;
  const minGames = Math.round(race.min_all / QUIZ_QUESTIONS);
  const unit = (n: number) => (all ? Math.ceil(n / QUIZ_QUESTIONS) : n);
  // Un pays entré au classement depuis la lecture des seuils n'est pas montré deux fois.
  const waiting = (race.next[theme] ?? []).filter((x) => !ranking.some((y) => y.iso === x.iso));
  const mineNext = waiting.find((x) => x.iso === home);
  // Tous les pays qui ont commencé, les plus avancés d'abord ; au-delà de dix, un bouton montre la suite.
  const [full, setFull] = useState(false);
  const shown = full ? waiting : waiting.slice(0, 10);
  if (mineNext && !shown.includes(mineNext)) shown.splice(9, 1, mineNext);
  const f = QUIZ_FREE_UI[lang];
  const pct = (n: number) => `${nf.format(Math.round(n * 10) / 10)}%`;

  // Image à partager : la place du pays du joueur, sinon ce qui lui manque pour entrer, sinon le haut du tableau.
  const at = ranking.findIndex((x) => x.iso === home);
  let share: ShareCard | null = null;
  if (at < 0 && mineNext) {
    const left = unit(min - mineNext.answers), goal = unit(min);
    share = { type: 'race', title: r.need(countryName(home, lang, mineNext.country), nf.format(left), left, all), iso: home, done: nf.format(goal - left), of: nf.format(goal), share: (goal - left) / goal, note: r.enter(nf.format(goal), all, themeName), site: SHARE_SITE, play: r.play };
  } else if (ranking.length > 0) {
    const from = at < 0 ? 0 : Math.max(0, Math.min(at - 2, ranking.length - 5));
    const me = at < 0 ? null : ranking[at];
    share = {
      type: 'rank', title: me ? r.rank(countryName(home, lang, me.country), me.rank, themeName) : themeName ? s.rankingOf(themeName) : t.rankingTitle,
      rows: ranking.slice(from, from + 5).map((x) => ({ iso: x.iso, name: countryName(x.iso, lang, x.country), rank: x.rank, value: pct(x.pct), mine: x.iso === home })),
      note: me ? `${r.points} ${r.answers(nf.format(me.answers), countryName(home, lang, me.country))}` : r.points, site: SHARE_SITE, play: r.play,
    };
  }
  return (
    <section id="ranking" aria-labelledby="ranking-title" className="mt-14 max-w-3xl scroll-mt-24" lang={localeOf(lang)}>
      <h2 id="ranking-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">{theme === 'all' ? t.rankingTitle : s.rankingOf(themes[theme] ?? theme)}</h2>
      <p className="mt-3 text-[14.5px] text-textSecondary">{all ? t.rankingLead(nf.format(games), games, minGames) : s.themeNote(race.min_theme)}</p>
      <div role="group" aria-label={s.themesLabel} className="mt-4 flex flex-wrap gap-2">
        {QUIZ_THEMES.map((th) => {
          const id = th.id ?? 'all';
          return <button key={id} type="button" aria-pressed={theme === id} onClick={() => setTheme(id)} className={chip(theme === id)}>{themes[id] ?? th.label}</button>;
        })}
      </div>
      {ranking.length === 0 ? (
        <p className="mt-4 rounded-xl border border-border bg-panel px-4 py-6 text-[15px] text-textSecondary sm:px-6">{theme === 'all' ? t.rankingEmpty(minGames) : s.themeEmpty(race.min_theme)}</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-panel">
          <table className="w-full text-left text-[15px]">
            <thead className="text-[13px] uppercase tracking-wide text-textMuted">
              <tr className="border-b border-border">
                <th scope="col" className="px-4 py-2.5 font-semibold">#</th>
                <th scope="col" className="px-2 py-2.5 font-semibold">{t.country}</th>
                <th scope="col" className="px-2 py-2.5 text-right font-semibold">{s.pointsWon}</th>
                <th scope="col" className="px-4 py-2.5 text-right font-semibold">{all ? t.games : r.answersCol}</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((x) => (
                <tr key={x.slug} className={`border-b border-border last:border-0 ${x.iso === home ? 'bg-accent/10 shadow-[inset_4px_0_0_#1F4FD1]' : ''}`}>
                  <td className="px-4 py-2.5 tabular-nums text-textSecondary">{x.rank}</td>
                  <td className="px-2 py-2.5">
                    <Link href={`/countries/${x.slug}`} className="inline-flex items-center gap-2.5 font-medium text-text hover:text-accent">
                      <Flag iso={x.iso} /> {countryName(x.iso, lang, x.country)}
                    </Link>
                    {x.iso === home && <span className="ml-2 whitespace-nowrap text-[13px] font-semibold text-accent">{r.yours}</span>}
                  </td>
                  <td className="px-2 py-2.5 text-right font-semibold tabular-nums">{pct(x.pct)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-textSecondary">{nf.format(all ? x.games : x.answers)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {share && <ShareImage lang={lang} card={share} label={at < 0 && mineNext ? r.shareImage : r.shareRanking} className="mt-4 inline-flex h-12 items-center rounded-lg bg-accent px-5 text-[15.5px] font-semibold text-white" />}
      {shown.length > 0 && (
        <div data-testid="race">
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h3 className="font-serif text-[19px] font-semibold">{f.onWay}</h3>
            <span className="rounded-full border border-borderStrong px-2.5 py-0.5 text-[12px] font-semibold text-textSecondary">{f.provisional}</span>
          </div>
          {all && <p className="mt-1 text-[14px] text-textSecondary">{fillFree(f.rankAfter, { n: nf.format(minGames) })}</p>}
          <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-panel">
            {shown.map((x) => {
              const goal = unit(min), left = unit(min - x.answers);
              return (
                <li key={x.iso} className={`px-4 py-3 ${x.iso === home ? 'bg-accent/10 shadow-[inset_4px_0_0_#1F4FD1]' : ''}`}>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[15px]">
                    <Flag iso={x.iso} />
                    <Link href={`/countries/${x.slug}`} className="font-medium text-text hover:text-accent">{countryName(x.iso, lang, x.country)}</Link>
                    {x.iso === home && <span className="whitespace-nowrap text-[13px] font-semibold text-accent">{r.yours}</span>}
                    <span className="ml-auto text-[14px] tabular-nums text-textSecondary">{nf.format(goal - left)} / {nf.format(goal)}</span>
                  </div>
                  <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-panel2"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(2, (100 * (goal - left)) / goal)}%` }} /></div>
                </li>
              );
            })}
          </ul>
          {!full && waiting.length > shown.length && <button type="button" onClick={() => setFull(true)} className="mt-3 inline-flex h-11 items-center rounded-lg border border-borderStrong bg-panel px-4 text-[14px] font-medium text-text hover:border-text" data-testid="race-all">{fillFree(f.showAll, { n: nf.format(waiting.length) })}</button>}
        </div>
      )}
      <QuizMap lang={lang} ranking={ranking} home={home} title={themeName ? s.rankingOf(themeName) : t.rankingTitle}
        detail={(x) => `${pct(x.pct)} · ${all ? `${t.games}` : r.answersCol} : ${nf.format(all ? x.games : x.answers)}`.replace(' :', lang === 'fr' ? ' :' : ':')} />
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
  // Règles repliées (retour d'une joueuse, 24 déc. 2026) : le texte reste dans la page ; l'adresse …/quiz#how les ouvre.
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const on = () => { if (window.location.hash === '#how' && ref.current) ref.current.open = true; };
    on();
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return (
    <details ref={ref} id="how" className="group mt-14 max-w-3xl scroll-mt-24 rounded-xl border border-border bg-panel" lang={localeOf(lang)}>
      <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span>
          <h2 className="font-serif text-[21px] font-semibold text-text">{t.howTitle}</h2>
          <span className="mt-0.5 block text-[14px] text-textSecondary">{t.howHint}</span>
        </span>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 transition-transform group-open:rotate-180"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      <div className="space-y-3 border-t border-border px-4 pb-5 pt-4 text-[15.5px] leading-relaxed text-textSecondary sm:px-6">
        {t.how.map(([head, body]) => (
          <p key={head}><strong className={strong}>{head}</strong> {body}</p>
        ))}
        <p><strong className={strong}>{rule[0]}</strong> {rule[1]}</p>
        <p><strong className={strong}>{duel[0]}</strong> {duel[1]}</p>
        <p><strong className={strong}>{QUIZ_FAIR_UI[lang].head}</strong> {QUIZ_FAIR_UI[lang].body}</p>
        <p data-testid="board-rule"><strong className={strong}>{board[0]}</strong> {board[1]}</p>
        <p>
          <strong className={strong}>{t.keepTitle}</strong> {QUIZ_FREE_UI[lang].ruleBefore}
          <Link href="/polls#how" className="font-semibold text-accent hover:underline">{t.keepLink}</Link>
          {QUIZ_FREE_UI[lang].ruleAfter}
        </p>
      </div>
    </details>
  );
}
