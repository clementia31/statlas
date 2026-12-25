import { NextRequest, NextResponse } from 'next/server';
import { getQuizGuests, getQuizMetrics } from '@/lib/studio-quiz';

export const dynamic = 'force-dynamic';

// Export des chiffres du jeu (Studio seulement, protégé par le middleware). Confidentiel.
// group=50 : les pays de moins de 50 joueurs sont regroupés en une ligne, pour un document montré à l'extérieur.
const cell = (v: string | number) => {
  const s = String(v);
  // Un nom qui commencerait par = + - @ serait lu comme une formule par un tableur.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const days = q.get('period') === '7' ? 7 : q.get('period') === 'all' ? null : 30;
  const group = q.get('group') === '50' ? 50 : 0;
  const [{ data: m, error }, { data: guests }] = await Promise.all([getQuizMetrics(days), getQuizGuests(days)]);
  if (!m) return NextResponse.json({ error: error ?? 'no data' }, { status: 503 });
  const span = days === null ? 'since launch' : `last ${days} days`;
  const rate = (r: number, n: number) => (n > 0 ? Math.round((1000 * r) / n) / 10 : '');
  const lines: (string | number)[][] = [
    ['Know the World: metrics', new Date().toISOString().slice(0, 10), `period: ${span}`],
    [],
    ['Metric', 'Value'],
    ['Players, with or without an email (all-time)', m.registered],
    ...(guests ? [['Players with an email (all-time)', guests.all_with_email], ['Players without an email (all-time)', guests.all_without_email]] : []),
    [`New players (${span})`, m.registered_new],
    ['Played at least once (all-time)', m.played],
    ['Active in the last 7 days', m.active7],
    ['Came back on another day (all-time)', m.returned],
    [`Games played (${span})`, m.games],
    [`Practice games against bots (${span})`, m.practice_games],
    [`Duels finished (${span})`, m.duels],
    [`Ties (${span})`, m.ties],
    [`Friend challenge links (${span})`, m.challenge_links],
    [`Friends who joined a challenge (${span})`, m.challenge_friends],
    ['Countries with players', m.countries],
    ['Countries in the public ranking', m.countries_ranked],
    [],
    ['Day', 'Games', 'New players'],
    ...m.daily.map((d) => [d.day, d.games, d.new]),
    [],
    ['Country', 'Players', 'Active 7 days', `Games (${span})`, 'Right answers % (all-time)', `New players (${span})`],
  ];
  const big = m.by_country.filter((r) => r.players >= group);
  const small = m.by_country.filter((r) => r.players < group);
  for (const r of big) lines.push([r.country, r.players, r.active7, r.games, rate(r.correct, r.answers), r.new]);
  if (small.length > 0) {
    const sum = (k: 'players' | 'active7' | 'games' | 'new' | 'answers' | 'correct') => small.reduce((a, r) => a + r[k], 0);
    lines.push([`${small.length} countries under ${group} players`, sum('players'), sum('active7'), sum('games'), rate(sum('correct'), sum('answers')), sum('new')]);
  }
  lines.push([], ['Theme', `Games (${span})`], ...m.themes.map((t) => [t.theme === 'all' ? 'All themes' : t.theme, t.games]));
  const csv = '\uFEFF' + lines.map((l) => l.map(cell).join(',')).join('\n') + '\n';
  return new NextResponse(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="know-the-world-metrics-${new Date().toISOString().slice(0, 10)}.csv"`,
      'x-robots-tag': 'noindex',
      'cache-control': 'no-store',
    },
  });
}
