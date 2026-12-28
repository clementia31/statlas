"""Dix-septième lot (27 déc. 2026, idée de Clem) : les monnaies d'aujourd'hui et celles d'avant l'euro, en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py), thème « economy ».
Quatre modèles : monnaie d'un pays ; pays d'une monnaie ; monnaie d'avant l'euro ; pays d'une monnaie d'avant l'euro.
Sources : mledoze/countries (monnaies actuelles, relevé dans lot_017_currencies.json ; Bulgarie corrigée : euro depuis le 1er janvier 2026) et Banque centrale européenne
(monnaies remplacées par l'euro : www.ecb.europa.eu/euro/intro). Noms de pays : navigateur (CLDR), par lot_012_facts.json.
Une monnaie est donnée sans adjectif (« Franc », pas « Franc suisse »), sinon la réponse se lit dans le nom. Les noms qui contiennent le pays (afghani, boliviano, rupiah) sont écartés,
et en chinois 日元, 韩元, 泰铢, 越南盾, 缅元 sont écrits autrement. Une mauvaise réponse n'est jamais une monnaie du même groupe (couronnes, livres et lires, francs…), ni un pays qui l'utilise.
Bulgarie et Croatie ne sont demandées que pour « avant l'euro ». Sortie : data/seeds/quiz/lot-017.json."""
import json, os, random, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py
random.seed(20261227); H = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(H + '/lot_012_facts.json'))['country']; F = json.load(open(H + '/lot_012_facts.json'))['facts']; CUR = json.load(open(H + '/lot_017_currencies.json'))
L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']; A = ['en'] + L; Z = lambda *t: dict(zip(A, t))
THE = {'NL', 'PH', 'US', 'GB', 'AE', 'DO'}; name = lambda c, l: ('the ' if l == 'en' and c in THE else '') + C[c][l]
# clé : (groupe, codes, zone, noms en onze langues ; un seul nom = le même partout sauf ru, zh, ja)
def U(g, codes, z, s):
    p = s.split('|'); p = p if len(p) == 11 else [p[0]] * 5 + p[1:4] + [p[4] if len(p) > 4 else p[0]] + [p[0]] * 2; assert len(p) == 11, s
    return g, set(codes.split()), z, dict(zip(A, p))
W = {
 'yen': U('yen', 'JPY', 'as', 'Yen|Yen|Yen|Iene|Yen|Иена|円（yen）|円|Yen|Yen|Yen'), 'yuan': U('yuan', 'CNY', 'as', 'Yuan|Юань|元（yuan）|元'), 'won': U('won', 'KRW KPW', 'as', 'Won|Вона|圆（won）|ウォン'),
 'rupee': U('rupee', 'INR PKR LKR NPR MUR SCR IDR MVR', 'as', 'Rupee|Roupie|Rupia|Rúpia|Rupia|Рупия|卢比|ルピー|Rupi|Rupie|Rupee'), 'baht': U('baht', 'THB', 'as', 'Baht|Бат|铢|バーツ'), 'dong': U('dong', 'VND', 'as', 'Dong|Донг|盾（dong）|ドン'),
 'ringgit': U('ringgit', 'MYR', 'as', 'Ringgit|Ринггит|林吉特|リンギット'), 'taka': U('taka', 'BDT', 'as', 'Taka|Така|塔卡|タカ'), 'tenge': U('tenge', 'KZT', 'as', 'Tenge|Тенге|坚戈|テンゲ'), 'tugrik': U('tugrik', 'MNT', 'as', 'Tugrik|Тугрик|图格里克|トゥグルグ'),
 'lari': U('lari', 'GEL', 'as', 'Lari|Лари|拉里|ラリ'), 'dram': U('dram', 'AMD', 'as', 'Dram|Драм|德拉姆|ドラム'), 'kip': U('kip', 'LAK', 'as', 'Kip|Кип|基普|キープ'), 'riel': U('riel', 'KHR', 'as', 'Riel|Риель|瑞尔|リエル'), 'kyat': U('kyat', 'MMK', 'as', 'Kyat|Кьят|基亚特|チャット'),
 'riyal': U('riyal', 'SAR QAR YER OMR IRR BRL', 'mo', 'Riyal|Riyal|Riyal|Rial|Riyal|Риял|里亚尔|リヤル|Riyal|Rial|Riyal'), 'dirham': U('dirham', 'MAD AED', 'mo', 'Dirham|Dirham|Dírham|Dirham|Dirham|Дирхам|迪拉姆|ディルハム|Dirhem|Dirham|Dirham'),
 'dinar': U('dinar', 'DZD TND LYD IQD JOD KWD BHD RSD MKD', 'mo', 'Dinar|Dinar|Dinar|Dinar|Dinaro|Динар|第纳尔|ディナール|Dinar|Dinar|Dinar'), 'lira': U('livre', 'TRY GBP EGP LBP SYP SSP SDG FKP GIP SHP', 'eu', 'Lira|Lire|Lira|Lira|Lira|Лира|里拉|リラ|Lira|Lira|Lira'),
 'peso': U('peso', 'MXN ARS CLP COP CUP CUC UYU DOP PHP', 'am', 'Peso|Песо|比索|ペソ'), 'real': U('riyal', 'BRL SAR QAR YER OMR IRR', 'am', 'Real|Реал|雷亚尔|レアル'), 'sol': U('sol', 'PEN', 'am', 'Sol|Соль|索尔|ソル'), 'guarani': U('guarani', 'PYG', 'am', 'Guarani|Guarani|Guaraní|Guarani|Guaraní|Гуарани|瓜拉尼|グアラニー|Guarani|Guaraní|Guarani'),
 'quetzal': U('quetzal', 'GTQ', 'am', 'Quetzal|Кетсаль|格查尔|ケツァル'), 'lempira': U('lempira', 'HNL', 'am', 'Lempira|Лемпира|伦皮拉|レンピラ'), 'colon': U('colon', 'CRC', 'am', 'Colón|Колон|科朗|コロン|Kolon'), 'bolivar': U('bolivar', 'VES BOB', 'am', 'Bolívar|Боливар|玻利瓦尔|ボリバル|Bolivar'), 'gourde': U('gourde', 'HTG', 'am', 'Gourde|Гурд|古德|グールド'),
 'dollar': U('dollar', 'USD CAD AUD NZD SGD BND BSD BBD BZD FJD GYD HKD JMD LRD NAD SBD SRD TTD TWD XCD KYD BMD TVD', 'am', 'Dollar|Dollar|Dólar|Dólar|Dollaro|Доллар|元（dollar）|ドル|Dolar|Dollar|Dolar'),
 'rand': U('rand', 'ZAR', 'af', 'Rand|Рэнд|兰特|ランド'), 'naira': U('naira', 'NGN', 'af', 'Naira|Найра|奈拉|ナイラ'), 'shilling': U('shilling', 'KES TZS UGX SOS', 'af', 'Shilling|Shilling|Chelín|Xelim|Scellino|Шиллинг|先令|シリング|Şilin|Schilling|Shilling'), 'birr': U('birr', 'ETB', 'af', 'Birr|Быр|比尔|ブル'),
 'cedi': U('cedi', 'GHS', 'af', 'Cedi|Седи|塞地|セディ'), 'pula': U('pula', 'BWP', 'af', 'Pula|Пула|普拉|プラ'), 'kwacha': U('kwacha', 'ZMW MWK', 'af', 'Kwacha|Квача|克瓦查|クワチャ|Kvaça'), 'metical': U('metical', 'MZN', 'af', 'Metical|Метикал|梅蒂卡尔|メティカル|Metikal'), 'ariary': U('ariary', 'MGA', 'af', 'Ariary|Ариари|阿里亚里|アリアリ'), 'kwanza': U('kwanza', 'AOA', 'af', 'Kwanza|Кванза|宽扎|クワンザ'),
 'euro': U('euro', 'EUR', 'eu', 'Euro|Евро|欧元|ユーロ'), 'pound': U('livre', 'GBP EGP LBP SYP SSP SDG FKP GIP SHP TRY', 'eu', 'Pound|Livre|Libra|Libra|Sterlina|Фунт|镑|ポンド|Sterlin|Pfund|Pound'), 'chf': U('franc', 'CHF XOF XAF CDF RWF BIF DJF GNF KMF XPF', 'eu', 'Franc|Franc|Franco|Franco|Franco|Франк|法郎|フラン|Frank|Franken|Franc'),
 'ruble': U('ruble', 'RUB BYN', 'eu', 'Ruble|Rouble|Rublo|Rublo|Rublo|Рубль|卢布|ルーブル|Ruble|Rubel|Rubel'), 'sek': U('crown', 'SEK NOK DKK CZK ISK FOK', 'eu', 'Krona|Couronne|Corona|Coroa|Corona|Крона|克朗|クローナ|Kron|Krone|Krona'), 'nok': U('crown', 'SEK NOK DKK CZK ISK FOK', 'eu', 'Krone|Couronne|Corona|Coroa|Corona|Крона|克朗|クローネ|Kron|Krone|Krone'),
 'czk': U('crown', 'SEK NOK DKK CZK ISK FOK', 'eu', 'Koruna|Couronne|Corona|Coroa|Corona|Крона|克朗|コルナ|Koruna|Krone|Koruna'), 'zloty': U('zloty', 'PLN', 'eu', 'Zloty|Злотый|兹罗提|ズウォティ|Zloti'), 'forint': U('forint', 'HUF', 'eu', 'Forint|Форинт|福林|フォリント'), 'leu': U('leu', 'RON MDL', 'eu', 'Leu|Лей|列伊|レウ'),
 'hryvnia': U('hryvnia', 'UAH', 'eu', 'Hryvnia|Hryvnia|Grivna|Hryvnia|Hryvnia|Гривна|格里夫纳|フリヴニャ|Grivna|Hrywnja|Hryvnia'), 'lek': U('lek', 'ALL', 'eu', 'Lek|Лек|列克|レク'),
 # Avant l'euro (codes de la BCE)
 'xfranc': U('franc', 'FRF BEF LUF', 'x', 'Franc|Franc|Franco|Franco|Franco|Франк|法郎|フラン|Frank|Franc|Franc'), 'mark': U('mark', 'DEM FIM', 'x', 'Mark|Mark|Marco|Marco|Marco|Марка|马克|マルク|Mark|Mark|Mark'), 'markka': U('mark', 'FIM DEM', 'x', 'Markka|Mark|Marco|Marco|Marco|Марка|马克|マルッカ|Mark|Mark|Markka'),
 'xlira': U('livre', 'ITL MTL IEP CYP', 'x', 'Lira|Lire|Lira|Lira|Lira|Лира|里拉|リラ|Liret|Lira|Lira'), 'xpound': U('livre', 'IEP CYP ITL MTL', 'x', 'Pound|Livre|Libra|Libra|Sterlina|Фунт|镑|ポンド|Pound|Pfund|Pound'), 'peseta': U('peseta', 'ESP', 'x', 'Peseta|Песета|比塞塔|ペセタ'), 'guilder': U('guilder', 'NLG', 'x', 'Guilder|Florin|Florín|Florim|Fiorino|Гульден|盾（guilder）|ギルダー|Florin|Gulden|Gulden'),
 'escudo': U('escudo', 'PTE', 'x', 'Escudo|Эскудо|埃斯库多|エスクード|Eskudo'), 'schilling': U('schilling', 'ATS', 'x', 'Schilling|Schilling|Chelín|Xelim|Scellino|Шиллинг|先令|シリング|Şilin|Schilling|Schilling'), 'drachma': U('drachma', 'GRD', 'x', 'Drachma|Drachme|Dracma|Dracma|Dracma|Драхма|德拉克马|ドラクマ|Drahmi|Drachme|Drachma'),
 'tolar': U('tolar', 'SIT', 'x', 'Tolar|Tolar|Tólar|Tolar|Tolar|Толар|托拉尔|トラール|Tolar|Tolar|Tolar'), 'skk': U('crown', 'SKK EEK', 'x', 'Koruna|Couronne|Corona|Coroa|Corona|Крона|克朗|コルナ|Koruna|Krone|Koruna'), 'kroon': U('crown', 'EEK SKK', 'x', 'Kroon|Couronne|Corona|Coroa|Corona|Крона|克朗|クローン|Kron|Krone|Kroon'),
 'lats': U('lats', 'LVL', 'x', 'Lats|Лат|拉特|ラッツ'), 'litas': U('litas', 'LTL', 'x', 'Litas|Лит|立特|リタス'), 'kuna': U('kuna', 'HRK', 'x', 'Kuna|Куна|库纳|クーナ'), 'lev': U('lev', 'BGN', 'x', 'Lev|Лев|列弗|レフ|Leva'),
}
W['lev'][3]['de'] = 'Lew'
OLD = dict(FR='FRF:xfranc', BE='BEF:xfranc', LU='LUF:xfranc', DE='DEM:mark', FI='FIM:markka', IT='ITL:xlira', MT='MTL:xlira', IE='IEP:xpound', CY='CYP:xpound', ES='ESP:peseta', NL='NLG:guilder', PT='PTE:escudo', AT='ATS:schilling', GR='GRD:drachma', SI='SIT:tolar', SK='SKK:skk', EE='EEK:kroon', LV='LVL:lats', LT='LTL:litas', HR='HRK:kuna', BG='BGN:lev')
OLD = {c: v.split(':') for c, v in OLD.items()}
TA = Z('What is the currency of {}?', '{} : quelle est la monnaie de ce pays ?', '{}: ¿cuál es la moneda de este país?', '{}: qual é a moeda desse país?', '{}: qual è la moneta di questo paese?', '{}: какая валюта в этой стране?', '{}使用哪种货币？', '{}の通貨はどれ？', '{}: bu ülkenin para birimi hangisidir?', '{}: Welche Währung hat dieses Land?', 'Apa mata uang {}?')
TB = Z('Which of these countries uses the {}?', '{} : lequel de ces pays utilise cette monnaie ?', '{}: ¿cuál de estos países usa esta moneda?', '{}: qual destes países usa essa moeda?', '{}: quale di questi paesi usa questa moneta?', '{}: в какой из этих стран такая валюта?', '以下哪个国家使用“{}”？', '「{}」を使っている国はどれ？', '{}: bu para birimi hangi ülkede kullanılır?', '{}: Welches dieser Länder hat diese Währung?', 'Negara mana yang memakai mata uang {}?')
TC = Z('What was the currency of {} before the euro?', '{} : quelle était la monnaie de ce pays avant l’euro ?', '{}: ¿cuál era la moneda de este país antes del euro?', '{}: qual era a moeda desse país antes do euro?', '{}: qual era la moneta di questo paese prima dell’euro?', '{}: какая валюта была в этой стране до евро?', '{}在使用欧元之前用哪种货币？', 'ユーロの前、{}の通貨は何だった？', '{}: Euro’dan önce bu ülkenin para birimi hangisiydi?', '{}: Welche Währung hatte dieses Land vor dem Euro?', 'Apa mata uang {} sebelum euro?')
TD = Z('Which of these countries used the {} before the euro?', '{} : lequel de ces pays utilisait cette monnaie avant l’euro ?', '{}: ¿cuál de estos países usaba esta moneda antes del euro?', '{}: qual destes países usava essa moeda antes do euro?', '{}: quale di questi paesi usava questa moneta prima dell’euro?', '{}: в какой из этих стран такая валюта была до евро?', '使用欧元之前，以下哪个国家用“{}”？', 'ユーロの前に「{}」を使っていた国はどれ？', '{}: Euro’dan önce bu para birimi hangi ülkede kullanılıyordu?', '{}: Welches dieser Länder hatte diese Währung vor dem Euro?', 'Negara mana yang memakai {} sebelum euro?')
out, places = [], [0] * 4
def add(lv, T, sub, good, bad, src):
    q = {l: T[l].format(sub[l]) for l in A}; pos = [1, 3, 0, 2][len(out) % 4]; o = bad[:pos] + [good] + bad[pos:]; places[pos] += 1
    assert len(bad) == 3 and all(len({x[l].lower() for x in o}) == 4 for l in A), (q['en'], o)
    out.append(dict(theme='economy', question=q['en'], options=[x['en'] for x in o], answer=pos, level=lv, source=src, i18n={l: dict(question=q[l], options=[x[l] for x in o]) for l in L}))
S1, S2 = 'mledoze/countries', 'European Central Bank'
low = lambda n: {**n, 'en': n['en'].lower() if n['en'] not in ('Colón', 'Bolívar') else n['en'].lower()}
cn = lambda c: {l: C[c][l] for l in A}; full = lambda c: {l: name(c, l) for l in A}
unit_of = lambda c: next(k for k, (g, codes, z, n) in W.items() if z != 'x' and k not in ('sek', 'nok', 'czk') and set(CUR[c]) & codes and not (k == 'lira' and c != 'TR') and not (k == 'pound' and c != 'GB') and not (k == 'riyal' and c == 'BR') and not (k == 'real' and c != 'BR'))
CROWN = dict(SE='sek', IS='sek', NO='nok', DK='nok', CZ='czk')
ZONE = lambda c: {'Europe': 'eu', 'Asia': 'as', 'Africa': 'af', 'Americas': 'am', 'Oceania': 'as'}[F[c]['region']] if c not in 'MA DZ TN SA AE QA JO IQ KW'.split() else 'mo'
# Mauvaises monnaies : d'abord celles de la même région, jamais du même groupe. Le dollar, qui circule un peu partout, n'est jamais une mauvaise réponse.
def bad_units(k, z, pool):
    g = W[k][0]; c = [u for u in pool if W[u][0] != g and u != 'dollar' and not (g in ('shilling', 'schilling') and W[u][0] in ('shilling', 'schilling'))]; random.shuffle(c); c.sort(key=lambda u: W[u][2] != z); r, gs = [], {g}
    for u in c:
        if W[u][0] not in gs and all(W[u][3][l].lower() not in {W[x][3][l].lower() for x in r + [k]} for l in A): r.append(u); gs.add(W[u][0])
    return r
NOW = [k for k in W if W[k][2] != 'x']; KNOWN = 'yen yuan won rupee baht peso real rand euro pound chf ruble sek zloty dinar dirham'.split()
AQ = {1: 'JP CN GB CH RU IN MX TR CA AU US IE DE IT ES FR TH KR SE PL ZA', 2: 'BR AR CO CL NO DK CZ HU RO UA VN MY PH NZ SA AE MA DZ TN NG KE CU GR FI PT NL AT BE PE CR', 3: 'BD KZ MN GE AM LA KH MM BW ZM MZ MG AO HT AL GH ET PY GT HN VE JO IQ TZ UG QA UY DO LK NP LV LT SK SI EE MT'}
for lv, s in AQ.items():
    for c in s.split():
        k = CROWN.get(c) or unit_of(c); assert set(CUR[c]) & W[k][1], c
        pool = KNOWN if lv == 1 else NOW; z = ZONE(c)
        b = [u for u in bad_units(k, z, pool) if not set(CUR[c]) & W[u][1]]
        if k == 'euro' and c in ('LV', 'LT', 'SK', 'SI', 'EE', 'MT', 'GR', 'FI', 'PT', 'NL', 'AT', 'BE', 'IE', 'DE', 'IT', 'ES', 'FR'): b = [u for u in b if W[u][0] != W[OLD[c][1]][0]]
        add(lv, TA, full(c), W[k][3], [W[u][3] for u in b[:3]], S1)
BQ = {1: 'yen:JP yuan:CN rupee:IN baht:TH chf:CH ruble:RU rand:ZA peso:MX real:BR won:KR zloty:PL sek:SE pound:GB dollar:AU', 2: 'ringgit:MY dong:VN forint:HU leu:RO hryvnia:UA dirham:MA naira:NG shilling:KE sol:PE nok:NO czk:CZ riyal:SA birr:ET cedi:GH dinar:TN colon:CR lira:TR euro:IE', 3: 'taka:BD tenge:KZ tugrik:MN lari:GE dram:AM kip:LA riel:KH kyat:MM pula:BW kwacha:ZM metical:MZ ariary:MG kwanza:AO gourde:HT lek:AL guarani:PY quetzal:GT lempira:HN bolivar:VE'}
FAM = {'eu': 'FR DE IT ES PT GR PL SE NO DK CH HU RO CZ AL IE FI AT HR', 'as': 'JP CN KR TH VN MY PH ID BD KZ MN LA KH MM LK NP', 'mo': 'DZ TN SA AE QA JO TR IQ', 'af': 'NG KE GH ET ZA SN CM MZ MG AO BW ZM TZ UG', 'am': 'MX BR AR CO PE CR GT HN PY VE CL UY CU HT'}
for lv, s in BQ.items():
    for it in s.split():
        k, c = it.split(':'); assert set(CUR[c]) & W[k][1]; z = ZONE(c)
        p = [x for x in FAM[z].split() if x != c and x in C and not set(CUR[x]) & W[k][1]]
        if len(p) < 3 or k in ('dollar', 'euro', 'pound'): p = [x for x in ('JP CH BR TH' if k == 'dollar' else 'PL SE CH NO DK CZ' if k == 'euro' else 'FR SE CH PL NO').split() if x != c and not set(CUR[x]) & W[k][1]]
        random.shuffle(p)
        if k == 'lira': p = ['GR', 'HU', 'RO']
        if k == 'dinar': p = [x for x in p if x != 'IQ']
        add(lv, TB, low(W[k][3]), cn(c), [cn(x) for x in p[:3]], S1)
# Monnaies plus anciennes encore du même pays : jamais proposées comme mauvaise réponse (couronne autrichienne jusqu'en 1925, mark estonien et letton, escudo espagnol…).
NOTX = dict(AT=('crown', 'guilder'), EE=('mark',), LV=('mark',), LT=('mark',), CY=('drachma',), HR=('livre', 'crown', 'mark'), SI=('crown', 'livre'), LU=('mark', 'guilder'), BE=('guilder', 'mark'), ES=('escudo',), GR=('livre',), MT=())
XU = [k for k in W if W[k][2] == 'x']; EASYX = ['xfranc', 'mark', 'xlira', 'peseta', 'escudo', 'drachma', 'guilder']
for lv, s in {1: 'FR DE IT ES', 2: 'PT NL GR IE BE AT FI HR BG', 3: 'LU SI SK EE LV LT MT CY'}.items():
    for c in s.split():
        k = OLD[c][1]; no = NOTX.get(c, ())
        add(lv, TC, full(c), W[k][3], [W[u][3] for u in bad_units(k, 'x', EASYX if lv == 1 else XU) if W[u][0] not in no][:3], S2)
for lv, s in {1: 'peseta:ES mark:DE xlira:IT drachma:GR xfranc:FR', 2: 'escudo:PT guilder:NL schilling:AT xpound:IE kuna:HR lev:BG', 3: 'markka:FI tolar:SI lats:LV litas:LT kroon:EE skk:SK'}.items():
    for it in s.split():
        k, c = it.split(':'); big = 'FR DE IT ES PT GR NL IE AT BE' if lv < 3 else ' '.join(OLD); p = [x for x in big.split() if x != c and W[OLD[x][1]][0] != W[k][0] and x not in ('CY',) and W[k][0] not in NOTX.get(x, ())]
        random.shuffle(p); add(lv, TD, low(W[k][3]), cn(c), [cn(x) for x in p[:3]], S2)
assert len({q['question'] for q in out}) == len(out)
# Fuite de la réponse : au moins deux caractères chinois communs, ou quatre lettres, entre l'énoncé et la bonne réponse.
for q in out:
    for l in L:
        g, t = q['i18n'][l]['options'][q['answer']].lower(), q['i18n'][l]['question'].lower()
        n = 2 if l in ('zh', 'ja') else 4
        if any(g[i:i + n] in t for i in range(len(g) - n + 1)): print('FUITE ?', l, t, '->', g)
json.dump(add_langs(out), open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
print(len(out), 'questions ; niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; places', places)
