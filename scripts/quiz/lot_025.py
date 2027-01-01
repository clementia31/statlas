"""Lot 25 (1er janv. 2027, suite de la famille 3 demandée par Clem : écrivains et musiciens, sans centrage sur l'Europe), treize langues, non relues.
Usage : python3 scripts/quiz/lot_025.py data/seeds/quiz/lot-025.json
Thème `culture`, un pays pour réponse (noms de pays : lot_018_countries.json), deux parties :
- 48 prix Nobel de littérature, « quel est son pays ? ». Pays = celui qu'écrit l'Académie suédoise sur sa liste des lauréats
  (svenskaakademien.se/en/the-nobel-prize-in-literature/the-laureates, lue le 1er janv. 2027 ; elle s'arrête à 2023).
- 16 artistes et groupes parmi les plus vendus au monde, « de quel pays vient-il ? ». Pays = colonne « Country » de la liste
  « List of best-selling music artists » de Wikipédia (copie wikiwand, lue le 1er janv. 2027).
Règles : une mauvaise réponse ne doit pas pouvoir se défendre. Écartés d'office : tout lauréat que l'Académie note « born in … » ou avec deux pays
(Gurnah, Ishiguro, Naipaul, Gao, Müller, Canetti, Miłosz, Brodsky, Singer, Sachs, Hesse), les États disparus (URSS, Yougoslavie, Tchécoslovaquie),
Bounine (apatride), Sienkiewicz (la Pologne n'était pas un État en 1905), Churchill (une question du lot 14 donne déjà son pays), Agnon.
Jamais en mauvaise réponse : le pays de naissance ou de résidence quand il diffère (Algérie pour Camus, Turquie pour Séféris, France pour Beckett,
Royaume-Uni pour Heaney, Yeats, White et Gordimer, Australie pour Coetzee, Bangladesh pour Tagore, Espagne pour Vargas Llosa et Saramago, Mexique pour
García Márquez, Danemark pour Laxness, Hamsun et Undset, Allemagne pour Kertész et Jelinek, Pologne pour Grass, Ukraine et Russie pour Alexievitch,
Trinité pour Walcott). Musique : artistes à deux pays écartés (Bee Gees, Olivia Newton-John, Fleetwood Mac, Foreigner, Nicki Minaj) ; jamais les
États-Unis pour un Canadien, ni le Royaume-Uni pour AC/DC, Enya ou Bryan Adams, ni la Belgique pour Johnny Hallyday, ni le Liban ou l'Espagne pour Shakira."""
import json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id', 'el', 'pl']; L = A[1:]
Z = lambda s: dict(zip(A, s.split('|')))
C = json.load(open(os.path.join(HERE, 'lot_018_countries.json')))
NOBEL = Z('{}, Nobel Prize in Literature {}: which country is this writer from?|{}, prix Nobel de littérature {} : quel est son pays ?|{}, Premio Nobel de Literatura {}: ¿cuál es su país?|{}, Prêmio Nobel de Literatura {}: qual é o seu país?|{}, Premio Nobel per la letteratura {}: qual è il suo paese?|{}, Нобелевская премия по литературе {}: из какой страны этот автор?|{}（{}年诺贝尔文学奖）：这位作家来自哪个国家？|{}（{}年ノーベル文学賞）：この作家はどこの国の人？|{}, {} Nobel Edebiyat Ödülü: Bu yazar hangi ülkeden?|{}, Literaturnobelpreis {}: aus welchem Land?|{}, Nobel Sastra {}: penulis ini berasal dari negara mana?|{}, Νόμπελ Λογοτεχνίας {}: από ποια χώρα κατάγεται;|{}, Literacka Nagroda Nobla {}: z jakiego kraju pochodzi?')
MUSIC = Z('{}: which country does this artist or band come from?|{} : de quel pays vient cet artiste ou ce groupe ?|{}: ¿de qué país es este artista o grupo?|{}: de que país é este artista ou banda?|{}: di quale paese è questo artista o gruppo?|{}: из какой страны этот исполнитель или группа?|{}：这位歌手或乐队来自哪个国家？|{}：このアーティストまたはバンドはどこの国の出身？|{}: Bu sanatçı veya grup hangi ülkeden?|{}: Aus welchem Land kommt dieser Künstler oder diese Band?|{}: artis atau grup ini berasal dari negara mana?|{}: από ποια χώρα είναι αυτός ο καλλιτέχνης ή το συγκρότημα;|{}: z jakiego kraju pochodzi ten artysta lub zespół?')
# niveau | pays | trois autres | année du prix | nom (alphabet latin) | ru | zh | ja | el | autres graphies « fr=…;es=… »
WRITERS = '''1|CO|AR CL PE|1982|Gabriel García Márquez|Габриэль Гарсиа Маркес|加夫列尔·加西亚·马尔克斯|ガブリエル・ガルシア＝マルケス|Γκαμπριέλ Γκαρσία Μάρκες|
2|CL|AR PE CO|1971|Pablo Neruda|Пабло Неруда|巴勃罗·聂鲁达|パブロ・ネルーダ|Πάμπλο Νερούδα|
3|CL|AR UY MX|1945|Gabriela Mistral|Габриэла Мистраль|加夫列拉·米斯特拉尔|ガブリエラ・ミストラル|Γκαμπριέλα Μιστράλ|
2|MX|AR CO CU|1990|Octavio Paz|Октавио Пас|奥克塔维奥·帕斯|オクタビオ・パス|Οκτάβιο Πας|
2|PE|CO CL AR|2010|Mario Vargas Llosa|Марио Варгас Льоса|马里奥·巴尔加斯·略萨|マリオ・バルガス＝リョサ|Μάριο Βάργκας Λιόσα|
3|GT|MX CO CU|1967|Miguel Ángel Asturias|Мигель Анхель Астуриас|米格尔·安赫尔·阿斯图里亚斯|ミゲル・アンヘル・アストゥリアス|Μιγκέλ Άνχελ Αστούριας|
2|EG|LB MA IQ|1988|Naguib Mahfouz|Нагиб Махфуз|纳吉布·马哈福兹|ナギーブ・マフフーズ|Ναγκίμπ Μαχφούζ|es=Naguib Mahfuz;it=Nagib Mahfuz;de=Nagib Mahfuz;tr=Necib Mahfuz;pl=Nadżib Mahfuz
2|NG|GH KE SN|1986|Wole Soyinka|Воле Шойинка|沃莱·索因卡|ウォーレ・ショインカ|Γουόλε Σογίνκα|
3|ZA|NZ IE CA|1991|Nadine Gordimer|Надин Гордимер|纳丁·戈迪默|ナディン・ゴーディマー|Ναντίν Γκόρντιμερ|
3|ZA|NL NZ IE|2003|J. M. Coetzee|Джон Максвелл Кутзее|J·M·库切|J・M・クッツェー|Τζ. Μ. Κούτσι|
2|IN|LK NP ID|1913|Rabindranath Tagore|Рабиндранат Тагор|罗宾德拉纳特·泰戈尔|ラビンドラナート・タゴール|Ραμπιντρανάθ Ταγκόρ|
2|JP|CN KR VN|1968|Yasunari Kawabata|Ясунари Кавабата|川端康成|川端康成|Γιασουνάρι Καβαμπάτα|
3|JP|CN KR TH|1994|Kenzaburō Ōe|Кэндзабуро Оэ|大江健三郎|大江健三郎|Κενζαμπούρο Όε|
2|CN|JP KR VN|2012|Mo Yan|Мо Янь|莫言|莫言|Μο Γιεν|
2|TR|GR IR EG|2006|Orhan Pamuk|Орхан Памук|奥尔罕·帕慕克|オルハン・パムク|Ορχάν Παμούκ|
3|LC|JM BB CU|1992|Derek Walcott|Дерек Уолкотт|德里克·沃尔科特|デレック・ウォルコット|Ντέρεκ Γουόλκοτ|
3|AU|CA NZ IE|1973|Patrick White|Патрик Уайт|帕特里克·怀特|パトリック・ホワイト|Πάτρικ Γουάιτ|
3|CA|AU IE NZ|2013|Alice Munro|Элис Манро|艾丽丝·门罗|アリス・マンロー|Άλις Μονρό|
1|US|CA IE AU|1954|Ernest Hemingway|Эрнест Хемингуэй|欧内斯特·海明威|アーネスト・ヘミングウェイ|Έρνεστ Χέμινγουεϊ|
2|US|CA IE AU|1962|John Steinbeck|Джон Стейнбек|约翰·斯坦贝克|ジョン・スタインベック|Τζον Στάινμπεκ|
2|US|CA JM NG|1993|Toni Morrison|Тони Моррисон|托妮·莫里森|トニ・モリスン|Τόνι Μόρισον|
1|US|CA IE AU|2016|Bob Dylan|Боб Дилан|鲍勃·迪伦|ボブ・ディラン|Μπομπ Ντίλαν|
3|US|CA IE AU|1949|William Faulkner|Уильям Фолкнер|威廉·福克纳|ウィリアム・フォークナー|Γουίλιαμ Φώκνερ|
2|PT|BR IT GR|1998|José Saramago|Жозе Сарамаго|若泽·萨拉马戈|ジョゼ・サラマーゴ|Ζοζέ Σαραμάγκου|
3|GR|IT BG RO|1979|Odysseas Elytis|Одисеас Элитис|奥德修斯·埃里蒂斯|オデッセアス・エリティス|Οδυσσέας Ελύτης|
3|GR|IT BG HU|1963|Giorgos Seferis|Йоргос Сеферис|乔治·塞菲里斯|イオルゴス・セフェリス|Γιώργος Σεφέρης|fr=Georges Séféris
2|PL|CZ HU RO|2018|Olga Tokarczuk|Ольга Токарчук|奥尔加·托卡尔丘克|オルガ・トカルチュク|Όλγκα Τοκάρτσουκ|
3|PL|CZ HU BG|1996|Wisława Szymborska|Вислава Шимборская|维斯瓦娃·辛波丝卡|ヴィスワヴァ・シンボルスカ|Βισουάβα Σιμπόρσκα|
3|IE|NZ CA AU|1995|Seamus Heaney|Шеймас Хини|谢默斯·希尼|シェイマス・ヒーニー|Σέιμους Χίνι|
2|IE|CA AU NZ|1923|W. B. Yeats|Уильям Батлер Йейтс|威廉·巴特勒·叶芝|W・B・イェイツ|Ουίλιαμ Μπάτλερ Γέιτς|
3|IE|BE CH CA|1969|Samuel Beckett|Сэмюэл Беккет|萨缪尔·贝克特|サミュエル・ベケット|Σάμιουελ Μπέκετ|
3|IS|NO FI SE|1955|Halldór Laxness|Халлдор Лакснесс|哈尔多尔·拉克斯内斯|ハルドル・ラクスネス|Χάλντορ Λάξνες|
3|NO|SE FI IS|1920|Knut Hamsun|Кнут Гамсун|克努特·汉姆生|クヌート・ハムスン|Κνουτ Χάμσουν|
3|NO|SE FI IS|2023|Jon Fosse|Юн Фоссе|约恩·福瑟|ヨン・フォッセ|Γιον Φόσε|
3|SE|NO DK FI|1909|Selma Lagerlöf|Сельма Лагерлёф|塞尔玛·拉格洛夫|セルマ・ラーゲルレーヴ|Σέλμα Λάγκερλεφ|
3|HU|PL CZ RO|2002|Imre Kertész|Имре Кертес|凯尔泰斯·伊姆雷|ケルテース・イムレ|Ίμρε Κέρτες|
3|BY|PL BG CZ|2015|Svetlana Alexievich|Светлана Алексиевич|斯维特兰娜·阿列克谢耶维奇|スヴェトラーナ・アレクシエーヴィッチ|Σβετλάνα Αλεξίεβιτς|fr=Svetlana Alexievitch;es=Svetlana Alexiévich;pt=Svetlana Aleksiévitch;it=Svetlana Aleksievič;de=Swetlana Alexijewitsch;tr=Svetlana Aleksiyeviç;pl=Swiatłana Aleksijewicz
3|AT|CH NL DK|2004|Elfriede Jelinek|Эльфрида Елинек|埃尔弗里德·耶利内克|エルフリーデ・イェリネク|Ελφρίντε Γέλινεκ|
2|DE|AT CH NL|1999|Günter Grass|Гюнтер Грасс|君特·格拉斯|ギュンター・グラス|Γκύντερ Γκρας|
2|DE|AT NL DK|1929|Thomas Mann|Томас Манн|托马斯·曼|トーマス・マン|Τόμας Μαν|
2|IT|ES PT GR|1934|Luigi Pirandello|Луиджи Пиранделло|路易吉·皮兰德娄|ルイジ・ピランデッロ|Λουίτζι Πιραντέλο|
3|IT|ES PT GR|1997|Dario Fo|Дарио Фо|达里奥·福|ダリオ・フォ|Ντάριο Φο|
3|ES|PT IT MX|1989|Camilo José Cela|Камило Хосе Села|卡米洛·何塞·塞拉|カミーロ・ホセ・セラ|Καμίλο Χοσέ Θέλα|
1|FR|BE CH IT|1964|Jean-Paul Sartre|Жан-Поль Сартр|让-保罗·萨特|ジャン＝ポール・サルトル|Ζαν-Πολ Σαρτρ|
1|FR|BE CH IT|1957|Albert Camus|Альбер Камю|阿尔贝·加缪|アルベール・カミュ|Αλμπέρ Καμύ|
2|FR|BE CH CA|2022|Annie Ernaux|Анни Эрно|安妮·埃尔诺|アニー・エルノー|Ανί Ερνό|
3|BE|NL CH AT|1911|Maurice Maeterlinck|Морис Метерлинк|莫里斯·梅特林克|モーリス・メーテルリンク|Μωρίς Μέτερλινκ|
3|FI|SE NO DK|1939|Frans Eemil Sillanpää|Франс Эмиль Силланпяя|弗兰斯·埃米尔·西兰帕|フランス・エーミル・シッランパー|Φρανς Έμιλ Σίλανπεε|'''
# niveau | pays | trois autres | nom (alphabet latin) | ru | zh | ja | el
ARTISTS = '''2|BB|JM TT DO|Rihanna|Рианна|蕾哈娜|リアーナ|Ριάνα
2|AU|CA DE NZ|AC/DC|AC/DC|AC/DC|AC/DC|AC/DC
1|CA|BE CH AU|Céline Dion|Селин Дион|席琳·迪翁|セリーヌ・ディオン|Σελίν Ντιόν
2|CA|GB JM AU|Drake|Дрейк|德雷克|ドレイク|Ντρέικ
1|CA|AU IE NZ|Justin Bieber|Джастин Бибер|贾斯汀·比伯|ジャスティン・ビーバー|Τζάστιν Μπίμπερ
2|CA|GB AU FR|The Weeknd|The Weeknd|威肯|ザ・ウィークエンド|The Weeknd
2|CA|AU IE NZ|Bryan Adams|Брайан Адамс|布莱恩·亚当斯|ブライアン・アダムス|Μπράιαν Άνταμς
1|ES|MX AR IT|Julio Iglesias|Хулио Иглесиас|胡里奥·伊格莱西亚斯|フリオ・イグレシアス|Χούλιο Ιγκλέσιας
1|SE|DK NL FI|ABBA|ABBA|ABBA|ABBA|ABBA
2|BR|MX AR ES|Roberto Carlos|Роберто Карлос|罗伯托·卡洛斯|ロベルト・カルロス|Ρομπέρτο Κάρλος
3|JP|KR CN TH|B’z|B’z|B’z|B’z|B’z
1|CO|MX AR VE|Shakira|Шакира|夏奇拉|シャキーラ|Σακίρα
2|JP|KR CN TH|Ayumi Hamasaki|Аюми Хамасаки|滨崎步|浜崎あゆみ|Αγιούμι Χαμασάκι
2|FR|CA CH IT|Johnny Hallyday|Джонни Холлидей|约翰尼·哈里戴|ジョニー・アリディ|Τζόνι Χάλιντεϊ
2|IE|IS NO NZ|Enya|Эния|恩雅|エンヤ|Ένια
1|JM|CU TT NG|Bob Marley|Боб Марли|鲍勃·马利|ボブ・マーリー|Μπομπ Μάρλεϊ'''
def names(latin, ru, zh, ja, el, more=''):
    n = {l: latin for l in A}; n.update(ru=ru, zh=zh, ja=ja, el=el)
    for kv in filter(None, more.split(';')): k, v = kv.split('='); assert k in A; n[k] = v
    return n
def rows():
    out = []
    for r in WRITERS.split('\n'):
        lv, c, bad, y, latin, ru, zh, ja, el, more = r.split('|'); n = names(latin, ru, zh, ja, el, more)
        q = {l: (NOBEL[l].format(y, n[l]) if l == 'tr' else NOBEL[l].format(n[l], y)) for l in A}
        if True: q['tr'] = '{}, {} Nobel Edebiyat Ödülü: Bu yazar hangi ülkeden?'.format(n['tr'], y)
        out.append((int(lv), c, bad.split(), q, 'Swedish Academy, Nobel laureates in Literature'))
    for r in ARTISTS.split('\n'):
        lv, c, bad, latin, ru, zh, ja, el = r.split('|'); n = names(latin, ru, zh, ja, el)
        out.append((int(lv), c, bad.split(), {l: MUSIC[l].format(n[l]) for l in A}, 'Wikipedia, List of best-selling music artists'))
    return out
def build(seed):
    random.seed(seed); out = []
    for lv, c, bad, q, src in rows():
        opts = [c] + bad; assert len(set(opts)) == 4 and all(o in C for o in opts), (q['en'], opts)
        for l in A: assert C[c][l].lower() not in q[l].lower(), (l, q[l])
        random.shuffle(opts)
        out.append(dict(theme='culture', question=q['en'], options=[C[o]['en'] for o in opts], answer=opts.index(c), level=lv, source=src,
                        i18n={l: {'question': q[l], 'options': [C[o][l] for o in opts]} for l in L}))
    return out
place = lambda o: [sum(x['answer'] == n for x in o) for n in range(4)]
seed = min(range(1, 300), key=lambda s: max(place(build(s))) - min(place(build(s))))
out = build(seed)
old = []
for n in range(1, 25):
    old += json.load(open(os.path.join(HERE, '..', '..', 'data', 'seeds', 'quiz', f'lot-{n:03d}.json')))
assert len({x['question'] for x in out}) == len(out) and not ({x['question'].lower() for x in out} & {x['question'].lower() for x in old})
for x in out:
    for l in L: assert len(set(x['i18n'][l]['options'])) == 4 and all(x['i18n'][l]['options']) and '{' not in x['i18n'][l]['question']
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'questions ; graine', seed, '; niveaux', [sum(x['level'] == n for x in out) for n in (1, 2, 3)], '; place de la bonne réponse', place(out),
      '; énoncé le plus long', max((len(x['i18n'][l]['question']), l) for x in out for l in L))
