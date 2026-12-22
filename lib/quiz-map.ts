// Carte du classement des pays (22 déc. 2026, maquette validée par Clem) : or, argent, bronze, puis du vert foncé au rouge foncé.
// Le même calcul sert à l'écran (SVG) et à l'image à partager (dessin dans le navigateur).
import { geoAzimuthalEqualArea, geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo';
import { feature } from 'topojson-client';
import { ISO } from './iso';

export const MAP_REGIONS = ['world', 'europe', 'africa', 'asia', 'northAmerica', 'southAmerica', 'oceania', 'middleEast', 'centralAmerica', 'balkans', 'southEastAsia', 'northAfrica', 'westAfrica'] as const;
export type MapRegion = (typeof MAP_REGIONS)[number];

type Def = { has: (iso: string) => boolean; box: [number, number, number, number] }; // ouest, sud, est, nord (est > 180 : au-delà de la ligne de date)
const among = (list: string) => { const s = new Set(list.split(' ')); return (iso: string) => s.has(iso); };
const inside = (region: string, ...subs: string[]) => (iso: string) => ISO[iso]?.[1] === region && (subs.length === 0 || subs.includes(ISO[iso][2]));
const plus = (f: (iso: string) => boolean, more: string) => { const g = among(more); return (iso: string) => f(iso) || g(iso); };
const REGIONS: Record<Exclude<MapRegion, 'world'>, Def> = {
  europe: { has: plus(inside('Europe'), 'TR CY'), box: [-13, 35, 42, 68.5] },
  africa: { has: inside('Africa'), box: [-19, -35, 53, 37.5] },
  asia: { has: plus(inside('Asia'), 'RU'), box: [30, -9, 142, 52] },
  northAmerica: { has: inside('Americas', 'North America', 'Central America', 'Caribbean'), box: [-150, 9, -56, 68] },
  southAmerica: { has: inside('Americas', 'South America'), box: [-82, -55, -34, 13] },
  oceania: { has: inside('Oceania'), box: [113, -47, 205, 12] },
  middleEast: { has: among('TR SY LB IL PS JO IQ IR SA YE OM AE QA BH KW EG CY'), box: [25, 12.5, 63, 42] },
  centralAmerica: { has: plus(inside('Americas', 'Central America', 'Caribbean'), 'MX'), box: [-108, 7, -59, 28] },
  balkans: { has: among('AL BA BG HR GR XK ME MK RO RS SI'), box: [13.5, 35, 29.5, 48.2] },
  southEastAsia: { has: inside('Asia', 'South-Eastern Asia'), box: [92.5, -10.5, 141, 28] },
  northAfrica: { has: among('MA DZ TN LY EG SD MR'), box: [-17, 9, 38, 37.5] },
  westAfrica: { has: plus(inside('Africa', 'Western Africa'), 'MR'), box: [-24.5, 4, 16, 27] },
};
export const inRegion = (region: MapRegion, iso: string) => region === 'world' || REGIONS[region].has(iso.toUpperCase());

export type MapFeature = { id: string; geometry: { type: 'MultiPolygon'; coordinates: [number, number][][][] } };
let cache: Promise<MapFeature[]> | null = null;
export function loadWorld(): Promise<MapFeature[]> {
  cache ??= fetch('/geo/quiz-world.json').then((r) => { if (!r.ok) throw new Error('map'); return r.json(); })
    .then((t) => (feature(t, t.objects.c) as any).features as MapFeature[]).catch((e) => { cache = null; throw e; });
  return cache;
}

export const MEDALS = ['#E3AE12', '#AEB6C2', '#B8703A'];
export const NOT_RANKED = '#E4DFD2', AROUND = '#EFEBE1', HATCH: [string, string] = ['#D9D5CB', '#9A968C'];
const STOPS: [number, string][] = [[0, '#12502B'], [0.25, '#2E8B4E'], [0.5, '#CBE7C3'], [0.5001, '#F7CFC7'], [0.78, '#D9584A'], [1, '#7F1510']];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// Au-dessous de vingt pays classés, le rouge n'apparaît pas encore : être cinquième sur cinq n'est pas être dernier du monde.
export function rankColour(rank: number, total: number): string {
  if (rank <= 3) return MEDALS[rank - 1];
  const t = Math.min(1, (rank - 4) / Math.max(1, Math.max(total, 20) * (total < 20 ? 2 : 1) - 4));
  let i = 1; while (STOPS[i][0] < t) i++;
  const [a, b] = [STOPS[i - 1], STOPS[i]], k = (t - a[0]) / (b[0] - a[0]), x = rgb(a[1]), y = rgb(b[1]);
  return `#${x.map((v, j) => Math.round(v + (y[j] - v) * k).toString(16).padStart(2, '0')).join('')}`;
}
export function inkOn(h: string): string {
  const [r, g, b] = rgb(h).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18 ? '#FFFFFF' : '#15171A';
}

export type MapShape = { iso: string; d: string; fill: string; kind: 'member' | 'around' | 'disputed' };
export type MapLabel = { iso: string; x: number; y: number; size: number; text: string; ink: string };
export type MapPill = { iso: string; x: number; y: number; w: number; h: number; cx: number; cy: number; size: number; text: string; fill: string; ink: string };
export type MapLayout = { w: number; h: number; shapes: MapShape[]; dots: { iso: string; x: number; y: number; r: number; fill: string }[]; labels: MapLabel[]; pills: MapPill[] };

type Ring = [number, number][];
const area = (r: Ring) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); };
const contains = (rs: Ring[], x: number, y: number) => { let c = false; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
// Endroit du pays où un numéro de cette largeur (k = largeur / hauteur) a le plus de place.
function room(rs: Ring[], k: number, W: number, H: number) {
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (const [x, y] of rs[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1);
  if (x1 <= x0 || y1 <= y0) return null;
  let best: { v: number; d: number; x: number; y: number } | null = null; const N = 18;
  for (let a = 1; a < N; a++) for (let b = 1; b < N; b++) {
    const x = x0 + ((x1 - x0) * a) / N, y = y0 + ((y1 - y0) * b) / N;
    if (!contains(rs, x, y)) continue;
    let d = Math.min(x / k, (W - x) / k, y, H - y);
    for (const r of rs) for (let i = 1; i < r.length && d > 0; i++) {
      const ax = (r[i - 1][0] - x) / k, ay = r[i - 1][1] - y, bx = (r[i][0] - x) / k - ax, by = r[i][1] - y - ay, L = bx * bx + by * by, t = L ? Math.max(0, Math.min(1, -(ax * bx + ay * by) / L)) : 0;
      d = Math.min(d, Math.hypot(ax + t * bx, ay + t * by));
    }
    const v = d - Math.hypot(x - (x0 + x1) / 2, y - (y0 + y1) / 2) * 0.03;
    if (!best || v > best.v) best = { v, d, x, y };
  }
  return best;
}

function projectionFor(region: MapRegion, W: number, H: number, all: MapFeature[]): GeoProjection {
  if (region === 'world') return geoNaturalEarth1().fitExtent([[2, 2], [W - 2, H - 2]], { type: 'FeatureCollection', features: all.map((f) => ({ ...f, type: 'Feature', properties: {} })) } as any);
  const [w, s, e, n] = REGIONS[region].box, pts: [number, number][] = [];
  for (let i = 0; i <= 12; i++) for (const [x, y] of [[w + ((e - w) * i) / 12, s], [w + ((e - w) * i) / 12, n], [w, s + ((n - s) * i) / 12], [e, s + ((n - s) * i) / 12]]) pts.push([x > 180 ? x - 360 : x, y]);
  const p = geoAzimuthalEqualArea().rotate([-(w + e) / 2, -(s + n) / 2]).fitExtent([[W * 0.01, H * 0.01], [W * 0.99, H * 0.99]], { type: 'MultiPoint', coordinates: pts });
  return p.clipExtent([[0, 0], [W, H]]);
}

export function layoutMap(world: MapFeature[], region: MapRegion, ranks: Map<string, number>, total: number, W: number, H: number, font: { min: number; max: number; reach?: number }): MapLayout {
  const proj = projectionFor(region, W, H, world), path = geoPath(proj).digits(1);
  const out: MapLayout = { w: W, h: H, shapes: [], dots: [], labels: [], pills: [] };
  const taken: [number, number, number, number][] = []; // rectangles déjà occupés par un numéro
  const small: { iso: string; rank: number; x: number; y: number; fill: string }[] = [];
  const free = (x: number, y: number, w: number, h: number) => x - w / 2 > 1 && x + w / 2 < W - 1 && y - h / 2 > 1 && y + h / 2 < H - 1 && taken.every((t) => Math.abs(t[0] - x) > (t[2] + w) / 2 + 2 || Math.abs(t[1] - y) > (t[3] + h) / 2 + 2);
  const members = world.filter((f) => f.id.length === 2 && inRegion(region, f.id));
  const order = [...world.filter((f) => !members.includes(f) && f.id !== '!'), ...members, ...world.filter((f) => f.id === '!')];
  for (const f of order) {
    const d = path(f as any); const member = members.includes(f);
    const rank = member ? ranks.get(f.id.toLowerCase()) : undefined;
    const fill = member ? (rank ? rankColour(rank, total) : NOT_RANKED) : f.id === '!' ? HATCH[0] : AROUND;
    if (d) out.shapes.push({ iso: member ? f.id.toLowerCase() : '', d, fill, kind: member ? 'member' : f.id === '!' ? 'disputed' : 'around' });
    if (!member) continue;
    const big = f.geometry.coordinates.map((q) => q.map((r) => r.map((p) => proj(p)).filter(Boolean) as Ring)).sort((a, b) => area(b[0]) - area(a[0]))[0];
    const n = big[0].length, x = big[0].reduce((a, p) => a + p[0], 0) / n, y = big[0].reduce((a, p) => a + p[1], 0) / n, onMap = x > 0 && x < W && y > 0 && y < H;
    // Un pays de quelques points à l'écran reçoit une pastille, sinon il ne se voit pas.
    if (region !== 'world' && onMap && area(big[0]) < font.min * 0.9) out.dots.push({ iso: f.id.toLowerCase(), x, y, r: font.min * 0.26, fill });
    if (!rank) continue;
    const text = String(rank), k = Math.max(0.8, text.length * 0.62), spot = room(big, k, W, H), size = spot ? Math.min(font.max, spot.d * 1.7) : 0;
    if (spot && size >= font.min * 0.72) { const z = Math.max(font.min, size); out.labels.push({ iso: f.id.toLowerCase(), x: spot.x, y: spot.y, size: z, text, ink: inkOn(fill) }); taken.push([spot.x, spot.y, z * k, z]); }
    else if (onMap || spot) small.push({ iso: f.id.toLowerCase(), rank, x: spot?.x ?? x, y: spot?.y ?? y, fill });
  }
  // Trop petit pour contenir son numéro : étiquette à côté, reliée par un trait. Sur la carte du monde, seulement pour les dix premiers.
  // Sur téléphone (reach court), pas d'étiquette loin de son pays : il suffit de le toucher pour lire sa place.
  for (const c of small.sort((a, b) => a.rank - b.rank)) {
    if (region === 'world' && c.rank > 10) continue;
    const size = font.min, text = String(c.rank), w = size * (text.length * 0.62 + 0.8), h = size * 1.4;
    let done = false;
    for (let ring = 1; ring < (font.reach ?? 10) && !done; ring++) for (let a = 0; a < 16 && !done; a++) {
      const t = (a / 16) * 2 * Math.PI + 0.4, x = c.x + Math.cos(t) * (w * 0.5 + ring * size * 0.55), y = c.y + Math.sin(t) * (h * 0.5 + ring * size * 0.55);
      if (!free(x, y, w, h)) continue;
      // D'abord en mer ; sur la terre seulement si rien n'est libre tout près.
      if (ring < 6 && members.some((m) => m.id.toLowerCase() !== c.iso && hits(m, proj, x, y))) continue;
      out.pills.push({ iso: c.iso, x, y, w, h, cx: c.x, cy: c.y, size, text, fill: c.fill, ink: inkOn(c.fill) }); taken.push([x, y, w, h]); done = true;
    }
  }
  return out;
}

const boxes = new WeakMap<MapFeature, [number, number, number, number]>();
function hits(f: MapFeature, proj: GeoProjection, x: number, y: number): boolean {
  const g = proj.invert?.([x, y]); if (!g) return false;
  let b = boxes.get(f);
  if (!b) { b = [180, 90, -180, -90]; for (const q of f.geometry.coordinates) for (const [lon, lat] of q[0]) { b[0] = Math.min(b[0], lon); b[1] = Math.min(b[1], lat); b[2] = Math.max(b[2], lon); b[3] = Math.max(b[3], lat); } boxes.set(f, b); }
  if (g[0] < b[0] || g[0] > b[2] || g[1] < b[1] || g[1] > b[3]) return false;
  return f.geometry.coordinates.some((q) => contains(q, g[0], g[1]));
}
