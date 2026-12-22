// Fond de carte du classement (public/geo/quiz-world.json), tiré de Natural Earth 1:50m (domaine public).
// Usage : node scripts/quiz/world_map.mjs <dossier des fichiers Natural Earth> <dossier node_modules avec topojson-server et topojson-simplify> <sortie>
// Zones au statut disputé : posées par-dessus, hachurées, sans numéro (décision du 22 déc. 2026, règle de neutralité).
import fs from 'fs'; import { createRequire } from 'module';
const [, , dir, mods, out] = process.argv; const req = createRequire(`${mods}/`);
const { topology } = req('topojson-server'), { presimplify, simplify } = req('topojson-simplify');
const read = (f) => JSON.parse(fs.readFileSync(`${dir}/${f}.json`)).features;
// Départements et territoires d'outre-mer rattachés à la France ou aux Pays-Bas dans la source : ce sont des entités à part dans Statlas.
const PARTS = { FR: [['GF', -55, 2, -51, 6], ['GP', -62, 15.7, -60.9, 16.7], ['MQ', -61.4, 14.2, -60.7, 15], ['RE', 55, -21.6, 56, -20.6], ['YT', 44.8, -13.2, 45.5, -12.4]], NL: [['BQ', -69, 11.9, -62, 18]], NO: [['SJ', -10, 70.5, 40, 82]] };
const DISPUTED = ['Demchok', 'Jammu and Kashmir', 'Shaksam Valley', 'Aksai Chin', 'Gilgit-Baltistan', 'Abyei', 'Golan Heights', 'W. Sahara', 'N. Cyprus', 'Somaliland', 'Abkhazia', 'Transnistria', 'South Ossetia', 'Siachen Glacier', 'Crimea', "Donetsk People's Republic", "Luhansk People's Republic"];
const feats = [], polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const add = (id, p) => { const same = id.length === 2 && feats.find((f) => f.id === id); if (same) same.geometry.coordinates.push(...p); else if (p.length) feats.push({ type: 'Feature', id, properties: {}, geometry: { type: 'MultiPolygon', coordinates: p } }); };
for (const f of read('ne_50m_admin_0_countries')) {
  const iso = f.properties.ISO_A2_EH; if (iso === 'AQ') continue;
  const name = f.properties.NAME; if (iso === 'EH' || iso === '-99') { add(DISPUTED.includes(name) ? '!' : '-', polys(f.geometry)); if (!DISPUTED.includes(name)) console.log('sans code :', name); continue; }
  let rest = polys(f.geometry);
  for (const [id, w, s, e, n] of PARTS[iso] ?? []) { if (id === 'SJ') { const isSv = (p) => p[0].every(([, y]) => y > 73); add(id, rest.filter(isSv)); rest = rest.filter((p) => !isSv(p)); continue; }
    const inb = (p) => p[0].every(([x, y]) => x >= w && x <= e && y >= s && y <= n); add(id, rest.filter(inb)); rest = rest.filter((p) => !inb(p)); }
  add(iso, rest);
}
const seen = new Set(); for (const f of read('ne_50m_admin_0_breakaway_disputed_areas')) { const n = f.properties.BRK_NAME; if (DISPUTED.includes(n)) { seen.add(n); add('!', polys(f.geometry)); } }
console.log('zones non trouvées :', DISPUTED.filter((d) => !seen.has(d)));
let t = topology({ c: { type: 'FeatureCollection', features: feats } }, 1e5); t = simplify(presimplify(t), 0.0015);
const { quantize } = req('topojson-client'); t = quantize(t, 3e4); fs.writeFileSync(out, JSON.stringify(t)); console.log(feats.length, 'zones', fs.statSync(out).size, 'octets');
