import { NextResponse } from 'next/server';
import { adminClient } from '@/lib/supabase-admin';
import { isUuid } from '@/lib/studio';

export const dynamic = 'force-dynamic';

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v);
  // Guillemets CSV ; une valeur commençant par = + - @ est neutralisée pour les tableurs.
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

// Fichier d'audit d'une question (Studio seulement, protégé par le middleware) : tous les votes, anonymes, avec leur chaîne d'empreintes.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const db = adminClient();
  if (!db) return NextResponse.json({ error: 'no service key' }, { status: 503 });
  if (!isUuid(params.id)) return NextResponse.json({ error: 'unknown poll' }, { status: 404 });
  const { data: poll } = await db.from('polls').select('slug, question, opens_at, closes_at, closed_early_at').eq('id', params.id).maybeSingle();
  if (!poll) return NextResponse.json({ error: 'unknown poll' }, { status: 404 });

  const rows: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.rpc('export_poll_audit', { p_poll_id: params.id }).range(from, from + 999);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const { data: chain } = await db.rpc('verify_poll_chains', { p_poll_id: params.id });
  const c = (chain as any[] | null)?.[0];
  const exported = new Date().toISOString();
  const head = ['seq', 'option', 'nationality', 'residence', 'age_band', 'voted_at_utc', 'prev_hash', 'row_hash'];
  const lines = [
    `# Statlas poll audit file`,
    `# Poll: ${poll.slug}`,
    `# Question: ${poll.question.replace(/[\r\n]+/g, ' ')}`,
    `# Opened: ${poll.opens_at} | Closes: ${poll.closes_at}${poll.closed_early_at ? ` | Closed early: ${poll.closed_early_at}` : ''}`,
    `# Votes: ${rows.length} | Chain intact: ${c ? (c.chain_ok ? 'yes' : `NO, first broken vote seq ${c.first_broken_seq}`) : 'unknown'} | Final hash: ${c?.final_hash ?? ''}`,
    `# Exported: ${exported}`,
    head.join(','),
    ...rows.map((r) => [r.seq, r.option_label, r.nationality, r.residence, r.age_band, r.voted_at, r.prev_hash, r.row_hash].map(cell).join(',')),
  ];
  return new NextResponse(lines.join('\n') + '\n', {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="statlas-poll-${poll.slug}-audit-${exported.slice(0, 10)}.csv"`,
      'x-robots-tag': 'noindex',
      'cache-control': 'no-store',
    },
  });
}
