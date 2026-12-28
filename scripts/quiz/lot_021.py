"""Lot 21 (28 déc. 2026, validé par Clem : peintres, compositeurs, écrivains), 34 questions en treize langues, thème `culture`.
Usage : python3 scripts/quiz/lot_021.py data/seeds/quiz/lot-021.json
« À qui doit-on cette œuvre ? » : 12 œuvres d'art, 10 œuvres musicales, 12 œuvres littéraires. Chaque attribution relue le 28 déc. 2026 dans l'introduction
de l'article Wikipédia (anglais) de l'œuvre, nommé dans le champ source. Les mauvaises réponses sont toujours du même art.
Règles : une mauvaise réponse ne doit pas pouvoir se défendre. Jamais Botticelli pour le plafond de la Sixtine (il a peint ses murs), jamais Picasso pour
Les Ménines (il en a peint une série), jamais Tchaïkovski pour Les Quatre Saisons (il a écrit « Les Saisons », même titre en russe). Les titres ambigus
disent ce qu'ils sont (l'opéra Carmen, la pièce Faust, l'oratorio Le Messie, les concertos pour violon). Titres dans leur forme d'usage de chaque langue,
anglais gardé en indonésien quand aucun titre local ne s'impose. Écartés : La Cène et Le Baiser (plusieurs œuvres célèbres du même titre), L'Odyssée
(attribution discutée), Roméo et Juliette (pièce, ballet et opéra). Non relu par un natif."""
import json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id', 'el', 'pl']; L = A[1:]
random.seed(33)  # graine choisie pour répartir la bonne réponse sur les quatre places
Z = lambda s: dict(zip(A, s.split('|')))
T = {'A': Z('{}: which artist created this work?|{} : quel artiste a créé cette œuvre ?|{}: ¿qué artista creó esta obra?|{}: que artista criou esta obra?|{}: quale artista ha creato quest’opera?|{}: какой художник создал это произведение?|{}是哪位艺术家的作品？|{}はどの芸術家の作品？|{}: Bu eseri hangi sanatçı yaptı?|{}: Welcher Künstler schuf dieses Werk?|{}: seniman mana yang menciptakan karya ini?|{}: ποιος καλλιτέχνης δημιούργησε αυτό το έργο;|{}: który artysta stworzył to dzieło?'),
     'M': Z('{}: who composed this work?|{} : qui a composé cette œuvre ?|{}: ¿quién compuso esta obra?|{}: quem compôs esta obra?|{}: chi ha composto quest’opera?|{}: кто написал эту музыку?|{}是谁创作的音乐作品？|{}を作曲したのは誰？|{}: Bu eseri kim besteledi?|{}: Wer komponierte dieses Werk?|{}: siapa penggubah karya ini?|{}: ποιος συνέθεσε αυτό το έργο;|{}: kto skomponował ten utwór?'),
     'W': Z('{}: who wrote this work?|{} : qui a écrit cette œuvre ?|{}: ¿quién escribió esta obra?|{}: quem escreveu esta obra?|{}: chi ha scritto quest’opera?|{}: кто написал это произведение?|{}的作者是谁？|{}の作者は誰？|{}: Bu eseri kim yazdı?|{}: Wer schrieb dieses Werk?|{}: siapa penulis karya ini?|{}: ποιος έγραψε αυτό το έργο;|{}: kto napisał to dzieło?')}
def N(latin, ru, zh, ja, el, **o):   # nom en alphabet latin, puis russe, chinois, japonais, grec ; exceptions par langue
    d = {l: latin for l in A}; d.update(ru=ru, zh=zh, ja=ja, el=el); d.update(o); return d
P = {
 'LEO': N('Leonardo da Vinci', 'Леонардо да Винчи', '列奥纳多·达·芬奇', 'レオナルド・ダ・ヴィンチ', 'Λεονάρντο ντα Βίντσι', fr='Léonard de Vinci'),
 'VGO': N('Vincent van Gogh', 'Винсент Ван Гог', '文森特·梵高', 'フィンセント・ファン・ゴッホ', 'Βίνσεντ βαν Γκογκ'),
 'PIC': N('Pablo Picasso', 'Пабло Пикассо', '巴勃罗·毕加索', 'パブロ・ピカソ', 'Πάμπλο Πικάσο'),
 'REM': N('Rembrandt', 'Рембрандт', '伦勃朗', 'レンブラント', 'Ρέμπραντ'),
 'VER': N('Johannes Vermeer', 'Ян Вермеер', '约翰内斯·维米尔', 'ヨハネス・フェルメール', 'Γιοχάνες Βερμέερ', pl='Jan Vermeer'),
 'DAL': N('Salvador Dalí', 'Сальвадор Дали', '萨尔瓦多·达利', 'サルバドール・ダリ', 'Σαλβαδόρ Νταλί'),
 'MUN': N('Edvard Munch', 'Эдвард Мунк', '爱德华·蒙克', 'エドヴァルド・ムンク', 'Έντβαρντ Μουνκ'),
 'BOT': N('Sandro Botticelli', 'Сандро Боттичелли', '桑德罗·波提切利', 'サンドロ・ボッティチェッリ', 'Σάντρο Μποτιτσέλι'),
 'MIC': N('Michelangelo', 'Микеланджело', '米开朗基罗', 'ミケランジェロ', 'Μιχαήλ Άγγελος', fr='Michel-Ange', es='Miguel Ángel', pl='Michał Anioł'),
 'VEL': N('Diego Velázquez', 'Диего Веласкес', '迭戈·委拉斯开兹', 'ディエゴ・ベラスケス', 'Ντιέγκο Βελάθκεθ'),
 'HOK': N('Katsushika Hokusai', 'Кацусика Хокусай', '葛饰北斋', '葛飾北斎', 'Κατσουσίκα Χοκουσάι'),
 'DEL': N('Eugène Delacroix', 'Эжен Делакруа', '欧仁·德拉克罗瓦', 'ウジェーヌ・ドラクロワ', 'Ευγένιος Ντελακρουά'),
 'VIV': N('Antonio Vivaldi', 'Антонио Вивальди', '安东尼奥·维瓦尔第', 'アントニオ・ヴィヴァルディ', 'Αντόνιο Βιβάλντι'),
 'MOZ': N('Wolfgang A. Mozart', 'Вольфганг А. Моцарт', '莫扎特', 'モーツァルト', 'Βόλφγκανγκ Α. Μότσαρτ'),
 'BEE': N('Ludwig van Beethoven', 'Людвиг ван Бетховен', '贝多芬', 'ベートーヴェン', 'Λούντβιχ βαν Μπετόβεν'),
 'TCH': N('Pyotr Tchaikovsky', 'Пётр Чайковский', '柴可夫斯基', 'チャイコフスキー', 'Πιότρ Τσαϊκόφσκι', fr='Piotr Tchaïkovski', es='Piotr Chaikovski',
        pt='Piotr Tchaikovski', it='Pëtr Čajkovskij', tr='Pyotr Çaykovski', de='Pjotr Tschaikowski', pl='Piotr Czajkowski'),
 'RAV': N('Maurice Ravel', 'Морис Равель', '莫里斯·拉威尔', 'モーリス・ラヴェル', 'Μορίς Ραβέλ'),
 'VRD': N('Giuseppe Verdi', 'Джузеппе Верди', '朱塞佩·威尔第', 'ジュゼッペ・ヴェルディ', 'Τζουζέπε Βέρντι'),
 'BIZ': N('Georges Bizet', 'Жорж Бизе', '乔治·比才', 'ジョルジュ・ビゼー', 'Ζορζ Μπιζέ'),
 'BAC': N('Johann Sebastian Bach', 'Иоганн Себастьян Бах', '巴赫', 'J・S・バッハ', 'Γιόχαν Σεμπάστιαν Μπαχ', fr='Jean-Sébastien Bach', pl='Jan Sebastian Bach'),
 'HAN': N('Georg Friedrich Händel', 'Георг Фридрих Гендель', '亨德尔', 'ヘンデル', 'Γκέοργκ Φρίντριχ Χέντελ', en='George Frideric Handel', id='George Frideric Handel', fr='Georg Friedrich Haendel'),
 'WAG': N('Richard Wagner', 'Рихард Вагнер', '理查德·瓦格纳', 'リヒャルト・ワーグナー', 'Ρίχαρντ Βάγκνερ', pl='Ryszard Wagner'),
 'CER': N('Miguel de Cervantes', 'Мигель де Сервантес', '米格尔·德·塞万提斯', 'ミゲル・デ・セルバンテス', 'Μιγκέλ ντε Θερβάντες'),
 'TOL': N('Leo Tolstoy', 'Лев Толстой', '列夫·托尔斯泰', 'レフ・トルストイ', 'Λέων Τολστόι', fr='Léon Tolstoï', es='León Tolstói', pt='Liev Tolstói', it='Lev Tolstoj', tr='Lev Tolstoy', de='Leo Tolstoi', pl='Lew Tołstoj'),
 'HUG': N('Victor Hugo', 'Виктор Гюго', '维克多·雨果', 'ヴィクトル・ユーゴー', 'Βίκτωρ Ουγκώ', pl='Wiktor Hugo'),
 'DAN': N('Dante Alighieri', 'Данте Алигьери', '但丁·阿利吉耶里', 'ダンテ・アリギエーリ', 'Δάντης Αλιγκέρι'),
 'SHA': N('William Shakespeare', 'Уильям Шекспир', '威廉·莎士比亚', 'ウィリアム・シェイクスピア', 'Ουίλλιαμ Σαίξπηρ', pl='William Szekspir'),
 'DOS': N('Fyodor Dostoevsky', 'Фёдор Достоевский', '费奥多尔·陀思妥耶夫斯基', 'フョードル・ドストエフスキー', 'Φιόντορ Ντοστογιέφσκι', fr='Fiodor Dostoïevski', es='Fiódor Dostoievski', pt='Fiódor Dostoiévski',
        it='Fëdor Dostoevskij', tr='Fyodor Dostoyevski', de='Fjodor Dostojewski', pl='Fiodor Dostojewski'),
 'GOE': N('Johann W. von Goethe', 'Иоганн В. фон Гёте', '歌德', 'ゲーテ', 'Γιόχαν Β. φον Γκαίτε'),
 'GGM': N('Gabriel García Márquez', 'Габриэль Гарсиа Маркес', '加夫列尔·加西亚·马尔克斯', 'ガブリエル・ガルシア＝マルケス', 'Γκαμπριέλ Γκαρσία Μάρκες'),
 'AUS': N('Jane Austen', 'Джейн Остин', '简·奥斯汀', 'ジェーン・オースティン', 'Τζέιν Όστεν'),
 'FLA': N('Gustave Flaubert', 'Гюстав Флобер', '古斯塔夫·福楼拜', 'ギュスターヴ・フローベール', 'Γκυστάβ Φλωμπέρ'),
 'MKW': N('Adam Mickiewicz', 'Адам Мицкевич', '亚当·密茨凯维奇', 'アダム・ミツキェヴィチ', 'Άνταμ Μιτσκιέβιτς'),
 'KAZ': N('Nikos Kazantzakis', 'Никос Казандзакис', '尼科斯·卡赞扎基斯', 'ニコス・カザンザキス', 'Νίκος Καζαντζάκης'),
}
NEVER = [('MIC', 'BOT'), ('VEL', 'PIC'), ('VIV', 'TCH')]   # (réponse, mauvaise réponse interdite)
# modèle | niveau | réponse | autres | article relu | titre en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
WORKS = '''A|1|LEO|REM VGO PIC|Mona Lisa|Mona Lisa|La Joconde|La Gioconda|Mona Lisa|La Gioconda|Мона Лиза|《蒙娜丽莎》|『モナ・リザ』|Mona Lisa|Mona Lisa|Mona Lisa|Μόνα Λίζα|Mona Lisa
A|1|VGO|MUN DAL REM|The Starry Night|The Starry Night|La Nuit étoilée|La noche estrellada|A Noite Estrelada|Notte stellata|Звёздная ночь|《星夜》|『星月夜』|Yıldızlı Gece|Sternennacht|The Starry Night|Έναστρη Νύχτα|Gwiaździsta noc
A|1|PIC|DAL VEL DEL|Guernica (Picasso)|Guernica (1937)|Guernica (1937)|Guernica (1937)|Guernica (1937)|Guernica (1937)|«Герника» (1937)|《格尔尼卡》（1937年）|『ゲルニカ』（1937年）|Guernica (1937)|Guernica (1937)|Guernica (1937)|Γκερνίκα (1937)|Guernica (1937)
A|2|REM|VER VEL LEO|The Night Watch|The Night Watch|La Ronde de nuit|La ronda de noche|A Ronda da Noite|La ronda di notte|Ночной дозор|《夜巡》|『夜警』|Gece Devriyesi|Die Nachtwache|The Night Watch|Η Νυχτερινή Περίπολος|Straż nocna
A|2|VER|REM BOT DEL|Girl with a Pearl Earring|Girl with a Pearl Earring|La Jeune Fille à la perle|La joven de la perla|Moça com Brinco de Pérola|Ragazza con l’orecchino di perla|Девушка с жемчужной серёжкой|《戴珍珠耳环的少女》|『真珠の耳飾りの少女』|İnci Küpeli Kız|Das Mädchen mit dem Perlenohrring|Gadis dengan Anting Mutiara|Το κορίτσι με το μαργαριταρένιο σκουλαρίκι|Dziewczyna z perłą
A|2|DAL|PIC MUN VGO|The Persistence of Memory|The Persistence of Memory|La Persistance de la mémoire|La persistencia de la memoria|A Persistência da Memória|La persistenza della memoria|Постоянство памяти|《记忆的永恒》|『記憶の固執』|Belleğin Azmi|Die Beständigkeit der Erinnerung|The Persistence of Memory|Η εμμονή της μνήμης|Trwałość pamięci
A|2|MUN|VGO DAL PIC|The Scream|The Scream (1893)|Le Cri (1893)|El grito (1893)|O Grito (1893)|L’urlo (1893)|«Крик» (1893)|《呐喊》（1893年）|『叫び』（1893年）|Çığlık (1893)|Der Schrei (1893)|The Scream (1893)|Η Κραυγή (1893)|Krzyk (1893)
A|2|BOT|LEO VER VEL|The Birth of Venus|The Birth of Venus (Uffizi, Florence)|La Naissance de Vénus (Offices, Florence)|El nacimiento de Venus (Uffizi, Florencia)|O Nascimento de Vênus (Uffizi, Florença)|Nascita di Venere (Uffizi, Firenze)|«Рождение Венеры» (Уффици, Флоренция)|《维纳斯的诞生》（佛罗伦萨乌菲兹美术馆）|『ヴィーナスの誕生』（ウフィツィ美術館）|Venüs’ün Doğuşu (Uffizi, Floransa)|Die Geburt der Venus (Uffizien, Florenz)|Kelahiran Venus (Uffizi, Firenze)|Η Γέννηση της Αφροδίτης (Ουφίτσι, Φλωρεντία)|Narodziny Wenus (Uffizi, Florencja)
A|1|MIC|LEO REM VER|Sistine Chapel ceiling|The ceiling of the Sistine Chapel|Le plafond de la chapelle Sixtine|La bóveda de la Capilla Sixtina|O teto da Capela Sistina|La volta della Cappella Sistina|Роспись потолка Сикстинской капеллы|西斯廷教堂天顶画|システィーナ礼拝堂の天井画|Sistina Şapeli’nin tavanı|Die Decke der Sixtinischen Kapelle|Langit-langit Kapel Sistina|Η οροφή της Καπέλα Σιξτίνα|Sklepienie Kaplicy Sykstyńskiej
A|3|VEL|REM DEL BOT|Las Meninas|Las Meninas|Les Ménines|Las meninas|As Meninas|Las Meninas|Менины|《宫娥》|『ラス・メニーナス』|Las Meninas|Las Meninas|Las Meninas|Λας Μενίνας|Panny dworskie (Las Meninas)
A|2|HOK|VGO MUN DEL|The Great Wave off Kanagawa|The Great Wave off Kanagawa|La Grande Vague de Kanagawa|La gran ola de Kanagawa|A Grande Onda de Kanagawa|La grande onda di Kanagawa|Большая волна в Канагаве|《神奈川冲浪里》|『神奈川沖浪裏』|Kanagawa’nın Büyük Dalgası|Die große Welle vor Kanagawa|Ombak Besar di Kanagawa|Το Μεγάλο Κύμα της Καναγκάβα|Wielka fala w Kanagawie
A|2|DEL|PIC REM VGO|Liberty Leading the People|Liberty Leading the People|La Liberté guidant le peuple|La Libertad guiando al pueblo|A Liberdade Guiando o Povo|La Libertà che guida il popolo|Свобода, ведущая народ|《自由引导人民》|『民衆を導く自由の女神』|Halka Yol Gösteren Özgürlük|Die Freiheit führt das Volk|Kebebasan Memimpin Rakyat|Η Ελευθερία οδηγεί τον Λαό|Wolność wiodąca lud na barykady
M|1|VIV|MOZ BAC VRD|The Four Seasons (Vivaldi)|The Four Seasons (violin concertos)|Les Quatre Saisons (concertos pour violon)|Las cuatro estaciones (conciertos para violín)|As Quatro Estações (concertos para violino)|Le quattro stagioni (concerti per violino)|Скрипичные концерты «Времена года»|小提琴协奏曲《四季》|ヴァイオリン協奏曲集『四季』|Dört Mevsim (keman konçertoları)|Die vier Jahreszeiten (Violinkonzerte)|Empat Musim (konserto biola)|Οι Τέσσερις Εποχές (κοντσέρτα για βιολί)|Cztery pory roku (koncerty skrzypcowe)
M|2|MOZ|BEE WAG VRD|The Magic Flute|The Magic Flute|La Flûte enchantée|La flauta mágica|A Flauta Mágica|Il flauto magico|Волшебная флейта|歌剧《魔笛》|オペラ『魔笛』|Sihirli Flüt|Die Zauberflöte|Die Zauberflöte (Seruling Ajaib)|Ο Μαγικός Αυλός|Czarodziejski flet
M|1|BEE|MOZ BAC TCH|Symphony No. 9 (Beethoven)|Symphony No. 9 with the “Ode to Joy”|La Symphonie n° 9 avec l’« Ode à la joie »|La Sinfonía n.º 9 con la «Oda a la alegría»|A Sinfonia n.º 9 com a «Ode à Alegria»|La Sinfonia n. 9 con l’«Inno alla gioia»|Симфония № 9 с «Одой к радости»|含《欢乐颂》的第九交响曲|「歓喜の歌」を含む交響曲第9番|“Neşeye Övgü”yü içeren 9. Senfoni|Die 9. Sinfonie mit der „Ode an die Freude“|Simfoni No. 9 dengan “Ode to Joy”|Η Συμφωνία αρ. 9 με την «Ωδή στη Χαρά»|IX Symfonia z „Odą do radości”
M|2|TCH|RAV MOZ WAG|Swan Lake|The ballet Swan Lake|Le ballet Le Lac des cygnes|El ballet El lago de los cisnes|O balé O Lago dos Cisnes|Il balletto Il lago dei cigni|Балет «Лебединое озеро»|芭蕾舞剧《天鹅湖》|バレエ『白鳥の湖』|Kuğu Gölü balesi|Das Ballett Schwanensee|Balet Swan Lake (Danau Angsa)|Το μπαλέτο Η Λίμνη των Κύκνων|Balet Jezioro łabędzie
M|2|RAV|BIZ VIV TCH|Boléro|Boléro (1928)|Le Boléro (1928)|Bolero (1928)|Bolero (1928)|Boléro (1928)|«Болеро» (1928)|《波莱罗舞曲》（1928年）|『ボレロ』（1928年）|Bolero (1928)|Boléro (1928)|Boléro (1928)|Μπολερό (1928)|Bolero (1928)
M|2|VRD|BIZ MOZ WAG|La traviata|The opera La traviata|L’opéra La traviata|La ópera La traviata|A ópera La traviata|L’opera La traviata|Опера «Травиата»|歌剧《茶花女》|オペラ『椿姫』|La Traviata operası|Die Oper La traviata|Opera La traviata|Η όπερα Λα Τραβιάτα|Opera La traviata
M|2|BIZ|VRD RAV HAN|Carmen|The opera Carmen|L’opéra Carmen|La ópera Carmen|A ópera Carmen|L’opera Carmen|Опера «Кармен»|歌剧《卡门》|オペラ『カルメン』|Carmen operası|Die Oper Carmen|Opera Carmen|Η όπερα Κάρμεν|Opera Carmen
M|3|BAC|HAN VIV BEE|Brandenburg Concertos|The Brandenburg Concertos|Les Concertos brandebourgeois|Los Conciertos de Brandeburgo|Os Concertos de Brandemburgo|I Concerti brandeburghesi|Бранденбургские концерты|《勃兰登堡协奏曲》|『ブランデンブルク協奏曲』|Brandenburg Konçertoları|Die Brandenburgischen Konzerte|Konserto Brandenburg|Τα Βραδεμβούργια Κοντσέρτα|Koncerty brandenburskie
M|3|HAN|VIV MOZ BEE|Messiah (Handel)|The oratorio Messiah|L’oratorio Le Messie|El oratorio El Mesías|O oratório O Messias|L’oratorio Messiah|Оратория «Мессия»|清唱剧《弥赛亚》|オラトリオ『メサイア』|Mesih oratoryosu|Das Oratorium Messiah|Oratorio Messiah|Το ορατόριο Μεσσίας|Oratorium Mesjasz
M|3|WAG|BEE VRD TCH|Der Ring des Nibelungen|The Ring of the Nibelung|L’Anneau du Nibelung|El anillo del nibelungo|O Anel do Nibelungo|L’anello del Nibelungo|Кольцо нибелунга|《尼伯龙根的指环》|『ニーベルングの指環』|Nibelung Yüzüğü|Der Ring des Nibelungen|Der Ring des Nibelungen|Το Δαχτυλίδι του Νιμπελούνγκ|Pierścień Nibelunga
W|1|CER|DAN HUG GOE|Don Quixote|Don Quixote|Don Quichotte|Don Quijote de la Mancha|Dom Quixote|Don Chisciotte della Mancia|Дон Кихот|《堂吉诃德》|『ドン・キホーテ』|Don Kişot|Don Quijote|Don Quixote|Δον Κιχώτης|Don Kichot
W|2|TOL|DOS HUG FLA|War and Peace|War and Peace|Guerre et Paix|Guerra y paz|Guerra e Paz|Guerra e pace|Война и мир|《战争与和平》|『戦争と平和』|Savaş ve Barış|Krieg und Frieden|Perang dan Damai|Πόλεμος και Ειρήνη|Wojna i pokój
W|1|HUG|FLA TOL CER|Les Misérables|Les Misérables|Les Misérables|Los miserables|Os Miseráveis|I miserabili|Отверженные|《悲惨世界》|『レ・ミゼラブル』|Sefiller|Die Elenden|Les Misérables|Οι Άθλιοι|Nędznicy
W|2|DAN|CER GOE SHA|Divine Comedy|The Divine Comedy|La Divine Comédie|La Divina Comedia|A Divina Comédia|La Divina Commedia|Божественная комедия|《神曲》|『神曲』|İlahi Komedya|Die Göttliche Komödie|Divina Commedia|Η Θεία Κωμωδία|Boska komedia
W|1|SHA|GOE CER AUS|Hamlet|Hamlet|Hamlet|Hamlet|Hamlet|Amleto|Гамлет|《哈姆雷特》|『ハムレット』|Hamlet|Hamlet|Hamlet|Άμλετ|Hamlet
W|2|DOS|TOL FLA GOE|Crime and Punishment|Crime and Punishment|Crime et Châtiment|Crimen y castigo|Crime e Castigo|Delitto e castigo|Преступление и наказание|《罪与罚》|『罪と罰』|Suç ve Ceza|Schuld und Sühne|Kejahatan dan Hukuman|Έγκλημα και Τιμωρία|Zbrodnia i kara
W|2|GOE|SHA DAN HUG|Goethe's Faust|The play Faust (1808)|La pièce Faust (1808)|La obra teatral Fausto (1808)|A peça Fausto (1808)|Il dramma Faust (1808)|Трагедия «Фауст» (1808)|诗剧《浮士德》（1808年）|戯曲『ファウスト』（1808年）|Faust adlı oyun (1808)|Die Tragödie Faust (1808)|Drama Faust (1808)|Η τραγωδία Φάουστ (1808)|Dramat Faust (1808)
W|2|GGM|CER FLA TOL|One Hundred Years of Solitude|One Hundred Years of Solitude|Cent ans de solitude|Cien años de soledad|Cem Anos de Solidão|Cent’anni di solitudine|Сто лет одиночества|《百年孤独》|『百年の孤独』|Yüzyıllık Yalnızlık|Hundert Jahre Einsamkeit|Seratus Tahun Kesunyian|Εκατό χρόνια μοναξιά|Sto lat samotności
W|2|AUS|SHA FLA TOL|Pride and Prejudice|Pride and Prejudice|Orgueil et Préjugés|Orgullo y prejuicio|Orgulho e Preconceito|Orgoglio e pregiudizio|Гордость и предубеждение|《傲慢与偏见》|『高慢と偏見』|Gurur ve Önyargı|Stolz und Vorurteil|Pride and Prejudice|Περηφάνια και Προκατάληψη|Duma i uprzedzenie
W|2|FLA|HUG AUS DOS|Madame Bovary|Madame Bovary|Madame Bovary|Madame Bovary|Madame Bovary|Madame Bovary|Госпожа Бовари|《包法利夫人》|『ボヴァリー夫人』|Madame Bovary|Madame Bovary|Madame Bovary|Μαντάμ Μποβαρί|Pani Bovary
W|3|MKW|TOL DOS GOE|Pan Tadeusz|Pan Tadeusz|Pan Tadeusz (Messire Thadée)|Pan Tadeusz|Pan Tadeusz|Pan Tadeusz|Пан Тадеуш|《塔杜施先生》|『パン・タデウシュ』|Pan Tadeusz|Pan Tadeusz|Pan Tadeusz|Παν Ταντέους|Pan Tadeusz
W|3|KAZ|GGM DAN CER|Zorba the Greek|Zorba the Greek|Alexis Zorba|Zorba, el griego|Zorba, o Grego|Zorba il greco|Грек Зорба|《希腊人左巴》|『その男ゾルバ』|Zorba|Alexis Sorbas|Zorba the Greek|Βίος και Πολιτεία του Αλέξη Ζορμπά|Grek Zorba'''
KIND = {}   # un artiste ne sert que dans son art
out = []
for r in WORKS.split('\n'):
    k, lv, c, others, art, *title = r.split('|'); assert len(title) == 13, r
    opts = [c] + others.split(); assert len(set(opts)) == 4 and all(o in P for o in opts), r
    for o in opts: assert KIND.setdefault(o, k) == k, ('art mélangé', o)
    assert (c, ) and not [n for n in NEVER if n[0] == c and n[1] in opts], ('réponse défendable', r[:40])
    random.shuffle(opts)
    q = {l: T[k][l].format(t) for l, t in zip(A, title)}
    for l in A:   # ni le nom ni le nom de famille de l'auteur dans l'énoncé
        last = P[c][l].replace('·', ' ').replace('・', ' ').split()[-1].lower()
        assert P[c][l].lower() not in q[l].lower() and (len(last) < 3 or last not in q[l].lower()), (l, q[l])
    out.append(dict(theme='culture', question=q['en'], options=[P[o]['en'] for o in opts], answer=opts.index(c), level=int(lv), source='Wikipedia, ' + art,
                    i18n={l: {'question': q[l], 'options': [P[o][l] for o in opts]} for l in L}))
old = set()
for n in range(1, 21):
    for x in json.load(open(os.path.join(HERE, '..', '..', 'data', 'seeds', 'quiz', f'lot-{n:03d}.json'))): old.add(x['question'].lower())
assert len({x['question'] for x in out}) == len(out) and not [x for x in out if x['question'].lower() in old]
for x in out:
    for l in L: assert len(set(x['i18n'][l]['options'])) == 4 and all(x['i18n'][l]['options'])
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
print(len(out), 'questions ; niveaux', [sum(x['level'] == n for x in out) for n in (1, 2, 3)], '; place de la bonne réponse', [sum(x['answer'] == n for x in out) for n in range(4)],
      '; énoncé le plus long', max((len(x['i18n'][l]['question']), l) for x in out for l in L), '; réponse la plus longue', max((len(o), o) for x in out for l in L for o in x['i18n'][l]['options']))
