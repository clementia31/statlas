import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/supabase-admin';
import { TECH_EMAIL_DOMAIN } from '@/lib/quiz-return';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Porte du lien de retour personnel (migration 118). Trois demandes :
//   new  : un joueur connecté fait connaître son lien (on ne garde que l'empreinte du jeton) ;
//   peek : à qui est ce lien (pseudo seulement), avant de changer de joueur sur un appareil ;
//   open : rouvre la session du joueur sur l'appareil qui présente le lien.
// Le lien vaut accès au compte : le jeton (32 octets au hasard) ne figure jamais dans une adresse envoyée au serveur
// (il est après le « # ») ni dans un journal. Rien n'est gardé en mémoire par le réseau.
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'cache-control': 'no-store' } });
const hashOf = (token: string) => createHash('sha256').update(token).digest('hex');

export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get('origin');
    if (origin && new URL(origin).host !== (req.headers.get('host') ?? '')) return json({ error: 'origin' }, 403);
    const text = await req.text();
    if (text.length > 400) return json({ error: 'bad' }, 400);
    const body = JSON.parse(text) as { action?: unknown; token?: unknown };
    const token = typeof body.token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(body.token) ? body.token : null;
    if (!token) return json({ error: 'bad' }, 400);
    const db = adminClient();
    if (!db) return json({ error: 'off' }, 503);

    if (body.action === 'new') {
      const bearer = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
      if (!bearer) return json({ error: 'auth' }, 401);
      const { data: who } = await db.auth.getUser(bearer);
      const user = who?.user;
      if (!user) return json({ error: 'auth' }, 401);
      if (!user.email) {
        const { error } = await db.auth.admin.updateUserById(user.id, { email: `${user.id}@${TECH_EMAIL_DOMAIN}`, email_confirm: true });
        if (error) return json({ error: 'email' }, 500);
      }
      const { data: ok, error } = await db.rpc('quiz_return_new', { p_uid: user.id, p_hash: hashOf(token) });
      if (error) return json({ error: 'db' }, 500);
      return ok ? json({ ok: true }) : json({ error: 'profile' }, 409);
    }

    if (body.action === 'peek' || body.action === 'open') {
      const use = body.action === 'open';
      const { data: found, error } = await db.rpc('quiz_return_find', { p_hash: hashOf(token), p_use: use });
      if (error) return json({ error: 'db' }, 500);
      const owner = found as { id: string; username: string } | null;
      if (!owner) return json({ error: 'gone' }, 404);
      if (!use) return json({ id: owner.id, username: owner.username });

      const { data: got } = await db.auth.admin.getUserById(owner.id);
      let email = got?.user?.email ?? '';
      if (!got?.user) return json({ error: 'gone' }, 404);
      if (!email) {
        email = `${owner.id}@${TECH_EMAIL_DOMAIN}`;
        const { error: e1 } = await db.auth.admin.updateUserById(owner.id, { email, email_confirm: true });
        if (e1) return json({ error: 'email' }, 500);
      }
      // Un lien de connexion à usage unique, jamais envoyé par e-mail : on l'échange ici même contre une session.
      const { data: link, error: e2 } = await db.auth.admin.generateLink({ type: 'magiclink', email });
      const hashed = link?.properties?.hashed_token;
      if (e2 || !hashed) return json({ error: 'link' }, 500);
      const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        global: { fetch: (input: any, init?: any) => fetch(input, { ...init, cache: 'no-store' }) },
      });
      const { data: opened, error: e3 } = await anon.auth.verifyOtp({ token_hash: hashed, type: 'magiclink' });
      const session = opened?.session;
      if (e3 || !session || session.user.id !== owner.id) return json({ error: 'session' }, 500);
      // Cette session ne prouve aucune adresse e-mail : on la note, pour le vote des Polls.
      let sid: string | null = null;
      try { sid = JSON.parse(Buffer.from(session.access_token.split('.')[1], 'base64url').toString()).session_id ?? null; } catch { sid = null; }
      if (!sid || !/^[0-9a-f-]{36}$/i.test(sid)) return json({ error: 'session' }, 500);
      const { error: e4 } = await db.rpc('quiz_return_mark', { p_session: sid, p_uid: owner.id });
      if (e4) return json({ error: 'db' }, 500);
      return json({ access_token: session.access_token, refresh_token: session.refresh_token, id: owner.id });
    }
    return json({ error: 'bad' }, 400);
  } catch {
    return json({ error: 'bad' }, 400);
  }
}
