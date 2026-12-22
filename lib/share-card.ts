// Image à partager (1080 × 1350), dessinée dans le navigateur : aucun calcul côté serveur, aucune donnée envoyée.
// Les drapeaux viennent de /public/flags (jeu flag-icons, licence MIT) : une image prise sur un autre site empêcherait d'exporter le dessin.
export type CardRow = { iso: string; name: string; rank: number; value: string; mine: boolean };
export type ShareCard = { title: string; site: string; play: string; note: string } & (
  | { type: 'win'; you: { iso: string; name: string; score: string }; them: { iso: string; name: string; score: string } }
  | { type: 'rank'; rows: CardRow[] }
  | { type: 'race'; iso: string; done: string; of: string; share: number }
);

const W = 1080, H = 1350, M = 72, IN = W - 2 * M;
const C = { bg: '#F7F5EF', panel: '#FFFFFF', line: '#DEDAD0', text: '#15171A', soft: '#3F4550', muted: '#5B6270', accent: '#1F4FD1', mine: '#E9EFFC', green: '#1C7C4A', track: '#ECE8DE' };

function loadFlag(iso: string): Promise<HTMLImageElement | null> {
  return new Promise((ok) => {
    if (!/^[a-z]{2}$/i.test(iso)) return ok(null);
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = `/flags/${iso.toLowerCase()}.png`;
  });
}

// Outils de dessin communs aux images à partager : polices et drapeaux chargés, texte coupé ou raccourci, cadre arrondi.
export async function cardTools(w0: number, h0: number, serif: string, sans: string, isos: string[]) {
  const cv = document.createElement('canvas');
  cv.width = w0; cv.height = h0;
  const g = cv.getContext('2d');
  if (!g) throw new Error('canvas');
  await Promise.all([`600 96px ${serif}`, `500 32px ${sans}`, `600 32px ${sans}`].map((f) => document.fonts.load(f).catch(() => [])));
  const flags = new Map(await Promise.all(isos.map(async (i) => [i, await loadFlag(i)] as const)));

  const font = (w: number, s: number, f: string) => { g.font = `${w} ${s}px ${f}`; };
  // Texte raccourci par des points de suspension s'il dépasse la largeur donnée.
  const fit = (t: string, max: number) => { if (g.measureText(t).width <= max) return t; let x = t; while (x.length > 1 && g.measureText(`${x}…`).width > max) x = x.slice(0, -1); return `${x.trimEnd()}…`; };
  // Coupe aux espaces ; pour le chinois et le japonais, sans espaces, entre deux caractères.
  const wrap = (t: string, max: number) => {
    const parts = t.match(/[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]|[^\s\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]+\s*|\s+/g) ?? [t];
    const out: string[] = []; let line = '';
    for (const p of parts) {
      if (line && g.measureText((line + p).trimEnd()).width > max && !/^[、。，：！？）」]/.test(p)) { out.push(line.trimEnd()); line = p.trimStart(); } else line += p;
    }
    if (line.trim()) out.push(line.trimEnd());
    return out;
  };
  const box = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const flag = (iso: string, x: number, y: number, w: number) => {
    const h = w * 0.75, img = flags.get(iso);
    g.save(); box(x, y, w, h, Math.max(5, w * 0.03)); g.clip();
    if (img) g.drawImage(img, x, y, w, h); else { g.fillStyle = C.track; g.fillRect(x, y, w, h); }
    g.restore(); box(x, y, w, h, Math.max(5, w * 0.03)); g.strokeStyle = '#CFCABD'; g.lineWidth = 2; g.stroke();
  };
  return { cv, g, font, fit, wrap, box, flag };
}

export async function drawShareCard(card: ShareCard, serif: string, sans: string): Promise<Blob> {
  const isos = card.type === 'win' ? [card.you.iso, card.them.iso] : card.type === 'rank' ? card.rows.map((r) => r.iso) : [card.iso];
  const { cv, g, font, fit, wrap, box, flag } = await cardTools(W, H, serif, sans, isos);
  const note = (t: string, y: number, center = false) => { font(500, 32, sans); g.fillStyle = C.soft; g.textAlign = center ? 'center' : 'left'; wrap(t, IN).forEach((l, i) => g.fillText(l, center ? W / 2 : M, y + i * 46)); g.textAlign = 'left'; };

  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  g.textBaseline = 'alphabetic';
  g.fillStyle = C.text; font(600, 36, serif); g.fillText('Know the World', M, 108); g.fillRect(M, 132, IN, 3);
  // Titre : la plus grande taille qui tient sur deux lignes, sans couper un mot.
  const parts = card.title.split(' · '); // « Portugal : n° 2 · Drapeaux » : le thème va toujours à la ligne
  let size = 98, lines: string[] = [];
  for (; size >= 48; size -= 4) { font(600, size, serif); lines = parts.flatMap((x) => wrap(x, IN)); if (lines.length <= Math.max(2, parts.length) && lines.every((l) => g.measureText(l).width <= IN)) break; }
  lines.slice(0, 3).forEach((l, i) => g.fillText(fit(l, IN), M, 160 + size * (1 + i * 1.08)));
  const top = 160 + size * (1.08 * lines.length + 0.3), bottom = 1210;

  if (card.type === 'win') {
    const fw = 350, y0 = top + (bottom - top - 700) / 2;
    ([[card.you, M, C.green], [card.them, W - M - fw, C.muted]] as const).forEach(([p, x, col]) => {
      flag(p.iso, x, y0, fw);
      g.textAlign = 'center'; g.fillStyle = C.text; font(600, 40, sans); g.fillText(fit(p.name, fw + 60), x + fw / 2, y0 + 330);
      g.fillStyle = col; font(600, 230, serif); g.fillText(p.score, x + fw / 2, y0 + 545); g.textAlign = 'left';
    });
    note(card.note, y0 + 640, true);
  } else if (card.type === 'rank') {
    const rh = 98, h = rh * card.rows.length, y0 = top + (bottom - top - h - 150) / 2;
    g.save(); box(M, y0, IN, h, 24); g.fillStyle = C.panel; g.fill(); g.clip();
    card.rows.forEach((r, i) => {
      const y = y0 + i * rh;
      if (r.mine) { g.fillStyle = C.mine; g.fillRect(M, y, IN, rh); g.fillStyle = C.accent; g.fillRect(M, y, 10, rh); }
      if (i) { g.fillStyle = C.line; g.fillRect(M, y - 1, IN, 2); }
      const by = y + rh / 2 + 15;
      g.fillStyle = C.muted; font(500, 40, sans); g.textAlign = 'center'; g.fillText(String(r.rank), M + 58, by); g.textAlign = 'left';
      flag(r.iso, M + 104, y + rh / 2 - 27, 72);
      g.fillStyle = C.text; font(600, 42, sans); const vw = g.measureText(r.value).width; g.textAlign = 'right'; g.fillText(r.value, W - M - 34, by); g.textAlign = 'left';
      font(r.mine ? 600 : 500, 42, sans); g.fillText(fit(r.name, IN - 204 - 34 - vw - 30), M + 204, by);
    });
    g.restore(); box(M, y0, IN, h, 24); g.strokeStyle = C.line; g.lineWidth = 2; g.stroke();
    note(card.note, y0 + h + 68);
  } else {
    const y0 = top + (bottom - top - 480) / 2;
    flag(card.iso, M, y0, 280);
    g.fillStyle = C.text; font(600, 180, serif); g.fillText(card.done, M + 330, y0 + 168);
    const dx = g.measureText(card.done).width; g.fillStyle = C.muted; font(600, 76, serif); g.fillText(` / ${card.of}`, M + 330 + dx, y0 + 168);
    box(M, y0 + 275, IN, 30, 15); g.fillStyle = C.track; g.fill();
    box(M, y0 + 275, Math.max(30, IN * Math.min(1, card.share)), 30, 15); g.fillStyle = C.accent; g.fill();
    note(card.note, y0 + 375);
  }

  g.fillStyle = '#CFCABD'; g.fillRect(M, 1232, IN, 2);
  font(600, 31, sans); g.fillStyle = C.accent; g.textAlign = 'right'; g.fillText(card.site, W - M, 1290); const sw = g.measureText(card.site).width;
  g.textAlign = 'left'; g.fillStyle = C.text; g.fillText(fit(card.play, IN - sw - 30), M, 1290);
  return new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error('blob'))), 'image/png'));
}
