"""Troisième lot de questions rédigées du quiz (21 déc. 2026) : 39 lieux, en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py).
Lieux, pays, continents et altitudes : Natural Earth (domaine public). Le pays est recalculé en croisant le lieu avec les frontières ;
seuls les lieux situés dans un seul pays sont retenus. « Le plus haut » : altitudes des points cotés de Natural Earth, écart d'au moins 8 %.
Noms de pays : ceux du navigateur (CLDR), comme dans le jeu ; fichier produit par Intl.DisplayNames (argument 2).
Sortie : data/seeds/quiz/lot-003.json, à déposer par quiz_add_proposals (Studio › Quiz › To approve)."""
import json, random, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py

L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']
random.seed(20261221 + 3)
C = json.load(open(sys.argv[2]))
C['TR']['en'] = 'Turkey'; C['KR']['ru'] = 'Южная Корея'; C['US']['ru'] = 'США'
out = []
SRC = 'Natural Earth'
# phrase (singulier, pluriel) par langue
T = {'en': ('In which country is {}?', 'In which country are {}?'), 'fr': ('Dans quel pays se trouve {} ?', 'Dans quel pays se trouvent {} ?'), 'es': ('¿En qué país está {}?', '¿En qué país están {}?'),
     'pt': ('Em que país fica {}?', 'Em que país ficam {}?'), 'it': ('In quale paese si trova {}?', 'In quale paese si trovano {}?'), 'ru': ('В какой стране находится {}?', 'В какой стране находятся {}?'),
     'zh': ('{}位于哪个国家？',) * 2, 'ja': ('{}はどの国にありますか？',) * 2, 'tr': ('{} hangi ülkededir?',) * 2, 'de': ('In welchem Land liegt {}?', 'In welchem Land liegen {}?'), 'id': ('Di negara mana {} berada?',) * 2}
# (niveau, pays, autres pays, pluriel, nom en, fr, es, pt, it, ru, zh, ja, tr, de, id)
COUNTRY_Q = [
 (1, 'IT', ['GR', 'ES', 'TR'], 0, 'Mount Etna', 'l’Etna', 'el Etna', 'o Etna', 'l’Etna', 'вулкан Этна', '埃特纳火山', 'エトナ山', 'Etna Yanardağı', 'der Ätna', 'Gunung Etna'),
 (2, 'MX', ['GT', 'PE', 'CO'], 0, 'the Popocatépetl volcano', 'le volcan Popocatépetl', 'el volcán Popocatépetl', 'o vulcão Popocatépetl', 'il vulcano Popocatépetl', 'вулкан Попокатепетль', '波波卡特佩特火山', 'ポポカテペトル山', 'Popocatépetl Yanardağı', 'der Vulkan Popocatépetl', 'Gunung Popocatépetl'),
 (2, 'GB', ['IE', 'NO', 'IS'], 0, 'Ben Nevis', 'le Ben Nevis', 'el Ben Nevis', 'o Ben Nevis', 'il Ben Nevis', 'гора Бен-Невис', '本内维斯山', 'ベン・ネビス山', 'Ben Nevis Dağı', 'der Ben Nevis', 'Gunung Ben Nevis'),
 (3, 'RU', ['GE', 'TR', 'IR'], 0, 'Mount Elbrus', 'le mont Elbrouz', 'el monte Elbrús', 'o monte Elbrus', 'il monte Elbrus', 'гора Эльбрус', '厄尔布鲁士山', 'エルブルス山', 'Elbruz Dağı', 'der Elbrus', 'Gunung Elbrus'),
 (3, 'TR', ['AM', 'IR', 'GE'], 0, 'Mount Ararat', 'le mont Ararat', 'el monte Ararat', 'o monte Ararat', 'il monte Ararat', 'гора Арарат', '亚拉拉特山', 'アララト山', 'Ağrı Dağı', 'der Ararat', 'Gunung Ararat'),
 (3, 'ES', ['PT', 'MA', 'IT'], 0, 'Mount Teide', 'le Teide', 'el Teide', 'o Teide', 'il Teide', 'вулкан Тейде', '泰德峰', 'テイデ山', 'Teide Yanardağı', 'der Teide', 'Gunung Teide'),
 (2, 'HU', ['AT', 'RO', 'HR'], 0, 'Lake Balaton', 'le lac Balaton', 'el lago Balatón', 'o lago Balaton', 'il lago Balaton', 'озеро Балатон', '巴拉顿湖', 'バラトン湖', 'Balaton Gölü', 'der Plattensee (Balaton)', 'Danau Balaton'),
 (3, 'RU', ['FI', 'SE', 'NO'], 0, 'Lake Ladoga', 'le lac Ladoga', 'el lago Ladoga', 'o lago Ladoga', 'il lago Ladoga', 'Ладожское озеро', '拉多加湖', 'ラドガ湖', 'Ladoga Gölü', 'der Ladogasee', 'Danau Ladoga'),
 (1, 'GB', ['IE', 'IS', 'DK'], 0, 'Loch Ness', 'le loch Ness', 'el lago Ness', 'o lago Ness', 'il Loch Ness', 'озеро Лох-Несс', '尼斯湖', 'ネス湖', 'Loch Ness Gölü', 'Loch Ness', 'Danau Loch Ness'),
 (2, 'US', ['CA', 'MX', 'NZ'], 0, 'Lake Tahoe', 'le lac Tahoe', 'el lago Tahoe', 'o lago Tahoe', 'il lago Tahoe', 'озеро Тахо', '太浩湖', 'タホ湖', 'Tahoe Gölü', 'der Lake Tahoe', 'Danau Tahoe'),
 (3, 'NZ', ['AU', 'JP', 'CL'], 0, 'Lake Taupo', 'le lac Taupo', 'el lago Taupo', 'o lago Taupo', 'il lago Taupo', 'озеро Таупо', '陶波湖', 'タウポ湖', 'Taupo Gölü', 'der Lake Taupo', 'Danau Taupo'),
 (3, 'KH', ['VN', 'TH', 'MY'], 0, 'Tonlé Sap lake', 'le lac Tonlé Sap', 'el lago Tonlé Sap', 'o lago Tonlé Sap', 'il lago Tonlé Sap', 'озеро Тонлесап', '洞里萨湖', 'トンレサップ湖', 'Tonle Sap Gölü', 'der Tonle-Sap-See', 'Danau Tonle Sap'),
 (3, 'JP', ['CN', 'KR', 'VN'], 0, 'Lake Biwa', 'le lac Biwa', 'el lago Biwa', 'o lago Biwa', 'il lago Biwa', 'озеро Бива', '琵琶湖', '琵琶湖', 'Biwa Gölü', 'der Biwa-See', 'Danau Biwa'),
 (3, 'IR', ['TR', 'AM', 'KZ'], 0, 'Lake Urmia', 'le lac d’Ourmia', 'el lago Urmía', 'o lago Urmia', 'il lago di Urmia', 'озеро Урмия', '乌尔米耶湖', 'オルーミーイェ湖', 'Urmiye Gölü', 'der Urmiasee', 'Danau Urmia'),
 (3, 'KG', ['KZ', 'MN', 'IR'], 0, 'Lake Issyk-Kul', 'le lac Issyk-Koul', 'el lago Issyk-Kul', 'o lago Issyk-Kul', 'il lago Issyk-Kul', 'озеро Иссык-Куль', '伊塞克湖', 'イシク・クル湖', 'Issık Gölü', 'der Issyk-Kul-See', 'Danau Issyk-Kul'),
 (1, 'AU', ['NZ', 'ID', 'GB'], 0, 'Tasmania', 'la Tasmanie', 'Tasmania', 'a Tasmânia', 'la Tasmania', 'остров Тасмания', '塔斯马尼亚岛', 'タスマニア島', 'Tazmanya', 'Tasmanien', 'Pulau Tasmania'),
 (1, 'GR', ['IT', 'TR', 'HR'], 0, 'Crete', 'la Crète', 'Creta', 'a ilha de Creta', 'Creta', 'остров Крит', '克里特岛', 'クレタ島', 'Girit Adası', 'Kreta', 'Pulau Kreta'),
 (1, 'FR', ['IT', 'ES', 'GR'], 0, 'Corsica', 'la Corse', 'Córcega', 'a Córsega', 'la Corsica', 'остров Корсика', '科西嘉岛', 'コルシカ島', 'Korsika Adası', 'Korsika', 'Pulau Korsika'),
 (1, 'IT', ['FR', 'ES', 'GR'], 0, 'Sardinia', 'la Sardaigne', 'Cerdeña', 'a Sardenha', 'la Sardegna', 'остров Сардиния', '撒丁岛', 'サルデーニャ島', 'Sardinya Adası', 'Sardinien', 'Pulau Sardinia'),
 (3, 'PH', ['ID', 'MY', 'JP'], 0, 'the island of Luzon', 'l’île de Luçon', 'la isla de Luzón', 'a ilha de Luzon', 'l’isola di Luzon', 'остров Лусон', '吕宋岛', 'ルソン島', 'Luzon Adası', 'die Insel Luzon', 'Pulau Luzon'),
 (3, 'CN', ['VN', 'JP', 'PH'], 0, 'the island of Hainan', 'l’île de Hainan', 'la isla de Hainan', 'a ilha de Hainan', 'l’isola di Hainan', 'остров Хайнань', '海南岛', '海南島', 'Hainan Adası', 'die Insel Hainan', 'Pulau Hainan'),
 (2, 'CA', ['US', 'GB', 'AU'], 0, 'Vancouver Island', 'l’île de Vancouver', 'la isla de Vancouver', 'a ilha de Vancouver', 'l’isola di Vancouver', 'остров Ванкувер', '温哥华岛', 'バンクーバー島', 'Vancouver Adası', 'Vancouver Island', 'Pulau Vancouver'),
 (3, 'CA', ['RU', 'NO', 'IS'], 0, 'Baffin Island', 'l’île de Baffin', 'la isla de Baffin', 'a ilha de Baffin', 'l’isola di Baffin', 'остров Баффинова Земля', '巴芬岛', 'バフィン島', 'Baffin Adası', 'die Baffininsel', 'Pulau Baffin'),
 (2, 'RU', ['JP', 'US', 'CN'], 0, 'the Kamchatka Peninsula', 'la péninsule du Kamtchatka', 'la península de Kamchatka', 'a península de Kamchatka', 'la penisola della Kamčatka', 'полуостров Камчатка', '堪察加半岛', 'カムチャツカ半島', 'Kamçatka Yarımadası', 'die Halbinsel Kamtschatka', 'Semenanjung Kamchatka'),
 (2, 'TR', ['GR', 'IR', 'MA'], 0, 'Anatolia', 'l’Anatolie', 'Anatolia', 'a Anatólia', 'l’Anatolia', 'Анатолия', '安纳托利亚', 'アナトリア', 'Anadolu', 'Anatolien', 'Anatolia'),
 (2, 'GR', ['IT', 'TR', 'HR'], 0, 'the Peloponnese', 'le Péloponnèse', 'el Peloponeso', 'o Peloponeso', 'il Peloponneso', 'полуостров Пелопоннес', '伯罗奔尼撒半岛', 'ペロポネソス半島', 'Mora Yarımadası (Peloponez)', 'der Peloponnes', 'Semenanjung Peloponnesos'),
 (2, 'FR', ['ES', 'IT', 'PT'], 0, 'the Massif Central', 'le Massif central', 'el Macizo Central', 'o Maciço Central', 'il Massiccio Centrale', 'Центральный массив (Massif central)', '中央高原（Massif Central）', '中央高地（マッシフ・サントラル）', 'Massif Central (Orta Masif)', 'das Zentralmassiv', 'Massif Central'),
 (2, 'MX', ['ES', 'CO', 'PE'], 0, 'the Sierra Madre Occidental', 'la Sierra Madre occidentale', 'la Sierra Madre Occidental', 'a Sierra Madre Ocidental', 'la Sierra Madre Occidentale', 'Западная Сьерра-Мадре', '西马德雷山脉', '西シエラマドレ山脈', 'Batı Sierra Madre Dağları', 'die Sierra Madre Occidental', 'Pegunungan Sierra Madre Occidental'),
 (2, 'MX', ['US', 'ES', 'CL'], 0, 'the Baja California Peninsula', 'la péninsule de Basse-Californie', 'la península de Baja California', 'a península da Baixa Califórnia', 'la penisola della Bassa California', 'полуостров Калифорния', '下加利福尼亚半岛', 'バハ・カリフォルニア半島', 'Baja California Yarımadası', 'die Halbinsel Niederkalifornien', 'Semenanjung Baja California'),
 (3, 'CA', ['US', 'RU', 'FI'], 0, 'Great Bear Lake', 'le Grand lac de l’Ours', 'el Gran Lago del Oso', 'o Grande Lago do Urso', 'il Grande Lago degli Orsi', 'Большое Медвежье озеро', '大熊湖', 'グレートベア湖', 'Büyük Ayı Gölü', 'der Große Bärensee', 'Danau Great Bear'),
 (3, 'ET', ['KE', 'TZ', 'MA'], 0, 'Lake Tana', 'le lac Tana', 'el lago Tana', 'o lago Tana', 'il lago Tana', 'озеро Тана', '塔纳湖', 'タナ湖', 'Tana Gölü', 'der Tanasee', 'Danau Tana'),
 (3, 'SE', ['DK', 'FI', 'NO'], 0, 'the island of Gotland', 'l’île de Gotland', 'la isla de Gotland', 'a ilha de Gotland', 'l’isola di Gotland', 'остров Готланд', '哥得兰岛', 'ゴットランド島', 'Gotland Adası', 'die Insel Gotland', 'Pulau Gotland'),
 (1, 'ES', ['IT', 'PT', 'GR'], 0, 'Mallorca', 'Majorque', 'Mallorca', 'a ilha de Maiorca', 'Maiorca', 'остров Мальорка', '马略卡岛', 'マヨルカ島', 'Mallorca Adası', 'Mallorca', 'Pulau Mallorca'),
 (2, 'JP', ['CN', 'KR', 'PH'], 0, 'the island of Honshu', 'l’île de Honshū', 'la isla de Honshu', 'a ilha de Honshu', 'l’isola di Honshū', 'остров Хонсю', '本州岛', '本州', 'Honşu Adası', 'die Insel Honshū', 'Pulau Honshu'),
 (3, 'RO', ['AT', 'HU', 'IT'], 1, 'the Transylvanian Alps', 'les Alpes de Transylvanie', 'los Alpes de Transilvania', 'os Alpes da Transilvânia', 'le Alpi Transilvaniche', 'Трансильванские Альпы', '特兰西瓦尼亚阿尔卑斯山脉', 'トランシルヴァニアアルプス山脈', 'Transilvanya Alpleri', 'die Transsilvanischen Alpen', 'Pegunungan Alpen Transilvania'),
 (3, 'AU', ['US', 'NZ', 'CA'], 0, 'the Great Dividing Range', 'la Great Dividing Range', 'la Gran Cordillera Divisoria', 'a Grande Cordilheira Divisória', 'la Grande Catena Divisoria', 'Большой Водораздельный хребет', '大分水岭', 'グレートディバイディング山脈', 'Büyük Bölücü Sıradağlar', 'die Great Dividing Range', 'Pegunungan Great Dividing'),
]
for lvl, c, others, plural, *names in COUNTRY_Q:
    assert len(names) == 11
    opts = [c] + others; random.shuffle(opts)
    out.append(dict(theme='geography', question=T['en'][plural].format(names[0]), options=[C[o]['en'] for o in opts], answer=opts.index(c), level=lvl, source=SRC,
                    i18n={l: {'question': T[l][plural].format(n), 'options': [C[o][l] for o in opts]} for l, n in zip(L, names[1:])}))

# Questions à réponses rédigées : (niveau, question × 11, bonne réponse, [réponses × 11] dans l'ordre affiché)
LANGS = ['en'] + L
CONT = {'AN': ('Antarctica', 'Antarctique', 'Antártida', 'Antártida', 'Antartide', 'Антарктида', '南极洲', '南極大陸', 'Antarktika', 'Antarktika', 'Antarktika'),
        'SA': ('South America', 'Amérique du Sud', 'América del Sur', 'América do Sul', 'America del Sud', 'Южная Америка', '南美洲', '南アメリカ', 'Güney Amerika', 'Südamerika', 'Amerika Selatan'),
        'AS': ('Asia', 'Asie', 'Asia', 'Ásia', 'Asia', 'Азия', '亚洲', 'アジア', 'Asya', 'Asien', 'Asia'),
        'OC': ('Oceania', 'Océanie', 'Oceanía', 'Oceania', 'Oceania', 'Океания', '大洋洲', 'オセアニア', 'Okyanusya', 'Ozeanien', 'Oseania')}
PEAK = {'kili': ('Kilimanjaro', 'Kilimandjaro', 'Kilimanjaro', 'Kilimanjaro', 'Kilimangiaro', 'Килиманджаро', '乞力马扎罗山', 'キリマンジャロ', 'Kilimanjaro', 'Kilimandscharo', 'Kilimanjaro'),
        'kenya': ('Mount Kenya', 'Mont Kenya', 'Monte Kenia', 'Monte Quênia', 'Monte Kenya', 'Гора Кения', '肯尼亚山', 'ケニア山', 'Kenya Dağı', 'Mount Kenya', 'Gunung Kenya'),
        'stanley': ('Mount Stanley', 'Mont Stanley', 'Monte Stanley', 'Monte Stanley', 'Monte Stanley', 'Пик Стэнли', '斯坦利山', 'スタンリー山', 'Stanley Dağı', 'Mount Stanley', 'Gunung Stanley'),
        'dejen': ('Ras Dejen', 'Ras Dashan', 'Ras Dashen', 'Ras Dashen', 'Ras Dascian', 'Рас-Дашэн', '达尚峰', 'ラス・ダシャン山', 'Ras Daşen', 'Ras Daschän', 'Ras Dashen'),
        'aconcagua': ('Aconcagua', 'Aconcagua', 'Aconcagua', 'Aconcágua', 'Aconcagua', 'Аконкагуа', '阿空加瓜山', 'アコンカグア', 'Aconcagua', 'Aconcagua', 'Aconcagua'),
        'denali': ('Denali', 'Denali', 'Denali', 'Denali', 'Denali', 'Денали', '德纳利山', 'デナリ', 'Denali', 'Denali', 'Denali'),
        'elbrus': ('Mount Elbrus', 'Elbrouz', 'Elbrús', 'Elbrus', 'Elbrus', 'Эльбрус', '厄尔布鲁士山', 'エルブルス山', 'Elbruz', 'Elbrus', 'Elbrus')}
TEXT_Q = [
 (3, ('On which continent is the Vinson Massif?', 'Sur quel continent se trouve le massif Vinson ?', '¿En qué continente está el macizo Vinson?', 'Em que continente fica o maciço Vinson?', 'In quale continente si trova il massiccio Vinson?',
      'На каком континенте находится массив Винсон?', '文森山位于哪个大洲？', 'ヴィンソン・マシフはどの大陸にありますか？', 'Vinson Masifi hangi kıtadadır?', 'Auf welchem Kontinent liegt das Vinson-Massiv?', 'Di benua mana Gunung Vinson berada?'),
  'AN', ['AS', 'AN', 'OC', 'SA'], CONT),
 (2, ('Which is the highest mountain in Africa?', 'Quelle est la plus haute montagne d’Afrique ?', '¿Cuál es la montaña más alta de África?', 'Qual é a montanha mais alta da África?', 'Qual è la montagna più alta dell’Africa?',
      'Какая гора самая высокая в Африке?', '非洲最高的山是哪一座？', 'アフリカで最も高い山はどれですか？', 'Afrika’nın en yüksek dağı hangisidir?', 'Welcher ist der höchste Berg Afrikas?', 'Gunung apa yang tertinggi di Afrika?'),
  'kili', ['kenya', 'dejen', 'kili', 'stanley'], PEAK),
 (3, ('Which of these mountains is the highest?', 'Laquelle de ces montagnes est la plus haute ?', '¿Cuál de estas montañas es la más alta?', 'Qual destas montanhas é a mais alta?', 'Quale di queste montagne è la più alta?',
      'Какая из этих гор самая высокая?', '下列哪座山最高？', '次の山のうち、最も高いのはどれですか？', 'Bu dağlardan hangisi en yüksektir?', 'Welcher dieser Berge ist der höchste?', 'Manakah gunung tertinggi di antara berikut ini?'),
  'aconcagua', ['denali', 'elbrus', 'aconcagua', 'kili'], PEAK),
]
for lvl, qs, good, opts, names in TEXT_Q:
    assert len(qs) == 11 and all(len(names[o]) == 11 for o in opts)
    out.append(dict(theme='geography', question=qs[0], options=[names[o][0] for o in opts], answer=opts.index(good), level=lvl, source=SRC,
                    i18n={l: {'question': qs[i + 1], 'options': [names[o][i + 1] for o in opts]} for i, l in enumerate(L)}))

assert len({q['question'] for q in out}) == len(out)
for q in out:
    assert len(set(q['options'])) == 4 and set(q['i18n']) == set(L)
    for l in L: assert len(set(q['i18n'][l]['options'])) == 4 and all(q['i18n'][l]['options']) and '{' not in q['i18n'][l]['question']
json.dump(add_langs(out), open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(out), 'questions; levels', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; answer positions', [sum(q['answer'] == n for q in out) for n in range(4)])
