"""Lot 22 (28 déc. 2026, demande de Clem : étoffer le thème Arts), 39 questions en treize langues, thème `culture`.
Usage : python3 scripts/quiz/lot_022.py data/seeds/quiz/lot-022.json
10 bâtiments (qui est l'architecte), 6 sculptures (qui est le sculpteur), 14 livres (qui l'a écrit), 9 œuvres musicales (qui l'a composée), dont des œuvres
irlandaises, argentines et brésiliennes (joueurs venus des publications de décembre). Chaque attribution relue le 28 déc. 2026 dans l'introduction de
l'article Wikipédia (anglais) de l'œuvre, nommé dans le champ source. Mauvaises réponses toujours du même art.
Règles : une mauvaise réponse ne doit pas pouvoir se défendre. Jamais Wright pour le Guggenheim de Bilbao (il a dessiné celui de New York), jamais le Bernin
pour le David (il en a sculpté un), jamais Rodin pour Psyché (il a traité le sujet). Titres ambigus précisés (le roman L'Alchimiste de 1988, la nouvelle
La Métamorphose de 1915, l'opéra Le Barbier de Séville de 1816). Pour « Garota de Ipanema », la question porte sur la musique (les paroles sont d'un autre).
Écartés : tour Eiffel (le nom donne la réponse), Centre Pompidou, Villa Savoye et pavillon de Barcelone (deux auteurs), Christ Rédempteur (plusieurs auteurs),
L'Homme qui marche et Le Baiser (deux sculpteurs célèbres), l'Étude révolutionnaire et la Colonne sans fin (page non relue). Non relu par un natif."""
import json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id', 'el', 'pl']; L = A[1:]
Z = lambda s: dict(zip(A, s.split('|')))
T = {'H': Z('{}: who was the architect?|{} : qui en est l’architecte ?|{}: ¿quién fue su arquitecto?|{}: quem foi o arquiteto?|{}: chi ne è l’architetto?|{}: кто архитектор?|{}的建筑师是谁？|{}を設計した建築家は誰？|{}: Mimarı kimdir?|{}: Wer war der Architekt?|{}: siapa arsiteknya?|{}: ποιος ήταν ο αρχιτέκτονας;|{}: kto był architektem?'),
     'S': Z('{}: who was the sculptor?|{} : qui en est le sculpteur ?|{}: ¿quién es su escultor?|{}: quem é o escultor?|{}: chi ne è lo scultore?|{}: кто скульптор?|{}的雕塑家是谁？|{}を制作した彫刻家は誰？|{}: Heykeltıraşı kimdir?|{}: Wer war der Bildhauer?|{}: siapa pematungnya?|{}: ποιος είναι ο γλύπτης;|{}: kto jest rzeźbiarzem?'),
     'M': Z('{}: who composed this work?|{} : qui a composé cette œuvre ?|{}: ¿quién compuso esta obra?|{}: quem compôs esta obra?|{}: chi ha composto quest’opera?|{}: кто написал эту музыку?|{}是谁创作的音乐作品？|{}を作曲したのは誰？|{}: Bu eseri kim besteledi?|{}: Wer komponierte dieses Werk?|{}: siapa penggubah karya ini?|{}: ποιος συνέθεσε αυτό το έργο;|{}: kto skomponował ten utwór?'),
     'W': Z('{}: who wrote this work?|{} : qui a écrit cette œuvre ?|{}: ¿quién escribió esta obra?|{}: quem escreveu esta obra?|{}: chi ha scritto quest’opera?|{}: кто написал это произведение?|{}的作者是谁？|{}の作者は誰？|{}: Bu eseri kim yazdı?|{}: Wer schrieb dieses Werk?|{}: siapa penulis karya ini?|{}: ποιος έγραψε αυτό το έργο;|{}: kto napisał to dzieło?')}
def N(latin, ru, zh, ja, el, **o):
    d = {l: latin for l in A}; d.update(ru=ru, zh=zh, ja=ja, el=el); d.update(o); return d
P = {
 'GAU': N('Antoni Gaudí', 'Антонио Гауди', '安东尼·高迪', 'アントニ・ガウディ', 'Αντόνι Γκαουντί'),
 'UTZ': N('Jørn Utzon', 'Йорн Утзон', '约恩·乌松', 'ヨーン・ウツソン', 'Γιορν Ούτσον'),
 'GEH': N('Frank Gehry', 'Фрэнк Гери', '弗兰克·盖里', 'フランク・ゲーリー', 'Φρανκ Γκέρι'),
 'PEI': N('I. M. Pei', 'Бэй Юймин', '贝聿铭', 'イオ・ミン・ペイ', 'Ι. Μ. Πέι', fr='Ieoh Ming Pei'),
 'WRE': N('Christopher Wren', 'Кристофер Рен', '克里斯托弗·雷恩', 'クリストファー・レン', 'Κρίστοφερ Ρεν'),
 'WRI': N('Frank Lloyd Wright', 'Фрэнк Ллойд Райт', '弗兰克·劳埃德·赖特', 'フランク・ロイド・ライト', 'Φρανκ Λόιντ Ράιτ'),
 'NIE': N('Oscar Niemeyer', 'Оскар Нимейер', '奥斯卡·尼迈耶', 'オスカー・ニーマイヤー', 'Όσκαρ Νιμάγιερ'),
 'BRU': N('Filippo Brunelleschi', 'Филиппо Брунеллески', '菲利波·布鲁内莱斯基', 'フィリッポ・ブルネレスキ', 'Φιλίππο Μπρουνελέσκι'),
 'COR': N('Le Corbusier', 'Ле Корбюзье', '勒·柯布西耶', 'ル・コルビュジエ', 'Λε Κορμπυζιέ'),
 'MIE': N('Ludwig Mies van der Rohe', 'Людвиг Мис ван дер Роэ', '密斯·凡德罗', 'ミース・ファン・デル・ローエ', 'Λούντβιχ Μις φαν ντερ Ρόε'),
 'ROD': N('Auguste Rodin', 'Огюст Роден', '奥古斯特·罗丹', 'オーギュスト・ロダン', 'Ογκίστ Ροντέν'),
 'MIC': N('Michelangelo', 'Микеланджело', '米开朗基罗', 'ミケランジェロ', 'Μιχαήλ Άγγελος', fr='Michel-Ange', es='Miguel Ángel', pl='Michał Anioł'),
 'BAR': N('Auguste Bartholdi', 'Огюст Бартольди', '奥古斯特·巴托尔迪', 'オーギュスト・バルトルディ', 'Ογκίστ Μπαρτολντί'),
 'MYR': N('Myron', 'Мирон', '米隆', 'ミュロン', 'Μύρων', es='Mirón', pt='Míron', it='Mirone'),
 'BER': N('Gian Lorenzo Bernini', 'Джованни Лоренцо Бернини', '吉安·洛伦佐·贝尼尼', 'ジャン・ロレンツォ・ベルニーニ', 'Τζαν Λορέντσο Μπερνίνι', fr='Le Bernin'),
 'CAN': N('Antonio Canova', 'Антонио Канова', '安东尼奥·卡诺瓦', 'アントニオ・カノーヴァ', 'Αντόνιο Κανόβα'),
 'JOY': N('James Joyce', 'Джеймс Джойс', '詹姆斯·乔伊斯', 'ジェイムズ・ジョイス', 'Τζέιμς Τζόις'),
 'STO': N('Bram Stoker', 'Брэм Стокер', '布拉姆·斯托克', 'ブラム・ストーカー', 'Μπραμ Στόκερ'),
 'WIL': N('Oscar Wilde', 'Оскар Уайльд', '奥斯卡·王尔德', 'オスカー・ワイルド', 'Όσκαρ Ουάιλντ'),
 'SWI': N('Jonathan Swift', 'Джонатан Свифт', '乔纳森·斯威夫特', 'ジョナサン・スウィフト', 'Τζόναθαν Σουίφτ'),
 'BEC': N('Samuel Beckett', 'Сэмюэл Беккет', '萨缪尔·贝克特', 'サミュエル・ベケット', 'Σάμιουελ Μπέκετ'),
 'BOR': N('Jorge Luis Borges', 'Хорхе Луис Борхес', '豪尔赫·路易斯·博尔赫斯', 'ホルヘ・ルイス・ボルヘス', 'Χόρχε Λουίς Μπόρχες'),
 'CTZ': N('Julio Cortázar', 'Хулио Кортасар', '胡利奥·科塔萨尔', 'フリオ・コルタサル', 'Χούλιο Κορτάσαρ'),
 'HER': N('José Hernández', 'Хосе Эрнандес', '何塞·埃尔南德斯', 'ホセ・エルナンデス', 'Χοσέ Ερνάντες'),
 'MAC': N('Machado de Assis', 'Машаду де Ассис', '马查多·德·阿西斯', 'マシャード・デ・アシス', 'Μασάντο ντε Ασίς'),
 'COE': N('Paulo Coelho', 'Пауло Коэльо', '保罗·柯艾略', 'パウロ・コエーリョ', 'Πάουλο Κοέλιο'),
 'ORW': N('George Orwell', 'Джордж Оруэлл', '乔治·奥威尔', 'ジョージ・オーウェル', 'Τζορτζ Όργουελ'),
 'STE': N('Antoine de Saint-Exupéry', 'Антуан де Сент-Экзюпери', '圣埃克苏佩里', 'サン＝テグジュペリ', 'Αντουάν ντε Σαιντ-Εξυπερύ'),
 'KAF': N('Franz Kafka', 'Франц Кафка', '弗兰茨·卡夫卡', 'フランツ・カフカ', 'Φραντς Κάφκα'),
 'HEM': N('Ernest Hemingway', 'Эрнест Хемингуэй', '欧内斯特·海明威', 'アーネスト・ヘミングウェイ', 'Έρνεστ Χέμινγουεϊ'),
 'JOB': N('Antônio Carlos Jobim', 'Антониу Карлос Жобин', '安东尼奥·卡洛斯·裘宾', 'アントニオ・カルロス・ジョビン', 'Αντόνιο Κάρλος Ζομπίμ', pt='Tom Jobim'),
 'PIA': N('Astor Piazzolla', 'Астор Пьяццолла', '阿斯托尔·皮亚佐拉', 'アストル・ピアソラ', 'Άστορ Πιατσόλα'),
 'STR': N('Johann Strauss II', 'Иоганн Штраус (сын)', '小约翰·施特劳斯', 'ヨハン・シュトラウス2世', 'Γιόχαν Στράους ο νεότερος', fr='Johann Strauss fils', es='Johann Strauss (hijo)', it='Johann Strauss figlio',
        de='Johann Strauss (Sohn)', pl='Johann Strauss (syn)', tr='II. Johann Strauss'),
 'ROS': N('Gioachino Rossini', 'Джоаккино Россини', '焦阿基诺·罗西尼', 'ジョアキーノ・ロッシーニ', 'Τζοακίνο Ροσίνι'),
 'DEB': N('Claude Debussy', 'Клод Дебюсси', '克洛德·德彪西', 'クロード・ドビュッシー', 'Κλοντ Ντεμπισί'),
 'GRI': N('Edvard Grieg', 'Эдвард Григ', '爱德华·格里格', 'エドヴァルド・グリーグ', 'Έντβαρντ Γκριγκ'),
 'GER': N('George Gershwin', 'Джордж Гершвин', '乔治·格什温', 'ジョージ・ガーシュウィン', 'Τζορτζ Γκέρσουιν'),
 'STV': N('Igor Stravinsky', 'Игорь Стравинский', '伊戈尔·斯特拉文斯基', 'イーゴリ・ストラヴィンスキー', 'Ιγκόρ Στραβίνσκι', es='Ígor Stravinski', it='Igor Stravinskij', de='Igor Strawinsky', pl='Igor Strawiński', tr='Igor Stravinski'),
 'RDG': N('Joaquín Rodrigo', 'Хоакин Родриго', '华金·罗德里戈', 'ホアキン・ロドリーゴ', 'Χοακίν Ροντρίγκο'),
}
NEVER = [('GEH', 'WRI'), ('MIC', 'BER'), ('CAN', 'ROD')]   # (réponse, mauvaise réponse interdite)
# modèle | niveau | réponse | autres | article relu | titre en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
WORKS = '''H|1|GAU|COR WRE NIE|Sagrada Família|The Sagrada Família in Barcelona|La Sagrada Família de Barcelone|La Sagrada Familia de Barcelona|A Sagrada Família de Barcelona|La Sagrada Família di Barcellona|Саграда Фамилия в Барселоне|巴塞罗那圣家堂|バルセロナのサグラダ・ファミリア|Barselona’daki Sagrada Família|Die Sagrada Família in Barcelona|Sagrada Família di Barcelona|Η Σαγράδα Φαμίλια στη Βαρκελώνη|Sagrada Família w Barcelonie
H|2|UTZ|GEH PEI NIE|Sydney Opera House|The Sydney Opera House|L’Opéra de Sydney|La Ópera de Sídney|A Ópera de Sydney|Il Teatro dell’Opera di Sydney|Сиднейский оперный театр|悉尼歌剧院|シドニー・オペラハウス|Sidney Opera Binası|Das Opernhaus Sydney|Gedung Opera Sydney|Η Όπερα του Σίδνεϊ|Opera w Sydney
H|2|GEH|PEI UTZ MIE|Guggenheim Museum Bilbao|The Guggenheim Museum Bilbao|Le musée Guggenheim de Bilbao|El Museo Guggenheim Bilbao|O Museu Guggenheim Bilbao|Il Museo Guggenheim di Bilbao|Музей Гуггенхайма в Бильбао|毕尔巴鄂古根海姆博物馆|ビルバオ・グッゲンハイム美術館|Bilbao Guggenheim Müzesi|Das Guggenheim-Museum Bilbao|Museum Guggenheim Bilbao|Το Μουσείο Γκούγκενχαϊμ του Μπιλμπάο|Muzeum Guggenheima w Bilbao
H|2|PEI|COR GEH WRI|Louvre Pyramid|The Louvre Pyramid|La pyramide du Louvre|La pirámide del Louvre|A Pirâmide do Louvre|La piramide del Louvre|Пирамида Лувра|卢浮宫玻璃金字塔|ルーヴル・ピラミッド|Louvre Piramidi|Die Glaspyramide des Louvre|Piramida Louvre|Η Πυραμίδα του Λούβρου|Piramida Luwru
H|2|WRE|BRU GAU COR|St Paul's Cathedral|St Paul’s Cathedral in London|La cathédrale Saint-Paul de Londres|La catedral de San Pablo de Londres|A Catedral de São Paulo, em Londres|La cattedrale di San Paolo a Londra|Собор Святого Павла в Лондоне|伦敦圣保罗大教堂|ロンドンのセント・ポール大聖堂|Londra’daki Aziz Paul Katedrali|Die St Paul’s Cathedral in London|Katedral Santo Paulus di London|Ο Καθεδρικός του Αγίου Παύλου στο Λονδίνο|Katedra św. Pawła w Londynie
H|2|WRI|MIE COR GEH|Fallingwater|Fallingwater (the house over a waterfall)|La Maison sur la cascade (Fallingwater)|La Casa de la Cascada (Fallingwater)|A Casa da Cascata (Fallingwater)|La Casa sulla cascata (Fallingwater)|Дом над водопадом (Fallingwater)|流水别墅|落水荘（フォーリングウォーター）|Şelale Evi (Fallingwater)|Fallingwater (das Haus über dem Wasserfall)|Fallingwater (rumah di atas air terjun)|Το Σπίτι του Καταρράκτη (Fallingwater)|Dom nad wodospadem (Fallingwater)
H|2|NIE|COR GAU UTZ|Cathedral of Brasília|The Cathedral of Brasília|La cathédrale de Brasilia|La Catedral de Brasilia|A Catedral de Brasília|La cattedrale di Brasilia|Кафедральный собор Бразилиа|巴西利亚大教堂|ブラジリア大聖堂|Brasília Katedrali|Die Kathedrale von Brasília|Katedral Brasília|Ο Καθεδρικός Ναός της Μπραζίλια|Katedra w Brasílii
H|2|BRU|WRE GAU PEI|Florence Cathedral|The dome of Florence Cathedral|La coupole de la cathédrale de Florence|La cúpula de la catedral de Florencia|A cúpula da Catedral de Florença|La cupola del Duomo di Firenze|Купол Флорентийского собора|佛罗伦萨大教堂的穹顶|フィレンツェ大聖堂のドーム|Floransa Katedrali’nin kubbesi|Die Kuppel des Doms von Florenz|Kubah Katedral Firenze|Ο τρούλος του Καθεδρικού της Φλωρεντίας|Kopuła katedry we Florencji
H|3|COR|NIE MIE WRI|Notre-Dame du Haut|The chapel of Notre-Dame du Haut in Ronchamp|La chapelle Notre-Dame-du-Haut de Ronchamp|La capilla de Notre-Dame du Haut en Ronchamp|A capela de Notre-Dame du Haut, em Ronchamp|La cappella di Notre-Dame du Haut a Ronchamp|Капелла Нотр-Дам-дю-О в Роншане|朗香教堂|ロンシャンの礼拝堂|Ronchamp’daki Notre-Dame du Haut Şapeli|Die Kapelle Notre-Dame du Haut in Ronchamp|Kapel Notre-Dame du Haut di Ronchamp|Το παρεκκλήσι της Νοτρ-Νταμ ντυ Ω στη Ρονσάν|Kaplica Notre-Dame du Haut w Ronchamp
H|3|MIE|WRI COR UTZ|Farnsworth House|The Farnsworth House|La maison Farnsworth|La Casa Farnsworth|A Casa Farnsworth|Casa Farnsworth|Дом Фарнсуорт|范斯沃斯住宅|ファンズワース邸|Farnsworth Evi|Das Farnsworth House|Rumah Farnsworth|Η Οικία Φάρνσγουορθ|Dom Farnsworth
S|1|ROD|MIC CAN BER|The Thinker|The Thinker|Le Penseur|El pensador|O Pensador|Il pensatore|Мыслитель|《思想者》|『考える人』|Düşünen Adam|Der Denker|The Thinker (Sang Pemikir)|Ο Σκεπτόμενος|Myśliciel
S|1|MIC|ROD CAN MYR|David (Michelangelo)|The marble David in Florence|Le David en marbre de Florence|El David de mármol de Florencia|O David de mármore de Florença|Il David in marmo di Firenze|Мраморный «Давид» во Флоренции|佛罗伦萨的大理石雕像《大卫》|フィレンツェの大理石像『ダビデ像』|Floransa’daki mermer Davut heykeli|Der marmorne David in Florenz|Patung David dari marmer di Firenze|Ο μαρμάρινος Δαβίδ της Φλωρεντίας|Marmurowy Dawid we Florencji
S|2|BAR|ROD CAN BER|Statue of Liberty|The Statue of Liberty in New York|La statue de la Liberté à New York|La Estatua de la Libertad de Nueva York|A Estátua da Liberdade, em Nova York|La Statua della Libertà a New York|Статуя Свободы в Нью-Йорке|纽约自由女神像|ニューヨークの自由の女神像|New York’taki Özgürlük Heykeli|Die Freiheitsstatue in New York|Patung Liberty di New York|Το Άγαλμα της Ελευθερίας στη Νέα Υόρκη|Statua Wolności w Nowym Jorku
S|3|MYR|MIC BER CAN|Discobolus|The Discobolus (discus thrower)|Le Discobole|El Discóbolo|O Discóbolo|Il Discobolo|Дискобол|《掷铁饼者》|『円盤投げ』|Disk Atan Adam (Diskobolos)|Der Diskobol (Diskuswerfer)|Discobolus (pelempar cakram)|Ο Δισκοβόλος|Dyskobol
S|3|BER|MIC CAN ROD|Apollo and Daphne (Bernini)|Apollo and Daphne (Borghese Gallery)|Apollon et Daphné (galerie Borghèse)|Apolo y Dafne (Galería Borghese)|Apolo e Dafne (Galeria Borghese)|Apollo e Dafne (Galleria Borghese)|«Аполлон и Дафна» (галерея Боргезе)|《阿波罗与达芙妮》（博尔盖塞美术馆）|『アポロンとダフネ』（ボルゲーゼ美術館）|Apollon ve Daphne (Borghese Galerisi)|Apollo und Daphne (Galleria Borghese)|Apollo dan Daphne (Galeri Borghese)|Απόλλων και Δάφνη (Πινακοθήκη Μποργκέζε)|Apollo i Dafne (Galeria Borghese)
S|3|CAN|BER MIC BAR|Psyche Revived by Cupid's Kiss|Psyche Revived by Cupid’s Kiss (Louvre)|Psyché ranimée par le baiser de l’Amour (Louvre)|Psique reanimada por el beso del amor (Louvre)|Psiquê Reanimada pelo Beijo do Amor (Louvre)|Amore e Psiche (Louvre)|«Амур и Психея» (Лувр)|《丘比特之吻唤醒普赛克》（卢浮宫）|『アモルの接吻で蘇るプシュケ』（ルーヴル美術館）|Aşk Tanrısı’nın Öpücüğüyle Canlanan Psykhe (Louvre)|Amor und Psyche (Louvre)|Psyche Revived by Cupid’s Kiss (Louvre)|Ο Έρως και η Ψυχή (Λούβρο)|Amor i Psyche (Luwr)
W|2|JOY|WIL BEC KAF|Ulysses (novel)|The novel Ulysses (1922)|Le roman Ulysse (1922)|La novela Ulises (1922)|O romance Ulisses (1922)|Il romanzo Ulisse (1922)|Роман «Улисс» (1922)|小说《尤利西斯》（1922年）|小説『ユリシーズ』（1922年）|Ulysses adlı roman (1922)|Der Roman Ulysses (1922)|Novel Ulysses (1922)|Το μυθιστόρημα Οδυσσέας (1922)|Powieść Ulisses (1922)
W|2|STO|WIL SWI ORW|Dracula|The novel Dracula (1897)|Le roman Dracula (1897)|La novela Drácula (1897)|O romance Drácula (1897)|Il romanzo Dracula (1897)|Роман «Дракула» (1897)|小说《德古拉》（1897年）|小説『吸血鬼ドラキュラ』（1897年）|Drakula adlı roman (1897)|Der Roman Dracula (1897)|Novel Dracula (1897)|Το μυθιστόρημα Δράκουλας (1897)|Powieść Drakula (1897)
W|2|WIL|STO JOY HEM|The Picture of Dorian Gray|The Picture of Dorian Gray|Le Portrait de Dorian Gray|El retrato de Dorian Gray|O Retrato de Dorian Gray|Il ritratto di Dorian Gray|Портрет Дориана Грея|《道林·格雷的画像》|『ドリアン・グレイの肖像』|Dorian Gray’in Portresi|Das Bildnis des Dorian Gray|The Picture of Dorian Gray|Το Πορτρέτο του Ντόριαν Γκρέι|Portret Doriana Graya
W|2|SWI|WIL ORW STE|Gulliver's Travels|Gulliver’s Travels|Les Voyages de Gulliver|Los viajes de Gulliver|As Viagens de Gulliver|I viaggi di Gulliver|Путешествия Гулливера|《格列佛游记》|『ガリヴァー旅行記』|Gulliver’in Gezileri|Gullivers Reisen|Perjalanan Gulliver|Τα ταξίδια του Γκιούλιβερ|Podróże Guliwera
W|2|BEC|JOY KAF BOR|Waiting for Godot|Waiting for Godot|En attendant Godot|Esperando a Godot|À Espera de Godot|Aspettando Godot|В ожидании Годо|《等待戈多》|『ゴドーを待ちながら』|Godot’yu Beklerken|Warten auf Godot|Menunggu Godot|Περιμένοντας τον Γκοντό|Czekając na Godota
W|3|BOR|CTZ KAF COE|Ficciones|Ficciones (1944)|Fictions (1944)|Ficciones (1944)|Ficções (1944)|Finzioni (1944)|«Вымыслы» (1944)|《虚构集》（1944年）|『伝奇集』（1944年）|Ficciones (1944)|Fiktionen (1944)|Ficciones (1944)|Μυθοπλασίες (1944)|Fikcje (1944)
W|3|CTZ|BOR HER MAC|Hopscotch (Cortázar novel)|Hopscotch (Rayuela)|Marelle (Rayuela)|Rayuela|O Jogo da Amarelinha (Rayuela)|Il gioco del mondo (Rayuela)|Игра в классики|《跳房子》|『石蹴り遊び』|Seksek (Rayuela)|Rayuela. Himmel und Hölle|Rayuela (Hopscotch)|Κουτσό (Rayuela)|Gra w klasy
W|3|HER|BOR CTZ MAC|Martín Fierro|The epic poem Martín Fierro|Le poème épique Martín Fierro|El poema Martín Fierro|O poema épico Martín Fierro|Il poema epico Martín Fierro|Поэма «Мартин Фьерро»|史诗《马丁·菲耶罗》|叙事詩『マルティン・フィエロ』|Martín Fierro destanı|Das Epos Martín Fierro|Puisi epik Martín Fierro|Το έπος Μαρτίν Φιέρο|Poemat Martín Fierro
W|3|MAC|COE BOR HER|Dom Casmurro|Dom Casmurro|Dom Casmurro|Dom Casmurro|Dom Casmurro|Dom Casmurro|Дон Касмурро|《唐·卡斯穆罗》|『ドン・カズムーロ』|Dom Casmurro|Dom Casmurro|Dom Casmurro|Ντομ Κασμούρο|Dom Casmurro
W|2|COE|MAC CTZ HEM|The Alchemist (novel)|The novel The Alchemist (1988)|Le roman L’Alchimiste (1988)|La novela El alquimista (1988)|O romance O Alquimista (1988)|Il romanzo L’alchimista (1988)|Роман «Алхимик» (1988)|小说《牧羊少年奇幻之旅》（1988年）|小説『アルケミスト』（1988年）|Simyacı adlı roman (1988)|Der Roman Der Alchimist (1988)|Novel Sang Alkemis (1988)|Το μυθιστόρημα Ο Αλχημιστής (1988)|Powieść Alchemik (1988)
W|1|ORW|KAF HEM STE|Nineteen Eighty-Four|The novel Nineteen Eighty-Four (1984)|Le roman 1984|La novela 1984|O romance 1984|Il romanzo 1984|Роман «1984»|小说《一九八四》|小説『1984年』|1984 adlı roman|Der Roman 1984|Novel 1984|Το μυθιστόρημα 1984|Powieść Rok 1984
W|1|STE|SWI HEM COE|The Little Prince|The Little Prince|Le Petit Prince|El principito|O Pequeno Príncipe|Il piccolo principe|Маленький принц|《小王子》|『星の王子さま』|Küçük Prens|Der kleine Prinz|Pangeran Cilik|Ο Μικρός Πρίγκιπας|Mały Książę
W|2|KAF|ORW BEC JOY|The Metamorphosis|The novella The Metamorphosis (1915)|La nouvelle La Métamorphose (1915)|La novela corta La metamorfosis (1915)|A novela A Metamorfose (1915)|Il racconto La metamorfosi (1915)|Повесть «Превращение» (1915)|中篇小说《变形记》（1915年）|小説『変身』（1915年）|Dönüşüm adlı novella (1915)|Die Erzählung Die Verwandlung (1915)|Novela Metamorfosis (1915)|Η νουβέλα Η Μεταμόρφωση (1915)|Opowiadanie Przemiana (1915)
W|1|HEM|ORW STE BOR|The Old Man and the Sea|The Old Man and the Sea|Le Vieil Homme et la Mer|El viejo y el mar|O Velho e o Mar|Il vecchio e il mare|Старик и море|《老人与海》|『老人と海』|Yaşlı Adam ve Deniz|Der alte Mann und das Meer|Lelaki Tua dan Laut|Ο γέρος και η θάλασσα|Stary człowiek i morze
M|2|JOB|PIA GER RDG|The Girl from Ipanema|The song “The Girl from Ipanema” (the music)|La chanson « Garota de Ipanema », La Fille d’Ipanema (la musique)|La canción «La chica de Ipanema» (la música)|A canção «Garota de Ipanema» (a música)|La canzone «La ragazza di Ipanema» (la musica)|Песня «Девушка из Ипанемы» (музыка)|歌曲《伊帕内玛女孩》（曲）|「イパネマの娘」（曲）|“Ipanemalı Kız” şarkısı (müziği)|Das Lied „The Girl from Ipanema“ (die Musik)|Lagu “The Girl from Ipanema” (musiknya)|Το τραγούδι «Το κορίτσι από την Ιπανέμα» (η μουσική)|Piosenka „Dziewczyna z Ipanemy” (muzyka)
M|2|PIA|JOB RDG GER|Libertango|The tango Libertango|Le tango Libertango|El tango Libertango|O tango Libertango|Il tango Libertango|Танго «Либертанго»|探戈《自由探戈》|タンゴ『リベルタンゴ』|Libertango adlı tango|Der Tango Libertango|Tango Libertango|Το τάνγκο Λιμπερτάνγκο|Tango Libertango
M|2|STR|ROS GRI DEB|The Blue Danube|The waltz The Blue Danube|La valse Le Beau Danube bleu|El vals El Danubio azul|A valsa O Danúbio Azul|Il valzer Sul bel Danubio blu|Вальс «На прекрасном голубом Дунае»|圆舞曲《蓝色多瑙河》|ワルツ『美しく青きドナウ』|Mavi Tuna valsi|Der Walzer An der schönen blauen Donau|Waltz The Blue Danube|Το βαλς Γαλάζιος Δούναβης|Walc Nad pięknym modrym Dunajem
M|2|ROS|STR DEB GRI|The Barber of Seville|The opera The Barber of Seville (1816)|L’opéra Le Barbier de Séville (1816)|La ópera El barbero de Sevilla (1816)|A ópera O Barbeiro de Sevilha (1816)|L’opera Il barbiere di Siviglia (1816)|Опера «Севильский цирюльник» (1816)|歌剧《塞维利亚的理发师》（1816年）|オペラ『セビリアの理髪師』（1816年）|Sevil Berberi operası (1816)|Die Oper Der Barbier von Sevilla (1816)|Opera The Barber of Seville (1816)|Η όπερα Ο Κουρέας της Σεβίλλης (1816)|Opera Cyrulik sewilski (1816)
M|2|DEB|GRI STV GER|Suite bergamasque|Clair de lune (Suite bergamasque)|Clair de lune (Suite bergamasque)|Claro de luna (Suite bergamasque)|Clair de Lune (Suite bergamasque)|Clair de lune (Suite bergamasque)|«Лунный свет» из «Бергамасской сюиты»|《贝加莫组曲》中的《月光》|『ベルガマスク組曲』の「月の光」|Ay Işığı (Suite bergamasque)|Clair de lune (Suite bergamasque)|Clair de lune (Suite bergamasque)|Το Φως του φεγγαριού (Suite bergamasque)|Światło księżyca (Suita bergamasque)
M|3|GRI|STR DEB STV|Peer Gynt (Grieg)|The music for the play Peer Gynt|La musique de scène de Peer Gynt|La música para la obra Peer Gynt|A música para a peça Peer Gynt|Le musiche di scena per Peer Gynt|Музыка к пьесе «Пер Гюнт»|戏剧《培尔·金特》的配乐|劇『ペール・ギュント』の音楽|Peer Gynt oyununun müziği|Die Schauspielmusik zu Peer Gynt|Musik untuk drama Peer Gynt|Η μουσική για το έργο Πέερ Γκυντ|Muzyka do dramatu Peer Gynt
M|2|GER|STV DEB JOB|Rhapsody in Blue|Rhapsody in Blue|Rhapsody in Blue|Rhapsody in Blue|Rhapsody in Blue|Rapsodia in blu|Рапсодия в стиле блюз|《蓝色狂想曲》|『ラプソディ・イン・ブルー』|Rhapsody in Blue|Rhapsody in Blue|Rhapsody in Blue|Ραψωδία σε μπλε|Błękitna rapsodia
M|3|STV|DEB GER GRI|The Rite of Spring|The ballet The Rite of Spring|Le ballet Le Sacre du printemps|El ballet La consagración de la primavera|O balé A Sagração da Primavera|Il balletto La sagra della primavera|Балет «Весна священная»|芭蕾舞剧《春之祭》|バレエ『春の祭典』|Bahar Ayini balesi|Das Ballett Le sacre du printemps|Balet The Rite of Spring|Το μπαλέτο Η Ιεροτελεστία της Άνοιξης|Balet Święto wiosny
M|3|RDG|PIA DEB ROS|Concierto de Aranjuez|The Concierto de Aranjuez|Le Concerto d’Aranjuez|El Concierto de Aranjuez|O Concierto de Aranjuez|Il Concierto de Aranjuez|Аранхуэсский концерт|《阿兰胡埃斯协奏曲》|『アランフエス協奏曲』|Aranjuez Konçertosu|Das Concierto de Aranjuez|Concierto de Aranjuez|Το Κοντσέρτο ντε Αρανχουέθ|Concierto de Aranjuez'''
def build(seed):
    random.seed(seed); KIND = {}; out = []
    for r in WORKS.split('\n'):
        k, lv, c, others, art, *title = r.split('|'); assert len(title) == 13, r
        opts = [c] + others.split(); assert len(set(opts)) == 4 and all(o in P for o in opts), r
        for o in opts: assert KIND.setdefault(o, k) == k, ('art mélangé', o)
        assert not [n for n in NEVER if n[0] == c and n[1] in opts], ('réponse défendable', r[:40])
        random.shuffle(opts)
        q = {l: T[k][l].format(t) for l, t in zip(A, title)}
        for l in A:   # ni le nom ni le nom de famille de l'auteur dans l'énoncé
            last = P[c][l].replace('·', ' ').replace('・', ' ').split()[-1].lower()
            assert P[c][l].lower() not in q[l].lower() and (len(last) < 3 or last not in q[l].lower()), (l, q[l])
        out.append(dict(theme='culture', question=q['en'], options=[P[o]['en'] for o in opts], answer=opts.index(c), level=int(lv), source='Wikipedia, ' + art,
                        i18n={l: {'question': q[l], 'options': [P[o][l] for o in opts]} for l in L}))
    return out
place = lambda o: [sum(x['answer'] == n for x in o) for n in range(4)]
seed = min(range(1, 300), key=lambda s: max(place(build(s))) - min(place(build(s))))   # bonne réponse répartie sur les quatre places
out = build(seed)
old = []
for n in range(1, 22):
    old += json.load(open(os.path.join(HERE, '..', '..', 'data', 'seeds', 'quiz', f'lot-{n:03d}.json')))
assert len({x['question'] for x in out}) == len(out) and not ({x['question'].lower() for x in out} & {x['question'].lower() for x in old})
for x in out:
    for l in L: assert len(set(x['i18n'][l]['options'])) == 4 and all(x['i18n'][l]['options'])
    for y in old:   # aucune question déjà en base ne doit nommer l'auteur dans son énoncé (nom complet)
        assert not re.search(r'\b' + re.escape(x['options'][x['answer']].lower()) + r'\b', y['question'].lower()), (x['question'], y['question'])
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
print(len(out), 'questions ; graine', seed, '; niveaux', [sum(x['level'] == n for x in out) for n in (1, 2, 3)], '; place de la bonne réponse', place(out),
      '; énoncé le plus long', max((len(x['i18n'][l]['question']), l) for x in out for l in L), '; réponse la plus longue', max((len(o), o) for x in out for l in L for o in x['i18n'][l]['options']))
