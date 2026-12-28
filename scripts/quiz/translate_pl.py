"""Traduction polonaise de toutes les questions rédigées, lots 1 à 17 (28 déc. 2026, demande de Clem pour la publicité « Pologne ou Allemagne »).
Sortie : data/seeds/quiz/pl-001.json, à fusionner par quiz_add_translations (une entrée par question, clé : la phrase anglaise).
Même construction que translate_el.py : chaque table suit l'ordre du fichier du lot, et le script s'arrête si un compte ne tombe pas juste.
Les noms propres sont toujours au nominatif (sujet de la phrase, ou posés avant les deux-points) : aucun cas à accorder.
Noms de pays : ceux du navigateur (CLDR), fichier names_el_pl.json. Aucune de ces traductions n'a été relue par un locuteur natif.
Usage : python3 scripts/quiz/translate_pl.py data/seeds/quiz"""
import json, os, re, sys

LANG = 'pl'
HERE = os.path.dirname(os.path.abspath(__file__))
NAMES = {k: v[LANG] for k, v in json.load(open(os.path.join(HERE, 'names_el_pl.json'))).items()}
NAMES.update({'Africa': 'Afryka', 'Asia': 'Azja', 'Europe': 'Europa', 'North America': 'Ameryka Północna', 'South America': 'Ameryka Południowa', 'Oceania': 'Oceania', 'Antarctica': 'Antarktyda'})
for k, v in NAMES.items():
    if v == 'Côte d’Ivoire': NAMES[k] = 'Wybrzeże Kości Słoniowej'
YEAR = lambda s: f'W którym roku {s}?'
T = {}

def places(names, frame):
    return [frame(n.split('|')[0], n.endswith('|p')) for n in names]
ON_CONT = lambda n, p: f"Na którym kontynencie {'leżą' if p else 'leży'} {n}?"
IN_COUNTRY = lambda n, p: f"W którym kraju {'leżą' if p else 'leży'} {n}?"

# ---- Lot 1
L1_DATES = ["bracia Wright odbyli pierwszy lot samolotem z silnikiem", "kolonie australijskie połączyły się w Związek Australijski", "zatonął Titanic", "wybuchła I wojna światowa",
 "w Rosji doszło do rewolucji październikowej", "nastąpił atak na Pearl Harbor", "zakończyła się II wojna światowa", "Indie uzyskały niepodległość", "proklamowano Chińską Republikę Ludową", "wybuchła wojna koreańska",
 "Ghana uzyskała niepodległość", "wystrzelono Sputnika, pierwszego sztucznego satelitę", "rewolucja kubańska zakończyła się przejęciem władzy przez Fidela Castro", "człowiek po raz pierwszy stanął na Księżycu",
 "doszło do rewolucji irańskiej", "doszło do katastrofy w elektrowni jądrowej w Czarnobylu", "upadł mur berliński", "rozpadł się Związek Radziecki", "Nelson Mandela został wybrany na prezydenta RPA"]
L1_CONT = ["Alpy|p", "Himalaje|p", "Andy|p", "Góry Skaliste|p", "Appalachy|p", "góry Atlas|p", "Pireneje|p", "Sahara", "pustynia Gobi", "pustynia Kalahari", "Patagonia", "Karpaty|p", "wyspa Borneo", "Góry Smocze|p",
 "Mont Blanc", "Mount Everest", "Jezioro Wiktorii", "jezioro Titicaca", "jezioro Tanganika", "Jezioro Genewskie"]
L1_COUNTRY = ["góra Fudżi", "Kilimandżaro", "Sycylia", "Aconcagua", "Denali", "Góra Kościuszki", "pustynia Atakama", "wyspa Sumatra", "wyżyna Dekan", "jezioro Bajkał"]
T['001'] = [YEAR(s) for s in L1_DATES] + places(L1_CONT, ON_CONT) + places(L1_COUNTRY, IN_COUNTRY)

# ---- Lot 2
T['002'] = [YEAR(s) for s in ["Piotr Wielki założył Petersburg", "akt unii połączył parlamenty Szkocji i Anglii", "doszło do wielkiego trzęsienia ziemi w Lizbonie", "w Indiach stoczono bitwę pod Palasi",
 "doszło do „bostońskiego picia herbaty”", "uchwalono Deklarację niepodległości Stanów Zjednoczonych", "bracia Montgolfier wynaleźli balon na ogrzane powietrze",
 "Wielka Brytania założyła w Sydney pierwszą stałą europejską osadę w Australii", "wybuchła rewolucja francuska", "George Washington został wybrany na pierwszego prezydenta Stanów Zjednoczonych",
 "stracono króla Francji Ludwika XVI", "Edward Jenner wykonał pierwsze szczepienie przeciw ospie", "Napoleon dokonał zamachu stanu i został pierwszym konsulem Francji",
 "James Cook objął wschodnie wybrzeże Australii w posiadanie w imieniu Wielkiej Brytanii", "Haiti uzyskało niepodległość od Francji", "Napoleon koronował się na cesarza Francuzów",
 "Brazylia ogłosiła niepodległość od Portugalii", "wojna o niepodległość Meksyku zakończyła się uniezależnieniem od Hiszpanii", "wybuchła grecka wojna o niepodległość przeciw Imperium Osmańskiemu",
 "wybuchła I wojna opiumowa", "wybuchło powstanie sipajów przeciw rządom Kompanii Wschodnioindyjskiej", "Karol Darwin opublikował „O powstawaniu gatunków”", "w Rosji zniesiono poddaństwo chłopów",
 "wybuchła wojna secesyjna", "oficjalnie zniesiono niewolnictwo w całych Stanach Zjednoczonych", "Dmitrij Mendelejew opracował układ okresowy pierwiastków", "przeprowadzono pierwszą rozmowę telefoniczną",
 "rozpoczęła się konferencja berlińska w sprawie granic kolonialnych w Afryce", "„Złote prawo” zniosło niewolnictwo w Brazylii", "w Atenach wznowiono igrzyska olimpijskie"]]

# ---- Lot 3
L3 = ["Etna", "wulkan Popocatépetl", "Ben Nevis", "Elbrus", "Ararat", "wulkan Teide", "Balaton", "jezioro Ładoga", "Loch Ness", "jezioro Tahoe", "jezioro Taupo", "jezioro Tonle Sap", "jezioro Biwa", "jezioro Urmia",
 "jezioro Issyk-kul", "Tasmania", "Kreta", "Korsyka", "Sardynia", "wyspa Luzon", "wyspa Hajnan", "wyspa Vancouver", "Ziemia Baffina", "półwysep Kamczatka", "Anatolia", "Peloponez", "Masyw Centralny",
 "Sierra Madre Zachodnia", "Półwysep Kalifornijski", "Wielkie Jezioro Niedźwiedzie", "jezioro Tana", "Gotlandia", "Majorka", "wyspa Honsiu", "Alpy Transylwańskie|p", "Wielkie Góry Wododziałowe|p"]
PEAKS = {'Mount Kenya': 'Góra Kenia', 'Ras Dejen': 'Ras Daszan', 'Kilimanjaro': 'Kilimandżaro', 'Mount Stanley': 'Góra Stanleya', 'Denali': 'Denali', 'Mount Elbrus': 'Elbrus', 'Aconcagua': 'Aconcagua'}
T['003'] = places(L3, IN_COUNTRY) + ["Na którym kontynencie leży Masyw Vinsona?", ("Która góra jest najwyższa w Afryce?", PEAKS), ("Która z tych gór jest najwyższa?", PEAKS)]

# ---- Lots 4, 5, 7, 8
T['004'] = [YEAR(s) for s in ["Konstantynopol został zdobyty przez Turków osmańskich", "Krzysztof Kolumb po raz pierwszy dotarł do Ameryki", "Joanna d’Arc została spalona na stosie", "stoczono bitwę pod Azincourt",
 "kapitulacja Grenady zakończyła hiszpańską rekonkwistę", "Bartolomeu Dias opłynął Przylądek Dobrej Nadziei", "Hiszpania i Portugalia podpisały traktat z Tordesillas", "stoczono bitwę pod Grunwaldem",
 "ukończono budowę Zakazanego Miasta w Pekinie", "Marcin Luter ogłosił swoje 95 tez", "wojska Hernána Cortésa zdobyły Tenochtitlán, stolicę Azteków", "hiszpańska Wielka Armada została rozbita u wybrzeży Anglii",
 "rozpoczęło się panowanie Sulejmana Wspaniałego", "wybuchła wojna trzydziestoletnia", "pokój westfalski zakończył wojnę trzydziestoletnią", "wybuchł wielki pożar Londynu",
 "Imperium Osmańskie poniosło klęskę w drugim oblężeniu Wiednia", "Tokugawa Ieyasu został siogunem i założył siogunat Tokugawów", "upadła chińska dynastia Ming",
 "Isaac Newton opublikował swoje „Principia Mathematica”", "pielgrzymi przypłynęli do Ameryki Północnej na statku „Mayflower”", "stracono króla Anglii Karola I", "założono Holenderską Kompanię Wschodnioindyjską (VOC)",
 "założono Jamestown w Wirginii", "dynastia Romanowów objęła tron Rosji", "Samuel de Champlain założył miasto Quebec", "Holenderska Kompania Wschodnioindyjska założyła Kapsztad", "rozpoczęto budowę Tadż Mahal",
 "odbył się pierwszy Tour de France", "wybuchła wojna rosyjsko-japońska"]]
T['005'] = [YEAR(s) for s in ["zakończyła się I wojna światowa", "upadła ostatnia cesarska dynastia Chin", "załamała się światowa gospodarka i zaczął się wielki kryzys", "Adolf Hitler doszedł do władzy w Niemczech",
 "wybuchła hiszpańska wojna domowa", "wybuchła II wojna światowa", "powstała Organizacja Narodów Zjednoczonych", "zrzucono bomby atomowe na Hiroszimę i Nagasaki", "powstało państwo Izrael", "powstało NATO",
 "odkryto strukturę DNA", "odbył się pierwszy lot człowieka w kosmos", "zdobycie Sajgonu zakończyło wojnę w Wietnamie", "doszło do zjednoczenia Niemiec Wschodnich i Zachodnich"]]
T['007'] = [YEAR(s) for s in ["weszła w życie angielska Deklaracja praw (Bill of Rights)", "edykt z Fontainebleau zakazał protestantyzmu we Francji", "Galileusz przybył do Rzymu na proces przed inkwizycją",
 "stoczono bitwę pod Castillon, ostatnią bitwę wojny stuletniej", "Wielka Brytania i Francja zawarły entente cordiale", "zdobycie Ceuty zapoczątkowało imperium portugalskie",
 "Jakub VI, król Szkocji, został także królem Anglii jako Jakub I", "Imperium Osmańskie odebrało Egipt mamelukom"]]
T['008'] = [YEAR(s) for s in ["doszło do trzęsienia ziemi i tsunami na Oceanie Indyjskim", "uruchomiono Facebooka", "trzęsienie ziemi i tsunami w regionie Tōhoku spowodowały katastrofę jądrową w Fukushimie",
 "Wielka Brytania zagłosowała za wyjściem z Unii Europejskiej", "pandemia COVID-19 zaczęła szybko rozprzestrzeniać się po świecie", "koalicja pod wodzą USA dokonała inwazji na Irak",
 "Barack Obama został po raz pierwszy zaprzysiężony na prezydenta Stanów Zjednoczonych", "uruchomiono Wikipedię", "Odoaker obalił rzymskiego cesarza Romulusa Augustulusa", "Karol Wielki został koronowany na cesarza",
 "Wilhelm Zdobywca zwyciężył w bitwie pod Hastings", "krzyżowcy zdobyli Jerozolimę podczas I krucjaty", "król Anglii Jan bez Ziemi przypieczętował Wielką kartę swobód",
 "Czyngis-chan został obwołany wielkim chanem, co dało początek imperium mongolskiemu", "Marco Polo ogłosił swój opis podróży do Chin", "czarna śmierć po raz pierwszy spustoszyła Europę", "wybuchła wojna stuletnia",
 "stoczono bitwę pod Poitiers (zwaną też bitwą pod Tours)", "wielka schizma wschodnia podzieliła Kościół na katolicki i prawosławny", "traktat z Verdun podzielił imperium Karola Wielkiego między jego wnuków",
 "Saladyn odzyskał Jerozolimę", "Mongołowie oblegli i zdobyli Bagdad", "Osman I założył Imperium Osmańskie", "założono Uniwersytet Boloński", "najazd na Lindisfarne rozpoczął ataki wikingów na Brytanię"]]

# ---- Lot 6
L6_COUNTRY = ["Loara", "Tamiza", "Wołga", "Jangcy", "Missisipi", "rzeka Murray", "Wisła", "Pad", "Ebro", "Sekwana", "rzeka Shannon", "Rzeka Żółta (Huang He)", "Lena", "Irawadi", "rzeka Menam (Chao Phraya)", "rzeka Magdalena",
 "Gwadalkiwir", "Missouri", "rzeka Waikato", "rzeka Vaal", "Tyber", "rzeka Tocantins"]
L6_CONT = ["Nil", "Amazonka", "Dunaj", "Mekong", "rzeka Kongo", "rzeka Niger", "Zambezi", "Orinoko", "Indus", "Parana", "Limpopo"]
T['006'] = [f'Przez który kraj płynie {n}?' for n in L6_COUNTRY] + [f'Na którym kontynencie płynie {n}?' for n in L6_CONT]

# ---- Lot 9
T['009'] = places(["Syberia", "Półwysep Arabski", "Wyżyna Tybetańska", "góry Tienszan|p", "Hindukusz", "pustynia Thar", "Skandynawia", "Półwysep Iberyjski", "Półwysep Bałkański", "Apeniny|p", "Półwysep Kolski", "Alaska",
 "Wielkie Równiny|p", "półwysep Jukatan", "Góry Kaskadowe|p", "Wyżyna Kolorado", "Pampa", "Pantanal", "Altiplano", "Gran Chaco", "Llanos|p", "Wielka Pustynia Wiktorii", "równina Nullarbor", "półwysep Jork",
 "Ziemia Arnhema"], ON_CONT)

# ---- Lot 10 : cinéma. Titres de distribution polonais ; noms de personnes inchangés.
FILMS = {'Schindler’s List': 'Lista Schindlera', 'The Silence of the Lambs': 'Milczenie owiec', 'The Godfather': 'Ojciec chrzestny', 'One Flew Over the Cuckoo’s Nest': 'Lot nad kukułczym gniazdem',
 'Dances with Wolves': 'Tańczący z wilkami', 'Braveheart': 'Braveheart. Waleczne serce', 'Shakespeare in Love': 'Zakochany Szekspir', 'The Lord of the Rings: The Return of the King': 'Władca Pierścieni: Powrót króla',
 'Million Dollar Baby': 'Za wszelką cenę', 'The Departed': 'Infiltracja', 'No Country for Old Men': 'To nie jest kraj dla starych ludzi', 'Slumdog Millionaire': 'Slumdog. Milioner z ulicy',
 'The King’s Speech': 'Jak zostać królem', 'The Artist': 'Artysta', 'Argo': 'Operacja Argo', '12 Years a Slave': 'Zniewolony. 12 Years a Slave', 'The Shape of Water': 'Kształt wody',
 'Everything Everywhere All at Once': 'Wszystko wszędzie naraz', 'One Battle After Another': 'Jedna bitwa po drugiej', 'A Beautiful Mind': 'Piękny umysł', 'Platoon': 'Pluton', 'Amadeus': 'Amadeusz',
 'The Revenant': 'Zjawa', 'The Pianist': 'Pianista', 'Black Swan': 'Czarny łabędź', 'Cabaret': 'Kabaret', 'Darkest Hour': 'Czas mroku', 'Gravity': 'Grawitacja', 'La Vie en Rose': 'Niczego nie żałuję – Edith Piaf',
 'Life of Pi': 'Życie Pi', 'Philadelphia': 'Filadelfia', 'Saving Private Ryan': 'Szeregowiec Ryan', 'The Hours': 'Godziny', 'The Queen': 'Królowa', 'The Whale': 'Wieloryb', 'Amélie': 'Amelia', 'Amour': 'Miłość',
 'A Prophet': 'Prorok', 'La Haine': 'Nienawiść', 'Au revoir les enfants': 'Do zobaczenia, chłopcy', 'The Last Metro': 'Ostatnie metro', 'Anatomy of a Fall': 'Anatomia upadku', 'Lost Illusions': 'Stracone złudzenia',
 'Les Misérables': 'Nędznicy'}
SAME_TITLE = {'Titanic', 'Gladiator', 'Forrest Gump', 'Rocky', 'Rain Man', 'American Beauty', 'Birdman', 'Spotlight', 'Moonlight', 'Green Book', 'Parasite', 'Nomadland', 'CODA', 'Oppenheimer', 'Anora', 'Chicago', 'Gandhi',
              'Joker', 'Bohemian Rhapsody', 'Erin Brockovich', 'Fargo', 'La La Land', 'Misery', 'Monster', 'Cyrano de Bergerac', 'Timbuktu', 'Emilia Pérez'}
def film(t):
    assert t in FILMS or t in SAME_TITLE, t
    return FILMS.get(t, t)
CINEMA = [
 (r'^Who won the Oscar for Best Actor for “(.*)”\?$', lambda m: f'Kto otrzymał Oscara dla najlepszego aktora pierwszoplanowego za film „{film(m[1])}”?'),
 (r'^Who won the Oscar for Best Actress for “(.*)”\?$', lambda m: f'Kto otrzymał Oscara dla najlepszej aktorki pierwszoplanowej za film „{film(m[1])}”?'),
 (r'^Who won the Oscar for Best Director for “(.*)”\?$', lambda m: f'Kto otrzymał Oscara za reżyserię filmu „{film(m[1])}”?'),
 (r'^Which film won the Oscar for Best Picture at the (\d{4}) ceremony\?$', lambda m: f'Który film otrzymał Oscara dla najlepszego filmu na gali w {m[1]} roku?'),
 (r'^Who won the Oscar for Best Actor at the (\d{4}) ceremony\?$', lambda m: f'Kto otrzymał Oscara dla najlepszego aktora pierwszoplanowego na gali w {m[1]} roku?'),
 (r'^Who won the Oscar for Best Actress at the (\d{4}) ceremony\?$', lambda m: f'Kto otrzymał Oscara dla najlepszej aktorki pierwszoplanowej na gali w {m[1]} roku?'),
 (r'^Which film won France’s César Award for Best Film at the (\d{4}) ceremony\?$', lambda m: f'Który film otrzymał francuskiego Cezara dla najlepszego filmu na gali w {m[1]} roku?'),
]
def by_pattern(rules, opts=None):
    def one(q):
        for rx, fn in rules:
            m = re.match(rx, q['question'])
            if m:
                r = fn(m)
                return r if isinstance(r, tuple) or opts is None else (r, opts)
        raise SystemExit('Sans tournure : ' + q['question'])
    return one
class Keep(dict):
    def __missing__(self, k): return FILMS.get(k, k)
T['010'] = by_pattern(CINEMA, Keep())

# ---- Lot 11 : cuisine
UNESCO = lambda x: f'Który kraj wpisał na listę niematerialnego dziedzictwa UNESCO {x}?'
KIND = {'cheese': 'pochodzi ten ser', 'ham': 'pochodzi ta szynka', 'sausage': 'pochodzi ta kiełbasa', 'vinegar': 'pochodzi ten ocet', 'marzipan': 'pochodzi ten marcepan', 'salami': 'pochodzi to salami',
        'olive': 'pochodzi ta oliwka', 'plum spread': 'pochodzą te powidła śliwkowe', 'sweet': 'pochodzi ten przysmak', 'nougat': 'pochodzi ten nugat', 'pumpkin seed oil': 'pochodzi ten olej z pestek dyni',
        'saffron': 'pochodzi ten szafran', 'paprika': 'pochodzi ta papryka', 'pear': 'pochodzi ta gruszka'}
EU = (r'^The EU protects the name “(.*)”\. Which country is this (.*) from\?$', lambda m: f'UE chroni nazwę „{m[1]}”. Z którego kraju {KIND[m[2]]}?')
L11 = ["Rogalik croissant wywodzi się od kipferla, wypieku w kształcie półksiężyca. Z którego kraju pochodzi kipferl?",
 "Który kraj wpisał kuskus na listę UNESCO razem z Algierią, Mauretanią i Tunezją?"] + [UNESCO(x) for x in [
 "sztukę neapolitańskich pizzaiolo", "bagietkę", "zupę z krewetkami tom yum kung", "kimjang, czyli przygotowywanie kimchi i dzielenie się nim", "washoku, swoją tradycyjną kulturę kulinarną", "ceviche",
 "harissę, ostrą pastę z papryczek chili", "koshari, danie z ryżu, soczewicy i makaronu", "swoje centra ulicznego jedzenia (hawker centres)", "keşkek, obrzędowe danie z pszenicy i mięsa",
 "mansaf, świąteczne danie z jagnięciny", "zupę joumou z dyni", "ftirę, płaski chleb na zakwasie", "nsimę, gęstą papkę z mąki kukurydzianej", "attiéké, potrawę ze sfermentowanego manioku",
 "rzemieślniczy ser Minas", "jang, swoje fermentowane pasty i sosy sojowe"]]
def lot11(q, i=[0]):
    i[0] += 1
    if i[0] <= len(L11): return L11[i[0] - 1]
    if q['question'].startswith('According to Belgian food historian Pierre Leclercq'):
        return "Według belgijskiego historyka kulinariów Pierre’a Leclercqa, z którego kraju pochodzą frytki?"
    m = re.match(EU[0], q['question']); assert m, q['question']
    return EU[1](m)
T['011'] = lot11

# ---- Lot 13
DISH = {'Paella': 'Paella', 'Sushi': 'Sushi', 'Goulash': 'Gulasz', 'Cheese fondue': 'Fondue serowe', 'Pho noodle soup': 'Zupa pho', 'Moussaka': 'Musaka', 'Poutine': 'Poutine', 'Fish and chips': 'Fish and chips',
 'Tacos': 'Tacos', 'Bibimbap': 'Bibimbap', 'Tagine': 'Tadżin', 'Wiener schnitzel': 'Sznycel wiedeński', 'Bacalhau (salt cod)': 'Bacalhau (solony dorsz)', 'Feijoada': 'Feijoada', 'Asado': 'Asado',
 'Nasi goreng': 'Nasi goreng', 'Rendang': 'Rendang', 'Nasi lemak': 'Nasi lemak', 'Adobo': 'Adobo', 'Haggis': 'Haggis', 'Köttbullar meatballs': 'Klopsiki köttbullar', 'Sauerbraten': 'Sauerbraten',
 'Pot-au-feu': 'Pot-au-feu', 'Mole poblano': 'Mole poblano', 'Raclette': 'Raclette', 'Bulgogi': 'Bulgogi', 'Khachapuri': 'Chaczapuri', 'Bigos': 'Bigos', 'Bandeja paisa': 'Bandeja paisa', 'Larb': 'Larb',
 'Fish amok': 'Amok z ryby', 'Hákarl (fermented shark)': 'Hákarl (fermentowany rekin)', 'Fårikål (lamb and cabbage)': 'Fårikål (jagnięcina z kapustą)', 'Stamppot': 'Stamppot', 'Bobotie': 'Bobotie',
 'Cachupa': 'Cachupa', 'Pastel de choclo': 'Pastel de choclo'}
T['013'] = by_pattern([(r'^(.*) (?:is|are) a national dish of which country\?$', lambda m: f'{DISH[m[1]]}: którego kraju to danie narodowe?'), EU])

# ---- Lot 14
SITE = {'Machu Picchu': 'Machu Picchu', 'Petra': 'Petra', 'Angkor Wat': 'Angkor Wat', 'the Taj Mahal': 'Tadż Mahal', 'the Colosseum': 'Koloseum', 'Stonehenge': 'Stonehenge', 'Chichén Itzá': 'Chichén Itzá',
 'the Great Pyramid of Giza': 'Wielka Piramida w Gizie', 'the Sagrada Família': 'Sagrada Família', 'Mont-Saint-Michel': 'Mont-Saint-Michel', 'the Eiffel Tower': 'wieża Eiffla', 'the Statue of Liberty': 'Statua Wolności',
 'the ruins of Pompeii': 'ruiny Pompejów', 'Teotihuacan': 'Teotihuacán', 'Borobudur': 'Borobudur', 'Cappadocia': 'Kapadocja', 'the old town of Hoi An': 'stare miasto Hoi An', 'the medina of Fez': 'medyna w Fezie',
 'Þingvellir': 'Þingvellir', 'the Itsukushima shrine': 'chram Itsukushima', 'the Karnak temple': 'świątynia w Karnaku', 'the Bamiyan valley': 'dolina Bamian', 'the ruins of Palmyra': 'ruiny Palmyry',
 'the Kathmandu Valley': 'Dolina Katmandu', 'the rock-hewn churches of Lalibela': 'skalne kościoły w Lalibeli', 'Djenné': 'miasto Dżenne', 'the monasteries of Meteora': 'klasztory w Meteorach', 'Sintra': 'Sintra',
 'Khiva': 'Chiwa', 'the Bryggen wharf': 'nabrzeże Bryggen', 'the pyramids of Meroë': 'piramidy w Meroe', 'Skellig Michael': 'Skellig Michael', 'Spiš Castle': 'Zamek Spiski', 'the Orkhon Valley': 'dolina Orchonu',
 'Mesa Verde': 'Mesa Verde', 'the trulli of Alberobello': 'trulli w Alberobello'}
FIGURE = {'Cleopatra': 'Kleopatra', 'Ramesses II': 'Ramzes II', 'Joan of Arc': 'Joanna d’Arc', 'Napoleon Bonaparte': 'Napoleon Bonaparte', 'Charles de Gaulle': 'Charles de Gaulle', 'Abraham Lincoln': 'Abraham Lincoln',
 'George Washington': 'George Washington', 'Mahatma Gandhi': 'Mahatma Gandhi', 'Nelson Mandela': 'Nelson Mandela', 'Winston Churchill': 'Winston Churchill', 'Queen Victoria': 'Królowa Wiktoria', 'Henry VIII': 'Henryk VIII',
 'Margaret Thatcher': 'Margaret Thatcher', 'Genghis Khan': 'Czyngis-chan', 'Catherine the Great': 'Katarzyna Wielka', 'Mustafa Kemal Atatürk': 'Mustafa Kemal Atatürk', 'Franklin D. Roosevelt': 'Franklin D. Roosevelt',
 'Simón Bolívar': 'Simón Bolívar', 'Otto von Bismarck': 'Otto von Bismarck', 'Giuseppe Garibaldi': 'Giuseppe Garibaldi', 'Shaka Zulu': 'Czaka, król Zulusów', 'Indira Gandhi': 'Indira Gandhi',
 'Jawaharlal Nehru': 'Jawaharlal Nehru', 'Qin Shi Huang': 'Qin Shi Huang', 'Elizabeth I': 'Elżbieta I', 'Tsar Nicholas II': 'Car Mikołaj II', 'Pericles': 'Perykles', 'Cyrus the Great': 'Cyrus Wielki',
 'Hatshepsut': 'Hatszepsut', 'Ho Chi Minh': 'Ho Chi Minh', 'José de San Martín': 'José de San Martín', 'Emperor Ashoka': 'Cesarz Aśoka', 'Kwame Nkrumah': 'Kwame Nkrumah', 'Yaa Asantewaa': 'Yaa Asantewaa',
 'Mansa Musa': 'Mansa Musa', 'Queen Njinga': 'Królowa Nzinga', 'Sirimavo Bandaranaike': 'Sirimavo Bandaranaike'}
T['014'] = by_pattern([(r'^In which country (is|are) (.*)\?$', lambda m: f"W którym kraju {'znajdują' if m[1] == 'are' else 'znajduje'} się {SITE[m[2]]}?"),
                       (r'^(.*) is a historical figure of which country\?$', lambda m: f'{FIGURE[m[1]]}: z którym krajem związana jest ta postać historyczna?')])

# ---- Lot 12
def land(name):
    n = name[4:] if name.startswith('the ') else name
    assert n in NAMES, name
    return NAMES[n]
TONGUES = {'Turkish': 'Turecki', 'Spanish': 'Hiszpański', 'Urdu': 'Urdu', 'Portuguese': 'Portugalski', 'Dutch': 'Niderlandzki', 'Italian': 'Włoski', 'German': 'Niemiecki', 'French': 'Francuski', 'Persian': 'Perski',
           'Arabic': 'Arabski', 'English': 'Angielski'}
PART = {'African': 'afrykańskich', 'South American': 'południowoamerykańskich', 'Asian': 'azjatyckich', 'European': 'europejskich'}
T['012'] = by_pattern([
 (r'^Which of these countries borders (.*)\?$', lambda m: f'{land(m[1])}: który z tych krajów graniczy z tym krajem?'),
 (r'^Which of these is an official language of (.*)\?$', lambda m: (f'{land(m[1])}: który z tych języków jest tam językiem urzędowym?', TONGUES)),
 (r'^On which continent is (.*)\?$', lambda m: f'{land(m[1])}: na którym kontynencie leży ten kraj?'),
 (r'^Which of these (.*) countries has no coastline\?$', lambda m: f'Który z tych krajów {PART[m[1]]} nie ma dostępu do morza?')])

# ---- Lot 15
SKY = {'Mercury': 'Merkury', 'Venus': 'Wenus', 'Earth': 'Ziemia', 'Mars': 'Mars', 'Jupiter': 'Jowisz', 'Saturn': 'Saturn', 'Uranus': 'Uran', 'Neptune': 'Neptun', 'Ganymede': 'Ganimedes', 'Titan': 'Tytan',
 'The Moon': 'Księżyc', 'Triton': 'Tryton', 'Atlantic Ocean': 'Ocean Atlantycki', 'Indian Ocean': 'Ocean Indyjski', 'Pacific Ocean': 'Ocean Spokojny', 'Arctic Ocean': 'Ocean Arktyczny', 'Southern Ocean': 'Ocean Południowy',
 'African elephant': 'Słoń afrykański', 'Whale shark': 'Rekin wielorybi', 'Blue whale': 'Płetwal błękitny', 'Hippopotamus': 'Hipopotam', 'White rhinoceros': 'Nosorożec biały', 'Horse': 'Koń', 'Giraffe': 'Żyrafa',
 'Ostrich': 'Struś', 'Emu': 'Emu', 'Andean condor': 'Kondor wielki', 'Emperor penguin': 'Pingwin cesarski', 'Great white shark': 'Żarłacz biały', 'Bluefin tuna': 'Tuńczyk błękitnopłetwy', 'Manta ray': 'Manta',
 'Green iguana': 'Legwan zielony', 'Chameleon': 'Kameleon', 'Gecko': 'Gekon', 'Komodo dragon': 'Waran z Komodo', 'Beaver': 'Bóbr', 'Capybara': 'Kapibara', 'Porcupine': 'Jeżozwierz', 'Rat': 'Szczur', 'Cheetah': 'Gepard',
 'Lion': 'Lew', 'Owl': 'Sowa', 'Pelican': 'Pelikan', 'Peregrine falcon': 'Sokół wędrowny', 'Oxygen': 'Tlen', 'Carbon dioxide': 'Dwutlenek węgla', 'Argon': 'Argon', 'Nitrogen': 'Azot', 'Helium': 'Hel', 'Neon': 'Neon',
 'Stratosphere': 'Stratosfera', 'Troposphere': 'Troposfera', 'Mesosphere': 'Mezosfera', 'Thermosphere': 'Termosfera', 'The crust': 'Skorupa', 'The mantle': 'Płaszcz', 'The inner core': 'Jądro wewnętrzne',
 'The outer core': 'Jądro zewnętrzne', 'Iron': 'Żelazo', 'Silicon': 'Krzem', 'Aluminium': 'Glin (aluminium)'}
MOONS = ['Fobos', 'Deimos', 'Io', 'Europa', 'Kallisto', 'Tytan', 'Enceladus', 'Tytania', 'Miranda', 'Tryton']
T['015'] = [(x, SKY) for x in [f'Licząc od Słońca, która planeta jest {n}?' for n in ('pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma')] + [f'Wokół której planety krąży księżyc {m}?' for m in MOONS] + [
 "Która planeta jest największa w Układzie Słonecznym?", "Która planeta jest druga pod względem wielkości w Układzie Słonecznym?", "Która planeta jest najmniejsza w Układzie Słonecznym?",
 "Która planeta jest najgorętsza w Układzie Słonecznym?", "Na której planecie doba jest najkrótsza?", "Na której planecie doba trwa dłużej niż rok?", "Która planeta ma najwięcej znanych księżyców?",
 "Na której planecie znajduje się olbrzymi wulkan Olympus Mons?", "Który księżyc jest największy w Układzie Słonecznym?", "Który ocean jest największy?", "Który ocean jest najmniejszy?",
 "Który ocean jest drugi pod względem wielkości?", "W którym oceanie leży Rów Mariański, najgłębsze miejsce na Ziemi?", "Jakie jest największe żyjące dziś zwierzę?", "Jakie jest najcięższe zwierzę lądowe?",
 "Jakie jest najwyższe zwierzę lądowe?", "Jaki jest największy żyjący dziś ptak?", "Jaka jest największa ryba?", "Jaka jest największa jaszczurka?", "Jaki jest największy gryzoń?", "Jakie jest najszybsze zwierzę lądowe?",
 "Który ptak jest najszybszy w locie nurkowym?", "Który gaz stanowi większość otaczającego nas powietrza?", "Który gaz jest trzeci pod względem ilości w suchym powietrzu?",
 "W której warstwie atmosfery znajduje się warstwa ozonowa?", "W której warstwie atmosfery zachodzi większość zjawisk pogodowych?", "Która warstwa Ziemi jest płynna?",
 "Która warstwa stanowi największą część objętości Ziemi?", "Którego pierwiastka jest najwięcej w skorupie ziemskiej?", "Ile planet ma Układ Słoneczny?", "Ile księżyców ma Mars?"]]

# ---- Lot 16
LAB = {'Gold': 'Złoto', 'Silver': 'Srebro', 'Copper': 'Miedź', 'Aluminium': 'Glin (aluminium)', 'Argon': 'Argon', 'Iron': 'Żelazo', 'Lead': 'Ołów', 'Zinc': 'Cynk', 'Nitrogen': 'Azot', 'Neon': 'Neon', 'Sodium': 'Sód',
 'Nickel': 'Nikiel', 'Calcium': 'Wapń', 'Carbon': 'Węgiel', 'Phosphorus': 'Fosfor', 'Potassium': 'Potas', 'Tin': 'Cyna', 'Mercury': 'Rtęć', 'Magnesium': 'Magnez', 'Hydrogen': 'Wodór', 'Manganese': 'Mangan',
 'Silicon': 'Krzem', 'Cobalt': 'Kobalt', 'Uranium': 'Uran', 'Tungsten': 'Wolfram', 'Antimony': 'Antymon', 'Helium': 'Hel', 'Oxygen': 'Tlen', 'Chlorine': 'Chlor', 'Pressure': 'Ciśnienie', 'Energy': 'Energia',
 'Temperature': 'Temperatura', 'Force': 'Siła', 'Power': 'Moc', 'Voltage': 'Napięcie elektryczne', 'Frequency': 'Częstotliwość', 'Speed': 'Prędkość', 'Electric charge': 'Ładunek elektryczny',
 'Electrical resistance': 'Opór elektryczny', 'Electric current': 'Natężenie prądu', 'Electrical capacitance': 'Pojemność elektryczna', 'Luminous intensity': 'Światłość', 'Magnetic flux density': 'Indukcja magnetyczna',
 'Amount of substance': 'Liczność materii', 'The skin': 'Skóra', 'The liver': 'Wątroba', 'The lungs': 'Płuca', 'The brain': 'Mózg', 'The kidneys': 'Nerki', 'The pancreas': 'Trzustka', 'The spleen': 'Śledziona',
 'In the arm': 'W ramieniu', 'In the back': 'W plecach', 'In the foot': 'W stopie', 'In the thigh': 'W udzie', 'In the nose': 'W nosie', 'In the ear': 'W uchu', 'In the hand': 'W dłoni', 'Diamond': 'Diament',
 'Quartz': 'Kwarc', 'Topaz': 'Topaz', 'Corundum': 'Korund', 'Gypsum': 'Gips', 'Talc': 'Talk', 'The strength of earthquakes': 'Siłę trzęsień ziemi', 'Wind speed': 'Prędkość wiatru',
 'The acidity of liquids': 'Kwasowość cieczy', 'The hardness of minerals': 'Twardość minerałów'}
UNITS = ['niutonach', 'paskalach', 'dżulach', 'watach', 'hercach', 'omach', 'kulombach', 'woltach', 'faradach', 'teslach', 'kelwinach', 'amperach', 'kandelach', 'molach']
T['016'] = [(x, LAB) for x in [f'Który pierwiastek chemiczny ma symbol {s}?' for s in 'Au Ag Fe Na K Pb Hg Sn Cu W Sb He O C Mg Ca Si Cl'.split()] + [f'Który pierwiastek ma liczbę atomową {n}?' for n in (1, 2, 6, 8, 79, 26)]
 + [f'Co mierzy się w {u}?' for u in UNITS] + ["Jaki jest największy narząd ludzkiego ciała?", "Który narząd wytwarza insulinę?", "Gdzie znajduje się najdłuższa kość ludzkiego ciała?",
 "Gdzie znajduje się najmniejsza kość ludzkiego ciała?", "Ile kości ma zwykle dorosły człowiek?", "Ile jam ma ludzkie serce?", "Ile pierwiastków jest w układzie okresowym?",
 "Ile jednostek podstawowych ma układ SI?", "Który minerał jest najtwardszy?", "Który minerał jest najmiększy w skali Mohsa?", "Co mierzy skala Mohsa?"]]

# ---- Lot 17 : monnaies. En polonais, les couronnes, les marks et les shillings portent le même nom : le nom d'origine est ajouté entre parenthèses.
MONEY = {'Ariary': 'Ariary', 'Baht': 'Baht', 'Birr': 'Birr', 'Bolívar': 'Boliwar', 'Cedi': 'Cedi', 'Colón': 'Colón', 'Dinar': 'Dinar', 'Dirham': 'Dirham', 'Dollar': 'Dolar', 'Dong': 'Dong', 'Drachma': 'Drachma',
 'Dram': 'Dram', 'Escudo': 'Escudo', 'Euro': 'Euro', 'Forint': 'Forint', 'Franc': 'Frank', 'Gourde': 'Gourde', 'Guarani': 'Guarani', 'Guilder': 'Gulden', 'Hryvnia': 'Hrywna', 'Kip': 'Kip',
 'Koruna': 'Korona (koruna)', 'Krona': 'Korona (krona)', 'Krone': 'Korona (krone)', 'Kroon': 'Korona (kroon)', 'Kuna': 'Kuna', 'Kwacha': 'Kwacha', 'Kwanza': 'Kwanza', 'Kyat': 'Kiat', 'Lari': 'Lari', 'Lats': 'Łat',
 'Lek': 'Lek', 'Lempira': 'Lempira', 'Leu': 'Lej', 'Lev': 'Lew', 'Lira': 'Lira', 'Litas': 'Lit', 'Mark': 'Marka (mark)', 'Markka': 'Marka (markka)', 'Metical': 'Metical', 'Naira': 'Naira', 'Peseta': 'Peseta',
 'Peso': 'Peso', 'Pound': 'Funt', 'Pula': 'Pula', 'Quetzal': 'Quetzal', 'Rand': 'Rand', 'Real': 'Real', 'Riel': 'Riel', 'Ringgit': 'Ringgit', 'Riyal': 'Rial', 'Ruble': 'Rubel', 'Rupee': 'Rupia',
 'Schilling': 'Szyling (schilling)', 'Shilling': 'Szyling (shilling)', 'Sol': 'Sol', 'Taka': 'Taka', 'Tenge': 'Tenge', 'Tolar': 'Tolar', 'Tugrik': 'Tugrik', 'Won': 'Won', 'Yen': 'Jen', 'Yuan': 'Juan', 'Zloty': 'Złoty'}
coin = lambda c: MONEY[c[0].upper() + c[1:]]
T['017'] = by_pattern([
 (r'^What is the currency of (.*)\?$', lambda m: (f'{land(m[1])}: jaka jest waluta tego kraju?', MONEY)),
 (r'^Which of these countries uses the (.*)\?$', lambda m: f'{coin(m[1])}: który z tych krajów ma tę walutę?'),
 (r'^What was the currency of (.*) before the euro\?$', lambda m: (f'{land(m[1])}: jaka była waluta tego kraju przed euro?', MONEY)),
 (r'^Which of these countries used the (.*) before the euro\?$', lambda m: f'{coin(m[1])}: który z tych krajów miał tę walutę przed euro?')])

# ---- Assemblage
def build(seeds):
    out = []
    for lot in sorted(T):
        qs = json.load(open(f'{seeds}/lot-{lot}.json')); table = T[lot]
        if not callable(table): assert len(table) == len(qs), (lot, len(table), len(qs))
        for i, q in enumerate(qs):
            r = table(q) if callable(table) else table[i]
            prompt, opts = r if isinstance(r, tuple) else (r, None)
            item = dict(question=q['question'], lang=LANG, prompt=prompt)
            if not all(re.fullmatch(r'[0-9 .,-]+', str(o)) for o in q['options']):
                item['options'] = [(opts[o] if opts is not None and (o in opts or isinstance(opts, Keep)) else NAMES[o]) for o in q['options']]
                assert len(set(item['options'])) == 4, (lot, q['question'], item['options'])
                item['en'] = q['options']   # réponses anglaises du fichier : la migration 105 les compare à celles de la base avant de charger
            out.append(item)
    assert len({x['question'] for x in out}) == len(out)
    return out

if __name__ == '__main__':
    seeds = sys.argv[1]
    out = build(seeds)
    json.dump(out, open(f'{seeds}/{LANG}-001.json', 'w'), ensure_ascii=False, indent=1)
    print(len(out), 'translations')
