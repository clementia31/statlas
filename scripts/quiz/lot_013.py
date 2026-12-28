"""Lots 13 (cuisine) et 14 (histoire), 22 déc. 2026, en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py). Usage : lot_013.py <sortie cuisine> <sortie histoire>
Cuisine : plats donnés comme « plat national » d'un seul pays parmi les quatre proposés (Wikipedia, National dish) ; un pays qui revendique aussi le plat n'est jamais proposé.
Noms protégés dans l'UE : même source que le lot 11 (liste DFAT). Histoire : sites célèbres (liste du patrimoine mondial de l'UNESCO, relue sur Stacker / Trip.com) et grandes figures
(Britannica, « The 100 most influential world leaders » ; We Are Teachers). Écartés : Potala, Massada, dirigeants vivants, dictateurs du XXe siècle, figures revendiquées par plusieurs pays.
Le nom est placé avant deux-points pour éviter articles et accords. Noms de pays : navigateur (lot_012_facts.json). Non relu par un locuteur natif."""
import json, os, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py
L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']; A = ['en'] + L
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lot_012_facts.json')))['country']
Z = lambda s: dict(zip(A, s.split('|')))
DISH = Z('{} is a national dish of which country?|{} : de quel pays est-ce un plat national ?|{}: ¿de qué país es un plato nacional?|{}: é um prato nacional de que país?|{}: di quale paese è un piatto nazionale?|{}: национальное блюдо какой страны?|{}是哪个国家的国菜？|{}はどの国の国民食？|{}: Hangi ülkenin ulusal yemeğidir?|{}: Von welchem Land ist das ein Nationalgericht?|{}: makanan nasional negara mana?')
SITE = Z('In which country is {}?|{} : dans quel pays se trouve ce site ?|{}: ¿en qué país está este lugar?|{}: em que país fica este lugar?|{}: in quale paese si trova questo sito?|{}: в какой стране находится это место?|{}位于哪个国家？|{}はどの国にある？|{}: Burası hangi ülkededir?|{}: In welchem Land liegt dieser Ort?|{}: di negara mana tempat ini berada?')
FIG = Z('{} is a historical figure of which country?|{} : de quel pays est-ce une figure historique ?|{}: ¿de qué país es una figura histórica?|{}: é uma figura histórica de que país?|{}: di quale paese è una figura storica?|{}: историческая личность какой страны?|{}是哪个国家的历史人物？|{}はどの国の歴史的人物？|{}: Hangi ülkenin tarihî şahsiyetidir?|{}: Zu welchem Land gehört diese historische Persönlichkeit?|{}: tokoh sejarah negara mana?')
EU = Z('The EU protects the name “{n}”. Which country is {x} from?|L’UE protège le nom « {n} ». De quel pays vient {x} ?|La UE protege el nombre «{n}». ¿De qué país es {x}?|A UE protege o nome “{n}”. De que país vem {x}?|L’UE protegge il nome “{n}”. Da quale paese viene {x}?|ЕС охраняет название «{n}». Из какой страны {x}?|欧盟保护“{n}”这一名称。{x}来自哪个国家？|EUは「{n}」という名称を保護しています。{x}はどの国のもの？|AB “{n}” adını koruyor. {x} hangi ülkeden?|Die EU schützt den Namen „{n}“. Aus welchem Land kommt {x}?|Uni Eropa melindungi nama “{n}”. Dari negara mana {x}?')
KIND = {'cheese': 'this cheese|ce fromage|este queso|este queijo|questo formaggio|этот сыр|这种奶酪|このチーズ|Bu peynir|dieser Käse|keju ini', 'ham': 'this ham|ce jambon|este jamón|este presunto|questo prosciutto|эта ветчина|这种火腿|このハム|Bu jambon|dieser Schinken|ham ini',
 'sausage': 'this sausage|cette saucisse|esta salchicha|esta salsicha|questa salsiccia|эта колбаса|这种香肠|このソーセージ|Bu sosis|diese Wurst|sosis ini', 'vinegar': 'this vinegar|ce vinaigre|este vinagre|este vinagre|questo aceto|этот уксус|这种醋|この酢|Bu sirke|dieser Essig|cuka ini',
 'paprika': 'this paprika|ce paprika|este pimentón|esta páprica|questa paprika|эта паприка|这种红椒粉|このパプリカ|Bu kırmızı toz biber|dieses Paprikapulver|paprika ini', 'saffron': 'this saffron|ce safran|este azafrán|este açafrão|questo zafferano|этот шафран|这种藏红花|このサフラン|Bu safran|dieser Safran|safron ini',
 'pear': 'this pear|cette poire|esta pera|esta pera|questa pera|эта груша|这种梨|この洋梨|Bu armut|diese Birne|pir ini'}
# niveau|pays|trois autres|en|ru|zh|ja[|autres : fr=…;es=…;pt=…;it=…;tr=…;de=…;id=…]
D = """1|ES|IT FR GR|Paella|Паэлья|西班牙海鲜饭（paella）|パエリア|
1|JP|CN TH PH|Sushi|Суши|寿司|寿司|fr=Sushis;tr=Suşi
1|HU|IT PT NO|Goulash|Гуляш|古拉什炖牛肉|グヤーシュ|fr=Goulasch;es=Gulash;pt=Goulash;it=Gulasch;tr=Gulaş;de=Gulasch
1|CH|ES PL IE|Cheese fondue|Сырное фондю|奶酪火锅|チーズフォンデュ|fr=Fondue au fromage;es=Fondue de queso;pt=Fondue de queijo;it=Fonduta di formaggio;tr=Peynir fondüsü;de=Käsefondue;id=Fondue keju
1|VN|JP ID IN|Pho noodle soup|Суп фо|越南河粉（pho）|フォー|fr=Soupe pho;es=Sopa pho;pt=Sopa pho;it=Zuppa pho;tr=Pho çorbası;de=Pho-Suppe;id=Sup pho
1|GR|ES IE FR|Moussaka|Мусака|慕萨卡|ムサカ|es=Musaca;pt=Moussaka;tr=Musakka;de=Moussaka
1|CA|US GB AU|Poutine|Путин (картофель с сыром и соусом)|肉汁奶酪薯条（poutine）|プーティン|
1|GB|DE FR IT|Fish and chips|Фиш-энд-чипс|炸鱼薯条|フィッシュ・アンド・チップス|
1|MX|BR AR ES|Tacos|Тако|塔可|タコス|tr=Taco
1|KR|JP CN VN|Bibimbap|Пибимпап|石锅拌饭|ビビンバ|
1|MA|TR SN PK|Tagine|Тажин|塔吉锅|タジン|fr=Tajine;es=Tajín;pt=Tagine;it=Tajine;tr=Tajin;de=Tajine
1|AT|FR ES SE|Wiener schnitzel|Венский шницель|维也纳炸牛排|ウィンナーシュニッツェル|fr=Escalope viennoise;es=Escalope vienés;it=Cotoletta viennese;tr=Viyana şnitzeli;de=Wiener Schnitzel
1|PT|DE HU PL|Bacalhau (salt cod)|Бакаляу (солёная треска)|葡式鳕鱼干（bacalhau）|バカリャウ（干しダラ）|fr=Bacalhau (morue salée);es=Bacalhau (bacalao salado);pt=Bacalhau;it=Bacalhau (baccalà);tr=Bacalhau (tuzlu morina);de=Bacalhau (Klippfisch);id=Bacalhau (ikan kod asin)
2|BR|AR CO CL|Feijoada|Фейжоада|黑豆炖肉（feijoada）|フェイジョアーダ|
2|AR|MX PE CU|Asado|Асадо|阿根廷式烤肉（asado）|アサード|
2|ID|IN KR JP|Nasi goreng|Наси-горенг|印尼炒饭（nasi goreng）|ナシゴレン|
2|ID|TH IN PH|Rendang|Ренданг|仁当牛肉|ルンダン|
2|MY|VN IN KR|Nasi lemak|Наси-лемак|椰浆饭|ナシレマ|
2|PH|KH JP LA|Adobo|Адобо|阿斗波炖肉（adobo）|アドボ|
2|GB|IS NL DK|Haggis|Хаггис|哈吉斯羊杂|ハギス|
2|SE|IT PT HU|Köttbullar meatballs|Фрикадельки чёттбуллар|瑞典肉丸（köttbullar）|ミートボール「ショットブッラル」|fr=Boulettes köttbullar;es=Albóndigas köttbullar;pt=Almôndegas köttbullar;it=Polpette köttbullar;tr=Köttbullar köfteleri;de=Köttbullar;id=Bakso köttbullar
2|DE|IT GB ES|Sauerbraten|Зауэрбратен|醋焖牛肉（Sauerbraten）|ザワーブラーテン|
2|FR|PL NO GR|Pot-au-feu|Пот-о-фё|法式炖牛肉（pot-au-feu）|ポトフ|
2|MX|ES PE CL|Mole poblano|Моле поблано|墨西哥巧克力辣酱（mole）|モーレ・ポブラーノ|
2|CH|HU SE PT|Raclette|Раклет|拉可雷特奶酪|ラクレット|
2|KR|TH MN VN|Bulgogi|Пулькоги|韩式烤肉（bulgogi）|プルコギ|
2|GE|TR GR BG|Khachapuri|Хачапури|哈恰普里奶酪面包|ハチャプリ|fr=Khatchapouri;es=Jachapuri;pt=Khachapuri;tr=Haçapuri;de=Chatschapuri
2|PL|FR SE IT|Bigos|Бигос|波兰酸菜炖肉（bigos）|ビゴス|
3|CO|AR DO GT|Bandeja paisa|Бандеха пайса|派萨拼盘（bandeja paisa）|バンデハ・パイサ|
3|LA|PH ID JP|Larb|Ларб|拉帕肉末沙拉（larb）|ラープ|
3|KH|IN ID PH|Fish amok|Амок из рыбы|阿莫克鱼|アモック（魚の蒸し料理）|fr=Amok de poisson;es=Amok de pescado;pt=Amok de peixe;it=Amok di pesce;tr=Balık amok;de=Fisch-Amok;id=Amok ikan
3|IS|NO SE FI|Hákarl (fermented shark)|Хаукарль (ферментированная акула)|发酵鲨鱼肉（hákarl）|ハカール（発酵サメ肉）|fr=Hákarl (requin fermenté);es=Hákarl (tiburón fermentado);pt=Hákarl (tubarão fermentado);it=Hákarl (squalo fermentato);tr=Hákarl (fermente köpekbalığı);de=Hákarl (fermentierter Hai);id=Hákarl (hiu fermentasi)
3|NO|FI NL IE|Fårikål (lamb and cabbage)|Форикол (баранина с капустой)|羊肉炖卷心菜（fårikål）|フォーリコール（羊肉とキャベツ）|fr=Fårikål (agneau et chou);es=Fårikål (cordero con col);pt=Fårikål (cordeiro com repolho);it=Fårikål (agnello e cavolo);tr=Fårikål (kuzu ve lahana);de=Fårikål (Lamm mit Kohl);id=Fårikål (domba dan kol)
3|NL|DK AT CZ|Stamppot|Стамппот|荷兰土豆泥拌菜（stamppot）|スタンポット|
3|ZA|KE NG AU|Bobotie|Боботи|南非咖喱肉饼（bobotie）|ボボティ|
3|CV|MA NG KE|Cachupa|Качупа|卡丘帕炖菜|カチューパ|
3|CL|MX BR CR|Pastel de choclo|Пастель-де-чокло|玉米肉馅派（pastel de choclo）|パステル・デ・チョクロ|""".split('\n')
E = """1|DE|FR ES DK|Schwarzwälder Schinken|ham
2|ES|IT PT FR|Jamón de Teruel|ham
2|ES|IT GR PT|Vinagre de Jerez|vinegar
2|ES|GR IT FR|Azafrán de la Mancha|saffron
2|PT|ES IT FR|Queijo Serra da Estrela|cheese
2|AT|DE IT SI|Vorarlberger Bergkäse|cheese
2|HU|PL CZ RO|Gyulai kolbász|sausage
3|ES|GR IT PT|Mahón-Menorca|cheese
3|ES|PT HU IT|Pimentón de la Vera|paprika
3|HU|ES RO BG|Kalocsai fűszerpaprika-őrlemény|paprika
3|HR|IT SI HU|Dalmatinski pršut|ham
3|HR|SI HU CZ|Slavonski kulen|sausage
3|RO|BG GR HU|Telemea de Ibănești|cheese
3|GR|ES IT CY|Krokos Kozanis|saffron
3|PT|ES FR IT|Pêra Rocha do Oeste|pear""".split('\n')
# niveau|pays|trois autres|en|fr|es|pt|it|ru|zh|ja|tr|de|id
S = """1|PE|MX BO CL|Machu Picchu|Machu Picchu|Machu Picchu|Machu Picchu|Machu Picchu|Мачу-Пикчу|马丘比丘|マチュ・ピチュ|Machu Picchu|Machu Picchu|Machu Picchu
1|JO|EG SA OM|Petra|Pétra|Petra|Petra|Petra|Петра|佩特拉古城|ペトラ遺跡|Petra|Petra|Petra
1|KH|TH VN ID|Angkor Wat|Angkor Vat|Angkor Wat|Angkor Wat|Angkor Wat|Ангкор-Ват|吴哥窟|アンコール・ワット|Angkor Vat|Angkor Wat|Angkor Wat
1|IN|IR NP TR|the Taj Mahal|Taj Mahal|Taj Mahal|Taj Mahal|Taj Mahal|Тадж-Махал|泰姬陵|タージ・マハル|Tac Mahal|Taj Mahal|Taj Mahal
1|IT|GR ES TN|the Colosseum|Colisée|Coliseo|Coliseu|Colosseo|Колизей|罗马斗兽场|コロッセオ|Kolezyum|Kolosseum|Koloseum
1|GB|FR IE DK|Stonehenge|Stonehenge|Stonehenge|Stonehenge|Stonehenge|Стоунхендж|巨石阵|ストーンヘンジ|Stonehenge|Stonehenge|Stonehenge
1|MX|PE GT CO|Chichén Itzá|Chichén Itzá|Chichén Itzá|Chichén Itzá|Chichén Itzá|Чичен-Ица|奇琴伊察|チチェン・イッツァ|Chichén Itzá|Chichén Itzá|Chichén Itzá
1|EG|SD LY JO|the Great Pyramid of Giza|Grande Pyramide de Gizeh|Gran Pirámide de Guiza|Grande Pirâmide de Gizé|Grande Piramide di Giza|Великая пирамида в Гизе|吉萨大金字塔|ギザの大ピラミッド|Büyük Gize Piramidi|Cheops-Pyramide von Gizeh|Piramida Agung Giza
1|ES|IT PT FR|the Sagrada Família|Sagrada Família|Sagrada Familia|Sagrada Família|Sagrada Família|Саграда-Фамилия|圣家堂|サグラダ・ファミリア|Sagrada Familia|Sagrada Família|Sagrada Família
1|FR|BE GB PT|Mont-Saint-Michel|Mont-Saint-Michel|Mont Saint-Michel|Monte Saint-Michel|Mont-Saint-Michel|Мон-Сен-Мишель|圣米歇尔山|モン・サン＝ミシェル|Mont Saint-Michel|Mont-Saint-Michel|Mont-Saint-Michel
1|FR|CH IT BE|the Eiffel Tower|Tour Eiffel|Torre Eiffel|Torre Eiffel|Torre Eiffel|Эйфелева башня|埃菲尔铁塔|エッフェル塔|Eyfel Kulesi|Eiffelturm|Menara Eiffel
1|US|GB FR CA|the Statue of Liberty|Statue de la Liberté|Estatua de la Libertad|Estátua da Liberdade|Statua della Libertà|Статуя Свободы|自由女神像|自由の女神像|Özgürlük Heykeli|Freiheitsstatue|Patung Liberty
1|IT|GR HR TR|the ruins of Pompeii|Ruines de Pompéi|Ruinas de Pompeya|Ruínas de Pompeia|Rovine di Pompei|Руины Помпеев|庞贝古城遗址|ポンペイ遺跡|Pompeii kalıntıları|Ruinen von Pompeji|Reruntuhan Pompeii
2|MX|PE BO HN|Teotihuacan|Teotihuacan|Teotihuacán|Teotihuacan|Teotihuacan|Теотиуакан|特奥蒂瓦坎古城|テオティワカン|Teotihuacan|Teotihuacán|Teotihuacan
2|ID|TH MM KH|Borobudur|Borobudur|Borobudur|Borobudur|Borobudur|Боробудур|婆罗浮屠|ボロブドゥール寺院|Borobudur|Borobudur|Candi Borobudur
2|TR|GR IR BG|Cappadocia|Cappadoce|Capadocia|Capadócia|Cappadocia|Каппадокия|卡帕多西亚|カッパドキア|Kapadokya|Kappadokien|Kapadokia
2|VN|CN TH LA|the old town of Hoi An|Vieille ville de Hoi An|Ciudad vieja de Hoi An|Cidade antiga de Hoi An|Città antica di Hoi An|Старый город Хойан|会安古镇|ホイアンの古い町並み|Hoi An eski kenti|Altstadt von Hoi An|Kota tua Hoi An
2|MA|TN SN TR|the medina of Fez|Médina de Fès|Medina de Fez|Medina de Fez|Medina di Fès|Медина Феса|非斯老城|フェズ旧市街|Fes Medinası|Medina von Fès|Medina Fes
2|IS|NO IE FI|Þingvellir|Þingvellir (Thingvellir)|Þingvellir (Thingvellir)|Þingvellir (Thingvellir)|Þingvellir (Thingvellir)|Тингведлир|辛格韦德利|シンクヴェトリル|Þingvellir (Thingvellir)|Þingvellir (Thingvellir)|Þingvellir (Thingvellir)
2|JP|CN KR VN|the Itsukushima shrine|Sanctuaire d’Itsukushima|Santuario de Itsukushima|Santuário de Itsukushima|Santuario di Itsukushima|Святилище Ицукусима|严岛神社|厳島神社|Itsukuşima Tapınağı|Itsukushima-Schrein|Kuil Itsukushima
2|EG|LY SD JO|the Karnak temple|Temple de Karnak|Templo de Karnak|Templo de Carnaque|Tempio di Karnak|Карнакский храм|卡纳克神庙|カルナック神殿|Karnak Tapınağı|Karnak-Tempel|Kuil Karnak
2|AF|IR IN NP|the Bamiyan valley|Vallée de Bamiyan|Valle de Bamiyán|Vale de Bamiyan|Valle di Bamiyan|Долина Бамиан|巴米扬山谷|バーミヤン渓谷|Bamyan Vadisi|Bamiyan-Tal|Lembah Bamiyan
2|SY|EG TN SA|the ruins of Palmyra|Ruines de Palmyre|Ruinas de Palmira|Ruínas de Palmira|Rovine di Palmira|Руины Пальмиры|巴尔米拉古城遗址|パルミラ遺跡|Palmira kalıntıları|Ruinen von Palmyra|Reruntuhan Palmyra
2|NP|IN BT LK|the Kathmandu Valley|Vallée de Katmandou|Valle de Katmandú|Vale de Catmandu|Valle di Kathmandu|Долина Катманду|加德满都谷地|カトマンズの谷|Katmandu Vadisi|Kathmandutal|Lembah Kathmandu
3|ET|KE SD NG|the rock-hewn churches of Lalibela|Églises rupestres de Lalibela|Iglesias excavadas de Lalibela|Igrejas escavadas de Lalibela|Chiese rupestri di Lalibela|Скальные церкви Лалибэлы|拉利贝拉岩石教堂|ラリベラの岩窟教会群|Lalibela kaya kiliseleri|Felsenkirchen von Lalibela|Gereja batu Lalibela
3|ML|SN GH NG|Djenné|Djenné|Djenné|Djenné|Djenné|Дженне|杰内古城|ジェンネ旧市街|Djenné|Djenné|Djenné
3|GR|IT BG RO|the monasteries of Meteora|Monastères des Météores|Monasterios de Meteora|Mosteiros de Meteora|Monasteri delle Meteore|Монастыри Метеоры|迈泰奥拉修道院|メテオラの修道院群|Meteora manastırları|Meteora-Klöster|Biara Meteora
3|PT|ES IT FR|Sintra|Sintra|Sintra|Sintra|Sintra|Синтра|辛特拉|シントラ|Sintra|Sintra|Sintra
3|UZ|IR MN KZ|Khiva|Khiva|Jiva|Khiva|Khiva|Хива|希瓦古城|ヒヴァ|Hive|Chiwa|Khiva
3|NO|SE DK NL|the Bryggen wharf|Quai de Bryggen|Muelle de Bryggen|Cais de Bryggen|Molo di Bryggen|Набережная Брюгген|布吕根码头|ブリッゲン地区|Bryggen rıhtımı|Hanseviertel Bryggen|Dermaga Bryggen
3|SD|ET LY SO|the pyramids of Meroë|Pyramides de Méroé|Pirámides de Meroe|Pirâmides de Meroé|Piramidi di Meroe|Пирамиды Мероэ|麦罗埃金字塔|メロエのピラミッド群|Meroe piramitleri|Pyramiden von Meroe|Piramida Meroe
3|IE|GB IS NO|Skellig Michael|Skellig Michael|Skellig Michael|Skellig Michael|Skellig Michael|Скеллиг-Майкл|斯凯利格·迈克尔岛|スケリッグ・マイケル|Skellig Michael|Skellig Michael|Skellig Michael
3|SK|PL HU AT|Spiš Castle|Château de Spiš|Castillo de Spiš|Castelo de Spiš|Castello di Spiš|Спишский Град|斯皮什城堡|スピシュ城|Spiš Kalesi|Zipser Burg|Kastil Spiš
3|MN|KZ CN KG|the Orkhon Valley|Vallée de l’Orkhon|Valle del Orjón|Vale do Orkhon|Valle dell’Orkhon|Долина Орхона|鄂尔浑峡谷|オルホン渓谷|Orhun Vadisi|Orchon-Tal|Lembah Orkhon
3|US|MX CA PE|Mesa Verde|Mesa Verde|Mesa Verde|Mesa Verde|Mesa Verde|Меса-Верде|梅萨维德|メサ・ヴェルデ|Mesa Verde|Mesa Verde|Mesa Verde
3|IT|ES GR MT|the trulli of Alberobello|Trulli d’Alberobello|Trulli de Alberobello|Trulli de Alberobello|Trulli di Alberobello|Трулли Альберобелло|阿尔贝罗贝洛的特鲁利圆顶屋|アルベロベッロのトゥルッリ|Alberobello trulloları|Trulli von Alberobello|Trulli Alberobello""".split('\n')
H = """1|EG|GR IR IT|Cleopatra|Cléopâtre|Cleopatra|Cleópatra|Cleopatra|Клеопатра|克利奥帕特拉（埃及艳后）|クレオパトラ|Kleopatra|Kleopatra|Cleopatra
1|EG|IR IQ GR|Ramesses II|Ramsès II|Ramsés II|Ramsés II|Ramses II|Рамсес II|拉美西斯二世|ラムセス2世|II. Ramses|Ramses II.|Ramses II
1|FR|GB ES DE|Joan of Arc|Jeanne d’Arc|Juana de Arco|Joana d’Arc|Giovanna d’Arco|Жанна д’Арк|圣女贞德|ジャンヌ・ダルク|Jeanne d’Arc|Jeanne d’Arc|Jeanne d’Arc
1|FR|IT AT RU|Napoleon Bonaparte|Napoléon Bonaparte|Napoleón Bonaparte|Napoleão Bonaparte|Napoleone Bonaparte|Наполеон Бонапарт|拿破仑·波拿巴|ナポレオン・ボナパルト|Napolyon Bonapart|Napoleon Bonaparte|Napoleon Bonaparte
1|FR|BE DE GB|Charles de Gaulle|Charles de Gaulle|Charles de Gaulle|Charles de Gaulle|Charles de Gaulle|Шарль де Голль|夏尔·戴高乐|シャルル・ド・ゴール|Charles de Gaulle|Charles de Gaulle|Charles de Gaulle
1|US|GB CA FR|Abraham Lincoln|Abraham Lincoln|Abraham Lincoln|Abraham Lincoln|Abraham Lincoln|Авраам Линкольн|亚伯拉罕·林肯|エイブラハム・リンカーン|Abraham Lincoln|Abraham Lincoln|Abraham Lincoln
1|US|GB IE AU|George Washington|George Washington|George Washington|George Washington|George Washington|Джордж Вашингтон|乔治·华盛顿|ジョージ・ワシントン|George Washington|George Washington|George Washington
1|IN|PK LK NP|Mahatma Gandhi|Mahatma Gandhi|Mahatma Gandhi|Mahatma Gandhi|Mahatma Gandhi|Махатма Ганди|圣雄甘地|マハトマ・ガンディー|Mahatma Gandhi|Mahatma Gandhi|Mahatma Gandhi
1|ZA|KE GH NG|Nelson Mandela|Nelson Mandela|Nelson Mandela|Nelson Mandela|Nelson Mandela|Нельсон Мандела|纳尔逊·曼德拉|ネルソン・マンデラ|Nelson Mandela|Nelson Mandela|Nelson Mandela
1|GB|US CA AU|Winston Churchill|Winston Churchill|Winston Churchill|Winston Churchill|Winston Churchill|Уинстон Черчилль|温斯顿·丘吉尔|ウィンストン・チャーチル|Winston Churchill|Winston Churchill|Winston Churchill
1|GB|DE NL DK|Queen Victoria|Reine Victoria|Reina Victoria|Rainha Vitória|Regina Vittoria|Королева Виктория|维多利亚女王|ヴィクトリア女王|Kraliçe Victoria|Königin Victoria|Ratu Victoria
1|GB|FR ES NL|Henry VIII|Henri VIII|Enrique VIII|Henrique VIII|Enrico VIII|Генрих VIII|亨利八世|ヘンリー8世|VIII. Henry|Heinrich VIII.|Henry VIII
1|GB|US IE NZ|Margaret Thatcher|Margaret Thatcher|Margaret Thatcher|Margaret Thatcher|Margaret Thatcher|Маргарет Тэтчер|玛格丽特·撒切尔|マーガレット・サッチャー|Margaret Thatcher|Margaret Thatcher|Margaret Thatcher
1|MN|KR JP IR|Genghis Khan|Gengis Khan|Gengis Kan|Gengis Khan|Gengis Khan|Чингисхан|成吉思汗|チンギス・ハン|Cengiz Han|Dschingis Khan|Jenghis Khan
1|RU|PL SE AT|Catherine the Great|Catherine la Grande|Catalina la Grande|Catarina, a Grande|Caterina la Grande|Екатерина Великая|叶卡捷琳娜大帝|エカチェリーナ2世|Büyük Katerina|Katharina die Große|Yekaterina yang Agung
1|TR|GR IR EG|Mustafa Kemal Atatürk|Mustafa Kemal Atatürk|Mustafa Kemal Atatürk|Mustafa Kemal Atatürk|Mustafa Kemal Atatürk|Мустафа Кемаль Ататюрк|穆斯塔法·凯末尔·阿塔图尔克|ムスタファ・ケマル・アタテュルク|Mustafa Kemal Atatürk|Mustafa Kemal Atatürk|Mustafa Kemal Atatürk
1|US|GB CA NL|Franklin D. Roosevelt|Franklin D. Roosevelt|Franklin D. Roosevelt|Franklin D. Roosevelt|Franklin D. Roosevelt|Франклин Д. Рузвельт|富兰克林·D·罗斯福|フランクリン・ルーズベルト|Franklin D. Roosevelt|Franklin D. Roosevelt|Franklin D. Roosevelt
1|VE|AR CL MX|Simón Bolívar|Simón Bolívar|Simón Bolívar|Simón Bolívar|Simón Bolívar|Симон Боливар|西蒙·玻利瓦尔|シモン・ボリバル|Simón Bolívar|Simón Bolívar|Simón Bolívar
2|DE|AT NL PL|Otto von Bismarck|Otto von Bismarck|Otto von Bismarck|Otto von Bismarck|Otto von Bismarck|Отто фон Бисмарк|奥托·冯·俾斯麦|オットー・フォン・ビスマルク|Otto von Bismarck|Otto von Bismarck|Otto von Bismarck
2|IT|ES GR PT|Giuseppe Garibaldi|Giuseppe Garibaldi|Giuseppe Garibaldi|Giuseppe Garibaldi|Giuseppe Garibaldi|Джузеппе Гарибальди|朱塞佩·加里波第|ジュゼッペ・ガリバルディ|Giuseppe Garibaldi|Giuseppe Garibaldi|Giuseppe Garibaldi
2|ZA|KE NG ET|Shaka Zulu|Chaka Zoulou|Shaka Zulú|Shaka Zulu|Shaka Zulu|Чака Зулу|祖鲁王恰卡|シャカ・ズールー|Şaka Zulu|Shaka Zulu|Shaka Zulu
2|IN|BD LK MY|Indira Gandhi|Indira Gandhi|Indira Gandhi|Indira Gandhi|Indira Gandhi|Индира Ганди|英迪拉·甘地|インディラ・ガンディー|İndira Gandhi|Indira Gandhi|Indira Gandhi
2|IN|NP ID TH|Jawaharlal Nehru|Jawaharlal Nehru|Jawaharlal Nehru|Jawaharlal Nehru|Jawaharlal Nehru|Джавахарлал Неру|贾瓦哈拉尔·尼赫鲁|ジャワハルラール・ネルー|Cevahirlal Nehru|Jawaharlal Nehru|Jawaharlal Nehru
2|CN|KR JP VN|Qin Shi Huang|Qin Shi Huang|Qin Shi Huang|Qin Shi Huang|Qin Shi Huang|Цинь Шихуанди|秦始皇|始皇帝|Qin Shi Huang|Qin Shihuangdi|Qin Shi Huang
2|GB|NL FR SE|Elizabeth I|Élisabeth Ire|Isabel I (Elizabeth I)|Elizabeth I|Elisabetta I|Елизавета I|伊丽莎白一世|エリザベス1世|I. Elizabeth|Elisabeth I.|Elizabeth I
2|RU|DE PL FI|Tsar Nicholas II|Tsar Nicolas II|Zar Nicolás II|Czar Nicolau II|Zar Nicola II|Царь Николай II|沙皇尼古拉二世|皇帝ニコライ2世|Çar II. Nikolay|Zar Nikolaus II.|Tsar Nikolai II
2|GR|IT TR EG|Pericles|Périclès|Pericles|Péricles|Pericle|Перикл|伯里克利|ペリクレス|Perikles|Perikles|Perikles
2|IR|IN GR EG|Cyrus the Great|Cyrus le Grand|Ciro el Grande|Ciro, o Grande|Ciro il Grande|Кир Великий|居鲁士大帝|キュロス大王|Büyük Kiros|Kyros der Große|Koresh yang Agung
2|EG|SD GR ET|Hatshepsut|Hatchepsout|Hatshepsut|Hatshepsut|Hatshepsut|Хатшепсут|哈特谢普苏特|ハトシェプスト|Hatşepsut|Hatschepsut|Hatshepsut
2|VN|TH KR PH|Ho Chi Minh|Hô Chi Minh|Ho Chi Minh|Ho Chi Minh|Ho Chi Minh|Хо Ши Мин|胡志明|ホー・チ・ミン|Ho Şi Minh|Ho Chi Minh|Ho Chi Minh
2|AR|MX VE BR|José de San Martín|José de San Martín|José de San Martín|José de San Martín|José de San Martín|Хосе де Сан-Мартин|何塞·德·圣马丁|ホセ・デ・サン＝マルティン|José de San Martín|José de San Martín|José de San Martín
3|IN|IR LK MM|Emperor Ashoka|Empereur Ashoka|Emperador Ashoka|Imperador Ashoka|Imperatore Ashoka|Император Ашока|阿育王|アショーカ王|İmparator Aşoka|Kaiser Ashoka|Kaisar Ashoka
3|GH|NG KE SN|Kwame Nkrumah|Kwame Nkrumah|Kwame Nkrumah|Kwame Nkrumah|Kwame Nkrumah|Кваме Нкрума|克瓦米·恩克鲁玛|クワメ・エンクルマ|Kwame Nkrumah|Kwame Nkrumah|Kwame Nkrumah
3|GH|ET ZA AO|Yaa Asantewaa|Yaa Asantewaa|Yaa Asantewaa|Yaa Asantewaa|Yaa Asantewaa|Яа Асантева|雅阿·阿散蒂娃|ヤァ・アサンテワァ|Yaa Asantewaa|Yaa Asantewaa|Yaa Asantewaa
3|ML|MA NG ET|Mansa Musa|Mansa Moussa|Mansa Musa|Mansa Musa|Mansa Musa|Манса Муса|曼萨·穆萨|マンサ・ムーサ|Mansa Musa|Mansa Musa|Mansa Musa
3|AO|GH ET SN|Queen Njinga|Reine Njinga|Reina Nzinga|Rainha Njinga|Regina Nzinga|Королева Нзинга|恩津加女王|女王ンジンガ|Kraliçe Njinga|Königin Njinga|Ratu Njinga
3|LK|IN BD NP|Sirimavo Bandaranaike|Sirimavo Bandaranaike|Sirimavo Bandaranaike|Sirimavo Bandaranaike|Sirimavo Bandaranaike|Сиримаво Бандаранаике|西丽玛沃·班达拉奈克|シリマヴォ・バンダラナイケ|Sirimavo Bandaranaike|Sirimavo Bandaranaike|Sirimavo Bandaranaike""".split('\n')
def make(theme, rows):
    out, seen = [], [0] * 4
    for lv, g, bad, q, src in rows:
        pos = [3, 1, 0, 2][len(out) % 4]; o = bad[:pos] + [g] + bad[pos:]; seen[pos] += 1
        assert len(bad) == 3 and len(set(o)) == 4 and all(c in C for c in o), (q['en'], o)
        out.append(dict(theme=theme, question=q['en'], options=[C[c]['en'] for c in o], answer=pos, level=lv, source=src, i18n={l: dict(question=q[l], options=[C[c][l] for c in o]) for l in L}))
    assert len({q['question'] for q in out}) == len(out)
    print(theme, len(out), 'niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], 'places', seen); return out
PLUR = ('the ruins of', 'the rock-hewn', 'the monasteries', 'the pyramids', 'the trulli', 'Tacos', 'Köttbullar')
def en_plural(q):
    if any(w in q['en'] for w in PLUR): q['en'] = q['en'].replace('In which country is ', 'In which country are ').replace(' is a national dish', ' are a national dish')
    return q
def named(T, x): return en_plural(_named(T, x))
def _named(T, x): return {l: (lambda s: s[0].upper() + s[1:])(T[l].replace('{}', x[l])) for l in A}
BRIT = {'Cleopatra', 'George Washington', 'Napoleon Bonaparte', 'Simón Bolívar', 'Giuseppe Garibaldi', 'Abraham Lincoln', 'Otto von Bismarck', 'Queen Victoria', 'Mahatma Gandhi', 'Winston Churchill', 'Mustafa Kemal Atatürk', 'Franklin D. Roosevelt', 'Jawaharlal Nehru', 'Ho Chi Minh', 'Charles de Gaulle'}
food, hist = [], []
for r in D:
    lv, g, b, en, ru, zh, ja, more = r.split('|'); x = {l: en for l in A}; x.update(ru=ru, zh=zh, ja=ja)
    for kv in filter(None, more.split(';')): k, v = kv.split('='); assert k in L; x[k] = v
    food.append((int(lv), g, b.split(), named(DISH, x), 'World Population Review, National dishes' if en == 'Paella' else 'Wikipedia, National dish'))
for r in E:
    lv, g, b, n, k = r.split('|'); x = Z(KIND[k]); food.append((int(lv), g, b.split(), {l: EU[l].replace('{n}', n).replace('{x}', x[l]) for l in A}, 'EU protected food names (PDO, PGI)'))
for rows, T, src in ((S, SITE, 'UNESCO World Heritage List'), (H, FIG, '')):
    for r in rows:
        lv, g, b, *t = r.split('|'); assert len(t) == 11, (len(t), r); hist.append((int(lv), g, b.split(), named(T, dict(zip(A, t))), src or ('The Britannica Guide to the World’s Most Influential People' if t[0] in BRIT else 'We Are Teachers, 65 world leaders')))
for p, rows, th in ((sys.argv[1], food, 'food'), (sys.argv[2], hist, 'history')): json.dump(add_langs(make(th, rows)), open(p, 'w'), ensure_ascii=False, indent=0)
