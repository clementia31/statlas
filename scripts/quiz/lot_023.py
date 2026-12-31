"""Lot 23 (31 déc. 2026, demande de Clem : doubler la partie « amusante », famille 1 = villes). Fabriqué, pas rédigé à la main.
Usage : python3 scripts/quiz/lot_023.py <ne_10m_populated_places.geojson> data/seeds/quiz/lot-023.json
Source : Natural Earth, « populated places » (domaine public), noms des villes dans les treize langues fournis par ce fichier (ils viennent de
Wikidata, CC0). Noms de pays : navigateur (lot_018_countries.json). Frontières et régions : lot_012_facts.json (mledoze/countries).
Deux modèles, comme pour les capitales (dans les deux sens) :
  A. « <ville> : dans quel pays se trouve cette ville ? » (quatre pays) ;  B. « <pays> : laquelle de ces villes se trouve dans ce pays ? » (quatre villes).
Règles :
- jamais une capitale (famille « capitals ») ; États membres de l'ONU ; villes connues listées à la main (FAM1, FAM2, 150 000 habitants au moins),
  plus, par pays, trois autres grandes villes (700 000 habitants, les plus en vue d'abord) ;
- homonymes écartés (Valencia, Hyderabad, San José, Córdoba…) : un nom porté par deux villes du fichier (100 000 habitants) n'est jamais posé ;
- zones disputées écartées (OUT_ADM1, OUT_CITY) ; ni Taïwan, ni Hong Kong, ni Kosovo, ni Palestine (hors de la liste des pays) ;
- une mauvaise réponse ne doit pas pouvoir se défendre : jamais un pays voisin de la bonne réponse, jamais les paires de NEVER (anciens États communs) ;
  mauvaises réponses de la même sous-région d'abord, puis de la même région ;
- le nom de la ville ne doit pas ressembler au nom d'un des pays proposés, dans aucune langue (LEAK : Mexicali, Indianapolis…) ;
- niveau de départ : 1 = FAM1, 2 = FAM2, 3 = les autres ; le jeu le recalcule après 30 réponses.
Pas de question « quelle est la ville la plus peuplée » : les populations du fichier sont anciennes (Lagos, Kinshasa, Luanda ont beaucoup grandi).
Sydney : un énoncé du lot 2 cite déjà « Australia, at Sydney » ; gardée, la ville est trop connue pour être laissée de côté.
Non relu par un locuteur natif."""
import json, os, random, sys, collections, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
A = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id', 'el', 'pl']; L = A[1:]
C = json.load(open(os.path.join(HERE, 'lot_018_countries.json')))
F = json.load(open(os.path.join(HERE, 'lot_012_facts.json')))['facts']
random.seed(20261231 + 23)
TA = dict(zip(A, 'In which country is the city of {}?|{} : dans quel pays se trouve cette ville ?|{}: ¿en qué país está esta ciudad?|{}: em que país fica esta cidade?|{}: in quale paese si trova questa città?|{}: в какой стране находится этот город?|{}位于哪个国家？|{}はどの国にある？|{}: Bu şehir hangi ülkededir?|{}: In welchem Land liegt diese Stadt?|{}: kota ini berada di negara mana?|{}: σε ποια χώρα βρίσκεται αυτή η πόλη;|{}: w którym kraju leży to miasto?'.split('|')))
TB = dict(zip(A, '{}: which of these cities is in this country?|{} : laquelle de ces villes se trouve dans ce pays ?|{}: ¿cuál de estas ciudades está en este país?|{}: qual destas cidades fica neste país?|{}: quale di queste città si trova in questo paese?|{}: какой из этих городов находится в этой стране?|{}：以下哪座城市位于该国？|{}：次のうち、この国にある都市はどれ？|{}: Bu şehirlerden hangisi bu ülkededir?|{}: Welche dieser Städte liegt in diesem Land?|{}: kota manakah yang berada di negara ini?|{}: ποια από αυτές τις πόλεις βρίσκεται σε αυτή τη χώρα;|{}: które z tych miast leży w tym kraju?'.split('|')))
CAP = 3   # villes peu connues (niveau 3) gardées par pays, les plus en vue d'abord
CAP_SOUTH = 6   # Afrique et Amérique du Sud : six, et dès 300 000 habitants (demande de Clem, 31 déc. 2026 : ne pas être centré sur l'Europe)
# Notoriété fixée à la main (niveau de départ seulement ; le fait vient du fichier). Niveau 1 : villes que presque tout le monde situe.
FAM1 = set("""New York City|Los Angeles|Chicago|San Francisco|Miami|Las Vegas|Boston|Houston|Toronto|Vancouver|Montreal|Rio de Janeiro|São Paulo|Sydney|Melbourne|Barcelona|Milan|Venice|Florence|Naples|Munich|Frankfurt|Hamburg|Marseille|Lyon|Manchester|Liverpool|Istanbul|Dubai|Mumbai|Shanghai|Osaka|Kyoto|Saint Petersburg|Casablanca|Marrakesh|Johannesburg|Lagos|Geneva|Zürich|Porto""".split('|'))
FAM2 = set("""Seattle|Dallas|Philadelphia|Detroit|Atlanta|New Orleans|San Diego|Denver|Phoenix|Honolulu|Orlando|Nashville|Calgary|Guadalajara|Monterrey|Cancún|Tijuana|Medellin|Medellín|Cali|Recife|Fortaleza|Porto Alegre|Curitiba|Rosario|Mendoza|Guayaquil|Cusco|Perth|Brisbane|Adelaide|Auckland|Seville|Bilbao|Málaga|Turin|Genoa|Palermo|Bologna|Verona|Cologne|Stuttgart|Düsseldorf|Dresden|Leipzig|Nuremberg|Nice|Bordeaux|Toulouse|Birmingham|Glasgow|Edinburgh|Rotterdam|Antwerp|Kraków|Gdańsk|Wrocław|Thessaloniki|İzmir|Antalya|Bursa|Gothenburg|Salzburg|Basel|Novosibirsk|Yekaterinburg|Kazan|Sochi|Vladivostok|Kharkiv|Odessa|Lviv|Almaty|Samarkand|Karachi|Lahore|Kolkata|Bengaluru|Chennai|Jaipur|Agra|Varanasi|Pune|Guangzhou|Shenzhen|Chengdu|Wuhan|Xi'an|Yokohama|Nagoya|Sapporo|Hiroshima|Fukuoka|Busan|Ho Chi Minh City|Da Nang|Chiang Mai|Surabaya|Bandung|Cebu City|Jeddah|Alexandria|Giza|Luxor|Fez|Tangier|Oran|Mombasa|Durban|Zanzibar|Isfahan|Mashhad|Mandalay|Yangon|Belo Horizonte|Manaus|Belém|Brasília|Mar del Plata|Barranquilla|Arequipa|Cochabamba|Santa Cruz de la Sierra|Maracaibo|Viña del Mar|Kano|Ibadan|Port Harcourt|Douala|Kumasi|Lubumbashi|Bulawayo|Agadir|Sfax|Constantine|Pointe-Noire|Bouaké|Goma|Arusha|Touba|Blantyre|Kisangani|Bobo-Dioulasso|Cuzco|Zanzibar City|Meknes|Meknès|Aswan|Port Said|Iquitos|Florianópolis""".split('|'))
ALSO = {'Kyoto', 'Lagos', 'Johannesburg', 'Yangon', 'Edinburgh'}   # classées « capitale » par le fichier sans être la capitale du pays
OUT_ADM1 = {'Crimea', 'Sevastopol', "Donets'k", "Luhans'k", 'Zaporizhzhya', 'Kherson', 'Jammu and Kashmir', 'Ladakh', 'Arunachal Pradesh',
            'Azad Kashmir', 'Northern Areas', 'Gilgit-Baltistan', 'Golan', 'Abkhazia', 'South Ossetia', 'Nagorno-Karabakh', 'Transnistria'}
OUT_CITY = {'Kaliningrad', 'Jerusalem', 'Mecca', 'Medina', 'Aleppo', 'Mosul', 'Homs', 'Gaza', 'Mariupol', 'Donetsk', 'Luhansk', 'Delhi', 'Belfast', 'Kirkuk', 'Najaf', 'Ciudad Madero Tamaulipas', 'Benoni', 'George Town', 'Naha',
            'Samarkand', 'Giza', 'Fez', 'Cologne', 'St. Louis', 'Port Elizabeth', 'Nelspruit', 'Kom Ombo', 'San Lorenzo', 'Maiquetía', 'Bello', 'Santa Fe', 'Welkom'}   # Port Elizabeth : renommée Gqeberha   # dernière ligne : déjà donnés par un énoncé des lots 14 et 18   # disputé, religieux ou en guerre
NEVER = [{'BD', 'PK'}, {'BD', 'IN'}, {'IN', 'PK'}, {'KR', 'KP'}, {'KR', 'JP'}, {'KP', 'JP'}, {'GR', 'TR'}, {'CY', 'TR'}, {'CY', 'GR'}, {'IE', 'GB'},
         {'RU', 'DE'}, {'RU', 'UA'}, {'RU', 'KZ'}, {'RU', 'UZ'}, {'RU', 'TM'}, {'RU', 'KG'}, {'RU', 'TJ'}, {'RU', 'AM'}, {'RU', 'MD'},
         {'RS', 'HR'}, {'RS', 'SI'}, {'RS', 'BA'}, {'HR', 'BA'}, {'SI', 'BA'}, {'CZ', 'SK'}, {'ET', 'ER'}, {'SD', 'SS'}, {'ID', 'TL'}, {'CN', 'JP'},
         {'DZ', 'FR'}, {'IL', 'EG'}, {'IL', 'SY'}, {'IL', 'JO'}, {'IL', 'LB'}, {'SA', 'YE'}, {'MA', 'ES'}, {'GB', 'AR'}, {'AM', 'AZ'}, {'AM', 'TR'}]
SKIP_COUNTRY = {'IL', 'SY', 'YE', 'SD', 'SS', 'SO', 'LY', 'AF', 'KP'}   # pays en guerre ou trop sensibles pour un jeu

BIG = set()   # pays qui ont une ville de 700 000 habitants : seuls proposés en mauvaise réponse (pas de micro-États)
def fold(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum())
def leak(a, b):
    """Vrai si deux noms se ressemblent : quatre lettres de tête communes, deux caractères en chinois et en japonais."""
    a, b = fold(a), fold(b)
    if not a or not b: return False
    n = 2 if ord(a[0]) > 0x2E80 else 4
    return len(a) >= n and len(b) >= n and (a[:n] == b[:n] or a in b or b in a)

def inside(a, b):
    """Vrai si un nom est contenu dans l'autre (noms d'au moins quatre lettres, trois caractères en chinois et en japonais)."""
    a, b = fold(a), fold(b); n = 3 if a and ord(a[0]) > 0x2E80 else 4
    return len(a) >= n and len(b) >= n and (a in b or b in a)

def load(path):
    P = [x['properties'] for x in json.load(open(path))['features']]
    same = collections.defaultdict(list)
    for p in P:
        if (p['POP_MAX'] or 0) >= 100000: same[fold(p['NAME_EN'] or p['NAME'])].append(p['POP_MAX'])
    def homonym(p):                                    # un autre lieu du même nom, sauf s'il est cinq fois plus petit
        o = sorted(same[fold(p['NAME_EN'] or p['NAME'])], reverse=True)
        return len(o) > 1 and not (p['POP_MAX'] == o[0] and o[0] >= 5 * o[1])
    BIG.update(p['ISO_A2'] for p in P if (p['POP_MAX'] or 0) >= 700000)
    out = []
    for p in P:
        iso = p['ISO_A2']; en = (p['NAME_EN'] or '').strip()
        if iso not in C or iso not in F or iso in SKIP_COUNTRY or not en: continue
        fame = 1 if en in FAM1 else 2 if en in FAM2 else 3
        if p['ADM0CAP'] == 1 or p['FEATURECLA'] in ('Historic place', 'Scientific station') or ('Admin-0' in p['FEATURECLA'] and en not in ALSO): continue
        if p['ADM0NAME'] != p['SOV0NAME'] and p['ADM0NAME'] not in ('United States of America', 'France', 'Spain', 'Netherlands', 'Norway', 'Tanzania', 'South Korea'): continue
        if p['ADM1NAME'] in OUT_ADM1 or en in OUT_CITY or homonym(p): continue
        south = F[iso]['region'] == 'Africa' or F[iso]['sub'] == 'South America'
        if (p['POP_MAX'] or 0) < (150000 if fame < 3 else 300000 if south else 700000): continue
        if fame == 3 and not ((p['SCALERANK'] <= (6 if south else 4)) or p['POP_MAX'] >= (500000 if south else 1500000)): continue
        lab = {l: (p.get('NAME_' + l.upper()) or '').strip() for l in A}
        lab['ja'] = lab['ja'][:-1] if lab['ja'].endswith('市') and len(lab['ja']) > 2 else lab['ja']
        if not all(lab.values()) or any(leak(lab[l], C[iso][l]) for l in A): continue
        if any(inside(lab[l], C[k][l]) for k in C for l in A): continue   # Salvador, Porto, Kazan, « Monaco di Baviera »…
        out.append(dict(iso=iso, lab=lab, pop=p['POP_MAX'], rank=p['SCALERANK'], level=fame))
    by = collections.defaultdict(list)
    for c in sorted(out, key=lambda c: (c['rank'], -c['pop'])): by[c['iso']].append(c)
    keep = []
    for iso, cs in by.items():
        keep += [c for c in cs if c['level'] < 3] + [c for c in cs if c['level'] == 3][:CAP_SOUTH if (F[iso]['region'] == 'Africa' or F[iso]['sub'] == 'South America') else CAP]
    return keep

def ok_pair(a, b): return a != b and b not in F[a]['borders'] and a not in F[b]['borders'] and {a, b} not in NEVER
def wrong_countries(city):
    iso = city['iso']
    pool = [k for k in F if k in C and k in BIG and ok_pair(iso, k) and k not in SKIP_COUNTRY and not any(leak(city['lab'][l], C[k][l]) for l in A)]
    sub = [k for k in pool if F[k]['sub'] == F[iso]['sub']]; reg = [k for k in pool if F[k]['region'] == F[iso]['region'] and k not in sub]
    random.shuffle(sub); random.shuffle(reg)
    rest = [k for k in pool if k not in sub and k not in reg]; random.shuffle(rest)   # Océanie : pas assez de grands pays
    pick = []
    for k in sub + reg + rest:
        pick.append(k)
        if len(pick) == 3: break
    return pick if len(pick) == 3 else None

def item(theme, q, opts, right, level, note):
    order = list(range(4)); random.shuffle(order)
    return {'theme': theme, 'question': q['en'], 'options': [opts[i]['en'] for i in order], 'answer': order.index(right), 'level': level,
            'source': 'Natural Earth, populated places (public domain)', 'note': note,
            'i18n': {l: {'question': q[l], 'options': [opts[i][l] for i in order]} for l in L}}

def build(cities):
    out = []
    for c in cities:                                   # A : la ville, quatre pays
        w = wrong_countries(c)
        if not w: continue
        out.append(item('geography', {l: TA[l].format(c['lab'][l]) for l in A}, [C[c['iso']]] + [C[k] for k in w], 0, c['level'], 'ville → pays'))
    for c in cities:                                   # B : le pays, quatre villes
        iso = c['iso']
        pool = [d for d in cities if ok_pair(iso, d['iso']) and (F[d['iso']]['region'] == F[iso]['region'] or F[iso]['region'] == 'Oceania') and abs(d['level'] - c['level']) <= 1
                and not any(leak(d['lab'][l], C[iso][l]) for l in A)]
        random.shuffle(pool); pick, seen = [], {iso}
        for d in sorted(pool, key=lambda d: F[d['iso']]['sub'] != F[iso]['sub']):
            if d['iso'] in seen: continue
            pick.append(d); seen.add(d['iso'])
            if len(pick) == 3: break
        if len(pick) < 3: continue
        out.append(item('geography', {l: TB[l].format(C[iso][l]) for l in A}, [c['lab']] + [d['lab'] for d in pick], 0, c['level'], 'pays → ville'))
    return out

if __name__ == '__main__':
    cities = load(sys.argv[1]); lot = build(cities)
    keys = collections.Counter((q['question'], q['options'][q['answer']]) for q in lot); assert max(keys.values()) == 1, 'doublon'
    place = collections.Counter(q['answer'] for q in lot)
    json.dump(lot, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
    print(len(cities), 'villes,', len(lot), 'questions ; niveaux', dict(collections.Counter(q['level'] for q in lot)), '; place de la bonne réponse', dict(place))
