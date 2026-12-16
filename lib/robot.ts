import 'server-only';

// Porte du robot de publication : il présente sa clé (PUBLISH_ROBOT_KEY, variable Vercel créée par le propriétaire)
// dans l'en-tête « Authorization: Bearer … ». Sans cette variable, la porte reste fermée.
function same(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export function robotRefusal(req: Request, envName: 'PUBLISH_ROBOT_KEY' | 'POLL_PROPOSALS_KEY' = 'PUBLISH_ROBOT_KEY'): Response | null {
  const key = (process.env[envName] ?? '').trim();
  const headers = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
  if (key.length < 24) return Response.json({ error: 'Door closed.' }, { status: 503, headers });
  const given = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  return given && same(given, key) ? null : Response.json({ error: 'Wrong or missing key.' }, { status: 401, headers });
}

export const SITE = 'https://www.statlasresearch.com';
