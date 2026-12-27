// Statlas Polls : types partagés et lectures publiques.
// Les fonctions de lecture acceptent n'importe quel client Supabase : le client serveur (lectures gardées une heure,
// pour le bandeau présent sur toutes les pages) ou le client du navigateur (page /polls, toujours à jour).
import type { SupabaseClient } from '@supabase/supabase-js';

export type PollOption = { id: string; label: string; entity_id: string | null; position: number };

export type Poll = {
  id: string;
  slug: string;
  poll_type: 'guess' | 'debate';
  question: string;
  indicator_id: string | null;
  data_year: number | null;
  article_id: string | null;
  opens_at: string;
  closes_at: string;
  closed_early_at: string | null;
  in_banner: boolean;
  options: PollOption[];
  votes: number;
};

export type PollLinks = {
  articles: Record<string, { slug: string; title: string }>;
  indicators: Record<string, { slug: string; name: string; unit: string; source: string | null }>;
  entities: Record<string, { slug: string; name: string }>;
};

export type TickerItem = { slug: string; question: string; opens_at: string; ends_at: string; votes: number };

export const AGE_BANDS: [string, string][] = [
  ['under_25', 'Under 25'],
  ['25_34', '25 to 34'],
  ['35_44', '35 to 44'],
  ['45_54', '45 to 54'],
  ['55_64', '55 to 64'],
  ['65_plus', '65 and over'],
];

export const USERNAME_RE = /^[A-Za-z0-9_.-]{3,30}$/;
// Ce que le formulaire garde d'un pseudo pendant la saisie : lettres sans accent, chiffres, point, tiret, tiret bas, 30 signes au plus.
// Une adresse e-mail collée ou proposée par le navigateur perd tout ce qui suit le « @ » : le pseudo est public.
export const cleanUsername = (v: string) => v.replace(/^@+/, '').split('@')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '_').replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 30);
// Pseudo qui reste une adresse e-mail (même règle dans la base, migration 103).
export const USERNAME_IS_EMAIL = (u: string) => /(gmail|googlemail|hotmail|protonmail|icloud|yahoo)\.?[a-z]{0,3}(\.[a-z]{0,3})?$/i.test(u) || /(outlook|live|orange|free|sfr|laposte|wanadoo|gmx|web|libero|mail|bol|uol|qq|yandex)\.[a-z]{2,3}(\.[a-z]{2})?$/i.test(u) || /\.(com|net|org|edu)(\.[a-z]{2})?$/i.test(u);
// Pseudos réservés (le même contrôle est dans la base, migration 083 : c'est elle qui fait foi).
export const USERNAME_RESERVED = (u: string) => /(statlas|admin|moderat|official|support|gazette|know.?the.?world)/i.test(u) || ['atlas', 'mercator', 'meridian', 'compass', 'almanac', 'gazetteer', 'bot', 'system', 'staff', 'team'].includes(u.toLowerCase());

// Fin réelle d'une question : la date prévue, ou la clôture anticipée si elle a eu lieu.
export function endsAt(p: { closes_at: string; closed_early_at: string | null }): string {
  return p.closed_early_at && p.closed_early_at < p.closes_at ? p.closed_early_at : p.closes_at;
}

export function pollState(p: { opens_at: string; closes_at: string; closed_early_at: string | null }, now: number): 'upcoming' | 'open' | 'closed' {
  if (now < Date.parse(p.opens_at)) return 'upcoming';
  return now >= Date.parse(endsAt(p)) ? 'closed' : 'open';
}

const POLL_COLUMNS = 'id, slug, poll_type, question, indicator_id, data_year, article_id, opens_at, closes_at, closed_early_at, in_banner';

// Questions publiées, les plus récentes d'abord, avec leurs options et leur nombre de votes.
export async function loadPolls(db: SupabaseClient, limit = 60): Promise<Poll[]> {
  const { data: polls, error } = await db.from('polls').select(POLL_COLUMNS).eq('is_published', true).order('opens_at', { ascending: false }).limit(limit);
  if (error || !polls || polls.length === 0) {
    if (error) console.error('loadPolls:', error.message);
    return [];
  }
  const ids = polls.map((p: any) => p.id);
  const [options, counts] = await Promise.all([
    db.from('poll_options').select('id, poll_id, label, entity_id, position').in('poll_id', ids).order('position', { ascending: true }),
    db.rpc('get_poll_counts', undefined, { get: true }),
  ]);
  const votes = new Map<string, number>(((counts.data as any[]) ?? []).map((c) => [c.poll_id, Number(c.votes)]));
  return (polls as any[]).map((p) => ({
    ...p,
    options: ((options.data as any[]) ?? []).filter((o) => o.poll_id === p.id).map(({ id, label, entity_id, position }) => ({ id, label, entity_id, position })),
    votes: votes.get(p.id) ?? 0,
  }));
}

// Articles, indicateurs et pays cités par les questions (pour les liens « ce que disent les données »).
export async function loadPollLinks(db: SupabaseClient, polls: Poll[]): Promise<PollLinks> {
  const uniq = (xs: (string | null)[]) => Array.from(new Set(xs.filter((x): x is string => !!x)));
  const articleIds = uniq(polls.map((p) => p.article_id));
  const indicatorIds = uniq(polls.map((p) => p.indicator_id));
  const entityIds = uniq(polls.flatMap((p) => p.options.map((o) => o.entity_id)));
  const none = Promise.resolve({ data: [] as any[] });
  const [articles, indicators, entities] = await Promise.all([
    articleIds.length ? db.from('articles').select('id, slug, title').in('id', articleIds) : none,
    indicatorIds.length ? db.from('indicator_catalog').select('id, slug, name, unit, source_name').in('id', indicatorIds) : none,
    entityIds.length ? db.from('entities').select('id, slug, name_default').in('id', entityIds) : none,
  ]);
  return {
    articles: Object.fromEntries(((articles.data as any[]) ?? []).map((a) => [a.id, { slug: a.slug, title: a.title }])),
    indicators: Object.fromEntries(((indicators.data as any[]) ?? []).map((i) => [i.id, { slug: i.slug, name: i.name, unit: i.unit, source: i.source_name ?? null }])),
    entities: Object.fromEntries(((entities.data as any[]) ?? []).map((e) => [e.id, { slug: e.slug, name: e.name_default }])),
  };
}

// Bandeau : questions marquées « in banner », ouvertes, à venir, ou closes depuis moins de deux jours.
// Le tri final (ouverte / close) se fait dans le navigateur, à l'heure réelle du visiteur.
export function tickerItems(polls: Poll[], now = Date.now()): TickerItem[] {
  return polls
    .filter((p) => p.in_banner && Date.parse(endsAt(p)) > now - 2 * 86400000)
    .map((p) => ({ slug: p.slug, question: p.question, opens_at: p.opens_at, ends_at: endsAt(p), votes: p.votes }));
}
