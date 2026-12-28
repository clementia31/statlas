"""Lot 20 (28 déc. 2026, demande de Clem : explorateurs et inventions), 24 questions en treize langues.
Usage : python3 scripts/quiz/lot_020.py data/seeds/quiz/lot-020.json
Explorateurs (thème history) : pour quel pays l'explorateur a navigué. Découvertes et inventions (thème science) : à qui on l'attribue.
Chaque fait a été relu le 28 déc. 2026 dans l'introduction de l'article Wikipédia (anglais) de la personne, nommé dans le champ source.
Règles : une mauvaise réponse ne doit pas pouvoir se défendre. Jamais le pays de naissance quand il diffère du pays servi (Italie et Portugal pour Colomb,
Portugal pour Magellan, Danemark pour Béring). Jamais ensemble : Jenner / Pasteur / Fleming (vaccins, médecine), Newton / Einstein / Copernic (gravitation,
astronomie), Curie / Röntgen / Mendeleïev (rayons, éléments). Le sujet est formulé comme les articles le formulent (« premier brevet d'un téléphone utilisable »,
« l'imprimerie à caractères mobiles en Europe »), jamais « qui a inventé » tout court. Le nom de la personne ne figure jamais dans l'énoncé (rayons X et non
« rayons Röntgen » en russe, allemand, polonais ; Braille et la pasteurisation écartés). Écartés car une question de date des lots 1 à 8 donne déjà la réponse (elles pourraient tomber dans la même partie) : James Cook, le vaccin de Jenner,
le tableau de Mendeleïev. Écartés aussi : Jean Cabot (l'Angleterre de 1497 n'est pas le Royaume-Uni),
Hudson (deux pays), la radio, le courant alternatif, l'ADN et l'insuline (paternité disputée). Noms de pays : lot_018_countries.json. Non relu par un natif."""
import json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
A = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id', 'el', 'pl']; L = A[1:]
C = json.load(open(os.path.join(HERE, 'lot_018_countries.json')))
random.seed(20261228 + 20)
Z = lambda s: dict(zip(A, s.split('|')))
SAIL = Z('{}: which country did this explorer sail for?|{} : pour quel pays cet explorateur a-t-il navigué ?|{}: ¿para qué país navegó este explorador?|{}: para que país navegou este explorador?|{}: per quale paese navigò questo esploratore?|{}: для какой страны совершал плавания этот мореплаватель?|{}为哪个国家航海探险？|{}はどの国のために航海した？|{}: Bu kâşif hangi ülke adına yelken açtı?|{}: Für welches Land segelte dieser Entdecker?|{}: penjelajah ini berlayar untuk negara mana?|{}: για ποια χώρα ταξίδεψε αυτός ο εξερευνητής;|{}: dla którego kraju żeglował ten odkrywca?')
WHO = Z('{}: who is it credited to?|{} : à qui l’attribue-t-on ?|{}: ¿a quién se atribuye?|{}: a quem se atribui?|{}: a chi si attribuisce?|{}: кому это приписывают?|{}归功于谁？|{}は誰の功績？|{}: Bu kime atfedilir?|{}: Wem wird dies zugeschrieben?|{}: siapa tokoh di baliknya?|{}: ποιο πρόσωπο συνδέεται με αυτό;|{}: komu się to przypisuje?')
# niveau | pays servi | autres pays | article relu | nom en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
EXPLORERS = '''1|ES|FR GB NL|Christopher Columbus|Christopher Columbus|Christophe Colomb|Cristóbal Colón|Cristóvão Colombo|Cristoforo Colombo|Христофор Колумб|克里斯托弗·哥伦布|クリストファー・コロンブス|Kristof Kolomb|Christoph Kolumbus|Kristoforus Kolumbus|Χριστόφορος Κολόμβος|Krzysztof Kolumb
2|ES|FR GB NL|Ferdinand Magellan|Ferdinand Magellan|Fernand de Magellan|Fernando de Magallanes|Fernão de Magalhães|Ferdinando Magellano|Фернан Магеллан|斐迪南·麦哲伦|フェルディナンド・マゼラン|Ferdinand Macellan|Ferdinand Magellan|Ferdinand Magellan|Φερδινάνδος Μαγγελάνος|Ferdynand Magellan
1|PT|ES FR NL|Vasco da Gama|Vasco da Gama|Vasco de Gama|Vasco da Gama|Vasco da Gama|Vasco da Gama|Васко да Гама|瓦斯科·达·伽马|ヴァスコ・ダ・ガマ|Vasco da Gama|Vasco da Gama|Vasco da Gama|Βάσκο ντα Γκάμα|Vasco da Gama
2|FR|GB ES PT|Jacques Cartier|Jacques Cartier|Jacques Cartier|Jacques Cartier|Jacques Cartier|Jacques Cartier|Жак Картье|雅克·卡蒂埃|ジャック・カルティエ|Jacques Cartier|Jacques Cartier|Jacques Cartier|Ζακ Καρτιέ|Jacques Cartier
3|NL|GB PT FR|Abel Tasman|Abel Tasman|Abel Tasman|Abel Tasman|Abel Tasman|Abel Tasman|Абел Тасман|阿贝尔·塔斯曼|アベル・タスマン|Abel Tasman|Abel Tasman|Abel Tasman|Άμπελ Τάσμαν|Abel Tasman
3|RU|SE NO GB|Vitus Bering|Vitus Bering|Vitus Béring|Vitus Bering|Vitus Bering|Vitus Bering|Витус Беринг|维图斯·白令|ヴィトゥス・ベーリング|Vitus Bering|Vitus Bering|Vitus Bering|Βίτους Μπέρινγκ|Vitus Bering
2|PT|ES IT NL|Bartolomeu Dias|Bartolomeu Dias|Bartolomeu Dias|Bartolomé Díaz|Bartolomeu Dias|Bartolomeo Diaz|Бартоломеу Диаш|巴尔托洛梅乌·迪亚士|バルトロメウ・ディアス|Bartolomeu Dias|Bartolomeu Dias|Bartolomeu Dias|Βαρθολομαίος Ντίας|Bartolomeu Dias
2|FR|GB NL ES|Samuel de Champlain|Samuel de Champlain|Samuel de Champlain|Samuel de Champlain|Samuel de Champlain|Samuel de Champlain|Самюэль де Шамплен|萨缪尔·德·尚普兰|サミュエル・ド・シャンプラン|Samuel de Champlain|Samuel de Champlain|Samuel de Champlain|Σαμουέλ ντε Σαμπλέν|Samuel de Champlain
2|CN|JP KR IN|Zheng He|Zheng He|Zheng He|Zheng He|Zheng He|Zheng He|Чжэн Хэ|郑和|鄭和|Zheng He|Zheng He|Zheng He|Τσενγκ Χε|Zheng He
2|NO|SE GB RU|Roald Amundsen|Roald Amundsen|Roald Amundsen|Roald Amundsen|Roald Amundsen|Roald Amundsen|Руаль Амундсен|罗阿尔·阿蒙森|ロアール・アムンセン|Roald Amundsen|Roald Amundsen|Roald Amundsen|Ρόαλντ Άμουνδσεν|Roald Amundsen
3|PT|ES IT FR|Pedro Álvares Cabral|Pedro Álvares Cabral|Pedro Álvares Cabral|Pedro Álvares Cabral|Pedro Álvares Cabral|Pedro Álvares Cabral|Педру Алвариш Кабрал|佩德罗·阿尔瓦雷斯·卡布拉尔|ペドロ・アルヴァレス・カブラル|Pedro Álvares Cabral|Pedro Álvares Cabral|Pedro Álvares Cabral|Πέδρο Άλβαρες Καμπράλ|Pedro Álvares Cabral'''
# code | article Wikipédia | nom en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
PEOPLE = {r.split('|')[0]: (r.split('|')[1], dict(zip(A, r.split('|')[2:]))) for r in '''GUT|Johannes Gutenberg|Johannes Gutenberg|Johannes Gutenberg|Johannes Gutenberg|Johannes Gutenberg|Johannes Gutenberg|Иоганн Гутенберг|约翰内斯·古腾堡|ヨハネス・グーテンベルク|Johannes Gutenberg|Johannes Gutenberg|Johannes Gutenberg|Ιωάννης Γουτεμβέργιος|Johannes Gutenberg
FLE|Alexander Fleming|Alexander Fleming|Alexander Fleming|Alexander Fleming|Alexander Fleming|Alexander Fleming|Александр Флеминг|亚历山大·弗莱明|アレクサンダー・フレミング|Alexander Fleming|Alexander Fleming|Alexander Fleming|Αλεξάντερ Φλέμινγκ|Alexander Fleming
NOB|Alfred Nobel|Alfred Nobel|Alfred Nobel|Alfred Nobel|Alfred Nobel|Alfred Nobel|Альфред Нобель|阿尔弗雷德·诺贝尔|アルフレッド・ノーベル|Alfred Nobel|Alfred Nobel|Alfred Nobel|Άλφρεντ Νόμπελ|Alfred Nobel
CUR|Marie Curie|Marie Curie|Marie Curie|Marie Curie|Marie Curie|Marie Curie|Мария Склодовская-Кюри|玛丽·居里|マリー・キュリー|Marie Curie|Marie Curie|Marie Curie|Μαρία Κιουρί|Maria Skłodowska-Curie
BER|Tim Berners-Lee|Tim Berners-Lee|Tim Berners-Lee|Tim Berners-Lee|Tim Berners-Lee|Tim Berners-Lee|Тим Бернерс-Ли|蒂姆·伯纳斯-李|ティム・バーナーズ＝リー|Tim Berners-Lee|Tim Berners-Lee|Tim Berners-Lee|Τιμ Μπέρνερς-Λι|Tim Berners-Lee
JEN|Edward Jenner|Edward Jenner|Edward Jenner|Edward Jenner|Edward Jenner|Edward Jenner|Эдвард Дженнер|爱德华·詹纳|エドワード・ジェンナー|Edward Jenner|Edward Jenner|Edward Jenner|Έντουαρντ Τζένερ|Edward Jenner
RON|Wilhelm Röntgen|Wilhelm Röntgen|Wilhelm Röntgen|Wilhelm Röntgen|Wilhelm Röntgen|Wilhelm Röntgen|Вильгельм Рентген|威廉·伦琴|ヴィルヘルム・レントゲン|Wilhelm Röntgen|Wilhelm Röntgen|Wilhelm Röntgen|Βίλχελμ Ρέντγκεν|Wilhelm Röntgen
DAR|Charles Darwin|Charles Darwin|Charles Darwin|Charles Darwin|Charles Darwin|Charles Darwin|Чарльз Дарвин|查尔斯·达尔文|チャールズ・ダーウィン|Charles Darwin|Charles Darwin|Charles Darwin|Κάρολος Δαρβίνος|Karol Darwin
COP|Nicolaus Copernicus|Nicolaus Copernicus|Nicolas Copernic|Nicolás Copérnico|Nicolau Copérnico|Niccolò Copernico|Николай Коперник|尼古拉·哥白尼|ニコラウス・コペルニクス|Nikolas Kopernik|Nikolaus Kopernikus|Nicolaus Copernicus|Νικόλαος Κοπέρνικος|Mikołaj Kopernik
MEN|Dmitri Mendeleev|Dmitri Mendeleev|Dmitri Mendeleïev|Dmitri Mendeléyev|Dmitri Mendeleev|Dmitrij Mendeleev|Дмитрий Менделеев|德米特里·门捷列夫|ドミトリ・メンデレーエフ|Dmitri Mendeleyev|Dmitri Mendelejew|Dmitri Mendeleev|Ντμίτρι Μεντελέγεφ|Dmitrij Mendelejew
PAS|Louis Pasteur|Louis Pasteur|Louis Pasteur|Louis Pasteur|Louis Pasteur|Louis Pasteur|Луи Пастер|路易·巴斯德|ルイ・パスツール|Louis Pasteur|Louis Pasteur|Louis Pasteur|Λουί Παστέρ|Ludwik Pasteur
NEW|Isaac Newton|Isaac Newton|Isaac Newton|Isaac Newton|Isaac Newton|Isaac Newton|Исаак Ньютон|艾萨克·牛顿|アイザック・ニュートン|Isaac Newton|Isaac Newton|Isaac Newton|Ισαάκ Νεύτων|Isaac Newton
EIN|Albert Einstein|Albert Einstein|Albert Einstein|Albert Einstein|Albert Einstein|Albert Einstein|Альберт Эйнштейн|阿尔伯特·爱因斯坦|アルベルト・アインシュタイン|Albert Einstein|Albert Einstein|Albert Einstein|Άλμπερτ Αϊνστάιν|Albert Einstein
WAT|James Watt|James Watt|James Watt|James Watt|James Watt|James Watt|Джеймс Уатт|詹姆斯·瓦特|ジェームズ・ワット|James Watt|James Watt|James Watt|Τζέιμς Βατ|James Watt
BEL|Alexander Graham Bell|Alexander Graham Bell|Alexander Graham Bell|Alexander Graham Bell|Alexander Graham Bell|Alexander Graham Bell|Александр Грейам Белл|亚历山大·格拉汉姆·贝尔|アレクサンダー・グラハム・ベル|Alexander Graham Bell|Alexander Graham Bell|Alexander Graham Bell|Αλεξάντερ Γκράχαμ Μπελ|Alexander Graham Bell'''.split('\n')}
NEVER = [{'JEN', 'PAS', 'FLE'}, {'NEW', 'EIN', 'COP'}, {'CUR', 'RON', 'MEN'}]
# niveau | réponse | autres | sujet en, fr, es, pt, it, ru, zh, ja, tr, de, id, el, pl
WORKS = '''1|GUT|NEW WAT BEL|The printing press with movable type in Europe|L’imprimerie à caractères mobiles en Europe|La imprenta de tipos móviles en Europa|A prensa de tipos móveis na Europa|La stampa a caratteri mobili in Europa|Книгопечатание подвижными литерами в Европе|欧洲的活字印刷机|ヨーロッパの活版印刷術|Avrupa’da hareketli harflerle matbaa|Der Buchdruck mit beweglichen Lettern in Europa|Mesin cetak huruf lepas di Eropa|Η τυπογραφία με κινητά στοιχεία στην Ευρώπη|Druk ruchomą czcionką w Europie
1|FLE|DAR MEN EIN|The discovery of penicillin|La découverte de la pénicilline|El descubrimiento de la penicilina|A descoberta da penicilina|La scoperta della penicillina|Открытие пенициллина|青霉素的发现|ペニシリンの発見|Penisilinin keşfi|Die Entdeckung des Penicillins|Penemuan penisilin|Η ανακάλυψη της πενικιλίνης|Odkrycie penicyliny
1|NOB|WAT BEL RON|The invention of dynamite|L’invention de la dynamite|La invención de la dinamita|A invenção da dinamite|L’invenzione della dinamite|Изобретение динамита|达纳炸药的发明|ダイナマイトの発明|Dinamitin icadı|Die Erfindung des Dynamits|Penemuan dinamit|Η εφεύρεση του δυναμίτη|Wynalezienie dynamitu
2|CUR|NOB FLE DAR|The discovery of polonium and radium|La découverte du polonium et du radium|El descubrimiento del polonio y el radio|A descoberta do polônio e do rádio|La scoperta del polonio e del radio|Открытие полония и радия|钋和镭的发现|ポロニウムとラジウムの発見|Polonyum ve radyumun keşfi|Die Entdeckung von Polonium und Radium|Penemuan polonium dan radium|Η ανακάλυψη του πολωνίου και του ραδίου|Odkrycie polonu i radu
2|BER|BEL EIN NOB|The invention of the World Wide Web|L’invention du World Wide Web|La invención de la World Wide Web|A invenção da World Wide Web|L’invenzione del World Wide Web|Изобретение Всемирной паутины (WWW)|万维网的发明|ワールド・ワイド・ウェブの発明|World Wide Web’in icadı|Die Erfindung des World Wide Web|Penemuan World Wide Web|Η εφεύρεση του Παγκόσμιου Ιστού (WWW)|Wynalezienie sieci WWW
2|RON|NEW BEL DAR|The discovery of X-rays|La découverte des rayons X|El descubrimiento de los rayos X|A descoberta dos raios X|La scoperta dei raggi X|Открытие икс-лучей (X-лучей)|X射线的发现|X線の発見|X ışınlarının keşfi|Die Entdeckung der X-Strahlen|Penemuan sinar-X|Η ανακάλυψη των ακτίνων Χ|Odkrycie promieni X
1|DAR|NEW PAS MEN|The theory of evolution by natural selection|La théorie de l’évolution par sélection naturelle|La teoría de la evolución por selección natural|A teoria da evolução por seleção natural|La teoria dell’evoluzione per selezione naturale|Теория эволюции путём естественного отбора|自然选择进化论|自然選択による進化論|Doğal seçilim yoluyla evrim kuramı|Die Theorie der Evolution durch natürliche Selektion|Teori evolusi melalui seleksi alam|Η θεωρία της εξέλιξης μέσω φυσικής επιλογής|Teoria ewolucji drogą doboru naturalnego
2|COP|DAR GUT WAT|The model placing the Sun, not the Earth, at the centre|Le modèle plaçant le Soleil, et non la Terre, au centre|El modelo que sitúa al Sol, y no a la Tierra, en el centro|O modelo que coloca o Sol, e não a Terra, no centro|Il modello che pone il Sole, e non la Terra, al centro|Модель мира с Солнцем, а не Землёй, в центре|以太阳而非地球为中心的宇宙模型|地球ではなく太陽を中心とする宇宙モデル|Dünya’yı değil Güneş’i merkeze koyan model|Das Weltbild mit der Sonne statt der Erde im Zentrum|Model yang menempatkan Matahari, bukan Bumi, di pusat|Το μοντέλο με τον Ήλιο, και όχι τη Γη, στο κέντρο|Model ze Słońcem, a nie Ziemią, w centrum
2|PAS|DAR RON MEN|The rabies vaccine|Le vaccin contre la rage|La vacuna contra la rabia|A vacina contra a raiva|Il vaccino contro la rabbia|Вакцина против бешенства|狂犬病疫苗|狂犬病ワクチン|Kuduz aşısı|Der Impfstoff gegen Tollwut|Vaksin rabies|Το εμβόλιο κατά της λύσσας|Szczepionka przeciw wściekliźnie
1|NEW|DAR MEN GUT|The law of universal gravitation|La loi de la gravitation universelle|La ley de la gravitación universal|A lei da gravitação universal|La legge di gravitazione universale|Закон всемирного тяготения|万有引力定律|万有引力の法則|Evrensel kütle çekim yasası|Das Gravitationsgesetz|Hukum gravitasi universal|Ο νόμος της παγκόσμιας έλξης|Prawo powszechnego ciążenia
1|EIN|DAR MEN BEL|The theory of relativity|La théorie de la relativité|La teoría de la relatividad|A teoria da relatividade|La teoria della relatività|Теория относительности|相对论|相対性理論|Görelilik kuramı|Die Relativitätstheorie|Teori relativitas|Η θεωρία της σχετικότητας|Teoria względności
3|WAT|NOB BEL DAR|The separate condenser that made the steam engine efficient|Le condenseur séparé qui a rendu la machine à vapeur efficace|El condensador separado que hizo eficiente la máquina de vapor|O condensador separado que tornou eficiente a máquina a vapor|Il condensatore separato che rese efficiente la macchina a vapore|Отдельный конденсатор, сделавший паровую машину эффективной|使蒸汽机高效的分离式冷凝器|蒸気機関を効率化した分離凝縮器|Buhar makinesini verimli kılan ayrı yoğuşturucu|Der getrennte Kondensator, der die Dampfmaschine effizient machte|Kondensor terpisah yang membuat mesin uap efisien|Ο ξεχωριστός συμπυκνωτής που έκανε αποδοτική την ατμομηχανή|Oddzielny skraplacz, który usprawnił maszynę parową
2|BEL|NOB WAT GUT|The first patent for a practical telephone|Le premier brevet d’un téléphone utilisable|La primera patente de un teléfono práctico|A primeira patente de um telefone prático|Il primo brevetto di un telefono funzionante|Первый патент на практичный телефон|第一项实用电话专利|実用的な電話の最初の特許|İlk kullanışlı telefonun patenti|Das erste Patent auf ein praxistaugliches Telefon|Paten pertama untuk telepon praktis|Το πρώτο δίπλωμα ευρεσιτεχνίας για πρακτικό τηλέφωνο|Pierwszy patent na praktyczny telefon'''
out = []
def add(theme, lv, q, labels, c, opts, src):
    random.shuffle(opts)
    for l in A:   # la réponse (ou son nom de famille) ne figure pas dans l'énoncé
        last = labels[c][l].split()[-1].lower()
        assert labels[c][l].lower() not in q[l].lower() and (len(last) < 4 or last[:5] not in q[l].lower()), (l, q[l])
    out.append(dict(theme=theme, question=q['en'], options=[labels[o]['en'] for o in opts], answer=opts.index(c), level=int(lv), source='Wikipedia, ' + src,
                    i18n={l: {'question': q[l], 'options': [labels[o][l] for o in opts]} for l in L}))
for r in EXPLORERS.split('\n'):
    lv, c, others, art, *names = r.split('|'); assert len(names) == 13, r
    opts = [c] + others.split(); assert len(set(opts)) == 4
    add('history', lv, {l: SAIL[l].format(n) for l, n in zip(A, names)}, C, c, opts, art)
NAMES = {k: v[1] for k, v in PEOPLE.items()}
for r in WORKS.split('\n'):
    lv, c, others, *subj = r.split('|'); assert len(subj) == 13, r
    opts = [c] + others.split(); assert len(set(opts)) == 4 and all(o in PEOPLE for o in opts)
    for grp in NEVER: assert not (c in grp and len(grp & set(opts)) > 1), ('réponses défendables', r[:50])
    add('science', lv, {l: WHO[l].format(s) for l, s in zip(A, subj)}, NAMES, c, opts, PEOPLE[c][0])
old = set()
for n in range(1, 20):
    for q in json.load(open(os.path.join(HERE, '..', '..', 'data', 'seeds', 'quiz', f'lot-{n:03d}.json'))): old.add(q['question'].lower())
assert len({q['question'] for q in out}) == len(out) and not [q for q in out if q['question'].lower() in old]
for q in out:
    for l in L: assert len(set(q['i18n'][l]['options'])) == 4 and all(q['i18n'][l]['options'])
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
print(len(out), 'questions ; niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; place de la bonne réponse', [sum(q['answer'] == n for q in out) for n in range(4)],
      '; énoncé le plus long', max(len(q['i18n'][l]['question']) for q in out for l in L), '; réponse la plus longue', max(len(o) for q in out for l in L for o in q['i18n'][l]['options']))
