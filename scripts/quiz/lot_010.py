"""Dixième lot de questions rédigées (22 déc. 2026, idée de Clem) : le thème « Cinéma », Oscars et César, en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py).
Palmarès relus le 22 déc. 2026 : meilleur film (ABC13, liste complète, année = sortie du film), acteur et actrice (Stacker, même règle),
réalisateur (Soap Central, avec le numéro de cérémonie), 98e cérémonie (PBS / AP), César du meilleur film (Wikipedia, dates des cérémonies).
Les années posées sont toujours celles de la CÉRÉMONIE (film sorti l'année d'avant pour les Oscars), et la question le dit.
Titres des films : titre d'exploitation connu dans chaque langue ; indonésien : titre international. Non relus par un locuteur natif.
Sortie : data/seeds/quiz/lot-010.json."""
import json, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py
L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']
# --- Films : en | fr | es | pt | it | ru | zh | ja | tr | de   (« = » : comme en anglais ; l'indonésien garde le titre international)
FILMS = {}
for row in """
titanic|Titanic|=|=|=|=|Титаник|泰坦尼克号|タイタニック|=|=
gladiator|Gladiator|=|Gladiador|Gladiador|Il gladiatore|Гладиатор|角斗士|グラディエーター|Gladyatör|=
gump|Forrest Gump|=|=|=|=|Форрест Гамп|阿甘正传|フォレスト・ガンプ|=|=
schindler|Schindler’s List|La Liste de Schindler|La lista de Schindler|A Lista de Schindler|=|Список Шиндлера|辛德勒的名单|シンドラーのリスト|Schindler’in Listesi|Schindlers Liste
lambs|The Silence of the Lambs|Le Silence des agneaux|El silencio de los corderos|O Silêncio dos Inocentes|Il silenzio degli innocenti|Молчание ягнят|沉默的羔羊|羊たちの沈黙|Kuzuların Sessizliği|Das Schweigen der Lämmer
godfather|The Godfather|Le Parrain|El padrino|O Poderoso Chefão|Il padrino|Крёстный отец|教父|ゴッドファーザー|Baba|Der Pate
rocky|Rocky|=|=|=|=|Рокки|洛奇|ロッキー|=|=
cuckoo|One Flew Over the Cuckoo’s Nest|Vol au-dessus d’un nid de coucou|Alguien voló sobre el nido del cuco|Um Estranho no Ninho|Qualcuno volò sul nido del cuculo|Пролетая над гнездом кукушки|飞越疯人院|カッコーの巣の上で|Guguk Kuşu|Einer flog über das Kuckucksnest
rainman|Rain Man|=|=|=|=|Человек дождя|雨人|レインマン|Yağmur Adam|=
wolves|Dances with Wolves|Danse avec les loups|Bailando con lobos|Dança com Lobos|Balla coi lupi|Танцующий с волками|与狼共舞|ダンス・ウィズ・ウルブズ|Kurtlarla Dans|Der mit dem Wolf tanzt
brave|Braveheart|=|=|Coração Valente|=|Храброе сердце|勇敢的心|ブレイブハート|Cesur Yürek|=
beauty|American Beauty|=|=|Beleza Americana|=|Красота по-американски|美国丽人|アメリカン・ビューティー|Amerikan Güzeli|=
shakes|Shakespeare in Love|=|=|Shakespeare Apaixonado|=|Влюблённый Шекспир|莎翁情史|恋におちたシェイクスピア|Âşık Shakespeare|=
rings|The Lord of the Rings: The Return of the King|Le Seigneur des anneaux : Le Retour du roi|El Señor de los Anillos: El retorno del Rey|O Senhor dos Anéis: O Retorno do Rei|Il Signore degli Anelli - Il ritorno del re|Властелин колец: Возвращение короля|指环王：王者归来|ロード・オブ・ザ・リング/王の帰還|Yüzüklerin Efendisi: Kralın Dönüşü|Der Herr der Ringe: Die Rückkehr des Königs
chicago|Chicago|=|=|=|=|Чикаго|芝加哥|シカゴ|=|=
mind|A Beautiful Mind|Un homme d’exception|Una mente maravillosa|Uma Mente Brilhante|=|Игры разума|美丽心灵|ビューティフル・マインド|Akıl Oyunları|=
slumdog|Slumdog Millionaire|=|=|Quem Quer Ser um Milionário?|The Millionaire|Миллионер из трущоб|贫民窟的百万富翁|スラムドッグ$ミリオネア|=|Slumdog Millionär
speech|The King’s Speech|Le Discours d’un roi|El discurso del rey|O Discurso do Rei|Il discorso del re|Король говорит!|国王的演讲|英国王のスピーチ|Zoraki Kral|=
artist|The Artist|=|=|O Artista|=|Артист|艺术家|アーティスト|Artist|=
argo|Argo|=|=|=|=|Арго|逃离德黑兰|アルゴ|=|=
slave|12 Years a Slave|=|12 años de esclavitud|12 Anos de Escravidão|12 anni schiavo|12 лет рабства|为奴十二年|それでも夜は明ける|12 Yıllık Esaret|=
birdman|Birdman|=|=|=|=|Бёрдмэн|鸟人|バードマン|=|=
spotlight|Spotlight|=|=|=|Il caso Spotlight|В центре внимания|聚焦|スポットライト 世紀のスクープ|=|=
moonlight|Moonlight|=|=|=|=|Лунный свет|月光男孩|ムーンライト|Ay Işığı|=
water|The Shape of Water|La Forme de l’eau|La forma del agua|A Forma da Água|La forma dell’acqua|Форма воды|水形物语|シェイプ・オブ・ウォーター|Suyun Sesi|Shape of Water
greenbook|Green Book|=|=|=|=|Зелёная книга|绿皮书|グリーンブック|Yeşil Rehber|=
parasite|Parasite|=|Parásitos|Parasita|=|Паразиты|寄生虫|パラサイト 半地下の家族|Parazit|=
nomad|Nomadland|=|=|=|=|Земля кочевников|无依之地|ノマドランド|=|=
coda|CODA|=|=|No Ritmo do Coração|CODA - I segni del cuore|CODA: Ребёнок глухих родителей|健听女孩|コーダ あいのうた|=|=
everything|Everything Everywhere All at Once|=|Todo a la vez en todas partes|Tudo em Todo o Lugar ao Mesmo Tempo|=|Всё везде и сразу|瞬息全宇宙|エブリシング・エブリウェア・オール・アット・ワンス|Her Şey Her Yerde Aynı Anda|=
oppen|Oppenheimer|=|=|=|=|Оппенгеймер|奥本海默|オッペンハイマー|=|=
anora|Anora|=|=|=|=|Анора|阿诺拉|アノーラ|=|=
battle|One Battle After Another|Une bataille après l’autre|Una batalla tras otra|Uma Batalha Após a Outra|Una battaglia dopo l’altra|Битва за битвой|一战再战|ワン・バトル・アフター・アナザー|Savaş Üstüne Savaş|=
baby|Million Dollar Baby|=|=|Menina de Ouro|=|Малышка на миллион|百万美元宝贝|ミリオンダラー・ベイビー|Milyonluk Bebek|=
departed|The Departed|Les Infiltrés|Infiltrados|Os Infiltrados|=|Отступники|无间道风云|ディパーテッド|Köstebek|Departed – Unter Feinden
country|No Country for Old Men|=|No es país para viejos|Onde os Fracos Não Têm Vez|Non è un paese per vecchi|Старикам тут не место|老无所依|ノーカントリー|İhtiyarlara Yer Yok|=
amadeus|Amadeus|=|=|=|=|Амадей|莫扎特传|アマデウス|=|=
gandhi|Gandhi|=|=|=|=|Ганди|甘地传|ガンジー|Gandi|=
platoon|Platoon|=|=|=|=|Взвод|野战排|プラトーン|Müfreze|=
joker|Joker|=|=|Coringa|=|Джокер|小丑|ジョーカー|=|=
bohemian|Bohemian Rhapsody|=|=|=|=|Богемская рапсодия|波希米亚狂想曲|ボヘミアン・ラプソディ|=|=
revenant|The Revenant|=|El renacido|O Regresso|Revenant - Redivivo|Выживший|荒野猎人|レヴェナント: 蘇えりし者|Diriliş|=
pianist|The Pianist|Le Pianiste|El pianista|O Pianista|Il pianista|Пианист|钢琴家|戦場のピアニスト|Piyanist|Der Pianist
phila|Philadelphia|=|=|Filadélfia|=|Филадельфия|费城故事|フィラデルフィア|=|=
darkest|Darkest Hour|Les Heures sombres|El instante más oscuro|O Destino de uma Nação|L’ora più buia|Тёмные времена|至暗时刻|ウィンストン・チャーチル/ヒトラーから世界を救った男|En Karanlık Saat|Die dunkelste Stunde
whale|The Whale|=|La ballena|A Baleia|=|Кит|鲸|ザ・ホエール|Balina|=
swan|Black Swan|=|Cisne negro|Cisne Negro|Il cigno nero|Чёрный лебедь|黑天鹅|ブラック・スワン|Siyah Kuğu|=
lala|La La Land|=|=|=|=|Ла-Ла Ленд|爱乐之城|ラ・ラ・ランド|Aşıklar Şehri|=
queen|The Queen|=|La reina|A Rainha|=|Королева|女王|クィーン|Kraliçe|Die Queen
rose|La Vie en Rose|La Môme|La vida en rosa|Piaf – Um Hino ao Amor|=|Жизнь в розовом цвете|玫瑰人生|エディット・ピアフ〜愛の讃歌〜|Kaldırım Serçesi|=
erin|Erin Brockovich|=|=|=|=|Эрин Брокович|永不妥协|エリン・ブロコビッチ|Tatlı Bela|=
monster|Monster|=|=|=|=|Монстр|女魔头|モンスター|Cani|=
misery|Misery|=|=|Louca Obsessão|Misery non deve morire|Мизери|危情十日|ミザリー|=|=
fargo|Fargo|=|=|=|=|Фарго|冰血暴|ファーゴ|=|=
cabaret|Cabaret|=|=|=|=|Кабаре|歌厅|キャバレー|Kabare|=
hours|The Hours|=|Las horas|As Horas|=|Часы|时时刻刻|めぐりあう時間たち|Saatler|=
ryan|Saving Private Ryan|Il faut sauver le soldat Ryan|Salvar al soldado Ryan|O Resgate do Soldado Ryan|Salvate il soldato Ryan|Спасти рядового Райана|拯救大兵瑞恩|プライベート・ライアン|Er Ryan’ı Kurtarmak|Der Soldat James Ryan
gravity|Gravity|=|=|Gravidade|=|Гравитация|地心引力|ゼロ・グラビティ|Yerçekimi|=
pi|Life of Pi|L’Odyssée de Pi|La vida de Pi|As Aventuras de Pi|Vita di Pi|Жизнь Пи|少年派的奇幻漂流|ライフ・オブ・パイ/トラと漂流した227日|Pi’nin Yaşamı|=
amelie|Amélie|Le Fabuleux Destin d’Amélie Poulain|=|O Fabuloso Destino de Amélie Poulain|Il favoloso mondo di Amélie|Амели|天使爱美丽|アメリ|=|Die fabelhafte Welt der Amélie
cyrano|Cyrano de Bergerac|=|=|=|=|Сирано де Бержерак|大鼻子情圣|シラノ・ド・ベルジュラック|=|=
haine|La Haine|=|El odio|O Ódio|L’odio|Ненависть|怒火青春|憎しみ|Protesto|Hass
prophet|A Prophet|Un prophète|Un profeta|O Profeta|Il profeta|Пророк|预言者|預言者|Yeraltı Peygamberi|Ein Prophet
amour|Amour|=|Amor|Amor|=|Любовь|爱|愛、アムール|Aşk|Liebe
timbuktu|Timbuktu|=|=|=|=|Тимбукту|廷巴克图|禁じられた歌声|=|=
metro|The Last Metro|Le Dernier Métro|El último metro|O Último Metrô|L’ultimo metrò|Последнее метро|最后一班地铁|終電車|Son Metro|Die letzte Metro
fall|Anatomy of a Fall|Anatomie d’une chute|Anatomía de una caída|Anatomia de uma Queda|Anatomia di una caduta|Анатомия падения|坠落的审判|落下の解剖学|Bir Düşüşün Anatomisi|Anatomie eines Falls
enfants|Au revoir les enfants|=|Adiós, muchachos|Adeus, Meninos|Arrivederci ragazzi|До свидания, дети|再见，孩子们|さよなら子供たち|Hoşçakalın Çocuklar|Auf Wiedersehen, Kinder
miser|Les Misérables|=|Los miserables|Os Miseráveis|I miserabili|Отверженные|悲惨世界|レ・ミゼラブル|Sefiller|=
illus|Lost Illusions|Illusions perdues|Las ilusiones perdidas|Ilusões Perdidas|Illusioni perdute|Утраченные иллюзии|幻灭|幻滅|Sönmüş Hayaller|Verlorene Illusionen
emilia|Emilia Pérez|=|=|=|=|Эмилия Перес|艾米莉亚·佩雷斯|エミリア・ペレス|=|=
""".strip().split('\n'):
    k, en, *t = row.split('|'); assert len(t) == 9, row
    t = [en if x == '=' else x for x in t] + [en]; FILMS[k] = dict(en=en, **dict(zip(L, t)))
# --- Personnes : nom | russe | chinois | japonais (les autres langues écrivent le nom en alphabet latin)
P = {}
for row in """
Tom Hanks|Том Хэнкс|汤姆·汉克斯|トム・ハンクス
Leonardo DiCaprio|Леонардо Ди Каприо|莱昂纳多·迪卡普里奥|レオナルド・ディカプリオ
Joaquin Phoenix|Хоакин Феникс|杰昆·菲尼克斯|ホアキン・フェニックス
Rami Malek|Рами Малек|拉米·马雷克|ラミ・マレック
Russell Crowe|Рассел Кроу|罗素·克劳|ラッセル・クロウ
Anthony Hopkins|Энтони Хопкинс|安东尼·霍普金斯|アンソニー・ホプキンス
Marlon Brando|Марлон Брандо|马龙·白兰度|マーロン・ブランド
Jack Nicholson|Джек Николсон|杰克·尼科尔森|ジャック・ニコルソン
Dustin Hoffman|Дастин Хоффман|达斯汀·霍夫曼|ダスティン・ホフマン
Adrien Brody|Эдриен Броуди|阿德里安·布罗迪|エイドリアン・ブロディ
Cillian Murphy|Киллиан Мёрфи|基里安·墨菲|キリアン・マーフィー
Gary Oldman|Гэри Олдман|加里·奥德曼|ゲイリー・オールドマン
Brendan Fraser|Брендан Фрейзер|布兰登·费舍|ブレンダン・フレイザー
Colin Firth|Колин Фёрт|科林·费尔斯|コリン・ファース
Jean Dujardin|Жан Дюжарден|让·杜雅尔丹|ジャン・デュジャルダン
Ben Kingsley|Бен Кингсли|本·金斯利|ベン・キングズレー
Michael B. Jordan|Майкл Б. Джордан|迈克尔·B·乔丹|マイケル・B・ジョーダン
Will Smith|Уилл Смит|威尔·史密斯|ウィル・スミス
Eddie Redmayne|Эдди Редмэйн|埃迪·雷德梅恩|エディ・レッドメイン
Matthew McConaughey|Мэттью Макконахи|马修·麦康纳|マシュー・マコノヒー
Daniel Day-Lewis|Дэниел Дэй-Льюис|丹尼尔·戴-刘易斯|ダニエル・デイ=ルイス
Al Pacino|Аль Пачино|阿尔·帕西诺|アル・パチーノ
Robert De Niro|Роберт Де Ниро|罗伯特·德尼罗|ロバート・デ・ニーロ
Brad Pitt|Брэд Питт|布拉德·皮特|ブラッド・ピット
Tom Cruise|Том Круз|汤姆·克鲁斯|トム・クルーズ
Nicolas Cage|Николас Кейдж|尼古拉斯·凯奇|ニコラス・ケイジ
Natalie Portman|Натали Портман|娜塔莉·波特曼|ナタリー・ポートマン
Emma Stone|Эмма Стоун|艾玛·斯通|エマ・ストーン
Julia Roberts|Джулия Робертс|朱莉娅·罗伯茨|ジュリア・ロバーツ
Nicole Kidman|Николь Кидман|妮可·基德曼|ニコール・キッドマン
Charlize Theron|Шарлиз Терон|查理兹·塞隆|シャーリーズ・セロン
Marion Cotillard|Марион Котийяр|玛丽昂·歌迪亚|マリオン・コティヤール
Helen Mirren|Хелен Миррен|海伦·米伦|ヘレン・ミレン
Jodie Foster|Джоди Фостер|朱迪·福斯特|ジョディ・フォスター
Kate Winslet|Кейт Уинслет|凯特·温丝莱特|ケイト・ウィンスレット
Michelle Yeoh|Мишель Йео|杨紫琼|ミシェル・ヨー
Frances McDormand|Фрэнсис Макдорманд|弗兰西斯·麦克多蒙德|フランシス・マクドーマンド
Meryl Streep|Мерил Стрип|梅丽尔·斯特里普|メリル・ストリープ
Cate Blanchett|Кейт Бланшетт|凯特·布兰切特|ケイト・ブランシェット
Kathy Bates|Кэти Бейтс|凯西·贝茨|キャシー・ベイツ
Gwyneth Paltrow|Гвинет Пэлтроу|格温妮斯·帕特洛|グウィネス・パルトロー
Liza Minnelli|Лайза Миннелли|丽莎·明内利|ライザ・ミネリ
Sandra Bullock|Сандра Буллок|桑德拉·布洛克|サンドラ・ブロック
Jessie Buckley|Джесси Бакли|杰西·巴克利|ジェシー・バックリー
Angelina Jolie|Анджелина Джоли|安吉丽娜·朱莉|アンジェリーナ・ジョリー
Scarlett Johansson|Скарлетт Йоханссон|斯嘉丽·约翰逊|スカーレット・ヨハンソン
Jennifer Lawrence|Дженнифер Лоуренс|詹妮弗·劳伦斯|ジェニファー・ローレンス
Hilary Swank|Хилари Суэнк|希拉里·斯万克|ヒラリー・スワンク
Penélope Cruz|Пенелопа Крус|佩内洛普·克鲁兹|ペネロペ・クルス
James Cameron|Джеймс Кэмерон|詹姆斯·卡梅隆|ジェームズ・キャメロン
Steven Spielberg|Стивен Спилберг|史蒂文·斯皮尔伯格|スティーヴン・スピルバーグ
Peter Jackson|Питер Джексон|彼得·杰克逊|ピーター・ジャクソン
Christopher Nolan|Кристофер Нолан|克里斯托弗·诺兰|クリストファー・ノーラン
Martin Scorsese|Мартин Скорсезе|马丁·斯科塞斯|マーティン・スコセッシ
Clint Eastwood|Клинт Иствуд|克林特·伊斯特伍德|クリント・イーストウッド
Bong Joon-ho|Пон Джун Хо|奉俊昊|ポン・ジュノ
Guillermo del Toro|Гильермо дель Торо|吉尔莫·德尔·托罗|ギレルモ・デル・トロ
Alfonso Cuarón|Альфонсо Куарон|阿方索·卡隆|アルフォンソ・キュアロン
Ang Lee|Энг Ли|李安|アン・リー
Mel Gibson|Мел Гибсон|梅尔·吉布森|メル・ギブソン
Kevin Costner|Кевин Костнер|凯文·科斯特纳|ケビン・コスナー
Damien Chazelle|Дэмьен Шазелл|达米恩·查泽雷|デイミアン・チャゼル
Robert Zemeckis|Роберт Земекис|罗伯特·泽米吉斯|ロバート・ゼメキス
Quentin Tarantino|Квентин Тарантино|昆汀·塔伦蒂诺|クエンティン・タランティーノ
Stanley Kubrick|Стэнли Кубрик|斯坦利·库布里克|スタンリー・キューブリック
Ridley Scott|Ридли Скотт|雷德利·斯科特|リドリー・スコット
George Lucas|Джордж Лукас|乔治·卢卡斯|ジョージ・ルーカス
""".strip().split('\n'):
    n, ru, zh, ja = row.split('|'); P[n] = dict(en=n, ru=ru, zh=zh, ja=ja, **{l: n for l in ('fr', 'es', 'pt', 'it', 'tr', 'de', 'id')})
# --- Palmarès relus (année de sortie du film), pour contrôler chaque bonne réponse et chaque mauvaise
PICT = {1972:'godfather',1975:'cuckoo',1976:'rocky',1982:'gandhi',1984:'amadeus',1986:'platoon',1988:'rainman',1990:'wolves',1991:'lambs',1993:'schindler',1994:'gump',1995:'brave',1997:'titanic',1998:'shakes',1999:'beauty',2000:'gladiator',2001:'mind',2002:'chicago',2003:'rings',2004:'baby',2006:'departed',2007:'country',2008:'slumdog',2010:'speech',2011:'artist',2012:'argo',2013:'slave',2014:'birdman',2015:'spotlight',2016:'moonlight',2017:'water',2018:'greenbook',2019:'parasite',2020:'nomad',2021:'coda',2022:'everything',2023:'oppen',2024:'anora',2025:'battle'}
CESAR = {1981:'metro',1988:'enfants',1991:'cyrano',1996:'haine',2002:'amelie',2003:'pianist',2010:'prophet',2012:'artist',2013:'amour',2015:'timbuktu',2020:'miser',2022:'illus',2024:'fall',2025:'emilia'}
T = {
 'actor': ('Who won the Oscar for Best Actor for “{f}”?', 'Qui a remporté l’Oscar du meilleur acteur pour « {f} » ?', '¿Quién ganó el Óscar al mejor actor por «{f}»?', 'Quem ganhou o Oscar de melhor ator por “{f}”?', 'Chi ha vinto l’Oscar come miglior attore per “{f}”?', 'Кто получил «Оскар» за лучшую мужскую роль в фильме «{f}»?', '谁凭借《{f}》获得奥斯卡最佳男主角奖？', '『{f}』でアカデミー主演男優賞を受賞したのは誰？', '“{f}” filmiyle En İyi Erkek Oyuncu Oscar’ını kim kazandı?', 'Wer gewann für „{f}“ den Oscar als bester Hauptdarsteller?', 'Siapa yang memenangkan Oscar Aktor Terbaik lewat “{f}”?'),
 'actress': ('Who won the Oscar for Best Actress for “{f}”?', 'Qui a remporté l’Oscar de la meilleure actrice pour « {f} » ?', '¿Quién ganó el Óscar a la mejor actriz por «{f}»?', 'Quem ganhou o Oscar de melhor atriz por “{f}”?', 'Chi ha vinto l’Oscar come miglior attrice per “{f}”?', 'Кто получил «Оскар» за лучшую женскую роль в фильме «{f}»?', '谁凭借《{f}》获得奥斯卡最佳女主角奖？', '『{f}』でアカデミー主演女優賞を受賞したのは誰？', '“{f}” filmiyle En İyi Kadın Oyuncu Oscar’ını kim kazandı?', 'Wer gewann für „{f}“ den Oscar als beste Hauptdarstellerin?', 'Siapa yang memenangkan Oscar Aktris Terbaik lewat “{f}”?'),
 'director': ('Who won the Oscar for Best Director for “{f}”?', 'Qui a remporté l’Oscar du meilleur réalisateur pour « {f} » ?', '¿Quién ganó el Óscar al mejor director por «{f}»?', 'Quem ganhou o Oscar de melhor diretor por “{f}”?', 'Chi ha vinto l’Oscar per la miglior regia con “{f}”?', 'Кто получил «Оскар» за лучшую режиссуру фильма «{f}»?', '谁凭借《{f}》获得奥斯卡最佳导演奖？', '『{f}』でアカデミー監督賞を受賞したのは誰？', '“{f}” filmiyle En İyi Yönetmen Oscar’ını kim kazandı?', 'Wer gewann für „{f}“ den Oscar für die beste Regie?', 'Siapa yang memenangkan Oscar Sutradara Terbaik lewat “{f}”?'),
 'picture': ('Which film won the Oscar for Best Picture at the {y} ceremony?', 'Quel film a remporté l’Oscar du meilleur film à la cérémonie de {y} ?', '¿Qué película ganó el Óscar a la mejor película en la ceremonia de {y}?', 'Qual filme ganhou o Oscar de melhor filme na cerimônia de {y}?', 'Quale film ha vinto l’Oscar per il miglior film alla cerimonia del {y}?', 'Какой фильм получил «Оскар» как лучший фильм на церемонии {y} года?', '哪部电影在{y}年的颁奖礼上获得奥斯卡最佳影片奖？', '{y}年の授賞式でアカデミー作品賞を受賞した映画はどれ？', '{y} yılındaki törende En İyi Film Oscar’ını hangi film kazandı?', 'Welcher Film gewann bei der Verleihung {y} den Oscar als bester Film?', 'Film apa yang memenangkan Oscar Film Terbaik pada upacara tahun {y}?'),
 'actor_y': ('Who won the Oscar for Best Actor at the {y} ceremony?', 'Qui a remporté l’Oscar du meilleur acteur à la cérémonie de {y} ?', '¿Quién ganó el Óscar al mejor actor en la ceremonia de {y}?', 'Quem ganhou o Oscar de melhor ator na cerimônia de {y}?', 'Chi ha vinto l’Oscar come miglior attore alla cerimonia del {y}?', 'Кто получил «Оскар» за лучшую мужскую роль на церемонии {y} года?', '谁在{y}年的颁奖礼上获得奥斯卡最佳男主角奖？', '{y}年の授賞式でアカデミー主演男優賞を受賞したのは誰？', '{y} yılındaki törende En İyi Erkek Oyuncu Oscar’ını kim kazandı?', 'Wer gewann bei der Verleihung {y} den Oscar als bester Hauptdarsteller?', 'Siapa yang memenangkan Oscar Aktor Terbaik pada upacara tahun {y}?'),
 'actress_y': ('Who won the Oscar for Best Actress at the {y} ceremony?', 'Qui a remporté l’Oscar de la meilleure actrice à la cérémonie de {y} ?', '¿Quién ganó el Óscar a la mejor actriz en la ceremonia de {y}?', 'Quem ganhou o Oscar de melhor atriz na cerimônia de {y}?', 'Chi ha vinto l’Oscar come miglior attrice alla cerimonia del {y}?', 'Кто получил «Оскар» за лучшую женскую роль на церемонии {y} года?', '谁在{y}年的颁奖礼上获得奥斯卡最佳女主角奖？', '{y}年の授賞式でアカデミー主演女優賞を受賞したのは誰？', '{y} yılındaki törende En İyi Kadın Oyuncu Oscar’ını kim kazandı?', 'Wer gewann bei der Verleihung {y} den Oscar als beste Hauptdarstellerin?', 'Siapa yang memenangkan Oscar Aktris Terbaik pada upacara tahun {y}?'),
 'cesar': ('Which film won France’s César Award for Best Film at the {y} ceremony?', 'Quel film a remporté le César du meilleur film à la cérémonie de {y} ?', '¿Qué película ganó el César a la mejor película en la ceremonia de {y}?', 'Qual filme ganhou o César de melhor filme na cerimônia de {y}?', 'Quale film ha vinto il César per il miglior film alla cerimonia del {y}?', 'Какой фильм получил французскую премию «Сезар» как лучший фильм на церемонии {y} года?', '哪部电影在{y}年的颁奖礼上获得法国恺撒奖最佳影片奖？', '{y}年の授賞式でフランスのセザール賞作品賞を受賞した映画はどれ？', '{y} yılındaki törende Fransa’nın En İyi Film César’ını hangi film kazandı?', 'Welcher Film gewann bei der Verleihung {y} den französischen César als bester Film?', 'Film apa yang memenangkan penghargaan César Prancis untuk Film Terbaik pada upacara tahun {y}?'),
}
SRC = {'actor': 'Academy Awards, Best Actor winners', 'actor_y': 'Academy Awards, Best Actor winners', 'actress': 'Academy Awards, Best Actress winners', 'actress_y': 'Academy Awards, Best Actress winners', 'director': 'Academy Awards, Best Director winners', 'picture': 'Academy Awards, Best Picture winners', 'cesar': 'César Awards, Best Film winners'}
Q = []  # (gabarit, film ou année, bonne réponse, trois mauvaises, niveau)
A = lambda t, f, good, bad, lv: Q.append((t, f, good, bad.split('/'), lv))
for f, g, b, lv in [('revenant','Leonardo DiCaprio','Brad Pitt/Tom Cruise/Tom Hanks',1),('joker','Joaquin Phoenix','Leonardo DiCaprio/Brad Pitt/Jack Nicholson',1),('gladiator','Russell Crowe','Mel Gibson/Brad Pitt/Tom Cruise',1),('gump','Tom Hanks','Tom Cruise/Dustin Hoffman/Nicolas Cage',1),('lambs','Anthony Hopkins','Jack Nicholson/Gary Oldman/Al Pacino',1),('godfather','Marlon Brando','Robert De Niro/Jack Nicholson/Dustin Hoffman',1),('bohemian','Rami Malek','Eddie Redmayne/Cillian Murphy/Colin Firth',1),('oppen','Cillian Murphy','Matthew McConaughey/Gary Oldman/Joaquin Phoenix',1),('whale','Brendan Fraser','Russell Crowe/Will Smith/Nicolas Cage',2),('speech','Colin Firth','Eddie Redmayne/Gary Oldman/Anthony Hopkins',2),('pianist','Adrien Brody','Jean Dujardin/Daniel Day-Lewis/Rami Malek',2),('cuckoo','Jack Nicholson','Al Pacino/Robert De Niro/Dustin Hoffman',2),('rainman','Dustin Hoffman','Tom Cruise/Robert De Niro/Tom Hanks',2),('darkest','Gary Oldman','Colin Firth/Anthony Hopkins/Ben Kingsley',2),('artist','Jean Dujardin','Adrien Brody/Colin Firth/Daniel Day-Lewis',2),('gandhi','Ben Kingsley','Daniel Day-Lewis/Anthony Hopkins/Al Pacino',2),('phila','Tom Hanks','Al Pacino/Nicolas Cage/Daniel Day-Lewis',3)]: A('actor', f, g, b, lv)
for f, g, b, lv in [('swan','Natalie Portman','Scarlett Johansson/Emma Stone/Angelina Jolie',1),('lala','Emma Stone','Jennifer Lawrence/Natalie Portman/Scarlett Johansson',1),('erin','Julia Roberts','Sandra Bullock/Nicole Kidman/Angelina Jolie',1),('rose','Marion Cotillard','Penélope Cruz/Kate Winslet/Natalie Portman',1),('everything','Michelle Yeoh','Frances McDormand/Sandra Bullock/Cate Blanchett',1),('queen','Helen Mirren','Meryl Streep/Kate Winslet/Cate Blanchett',1),('lambs','Jodie Foster','Julia Roberts/Kathy Bates/Nicole Kidman',2),('monster','Charlize Theron','Hilary Swank/Angelina Jolie/Nicole Kidman',2),('misery','Kathy Bates','Jodie Foster/Meryl Streep/Frances McDormand',2),('baby','Hilary Swank','Charlize Theron/Jennifer Lawrence/Sandra Bullock',2),('hours','Nicole Kidman','Julia Roberts/Gwyneth Paltrow/Charlize Theron',2),('shakes','Gwyneth Paltrow','Cate Blanchett/Kate Winslet/Helen Mirren',2),('nomad','Frances McDormand','Meryl Streep/Kathy Bates/Jodie Foster',2),('cabaret','Liza Minnelli','Meryl Streep/Jodie Foster/Kathy Bates',3),('fargo','Frances McDormand','Hilary Swank/Jodie Foster/Gwyneth Paltrow',3)]: A('actress', f, g, b, lv)
for f, g, b, lv in [('titanic','James Cameron','Steven Spielberg/George Lucas/Ridley Scott',1),('schindler','Steven Spielberg','Martin Scorsese/Stanley Kubrick/Clint Eastwood',1),('rings','Peter Jackson','George Lucas/James Cameron/Christopher Nolan',1),('oppen','Christopher Nolan','Quentin Tarantino/Ridley Scott/Martin Scorsese',1),('ryan','Steven Spielberg','Clint Eastwood/Mel Gibson/Ridley Scott',1),('parasite','Bong Joon-ho','Ang Lee/Quentin Tarantino/Guillermo del Toro',1),('brave','Mel Gibson','Kevin Costner/Ridley Scott/Clint Eastwood',1),('gump','Robert Zemeckis','Steven Spielberg/James Cameron/Quentin Tarantino',2),('departed','Martin Scorsese','Quentin Tarantino/Clint Eastwood/Christopher Nolan',2),('water','Guillermo del Toro','Alfonso Cuarón/Peter Jackson/Damien Chazelle',2),('lala','Damien Chazelle','Christopher Nolan/Quentin Tarantino/Ang Lee',2),('pi','Ang Lee','Bong Joon-ho/Peter Jackson/James Cameron',2),('gravity','Alfonso Cuarón','Christopher Nolan/Ridley Scott/James Cameron',2),('wolves','Kevin Costner','Clint Eastwood/Mel Gibson/Martin Scorsese',2),('baby','Clint Eastwood','Martin Scorsese/Kevin Costner/Robert Zemeckis',2)]: A('director', f, g, b, lv)
for y, bad, lv in [(1997,'gump/gladiator/brave',1),(2003,'gladiator/titanic/chicago',1),(2019,'greenbook/nomad/moonlight',1),(2023,'anora/everything/coda',1),(1993,'rainman/titanic/beauty',2),(1994,'lambs/titanic/wolves',2),(2000,'mind/brave/titanic',2),(1991,'schindler/rainman/platoon',2),(2025,'anora/oppen/everything',2),(2024,'oppen/everything/coda',2),(2022,'nomad/oppen/parasite',2),(2008,'departed/speech/artist',2),(2011,'argo/speech/birdman',2),(1972,'rocky/cuckoo/amadeus',2),(1976,'godfather/cuckoo/gandhi',2),(1999,'shakes/mind/chicago',3),(2001,'chicago/beauty/shakes',3),(2006,'country/baby/slumdog',3),(2012,'slave/speech/spotlight',3),(2015,'moonlight/birdman/greenbook',3),(2017,'moonlight/greenbook/birdman',3),(1984,'gandhi/platoon/rainman',3)]: A('picture', y + 1, PICT[y], bad, lv)
A('actor_y', 2026, 'Michael B. Jordan', 'Leonardo DiCaprio/Adrien Brody/Cillian Murphy', 2)
A('actress_y', 2026, 'Jessie Buckley', 'Emma Stone/Michelle Yeoh/Jennifer Lawrence', 3)
for y, bad, lv in [(2002,'cyrano/pianist/amour',2),(2024,'emilia/illus/miser',2),(2012,'amour/prophet/timbuktu',2),(1991,'haine/enfants/amelie',3),(1996,'cyrano/amelie/enfants',3),(2003,'amelie/artist/prophet',3),(2010,'artist/amour/pianist',3),(2020,'illus/timbuktu/fall',3),(2025,'fall/illus/miser',3),(1981,'enfants/cyrano/haine',3)]: A('cesar', y, CESAR[y], bad, lv)
out, seen = [], {n: 0 for n in range(4)}
for i, (t, key, good, bad, lv) in enumerate(Q):
    people = t in ('actor', 'actress', 'director', 'actor_y', 'actress_y'); bank = P if people else FILMS
    assert len(set(bad + [good])) == 4 and all(b in bank for b in bad + [good]), (t, key)
    if t == 'picture': assert all(b in PICT.values() for b in bad)
    if t == 'cesar': assert all(b in CESAR.values() for b in bad)
    pos = [2, 0, 3, 1][i % 4]; opts = bad[:pos] + [good] + bad[pos:]; seen[pos] += 1
    txt = lambda l, tpl: tpl.replace('{f}', FILMS[key][l] if isinstance(key, str) else '').replace('{y}', str(key))
    q = dict(theme='cinema', question=txt('en', T[t][0]), options=[bank[o]['en'] for o in opts], answer=pos, level=lv, source=SRC[t],
             i18n={l: dict(question=txt(l, T[t][n + 1]), options=[bank[o][l] for o in opts]) for n, l in enumerate(L)})
    for l in L: assert len(set(q['i18n'][l]['options'])) == 4, (l, q['question'])
    out.append(q)
assert len({q['question'] for q in out}) == len(out)
json.dump(add_langs(out), open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(out), 'questions ; niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; places', seen)
