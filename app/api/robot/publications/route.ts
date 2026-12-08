import { adminClient } from '@/lib/supabase-admin';
import { Account, Post, resolveMedia } from '@/lib/studio';
import { SITE, robotRefusal } from '@/lib/robot';

export const dynamic = 'force-dynamic';

// Porte du robot, lecture : uniquement les publications validées dans le Studio (« approved ») dont l'heure est venue,
// sur un compte actif. Rien d'autre n'est visible d'ici (ni idées, ni brouillons, ni notes internes).
export async function GET(req: Request) {
  const refused = robotRefusal(req);
  if (refused) return refused;
  const db = adminClient();
  if (!db) return Response.json({ error: 'Not configured.' }, { status: 503 });
  const [{ data: posts, error }, { data: accounts }] = await Promise.all([
    db.from('social_posts').select('*').eq('status', 'approved').not('account', 'is', null).order('scheduled_at', { ascending: true, nullsFirst: true }).limit(50),
    db.from('studio_social_accounts').select('*').eq('active', true),
  ]);
  if (error) return Response.json({ error: 'Could not read the publications.' }, { status: 500 });
  const acc = new Map(((accounts as Account[]) ?? []).map((a) => [a.slug, a]));
  const now = Date.now();
  const due = ((posts as Post[]) ?? []).filter((p) => acc.has(p.account!) && (!p.scheduled_at || new Date(p.scheduled_at).getTime() <= now));
  const abs = (u: string | null) => (u && u.startsWith('/') ? `${SITE}${u}` : u);
  const items = (await resolveMedia(due)).map((p) => {
    const a = acc.get(p.account!)!;
    return {
      id: p.id,
      account: { slug: a.slug, network: a.network, handle: a.handle },
      kind: p.kind,
      media_url: abs(p.media_url),
      poster_url: abs(p.poster_url),
      caption: p.caption ?? '',
      scheduled_at: p.scheduled_at,
    };
  });
  return Response.json({ publications: items }, { headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}
