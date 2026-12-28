"""Lot 18 (28 déc. 2026, demande de Clem : patrimoine et géographie physique) : premier lot écrit directement en treize langues.
Usage : python3 scripts/quiz/lot_018.py data/seeds/quiz/lot-018.json
Patrimoine (thème history) : biens de la Liste du patrimoine mondial ; le pays de chaque bien a été relu le 28 déc. 2026 sur whc.unesco.org/en/list
(biens d'un seul État, aucun bien transfrontalier). Géographie physique (thème geography) : lieux de Natural Earth (domaine public), pays recalculé en
croisant le lieu avec les frontières ; seuls les lieux situés à 100 % dans un pays sont retenus (déjà dans les lots 1 et 2, donc absents : Atacama, Fuji, Kosciuszko, Baïkal, Sumatra, Sicile ; écartés : Cervin, mont Blanc, Zugspitze, lac de Côme,
chutes Victoria, Kalahari, Terre de Feu…).
Règles reprises des lots précédents : le nom est placé avant deux-points (ni article ni accord) ; une mauvaise réponse ne doit pas pouvoir se défendre
(jamais la Grèce pour Éphèse ou Troie, le Kenya pour le Serengeti, l'Irlande pour la Chaussée des Géants, Chypre pour l'Olympe, les États-Unis pour le mont Logan,
l'Argentine pour le cap Horn, l'Arménie ou l'Iran pour le lac de Van, le Soudan pour Abou Simbel, l'Indonésie pour le Kinabalu) ;
écartés car le nom donne la réponse dans plusieurs langues : Grande Muraille, Grand Zimbabwe, lac Nicaragua ; Carthagène (homonyme en Espagne).
Noms de pays : ceux du navigateur (lot_018_countries.json, produit par Intl.DisplayNames). Non relu par un locuteur natif."""
import json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id', 'el', 'pl']; L = A[1:]
C = json.load(open(os.path.join(HERE, 'lot_018_countries.json')))
random.seed(20261228 + 18)
T = dict(zip(A, 'In which country {v} {}?|{} : dans quel pays se trouve ce site ?|{}: ¿en qué país está este lugar?|{}: em que país fica este lugar?|{}: in quale paese si trova questo sito?|{}: в какой стране находится это место?|{}位于哪个国家？|{}はどの国にある？|{}: Burası hangi ülkededir?|{}: In welchem Land liegt dieser Ort?|{}: di negara mana tempat ini berada?|{}: σε ποια χώρα βρίσκεται αυτό το μέρος;|{}: w którym kraju znajduje się to miejsce?'.split('|')))
# niveau | pays | autres pays | pluriel (anglais) | nom en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
HERITAGE = '''1|GR|IT TR EG|0|the Acropolis of Athens|L’Acropole d’Athènes|La Acrópolis de Atenas|A Acrópole de Atenas|L’Acropoli di Atene|Афинский акрополь|雅典卫城|アテネのアクロポリス|Atina Akropolisi|Die Akropolis von Athen|Akropolis Athena|Η Ακρόπολη των Αθηνών|Akropol ateński
2|ES|MA PT IT|0|the Alhambra|L’Alhambra|La Alhambra|A Alhambra|L’Alhambra|Альгамбра|阿尔罕布拉宫|アルハンブラ宮殿|Elhamra Sarayı|Die Alhambra|Alhambra|Η Αλάμπρα|Alhambra
1|FR|BE AT IT|0|the Palace of Versailles|Le château de Versailles|El palacio de Versalles|O Palácio de Versalhes|La reggia di Versailles|Версальский дворец|凡尔赛宫|ヴェルサイユ宮殿|Versay Sarayı|Das Schloss Versailles|Istana Versailles|Το Ανάκτορο των Βερσαλλιών|Pałac wersalski
1|AU|NZ ID FJ|0|the Great Barrier Reef|La Grande Barrière de corail|La Gran Barrera de Coral|A Grande Barreira de Coral|La Grande barriera corallina|Большой Барьерный риф|大堡礁|グレート・バリア・リーフ|Büyük Set Resifi|Das Great Barrier Reef|Karang Penghalang Besar|Ο Μεγάλος Κοραλλιογενής Ύφαλος|Wielka Rafa Koralowa
2|EC|PE CL MX|1|the Galápagos Islands|Les îles Galápagos|Las islas Galápagos|As Ilhas Galápagos|Le isole Galápagos|Галапагосские острова|加拉帕戈斯群岛|ガラパゴス諸島|Galápagos Adaları|Die Galapagosinseln|Kepulauan Galápagos|Τα νησιά Γκαλάπαγκος|Wyspy Galapagos
2|TZ|ZA NA ET|0|Serengeti National Park|Le parc national du Serengeti|El parque nacional Serengueti|O Parque Nacional do Serengeti|Il parco nazionale del Serengeti|Национальный парк Серенгети|塞伦盖蒂国家公园|セレンゲティ国立公園|Serengeti Millî Parkı|Der Serengeti-Nationalpark|Taman Nasional Serengeti|Το Εθνικό Πάρκο Σερενγκέτι|Park Narodowy Serengeti
1|US|CA AU NZ|0|Yellowstone National Park|Le parc national de Yellowstone|El parque nacional de Yellowstone|O Parque Nacional de Yellowstone|Il parco nazionale di Yellowstone|Йеллоустонский национальный парк|黄石国家公园|イエローストーン国立公園|Yellowstone Millî Parkı|Der Yellowstone-Nationalpark|Taman Nasional Yellowstone|Το Εθνικό Πάρκο Γέλοουστοουν|Park Narodowy Yellowstone
1|US|MX AU ZA|0|the Grand Canyon|Le Grand Canyon|El Gran Cañón|O Grand Canyon|Il Grand Canyon|Большой каньон|大峡谷（Grand Canyon）|グランド・キャニオン|Büyük Kanyon|Der Grand Canyon|Grand Canyon|Το Γκραντ Κάνιον|Wielki Kanion
2|VN|TH PH MY|0|Ha Long Bay|La baie d’Along|La bahía de Ha Long|A Baía de Ha Long|La baia di Ha Long|Бухта Халонг|下龙湾|ハロン湾|Ha Long Körfezi|Die Halong-Bucht|Teluk Ha Long|Ο κόλπος Χα Λονγκ|Zatoka Ha Long
1|CN|JP KR VN|0|the Forbidden City|La Cité interdite|La Ciudad Prohibida|A Cidade Proibida|La Città Proibita|Запретный город|紫禁城|紫禁城|Yasak Şehir|Die Verbotene Stadt|Kota Terlarang|Η Απαγορευμένη Πόλη|Zakazane Miasto
2|CN|JP IN KR|0|the Terracotta Army|L’armée de terre cuite|Los guerreros de terracota|O Exército de Terracota|L’Esercito di terracotta|Терракотовая армия|兵马俑|兵馬俑|Terracotta Ordusu|Die Terrakotta-Armee|Pasukan Terakota|Ο Πήλινος Στρατός|Terakotowa Armia
2|JP|CN KR TH|0|Himeji Castle|Le château de Himeji|El castillo de Himeji|O Castelo de Himeji|Il castello di Himeji|Замок Химэдзи|姬路城|姫路城|Himeji Kalesi|Die Burg Himeji|Kastel Himeji|Το κάστρο Χιμέτζι|Zamek Himeji
2|IR|IQ EG TR|0|Persepolis|Persépolis|Persépolis|Persépolis|Persepoli|Персеполь|波斯波利斯|ペルセポリス|Persepolis|Persepolis|Persepolis|Η Περσέπολη|Persepolis
2|EG|LY JO TN|1|the temples of Abu Simbel|Les temples d’Abou Simbel|Los templos de Abu Simbel|Os templos de Abu Simbel|I templi di Abu Simbel|Храмы Абу-Симбела|阿布辛贝神庙|アブ・シンベル神殿|Abu Simbel Tapınakları|Die Tempel von Abu Simbel|Kuil Abu Simbel|Οι ναοί του Αμπού Σιμπέλ|Świątynie Abu Simbel
2|ML|NE SN TD|0|Timbuktu|Tombouctou|Tombuctú|Timbuktu|Timbuctù|Тимбукту|廷巴克图|トンブクトゥ|Timbuktu|Timbuktu|Timbuktu|Το Τιμπουκτού|Timbuktu
2|ZA|AU KE GB|0|Robben Island|Robben Island|La isla Robben|A Ilha Robben|Robben Island|Остров Роббен|罗本岛|ロベン島|Robben Adası|Robben Island|Pulau Robben|Το νησί Ρόμπεν|Wyspa Robben
2|CL|PE NZ EC|0|Easter Island|L’île de Pâques|La isla de Pascua|A Ilha de Páscoa|L’Isola di Pasqua|Остров Пасхи|复活节岛|イースター島|Paskalya Adası|Die Osterinsel|Pulau Paskah|Το Νησί του Πάσχα|Wyspa Wielkanocna
3|GT|PE CO CU|0|the Maya city of Tikal|La cité maya de Tikal|La ciudad maya de Tikal|A cidade maia de Tikal|La città maya di Tikal|Город майя Тикаль|蒂卡尔玛雅古城|マヤ遺跡ティカル|Maya kenti Tikal|Die Maya-Stadt Tikal|Kota Maya Tikal|Η πόλη των Μάγια Τικάλ|Miasto Majów Tikal
1|CZ|AT HU PL|0|the historic centre of Prague|Le centre historique de Prague|El centro histórico de Praga|O centro histórico de Praga|Il centro storico di Praga|Исторический центр Праги|布拉格历史中心|プラハ歴史地区|Prag’ın tarihî merkezi|Das historische Zentrum von Prag|Pusat bersejarah Praha|Το ιστορικό κέντρο της Πράγας|Historyczne centrum Pragi
2|HR|GR IT SI|0|the old city of Dubrovnik|La vieille ville de Dubrovnik|La ciudad vieja de Dubrovnik|A cidade velha de Dubrovnik|La città vecchia di Dubrovnik|Старый город Дубровника|杜布罗夫尼克古城|ドゥブロヴニク旧市街|Dubrovnik’in eski şehri|Die Altstadt von Dubrovnik|Kota tua Dubrovnik|Η παλιά πόλη του Ντουμπρόβνικ|Stare miasto w Dubrowniku
1|DE|AT NL BE|0|Cologne Cathedral|La cathédrale de Cologne|La catedral de Colonia|A Catedral de Colônia|Il duomo di Colonia|Кёльнский собор|科隆大教堂|ケルン大聖堂|Köln Katedrali|Der Kölner Dom|Katedral Köln|Ο καθεδρικός ναός της Κολωνίας|Katedra w Kolonii
2|AT|DE CH HU|0|Schönbrunn Palace|Le château de Schönbrunn|El palacio de Schönbrunn|O Palácio de Schönbrunn|Il castello di Schönbrunn|Дворец Шёнбрунн|美泉宫|シェーンブルン宮殿|Schönbrunn Sarayı|Schloss Schönbrunn|Istana Schönbrunn|Το ανάκτορο Σένμπρουν|Pałac Schönbrunn
1|RU|PL FI TR|0|the Kremlin and Red Square|Le Kremlin et la place Rouge|El Kremlin y la Plaza Roja|O Kremlin e a Praça Vermelha|Il Cremlino e la Piazza Rossa|Московский Кремль и Красная площадь|克里姆林宫和红场|クレムリンと赤の広場|Kremlin ve Kızıl Meydan|Der Kreml und der Rote Platz|Kremlin dan Lapangan Merah|Το Κρεμλίνο και η Κόκκινη Πλατεία|Kreml i plac Czerwony
1|AU|NZ GB CA|0|the Sydney Opera House|L’opéra de Sydney|La Ópera de Sídney|A Ópera de Sydney|Il Teatro dell’Opera di Sydney|Сиднейский оперный театр|悉尼歌剧院|シドニー・オペラハウス|Sidney Opera Binası|Das Opernhaus Sydney|Gedung Opera Sydney|Η Όπερα του Σίδνεϊ|Opera w Sydney
3|LK|TH NP MM|0|the rock fortress of Sigiriya|La forteresse rocheuse de Sigiriya|La fortaleza de roca de Sigiriya|A fortaleza de rocha de Sigiriya|La fortezza rupestre di Sigiriya|Скальная крепость Сигирия|锡吉里耶古城|シーギリヤの古代都市|Sigiriya kaya kalesi|Die Felsenfestung Sigiriya|Benteng batu Sigiriya|Το βραχώδες φρούριο Σιγκιρίγια|Skalna twierdza Sigirija
3|MM|TH KH IN|1|the temples of Bagan|Les temples de Bagan|Los templos de Bagan|Os templos de Bagan|I templi di Bagan|Храмы Багана|蒲甘佛塔群|バガンの仏教遺跡|Bagan tapınakları|Die Tempel von Bagan|Candi-candi Bagan|Οι ναοί του Μπαγκάν|Świątynie w Paganie (Bagan)
2|UZ|KZ MN TR|0|Samarkand|Samarcande|Samarcanda|Samarcanda|Samarcanda|Самарканд|撒马尔罕|サマルカンド|Semerkant|Samarkand|Samarkand|Η Σαμαρκάνδη|Samarkanda
3|LY|EG GR ES|0|the Roman city of Leptis Magna|La cité romaine de Leptis Magna|La ciudad romana de Leptis Magna|A cidade romana de Léptis Magna|La città romana di Leptis Magna|Римский город Лептис-Магна|大莱普提斯古罗马城|古代ローマ都市レプティス・マグナ|Roma kenti Leptis Magna|Die römische Stadt Leptis Magna|Kota Romawi Leptis Magna|Η ρωμαϊκή πόλη Λέπτις Μάγκνα|Rzymskie miasto Leptis Magna
2|TN|EG GR ES|1|the ruins of Carthage|Les ruines de Carthage|Las ruinas de Cartago|As ruínas de Cartago|Le rovine di Cartagine|Руины Карфагена|迦太基遗址|カルタゴ遺跡|Kartaca harabeleri|Die Ruinen von Karthago|Reruntuhan Kartago|Τα ερείπια της Καρχηδόνας|Ruiny Kartaginy
2|TR|EG IT IR|1|the ruins of Ephesus|Les ruines d’Éphèse|Las ruinas de Éfeso|As ruínas de Éfeso|Le rovine di Efeso|Руины Эфеса|以弗所遗址|エフェソス遺跡|Efes harabeleri|Die Ruinen von Ephesos|Reruntuhan Efesus|Τα ερείπια της Εφέσου|Ruiny Efezu
2|ID|MY PH AU|0|Komodo National Park|Le parc national de Komodo|El parque nacional de Komodo|O Parque Nacional de Komodo|Il parco nazionale di Komodo|Национальный парк Комодо|科莫多国家公园|コモド国立公園|Komodo Millî Parkı|Der Komodo-Nationalpark|Taman Nasional Komodo|Το Εθνικό Πάρκο Κομόντο|Park Narodowy Komodo
3|LA|TH VN MM|0|the town of Luang Prabang|La ville de Luang Prabang|La ciudad de Luang Prabang|A cidade de Luang Prabang|La città di Luang Prabang|Город Луангпхабанг|琅勃拉邦古城|ルアンパバーンの町|Luang Prabang kenti|Die Stadt Luang Prabang|Kota Luang Prabang|Η πόλη Λουάνγκ Πραμπάνγκ|Miasto Luang Prabang
2|TZ|KE MZ MG|0|the Stone Town of Zanzibar|La ville de pierre de Zanzibar|La Ciudad de Piedra de Zanzíbar|A Cidade de Pedra de Zanzibar|La Città di Pietra di Zanzibar|Каменный город Занзибара|桑给巴尔石头城|ザンジバルのストーン・タウン|Zanzibar Taş Şehri|Die Steinstadt von Sansibar|Kota Batu Zanzibar|Η Πέτρινη Πόλη της Ζανζιβάρης|Kamienne Miasto na Zanzibarze
2|GR|IT EG ES|0|the sanctuary of Delphi|Le sanctuaire de Delphes|El santuario de Delfos|O santuário de Delfos|Il santuario di Delfi|Святилище в Дельфах|德尔斐遗址|デルフィの遺跡|Delfi kutsal alanı|Das Heiligtum von Delphi|Situs suci Delfi|Το ιερό των Δελφών|Sanktuarium w Delfach
2|PL|CZ AT HU|0|the Wieliczka Salt Mine|La mine de sel de Wieliczka|Las minas de sal de Wieliczka|A mina de sal de Wieliczka|La miniera di sale di Wieliczka|Соляная шахта в Величке|维利奇卡盐矿|ヴィエリチカ岩塩坑|Wieliczka Tuz Madeni|Das Salzbergwerk Wieliczka|Tambang Garam Wieliczka|Το αλατωρυχείο της Βιελίτσκα|Kopalnia soli w Wieliczce
2|TR|IR EG IT|1|the travertine terraces of Pamukkale|Les terrasses de travertin de Pamukkale|Las terrazas de travertino de Pamukkale|Os terraços de travertino de Pamukkale|Le terrazze di travertino di Pamukkale|Травертиновые террасы Памуккале|棉花堡|パムッカレの石灰棚|Pamukkale travertenleri|Die Travertinterrassen von Pamukkale|Teras travertin Pamukkale|Οι τραβερτίνες του Παμούκαλε|Trawertynowe tarasy Pamukkale
2|TR|IT EG IR|1|the ruins of Troy|Les ruines de Troie|Las ruinas de Troya|As ruínas de Troia|Le rovine di Troia|Руины Трои|特洛伊遗址|トロイ遺跡|Truva harabeleri|Die Ruinen von Troja|Reruntuhan Troya|Τα ερείπια της Τροίας|Ruiny Troi
2|GB|IS NO CA|0|the Giant’s Causeway|La Chaussée des Géants|La Calzada del Gigante|A Calçada dos Gigantes|Il Selciato del Gigante|Дорога гигантов|巨人堤道|ジャイアンツ・コーズウェー|Devler Kaldırımı|Der Giant’s Causeway|Giant’s Causeway|Το Μονοπάτι του Γίγαντα|Grobla Olbrzyma
2|BE|FR DK CH|0|the historic centre of Bruges|Le centre historique de Bruges|El centro histórico de Brujas|O centro histórico de Bruges|Il centro storico di Bruges|Исторический центр Брюгге|布鲁日历史中心|ブルッヘ歴史地区|Brugge’ün tarihî merkezi|Das historische Zentrum von Brügge|Pusat bersejarah Brugge|Το ιστορικό κέντρο της Μπριζ|Historyczne centrum Brugii
1|IT|ES GR FR|0|the Leaning Tower of Pisa|La tour de Pise|La torre de Pisa|A Torre de Pisa|La torre di Pisa|Пизанская башня|比萨斜塔|ピサの斜塔|Pisa Kulesi|Der Schiefe Turm von Pisa|Menara Pisa|Ο Πύργος της Πίζας|Krzywa Wieża w Pizie
2|KR|JP CN PH|0|Jeju Island|L’île de Jeju|La isla de Jeju|A Ilha de Jeju|L’isola di Jeju|Остров Чеджудо|济州岛|済州島|Jeju Adası|Die Insel Jeju|Pulau Jeju|Το νησί Τζετζού|Wyspa Czedżu
2|HR|SI AT CH|1|the Plitvice Lakes|Les lacs de Plitvice|Los lagos de Plitvice|Os Lagos de Plitvice|I laghi di Plitvice|Плитвицкие озёра|普利特维采湖群|プリトヴィツェ湖群|Plitvice Gölleri|Die Plitvicer Seen|Danau Plitvice|Οι λίμνες Πλίτβιτσε|Jeziora Plitwickie'''
PLACES = '''3|KZ|MN UZ IR|0|Lake Balkhash|Le lac Balkhach|El lago Baljash|O lago Balkhash|Il lago Balqaš|Озеро Балхаш|巴尔喀什湖|バルハシ湖|Balkaş Gölü|Der Balchaschsee|Danau Balkhash|Η λίμνη Μπαλκάς|Jezioro Bałchasz
3|PE|CL CO MX|0|Mount Huascarán|Le Huascarán|El nevado Huascarán|O Nevado Huascarán|Il Huascarán|Гора Уаскаран|瓦斯卡兰山|ワスカラン山|Huascarán Dağı|Der Huascarán|Gunung Huascarán|Το όρος Ουασκαράν|Góra Huascarán
3|CA|GB NO NZ|0|Mount Logan|Le mont Logan|El monte Logan|O Monte Logan|Il monte Logan|Гора Логан|洛根山|ローガン山|Logan Dağı|Der Mount Logan|Gunung Logan|Το όρος Λόγκαν|Góra Logan
3|FI|SE NO EE|0|Lake Saimaa|Le lac Saimaa|El lago Saimaa|O lago Saimaa|Il lago Saimaa|Озеро Сайма|塞马湖|サイマー湖|Saimaa Gölü|Der Saimaa-See|Danau Saimaa|Η λίμνη Σάιμαα|Jezioro Saimaa
3|ID|MY PH AU|0|Puncak Jaya (Carstensz Pyramid)|Le Puncak Jaya (pyramide Carstensz)|El Puncak Jaya (pirámide de Carstensz)|O Puncak Jaya (Pirâmide Carstensz)|Il Puncak Jaya (Piramide Carstensz)|Гора Пунчак-Джая|查亚峰|プンチャック・ジャヤ|Puncak Jaya (Carstensz Piramidi)|Der Puncak Jaya (Carstensz-Pyramide)|Puncak Jaya (Piramida Carstensz)|Το Πουντσάκ Τζάγια|Puncak Jaya (Piramida Carstensza)
3|RU|EE SE KZ|0|Lake Onega|Le lac Onega|El lago Onega|O lago Onega|Il lago Onega|Онежское озеро|奥涅加湖|オネガ湖|Onega Gölü|Der Onegasee|Danau Onega|Η λίμνη Ονέγκα|Jezioro Onega
3|CN|MN KZ IR|0|the Taklamakan Desert|Le désert du Taklamakan|El desierto de Taklamakán|O deserto de Taklamakan|Il deserto del Taklamakan|Пустыня Такла-Макан|塔克拉玛干沙漠|タクラマカン砂漠|Taklamakan Çölü|Die Taklamakan-Wüste|Gurun Taklamakan|Η έρημος Τακλαμακάν|Pustynia Takla Makan
3|AU|US ZA CA|0|the Simpson Desert|Le désert de Simpson|El desierto de Simpson|O deserto de Simpson|Il deserto di Simpson|Пустыня Симпсон|辛普森沙漠|シンプソン砂漠|Simpson Çölü|Die Simpsonwüste|Gurun Simpson|Η έρημος Σίμπσον|Pustynia Simpsona
2|BO|MX EC PY|0|the Salar de Uyuni salt flat|Le désert de sel d’Uyuni|El salar de Uyuni|O Salar de Uyuni|Il Salar de Uyuni|Солончак Уюни|乌尤尼盐沼|ウユニ塩湖|Uyuni Tuz Gölü|Der Salzsee Salar de Uyuni|Dataran garam Salar de Uyuni|Η αλυκή Σαλάρ ντε Ουγιούνι|Solnisko Salar de Uyuni
1|US|MX AU ZA|0|Death Valley|La vallée de la Mort|El Valle de la Muerte|O Vale da Morte|La Valle della Morte|Долина Смерти|死亡谷|デスバレー|Ölüm Vadisi|Das Death Valley|Death Valley (Lembah Kematian)|Η Κοιλάδα του Θανάτου|Dolina Śmierci
2|US|CA AU IR|0|the Great Salt Lake|Le Grand Lac Salé|El Gran Lago Salado|O Grande Lago Salgado|Il Gran Lago Salato|Большое Солёное озеро|大盐湖|グレートソルト湖|Büyük Tuz Gölü|Der Große Salzsee|Danau Garam Besar|Η Μεγάλη Αλμυρή Λίμνη|Wielkie Jezioro Słone
2|VE|BR CO AR|0|Angel Falls|Le Salto Ángel|El Salto Ángel|O Salto Ángel|Il Salto Ángel|Водопад Анхель|安赫尔瀑布|エンジェルフォール|Angel Şelalesi|Der Salto Ángel|Air Terjun Angel|Οι καταρράκτες Άνχελ|Wodospad Salto Angel
2|CL|ZA NZ PE|0|Cape Horn|Le cap Horn|El cabo de Hornos|O Cabo Horn|Capo Horn|Мыс Горн|合恩角|ホーン岬|Horn Burnu|Kap Hoorn|Tanjung Horn|Το ακρωτήριο Χορν|Przylądek Horn
1|ZA|NA MZ AU|0|the Cape of Good Hope|Le cap de Bonne-Espérance|El cabo de Buena Esperanza|O Cabo da Boa Esperança|Il Capo di Buona Speranza|Мыс Доброй Надежды|好望角|喜望峰|Ümit Burnu|Das Kap der Guten Hoffnung|Tanjung Harapan|Το ακρωτήριο της Καλής Ελπίδας|Przylądek Dobrej Nadziei
1|IT|GR ES TR|0|Mount Vesuvius|Le Vésuve|El Vesubio|O Vesúvio|Il Vesuvio|Вулкан Везувий|维苏威火山|ヴェスヴィオ山|Vezüv Yanardağı|Der Vesuv|Gunung Vesuvius|Ο Βεζούβιος|Wezuwiusz
1|GR|IT BG RS|0|Mount Olympus|Le mont Olympe|El monte Olimpo|O Monte Olimpo|Il monte Olimpo|Гора Олимп|奥林匹斯山|オリンポス山|Olimpos Dağı|Der Olymp|Gunung Olimpus|Ο Όλυμπος|Olimp
2|NZ|AU JP CL|0|Aoraki / Mount Cook|L’Aoraki / mont Cook|El Aoraki / monte Cook|O Aoraki / Monte Cook|L’Aoraki / Monte Cook|Гора Кука (Аораки)|库克山（奥拉基）|アオラキ／マウント・クック|Aoraki / Cook Dağı|Der Aoraki / Mount Cook|Aoraki / Gunung Cook|Το Αοράκι / όρος Κουκ|Aoraki / Góra Cooka
1|AU|ZA US NZ|0|Uluru (Ayers Rock)|Uluru (Ayers Rock)|Uluru (Ayers Rock)|Uluru (Ayers Rock)|Uluru (Ayers Rock)|Улуру (Айерс-Рок)|乌鲁鲁（艾尔斯岩）|ウルル（エアーズロック）|Uluru (Ayers Kayası)|Der Uluru (Ayers Rock)|Uluru (Ayers Rock)|Το Ουλουρού (Ayers Rock)|Uluru (Ayers Rock)
3|MY|TH PH VN|0|Mount Kinabalu|Le mont Kinabalu|El monte Kinabalu|O Monte Kinabalu|Il monte Kinabalu|Гора Кинабалу|京那巴鲁山|キナバル山|Kinabalu Dağı|Der Kinabalu|Gunung Kinabalu|Το όρος Κιναμπάλου|Góra Kinabalu
3|PH|ID JP MY|0|Mount Pinatubo|Le Pinatubo|El monte Pinatubo|O Monte Pinatubo|Il Pinatubo|Вулкан Пинатубо|皮纳图博火山|ピナトゥボ山|Pinatubo Yanardağı|Der Pinatubo|Gunung Pinatubo|Το ηφαίστειο Πινατούμπο|Wulkan Pinatubo
3|IR|IQ AF TR|0|Mount Damavand|Le mont Damavand|El monte Damavand|O Monte Damavand|Il monte Damavand|Гора Демавенд|达马万德山|ダマーヴァンド山|Demavend Dağı|Der Damavand|Gunung Damavand|Το όρος Νταμαβάντ|Góra Demawend
3|MA|DZ TN EG|0|Mount Toubkal|Le djebel Toubkal|El monte Tubqal|O Monte Toubkal|Il monte Toubkal|Гора Тубкаль|图卜卡勒山|ツブカル山|Tubkal Dağı|Der Toubkal|Gunung Toubkal|Το όρος Τουμπκάλ|Góra Tubkal
3|SI|SK HR CH|0|Mount Triglav|Le Triglav|El monte Triglav|O Monte Triglav|Il monte Tricorno (Triglav)|Гора Триглав|特里格拉夫峰|トリグラウ山|Triglav Dağı|Der Triglav|Gunung Triglav|Το όρος Τρίγκλαβ|Góra Triglav
3|EC|PE CO BO|0|the Chimborazo volcano|Le volcan Chimborazo|El volcán Chimborazo|O vulcão Chimborazo|Il vulcano Chimborazo|Вулкан Чимборасо|钦博拉索山|チンボラソ山|Chimborazo Yanardağı|Der Vulkan Chimborazo|Gunung Chimborazo|Το ηφαίστειο Τσιμποράσο|Wulkan Chimborazo
2|US|NZ JP ID|0|the Mauna Kea volcano|Le volcan Mauna Kea|El volcán Mauna Kea|O vulcão Mauna Kea|Il vulcano Mauna Kea|Вулкан Мауна-Кеа|冒纳凯阿火山|マウナ・ケア山|Mauna Kea Yanardağı|Der Vulkan Mauna Kea|Gunung Mauna Kea|Το ηφαίστειο Μάουνα Κέα|Wulkan Mauna Kea
3|SE|NO FI DK|0|Lake Vänern|Le lac Vänern|El lago Vänern|O lago Vänern|Il lago Vänern|Озеро Венерн|维纳恩湖|ヴェーネルン湖|Vänern Gölü|Der Vänersee|Danau Vänern|Η λίμνη Βένερν|Jezioro Wener
3|ID|MY PH TH|0|Lake Toba|Le lac Toba|El lago Toba|O lago Toba|Il lago Toba|Озеро Тоба|多巴湖|トバ湖|Toba Gölü|Der Tobasee|Danau Toba|Η λίμνη Τόμπα|Jezioro Toba
2|IT|CH AT FR|0|Lake Garda|Le lac de Garde|El lago de Garda|O lago de Garda|Il lago di Garda|Озеро Гарда|加尔达湖|ガルダ湖|Garda Gölü|Der Gardasee|Danau Garda|Η λίμνη Γκάρντα|Jezioro Garda
3|TR|IQ EG GR|0|Lake Van|Le lac de Van|El lago Van|O lago Van|Il lago di Van|Озеро Ван|凡湖|ヴァン湖|Van Gölü|Der Vansee|Danau Van|Η λίμνη Βαν|Jezioro Wan
2|IS|NO FI CA|0|the Vatnajökull glacier|Le glacier Vatnajökull|El glaciar Vatnajökull|O glaciar Vatnajökull|Il ghiacciaio Vatnajökull|Ледник Ватнайёкюдль|瓦特纳冰原|ヴァトナヨークトル氷河|Vatnajökull Buzulu|Der Gletscher Vatnajökull|Gletser Vatnajökull|Ο παγετώνας Βατναγιέκουλ|Lodowiec Vatnajökull'''
out = []
for rows, theme, src in ((HERITAGE, 'history', 'UNESCO World Heritage List'), (PLACES, 'geography', 'Natural Earth')):
    for r in rows.split('\n'):
        lv, c, others, plural, *names = r.split('|'); assert len(names) == 13, (len(names), r)
        opts = [c] + others.split(); assert len(set(opts)) == 4; random.shuffle(opts)
        q = {l: T[l].replace('{v}', 'are' if plural == '1' else 'is').format(n) for l, n in zip(A, names)}
        for l in A:   # ni le pays réponse ni un de ses mots (plus de 3 lettres) dans l'énoncé
            assert C[c][l].lower() not in q[l].lower(), (l, q[l])
        out.append(dict(theme=theme, question=q['en'], options=[C[o]['en'] for o in opts], answer=opts.index(c), level=int(lv), source=src,
                        i18n={l: {'question': q[l], 'options': [C[o][l] for o in opts]} for l in L}))
old = set()
for n in range(1, 18):
    for q in json.load(open(os.path.join(HERE, '..', '..', 'data', 'seeds', 'quiz', f'lot-{n:03d}.json'))): old.add(q['question'].lower())
assert len({q['question'] for q in out}) == len(out)
for q in out:
    assert q['question'].lower() not in old, q['question']
    assert set(q['i18n']) == set(L) and len(set(q['options'])) == 4
    for l in L: assert len(set(q['i18n'][l]['options'])) == 4 and all(q['i18n'][l]['options']) and '{' not in q['i18n'][l]['question']
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
print(len(out), 'questions ; niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; place de la bonne réponse', [sum(q['answer'] == n for q in out) for n in range(4)],
      '; énoncé le plus long', max(len(q['i18n'][l]['question']) for q in out for l in L))
