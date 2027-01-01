import 'server-only';
import { adminClient } from './supabase-admin';
import type { QuizI18n } from './quiz-i18n';

// Lectures du Studio › Quiz (clé de service, toujours en direct). Tout passe par des fonctions de la base (migration 063).
export type QOption = { label: string; iso?: string | null; value?: number };
export type QSummary = { active: number; removed: number; to_approve: number; not_yet: number; easy: number; medium: number; hard: number; games: number; practice: number; players: number; watch: number; themes: string[]; isos: string[] };
export type QProposal = { id: number; kind: string; theme: string; prompt: string; options: QOption[]; correct_idx: number; source: string | null; note: string | null; i18n: QuizI18n; level: number };
export type QModel = { kind: string; prompt: string; theme: string; first_id: number; variants: number; shown: number; right_count: number; level_min: number; level_max: number; locked: boolean; iso: string | null; i18n: QuizI18n; source: string | null; data_year: number | null };
export type QExample = { id: number; kind: string; prompt: string; options: QOption[]; correct_idx: number; shown: number; right_count: number; level: number; locked: boolean; active: boolean; unit: string | null; source: string | null; data_year: number | null; i18n: QuizI18n };
export type QByNat = { question: { id: number; kind: string; prompt: string; options: QOption[]; correct_idx: number; i18n: QuizI18n; iso: string | null } | null; answers: number; right: number; rows: { country: string; iso: string; answers: number; right: number; wrong: number | null }[]; others: { nationalities: number; answers: number } };
export type QWatch = { id: number; kind: string; theme: string; prompt: string; options: QOption[]; correct_idx: number; i18n: QuizI18n; shown: number; right_count: number; level: number; iso: string | null; rate: number };
export type QPlayer = { guest?: boolean; username: string; country: string | null; iso: string | null; staff: boolean; games: number; answers: number; right_count: number; n1: number; r1: number; n2: number; r2: number; n3: number; r3: number };

async function call<T>(fn: string, args: Record<string, unknown> = {}): Promise<{ data: T | null; error: string | null }> {
  const db = adminClient();
  if (!db) return { data: null, error: 'Service key missing: add SUPABASE_SERVICE_ROLE_KEY in Vercel.' };
  const { data, error } = await db.rpc(fn, args);
  return { data: (data as T) ?? null, error: error ? error.message : null };
}

export const getQuizSummary = () => call<QSummary>('studio_quiz_summary');
export const getQuizProposals = (review: 'to_approve' | 'not_yet', limit = 20) => call<QProposal[]>('studio_quiz_proposals', { p_review: review, p_limit: limit });
export const getQuizModels = (f: { theme: string | null; kind: string | null; level: number | null; search: string | null; active: boolean; limit: number; offset: number; prompts: string[]; isos: string[] }) =>
  call<{ total: number; questions: number; rows: QModel[] }>('studio_quiz_models', { p_theme: f.theme, p_kind: f.kind, p_level: f.level, p_search: f.search, p_active: f.active, p_limit: f.limit, p_offset: f.offset, p_prompts: f.prompts, p_isos: f.isos });
export const getQuizExamples = (firstId: number) => call<QExample[]>('studio_quiz_examples', { p_first_id: firstId, p_limit: 5 });
export const getQuizByNationality = (id: number) => call<QByNat>('studio_quiz_by_nationality', { p_id: id });
export const getQuizWatch = () => call<QWatch[]>('studio_quiz_watch', { p_limit: 40 });
// Tous les joueurs, par pages (migration 106 : p_offset, 5 000 lignes au plus par appel). Tant que le bloc de la migration 106 n'est pas lancé,
// la base ne connaît que l'ancienne fonction : on retombe alors sur les 100 premiers (`capped`).
type QPlayers = { total: number; rows: QPlayer[]; nationalities: { id: string; name: string }[] };
export const getQuizPlayers = async (nationality: string | null, sort: string, limit = 100, offset = 0) => {
  const r = await call<QPlayers>('studio_quiz_players', { p_nationality: nationality, p_sort: sort, p_limit: limit, p_offset: offset });
  if (!r.error) return { ...r, capped: false };
  const old = await call<QPlayers>('studio_quiz_players', { p_nationality: nationality, p_sort: sort, p_limit: 100 });
  return old.error ? { ...r, capped: false } : { ...old, capped: true };
};

// Chiffres du jeu (migration 082). Confidentiel : Studio seulement. p_days vide = depuis le lancement.
export type QMetrics = {
  days: number | null; registered: number; registered_new: number; played: number; active7: number; active_yesterday: number; returned: number;
  games: number; practice_games: number; game_players: number; duels: number; ties: number; replays: number;
  challenge_links: number; challenge_friends: number; countries: number; countries_ranked: number;
  daily: { day: string; games: number; new: number }[];
  by_country: { country: string; iso: string | null; players: number; active7: number; games: number; new: number; answers: number; correct: number }[];
  themes: { theme: string; games: number }[];
  ages: { band: string; players: number }[]; age_missing: number;
};
export const getQuizMetrics = (days: number | null) => call<QMetrics>('studio_quiz_metrics', { p_days: days });

// Partie d'essai sans compte (migration 095) : totaux par jour, rien sur les personnes.
// Joueurs arrivés sans e-mail (migration 098).
export type QGuests = { since: string | null; visits: number; players: number; finished: number; three: number; returned: number; email: number; all_with_email: number; all_without_email: number };
export const getQuizGuests = (days: number | null) => call<QGuests>('studio_quiz_guests', { p_days: days });
// Où les visiteurs s'arrêtent avant de jouer (migration 100).
export type QFunnelCounts = { view: number; tap: number; form: number; check: number; error: number; start: number; finish: number; again: number };
export type QFunnel = { since: string | null; total: QFunnelCounts; rows: (QFunnelCounts & { source: string; country: string })[] };
export const getQuizFunnel = (days: number | null) => call<QFunnel>('studio_quiz_funnel', { p_days: days });
// Fenêtre « Défier un ami » (migration 104).
export type QFriends = { shown: number; sent: number; opened: number; joined: number; played: number };
export const getQuizFriends = (days: number | null) => call<QFriends>('studio_quiz_friends', { p_days: days });
// Fenêtres de félicitations (migration 113).
export type QCheers = { rank: number; mile: number; share: number };
export const getQuizCheers = (days: number | null) => call<QCheers>('studio_quiz_cheers', { p_days: days });
// Lien de retour par WhatsApp (migration 118).
export type QReturn = { shown: number; sent: number; back: number; players: number; returned: number };
export const getQuizReturn = (days: number | null) => call<QReturn>('studio_quiz_return', { p_days: days });
export type QDemo = { since: string | null; visits: number; start: number; finish: number; signup: number };
export const getQuizDemo = (days: number | null) => call<QDemo>('studio_quiz_demo', { p_days: days });
