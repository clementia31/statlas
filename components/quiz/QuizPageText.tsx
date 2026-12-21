'use client';

import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import Flag from '@/components/ui/Flag';
import { QUIZ_MIN_GAMES, QUIZ_NAME, type QuizRankRow } from '@/lib/quiz';
import { countryName, localeOf } from '@/lib/quiz-i18n';
import { useQuizLang } from '@/lib/quiz-lang';
import { QUIZ_PAGE_UI } from '@/lib/quiz-page-i18n';

// Textes de la page du jeu hors de la carte : préparés en anglais, puis affichés dans la langue choisie par le joueur.
export function QuizIntro() {
  const [lang] = useQuizLang();
  const t = QUIZ_PAGE_UI[lang];
  return <div lang={localeOf(lang)}><PageHeader kicker={t.kicker} title={QUIZ_NAME} description={t.description} /></div>;
}

export function QuizRanking({ ranking, games }: { ranking: QuizRankRow[]; games: number }) {
  const [lang] = useQuizLang();
  const t = QUIZ_PAGE_UI[lang];
  const nf = new Intl.NumberFormat(localeOf(lang));
  return (
    <section id="ranking" aria-labelledby="ranking-title" className="mt-14 max-w-3xl scroll-mt-24" lang={localeOf(lang)}>
      <h2 id="ranking-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">{t.rankingTitle}</h2>
      <p className="mt-3 text-[14.5px] text-textSecondary">{t.rankingLead(nf.format(games), games, QUIZ_MIN_GAMES)}</p>
      {ranking.length === 0 ? (
        <p className="mt-4 rounded-xl border border-border bg-panel px-4 py-6 text-[15px] text-textSecondary sm:px-6">{t.rankingEmpty(QUIZ_MIN_GAMES)}</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-panel">
          <table className="w-full text-left text-[15px]">
            <thead className="text-[13px] uppercase tracking-wide text-textMuted">
              <tr className="border-b border-border">
                <th scope="col" className="px-4 py-2.5 font-semibold">#</th>
                <th scope="col" className="px-2 py-2.5 font-semibold">{t.country}</th>
                <th scope="col" className="px-2 py-2.5 text-right font-semibold">{t.correct}</th>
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
  const strong = 'font-semibold text-text';
  return (
    <section id="how" aria-labelledby="how-title" className="mt-14 max-w-3xl scroll-mt-24" lang={localeOf(lang)}>
      <h2 id="how-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">{t.howTitle}</h2>
      <div className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-textSecondary">
        {t.how.map(([head, body]) => (
          <p key={head}><strong className={strong}>{head}</strong> {body}</p>
        ))}
        <p>
          <strong className={strong}>{t.keepTitle}</strong> {t.keepBefore}
          <Link href="/polls#how" className="font-semibold text-accent hover:underline">{t.keepLink}</Link>
          {t.keepAfter}
        </p>
      </div>
    </section>
  );
}
