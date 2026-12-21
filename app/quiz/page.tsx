import Link from 'next/link';
import AppShell from '@/components/AppShell';
import PageHeader from '@/components/ui/PageHeader';
import Flag from '@/components/ui/Flag';
import QuizGame from '@/components/quiz/QuizGame';
import { getCountries } from '@/lib/data';
import { QUIZ_MIN_GAMES, QUIZ_NAME, loadQuizRanking, loadQuizTotals } from '@/lib/quiz';
import { supabase } from '@/lib/supabase';

// Page préparée à l'avance comme tout le site : le classement est gardé une heure, la partie se joue dans le navigateur.
export const revalidate = 3600;

export const metadata = {
  title: `${QUIZ_NAME}: which country knows the world best? | Statlas`,
  description: 'Five questions on world statistics and flags. Every answer counts for your country. Answers come from sourced data.',
  alternates: { canonical: '/quiz' },
  // Ce que X et Facebook affichent quand un joueur partage le jeu
  openGraph: { title: `${QUIZ_NAME}: which country knows the world best?`, description: 'Five questions, 15 seconds each. Every answer counts for your country.', url: '/quiz', type: 'website' },
};

const nf = new Intl.NumberFormat('en-US');

export default async function QuizPage() {
  const [ranking, totals, countries] = await Promise.all([loadQuizRanking(supabase), loadQuizTotals(supabase), getCountries()]);
  return (
    <AppShell active="Quiz">
      <PageHeader kicker="Quiz" title={QUIZ_NAME} description="Five questions on world statistics and flags. Every answer counts for your country." />
      <QuizGame countries={countries.map((c) => ({ id: c.id, name: c.name, iso: c.iso }))} />

      <section id="ranking" aria-labelledby="ranking-title" className="mt-14 max-w-3xl scroll-mt-24">
        <h2 id="ranking-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">Which country knows the world best?</h2>
        <p className="mt-3 text-[14.5px] text-textSecondary">
          Share of correct answers by players&rsquo; nationality. {nf.format(totals.games)} {totals.games === 1 ? 'game' : 'games'} played so far. A country is ranked from {QUIZ_MIN_GAMES} games. Updated every hour.
        </p>
        {ranking.length === 0 ? (
          <p className="mt-4 rounded-xl border border-border bg-panel px-4 py-6 text-[15px] text-textSecondary sm:px-6">
            No country is ranked yet. The first one to reach {QUIZ_MIN_GAMES} games opens the table.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-panel">
            <table className="w-full text-left text-[15px]">
              <thead className="text-[13px] uppercase tracking-wide text-textMuted">
                <tr className="border-b border-border">
                  <th scope="col" className="px-4 py-2.5 font-semibold">#</th>
                  <th scope="col" className="px-2 py-2.5 font-semibold">Country</th>
                  <th scope="col" className="px-2 py-2.5 text-right font-semibold">Correct</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-semibold">Games</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((r) => (
                  <tr key={r.slug} className="border-b border-border last:border-0">
                    <td className="px-4 py-2.5 tabular-nums text-textSecondary">{r.rank}</td>
                    <td className="px-2 py-2.5">
                      <Link href={`/countries/${r.slug}`} className="inline-flex items-center gap-2.5 font-medium text-text hover:text-accent">
                        <Flag iso={r.iso} /> {r.country}
                      </Link>
                    </td>
                    <td className="px-2 py-2.5 text-right font-semibold tabular-nums">{r.pct.toFixed(1)}%</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-textSecondary">{nf.format(r.games)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section id="how" aria-labelledby="how-title" className="mt-14 max-w-3xl scroll-mt-24">
        <h2 id="how-title" className="border-b-2 border-text pb-1.5 font-serif text-[24px] font-semibold">How the quiz works</h2>
        <div className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-textSecondary">
          <p>
            <strong className="font-semibold text-text">Five questions, 15 seconds each.</strong> Each game goes from easy to hard: two easy questions, two medium, one hard, rated by how often players get them right. Flag questions show four flags, capital questions four cities or four countries, and statistics questions compare four countries on one indicator. A question left unanswered counts as wrong, and so do the remaining questions of a game you leave.
          </p>
          <p>
            <strong className="font-semibold text-text">Answers come from the data.</strong> Each statistics answer is computed from the indicator&rsquo;s latest observed year, never from a projection, and is shown with its value and source after you answer. Countries whose values are too close are never put in the same question.
          </p>
          <p>
            <strong className="font-semibold text-text">A game, not a survey.</strong> The ranking describes the readers who played, not a country or its people. It is shown with the number of games behind each score.
          </p>
          <p>
            <strong className="font-semibold text-text">What we keep.</strong> Playing needs a free reader account, the same as for <Link href="/polls#how" className="font-semibold text-accent hover:underline">polls</Link>. Your answers are counted under your nationality. Individual games are never shown.
          </p>
        </div>
      </section>
    </AppShell>
  );
}
