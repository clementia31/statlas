"""Lot 24 (1er janv. 2027, demande de Clem : famille 3, cinéma, arts et cuisine, sans être centré sur l'Europe ni sur Hollywood), treize langues, non relues.
Usage : python3 scripts/quiz/lot_024.py data/seeds/quiz/lot-024.json
Trois parties, toutes avec un pays pour réponse (noms de pays : lot_018_countries.json) :
- `culture` : traditions vivantes (musiques, danses, théâtres, savoir-faire, fêtes) inscrites par UN seul pays au patrimoine immatériel de l'UNESCO, plus le
  tango (inscrit par l'Argentine et l'Uruguay : on demande le second). Pays de chaque inscription relu le 1er janv. 2027 sur la liste « UNESCO Intangible
  Cultural Heritage Lists » de Wikipédia (copie wikiwand), et sur ich.unesco.org pour le tango (décision 4.COM 13.01).
- `food` : quatre inscriptions UNESCO de plus (même source).
- `cinema` : Oscar du meilleur film international, « quel pays l'a remporté avec ce film ? » (le prix va au pays qui présente le film). Lauréats relus le
  1er janv. 2027 sur oscars.fandom.com (jusqu'à la cérémonie de 2022) ; « I'm Still Here » (Brésil, cérémonie de 2025) relu dans la presse (NPR, Agência Brasil).
Règles : une mauvaise réponse ne doit pas pouvoir se défendre. Donc jamais un pays qui partage la tradition (Malaisie pour batik, wayang, gamelan, angklung et
pencak silat ; Corée du Nord ; Inde pour les Bauls et le jamdani ; Cambodge, Laos et Birmanie pour le khon et Songkran ; Maroc et Tunisie pour le raï ;
Haïti et Venezuela pour le merengue ; Paraguay, Brésil et Uruguay pour le chamamé ; Argentine, Brésil, Uruguay et Bolivie pour le tereré ; Japon pour les
haenyeo ; Estonie et Russie pour le sauna ; Royaume-Uni pour le hurling ; Angola pour la capoeira ; Togo et Côte d'Ivoire pour le kente), et jamais un pays
coproducteur d'un film (France pour Amour, Le Client, La grande bellezza, Les Invasions barbares, Soleil trompeur et I'm Still Here ; Espagne pour
Dans ses yeux et Une femme fantastique ; Suède et Pays-Bas pour Drunk ; Danemark pour Ida ; Royaume-Uni pour Tsotsi). L'énoncé ne contient jamais le nom
du pays réponse, dans aucune langue (vérifié par le script).
Écartés : fêtes et cérémonies religieuses (Kumbh Mela, Durga Puja, Timkat, derviches tourneurs), traditions dont le nom donne le pays (polonaise, crèche de
Cracovie, massage thaï, harpe irlandaise, rumba cubaine ou congolaise), traditions disputées (duduk, khöömei, Manas, man'ouché, tbourida), « Tigre et Dragon »
(Taïwan n'est pas membre de l'ONU), carnavals de Barranquilla et de Bâle (les questions de villes du lot 23 donnent la réponse), « No Man's Land », « La Zone d'intérêt » et « À l'Ouest, rien de nouveau » (pays non relu à la source)."""
import json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id', 'el', 'pl']; L = A[1:]
Z = lambda s: dict(zip(A, s.split('|')))
C = json.load(open(os.path.join(HERE, 'lot_018_countries.json')))
UN = Z('{}: which country put this tradition on UNESCO’s intangible heritage list?|{} : quel pays a fait inscrire cette tradition au patrimoine immatériel de l’UNESCO ?|{}: ¿qué país inscribió esta tradición en el patrimonio inmaterial de la UNESCO?|{}: que país inscreveu esta tradição no patrimônio imaterial da UNESCO?|{}: quale paese ha iscritto questa tradizione nel patrimonio immateriale dell’UNESCO?|{}: какая страна внесла эту традицию в список нематериального наследия ЮНЕСКО?|{}：哪个国家将这一传统列入了联合国教科文组织非物质文化遗产名录？|{}：この伝統をユネスコ無形文化遺産に登録した国はどこ？|{}: Bu geleneği UNESCO somut olmayan kültürel miras listesine hangi ülke yazdırdı?|{}: Welches Land ließ diese Tradition in die UNESCO-Liste des immateriellen Kulturerbes aufnehmen?|{}: negara mana yang mendaftarkan tradisi ini ke daftar warisan budaya takbenda UNESCO?|{}: ποια χώρα ενέγραψε αυτή την παράδοση στον κατάλογο άυλης πολιτιστικής κληρονομιάς της UNESCO;|{}: który kraj wpisał tę tradycję na listę niematerialnego dziedzictwa UNESCO?')
TANGO = Z('Tango: which country put it on UNESCO’s intangible heritage list together with Argentina?|Le tango : quel pays l’a fait inscrire au patrimoine immatériel de l’UNESCO avec l’Argentine ?|El tango: ¿qué país lo inscribió en el patrimonio inmaterial de la UNESCO junto con Argentina?|O tango: que país o inscreveu no patrimônio imaterial da UNESCO junto com a Argentina?|Il tango: quale paese lo ha iscritto nel patrimonio immateriale dell’UNESCO insieme all’Argentina?|Танго: какая страна внесла его в список нематериального наследия ЮНЕСКО вместе с Аргентиной?|探戈：哪个国家与阿根廷共同将其列入了联合国教科文组织非物质文化遗产名录？|タンゴ：アルゼンチンと共同でユネスコ無形文化遺産に登録した国はどこ？|Tango: Arjantin ile birlikte UNESCO somut olmayan kültürel miras listesine hangi ülke yazdırdı?|Tango: Welches Land ließ ihn gemeinsam mit Argentinien in die UNESCO-Liste des immateriellen Kulturerbes aufnehmen?|Tango: negara mana yang mendaftarkannya ke daftar warisan budaya takbenda UNESCO bersama Argentina?|Τάνγκο: ποια χώρα το ενέγραψε στον κατάλογο άυλης πολιτιστικής κληρονομιάς της UNESCO μαζί με την Αργεντινή;|Tango: który kraj wpisał je na listę niematerialnego dziedzictwa UNESCO wspólnie z Argentyną?')
OSCAR = Z('“{}” ({}): which country won the Oscar for Best International Feature Film with this film?|« {} » ({}) : avec ce film, quel pays a remporté l’Oscar du meilleur film international ?|«{}» ({}): ¿qué país ganó el Óscar a la mejor película internacional con esta película?|“{}” ({}): que país ganhou o Oscar de melhor filme internacional com este filme?|«{}» ({}): quale paese ha vinto l’Oscar al miglior film internazionale con questo film?|«{}» ({}): какая страна получила «Оскар» за лучший международный фильм с этой картиной?|《{}》（{}年）：哪个国家凭借这部电影获得了奥斯卡最佳国际影片奖？|『{}』（{}年）：この映画でアカデミー国際長編映画賞を受賞した国はどこ？|“{}” ({}): Bu filmle En İyi Uluslararası Film Oscar’ını hangi ülke kazandı?|„{}“ ({}): Welches Land gewann mit diesem Film den Oscar für den besten internationalen Film?|“{}” ({}): negara mana yang memenangkan Oscar Film Internasional Terbaik lewat film ini?|«{}» ({}): ποια χώρα κέρδισε το Όσκαρ Καλύτερης Διεθνούς Ταινίας με αυτή την ταινία;|„{}” ({}): który kraj zdobył Oscara za najlepszy film międzynarodowy dzięki temu filmowi?')
# Précision entre parenthèses après le nom (aucun accord à faire, dans aucune langue)
D = {'M': 'music genre|genre musical|género musical|gênero musical|genere musicale|музыкальный жанр|音乐类型|音楽ジャンル|müzik türü|Musikgenre|genre musik|μουσικό είδος|gatunek muzyczny',
     'MD': 'music and dance|musique et danse|música y danza|música e dança|musica e danza|музыка и танец|音乐与舞蹈|音楽と舞踊|müzik ve dans|Musik und Tanz|musik dan tarian|μουσική και χορός|muzyka i taniec',
     'DA': 'dance|danse|danza|dança|danza|танец|舞蹈|舞踊|dans|Tanz|tarian|χορός|taniec',
     'T': 'traditional theatre|théâtre traditionnel|teatro tradicional|teatro tradicional|teatro tradizionale|традиционный театр|传统戏剧|伝統演劇|geleneksel tiyatro|traditionelles Theater|teater tradisional|παραδοσιακό θέατρο|teatr tradycyjny',
     'P': 'puppet theatre|théâtre de marionnettes|teatro de títeres|teatro de marionetes|teatro di marionette|театр кукол|木偶戏|人形劇|kukla tiyatrosu|Puppentheater|teater boneka|κουκλοθέατρο|teatr lalek',
     'K': 'masked dance drama|théâtre dansé masqué|danza teatral con máscaras|dança dramática com máscaras|danza teatrale in maschera|танцевальная драма в масках|面具舞剧|仮面舞踊劇|maskeli dans tiyatrosu|Maskentanzdrama|sendratari topeng|χοροθέατρο με μάσκες|taneczny teatr masek',
     'S': 'sung storytelling|récit chanté|relato cantado|narrativa cantada|racconto cantato|песенное сказание|说唱艺术|語り物音楽|şarkılı anlatı|gesungene Erzählkunst|seni bercerita yang dinyanyikan|τραγουδιστή αφήγηση|śpiewana opowieść',
     'V': 'traditional singing|chant traditionnel|canto tradicional|canto tradicional|canto tradizionale|традиционное пение|传统歌唱|伝統歌唱|geleneksel şarkı söyleme|traditioneller Gesang|nyanyian tradisional|παραδοσιακό τραγούδι|tradycyjny śpiew',
     'O': 'percussion orchestra|orchestre de percussions|orquesta de percusión|orquestra de percussão|orchestra di percussioni|оркестр ударных инструментов|打击乐合奏|打楽器合奏|vurmalı çalgılar topluluğu|Schlaginstrumenten-Orchester|orkes perkusi|ορχήστρα κρουστών|orkiestra instrumentów perkusyjnych',
     'I': 'musical instrument|instrument de musique|instrumento musical|instrumento musical|strumento musicale|музыкальный инструмент|乐器|楽器|çalgı|Musikinstrument|alat musik|μουσικό όργανο|instrument muzyczny',
     'A': 'martial art|art martial|arte marcial|arte marcial|arte marziale|боевое искусство|武术|武術|dövüş sanatı|Kampfkunst|seni bela diri|πολεμική τέχνη|sztuka walki',
     'X': 'traditional textile|textile traditionnel|tejido tradicional|tecido tradicional|tessuto tradizionale|традиционная ткань|传统织物|伝統織物|geleneksel kumaş|traditioneller Stoff|kain tradisional|παραδοσιακό ύφασμα|tradycyjna tkanina',
     'G': 'traditional sport|sport traditionnel|deporte tradicional|esporte tradicional|sport tradizionale|традиционный вид спорта|传统体育|伝統スポーツ|geleneksel spor|traditioneller Sport|olahraga tradisional|παραδοσιακό άθλημα|sport tradycyjny',
     'E': 'equestrian tradition|tradition équestre|tradición ecuestre|tradição equestre|tradizione equestre|конная традиция|马术传统|馬術の伝統|binicilik geleneği|Reitertradition|tradisi berkuda|ιππική παράδοση|tradycja jeździecka',
     'Y': 'traditional New Year festival|fête traditionnelle du Nouvel An|fiesta tradicional de Año Nuevo|festa tradicional de Ano-Novo|festa tradizionale di Capodanno|традиционный Новый год|传统新年|伝統的な新年の祭り|geleneksel yeni yıl festivali|traditionelles Neujahrsfest|festival tahun baru tradisional|παραδοσιακή γιορτή της Πρωτοχρονιάς|tradycyjne święto Nowego Roku',
     'C': 'carnival|carnaval|carnaval|carnaval|carnevale|карнавал|狂欢节|カーニバル|karnaval|Karneval|karnaval|καρναβάλι|karnawał',
     'W': 'women free divers|plongeuses en apnée|mujeres buceadoras|mulheres mergulhadoras|donne tuffatrici|женщины-ныряльщицы|女性潜水者|海に潜る女性たち|kadın dalgıçlar|Taucherinnen|perempuan penyelam|γυναίκες δύτριες|kobiety nurkujące',
     'R': 'dish of rice and fish|plat de riz au poisson|plato de arroz con pescado|prato de arroz com peixe|piatto di riso e pesce|блюдо из риса и рыбы|鱼肉饭|魚と米の料理|balıklı pilav yemeği|Reis-Fisch-Gericht|hidangan nasi dan ikan|πιάτο με ρύζι και ψάρι|danie z ryżu i ryby',
     'H': 'cold yerba mate drink|boisson froide au maté|bebida fría de yerba mate|bebida gelada de erva-mate|bevanda fredda al mate|холодный напиток из мате|冷泡马黛茶|冷たいマテ茶|soğuk mate içeceği|kaltes Mate-Getränk|minuman mate dingin|κρύο ρόφημα μάτε|zimny napój z yerba mate',
     'Q': 'wine-making in clay jars|vinification en jarres d’argile|vinificación en tinajas de barro|vinificação em ânforas de barro|vinificazione in anfore di terracotta|виноделие в глиняных кувшинах|陶罐酿酒法|素焼きの甕でのワイン造り|kil küplerde şarap yapımı|Weinbereitung in Tonamphoren|pembuatan anggur dalam tempayan tanah liat|οινοποίηση σε πήλινα πιθάρια|wyrób wina w glinianych amforach'}
D = {k: Z(v) for k, v in D.items()}
# thème | niveau | pays | trois autres | précision | nom (alphabet latin) | ru | zh | ja | el | autres graphies « fr=…;es=… »
NAMED = '''culture|1|ES|PT IT MX|MD|Flamenco|Фламенко|弗拉门戈|フラメンコ|Φλαμένκο|
culture|1|PT|ES BR IT|M|Fado|Фаду|法朵|ファド|Φάντο|
culture|1|JM|CU BR NG|M|Reggae|Регги|雷鬼|レゲエ|Ρέγκε|
culture|1|MX|ES CO AR|M|Mariachi|Мариачи|马里亚奇|マリアッチ|Μαριάτσι|
culture|2|GR|IT PT HU|M|Rebetiko|Ребетико|雷贝蒂科|レベティコ|Ρεμπέτικο|
culture|3|CV|BR SN MZ|M|Morna|Морна|莫尔纳|モルナ|Μόρνα|
culture|2|DZ|EG LB SN|M|Raï|Раи|拉伊|ライ|Ράι|
culture|2|DO|CU MX AR|MD|Merengue|Меренге|默朗格|メレンゲ|Μερένγκε|
culture|2|DO|CU BR ES|MD|Bachata|Бачата|巴恰塔|バチャータ|Μπατσάτα|
culture|3|AR|CL MX CO|MD|Chamamé|Чамаме|查马梅|チャマメ|Τσαμαμέ|
culture|3|BR|CU AR PT|MD|Frevo|Фрево|弗雷沃|フレーヴォ|Φρέβο|
culture|1|BR|AR CU PT|MD|Samba de roda|Самба ди рода|圆圈桑巴|サンバ・デ・ホーダ|Σάμπα ντε ρόντα|
culture|3|CO|MX AR PE|M|Vallenato|Вальенато|巴耶纳托|バジェナート|Βαγιενάτο|
culture|3|KR|JP VN TH|S|Pansori|Пхансори|板索里|パンソリ|Πανσόρι|
culture|2|ID|TH PH IN|O|Gamelan|Гамелан|甘美兰|ガムラン|Γκαμελάν|
culture|3|ID|VN TH PH|I|Angklung|Ангклунг|昂格隆|アンクルン|Άνγκλουνγκ|
culture|2|IE|NZ IS NL|G|Hurling|Хёрлинг|板棍球|ハーリング|Χέρλινγκ|
culture|3|PT|ES BR IT|V|Cante alentejano|Канте алентежану|阿连特茹民歌|カンテ・アレンテジャーノ|Κάντε αλεντεζάνο|
culture|3|MA|EG SN ET|MD|Gnawa|Гнауа|格纳瓦|グナワ|Γκνάουα|
culture|1|JP|CN KR TH|T|Kabuki|Кабуки|歌舞伎|歌舞伎|Καμπούκι|
culture|2|JP|CN VN MN|T|Noh|Но|能乐|能楽|Νο|fr=Nô
culture|2|JP|CN KR ID|P|Bunraku|Бунраку|文乐|文楽|Μπουνράκου|
culture|1|CN|JP KR VN|T|Peking opera|Пекинская опера|京剧|京劇|Όπερα του Πεκίνου|fr=Opéra de Pékin;es=Ópera de Pekín;pt=Ópera de Pequim;it=Opera di Pechino;tr=Pekin operası;de=Peking-Oper;id=Opera Beijing;pl=Opera pekińska
culture|3|TH|VN ID PH|K|Khon|Кхон|孔剧|コーン|Κον|
culture|2|ID|TH IN PH|P|Wayang|Ваянг|哇扬|ワヤン|Βαγιάνγκ|
culture|1|BR|CU PT NG|A|Capoeira|Капоэйра|卡波耶拉|カポエイラ|Καποέιρα|
culture|3|CI|GH SN CM|DA|Zaouli|Заули|扎乌利|ザウリ|Ζαουλί|
culture|3|PE|MX ES CO|DA|Danza de tijeras|Танец ножниц|剪刀舞|ハサミ踊り|Χορός των ψαλιδιών|en=Scissors dance;fr=Danse des ciseaux;pt=Dança das tesouras;it=Danza delle forbici;tr=Makas dansı;de=Scherentanz;id=Tari gunting;pl=Taniec nożyc
culture|2|ID|TH VN JP|X|Batik|Батик|巴迪克蜡染|バティック|Μπατίκ|
culture|2|GH|NG ET KE|X|Kente|Кенте|肯特布|ケンテ|Κέντε|
culture|2|KR|JP CN TH|A|Taekkyeon|Тхэккён|跆跟|テッキョン|Τάεκιον|
culture|2|ID|TH PH VN|A|Pencak silat|Пенчак-силат|班卡西拉|プンチャック・シラット|Πεντσάκ σιλάτ|
culture|3|KR|PH ID VN|W|Haenyeo|Хэнё|海女|ヘニョ|Χένιο|
culture|3|MX|AR ES CL|E|Charrería|Чаррерия|查雷里亚|チャレリア|Τσαρερία|
culture|2|TH|VN ID PH|Y|Songkran|Сонгкран|宋干节|ソンクラーン|Σονγκράν|
culture|3|HU|RO PL AT|C|Busójárás|Бушояраш|布索亚拉什|ブショーヤーラーシュ|Μπουσογιάρας|
culture|3|IT|ES PT GR|P|Opera dei Pupi|Опера деи Пупи|普皮木偶戏|オペラ・デイ・プーピ|Όπερα ντέι Πούπι|
culture|3|BD|NP LK MM|V|Baul|Баул|鲍尔歌|バウル|Μπάουλ|
culture|3|BD|NP LK TH|X|Jamdani|Джамдани|贾姆达尼|ジャムダニ|Τζαμντανί|
culture|3|SC|MU MG KM|DA|Moutya|Мутья|穆蒂亚|ムティア|Μούτια|
culture|3|KE|TZ UG ET|DA|Isukuti|Исукути|伊苏库提|イスクティ|Ισουκούτι|
culture|3|PH|ID MY VN|V|Hudhud|Худхуд|呼德呼德|フドフド|Χουντχούντ|
food|3|SN|GH NG CI|R|Ceebu jën (thieboudienne)|Чебу джен|Ceebu jën|チェブジェン|Τσεμπουτζέν|
food|3|PY|CL PE CO|H|Tereré|Терере|特雷雷|テレレ|Τερερέ|
food|3|GE|GR IT RO|Q|Qvevri|Квеври|奎弗瑞|クヴェヴリ|Κβέβρι|'''
# thème | niveau | pays | trois autres | nom complet en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
FULL = '''culture|1|IN|CN TH JP|Yoga|Le yoga|El yoga|O ioga|Lo yoga|Йога|瑜伽|ヨガ|Yoga|Yoga|Yoga|Η γιόγκα|Joga
culture|1|CN|JP KR TH|Tai chi (taijiquan)|Le taï-chi (taijiquan)|El taichí (taijiquan)|O tai chi chuan|Il tai chi (taijiquan)|Тайцзицюань|太极拳|太極拳|Tai chi (taijiquan)|Taijiquan (Tai-Chi)|Taici (taijiquan)|Το τάι τσι|Tai chi (taijiquan)
culture|1|FI|SE NO IS|Sauna culture|La culture du sauna|La cultura de la sauna|A cultura da sauna|La cultura della sauna|Культура сауны|桑拿文化|サウナ文化|Sauna kültürü|Die Saunakultur|Budaya sauna|Η κουλτούρα της σάουνας|Kultura saunowania
culture|2|EC|PA CO PE|The toquilla straw hat (“Panama hat”)|Le chapeau de paille toquilla (« panama »)|El sombrero de paja toquilla («sombrero panamá»)|O chapéu de palha toquilla (“chapéu-panamá”)|Il cappello di paglia toquilla («panama»)|Шляпа из соломки токилья («панама»)|托奎拉草帽（“巴拿马草帽”）|トキヤ草の帽子（「パナマ帽」）|Toquilla hasır şapkası (“Panama şapkası”)|Der Toquilla-Strohhut („Panamahut“)|Topi jerami toquilla (“topi Panama”)|Το ψάθινο καπέλο τοκίγια («καπέλο Παναμά»)|Kapelusz ze słomy toquilla („panama”)
culture|2|ES|IT PT FR|Castells (human towers)|Les castells (tours humaines)|Los castells (torres humanas)|Os castells (torres humanas)|I castells (torri umane)|Кастельс (башни из людей)|叠人塔|カステイ（人間の塔）|Castells (insan kuleleri)|Castells (Menschentürme)|Castells (menara manusia)|Τα καστέλς (ανθρώπινοι πύργοι)|Castells (wieże z ludzi)
culture|3|BO|PE CL EC|The Carnival of Oruro|Le carnaval d’Oruro|El Carnaval de Oruro|O Carnaval de Oruro|Il Carnevale di Oruro|Карнавал в Оруро|奥鲁罗狂欢节|オルロのカーニバル|Oruro Karnavalı|Der Karneval von Oruro|Karnaval Oruro|Το Καρναβάλι του Ορούρο|Karnawał w Oruro
culture|3|BE|FR NL CH|The Carnival of Binche|Le carnaval de Binche|El Carnaval de Binche|O Carnaval de Binche|Il Carnevale di Binche|Карнавал в Бенше|班什狂欢节|バンシュのカーニバル|Binche Karnavalı|Der Karneval von Binche|Karnaval Binche|Το Καρναβάλι του Μπενς|Karnawał w Binche
culture|1|MX|ES AR CU|The Day of the Dead (Día de Muertos)|Le jour des Morts (Día de Muertos)|El Día de Muertos|O Dia dos Mortos (Día de Muertos)|Il Giorno dei Morti (Día de Muertos)|День мёртвых (Día de Muertos)|亡灵节（Día de Muertos）|死者の日（Día de Muertos）|Ölüler Günü (Día de Muertos)|Der Tag der Toten (Día de Muertos)|Hari Orang Mati (Día de Muertos)|Η Ημέρα των Νεκρών (Día de Muertos)|Dzień Zmarłych (Día de Muertos)
culture|2|IT|AT DE FR|The practice of opera singing|La pratique du chant lyrique|La práctica del canto lírico|A prática do canto lírico|La pratica del canto lirico|Искусство оперного пения|歌剧演唱艺术|オペラ歌唱の実践|Opera şarkıcılığı|Die Praxis des Operngesangs|Seni menyanyi opera|Η πρακτική του οπερατικού τραγουδιού|Praktyka śpiewu operowego
culture|2|IT|AT DE FR|Traditional violin craftsmanship in Cremona|La lutherie traditionnelle de Crémone|La lutería tradicional de Cremona|A lutheria tradicional de Cremona|La liuteria tradizionale di Cremona|Скрипичное мастерство Кремоны|克雷莫纳传统小提琴制作工艺|クレモナの伝統的なヴァイオリン製作|Cremona’nın geleneksel keman yapımcılığı|Der traditionelle Geigenbau in Cremona|Kerajinan biola tradisional Cremona|Η παραδοσιακή κατασκευή βιολιών της Κρεμόνας|Tradycyjne lutnictwo w Cremonie
culture|3|NG|GH KE SN|The Argungu fishing festival|Le festival de pêche d’Argungu|El festival de pesca de Argungu|O festival de pesca de Argungu|Il festival della pesca di Argungu|Рыболовный фестиваль Аргунгу|阿尔贡古捕鱼节|アルグングの漁祭り|Argungu balıkçılık festivali|Das Argungu-Fischerfest|Festival memancing Argungu|Το φεστιβάλ ψαρέματος του Αργκούνγκου|Festiwal rybacki w Argungu
culture|3|BE|NL DK FR|Shrimp fishing on horseback in Oostduinkerke|La pêche aux crevettes à cheval à Oostduinkerke|La pesca del camarón a caballo en Oostduinkerke|A pesca de camarão a cavalo em Oostduinkerke|La pesca dei gamberetti a cavallo a Oostduinkerke|Ловля креветок верхом на лошадях в Остдёйнкерке|奥斯特敦刻尔克的马背捕虾|オーストダインケルケの馬上エビ漁|Oostduinkerke’de at sırtında karides avcılığı|Das Krabbenfischen zu Pferd in Oostduinkerke|Menangkap udang dengan berkuda di Oostduinkerke|Το ψάρεμα γαρίδας με άλογα στο Οστντάουνκερκε|Konny połów krewetek w Oostduinkerke
food|1|JP|CN KR VN|Sake-making with koji mould|La fabrication du saké avec le kōji|La elaboración del sake con koji|A fabricação de saquê com koji|La produzione del sakè con il koji|Приготовление саке с кодзи|使用曲霉的清酒酿造技艺|麹を使った伝統的な酒造り|Koji ile sake yapımı|Die Sake-Herstellung mit Koji|Pembuatan sake dengan koji|Η παρασκευή σάκε με κότζι|Wyrób sake z użyciem koji'''
# niveau | pays | trois autres | année du film | titre en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
FILMS = '''1|KR|JP CN TH|2019|Parasite|Parasite|Parásitos|Parasita|Parasite|Паразиты|寄生虫|パラサイト 半地下の家族|Parazit|Parasite|Parasite|Παράσιτα|Parasite
2|MX|IT ES AR|2018|Roma|Roma|Roma|Roma|Roma|Рома|罗马|ROMA/ローマ|Roma|Roma|Roma|Ρόμα|Roma
1|IT|FR ES GR|1998|Life Is Beautiful|La vie est belle|La vida es bella|A Vida é Bela|La vita è bella|Жизнь прекрасна|美丽人生|ライフ・イズ・ビューティフル|Hayat Güzeldir|Das Leben ist schön|Life Is Beautiful|Η ζωή είναι ωραία|Życie jest piękne
1|IT|FR ES PT|1989|Cinema Paradiso|Cinema Paradiso|Cinema Paradiso|Cinema Paradiso|Nuovo Cinema Paradiso|Новый кинотеатр „Парадизо“|天堂电影院|ニュー・シネマ・パラダイス|Cennet Sineması|Cinema Paradiso|Cinema Paradiso|Σινεμά ο Παράδεισος|Cinema Paradiso
2|ES|MX AR IT|1999|All About My Mother|Tout sur ma mère|Todo sobre mi madre|Tudo sobre Minha Mãe|Tutto su mia madre|Всё о моей матери|关于我母亲的一切|オール・アバウト・マイ・マザー|Annem Hakkında Her Şey|Alles über meine Mutter|All About My Mother|Όλα για τη μητέρα μου|Wszystko o mojej matce
2|AR|MX CL CO|2009|The Secret in Their Eyes|Dans ses yeux|El secreto de sus ojos|O Segredo dos Seus Olhos|Il segreto dei suoi occhi|Тайна в его глазах|谜一样的双眼|瞳の奥の秘密|Gözlerindeki Sır|In ihren Augen|The Secret in Their Eyes|Το μυστικό στα μάτια της|Sekret jej oczu
3|AR|CL MX PE|1985|The Official Story|L’Histoire officielle|La historia oficial|A História Oficial|La storia ufficiale|Официальная версия|官方说法|オフィシャル・ストーリー|Resmî Tarih|Die offizielle Geschichte|The Official Story|Η επίσημη ιστορία|Wersja oficjalna
2|IR|TR EG IN|2011|A Separation|Une séparation|Nader y Simin, una separación|A Separação|Una separazione|Развод Надера и Симин|一次别离|別離|Bir Ayrılık|Nader und Simin – Eine Trennung|A Separation|Ένας χωρισμός|Rozstanie
2|JP|KR CN TH|2021|Drive My Car|Drive My Car|Drive My Car|Drive My Car|Drive My Car|Сядь за руль моей машины|驾驶我的车|ドライブ・マイ・カー|Drive My Car|Drive My Car|Drive My Car|Drive My Car|Drive My Car
3|AT|BE CH CA|2012|Amour|Amour|Amor|Amor|Amour|Любовь|爱|愛、アムール|Aşk|Liebe|Amour|Αγάπη|Miłość
2|DE|AT PL CZ|2006|The Lives of Others|La Vie des autres|La vida de los otros|A Vida dos Outros|Le vite degli altri|Жизнь других|窃听风暴|善き人のためのソナタ|Başkalarının Hayatı|Das Leben der Anderen|The Lives of Others|Οι ζωές των άλλων|Życie na podsłuchu
2|DK|NO FI IS|2020|Another Round|Drunk|Otra ronda|Druk – Mais uma Rodada|Un altro giro|Ещё по одной|酒精计划|アナザーラウンド|Bir İçki Daha|Der Rausch|Another Round|Άσπρο πάτο|Na rauszu
2|PL|CZ HU RO|2014|Ida|Ida|Ida|Ida|Ida|Ида|修女艾达|イーダ|Ida|Ida|Ida|Ida|Ida
3|HU|PL CZ AT|2015|Son of Saul|Le Fils de Saul|El hijo de Saúl|O Filho de Saul|Il figlio di Saul|Сын Саула|索尔之子|サウルの息子|Saul’un Oğlu|Son of Saul|Son of Saul|Ο γιος του Σαούλ|Syn Szawła
3|CL|AR MX CO|2017|A Fantastic Woman|Une femme fantastique|Una mujer fantástica|Uma Mulher Fantástica|Una donna fantastica|Фантастическая женщина|普通女人|ナチュラルウーマン|Muhteşem Kadın|Eine fantastische Frau|A Fantastic Woman|Μια φανταστική γυναίκα|Fantastyczna kobieta
2|ZA|NG KE GH|2005|Tsotsi|Tsotsi|Tsotsi|Tsotsi|Tsotsi|Цоци|黑帮暴徒|ツォツィ|Tsotsi|Tsotsi|Tsotsi|Tsotsi|Tsotsi
3|CZ|PL HU RO|1996|Kolya|Kolya|Kolya|Kolya|Kolya|Коля|给我一个爸爸|コーリャ|Kolya|Kolya|Kolya|Κόλια|Kola
3|DK|NO SE BE|1987|Babette’s Feast|Le Festin de Babette|El festín de Babette|A Festa de Babette|Il pranzo di Babette|Пир Бабетты|芭贝特之宴|バベットの晩餐会|Babette’in Şöleni|Babettes Fest|Babette’s Feast|Η γιορτή της Μπαμπέτ|Uczta Babette
3|IR|TR EG IN|2016|The Salesman|Le Client|El viajante|O Apartamento|Il cliente|Коммивояжёр|推销员|セールスマン|Satıcı|The Salesman|The Salesman|Ο εμποράκος|Klient
2|IT|ES PT GR|2013|The Great Beauty|La grande bellezza|La gran belleza|A Grande Beleza|La grande bellezza|Великая красота|绝美之城|グレート・ビューティー|Muhteşem Güzellik|La Grande Bellezza|The Great Beauty|Η τέλεια ομορφιά|Wielkie piękno
2|SE|NO DK FI|1982|Fanny and Alexander|Fanny et Alexandre|Fanny y Alexander|Fanny e Alexander|Fanny e Alexander|Фанни и Александр|芬妮与亚历山大|ファニーとアレクサンデル|Fanny ve Alexander|Fanny und Alexander|Fanny and Alexander|Φάνι και Αλέξανδρος|Fanny i Aleksander
3|CA|BE CH IT|2003|The Barbarian Invasions|Les Invasions barbares|Las invasiones bárbaras|As Invasões Bárbaras|Le invasioni barbariche|Нашествие варваров|野蛮入侵|みなさん、さようなら|Barbarların İstilası|Die Invasion der Barbaren|The Barbarian Invasions|Η επέλαση των βαρβάρων|Inwazje barbarzyńców
2|FR|BE CH CA|1992|Indochine|Indochine|Indochina|Indochina|Indocina|Индокитай|印度支那|インドシナ|Hindiçin|Indochine|Indochine|Ινδοκίνα|Indochiny
3|RU|PL CZ HU|1994|Burnt by the Sun|Soleil trompeur|Quemado por el sol|O Sol Enganador|Il sole ingannatore|Утомлённые солнцем|烈日灼人|太陽に灼かれて|Güneş Yanığı|Die Sonne, die uns täuscht|Burnt by the Sun|Ψεύτης ήλιος|Spaleni słońcem
2|BR|PT AR MX|2024|I’m Still Here|Je suis toujours là|Aún estoy aquí|Ainda Estou Aqui|Io sono ancora qui|Я всё ещё здесь|我仍在此|アイム・スティル・ヒア|Hâlâ Buradayım|Für immer hier|I’m Still Here|Είμαι ακόμα εδώ|I’m Still Here'''
SRC_U = 'UNESCO Intangible Cultural Heritage Lists'; SRC_O = 'Academy Awards, Best International Feature Film winners'
def rows():
    out = []
    for r in NAMED.split('\n'):
        th, lv, c, bad, d, latin, ru, zh, ja, el, more = r.split('|')
        n = {l: latin for l in A}; n.update(ru=ru, zh=zh, ja=ja, el=el)
        for kv in filter(None, more.split(';')): k, v = kv.split('='); assert k in A; n[k] = v
        par = lambda l: '{}（{}）' if l in ('zh', 'ja') else '{} ({})'
        out.append((th, int(lv), c, bad.split(), {l: UN[l].format(par(l).format(n[l], D[d][l])) for l in A}, SRC_U))
    for r in FULL.split('\n'):
        th, lv, c, bad, *n = r.split('|'); assert len(n) == 13, r
        out.append((th, int(lv), c, bad.split(), {l: UN[l].format(x) for l, x in zip(A, n)}, SRC_U))
    out.append(('culture', 2, 'UY', ['BR', 'CL', 'PY'], TANGO, SRC_U + ' (decision 4.COM 13.01)'))
    for r in FILMS.split('\n'):
        lv, c, bad, y, *n = r.split('|'); assert len(n) == 13, r
        out.append(('cinema', int(lv), c, bad.split(), {l: OSCAR[l].format(x, y) for l, x in zip(A, n)}, SRC_O))
    return out
def build(seed):
    random.seed(seed); out = []
    for th, lv, c, bad, q, src in rows():
        opts = [c] + bad; assert len(set(opts)) == 4 and all(o in C for o in opts), (q['en'], opts)
        for l in A:   # le nom du pays réponse ne doit pas se lire dans l'énoncé
            assert C[c][l].lower() not in q[l].lower(), (l, q[l])
        random.shuffle(opts)
        out.append(dict(theme=th, question=q['en'], options=[C[o]['en'] for o in opts], answer=opts.index(c), level=lv, source=src,
                        i18n={l: {'question': q[l], 'options': [C[o][l] for o in opts]} for l in L}))
    return out
place = lambda o: [sum(x['answer'] == n for x in o) for n in range(4)]
seed = min(range(1, 300), key=lambda s: max(place(build(s))) - min(place(build(s))))
out = build(seed)
old = []
for n in range(1, 24):
    old += json.load(open(os.path.join(HERE, '..', '..', 'data', 'seeds', 'quiz', f'lot-{n:03d}.json')))
assert len({x['question'] for x in out}) == len(out) and not ({x['question'].lower() for x in out} & {x['question'].lower() for x in old})
for x in out:
    for l in L: assert len(set(x['i18n'][l]['options'])) == 4 and all(x['i18n'][l]['options']) and '{' not in x['i18n'][l]['question']
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'questions ; graine', seed, '; thèmes', {t: sum(x['theme'] == t for x in out) for t in ('culture', 'food', 'cinema')}, '; niveaux', [sum(x['level'] == n for x in out) for n in (1, 2, 3)],
      '; place de la bonne réponse', place(out), '; énoncé le plus long', max((len(x['i18n'][l]['question']), l) for x in out for l in L))
