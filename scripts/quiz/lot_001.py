"""Premier lot de questions rédigées du quiz (21 déc. 2026) : 19 dates du XXe siècle et 30 lieux.
Dates : chacune relue sur la page « Timeline of the 20th century » de Wikipedia (consultée le 21 déc. 2026).
Lieux : Natural Earth (domaine public) ; continent ou pays recalculé en croisant le lieu avec les frontières.
Sortie : data/seeds/quiz/lot-001.json, à déposer par quiz_add_proposals (Studio › Quiz › To approve)."""
import json, random, sys

L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja']
random.seed(20261221)
out = []

H_SRC = 'Wikipedia, Timeline of the 20th century'
# (niveau, bonne année, autres années, en, fr, es, pt, it, ru, zh, ja)
HISTORY = [
 (2, 1903, [1893, 1913, 1923], 'In which year did the Wright brothers make the first powered flight?', 'En quelle année les frères Wright ont-ils réalisé le premier vol motorisé ?', '¿En qué año realizaron los hermanos Wright el primer vuelo con motor?', 'Em que ano os irmãos Wright realizaram o primeiro voo motorizado?', 'In che anno i fratelli Wright compirono il primo volo a motore?', 'В каком году братья Райт совершили первый полёт на самолёте с двигателем?', '莱特兄弟在哪一年完成了首次动力飞行？', 'ライト兄弟が初の動力飛行に成功したのは何年ですか？'),
 (3, 1901, [1851, 1876, 1926], 'In which year did the Australian colonies unite to form the Commonwealth of Australia?', 'En quelle année les colonies australiennes se sont-elles unies pour former le Commonwealth d’Australie ?', '¿En qué año se unieron las colonias australianas para formar la Mancomunidad de Australia?', 'Em que ano as colônias australianas se uniram para formar a Comunidade da Austrália?', 'In che anno le colonie australiane si unirono per formare il Commonwealth dell’Australia?', 'В каком году австралийские колонии объединились в Австралийский Союз?', '澳大利亚各殖民地在哪一年联合组成澳大利亚联邦？', 'オーストラリアの各植民地が連邦を結成したのは何年ですか？'),
 (1, 1912, [1905, 1919, 1926], 'In which year did the Titanic sink?', 'En quelle année le Titanic a-t-il coulé ?', '¿En qué año se hundió el Titanic?', 'Em que ano o Titanic afundou?', 'In che anno affondò il Titanic?', 'В каком году затонул «Титаник»?', '泰坦尼克号在哪一年沉没？', 'タイタニック号が沈没したのは何年ですか？'),
 (1, 1914, [1904, 1910, 1918], 'In which year did the First World War begin?', 'En quelle année la Première Guerre mondiale a-t-elle commencé ?', '¿En qué año comenzó la Primera Guerra Mundial?', 'Em que ano começou a Primeira Guerra Mundial?', 'In che anno iniziò la Prima guerra mondiale?', 'В каком году началась Первая мировая война?', '第一次世界大战在哪一年爆发？', '第一次世界大戦が始まったのは何年ですか？'),
 (2, 1917, [1911, 1914, 1921], 'In which year did the October Revolution take place in Russia?', 'En quelle année la révolution d’Octobre a-t-elle eu lieu en Russie ?', '¿En qué año tuvo lugar la Revolución de Octubre en Rusia?', 'Em que ano ocorreu a Revolução de Outubro na Rússia?', 'In che anno avvenne la Rivoluzione d’ottobre in Russia?', 'В каком году в России произошла Октябрьская революция?', '俄国十月革命发生在哪一年？', 'ロシアで十月革命が起きたのは何年ですか？'),
 (2, 1941, [1939, 1943, 1945], 'In which year did the attack on Pearl Harbor take place?', 'En quelle année l’attaque de Pearl Harbor a-t-elle eu lieu ?', '¿En qué año tuvo lugar el ataque a Pearl Harbor?', 'Em que ano ocorreu o ataque a Pearl Harbor?', 'In che anno avvenne l’attacco di Pearl Harbor?', 'В каком году произошло нападение на Пёрл-Харбор?', '珍珠港事件发生在哪一年？', '真珠湾攻撃が行われたのは何年ですか？'),
 (1, 1945, [1943, 1944, 1946], 'In which year did the Second World War end?', 'En quelle année la Seconde Guerre mondiale s’est-elle terminée ?', '¿En qué año terminó la Segunda Guerra Mundial?', 'Em que ano terminou a Segunda Guerra Mundial?', 'In che anno finì la Seconda guerra mondiale?', 'В каком году закончилась Вторая мировая война?', '第二次世界大战在哪一年结束？', '第二次世界大戦が終わったのは何年ですか？'),
 (2, 1947, [1937, 1942, 1952], 'In which year did India become independent?', 'En quelle année l’Inde est-elle devenue indépendante ?', '¿En qué año se independizó la India?', 'Em que ano a Índia se tornou independente?', 'In che anno l’India divenne indipendente?', 'В каком году Индия стала независимой?', '印度在哪一年独立？', 'インドが独立したのは何年ですか？'),
 (2, 1949, [1939, 1945, 1956], 'In which year was the People’s Republic of China proclaimed?', 'En quelle année la République populaire de Chine a-t-elle été proclamée ?', '¿En qué año se proclamó la República Popular China?', 'Em que ano foi proclamada a República Popular da China?', 'In che anno fu proclamata la Repubblica Popolare Cinese?', 'В каком году была провозглашена Китайская Народная Республика?', '中华人民共和国成立于哪一年？', '中華人民共和国が成立したのは何年ですか？'),
 (3, 1950, [1945, 1955, 1960], 'In which year did the Korean War begin?', 'En quelle année la guerre de Corée a-t-elle commencé ?', '¿En qué año comenzó la guerra de Corea?', 'Em que ano começou a Guerra da Coreia?', 'In che anno iniziò la guerra di Corea?', 'В каком году началась Корейская война?', '朝鲜战争在哪一年爆发？', '朝鮮戦争が始まったのは何年ですか？'),
 (3, 1957, [1947, 1963, 1975], 'In which year did Ghana become independent?', 'En quelle année le Ghana est-il devenu indépendant ?', '¿En qué año se independizó Ghana?', 'Em que ano Gana se tornou independente?', 'In che anno il Ghana divenne indipendente?', 'В каком году Гана стала независимой?', '加纳在哪一年独立？', 'ガーナが独立したのは何年ですか？'),
 (3, 1957, [1949, 1953, 1961], 'In which year was Sputnik, the first artificial satellite, launched?', 'En quelle année Spoutnik, le premier satellite artificiel, a-t-il été lancé ?', '¿En qué año se lanzó el Sputnik, el primer satélite artificial?', 'Em que ano foi lançado o Sputnik, o primeiro satélite artificial?', 'In che anno fu lanciato lo Sputnik, il primo satellite artificiale?', 'В каком году был запущен «Спутник», первый искусственный спутник Земли?', '第一颗人造卫星“斯普特尼克”在哪一年发射？', '世界初の人工衛星スプートニクが打ち上げられたのは何年ですか？'),
 (3, 1959, [1949, 1955, 1965], 'In which year did the Cuban Revolution end with Fidel Castro taking power?', 'En quelle année la révolution cubaine s’est-elle achevée par l’arrivée au pouvoir de Fidel Castro ?', '¿En qué año terminó la Revolución cubana con la llegada al poder de Fidel Castro?', 'Em que ano a Revolução Cubana terminou com a chegada de Fidel Castro ao poder?', 'In che anno la rivoluzione cubana si concluse con la presa del potere di Fidel Castro?', 'В каком году Кубинская революция завершилась приходом к власти Фиделя Кастро?', '古巴革命在哪一年以菲德尔·卡斯特罗掌权告终？', 'キューバ革命がフィデル・カストロの政権掌握によって終結したのは何年ですか？'),
 (1, 1969, [1961, 1965, 1973], 'In which year did humans first walk on the Moon?', 'En quelle année l’être humain a-t-il marché sur la Lune pour la première fois ?', '¿En qué año caminó el ser humano por primera vez sobre la Luna?', 'Em que ano o ser humano pisou na Lua pela primeira vez?', 'In che anno l’uomo camminò per la prima volta sulla Luna?', 'В каком году человек впервые ступил на Луну?', '人类在哪一年首次登上月球？', '人類が初めて月面を歩いたのは何年ですか？'),
 (3, 1979, [1969, 1973, 1989], 'In which year did the Iranian Revolution take place?', 'En quelle année la révolution iranienne a-t-elle eu lieu ?', '¿En qué año tuvo lugar la Revolución iraní?', 'Em que ano ocorreu a Revolução Iraniana?', 'In che anno avvenne la rivoluzione iraniana?', 'В каком году произошла Иранская революция?', '伊朗革命发生在哪一年？', 'イラン革命が起きたのは何年ですか？'),
 (2, 1986, [1979, 1982, 1991], 'In which year did the Chernobyl nuclear disaster occur?', 'En quelle année la catastrophe nucléaire de Tchernobyl a-t-elle eu lieu ?', '¿En qué año ocurrió el accidente nuclear de Chernóbil?', 'Em que ano ocorreu o acidente nuclear de Chernobyl?', 'In che anno avvenne il disastro nucleare di Černobyl’?', 'В каком году произошла авария на Чернобыльской АЭС?', '切尔诺贝利核事故发生在哪一年？', 'チェルノブイリ原子力発電所事故が起きたのは何年ですか？'),
 (1, 1989, [1985, 1991, 1993], 'In which year did the Berlin Wall fall?', 'En quelle année le mur de Berlin est-il tombé ?', '¿En qué año cayó el Muro de Berlín?', 'Em que ano caiu o Muro de Berlim?', 'In che anno cadde il Muro di Berlino?', 'В каком году пала Берлинская стена?', '柏林墙在哪一年倒塌？', 'ベルリンの壁が崩壊したのは何年ですか？'),
 (2, 1991, [1985, 1989, 1993], 'In which year was the Soviet Union dissolved?', 'En quelle année l’Union soviétique a-t-elle été dissoute ?', '¿En qué año se disolvió la Unión Soviética?', 'Em que ano a União Soviética foi dissolvida?', 'In che anno fu sciolta l’Unione Sovietica?', 'В каком году распался Советский Союз?', '苏联在哪一年解体？', 'ソビエト連邦が解体されたのは何年ですか？'),
 (2, 1994, [1984, 1990, 1999], 'In which year was Nelson Mandela elected President of South Africa?', 'En quelle année Nelson Mandela a-t-il été élu président de l’Afrique du Sud ?', '¿En qué año fue elegido Nelson Mandela presidente de Sudáfrica?', 'Em que ano Nelson Mandela foi eleito presidente da África do Sul?', 'In che anno Nelson Mandela fu eletto presidente del Sudafrica?', 'В каком году Нельсон Мандела был избран президентом ЮАР?', '纳尔逊·曼德拉在哪一年当选南非总统？', 'ネルソン・マンデラが南アフリカ大統領に選出されたのは何年ですか？'),
]
for lvl, year, others, en, *tr in HISTORY:
    years = sorted([year] + others)
    assert len(set(years)) == 4 and len(tr) == 7
    out.append(dict(theme='history', question=en, options=[str(y) for y in years], answer=years.index(year), level=lvl, source=H_SRC,
                    i18n={l: {'question': t} for l, t in zip(L, tr)}))

CONT = {
 'AF': ('Africa', 'Afrique', 'África', 'África', 'Africa', 'Африка', '非洲', 'アフリカ'),
 'AS': ('Asia', 'Asie', 'Asia', 'Ásia', 'Asia', 'Азия', '亚洲', 'アジア'),
 'EU': ('Europe', 'Europe', 'Europa', 'Europa', 'Europa', 'Европа', '欧洲', 'ヨーロッパ'),
 'NA': ('North America', 'Amérique du Nord', 'América del Norte', 'América do Norte', 'America del Nord', 'Северная Америка', '北美洲', '北アメリカ'),
 'SA': ('South America', 'Amérique du Sud', 'América del Sur', 'América do Sul', 'America del Sud', 'Южная Америка', '南美洲', '南アメリカ'),
 'OC': ('Oceania', 'Océanie', 'Oceanía', 'Oceania', 'Oceania', 'Океания', '大洋洲', 'オセアニア'),
}
# (niveau, continent, en, fr, es, pt, it, ru, nom zh, nom ja)
CONTINENT_Q = [
 (1, 'EU', 'On which continent are the Alps?', 'Sur quel continent se trouvent les Alpes ?', '¿En qué continente están los Alpes?', 'Em que continente ficam os Alpes?', 'In quale continente si trovano le Alpi?', 'На каком континенте находятся Альпы?', '阿尔卑斯山脉', 'アルプス山脈'),
 (1, 'AS', 'On which continent are the Himalayas?', 'Sur quel continent se trouve l’Himalaya ?', '¿En qué continente está el Himalaya?', 'Em que continente fica o Himalaia?', 'In quale continente si trova l’Himalaya?', 'На каком континенте находятся Гималаи?', '喜马拉雅山脉', 'ヒマラヤ山脈'),
 (1, 'SA', 'On which continent are the Andes?', 'Sur quel continent se trouve la cordillère des Andes ?', '¿En qué continente está la cordillera de los Andes?', 'Em que continente fica a cordilheira dos Andes?', 'In quale continente si trovano le Ande?', 'На каком континенте находятся Анды?', '安第斯山脉', 'アンデス山脈'),
 (1, 'NA', 'On which continent are the Rocky Mountains?', 'Sur quel continent se trouvent les montagnes Rocheuses ?', '¿En qué continente están las Montañas Rocosas?', 'Em que continente ficam as Montanhas Rochosas?', 'In quale continente si trovano le Montagne Rocciose?', 'На каком континенте находятся Скалистые горы?', '落基山脉', 'ロッキー山脈'),
 (2, 'NA', 'On which continent are the Appalachian Mountains?', 'Sur quel continent se trouvent les Appalaches ?', '¿En qué continente están los montes Apalaches?', 'Em que continente ficam os Apalaches?', 'In quale continente si trovano i Monti Appalachi?', 'На каком континенте находятся Аппалачи?', '阿巴拉契亚山脉', 'アパラチア山脈'),
 (2, 'AF', 'On which continent are the Atlas Mountains?', 'Sur quel continent se trouve l’Atlas ?', '¿En qué continente está la cordillera del Atlas?', 'Em que continente fica a cordilheira do Atlas?', 'In quale continente si trova la catena dell’Atlante?', 'На каком континенте находятся Атласские горы?', '阿特拉斯山脉', 'アトラス山脈'),
 (1, 'EU', 'On which continent are the Pyrenees?', 'Sur quel continent se trouvent les Pyrénées ?', '¿En qué continente están los Pirineos?', 'Em que continente ficam os Pireneus?', 'In quale continente si trovano i Pirenei?', 'На каком континенте находятся Пиренеи?', '比利牛斯山脉', 'ピレネー山脈'),
 (1, 'AF', 'On which continent is the Sahara?', 'Sur quel continent se trouve le Sahara ?', '¿En qué continente está el Sahara?', 'Em que continente fica o Saara?', 'In quale continente si trova il Sahara?', 'На каком континенте находится Сахара?', '撒哈拉沙漠', 'サハラ砂漠'),
 (2, 'AS', 'On which continent is the Gobi Desert?', 'Sur quel continent se trouve le désert de Gobi ?', '¿En qué continente está el desierto de Gobi?', 'Em que continente fica o deserto de Gobi?', 'In quale continente si trova il deserto del Gobi?', 'На каком континенте находится пустыня Гоби?', '戈壁沙漠', 'ゴビ砂漠'),
 (2, 'AF', 'On which continent is the Kalahari Desert?', 'Sur quel continent se trouve le désert du Kalahari ?', '¿En qué continente está el desierto del Kalahari?', 'Em que continente fica o deserto do Kalahari?', 'In quale continente si trova il deserto del Kalahari?', 'На каком континенте находится пустыня Калахари?', '卡拉哈里沙漠', 'カラハリ砂漠'),
 (2, 'SA', 'On which continent is Patagonia?', 'Sur quel continent se trouve la Patagonie ?', '¿En qué continente está la Patagonia?', 'Em que continente fica a Patagônia?', 'In quale continente si trova la Patagonia?', 'На каком континенте находится Патагония?', '巴塔哥尼亚', 'パタゴニア'),
 (3, 'EU', 'On which continent are the Carpathian Mountains?', 'Sur quel continent se trouvent les Carpates ?', '¿En qué continente están los montes Cárpatos?', 'Em que continente ficam os Cárpatos?', 'In quale continente si trovano i Carpazi?', 'На каком континенте находятся Карпаты?', '喀尔巴阡山脉', 'カルパティア山脈'),
 (2, 'AS', 'On which continent is the island of Borneo?', 'Sur quel continent se trouve l’île de Bornéo ?', '¿En qué continente está la isla de Borneo?', 'Em que continente fica a ilha de Bornéu?', 'In quale continente si trova l’isola del Borneo?', 'На каком континенте находится остров Калимантан (Борнео)?', '婆罗洲', 'ボルネオ島'),
 (3, 'AF', 'On which continent are the Drakensberg mountains?', 'Sur quel continent se trouve le massif du Drakensberg ?', '¿En qué continente están los montes Drakensberg?', 'Em que continente fica a cordilheira do Drakensberg?', 'In quale continente si trovano i Monti dei Draghi?', 'На каком континенте находятся Драконовы горы?', '德拉肯斯山脉', 'ドラケンスバーグ山脈'),
 (1, 'EU', 'On which continent is Mont Blanc?', 'Sur quel continent se trouve le mont Blanc ?', '¿En qué continente está el Mont Blanc?', 'Em que continente fica o Monte Branco?', 'In quale continente si trova il Monte Bianco?', 'На каком континенте находится Монблан?', '勃朗峰', 'モンブラン'),
 (1, 'AS', 'On which continent is Mount Everest?', 'Sur quel continent se trouve l’Everest ?', '¿En qué continente está el Everest?', 'Em que continente fica o Everest?', 'In quale continente si trova l’Everest?', 'На каком континенте находится Эверест?', '珠穆朗玛峰', 'エベレスト'),
 (2, 'AF', 'On which continent is Lake Victoria?', 'Sur quel continent se trouve le lac Victoria ?', '¿En qué continente está el lago Victoria?', 'Em que continente fica o lago Vitória?', 'In quale continente si trova il lago Vittoria?', 'На каком континенте находится озеро Виктория?', '维多利亚湖', 'ビクトリア湖'),
 (2, 'SA', 'On which continent is Lake Titicaca?', 'Sur quel continent se trouve le lac Titicaca ?', '¿En qué continente está el lago Titicaca?', 'Em que continente fica o lago Titicaca?', 'In quale continente si trova il lago Titicaca?', 'На каком континенте находится озеро Титикака?', '的的喀喀湖', 'チチカカ湖'),
 (3, 'AF', 'On which continent is Lake Tanganyika?', 'Sur quel continent se trouve le lac Tanganyika ?', '¿En qué continente está el lago Tanganica?', 'Em que continente fica o lago Tanganica?', 'In quale continente si trova il lago Tanganica?', 'На каком континенте находится озеро Танганьика?', '坦噶尼喀湖', 'タンガニーカ湖'),
 (2, 'EU', 'On which continent is Lake Geneva?', 'Sur quel continent se trouve le lac Léman ?', '¿En qué continente está el lago Lemán?', 'Em que continente fica o lago Léman?', 'In quale continente si trova il lago di Ginevra?', 'На каком континенте находится Женевское озеро?', '日内瓦湖', 'レマン湖'),
]
ORDER = ['AF', 'AS', 'EU', 'NA', 'SA', 'OC']
for lvl, c, en, fr, es, pt, it, ru, zh, ja in CONTINENT_Q:
    opts = sorted([c] + random.sample([x for x in ORDER if x != c], 3), key=ORDER.index)
    tr = [fr, es, pt, it, ru, f'{zh}位于哪个大洲？', f'{ja}はどの大陸にありますか？']
    out.append(dict(theme='geography', question=en, options=[CONT[o][0] for o in opts], answer=opts.index(c), level=lvl, source='Natural Earth',
                    i18n={l: {'question': t, 'options': [CONT[o][i + 1] for o in opts]} for i, (l, t) in enumerate(zip(L, tr))}))

C = {
 'JP': ('Japan', 'Japon', 'Japón', 'Japão', 'Giappone', 'Япония', '日本', '日本'), 'CN': ('China', 'Chine', 'China', 'China', 'Cina', 'Китай', '中国', '中国'),
 'KR': ('South Korea', 'Corée du Sud', 'Corea del Sur', 'Coreia do Sul', 'Corea del Sud', 'Южная Корея', '韩国', '韓国'), 'PH': ('Philippines', 'Philippines', 'Filipinas', 'Filipinas', 'Filippine', 'Филиппины', '菲律宾', 'フィリピン'),
 'TZ': ('Tanzania', 'Tanzanie', 'Tanzania', 'Tanzânia', 'Tanzania', 'Танзания', '坦桑尼亚', 'タンザニア'), 'KE': ('Kenya', 'Kenya', 'Kenia', 'Quênia', 'Kenya', 'Кения', '肯尼亚', 'ケニア'),
 'UG': ('Uganda', 'Ouganda', 'Uganda', 'Uganda', 'Uganda', 'Уганда', '乌干达', 'ウガンダ'), 'ET': ('Ethiopia', 'Éthiopie', 'Etiopía', 'Etiópia', 'Etiopia', 'Эфиопия', '埃塞俄比亚', 'エチオピア'),
 'IT': ('Italy', 'Italie', 'Italia', 'Itália', 'Italia', 'Италия', '意大利', 'イタリア'), 'GR': ('Greece', 'Grèce', 'Grecia', 'Grécia', 'Grecia', 'Греция', '希腊', 'ギリシャ'),
 'ES': ('Spain', 'Espagne', 'España', 'Espanha', 'Spagna', 'Испания', '西班牙', 'スペイン'), 'MT': ('Malta', 'Malte', 'Malta', 'Malta', 'Malta', 'Мальта', '马耳他', 'マルタ'),
 'AR': ('Argentina', 'Argentine', 'Argentina', 'Argentina', 'Argentina', 'Аргентина', '阿根廷', 'アルゼンチン'), 'CL': ('Chile', 'Chili', 'Chile', 'Chile', 'Cile', 'Чили', '智利', 'チリ'),
 'PE': ('Peru', 'Pérou', 'Perú', 'Peru', 'Perù', 'Перу', '秘鲁', 'ペルー'), 'BO': ('Bolivia', 'Bolivie', 'Bolivia', 'Bolívia', 'Bolivia', 'Боливия', '玻利维亚', 'ボリビア'),
 'US': ('United States', 'États-Unis', 'Estados Unidos', 'Estados Unidos', 'Stati Uniti', 'США', '美国', 'アメリカ合衆国'), 'CA': ('Canada', 'Canada', 'Canadá', 'Canadá', 'Canada', 'Канада', '加拿大', 'カナダ'),
 'RU': ('Russia', 'Russie', 'Rusia', 'Rússia', 'Russia', 'Россия', '俄罗斯', 'ロシア'), 'NO': ('Norway', 'Norvège', 'Noruega', 'Noruega', 'Norvegia', 'Норвегия', '挪威', 'ノルウェー'),
 'AU': ('Australia', 'Australie', 'Australia', 'Austrália', 'Australia', 'Австралия', '澳大利亚', 'オーストラリア'), 'NZ': ('New Zealand', 'Nouvelle-Zélande', 'Nueva Zelanda', 'Nova Zelândia', 'Nuova Zelanda', 'Новая Зеландия', '新西兰', 'ニュージーランド'),
 'PL': ('Poland', 'Pologne', 'Polonia', 'Polônia', 'Polonia', 'Польша', '波兰', 'ポーランド'), 'ZA': ('South Africa', 'Afrique du Sud', 'Sudáfrica', 'África do Sul', 'Sudafrica', 'ЮАР', '南非', '南アフリカ'),
 'MX': ('Mexico', 'Mexique', 'México', 'México', 'Messico', 'Мексика', '墨西哥', 'メキシコ'), 'ID': ('Indonesia', 'Indonésie', 'Indonesia', 'Indonésia', 'Indonesia', 'Индонезия', '印度尼西亚', 'インドネシア'),
 'MY': ('Malaysia', 'Malaisie', 'Malasia', 'Malásia', 'Malaysia', 'Малайзия', '马来西亚', 'マレーシア'), 'TH': ('Thailand', 'Thaïlande', 'Tailandia', 'Tailândia', 'Thailandia', 'Таиланд', '泰国', 'タイ'),
 'IN': ('India', 'Inde', 'India', 'Índia', 'India', 'Индия', '印度', 'インド'), 'PK': ('Pakistan', 'Pakistan', 'Pakistán', 'Paquistão', 'Pakistan', 'Пакистан', '巴基斯坦', 'パキスタン'),
 'IR': ('Iran', 'Iran', 'Irán', 'Irã', 'Iran', 'Иран', '伊朗', 'イラン'), 'MN': ('Mongolia', 'Mongolie', 'Mongolia', 'Mongólia', 'Mongolia', 'Монголия', '蒙古', 'モンゴル'),
 'KZ': ('Kazakhstan', 'Kazakhstan', 'Kazajistán', 'Cazaquistão', 'Kazakistan', 'Казахстан', '哈萨克斯坦', 'カザフスタン'),
}
T = ('In which country is {}?', 'Dans quel pays se trouve {} ?', '¿En qué país está {}?', 'Em que país fica {}?', 'In quale paese si trova {}?', 'В какой стране находится {}?', '{}位于哪个国家？', '{}はどの国にありますか？')
# (niveau, pays, autres pays, nom en, fr, es, pt, it, ru, zh, ja)
COUNTRY_Q = [
 (1, 'JP', ['CN', 'KR', 'PH'], 'Mount Fuji', 'le mont Fuji', 'el monte Fuji', 'o monte Fuji', 'il monte Fuji', 'гора Фудзи', '富士山', '富士山'),
 (2, 'TZ', ['KE', 'UG', 'ET'], 'Mount Kilimanjaro', 'le Kilimandjaro', 'el Kilimanjaro', 'o Kilimanjaro', 'il Kilimangiaro', 'гора Килиманджаро', '乞力马扎罗山', 'キリマンジャロ'),
 (1, 'IT', ['GR', 'ES', 'MT'], 'Sicily', 'la Sicile', 'Sicilia', 'a Sicília', 'la Sicilia', 'Сицилия', '西西里岛', 'シチリア島'),
 (3, 'AR', ['CL', 'PE', 'BO'], 'Aconcagua', 'l’Aconcagua', 'el Aconcagua', 'o Aconcágua', 'l’Aconcagua', 'гора Аконкагуа', '阿空加瓜山', 'アコンカグア'),
 (3, 'US', ['CA', 'RU', 'NO'], 'Denali', 'le Denali', 'el Denali', 'o Denali', 'il Denali', 'гора Денали', '德纳利山', 'デナリ'),
 (3, 'AU', ['NZ', 'PL', 'ZA'], 'Mount Kosciuszko', 'le mont Kosciuszko', 'el monte Kosciuszko', 'o monte Kosciuszko', 'il monte Kosciuszko', 'гора Косцюшко', '科修斯科山', 'コジオスコ山'),
 (2, 'CL', ['PE', 'AR', 'MX'], 'the Atacama Desert', 'le désert d’Atacama', 'el desierto de Atacama', 'o deserto do Atacama', 'il deserto di Atacama', 'пустыня Атакама', '阿塔卡马沙漠', 'アタカマ砂漠'),
 (2, 'ID', ['MY', 'PH', 'TH'], 'the island of Sumatra', 'l’île de Sumatra', 'la isla de Sumatra', 'a ilha de Sumatra', 'l’isola di Sumatra', 'остров Суматра', '苏门答腊岛', 'スマトラ島'),
 (3, 'IN', ['PK', 'IR', 'CN'], 'the Deccan Plateau', 'le plateau du Deccan', 'la meseta del Decán', 'o planalto do Decão', 'l’altopiano del Deccan', 'плоскогорье Декан', '德干高原', 'デカン高原'),
 (1, 'RU', ['MN', 'KZ', 'CA'], 'Lake Baikal', 'le lac Baïkal', 'el lago Baikal', 'o lago Baikal', 'il lago Bajkal', 'озеро Байкал', '贝加尔湖', 'バイカル湖'),
]
for lvl, c, others, *names in COUNTRY_Q:
    opts = [c] + others; random.shuffle(opts)
    out.append(dict(theme='geography', question=T[0].format(names[0]), options=[C[o][0] for o in opts], answer=opts.index(c), level=lvl, source='Natural Earth',
                    i18n={l: {'question': T[i + 1].format(names[i + 1]), 'options': [C[o][i + 1] for o in opts]} for i, l in enumerate(L)}))

assert len({q['question'] for q in out}) == len(out)
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(out), 'questions:', sum(q['theme'] == 'history' for q in out), 'history,', sum(q['theme'] == 'geography' for q in out), 'geography')
