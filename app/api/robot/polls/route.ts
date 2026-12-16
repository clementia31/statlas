import { adminClient } from '@/lib/supabase-admin';
import { importProposals } from '@/lib/poll-builder';
import { robotRefusal } from '@/lib/robot';

export const dynamic = 'force-dynamic';
const headers = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };

// Porte des propositions de questions (clé POLL_PROPOSALS_KEY, créée par Clem dans Vercel ; sans elle, la porte est fermée).
// Elle ne sait faire que deux choses : lire de quoi préparer des questions (indicateurs, articles, questions déjà prévues)
// et déposer des brouillons « To approve ». Elle ne publie rien, ne lit aucun vote, aucun lecteur, et ne modifie rien d'existant.
export async function GET(req: Request) {
  const refused = robotRefusal(req, 'POLL_PROPOSALS_KEY');
  if (refused) return refused;
  const db = adminClient();
  if (!db) return Response.json({ error: 'Not configured.' }, { status: 503, headers });
  const [indicators, articles, polls] = await Promise.all([
    db.from('indicator_catalog').select('slug, name, unit, last_actual_year, source_name').order('name', { ascending: true }),
    db.from('articles').select('slug, title, published_at').order('published_at', { ascending: false }).limit(100),
    db.from('polls').select('question, poll_type, opens_at, closes_at, is_published, proposed_by, reviewed_at').order('opens_at', { ascending: false }).limit(100),
  ]);
  return Response.json({ indicators: indicators.data ?? [], articles: articles.data ?? [], polls: polls.data ?? [] }, { headers });
}

export async function POST(req: Request) {
  const refused = robotRefusal(req, 'POLL_PROPOSALS_KEY');
  if (refused) return refused;
  const db = adminClient();
  if (!db) return Response.json({ error: 'Not configured.' }, { status: 503, headers });
  const body = await req.json().catch(() => null);
  const res = await importProposals(db, body);
  if (res.error) return Response.json({ error: res.error }, { status: 400, headers });
  return Response.json({ added: res.added, refused: res.refused }, { headers });
}
