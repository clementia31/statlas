"""Silhouettes des pays pour la catégorie « Country shapes » du quiz (22 déc. 2026, demande de Clem : pays seulement).
Source : Natural Earth, pays au 1:50 000 000 (domaine public). Sortie : data/seeds/quiz/shapes.json, une ligne par pays :
code à deux lettres, continent, niveau de départ et tracé (attribut « d » d'un chemin SVG, cadre 100 × 100).
Projection de Mercator : c'est la forme que l'on voit sur la plupart des cartes.
Gardé pour un pays : le plus grand morceau, puis les morceaux d'au moins 0,8 % de sa surface proches d'un
morceau déjà gardé à moins de 3° (la Corse, la Sicile ; pas la Guyane, Hawaï, l'Alaska, le Svalbard, Madère ni les Galápagos),
plus tout morceau d'au moins un quart du plus grand, même éloigné (les deux moitiés de la Malaisie).
Écartés : les pays de moins de 2 000 km², les petits archipels sans île dominante (Bahamas, Fidji, Cap-Vert… : silhouette illisible) et ceux dont le contour est disputé, pour rester neutre :
le fichier trace forcément une version de la frontière (Crimée, Sahara occidental, Cachemire, Golan, Kosovo, Chypre du Nord,
Somaliland, Abyei…).
Usage : python3 shapes.py ne_50m_admin_0_countries.geojson sortie.json"""
import json, math, sys

DISPUTED = {'RU', 'UA', 'MA', 'EH', 'IN', 'PK', 'CN', 'TW', 'IL', 'PS', 'RS', 'XK', 'CY', 'SO', 'GE', 'AZ', 'AM', 'SD', 'SS', 'SY'}
CONT = {'Africa': 'AF', 'Asia': 'AS', 'Europe': 'EU', 'North America': 'NA', 'South America': 'SA', 'Oceania': 'OC'}

def merc(lon, lat):
    lat = max(-85.0, min(85.0, lat))
    return math.radians(lon), -math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))

def area_km2(ring):  # surface sphérique approchée d'un anneau lon/lat
    s = 0.0
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        s += math.radians(x2 - x1) * (2 + math.sin(math.radians(y1)) + math.sin(math.radians(y2)))
    return abs(s) * 6371.0 ** 2 / 2

def bbox(ring):
    xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
    return min(xs), min(ys), max(xs), max(ys)

def gap(a, b):  # écart en degrés entre deux cadres
    dx = max(0, max(a[0], b[0]) - min(a[2], b[2])); dy = max(0, max(a[1], b[1]) - min(a[3], b[3]))
    return math.hypot(dx, dy)

def simplify(pts, tol):  # Douglas-Peucker sur un anneau fermé : on le coupe d'abord au point le plus éloigné du départ
    if len(pts) < 5: return pts
    far = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]))
    keep = [False] * len(pts); keep[0] = keep[-1] = keep[far] = True; stack = [(0, far), (far, len(pts) - 1)]
    while stack:
        a, b = stack.pop(); (x1, y1), (x2, y2) = pts[a], pts[b]; dmax, idx = 0.0, None
        L = math.hypot(x2 - x1, y2 - y1) or 1e-12
        for i in range(a + 1, b):
            d = abs((x2 - x1) * (y1 - pts[i][1]) - (x1 - pts[i][0]) * (y2 - y1)) / L
            if d > dmax: dmax, idx = d, i
        if idx is not None and dmax > tol:
            keep[idx] = True; stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]

out, skipped = [], {}
for f in json.load(open(sys.argv[1]))['features']:
    p = f['properties']
    iso = p.get('ISO_A2_EH') if p.get('ISO_A2_EH') not in (None, '-99') else p.get('ISO_A2')
    if not iso or iso == '-99' or p.get('TYPE') not in ('Sovereign country', 'Country', 'Sovereignty'): skipped[p.get('NAME')] = 'not a country'; continue
    if iso in DISPUTED: skipped[p['NAME']] = 'disputed outline'; continue
    if p.get('CONTINENT') not in CONT: skipped[p['NAME']] = 'no continent'; continue
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    rings = [[(x, y) for x, y in poly[0]] for poly in polys]
    if max(x for r in rings for x, _ in r) - min(x for r in rings for x, _ in r) > 300:  # pays à cheval sur le 180e méridien
        rings = [[(x + 360 if x < 0 else x, y) for x, y in r] for r in rings]
    rings.sort(key=area_km2, reverse=True); big = area_km2(rings[0]); total = sum(map(area_km2, rings))
    if total < 2000: skipped[p['NAME']] = 'too small'; continue
    kept = [rings[0]] + [r for r in rings[1:] if area_km2(r) >= 0.25 * big]  # un grand morceau fait partie de la silhouette, même loin (Malaisie)
    rest = [r for r in rings[1:] if 0.008 * big <= area_km2(r) < 0.25 * big]; grown = True
    while grown:
        grown = False
        for r in list(rest):
            if any(gap(bbox(r), bbox(k)) <= 3 for k in kept): kept.append(r); rest.remove(r); grown = True
    if total < 30000 and big < 0.7 * sum(map(area_km2, kept)): skipped[p['NAME']] = 'scattered islands'; continue
    proj = [[merc(x, y) for x, y in r] for r in kept]
    xs = [x for r in proj for x, _ in r]; ys = [y for r in proj for _, y in r]
    w, h = max(xs) - min(xs), max(ys) - min(ys); k = 92 / max(w, h); ox = (100 - w * k) / 2 - min(xs) * k; oy = (100 - h * k) / 2 - min(ys) * k
    d = ''
    for r in proj:
        pts = simplify([(x * k + ox, y * k + oy) for x, y in r], 0.22)
        if len(pts) < 4: continue
        d += 'M' + 'L'.join(f'{round(x, 1):g} {round(y, 1):g}' for x, y in pts[:-1]) + 'Z'
    pop = p.get('POP_EST') or 0
    lvl = 1 if (pop >= 50e6 or total >= 1.5e6) else 2 if pop >= 10e6 else 3
    out.append(dict(iso=iso.lower(), name=p['NAME'], cont=CONT[p['CONTINENT']], level=lvl, d=d))
out.sort(key=lambda o: o['iso'])
assert len({o['iso'] for o in out}) == len(out)
json.dump([{k: o[k] for k in ('iso', 'cont', 'level', 'd')} for o in out], open(sys.argv[2], 'w'), separators=(',', ':'))
import collections
print(len(out), 'countries;', 'levels', collections.Counter(o['level'] for o in out), 'continents', collections.Counter(o['cont'] for o in out))
print('longest path', max(len(o['d']) for o in out), max(out, key=lambda o: len(o['d']))['name'], '; mean', sum(len(o['d']) for o in out) // len(out), '; file bytes', len(open(sys.argv[2]).read()))
print('skipped:', collections.Counter(skipped.values()), sorted(k for k, v in skipped.items() if v == 'disputed outline'))
json.dump(out, open('/tmp/shapes_named.json', 'w'))
