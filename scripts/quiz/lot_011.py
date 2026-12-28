"""Onzième lot (22 déc. 2026, idée de Clem) : le thème « Food », plats et produits régionaux, en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py).
Règle : la question porte sur ce que dit un registre officiel, jamais sur « qui a inventé ». Sources, relues le 22 déc. 2026 :
- UNESCO, listes du patrimoine culturel immatériel (ich.unesco.org) : pays qui a fait inscrire le plat ou la pratique ;
- noms protégés dans l'Union européenne (AOP / IGP) : pays du produit, d'après la liste publiée par le ministère australien des Affaires étrangères (DFAT) pour l'accord UE-Australie ;
- croissant : Europeana, « The history of the croissant » (le kipferl autrichien, attesté depuis le XIIIe siècle, a inspiré le croissant).
Écartés, faute de source incontestée ou parce que plusieurs pays revendiquent le plat : houmous, baklava, dolma, pilaf (deux inscriptions
rivales), lavash (deux inscriptions rivales) ; bortsch (inscrit par l'Ukraine en urgence à cause de la guerre) : ne pas l'ajouter sans redemander à Clem.
Kimchi : inscrit aussi par la Corée du Nord, qui n'est donc jamais proposée. Noms de pays : navigateur (CLDR). Non relu par un locuteur natif.
Sortie : data/seeds/quiz/lot-011.json."""
import json, os, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py
L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']; A = ['en'] + L
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lot_011_countries.json')))
UN = dict(zip(A, ['Which country put {x} on UNESCO’s intangible heritage list?', 'Quel pays a fait inscrire {x} au patrimoine immatériel de l’UNESCO ?', '¿Qué país inscribió {x} en el patrimonio inmaterial de la UNESCO?', 'Que país inscreveu {x} no patrimônio imaterial da UNESCO?', 'Quale paese ha iscritto {x} nel patrimonio immateriale dell’UNESCO?', 'Какая страна внесла {x} в список нематериального наследия ЮНЕСКО?', '哪个国家将{x}列入了联合国教科文组织非物质文化遗产名录？', '{x}をユネスコ無形文化遺産に登録した国はどこ？', '{x} UNESCO somut olmayan kültürel miras listesine hangi ülke yazdırdı?', 'Welches Land ließ {x} in die UNESCO-Liste des immateriellen Kulturerbes aufnehmen?', 'Negara mana yang mendaftarkan {x} ke daftar warisan budaya takbenda UNESCO?']))
EU = dict(zip(A, ['The EU protects the name “{n}”. Which country is {x} from?', 'L’UE protège le nom « {n} ». De quel pays vient {x} ?', 'La UE protege el nombre «{n}». ¿De qué país es {x}?', 'A UE protege o nome “{n}”. De que país vem {x}?', 'L’UE protegge il nome “{n}”. Da quale paese viene {x}?', 'ЕС охраняет название «{n}». Из какой страны {x}?', '欧盟保护“{n}”这一名称。{x}来自哪个国家？', 'EUは「{n}」という名称を保護しています。{x}はどの国のもの？', 'AB “{n}” adını koruyor. {x} hangi ülkeden?', 'Die EU schützt den Namen „{n}“. Aus welchem Land kommt {x}?', 'Uni Eropa melindungi nama “{n}”. Dari negara mana {x}?']))
# UNESCO : niveau | pays | trois autres | en | fr | es | pt | it | ru (accusatif) | zh | ja | tr (accusatif) | de (accusatif) | id
U = """
1|IT|GR FR ES|the art of the Neapolitan pizza maker|l’art du pizzaïolo napolitain|el arte del pizzero napolitano|a arte do pizzaiolo napolitano|l’arte del pizzaiuolo napoletano|искусство неаполитанских пиццайоло|那不勒斯披萨师傅的技艺|ナポリのピザ職人の技|Napoli pizza ustalığını|die Kunst der neapolitanischen Pizzabäcker|seni pembuat pizza Napoli
1|FR|BE IT CH|baguette bread|la baguette de pain|la baguette|a baguete|la baguette|хлеб багет|法棍面包|バゲットのパン文化|baget ekmeğini|das Baguettebrot|roti baguette
1|TH|VN MY ID|tom yum kung prawn soup|la soupe de crevettes tom yam kung|la sopa de gambas tom yum kung|a sopa de camarão tom yum kung|la zuppa di gamberi tom yum kung|суп с креветками том-ям-кунг|冬阴功汤|トムヤムクン|tom yum kung karides çorbasını|die Garnelensuppe Tom Yam Kung|sup udang tom yum kung
1|KR|JP CN VN|kimjang, the making and sharing of kimchi,|le kimjang, la préparation et le partage du kimchi,|el kimjang, la preparación y el reparto del kimchi,|o kimjang, o preparo e a partilha do kimchi,|il kimjang, la preparazione e condivisione del kimchi,|кимджан, приготовление кимчхи,|制作并分享泡菜的“越冬泡菜文化”|キムチを漬けて分け合う「キムジャン」|kimchi yapma ve paylaşma geleneği kimjang’ı|Kimjang, das Zubereiten und Teilen von Kimchi,|kimjang, tradisi membuat dan berbagi kimchi,
1|JP|KR CN TH|washoku, its traditional food culture,|le washoku, sa culture alimentaire traditionnelle,|el washoku, su cultura alimentaria tradicional,|o washoku, sua cultura alimentar tradicional,|il washoku, la sua cultura alimentare tradizionale,|васёку, свою традиционную культуру питания,|传统饮食文化“和食”|伝統的な食文化「和食」|geleneksel yemek kültürü washoku’yu|Washoku, seine traditionelle Esskultur,|washoku, budaya makan tradisionalnya,
2|PE|CL MX EC|ceviche|le ceviche|el ceviche|o ceviche|il ceviche|севиче|酸橘汁腌鱼（ceviche）|セビチェ|ceviche yemeğini|Ceviche|ceviche
2|TN|LY EG LB|harissa, the hot chilli paste,|la harissa|la harissa|a harissa|l’harissa|острую пасту хариссу|哈里萨辣酱|唐辛子ペーストのハリッサ|acı biber ezmesi harissayı|die Chilipaste Harissa|pasta cabai harissa
2|EG|LB JO TN|koshary, a dish of rice, lentils and pasta,|le koshari, plat de riz, lentilles et pâtes,|el koshary, plato de arroz, lentejas y pasta,|o koshary, prato de arroz, lentilha e massa,|il koshary, piatto di riso, lenticchie e pasta,|кошари, блюдо из риса, чечевицы и макарон,|米饭、扁豆和通心粉做成的库莎丽|米とレンズ豆とパスタの料理コシャリ|pirinç, mercimek ve makarnalı koşariyi|Koshary, ein Gericht aus Reis, Linsen und Nudeln,|koshary, hidangan nasi, lentil, dan pasta,
2|SG|TH VN PH|its hawker food centres|ses centres de restauration de rue « hawker »|sus centros de comida callejera «hawker»|seus centros de comida de rua “hawker”|i suoi centri di cibo di strada “hawker”|свои центры уличной еды «хокер»|小贩中心饮食文化|屋台街「ホーカー」の食文化|“hawker” sokak yemeği merkezlerini|seine Hawker-Essensmärkte|budaya pusat jajanan “hawker”
2|TR|GR BG RS|keşkek, a ceremonial wheat and meat dish,|le keşkek, plat de fête au blé et à la viande,|el keşkek, plato festivo de trigo y carne,|o keşkek, prato festivo de trigo e carne,|il keşkek, piatto cerimoniale di grano e carne,|кешкек, праздничное блюдо из пшеницы и мяса,|用小麦和肉做的仪式菜肴凯斯凯克|小麦と肉の儀礼料理ケシケキ|tören yemeği keşkeği|Keşkek, ein Festgericht aus Weizen und Fleisch,|keşkek, hidangan upacara dari gandum dan daging,
3|JO|SA IQ EG|mansaf, a festive lamb dish,|le mansaf, plat de fête à l’agneau,|el mansaf, plato festivo de cordero,|o mansaf, prato festivo de cordeiro,|il mansaf, piatto festivo di agnello,|мансаф, праздничное блюдо из баранины,|节庆羊肉菜曼萨夫|羊肉の祝宴料理マンサフ|kuzu etli ziyafet yemeği mansafı|Mansaf, ein festliches Lammgericht,|mansaf, hidangan pesta dari daging domba,
3|HT|DO JM CU|joumou soup, made with squash,|la soupe joumou, à la courge,|la sopa joumou, de calabaza,|a sopa joumou, de abóbora,|la zuppa joumou, a base di zucca,|тыквенный суп жуму|南瓜汤“茹姆汤”|カボチャのスープ「ジュムー」|bal kabaklı joumou çorbasını|die Kürbissuppe Joumou|sup labu joumou
3|MT|CY IT GR|ftira, a flattened sourdough bread,|la ftira, un pain plat au levain,|la ftira, un pan plano de masa madre,|a ftira, um pão achatado de fermentação natural,|la ftira, un pane schiacciato a lievito madre,|фтиру, плоский хлеб на закваске,|酸面团扁面包弗提拉|サワードウの平たいパン「フティーラ」|ekşi mayalı yassı ekmek ftira’yı|Ftira, ein flaches Sauerteigbrot,|ftira, roti pipih dari adonan asam,
3|MW|GH EG SN|nsima, a thick maize porridge,|le nsima, une bouillie épaisse de maïs,|el nsima, una papilla espesa de maíz,|o nsima, um mingau espesso de milho,|il nsima, una polenta densa di mais,|нсиму, густую кукурузную кашу,|浓稠的玉米粥恩西玛|トウモロコシの練りがゆ「シマ」|koyu mısır lapası nsima’yı|Nsima, einen festen Maisbrei,|nsima, bubur jagung kental,
3|CI|SN GH NG|attiéké, made from fermented cassava,|l’attiéké, à base de manioc fermenté,|el attiéké, hecho de yuca fermentada,|o attiéké, feito de mandioca fermentada,|l’attiéké, a base di manioca fermentata,|аттьеке из ферментированной маниоки|发酵木薯做成的阿切凯|発酵キャッサバの料理アチェケ|fermente manyoktan yapılan attiéké’yi|Attiéké aus fermentiertem Maniok|attiéké, olahan singkong fermentasi,
3|BR|PT AR CO|artisan Minas cheese|le fromage artisanal de Minas|el queso artesanal de Minas|o queijo minas artesanal|il formaggio artigianale di Minas|ремесленный сыр Минас|米纳斯手工奶酪|ミナスの手作りチーズ|el yapımı Minas peynirini|den handwerklichen Minas-Käse|keju artisan Minas
3|KR|JP CN VN|jang, its fermented soybean pastes and sauces,|les jang, ses pâtes et sauces de soja fermenté,|los jang, sus pastas y salsas de soja fermentada,|os jang, suas pastas e molhos de soja fermentada,|i jang, le sue paste e salse di soia fermentata,|чан, свои ферментированные соевые пасты и соусы,|发酵豆酱“酱”的制作|発酵大豆の調味料「ジャン」作り|fermente soya ezmeleri jang’ı|Jang, seine fermentierten Sojapasten und -soßen,|jang, pasta dan saus kedelai fermentasinya,
""".strip().split('\n')
KIND = {k: dict(zip(A, v.split('|'))) for k, v in {
 'cheese': 'this cheese|ce fromage|este queso|este queijo|questo formaggio|этот сыр|这种奶酪|このチーズ|Bu peynir|dieser Käse|keju ini',
 'ham': 'this ham|ce jambon|este jamón|este presunto|questo prosciutto|эта ветчина|这种火腿|このハム|Bu jambon|dieser Schinken|ham ini',
 'sausage': 'this sausage|cette saucisse|esta salchicha|esta salsicha|questa salsiccia|эта колбаска|这种香肠|このソーセージ|Bu sosis|diese Wurst|sosis ini',
 'salami': 'this salami|ce salami|este salami|este salame|questo salame|эта салями|这种萨拉米香肠|このサラミ|Bu salam|diese Salami|salami ini',
 'vinegar': 'this vinegar|ce vinaigre|este vinagre|este vinagre|questo aceto|этот уксус|这种醋|この酢|Bu sirke|dieser Essig|cuka ini',
 'marzipan': 'this marzipan|cette pâte d’amande|este mazapán|este marzipã|questo marzapane|этот марципан|这种杏仁膏|このマジパン|Bu badem ezmesi|dieses Marzipan|marzipan ini',
 'olive': 'this olive|cette olive|esta aceituna|esta azeitona|questa oliva|эта маслина|这种橄榄|このオリーブ|Bu zeytin|diese Olive|zaitun ini',
 'nougat': 'this nougat|ce nougat|este turrón|este torrone|questo torrone|эта нуга|这种牛轧糖|このヌガー|Bu nuga|dieser Nougat|nougat ini',
 'jam': 'this plum spread|cette confiture de prunes|esta confitura de ciruela|este doce de ameixa|questa confettura di prugne|это сливовое повидло|这种李子酱|このプラムジャム|Bu erik marmelatı|dieses Pflaumenmus|selai prem ini',
 'oil': 'this pumpkin seed oil|cette huile de pépins de courge|este aceite de semillas de calabaza|este óleo de semente de abóbora|quest’olio di semi di zucca|это тыквенное масло|这种南瓜籽油|このカボチャ種子油|Bu kabak çekirdeği yağı|dieses Kürbiskernöl|minyak biji labu ini',
 'sweet': 'this sweet|cette confiserie|este dulce|este doce|questo dolce|эта сладость|这种糖果|このお菓子|Bu tatlı|diese Süßigkeit|manisan ini'}.items()}
E = """1|GR|BG IT CY|Feta|cheese
1|FR|CH BE IT|Roquefort|cheese
1|FR|BE CH ES|Camembert de Normandie|cheese
1|IT|ES GR PT|Parmigiano Reggiano|cheese
1|IT|FR ES HR|Mozzarella di Bufala Campana|cheese
1|IT|ES PT FR|Prosciutto di Parma|ham
1|ES|PT IT FR|Queso Manchego|cheese
1|DE|AT NL PL|Nürnberger Bratwürste|sausage
2|IT|FR CH AT|Gorgonzola|cheese
2|IT|ES GR PT|Aceto Balsamico di Modena|vinegar
2|FR|BE CH IT|Comté|cheese
2|FR|IT ES BE|Reblochon|cheese
2|DK|SE NO DE|Danablu|cheese
2|AT|DE CH SI|Tiroler Speck|ham
2|DE|AT DK PL|Lübecker Marzipan|marzipan
2|HU|RO RS SK|Szegedi szalámi|salami
2|GR|IT ES CY|Elia Kalamatas|olive
3|PT|ES BR IT|Queijo S. Jorge|cheese
3|SI|HR AT HU|Kranjska klobasa|sausage
3|RO|BG HU RS|Magiun de prune Topoloveni|jam
3|CY|GR MT BG|Loukoumi Geroskipou|sweet
3|ES|IT FR PT|Jijona|nougat
3|AT|HU SI DE|Steirisches Kürbiskernöl|oil
3|IT|FR ES CH|Asiago|cheese""".split('\n')
KIP = ['The croissant was inspired by the kipferl, a crescent-shaped pastry from which country?', 'Le croissant s’inspire du kipferl, une viennoiserie en forme de croissant de lune venue de quel pays ?', 'El cruasán se inspiró en el kipferl, un bollo con forma de media luna. ¿De qué país es?', 'O croissant foi inspirado no kipferl, um pão em forma de meia-lua de que país?', 'Il croissant si ispira al kipferl, un dolce a mezzaluna originario di quale paese?', 'Круассан появился по образцу кипферля — выпечки в форме полумесяца. Из какой он страны?', '牛角包的灵感来自新月形糕点“kipferl”，它来自哪个国家？', 'クロワッサンのもとになった三日月形のパン「キプフェル」はどの国のもの？', 'Kruvasana, hilal biçimli kipferl çöreği ilham verdi. Kipferl hangi ülkeden?', 'Das Croissant geht auf das Kipferl zurück, ein halbmondförmiges Gebäck. Aus welchem Land stammt es?', 'Croissant terinspirasi dari kipferl, kue berbentuk bulan sabit. Dari negara mana asalnya?']
COU = ['Which country put couscous on UNESCO’s list together with Algeria, Mauritania and Tunisia?', 'Quel pays a fait inscrire le couscous à l’UNESCO avec l’Algérie, la Mauritanie et la Tunisie ?', '¿Qué país inscribió el cuscús en la UNESCO junto con Argelia, Mauritania y Túnez?', 'Que país inscreveu o cuscuz na UNESCO junto com Argélia, Mauritânia e Tunísia?', 'Quale paese ha iscritto il cuscus all’UNESCO insieme ad Algeria, Mauritania e Tunisia?', 'Какая страна внесла кускус в список ЮНЕСКО вместе с Алжиром, Мавританией и Тунисом?', '哪个国家与阿尔及利亚、毛里塔尼亚和突尼斯共同将古斯米列入联合国教科文组织名录？', 'アルジェリア、モーリタニア、チュニジアと共同でクスクスをユネスコに登録した国はどこ？', 'Cezayir, Moritanya ve Tunus ile birlikte kuskusu UNESCO listesine hangi ülke yazdırdı?', 'Welches Land ließ Couscous gemeinsam mit Algerien, Mauretanien und Tunesien in die UNESCO-Liste aufnehmen?', 'Negara mana yang mendaftarkan kuskus ke UNESCO bersama Aljazair, Mauritania, dan Tunisia?']
out = []; seen = [0] * 4
def add(lv, good, bad, q, src):
    pos = [1, 3, 0, 2][len(out) % 4]; o = bad[:pos] + [good] + bad[pos:]; seen[pos] += 1
    assert len(bad) == 3 and len(set(o)) == 4 and all(all(q[l].strip() for l in A) for _ in [0]) and all('{' not in q[l] for l in A), q
    out.append(dict(theme='food', question=q['en'], options=[C[c]['en'] for c in o], answer=pos, level=lv, source=src, i18n={l: dict(question=q[l], options=[C[c][l] for c in o]) for l in L}))
add(2, 'AT', ['BE', 'CH', 'HU'], dict(zip(A, KIP)), 'Europeana, The history of the croissant')
add(2, 'MA', ['EG', 'LY', 'SN'], dict(zip(A, COU)), 'UNESCO Intangible Cultural Heritage')
for r in U:
    lv, g, b, *t = r.split('|'); assert len(t) == 11, r; x = dict(zip(A, t))
    q = {l: UN[l].replace('{x}', x[l]).replace(',?', '?') for l in A}; q['tr'] = q['tr'][0].upper() + q['tr'][1:]
    add(int(lv), g, b.split(), q, 'UNESCO Intangible Cultural Heritage')
for r in E:
    lv, g, b, n, k = r.split('|'); add(int(lv), g, b.split(), {l: EU[l].replace('{n}', n).replace('{x}', KIND[k][l]) for l in A}, 'EU protected food names (PDO, PGI)')
# Frites (décision de Clem, 22 déc. 2026) : réponse « France », toujours attribuée à l'historien belge dans la question elle-même, car l'origine reste débattue.
FRI = ['According to Belgian food historian Pierre Leclercq, which country do fries come from?', 'Selon l’historien belge de la gastronomie Pierre Leclercq, de quel pays viennent les frites ?', 'Según el historiador gastronómico belga Pierre Leclercq, ¿de qué país son las patatas fritas?', 'Segundo o historiador belga da gastronomia Pierre Leclercq, de que país vêm as batatas fritas?', 'Secondo lo storico belga della gastronomia Pierre Leclercq, da quale paese vengono le patatine fritte?', 'По мнению бельгийского историка кухни Пьера Леклерка, из какой страны картофель фри?', '据比利时美食史学家皮埃尔·勒克莱尔（Pierre Leclercq）称，炸薯条来自哪个国家？', 'ベルギーの食文化史家ピエール・ルクレールによると、フライドポテトはどの国の発祥？', 'Belçikalı yemek tarihçisi Pierre Leclercq’e göre patates kızartması hangi ülkeden?', 'Aus welchem Land stammen laut dem belgischen Gastronomiehistoriker Pierre Leclercq die Pommes frites?', 'Menurut sejarawan kuliner Belgia Pierre Leclercq, kentang goreng berasal dari negara mana?']
add(2, 'FR', ['BE', 'NL', 'ES'], dict(zip(A, FRI)), 'Pierre Leclercq, Belgian food historian')
assert len({q['question'] for q in out}) == len(out)
json.dump(add_langs(out), open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(out), 'questions ; niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; places', seen)
