import { cardTools } from './share-card';

// Image à partager du classement d'un joueur (1080 × 1350), dessinée dans le navigateur comme les autres : rien n'est envoyé.
export type RankCard = { tag: string; title: string; who: string; iso: string; line: string; dare: string; site: string; medal: 1 | 2 | 3 | null; badge: [string, string] | null; green: boolean };
const W = 1080, H = 1350, M = 72;
export const MEDAL = { 1: ['#B8860B', '#E8C24A', '#3D2C00'], 2: ['#6F7682', '#CDD2DA', '#23272E'], 3: ['#8A5A2B', '#D9A673', '#3A2208'] } as const;

export async function drawRankCard(c: RankCard, serif: string, sans: string): Promise<Blob> {
  const { cv, g, font, fit, wrap, box, flag } = await cardTools(W, H, serif, sans, [c.iso]);
  g.fillStyle = '#F7F5EF'; g.fillRect(0, 0, W, H);
  g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  g.fillStyle = '#1F4FD1'; font(700, 34, sans); g.fillText('KNOW THE WORLD', W / 2, 112);
  g.fillStyle = '#3F4550'; font(500, 32, sans); g.fillText(fit(c.tag, W - 2 * M), W / 2, 164);
  const cx = W / 2, cy = 430;
  if (c.medal) {
    const [outer, inner, ink] = MEDAL[c.medal];
    g.fillStyle = '#1F4FD1'; g.beginPath(); g.moveTo(cx - 74, 210); g.lineTo(cx - 6, 210); g.lineTo(cx + 22, 330); g.lineTo(cx - 34, 330); g.closePath(); g.fill();
    g.fillStyle = '#163A9C'; g.beginPath(); g.moveTo(cx + 74, 210); g.lineTo(cx + 6, 210); g.lineTo(cx - 22, 330); g.lineTo(cx + 34, 330); g.closePath(); g.fill();
    g.fillStyle = outer; g.beginPath(); g.arc(cx, cy + 20, 158, 0, 7); g.fill();
    g.fillStyle = inner; g.beginPath(); g.arc(cx, cy + 20, 137, 0, 7); g.fill();
    g.strokeStyle = outer; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy + 20, 114, 0, 7); g.stroke();
    g.fillStyle = ink; font(700, 170, serif); g.fillText(String(c.medal), cx, cy + 78);
  } else if (c.badge) {
    g.fillStyle = c.green ? '#1F6B3A' : '#1F4FD1'; g.beginPath(); g.arc(cx, cy, 170, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 144, 0, 7); g.stroke();
    g.fillStyle = '#FFFFFF';
    if (c.badge[0]) { font(700, 46, sans); g.fillText(c.badge[0], cx, cy - 44); }
    font(700, 122, serif); g.fillText(c.badge[1], cx, cy + (c.badge[0] ? 76 : 42));
  }
  // Titre : la plus grande taille qui tient sur deux lignes.
  g.fillStyle = '#15171A';
  let size = 96, lines: string[] = [];
  for (; size >= 52; size -= 4) { font(700, size, serif); lines = wrap(c.title, W - 2 * M); if (lines.length <= 2) break; }
  const ty = 700 + (lines.length === 1 ? size * 0.5 : 0);
  lines.slice(0, 2).forEach((l, i) => g.fillText(fit(l, W - 2 * M), W / 2, ty + i * size * 1.1));
  const y = 700 + size * 2.2 + 30;
  font(600, 50, sans);
  const name = fit(c.who, W - 2 * M - 110), nw = g.measureText(name).width;
  flag(c.iso, (W - nw - 100) / 2, y - 46, 76);
  g.textAlign = 'left'; g.fillText(name, (W - nw - 100) / 2 + 100, y); g.textAlign = 'center';
  g.fillStyle = '#3F4550'; font(500, 34, sans); g.fillText(fit(c.line, W - 2 * M), W / 2, y + 68);
  box(M, 1140, W - 2 * M, 138, 24); g.fillStyle = '#1F4FD1'; g.fill();
  g.fillStyle = '#FFFFFF'; font(700, 42, sans); g.fillText(fit(c.dare, W - 2 * M - 60), W / 2, 1200);
  font(500, 31, sans); g.fillText(c.site, W / 2, 1250);
  return new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error('blob'))), 'image/png'));
}
