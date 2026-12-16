import 'server-only';
import { adminClient } from './supabase-admin';

// Lectures du Studio › Polls (clé de service, toujours en direct).
export type StudioPoll = {
  id: string;
  slug: string;
  poll_type: 'guess' | 'debate';
  question: string;
  opens_at: string;
  closes_at: string;
  closed_early_at: string | null;
  is_published: boolean;
  in_banner: boolean;
  data_year: number | null;
  proposed_by: string | null;
  proposal_note: string | null;
  reviewed_at: string | null;
  article_title: string | null;
  source: string | null;
  options: { label: string; is_correct: boolean }[];
  votes: number;
  chain_ok: boolean;
  first_broken_seq: number | null;
  final_hash: string;
};

export type Rejection = { id: number; question: string; reason: string };

export async function getStudioPolls(): Promise<{ polls: StudioPoll[]; rejections: Rejection[]; votes7d: number; readers: number; error: string | null }> {
  const db = adminClient();
  if (!db) return { polls: [], rejections: [], votes7d: 0, readers: 0, error: 'Service key missing: add SUPABASE_SERVICE_ROLE_KEY in Vercel.' };
  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const [polls, options, chains, votes, readers, rejections, articles, indicators] = await Promise.all([
    db.from('polls').select('id, slug, poll_type, question, opens_at, closes_at, closed_early_at, is_published, in_banner, data_year, proposed_by, proposal_note, reviewed_at, article_id, indicator_id').order('opens_at', { ascending: false }).limit(200),
    db.from('poll_options').select('poll_id, label, is_correct, position').order('position', { ascending: true }).limit(2000),
    db.rpc('verify_poll_chains'),
    db.from('poll_votes').select('seq', { count: 'exact', head: true }).gte('created_at', since),
    db.from('reader_profiles').select('id', { count: 'exact', head: true }),
    db.from('poll_proposal_rejections').select('id, question, reason').is('dismissed_at', null).order('created_at', { ascending: false }).limit(20),
    db.from('articles').select('id, title').limit(500),
    db.from('indicator_catalog').select('id, source_name'),
  ]);
  const title = new Map<string, string>(((articles.data as any[]) ?? []).map((a) => [a.id, a.title]));
  const src = new Map<string, string | null>(((indicators.data as any[]) ?? []).map((i) => [i.id, i.source_name ?? null]));
  const error = polls.error?.message ?? chains.error?.message ?? null;
  const chain = new Map<string, any>(((chains.data as any[]) ?? []).map((c) => [c.poll_id, c]));
  return {
    polls: ((polls.data as any[]) ?? []).map((p) => {
      const c = chain.get(p.id);
      return {
        ...p,
        article_title: p.article_id ? title.get(p.article_id) ?? null : null,
        source: p.indicator_id ? src.get(p.indicator_id) ?? null : null,
        options: ((options.data as any[]) ?? []).filter((o) => o.poll_id === p.id).map((o) => ({ label: o.label, is_correct: o.is_correct })),
        votes: Number(c?.votes ?? 0),
        chain_ok: c ? !!c.chain_ok : true,
        first_broken_seq: c?.first_broken_seq ?? null,
        final_hash: c?.final_hash ?? '',
      };
    }),
    rejections: ((rejections.data as any[]) ?? []) as Rejection[],
    votes7d: votes.count ?? 0,
    readers: readers.count ?? 0,
    error,
  };
}

export async function getPollFormData() {
  const db = adminClient();
  if (!db) return { indicators: [], countries: [], articles: [] };
  const [indicators, countries, articles] = await Promise.all([
    db.from('indicator_catalog').select('slug, name, last_actual_year, last_year').order('name', { ascending: true }),
    db.from('entities').select('id, name_default').eq('entity_type', 'country').not('iso_code', 'is', null).order('name_default', { ascending: true }),
    db.from('articles').select('id, title').order('published_at', { ascending: false }).limit(200),
  ]);
  return {
    indicators: ((indicators.data as any[]) ?? []).map((i) => ({ slug: i.slug as string, name: i.name as string, year: (i.last_actual_year ?? i.last_year ?? null) as number | null })),
    countries: ((countries.data as any[]) ?? []).map((c) => ({ id: c.id as string, name: c.name_default as string })),
    articles: ((articles.data as any[]) ?? []).map((a) => ({ id: a.id as string, title: a.title as string })),
  };
}
