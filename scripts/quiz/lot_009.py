"""Neuvième lot de questions rédigées du quiz (22 déc. 2026) : 25 lieux, « sur quel continent », en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py).
But : rééquilibrer la géographie, où la réponse « Afrique » revenait trop souvent (11 questions de continent sur 32).
Aucune réponse de ce lot n'est l'Afrique : Asie 6, Europe 5, Amérique du Nord 5, Amérique du Sud 5, Océanie 4.
Source : régions géographiques de Natural Earth (domaine public), champ « region » de chaque lieu, revérifié par ce script
quand on lui donne le fichier (troisième argument). Écartés : les lieux à cheval sur deux continents (Oural, Caucase), ceux
dont le rattachement se discute (Groenland, Nouvelle-Guinée, Hawaï, Crimée), ceux déjà dans la banque (Atacama, Appalaches…)
et « Southern Alps », qui se confond en français, en italien et en allemand avec le sud des Alpes d'Europe.
Sortie : data/seeds/quiz/lot-009.json.  Usage : python3 lot_009.py sortie.json [ne_10m_geography_regions_polys.geojson]"""
import json, random, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py

L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']
random.seed(20261222 + 0)  # graine choisie pour que la bonne réponse occupe les quatre places à parts voisines
T = dict(en='Which continent is home to {}?', fr='Quel continent abrite {} ?', es='¿Qué continente alberga {}?', pt='Que continente abriga {}?',
         it='Quale continente ospita {}?', zh='{}位于哪个大洲？', ja='{}はどの大陸にありますか？', tr='{} hangi kıtadadır?', id='Di benua mana {} berada?')
RU = ('На каком континенте находится {}?', 'На каком континенте находятся {}?')
DE = ('Auf welchem Kontinent liegt {}?', 'Auf welchem Kontinent liegen {}?')
CONT = {'AF': ('Africa', 'Afrique', 'África', 'África', 'Africa', 'Африка', '非洲', 'アフリカ', 'Afrika', 'Afrika', 'Afrika'),
        'AS': ('Asia', 'Asie', 'Asia', 'Ásia', 'Asia', 'Азия', '亚洲', 'アジア', 'Asya', 'Asien', 'Asia'),
        'EU': ('Europe', 'Europe', 'Europa', 'Europa', 'Europa', 'Европа', '欧洲', 'ヨーロッパ', 'Avrupa', 'Europa', 'Eropa'),
        'NA': ('North America', 'Amérique du Nord', 'América del Norte', 'América do Norte', 'America del Nord', 'Северная Америка', '北美洲', '北アメリカ', 'Kuzey Amerika', 'Nordamerika', 'Amerika Utara'),
        'SA': ('South America', 'Amérique du Sud', 'América del Sur', 'América do Sul', 'America del Sud', 'Южная Америка', '南美洲', '南アメリカ', 'Güney Amerika', 'Südamerika', 'Amerika Selatan'),
        'OC': ('Oceania', 'Océanie', 'Oceanía', 'Oceania', 'Oceania', 'Океания', '大洋洲', 'オセアニア', 'Okyanusya', 'Ozeanien', 'Oseania')}
NE = {'AS': 'Asia', 'EU': 'Europe', 'NA': 'North America', 'SA': 'South America', 'OC': 'Oceania'}
# (niveau, continent, nom dans Natural Earth, pluriel en russe, pluriel en allemand, nom en, fr, es, pt, it, ru, zh, ja, tr, de, id)
Q = [
 (1, 'AS', 'SIBERIA', 0, 0, 'Siberia', 'la Sibérie', 'Siberia', 'a Sibéria', 'la Siberia', 'Сибирь', '西伯利亚', 'シベリア', 'Sibirya', 'Sibirien', 'Siberia'),
 (1, 'AS', 'ARABIAN PENINSULA', 0, 0, 'the Arabian Peninsula', 'la péninsule Arabique', 'la península arábiga', 'a Península Arábica', 'la penisola arabica', 'Аравийский полуостров', '阿拉伯半岛', 'アラビア半島', 'Arap Yarımadası', 'die Arabische Halbinsel', 'Jazirah Arab'),
 (1, 'AS', 'PLATEAU OF TIBET', 0, 0, 'the Tibetan Plateau', 'le plateau tibétain', 'la meseta tibetana', 'o planalto tibetano', 'l’altopiano del Tibet', 'Тибетское нагорье', '青藏高原', 'チベット高原', 'Tibet Platosu', 'das Hochland von Tibet', 'Dataran Tinggi Tibet'),
 (3, 'AS', 'TIAN SHAN', 1, 0, 'the Tian Shan mountains', 'les monts Tian Shan', 'las montañas Tian Shan', 'as montanhas Tian Shan', 'i monti Tian Shan', 'горы Тянь-Шань', '天山山脉', '天山山脈', 'Tanrı Dağları', 'das Tian-Shan-Gebirge', 'Pegunungan Tian Shan'),
 (3, 'AS', 'HINDU KUSH', 0, 0, 'the Hindu Kush', 'l’Hindou Kouch', 'el Hindú Kush', 'o Hindu Kush', 'l’Hindu Kush', 'Гиндукуш', '兴都库什山脉', 'ヒンドゥークシュ山脈', 'Hindukuş Dağları', 'der Hindukusch', 'Pegunungan Hindu Kush'),
 (3, 'AS', 'THAR DESERT', 0, 0, 'the Thar Desert', 'le désert du Thar', 'el desierto de Thar', 'o deserto do Thar', 'il deserto del Thar', 'пустыня Тар', '塔尔沙漠', 'タール砂漠', 'Thar Çölü', 'die Wüste Thar', 'Gurun Thar'),
 (1, 'EU', 'SCANDINAVIA', 0, 0, 'Scandinavia', 'la Scandinavie', 'Escandinavia', 'a Escandinávia', 'la Scandinavia', 'Скандинавия', '斯堪的纳维亚', 'スカンディナヴィア', 'İskandinavya', 'Skandinavien', 'Skandinavia'),
 (1, 'EU', 'PENÍNSULA IBÉRICA', 0, 0, 'the Iberian Peninsula', 'la péninsule Ibérique', 'la península ibérica', 'a Península Ibérica', 'la penisola iberica', 'Пиренейский полуостров', '伊比利亚半岛', 'イベリア半島', 'İber Yarımadası', 'die Iberische Halbinsel', 'Semenanjung Iberia'),
 (2, 'EU', 'BALKAN PEN.', 0, 0, 'the Balkan Peninsula', 'la péninsule des Balkans', 'la península balcánica', 'a Península Balcânica', 'la penisola balcanica', 'Балканский полуостров', '巴尔干半岛', 'バルカン半島', 'Balkan Yarımadası', 'die Balkanhalbinsel', 'Semenanjung Balkan'),
 (2, 'EU', 'APPENNINI', 1, 1, 'the Apennines', 'les Apennins', 'los Apeninos', 'os Apeninos', 'gli Appennini', 'Апеннины', '亚平宁山脉', 'アペニン山脈', 'Apenin Dağları', 'die Apenninen', 'Pegunungan Apennini'),
 (3, 'EU', 'KOLA PENINSULA', 0, 0, 'the Kola Peninsula', 'la péninsule de Kola', 'la península de Kola', 'a Península de Kola', 'la penisola di Kola', 'Кольский полуостров', '科拉半岛', 'コラ半島', 'Kola Yarımadası', 'die Halbinsel Kola', 'Semenanjung Kola'),
 (1, 'NA', 'ALASKA', 0, 0, 'Alaska', 'l’Alaska', 'Alaska', 'o Alasca', 'l’Alaska', 'Аляска', '阿拉斯加', 'アラスカ', 'Alaska', 'Alaska', 'Alaska'),
 (2, 'NA', 'GREAT PLAINS', 1, 1, 'the Great Plains', 'les Grandes Plaines', 'las Grandes Llanuras', 'as Grandes Planícies', 'le Grandi Pianure', 'Великие равнины', '大平原', 'グレートプレーンズ', 'Büyük Ovalar', 'die Great Plains', 'Great Plains'),
 (2, 'NA', 'PEN. DE YUCATÁN', 0, 0, 'the Yucatán Peninsula', 'la péninsule du Yucatán', 'la península de Yucatán', 'a Península de Iucatã', 'la penisola dello Yucatán', 'полуостров Юкатан', '尤卡坦半岛', 'ユカタン半島', 'Yucatán Yarımadası', 'die Halbinsel Yucatán', 'Semenanjung Yucatán'),
 (3, 'NA', 'CASCADE RANGE', 1, 0, 'the Cascade Range', 'la chaîne des Cascades', 'la cordillera de las Cascadas', 'a cordilheira das Cascatas', 'la Catena delle Cascate', 'Каскадные горы', '喀斯喀特山脉', 'カスケード山脈', 'Cascade Sıradağları', 'die Kaskadenkette', 'Pegunungan Cascade'),
 (3, 'NA', 'COLORADO PLATEAU', 0, 0, 'the Colorado Plateau', 'le plateau du Colorado', 'la meseta del Colorado', 'o planalto do Colorado', 'l’altopiano del Colorado', 'плато Колорадо', '科罗拉多高原', 'コロラド高原', 'Colorado Platosu', 'das Colorado-Plateau', 'Dataran Tinggi Colorado'),
 (2, 'SA', 'PAMPAS', 0, 0, 'the Pampas', 'la Pampa', 'la Pampa', 'os Pampas', 'la Pampa', 'Пампа', '潘帕斯草原', 'パンパ', 'Pampa', 'die Pampa', 'Pampa'),
 (2, 'SA', 'PANTANAL', 0, 0, 'the Pantanal', 'le Pantanal', 'el Pantanal', 'o Pantanal', 'il Pantanal', 'Пантанал', '潘塔纳尔湿地', 'パンタナル', 'Pantanal', 'das Pantanal', 'Pantanal'),
 (3, 'SA', 'ALTIPLANO', 0, 0, 'the Altiplano', 'l’Altiplano', 'el Altiplano', 'o Altiplano', 'l’Altiplano', 'плато Альтиплано', '阿尔蒂普拉诺高原', 'アルティプラーノ', 'Altiplano', 'der Altiplano', 'Altiplano'),
 (3, 'SA', 'GRAN CHACO', 0, 0, 'the Gran Chaco', 'le Gran Chaco', 'el Gran Chaco', 'o Gran Chaco', 'il Gran Chaco', 'Гран-Чако', '大查科', 'グランチャコ', 'Gran Chaco', 'der Gran Chaco', 'Gran Chaco'),
 (3, 'SA', 'LLANOS', 1, 1, 'the Llanos', 'les Llanos', 'los Llanos', 'os Llanos', 'i Llanos', 'равнины Льянос', '亚诺斯平原', 'リャノ', 'Llanos', 'die Llanos', 'Llanos'),
 (3, 'OC', 'GREAT VICTORIA DESERT', 0, 0, 'the Great Victoria Desert', 'le Grand Désert de Victoria', 'el Gran Desierto de Victoria', 'o Grande Deserto de Vitória', 'il Gran Deserto Victoria', 'Большая пустыня Виктория', '维多利亚大沙漠', 'グレートビクトリア砂漠', 'Büyük Victoria Çölü', 'die Große Victoria-Wüste', 'Gurun Victoria Besar'),
 (3, 'OC', 'NULLARBOR PLAIN', 0, 0, 'the Nullarbor Plain', 'la plaine de Nullarbor', 'la llanura de Nullarbor', 'a planície de Nullarbor', 'la pianura di Nullarbor', 'равнина Налларбор', '纳拉伯平原', 'ナラボー平原', 'Nullarbor Ovası', 'die Nullarbor-Ebene', 'Dataran Nullarbor'),
 (3, 'OC', 'CAPE YORK PEN.', 0, 0, 'the Cape York Peninsula', 'la péninsule du cap York', 'la península del Cabo York', 'a Península do Cabo York', 'la penisola di Capo York', 'полуостров Кейп-Йорк', '约克角半岛', 'ヨーク岬半島', 'Cape York Yarımadası', 'die Kap-York-Halbinsel', 'Semenanjung Cape York'),
 (3, 'OC', 'ARNHEM LAND', 0, 0, 'Arnhem Land', 'la terre d’Arnhem', 'la Tierra de Arnhem', 'a Terra de Arnhem', 'la Terra di Arnhem', 'Арнем-Ленд', '阿纳姆地', 'アーネムランド', 'Arnhem Land', 'das Arnhemland', 'Arnhem Land'),
]
if len(sys.argv) > 2:  # contrôle contre la source : chaque lieu existe dans Natural Earth et y est rangé dans ce continent
    regions = {}
    for f in json.load(open(sys.argv[2]))['features']:
        p = f['properties']; regions.setdefault(p.get('NAME') or p.get('name'), set()).add(p.get('REGION') or p.get('region'))
    for lvl, c, ne, *_ in Q:
        assert regions.get(ne) == {NE[c]}, (ne, regions.get(ne), NE[c])
    print('checked against Natural Earth:', len(Q), 'places')
out = []
for lvl, c, ne, pru, pde, *names in Q:
    assert len(names) == 11
    opts = [c] + random.sample([k for k in CONT if k != c], 3); random.shuffle(opts)
    def text(l, n):
        return RU[pru].format(n) if l == 'ru' else DE[pde].format(n) if l == 'de' else T[l].format(n)
    out.append(dict(theme='geography', question=T['en'].format(names[0]), options=[CONT[o][0] for o in opts], answer=opts.index(c), level=lvl, source='Natural Earth',
                    note='Lot 9: continent of a well-known region; no African answer, to rebalance geography.',
                    i18n={l: {'question': text(l, n), 'options': [CONT[o][i + 1] for o in opts]} for i, (l, n) in enumerate(zip(L, names[1:]))}))
places = [sum(q['answer'] == n for q in out) for n in range(4)]
assert len({q['question'] for q in out}) == len(out) and min(places) >= 5, places
for q in out:
    assert len(set(q['options'])) == 4 and set(q['i18n']) == set(L)
    for l in L: assert len(set(q['i18n'][l]['options'])) == 4 and all(q['i18n'][l]['options']) and '{' not in q['i18n'][l]['question']
json.dump(add_langs(out), open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(out), 'questions; places of the right answer', places, '; levels', [sum(q['level'] == n for q in out) for n in (1, 2, 3)])
