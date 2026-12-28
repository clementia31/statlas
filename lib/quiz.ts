// Statlas Quiz (« Know the World ») : types partagés et lectures publiques.
// Le classement et les totaux sont lus avec la page (gardés une heure) ; la partie elle-même se joue
// depuis le navigateur, par les fonctions quiz_start et quiz_answer (la bonne réponse ne part qu'après la réponse).
import type { SupabaseClient } from '@supabase/supabase-js';

export const QUIZ_NAME = 'Know the World';
export const QUIZ_QUESTIONS = 5;

// Thèmes proposés au joueur. « science » reste dans le mélange, sans bouton tant que sa banque est mince.
export const QUIZ_THEMES: { id: string | null; label: string }[] = [
  { id: null, label: 'All themes' },
  { id: 'flags', label: 'Flags' },
  { id: 'capitals', label: 'Capitals' },
  { id: 'history', label: 'History' },
  { id: 'geography', label: 'Geography' },
  { id: 'cinema', label: 'Movies' },
  { id: 'food', label: 'Food' },
  { id: 'math', label: 'Maths' },
  { id: 'shapes', label: 'Country shapes' },
  { id: 'people', label: 'People' },
  { id: 'economy', label: 'Economy' },
  { id: 'sport', label: 'Sport' },
  { id: 'planet', label: 'Planet' },
  { id: 'science', label: 'Science' },
];

export const THEME_LABEL: Record<string, string> = { flags: 'Flags', capitals: 'Capitals', history: 'History', geography: 'Geography', cinema: 'Movies', food: 'Food', math: 'Maths', shapes: 'Country shapes', people: 'People', economy: 'Economy', sport: 'Sport', planet: 'Planet', science: 'Science', culture: 'Arts' };

export type QuizRankRow = { rank: number; country: string; slug: string; iso: string; pct: number; games: number; answers: number };
export type QuizTotals = { games: number; countries: number; questions: number };

export type QuizOption = { label?: string; iso?: string | null };
export type QuizQuestion = { kind: 'stat' | 'flag' | 'capital' | 'capital_of' | 'top' | 'text' | 'shape'; theme: string; prompt: string; year?: number | null; options: QuizOption[]; i18n?: Record<string, { prompt?: string; options?: string[] }> | null };
// Duel en différé : l'adversaire a déjà répondu aux mêmes cinq questions (second joueur), ou répondra plus tard (premier joueur).
export type QuizOpponent = { name: string; country: string; iso: string };
export type QuizDuelEnd =
  | { status: 'waiting'; id: string }
  | { status: 'done'; id?: string; you: number; them: number; result: 'won' | 'lost' | 'tie'; by_time: boolean; opponent: QuizOpponent; bot?: boolean; level?: string; replay?: boolean };
// bot : adversaire d'entraînement (annoncé comme tel, avec son niveau) ; practice : rang parmi les trois premières parties du joueur.
export type QuizBot = QuizOpponent & { level: string };
export type QuizGame = { game_id: string; seconds: number; questions: QuizQuestion[]; duel?: { opponent: QuizOpponent; replay?: boolean; friendly?: boolean } | null; bot?: QuizBot | null; practice?: { n: number; of: number } | null; limited?: boolean };
export type QuizCountry = { name: string; iso: string; games: number; pct: number | null; rank: number | null; of: number | null; games_needed: number };
export type QuizReveal = {
  step: number;
  is_correct: boolean;
  timed_out: boolean;
  correct_idx: number;
  options: { id: string; label: string; iso?: string | null; value?: number }[];
  unit: string | null;
  source: string | null;
  year: number | null;
  indicator: string | null;
  finished: boolean;
  score?: number;
  country?: QuizCountry | null;
  // Second joueur d'un duel : ce que l'adversaire avait répondu à cette question (-1 : rien), et son score à ce stade.
  opponent_choice?: number | null;
  opponent_score?: number;
  duel?: QuizDuelEnd;
};

// Points et bilan du joueur (migration 069). game : la partie qui vient de finir ; themes : du meilleur au moins bon (10 réponses au moins).
export type QuizScore = {
  game: { points: number; max: number; bonus: number; levels: number[]; correct: boolean[]; practice: boolean } | null;
  me: { points: number; bonus: number; answers: number; games: number; strike: number; best_strike: number; pct: number | null; players: number; answers_needed: number; better_than: number | null } | null;
  themes: { theme: string; answers: number; pct: number }[];
  rematch?: QuizRematch | null;
  stats?: QuizStats | null;
  board?: QuizBoard | null;
};

// Nombre de duels classés avant d'entrer au classement des joueurs (le même seuil est dans la base, migration 081).
export const QUIZ_RATED_MIN = 10;

// Classement des joueurs (migration 081). Public : pseudo, pays, classement, duels, taux de bonnes réponses. Un joueur y entre après 10 duels classés.
export type QuizTopPlayer = { rank: number; username: string; iso: string; country: string; rating: number; duels: number; accuracy: number | null };
export type QuizBoard = {
  username: string; iso: string; country: string; rated: number; needed: number; hidden: boolean; rating: number | null; accuracy: number | null;
  world_rank: number | null; world_players: number; country_rank: number | null; country_players: number;
  home: { rank: number; username: string; rating: number; duels: number; accuracy: number | null; me: boolean }[];
};

// Fiche de statistiques du joueur (migration 077). rating et best_rating sont vides tant qu'aucun duel classé n'est joué.
export type QuizVersus = { country: string; iso: string; wins: number; losses: number; ties: number; pct: number };
export type QuizStats = {
  games: number; answers: number; correct: number; points: number; points_max: number;
  wins: number; losses: number; ties: number; streak: number; best_streak: number;
  rating: number | null; best_rating: number | null; rated: number; fastest_ms: number | null;
  beaten: number; played: number; best: QuizVersus | null; toughest: QuizVersus | null; last: ('won' | 'lost' | 'tie')[];
};

// Revanches (migration 075) : `after` = la partie qui vient de finir permet-elle d'en demander une ; le reste = ce qui attend le joueur.
export type QuizRematch = {
  after: { duel: string; name: string; iso: string; online: boolean; pending: boolean } | null;
  incoming: { duel: string; name: string; country: string; iso: string }[];
  waiting: { duel: string; name: string; iso: string }[];
  declined: { duel: string; name: string; iso: string }[];
  played: { duel: string; name: string; iso: string; you: number; them: number; result: 'won' | 'lost' | 'tie' }[];
  // Défi entre amis (migration 080) : le lien né de la partie qui vient de finir, et les amis qui ont relevé mes défis.
  challenge?: { code: string; until: string } | null;
  friends?: { duel: string; name: string; iso: string; you: number; them: number; result: 'won' | 'lost' | 'tie' }[];
};
export type QuizInvite = { name: string; country: string; iso: string; open: boolean; mine: boolean | null; played: boolean };

// Classement général et par thème, lus avec la page (gardés une heure) : le navigateur ne lit pas la base pour changer de thème.
export async function loadQuizRankings(db: SupabaseClient): Promise<Record<string, QuizRankRow[]>> {
  const ids = ['all', ...QUIZ_THEMES.map((t) => t.id).filter((id): id is string => !!id)];
  const rows = await Promise.all(ids.map((id) => loadQuizRanking(db, id)));
  return Object.fromEntries(ids.map((id, i) => [id, rows[i]]));
}

// Seuils d'entrée au classement (en réponses) et pays les plus proches d'y entrer, par thème (migration 093). Le seuil n'est écrit que dans la base.
export type QuizRaceRow = { country: string; slug: string; iso: string; answers: number };
export type QuizRace = { min_all: number; min_theme: number; next: Record<string, QuizRaceRow[]> };

export async function loadQuizRace(db: SupabaseClient): Promise<QuizRace> {
  const { data, error } = await db.rpc('get_quiz_race', undefined, { get: true });
  if (error || !data) {
    if (error) console.error('loadQuizRace:', error.message);
    return { min_all: 1000, min_theme: 300, next: {} };
  }
  return data as QuizRace;
}

export async function loadQuizRanking(db: SupabaseClient, theme = 'all'): Promise<QuizRankRow[]> {
  const { data, error } = await db.rpc('get_quiz_ranking', { p_theme: theme }, { get: true });
  if (error) {
    console.error('loadQuizRanking:', error.message);
    return [];
  }
  return ((data as any[]) ?? []).map((r) => ({ rank: Number(r.rank), country: r.country, slug: r.slug, iso: r.iso, pct: Number(r.pct), games: Number(r.games), answers: Number(r.answers) }));
}

export async function loadQuizTopPlayers(db: SupabaseClient): Promise<QuizTopPlayer[]> {
  const { data, error } = await db.rpc('get_quiz_top_players', { p_limit: 50 }, { get: true });
  if (error) {
    console.error('loadQuizTopPlayers:', error.message);
    return [];
  }
  return ((data as any[]) ?? []).map((r) => ({ rank: Number(r.rank), username: String(r.username), iso: r.iso, country: r.country, rating: Number(r.rating), duels: Number(r.duels), accuracy: r.accuracy === null || r.accuracy === undefined ? null : Number(r.accuracy) }));
}

export async function loadQuizTotals(db: SupabaseClient): Promise<QuizTotals> {
  const { data, error } = await db.rpc('get_quiz_totals', undefined, { get: true });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) {
    if (error) console.error('loadQuizTotals:', error.message);
    return { games: 0, countries: 0, questions: 0 };
  }
  return { games: Number(row.games), countries: Number(row.countries), questions: Number(row.questions) };
}

// Drapeau en caractère (🇫🇷) à partir du code à deux lettres, pour le texte partagé sur X.
export function flagEmoji(iso: string | null | undefined): string {
  if (!iso || !/^[a-zA-Z]{2}$/.test(iso)) return '';
  return String.fromCodePoint(...iso.toUpperCase().split('').map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
