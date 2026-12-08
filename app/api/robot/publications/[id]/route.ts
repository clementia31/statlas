import { revalidatePath } from 'next/cache';
import { adminClient } from '@/lib/supabase-admin';
import { isUuid } from '@/lib/studio';
import { robotRefusal } from '@/lib/robot';

export const dynamic = 'force-dynamic';

// Porte du robot, écriture : la seule action permise est de marquer « publiée » une publication validée,
// avec l'adresse du message sur X (ou Instagram). Body JSON : { "url": "https://x.com/…/status/…" }.
const POST_URL = /^https:\/\/(x\.com|twitter\.com|www\.instagram\.com)\/[\w./-]{3,200}$/;

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const refused = robotRefusal(req);
  if (refused) return refused;
  const db = adminClient();
  if (!db) return Response.json({ error: 'Not configured.' }, { status: 503 });
  if (!isUuid(params.id)) return Response.json({ error: 'Unknown publication.' }, { status: 404 });
  const body = (await req.json().catch(() => null)) as { url?: unknown } | null;
  const url = typeof body?.url === 'string' ? body.url.trim() : '';
  if (!POST_URL.test(url)) return Response.json({ error: 'Give the address of the post on X or Instagram in "url".' }, { status: 400 });

  const { data: post } = await db.from('social_posts').select('id, status, links').eq('id', params.id).maybeSingle();
  if (!post || post.status !== 'approved') return Response.json({ error: 'This publication is not waiting to be published.' }, { status: 409 });
  const net = /instagram\.com/.test(url) ? 'instagram' : 'x';
  const { error } = await db
    .from('social_posts')
    .update({ status: 'published', published_at: new Date().toISOString(), published_by: 'robot', links: { ...(post.links ?? {}), [net]: url }, updated_at: new Date().toISOString() })
    .eq('id', params.id)
    .eq('status', 'approved');
  if (error) return Response.json({ error: 'Could not save.' }, { status: 500 });
  revalidatePath('/studio', 'layout');
  return Response.json({ ok: true }, { headers: { 'cache-control': 'no-store' } });
}
