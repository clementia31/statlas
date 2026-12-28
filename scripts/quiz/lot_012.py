"""Douzième lot (22 déc. 2026) : géographie, en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py). Trois modèles : le voisin d'un pays, une langue officielle, le continent d'un pays ; plus « sans accès à la mer ».
Source : jeu de données ouvert mledoze/countries (paquet world-countries), déjà utilisé pour les fiches pays et les capitales. Noms de pays et de langues : navigateur (CLDR).
Écartés pour rester neutre : les seize pays au contour disputé (voir migration 078), en question comme en réponse. Langues : liste choisie à la main (pays dont le statut est
stable), puis contrôlée contre le jeu de données ; Mali, Burkina Faso et Niger écartés (statut du français modifié récemment), ainsi que les pays
où la langue n'est officielle que par l'usage (Argentine, Mexique, Chili, Uruguay, Jamaïque, Maurice, États-Unis, Australie), le Burundi (anglais officiel depuis 2014) et l'Irak (turkmène). Continents : aucun pays à cheval ou au rattachement discuté.
Mauvais voisins : même continent, sans frontière commune ; territoires d'outre-mer pris en compte (France, Royaume-Uni, Pays-Bas jamais proposés à tort).
En français et dans les langues à articles, le pays est placé avant deux-points pour éviter les accords. Sortie : data/seeds/quiz/lot-012.json."""
import json, os, random, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py
random.seed(20261222)
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lot_012_facts.json'))); C, G, F = D['country'], D['lang'], D['facts']
for f in F.values(): f['langs'] = ['German' if 'German' in x else x for x in f['langs']]  # « Austro-Bavarian German », « Swiss German »
L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']; A = ['en'] + L
OUT = set('RU UA MA IN PK CN IL RS CY SO GE AM AZ SD SS SY'.split())
THE = {'NL', 'PH', 'US', 'GB', 'AE', 'CF', 'DO', 'MV', 'BS', 'GM', 'CD', 'CG'}
en = lambda c: ('the ' if c in THE else '') + C[c]['en']
Z = lambda *t: dict(zip(A, t))
TB = Z('Which of these countries borders {}?', '{} : lequel de ces pays a une frontière avec ce pays ?', '{}: ¿cuál de estos países tiene frontera con este país?', '{}: qual destes países faz fronteira com esse país?', '{}: quale di questi paesi confina con questo paese?', '{}: какая из этих стран граничит с этой страной?', '以下哪个国家与{}接壤？', '{}と国境を接している国はどれ？', '{}: Bu ülkelerden hangisi bu ülkeyle sınır komşusudur?', '{}: Welches dieser Länder grenzt an dieses Land?', 'Negara mana yang berbatasan dengan {}?')
TL = Z('Which of these is an official language of {}?', '{} : laquelle de ces langues y est officielle ?', '{}: ¿cuál de estos idiomas es oficial en este país?', '{}: qual destes idiomas é oficial nesse país?', '{}: quale di queste lingue è ufficiale in questo paese?', '{}: какой из этих языков там официальный?', '以下哪种语言是{}的官方语言？', '{}の公用語はどれ？', '{}: Bu dillerden hangisi bu ülkede resmî dildir?', '{}: Welche dieser Sprachen ist dort Amtssprache?', 'Manakah bahasa resmi {}?')
TC = Z('On which continent is {}?', '{} : sur quel continent se trouve ce pays ?', '{}: ¿en qué continente está este país?', '{}: em que continente fica esse país?', '{}: in quale continente si trova questo paese?', '{}: на каком континенте находится эта страна?', '{}位于哪个大洲？', '{}はどの大陸（州）にありますか？', '{}: Bu ülke hangi kıtadadır?', '{}: Auf welchem Kontinent liegt dieses Land?', 'Di benua mana {} berada?')
CO = {'AF': Z('Africa', 'Afrique', 'África', 'África', 'Africa', 'Африка', '非洲', 'アフリカ', 'Afrika', 'Afrika', 'Afrika'), 'AS': Z('Asia', 'Asie', 'Asia', 'Ásia', 'Asia', 'Азия', '亚洲', 'アジア', 'Asya', 'Asien', 'Asia'), 'EU': Z('Europe', 'Europe', 'Europa', 'Europa', 'Europa', 'Европа', '欧洲', 'ヨーロッパ', 'Avrupa', 'Europa', 'Eropa'),
      'NA': Z('North America', 'Amérique du Nord', 'América del Norte', 'América do Norte', 'America settentrionale', 'Северная Америка', '北美洲', '北アメリカ', 'Kuzey Amerika', 'Nordamerika', 'Amerika Utara'), 'SA': Z('South America', 'Amérique du Sud', 'América del Sur', 'América do Sul', 'America meridionale', 'Южная Америка', '南美洲', '南アメリカ', 'Güney Amerika', 'Südamerika', 'Amerika Selatan'),
      'OC': Z('Oceania', 'Océanie', 'Oceanía', 'Oceania', 'Oceania', 'Океания', '大洋洲', 'オセアニア', 'Okyanusya', 'Ozeanien', 'Oseania')}
def cont(c):
    f = F[c]; return {'Africa': 'AF', 'Asia': 'AS', 'Europe': 'EU', 'Oceania': 'OC'}.get(f['region']) or ('SA' if f['sub'] == 'South America' else 'NA')
out, seen = [], [0] * 4
def add(lv, q, good, bad):
    pos = [2, 0, 3, 1][len(out) % 4]; o = bad[:pos] + [good] + bad[pos:]; seen[pos] += 1
    assert len(bad) == 3 and all(len({x[l] for x in o}) == 4 for l in A), (q['en'], o)
    out.append(dict(theme='geography', question=q['en'], options=[x['en'] for x in o], answer=pos, level=lv, source='mledoze/countries', i18n={l: dict(question=q[l], options=[x[l] for x in o]) for l in L}))
fill = lambda T, c: {l: T[l].format(en(c) if l == 'en' else C[c][l]) for l in A}
# --- Voisins : niveau, puis « pays:bon voisin »
B = {1: 'US:CA FR:ES ES:PT DE:PL IT:CH BR:AR CA:US PT:ES CH:AT AR:CL BE:NL AT:DE MX:US PE:EC CL:PE EG:LY NL:DE NO:SE',
     2: 'CO:PA UY:BR PY:BO BO:PE EC:CO VE:GY GT:HN CR:NI TH:LA VN:KH MY:TH BD:MM LA:VN KH:TH KE:UG TZ:MZ NG:CM GH:TG SN:GM ZA:BW NA:AO ZW:ZM TN:LY DZ:TN PL:LT CZ:SK HU:RO RO:BG BG:GR GR:AL HR:SI FI:SE DK:DE SE:FI TR:BG IQ:IR SA:YE IE:GB KW:SA SK:PL LT:LV',
     3: 'GY:SR SR:GY HN:SV NI:CR SV:GT BZ:GT KZ:UZ UZ:TJ KG:KZ TJ:KG TM:IR AF:TM OM:YE BN:MY PG:ID TL:ID BJ:NE TG:BJ CI:LR GN:SL CM:GA GA:CG CD:RW RW:BI UG:TZ MW:MZ MZ:MW ZM:MW BW:ZW AO:ZM TD:NE CF:CM ET:DJ ER:DJ MR:ML LR:SL EE:LV LV:EE SI:HR MD:RO AL:MK MK:BG LU:BE BA:ME'}
FORB = {('NL', 'FR'), ('ES', 'GB'), ('SR', 'FR'), ('BR', 'FR'), ('CY', 'GB'), ('AU', 'FR'), ('DK', 'CA'), ('NA', 'ZW')}; FORB |= {(b, a) for a, b in FORB}
sub = lambda c: F[c]['sub']
for lv, s in B.items():
    for it in s.split():
        c, g = it.split(':')
        assert g in F[c]['borders'] and c in F[g]['borders'] and not {c, g} & OUT, it
        k = cont(c); near = [x for x in C if x != c and x != g and x not in OUT and cont(x) == k and x not in F[c]['borders'] and (c, x) not in FORB and F[x]['borders']]
        if k == 'NA' and len(near) < 3 or c in ('US', 'CA'): near = [x for x in ('MX', 'GT', 'BR', 'CO', 'PA') if x not in F[c]['borders'] and x not in (c, g)]
        if c == 'PG': near = ['AU', 'PH', 'NZ']
        if k == 'SA' and len(near) < 3: near += [x for x in ('PA', 'CR', 'MX') if x not in F[c]['borders']]
        # d'abord les pays connus et proches : voisins des voisins, puis même sous-région
        nn = {y for x in F[c]['borders'] for y in F[x]['borders']}
        random.shuffle(near); near.sort(key=lambda x: (x not in nn) + (sub(x) != sub(c)))
        add(lv, fill(TB, c), C[g], [C[x] for x in near[:3]])
# --- Langues officielles
LG = {1: 'BR:pt CU:es CO:es PE:es EG:ar AT:de SN:fr SA:ar', 2: 'MZ:pt AO:pt CV:pt EC:es CI:fr HT:fr CM:fr MG:fr GH:en NG:en KE:en CD:fr JO:ar TN:ar LY:ar QA:ar CR:es LB:ar', 3: 'GW:pt ST:pt TL:pt GQ:es BJ:fr TG:fr GA:fr TD:fr CF:fr CG:fr ZM:en LR:en GY:en FJ:en PG:en SG:en SR:nl MR:ar OM:ar BE:de LU:de CH:it SM:it VU:fr SC:fr BZ:en'}
POOL = {'ar': ['fa', 'tr', 'ur', 'fr', 'en', 'es'], 'de': ['it', 'es', 'en', 'pt', 'fr', 'nl'], 'nl': ['en', 'fr', 'es', 'pt'], 'it': ['es', 'pt', 'nl', 'en']}
for lv, s in LG.items():
    for it in s.split():
        c, g = it.split(':'); assert G[g]['name'] in F[c]['langs'], (it, F[c]['langs']); assert c not in OUT
        bad = [x for x in POOL.get(g, ['pt', 'fr', 'es', 'en', 'nl', 'de']) if x != g and G[x]['name'] not in F[c]['langs'] and not (c == 'LB' and x == 'fr') and not (c in ('MR', 'TN') and x == 'fr') and not (c == 'CV' and x == 'fr') and not (c == 'BZ' and x == 'es') and not (c in ('CO', 'TL') and x == 'en')]
        cap = lambda d: {l: (d[l][0].upper() + d[l][1:]) for l in A}
        add(lv, fill(TL, c), cap(G[g]), [cap(G[x]) for x in bad[:3]])
# --- Continents (aucun pays à cheval sur deux continents)
CT = {1: 'BR PE CA MX JP TH VN KE NG ZA SN IT PT NO PL AU NZ AR CU IE', 2: 'UY PY EC BO NP LA MN QA LK BD MG GH CM TN HR RO IS FJ JM CR HN BZ KH OM', 3: 'SR GY BT BN MV KG LS ER GA BJ MW MD EE SI WS TO VU KI PW NR BB LC DM TJ RW'}
for lv, s in CT.items():
    for c in s.split():
        k = cont(c); assert c not in OUT; bad = [x for x in CO if x != k]; random.shuffle(bad); add(lv, fill(TC, c), CO[k], [CO[x] for x in bad[:3]])
# --- Sans accès à la mer
NC = [(2, 'AF', 'ZM', 'GH AO TZ', Z('Which of these African countries has no coastline?', 'Lequel de ces pays d’Afrique n’a pas d’accès à la mer ?', '¿Cuál de estos países de África no tiene salida al mar?', 'Qual destes países da África não tem saída para o mar?', 'Quale di questi paesi dell’Africa non ha sbocco sul mare?', 'Какая из этих стран Африки не имеет выхода к морю?', '以下哪个非洲国家没有海岸线？', 'アフリカのこの中で、海に面していない国はどれ？', 'Bu Afrika ülkelerinden hangisinin denize kıyısı yoktur?', 'Welches dieser Länder in Afrika hat keine Küste?', 'Manakah negara Afrika berikut yang tidak punya garis pantai?')),
      (2, 'SA', 'BO', 'EC PE UY', Z('Which of these South American countries has no coastline?', 'Lequel de ces pays d’Amérique du Sud n’a pas d’accès à la mer ?', '¿Cuál de estos países de América del Sur no tiene salida al mar?', 'Qual destes países da América do Sul não tem saída para o mar?', 'Quale di questi paesi del Sud America non ha sbocco sul mare?', 'Какая из этих стран Южной Америки не имеет выхода к морю?', '以下哪个南美洲国家没有海岸线？', '南アメリカのこの中で、海に面していない国はどれ？', 'Bu Güney Amerika ülkelerinden hangisinin denize kıyısı yoktur?', 'Welches dieser Länder in Südamerika hat keine Küste?', 'Manakah negara Amerika Selatan berikut yang tidak punya garis pantai?')),
      (2, 'AS', 'LA', 'KH VN TH', Z('Which of these Asian countries has no coastline?', 'Lequel de ces pays d’Asie n’a pas d’accès à la mer ?', '¿Cuál de estos países de Asia no tiene salida al mar?', 'Qual destes países da Ásia não tem saída para o mar?', 'Quale di questi paesi dell’Asia non ha sbocco sul mare?', 'Какая из этих стран Азии не имеет выхода к морю?', '以下哪个亚洲国家没有海岸线？', 'アジアのこの中で、海に面していない国はどれ？', 'Bu Asya ülkelerinden hangisinin denize kıyısı yoktur?', 'Welches dieser Länder in Asien hat keine Küste?', 'Manakah negara Asia berikut yang tidak punya garis pantai?')),
      (1, 'EU', 'CH', 'BE HR PL', Z('Which of these European countries has no coastline?', 'Lequel de ces pays d’Europe n’a pas d’accès à la mer ?', '¿Cuál de estos países de Europa no tiene salida al mar?', 'Qual destes países da Europa não tem saída para o mar?', 'Quale di questi paesi dell’Europa non ha sbocco sul mare?', 'Какая из этих стран Европы не имеет выхода к морю?', '以下哪个欧洲国家没有海岸线？', 'ヨーロッパのこの中で、海に面していない国はどれ？', 'Bu Avrupa ülkelerinden hangisinin denize kıyısı yoktur?', 'Welches dieser Länder in Europa hat keine Küste?', 'Manakah negara Eropa berikut yang tidak punya garis pantai?'))]
for lv, k, g, bad, q in NC:
    bad = bad.split(); assert F[g]['landlocked'] and not any(F[x]['landlocked'] for x in bad) and all(cont(x) == k for x in bad + [g]); add(lv, q, C[g], [C[x] for x in bad])
assert len({q['question'] for q in out}) == len(out), [q['question'] for q in out if [x['question'] for x in out].count(q['question']) > 1]
json.dump(add_langs(out), open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
print(len(out), 'questions ; niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; places', seen)
