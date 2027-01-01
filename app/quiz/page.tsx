import AppShell from '@/components/AppShell';
import QuizGame from '@/components/quiz/QuizGame';
import QuizPlayers from '@/components/quiz/QuizPlayers';
import { QuizHow, QuizIntro, QuizRanking } from '@/components/quiz/QuizPageText';
import { getCountries } from '@/lib/data';
import { QUIZ_NAME, loadQuizRace, loadQuizRankings, loadQuizTopPlayers, loadQuizTotals } from '@/lib/quiz';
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

export default async function QuizPage() {
  const [rankings, totals, countries, players, race] = await Promise.all([loadQuizRankings(supabase), loadQuizTotals(supabase), getCountries(), loadQuizTopPlayers(supabase), loadQuizRace(supabase)]);
  return (
    <AppShell active="Quiz">
      {/* Joueur déjà connu : le formulaire des nouveaux venus reste caché le temps de charger son profil. Rien n'est envoyé. */}
      <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('statlas-reader')||/access_token|error_description|^#r-/.test(location.hash)||/[?&]code=/.test(location.search))document.documentElement.setAttribute('data-quiz-known','');if(/^#d-[A-Za-z0-9]{6,20}$/.test(location.hash))document.documentElement.setAttribute('data-quiz-invite','')}catch(e){}" }} />
      <QuizIntro />
      <QuizGame countries={countries.map((c) => ({ id: c.id, name: c.name, iso: c.iso }))} race={race} />
      <QuizRanking rankings={rankings} race={race} games={totals.games} />
      <QuizPlayers players={players} />
      <QuizHow />
    </AppShell>
  );
}
