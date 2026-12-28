"""Lot 19 (28 déc. 2026, demande de Clem : histoire) : empires et civilisations, 28 questions en treize langues.
Usage : python3 scripts/quiz/lot_019.py data/seeds/quiz/lot-019.json
Trois familles : souverain -> empire, capitale -> empire, monument -> empire ou civilisation qui l'a construit.
Chaque fait a été relu le 28 déc. 2026 dans l'introduction de l'article Wikipédia (anglais) du sujet, nommé dans le champ source.
Règles : nom avant deux-points ; une mauvaise réponse ne doit pas pouvoir se défendre, donc jamais ensemble : romain / byzantin / ottoman / Grèce
(Sainte-Sophie, Colisée, Parthénon, Mehmed II), moghol / mongol / perse (Akbar, Taj Mahal), babylonien / assyrien / perse (Hammurabi, porte d'Ishtar,
Darius, Ninive), Grèce pour le Sphinx. Écartés : Assurbanipal (son nom contient celui de l'empire, surtout en chinois), Babylone, Carthage et Persépolis
comme capitales (même raison), Constantinople (capitale de deux empires), Angkor comme capitale (doublon d'Angkor Vat), Cyrus et Catherine II (déjà dans le lot 14).
Non relu par un locuteur natif."""
import json, random, re, sys, os
A = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id', 'el', 'pl']; L = A[1:]
random.seed(20261228 + 19)
Z = lambda s: dict(zip(A, s.split('|')))
LAB = {k: Z(v) for k, v in {
 'ROM': 'Roman Empire|Empire romain|Imperio romano|Império Romano|Impero romano|Римская империя|罗马帝国|ローマ帝国|Roma İmparatorluğu|Römisches Reich|Kekaisaran Romawi|Ρωμαϊκή Αυτοκρατορία|Cesarstwo Rzymskie',
 'BYZ': 'Byzantine Empire|Empire byzantin|Imperio bizantino|Império Bizantino|Impero bizantino|Византийская империя|拜占庭帝国|ビザンツ帝国|Bizans İmparatorluğu|Byzantinisches Reich|Kekaisaran Bizantium|Βυζαντινή Αυτοκρατορία|Cesarstwo Bizantyńskie',
 'OTT': 'Ottoman Empire|Empire ottoman|Imperio otomano|Império Otomano|Impero ottomano|Османская империя|奥斯曼帝国|オスマン帝国|Osmanlı İmparatorluğu|Osmanisches Reich|Kesultanan Utsmaniyah|Οθωμανική Αυτοκρατορία|Imperium Osmańskie',
 'PER': 'Persian Empire|Empire perse|Imperio persa|Império Persa|Impero persiano|Персидская империя|波斯帝国|ペルシア帝国|Pers İmparatorluğu|Perserreich|Kekaisaran Persia|Περσική Αυτοκρατορία|Imperium Perskie',
 'MON': 'Mongol Empire|Empire mongol|Imperio mongol|Império Mongol|Impero mongolo|Монгольская империя|蒙古帝国|モンゴル帝国|Moğol İmparatorluğu|Mongolisches Reich|Kekaisaran Mongol|Μογγολική Αυτοκρατορία|Imperium Mongolskie',
 'INC': 'Inca Empire|Empire inca|Imperio inca|Império Inca|Impero inca|Империя инков|印加帝国|インカ帝国|İnka İmparatorluğu|Inkareich|Kekaisaran Inka|Αυτοκρατορία των Ίνκας|Imperium Inków',
 'AZT': 'Aztec Empire|Empire aztèque|Imperio azteca|Império Asteca|Impero azteco|Империя ацтеков|阿兹特克帝国|アステカ帝国|Aztek İmparatorluğu|Aztekenreich|Kekaisaran Aztek|Αυτοκρατορία των Αζτέκων|Imperium Azteków',
 'MAY': 'Maya civilization|Civilisation maya|Civilización maya|Civilização maia|Civiltà maya|Цивилизация майя|玛雅文明|マヤ文明|Maya uygarlığı|Maya-Kultur|Peradaban Maya|Πολιτισμός των Μάγια|Cywilizacja Majów',
 'EGY': 'Ancient Egypt|Égypte antique|Antiguo Egipto|Antigo Egito|Antico Egitto|Древний Египет|古埃及|古代エジプト|Antik Mısır|Altes Ägypten|Mesir Kuno|Αρχαία Αίγυπτος|Starożytny Egipt',
 'GRE': 'Ancient Greece|Grèce antique|Antigua Grecia|Grécia Antiga|Antica Grecia|Древняя Греция|古希腊|古代ギリシア|Antik Yunanistan|Antikes Griechenland|Yunani Kuno|Αρχαία Ελλάδα|Starożytna Grecja',
 'KHM': 'Khmer Empire|Empire khmer|Imperio jemer|Império Khmer|Impero Khmer|Кхмерская империя|高棉帝国|クメール王朝|Kmer İmparatorluğu|Khmer-Reich|Kekaisaran Khmer|Αυτοκρατορία των Χμερ|Imperium Khmerskie',
 'MUG': 'Mughal Empire|Empire moghol|Imperio mogol|Império Mogol|Impero Moghul|Империя Великих Моголов|莫卧儿帝国|ムガル帝国|Babür İmparatorluğu|Mogulreich|Kesultanan Mughal|Αυτοκρατορία των Μουγκάλ|Imperium Wielkich Mogołów',
 'BAB': 'Babylonian Empire|Empire babylonien|Imperio babilónico|Império Babilônico|Impero babilonese|Вавилонское царство|巴比伦帝国|バビロニア|Babil İmparatorluğu|Babylonisches Reich|Kekaisaran Babilonia|Βαβυλωνιακή Αυτοκρατορία|Imperium Babilońskie',
 'ASS': 'Assyrian Empire|Empire assyrien|Imperio asirio|Império Assírio|Impero assiro|Ассирийская империя|亚述帝国|アッシリア帝国|Asur İmparatorluğu|Assyrisches Reich|Kekaisaran Asiria|Ασσυριακή Αυτοκρατορία|Imperium Asyryjskie',
 'RUS': 'Russian Empire|Empire russe|Imperio ruso|Império Russo|Impero russo|Российская империя|俄罗斯帝国|ロシア帝国|Rus İmparatorluğu|Russisches Kaiserreich|Kekaisaran Rusia|Ρωσική Αυτοκρατορία|Imperium Rosyjskie'}.items()}
NEVER = [{'ROM', 'BYZ', 'OTT', 'GRE'}, {'MUG', 'MON', 'PER'}, {'BAB', 'ASS', 'PER'}]
T = {'R': Z('{}: which empire did this ruler lead?|{} : quel empire ce souverain a-t-il dirigé ?|{}: ¿qué imperio gobernó este soberano?|{}: que império este soberano governou?|{}: quale impero governò questo sovrano?|{}: какой империей правил этот монарх?|{}统治的是哪个帝国？|{}が治めた帝国はどれ？|{}: Bu hükümdar hangi imparatorluğu yönetti?|{}: Welches Reich regierte dieser Herrscher?|{}: kekaisaran mana yang dipimpin penguasa ini?|{}: ποια αυτοκρατορία κυβέρνησε αυτός ο ηγεμόνας;|{}: którym imperium władał ten władca?'),
     'K': Z('{}: which empire had this city as its capital?|{} : de quel empire cette ville était-elle la capitale ?|{}: ¿de qué imperio fue capital esta ciudad?|{}: de que império esta cidade foi capital?|{}: di quale impero fu capitale questa città?|{}: столицей какой империи был этот город?|{}曾是哪个帝国的首都？|{}はどの帝国の都だった？|{}: Bu şehir hangi imparatorluğun başkentiydi?|{}: Von welchem Reich war diese Stadt die Hauptstadt?|{}: kota ini pernah menjadi ibu kota kekaisaran mana?|{}: ποιας αυτοκρατορίας ήταν πρωτεύουσα αυτή η πόλη;|{}: stolicą którego imperium było to miasto?'),
     'B': Z('{}: which empire or civilization built this monument?|{} : quel empire ou quelle civilisation a construit ce monument ?|{}: ¿qué imperio o civilización construyó este monumento?|{}: que império ou civilização construiu este monumento?|{}: quale impero o civiltà costruì questo monumento?|{}: какая империя или цивилизация построила этот памятник?|{}是哪个帝国或文明建造的？|{}を建てたのはどの帝国・文明？|{}: Bu yapıyı hangi imparatorluk veya uygarlık inşa etti?|{}: Welches Reich oder welche Kultur hat dieses Bauwerk errichtet?|{}: kekaisaran atau peradaban mana yang membangun monumen ini?|{}: ποια αυτοκρατορία ή ποιος πολιτισμός έχτισε αυτό το μνημείο;|{}: które imperium lub która cywilizacja zbudowała ten zabytek?')}
# famille | niveau | réponse | autres | article Wikipédia relu | nom en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
ROWS = '''R|2|OTT|INC RUS MON|Suleiman the Magnificent|Suleiman the Magnificent|Soliman le Magnifique|Solimán el Magnífico|Solimão, o Magnífico|Solimano il Magnifico|Сулейман Великолепный|苏莱曼大帝|スレイマン1世|Kanuni Sultan Süleyman|Süleyman der Prächtige|Suleiman yang Agung|Σουλεϊμάν ο Μεγαλοπρεπής|Sulejman Wspaniały
R|2|OTT|PER MON RUS|Mehmed II|Mehmed the Conqueror|Mehmed II le Conquérant|Mehmed II el Conquistador|Mehmed II, o Conquistador|Maometto II il Conquistatore|Мехмед II Завоеватель|穆罕默德二世（征服者）|メフメト2世|Fatih Sultan Mehmed|Mehmed II. der Eroberer|Mehmed II Sang Penakluk|Μωάμεθ Β΄ ο Πορθητής|Mehmed II Zdobywca
R|1|ROM|PER MON INC|Augustus|Augustus|Auguste|Augusto|Augusto|Augusto|Октавиан Август|奥古斯都|アウグストゥス|Augustus|Augustus|Augustus|Αύγουστος|Oktawian August
R|2|BYZ|PER MON RUS|Justinian I|Justinian I|Justinien Ier|Justiniano I|Justiniano I|Giustiniano I|Юстиниан I|查士丁尼一世|ユスティニアヌス1世|I. Justinianus|Justinian I.|Yustinianus I|Ιουστινιανός Α΄|Justynian I Wielki
R|2|PER|ROM INC OTT|Darius the Great|Darius the Great|Darius le Grand|Darío el Grande|Dario, o Grande|Dario il Grande|Дарий Великий|大流士大帝|ダレイオス1世|Büyük Darius|Dareios der Große|Darius Agung|Δαρείος ο Μέγας|Dariusz Wielki
R|1|AZT|INC ROM MON|Moctezuma II|Moctezuma II|Moctezuma II|Moctezuma II|Moctezuma II|Montezuma II|Монтесума II|蒙特祖马二世|モクテスマ2世|II. Moctezuma|Moctezuma II.|Moctezuma II|Μοντεζούμα Β΄|Montezuma II
R|2|INC|AZT MON PER|Atahualpa|Atahualpa|Atahualpa|Atahualpa|Atahualpa|Atahualpa|Атауальпа|阿塔瓦尔帕|アタワルパ|Atahualpa|Atahualpa|Atahualpa|Αταουάλπα|Atahualpa
R|2|MUG|OTT BYZ KHM|Akbar|Akbar the Great|Akbar le Grand|Akbar el Grande|Akbar, o Grande|Akbar il Grande|Акбар Великий|阿克巴大帝|アクバル大帝|Ekber Şah|Akbar der Große|Akbar Agung|Άκμπαρ ο Μέγας|Akbar Wielki
R|1|MON|OTT ROM KHM|Kublai Khan|Kublai Khan|Kubilai Khan|Kublai Kan|Kublai Khan|Kublai Khan|Хубилай|忽必烈|クビライ・ハーン|Kubilay Han|Kublai Khan|Kubilai Khan|Κουμπλάι Χαν|Kubilaj-chan
R|2|BAB|ROM OTT MON|Hammurabi|Hammurabi|Hammurabi|Hammurabi|Hamurabi|Hammurabi|Хаммурапи|汉谟拉比|ハンムラビ|Hammurabi|Hammurabi|Hammurabi|Χαμουραμπί|Hammurabi
R|1|RUS|OTT MON INC|Peter the Great|Peter the Great|Pierre le Grand|Pedro el Grande|Pedro, o Grande|Pietro il Grande|Пётр Великий|彼得大帝|ピョートル大帝|Büyük Petro|Peter der Große|Pyotr yang Agung|Πέτρος ο Μέγας|Piotr Wielki
K|2|AZT|INC KHM MON|Tenochtitlan|Tenochtitlan|Tenochtitlan|Tenochtitlan|Tenochtitlán|Tenochtitlan|Теночтитлан|特诺奇蒂特兰|テノチティトラン|Tenochtitlan|Tenochtitlan|Tenochtitlan|Τενοτστιτλάν|Tenochtitlán
K|2|INC|AZT ROM MON|Cusco|Cusco|Cuzco|Cuzco|Cusco|Cusco|Куско|库斯科|クスコ|Cusco|Cusco|Cusco|Κούσκο|Cuzco
K|3|MON|OTT ROM KHM|Karakorum|Karakorum|Karakorum|Karakórum|Caracórum|Karakorum|Каракорум|哈拉和林|カラコルム|Karakurum|Karakorum|Karakorum|Καρακορούμ|Karakorum
K|3|ASS|ROM MON OTT|Nineveh|Nineveh|Ninive|Nínive|Nínive|Ninive|Ниневия|尼尼微|ニネヴェ|Ninova|Ninive|Niniwe|Νινευή|Niniwa
B|2|BYZ|INC MON PER|Hagia Sophia|Hagia Sophia|Sainte-Sophie (Istanbul)|Santa Sofía (Estambul)|Santa Sofia (Istambul)|Santa Sofia (Istanbul)|Собор Святой Софии (Стамбул)|圣索菲亚大教堂（伊斯坦布尔）|アヤソフィア|Ayasofya|Die Hagia Sophia|Hagia Sophia|Η Αγία Σοφία|Hagia Sophia
B|1|INC|AZT MAY ROM|Machu Picchu|Machu Picchu|Le Machu Picchu|Machu Picchu|Machu Picchu|Machu Picchu|Мачу-Пикчу|马丘比丘|マチュ・ピチュ|Machu Picchu|Machu Picchu|Machu Picchu|Το Μάτσου Πίτσου|Machu Picchu
B|2|MAY|AZT INC EGY|Chichen Itza|Chichén Itzá|Chichén Itzá|Chichén Itzá|Chichén Itzá|Chichén Itzá|Чичен-Ица|奇琴伊察|チチェン・イッツァ|Chichén Itzá|Chichén Itzá|Chichén Itzá|Το Τσιτσέν Ιτζά|Chichén Itzá
B|1|ROM|EGY PER MON|Colosseum|The Colosseum|Le Colisée|El Coliseo|O Coliseu|Il Colosseo|Колизей|科洛西姆竞技场|コロッセオ|Kolezyum|Das Kolosseum|Koloseum|Το Κολοσσαίο|Koloseum
B|1|GRE|EGY PER MAY|Parthenon|The Parthenon|Le Parthénon|El Partenón|O Partenon|Il Partenone|Парфенон|帕特农神庙|パルテノン神殿|Parthenon|Der Parthenon|Parthenon|Ο Παρθενώνας|Partenon
B|2|KHM|MUG ROM MAY|Angkor Wat|Angkor Wat|Angkor Vat|Angkor Wat|Angkor Wat|Angkor Wat|Ангкор-Ват|吴哥窟|アンコール・ワット|Angkor Wat|Angkor Wat|Angkor Wat|Το Ανγκόρ Βατ|Angkor Wat
B|2|MUG|OTT KHM BYZ|Taj Mahal|The Taj Mahal|Le Taj Mahal|El Taj Mahal|O Taj Mahal|Il Taj Mahal|Тадж-Махал|泰姬陵|タージ・マハル|Tac Mahal|Der Taj Mahal|Taj Mahal|Το Ταζ Μαχάλ|Tadż Mahal
B|1|EGY|MAY ROM PER|Great Pyramid of Giza|The Great Pyramid of Giza|La grande pyramide de Gizeh|La Gran Pirámide de Guiza|A Grande Pirâmide de Gizé|La Grande Piramide di Giza|Великая пирамида Гизы|吉萨大金字塔|ギザの大ピラミッド|Gize Büyük Piramidi|Die Große Pyramide von Gizeh|Piramida Agung Giza|Η Μεγάλη Πυραμίδα της Γκίζας|Wielka Piramida w Gizie
B|2|AZT|INC MAY ROM|Templo Mayor|The Templo Mayor|Le Templo Mayor|El Templo Mayor|O Templo Mayor|Il Templo Mayor|Темпло Майор|大神庙（Templo Mayor）|テンプロ・マヨール|Templo Mayor|Der Templo Mayor|Templo Mayor|Το Τέμπλο Μαγιόρ|Templo Mayor
B|2|OTT|PER KHM RUS|Topkapı Palace|Topkapı Palace|Le palais de Topkapı|El palacio de Topkapı|O Palácio de Topkapı|Il palazzo di Topkapı|Дворец Топкапы|托普卡帕宫|トプカプ宮殿|Topkapı Sarayı|Der Topkapı-Palast|Istana Topkapı|Το ανάκτορο Τοπ Καπί|Pałac Topkapı
B|3|BAB|ROM EGY MON|Ishtar Gate|The Ishtar Gate|La porte d’Ishtar|La puerta de Istar|O Portão de Ishtar|La porta di Ishtar|Ворота Иштар|伊什塔尔城门|イシュタル門|İştar Kapısı|Das Ischtar-Tor|Gerbang Ishtar|Η Πύλη της Ιστάρ|Brama Isztar
B|2|ROM|MON PER EGY|Hadrian's Wall|Hadrian’s Wall|Le mur d’Hadrien|El muro de Adriano|A Muralha de Adriano|Il Vallo di Adriano|Вал Адриана|哈德良长城|ハドリアヌスの長城|Hadrian Duvarı|Der Hadrianswall|Tembok Hadrianus|Το Τείχος του Αδριανού|Wał Hadriana
B|1|EGY|MAY PER ROM|Great Sphinx of Giza|The Great Sphinx of Giza|Le Grand Sphinx de Gizeh|La Gran Esfinge de Guiza|A Grande Esfinge de Gizé|La Grande Sfinge di Giza|Большой сфинкс в Гизе|吉萨狮身人面像|ギザの大スフィンクス|Gize Büyük Sfenksi|Die Große Sphinx von Gizeh|Sfinks Agung Giza|Η Μεγάλη Σφίγγα της Γκίζας|Wielki Sfinks w Gizie'''
GENERIC = re.compile(r'empire|imp[eé]r\w*|civili\w+|ancient|antiqu\w*|antig\w+|antic\w+|reich|kultur|kekaisaran|kesultanan|peradaban|kuno|imparatorlu\w+|uygarlı\w+|antik\w*|αυτοκρατορία|πολιτισμός|αρχαία|των|imperium|cesarstwo|cywilizacja|staro\w+|wielkich|империя|царство|цивилизация|древн\w+|великих|altes|帝国|文明|古代|古|王朝', re.I)
out = []
for r in ROWS.split('\n'):
    fam, lv, c, others, art, *names = r.split('|'); assert len(names) == 13, (len(names), r)
    opts = [c] + others.split(); assert len(set(opts)) == 4
    for grp in NEVER: assert not (c in grp and len(grp & set(opts)) > 1), ('réponses défendables', r[:60])
    random.shuffle(opts)
    q = {l: T[fam][l].format(n) for l, n in zip(A, names)}
    for l, n in zip(A, names):   # le nom du sujet ne doit pas contenir le mot propre de la réponse
        for w in GENERIC.sub(' ', LAB[c][l]).split():
            stem = w[:2] if l in ('zh', 'ja') else w[:5].lower()
            assert len(stem) < 2 or stem not in n.lower(), (l, n, LAB[c][l])
    out.append(dict(theme='history', question=q['en'], options=[LAB[o]['en'] for o in opts], answer=opts.index(c), level=int(lv), source='Wikipedia, ' + art,
                    i18n={l: {'question': q[l], 'options': [LAB[o][l] for o in opts]} for l in L}))
HERE = os.path.dirname(os.path.abspath(__file__)); old = set()
for n in range(1, 19):
    for q in json.load(open(os.path.join(HERE, '..', '..', 'data', 'seeds', 'quiz', f'lot-{n:03d}.json'))): old.add(q['question'].lower())
assert len({q['question'] for q in out}) == len(out) and not [q for q in out if q['question'].lower() in old]
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
print(len(out), 'questions ; niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; place de la bonne réponse', [sum(q['answer'] == n for q in out) for n in range(4)],
      '; énoncé le plus long', max(len(q['i18n'][l]['question']) for q in out for l in L), '; réponse la plus longue', max(len(o) for q in out for l in L for o in q['i18n'][l]['options']))
