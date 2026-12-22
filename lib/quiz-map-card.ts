// Image à partager de la carte (1600 × 1200) : même dessin que l'écran, avec le haut du classement en dessous.
import { HATCH, MEDALS, inkOn, layoutMap, loadWorld, type MapRegion } from './quiz-map';
import { cardTools } from './share-card';

export type MapCard = { region: MapRegion; title: string; note: string; ranks: Map<string, number>; total: number; rows: { iso: string; name: string; rank: number }[]; site: string; play: string };

export async function drawMapCard(card: MapCard, serif: string, sans: string): Promise<Blob> {
  const W = 1600, H = 1200, M = 72, IN = W - 2 * M;
  const world = await loadWorld();
  const { cv, g, font, fit, wrap, box, flag } = await cardTools(W, H, serif, sans, card.rows.map((r) => r.iso));
  g.fillStyle = '#F7F5EF'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  g.fillStyle = '#15171A'; font(600, 30, serif); g.fillText('Know the World', M, 82); g.fillRect(M, 104, IN, 3);
  let size = 60; for (; size > 34; size -= 2) { font(600, size, serif); if (g.measureText(card.title).width <= IN) break; }
  g.fillText(fit(card.title, IN), M, 122 + size);
  font(500, 24, sans); g.fillStyle = '#3F4550'; const note = wrap(card.note, IN).slice(0, 2); note.forEach((l, i) => g.fillText(l, M, 122 + size + 40 + i * 32));
  const top = 122 + size + 40 + note.length * 32 - 6, listH = card.rows.length > 5 ? 100 : card.rows.length ? 50 : 0, bottom = 1106 - listH - (listH ? 22 : 0), mh = bottom - top;
  const m = layoutMap(world, card.region, card.ranks, card.total, IN, mh, { min: 15, max: 32 });
  const hatch = document.createElement('canvas'); hatch.width = hatch.height = 8; const hg = hatch.getContext('2d')!;
  hg.fillStyle = HATCH[0]; hg.fillRect(0, 0, 8, 8); hg.strokeStyle = HATCH[1]; hg.lineWidth = 1.6; hg.beginPath(); for (const o of [-8, 0, 8]) { hg.moveTo(o - 1, 9); hg.lineTo(o + 9, -1); } hg.stroke();
  const pattern = g.createPattern(hatch, 'repeat')!;
  g.save(); g.translate(M, top); g.lineJoin = 'round';
  for (const s of m.shapes) { const p = new Path2D(s.d); g.fillStyle = s.kind === 'disputed' ? pattern : s.fill; g.fill(p); g.strokeStyle = '#F7F5EF'; g.lineWidth = 1.2; g.stroke(p); }
  for (const d of m.dots) { g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fillStyle = d.fill; g.fill(); g.strokeStyle = '#5B6270'; g.lineWidth = 1; g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const p of m.pills) { g.strokeStyle = '#3F4550'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(p.cx, p.cy); g.lineTo(p.x, p.y); g.stroke(); }
  for (const p of m.pills) { box(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 5); g.fillStyle = p.fill; g.fill(); g.strokeStyle = '#F7F5EF'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = p.ink; font(700, p.size, sans); g.fillText(p.text, p.x, p.y + 1); }
  for (const l of m.labels) { g.fillStyle = l.ink; font(700, l.size, sans); g.fillText(l.text, l.x, l.y + l.size * 0.04); }
  g.restore(); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const cw = IN / 5;
  card.rows.slice(0, 10).forEach((r, i) => {
    const x = M + (i % 5) * cw, y = bottom + 22 + Math.floor(i / 5) * 50;
    g.textAlign = 'center'; font(700, 25, sans); const t = String(r.rank), nw = Math.max(38, g.measureText(t).width);
    if (r.rank <= 3) { g.beginPath(); g.arc(x + 19, y + 19, 19, 0, 7); g.fillStyle = MEDALS[r.rank - 1]; g.fill(); }
    g.fillStyle = r.rank <= 3 ? inkOn(MEDALS[r.rank - 1]) : '#15171A'; g.fillText(t, x + nw / 2, y + 28); g.textAlign = 'left';
    flag(r.iso, x + nw + 10, y + 1, 48); g.fillStyle = '#15171A'; const room = cw - nw - 80; let z = 25; for (; z > 18; z--) { font(500, z, sans); if (g.measureText(r.name).width <= room) break; } g.fillText(fit(r.name, room), x + nw + 70, y + 28);
  });
  g.fillStyle = '#CFCABD'; g.fillRect(M, 1116, IN, 2);
  font(600, 25, sans); g.fillStyle = '#1F4FD1'; g.textAlign = 'right'; g.fillText(card.site, W - M, 1158); g.textAlign = 'left'; g.fillStyle = '#15171A'; g.fillText(card.play, M, 1158);
  return new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error('blob'))), 'image/png'));
}
