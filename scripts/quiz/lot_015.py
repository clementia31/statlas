"""Lots 15 (planète) et 16 (science), 22 déc. 2026, en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py). Usage : lot_015.py <sortie planète> <sortie science>
Faits scolaires relus dans les sources citées à chaque question. Écartés : les noms de sciences (« ornithologie » se lit dans le nom chinois ou allemand),
les noms chinois des lunes formés sur celui de la planète (木卫二 = « deuxième satellite de Jupiter ») : on emploie le nom transcrit. Non relu par un locuteur natif."""
import json, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py
L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']; A = ['en'] + L
def Z(s):
    t = s.split('|'); t = t * 11 if len(t) == 1 else t
    assert len(t) == 11 and all(x.strip() for x in t), (len(t), s); return dict(zip(A, t))
V = {}
for line in """me=Mercury|Mercure|Mercurio|Mercúrio|Mercurio|Меркурий|水星|水星|Merkür|Merkur|Merkurius
ve=Venus|Vénus|Venus|Vênus|Venere|Венера|金星|金星|Venüs|Venus|Venus
ea=Earth|La Terre|La Tierra|Terra|Terra|Земля|地球|地球|Dünya|Erde|Bumi
ma=Mars|Mars|Marte|Marte|Marte|Марс|火星|火星|Mars|Mars|Mars
ju=Jupiter|Jupiter|Júpiter|Júpiter|Giove|Юпитер|木星|木星|Jüpiter|Jupiter|Jupiter
sa=Saturn|Saturne|Saturno|Saturno|Saturno|Сатурн|土星|土星|Satürn|Saturn|Saturnus
ur=Uranus|Uranus|Urano|Urano|Urano|Уран|天王星|天王星|Uranüs|Uranus|Uranus
ne=Neptune|Neptune|Neptuno|Netuno|Nettuno|Нептун|海王星|海王星|Neptün|Neptun|Neptunus
pac=Pacific Ocean|Océan Pacifique|Océano Pacífico|Oceano Pacífico|Oceano Pacifico|Тихий океан|太平洋|太平洋|Büyük Okyanus (Pasifik)|Pazifischer Ozean|Samudra Pasifik
atl=Atlantic Ocean|Océan Atlantique|Océano Atlántico|Oceano Atlântico|Oceano Atlantico|Атлантический океан|大西洋|大西洋|Atlas Okyanusu|Atlantischer Ozean|Samudra Atlantik
ind=Indian Ocean|Océan Indien|Océano Índico|Oceano Índico|Oceano Indiano|Индийский океан|印度洋|インド洋|Hint Okyanusu|Indischer Ozean|Samudra Hindia
arc=Arctic Ocean|Océan Arctique|Océano Ártico|Oceano Ártico|Oceano Artico|Северный Ледовитый океан|北冰洋|北極海|Arktik Okyanusu|Arktischer Ozean|Samudra Arktik
sou=Southern Ocean|Océan Austral|Océano Antártico|Oceano Antártico|Oceano Antartico|Южный океан|南冰洋|南極海|Güney Okyanusu|Südlicher Ozean|Samudra Selatan
bw=Blue whale|Baleine bleue|Ballena azul|Baleia-azul|Balenottera azzurra|Синий кит|蓝鲸|シロナガスクジラ|Mavi balina|Blauwal|Paus biru
el=African elephant|Éléphant d’Afrique|Elefante africano|Elefante-africano|Elefante africano|Африканский слон|非洲象|アフリカゾウ|Afrika fili|Afrikanischer Elefant|Gajah afrika
ws=Whale shark|Requin-baleine|Tiburón ballena|Tubarão-baleia|Squalo balena|Китовая акула|鲸鲨|ジンベエザメ|Balina köpekbalığı|Walhai|Hiu paus
gw=Great white shark|Grand requin blanc|Tiburón blanco|Tubarão-branco|Squalo bianco|Большая белая акула|大白鲨|ホホジロザメ|Büyük beyaz köpekbalığı|Weißer Hai|Hiu putih besar
tu=Bluefin tuna|Thon rouge|Atún rojo|Atum-rabilho|Tonno rosso|Синий тунец|蓝鳍金枪鱼|クロマグロ|Mavi yüzgeçli orkinos|Roter Thun|Tuna sirip biru
mr=Manta ray|Raie manta|Mantarraya|Raia-manta|Manta|Манта|蝠鲼|マンタ|Manta vatozu|Mantarochen|Pari manta
hi=Hippopotamus|Hippopotame|Hipopótamo|Hipopótamo|Ippopotamo|Бегемот|河马|カバ|Su aygırı|Flusspferd|Kuda nil
rh=White rhinoceros|Rhinocéros blanc|Rinoceronte blanco|Rinoceronte-branco|Rinoceronte bianco|Белый носорог|白犀牛|シロサイ|Beyaz gergedan|Breitmaulnashorn|Badak putih
gi=Giraffe|Girafe|Jirafa|Girafa|Giraffa|Жираф|长颈鹿|キリン|Zürafa|Giraffe|Jerapah
os=Ostrich|Autruche|Avestruz|Avestruz|Struzzo|Страус|鸵鸟|ダチョウ|Deve kuşu|Strauß|Burung unta
em=Emu|Émeu|Emú|Emu|Emù|Эму|鸸鹋|エミュー|Emu|Emu|Emu
co=Andean condor|Condor des Andes|Cóndor andino|Condor-dos-andes|Condor delle Ande|Андский кондор|安第斯神鹫|コンドル|And kondoru|Andenkondor|Kondor andes
ep=Emperor penguin|Manchot empereur|Pingüino emperador|Pinguim-imperador|Pinguino imperatore|Императорский пингвин|帝企鹅|コウテイペンギン|İmparator penguen|Kaiserpinguin|Penguin kaisar
ko=Komodo dragon|Dragon de Komodo|Dragón de Komodo|Dragão-de-komodo|Drago di Komodo|Комодский варан|科莫多龙|コモドドラゴン|Komodo ejderi|Komodowaran|Komodo
ig=Green iguana|Iguane vert|Iguana verde|Iguana-verde|Iguana verde|Зелёная игуана|绿鬣蜥|グリーンイグアナ|Yeşil iguana|Grüner Leguan|Iguana hijau
cl=Chameleon|Caméléon|Camaleón|Camaleão|Camaleonte|Хамелеон|变色龙|カメレオン|Bukalemun|Chamäleon|Bunglon
gk=Gecko|Gecko|Geco|Lagartixa|Geco|Геккон|壁虎|ヤモリ|Geko|Gecko|Tokek
cp=Capybara|Capybara|Capibara|Capivara|Capibara|Капибара|水豚|カピバラ|Kapibara|Capybara|Kapibara
bv=Beaver|Castor|Castor|Castor|Castoro|Бобр|河狸|ビーバー|Kunduz|Biber|Biwara
pu=Porcupine|Porc-épic|Puercoespín|Porco-espinho|Istrice|Дикобраз|豪猪|ヤマアラシ|Oklu kirpi|Stachelschwein|Landak
rt=Rat|Rat|Rata|Rato|Ratto|Крыса|老鼠|ネズミ|Sıçan|Ratte|Tikus
ch=Cheetah|Guépard|Guepardo|Guepardo|Ghepardo|Гепард|猎豹|チーター|Çita|Gepard|Cheetah
li=Lion|Lion|León|Leão|Leone|Лев|狮子|ライオン|Aslan|Löwe|Singa
ho=Horse|Cheval|Caballo|Cavalo|Cavallo|Лошадь|马|ウマ|At|Pferd|Kuda
pf=Peregrine falcon|Faucon pèlerin|Halcón peregrino|Falcão-peregrino|Falco pellegrino|Сапсан|游隼|ハヤブサ|Gökdoğan|Wanderfalke|Alap-alap kawah
ow=Owl|Hibou|Búho|Coruja|Gufo|Сова|猫头鹰|フクロウ|Baykuş|Eule|Burung hantu
pl=Pelican|Pélican|Pelícano|Pelicano|Pellicano|Пеликан|鹈鹕|ペリカン|Pelikan|Pelikan|Pelikan
cr=The crust|La croûte|La corteza|A crosta|La crosta|Кора|地壳|地殻|Yer kabuğu|Die Erdkruste|Kerak bumi
mn=The mantle|Le manteau|El manto|O manto|Il mantello|Мантия|地幔|マントル|Manto|Der Erdmantel|Mantel bumi
oc=The outer core|Le noyau externe|El núcleo externo|O núcleo externo|Il nucleo esterno|Внешнее ядро|外核|外核|Dış çekirdek|Der äußere Kern|Inti luar
ic=The inner core|Le noyau interne|El núcleo interno|O núcleo interno|Il nucleo interno|Внутреннее ядро|内核|内核|İç çekirdek|Der innere Kern|Inti dalam
tr=Troposphere|Troposphère|Troposfera|Troposfera|Troposfera|Тропосфера|对流层|対流圏|Troposfer|Troposphäre|Troposfer
st=Stratosphere|Stratosphère|Estratosfera|Estratosfera|Stratosfera|Стратосфера|平流层|成層圏|Stratosfer|Stratosphäre|Stratosfer
ms=Mesosphere|Mésosphère|Mesosfera|Mesosfera|Mesosfera|Мезосфера|中间层|中間圏|Mezosfer|Mesosphäre|Mesosfer
th=Thermosphere|Thermosphère|Termosfera|Termosfera|Termosfera|Термосфера|热层|熱圏|Termosfer|Thermosphäre|Termosfer
gan=Ganymede|Ganymède|Ganímedes|Ganimedes|Ganimede|Ганимед|木卫三（盖尼米德）|ガニメデ|Ganymede|Ganymed|Ganimede
tit=Titan|Titan|Titán|Titã|Titano|Титан|土卫六（泰坦）|タイタン|Titan|Titan|Titan
moo=The Moon|La Lune|La Luna|A Lua|La Luna|Луна|月球|月|Ay|Der Erdmond|Bulan
tri=Triton|Triton|Tritón|Tritão|Tritone|Тритон|海卫一（特里同）|トリトン|Triton|Triton|Triton
Au=Gold|Or|Oro|Ouro|Oro|Золото|金|金|Altın|Gold|Emas
Ag=Silver|Argent|Plata|Prata|Argento|Серебро|银|銀|Gümüş|Silber|Perak
Fe=Iron|Fer|Hierro|Ferro|Ferro|Железо|铁|鉄|Demir|Eisen|Besi
Cu=Copper|Cuivre|Cobre|Cobre|Rame|Медь|铜|銅|Bakır|Kupfer|Tembaga
Pb=Lead|Plomb|Plomo|Chumbo|Piombo|Свинец|铅|鉛|Kurşun|Blei|Timbal
Sn=Tin|Étain|Estaño|Estanho|Stagno|Олово|锡|スズ|Kalay|Zinn|Timah
Hg=Mercury|Mercure|Mercurio|Mercúrio|Mercurio|Ртуть|汞（水银）|水銀|Cıva|Quecksilber|Raksa
Na=Sodium|Sodium|Sodio|Sódio|Sodio|Натрий|钠|ナトリウム|Sodyum|Natrium|Natrium
K=Potassium|Potassium|Potasio|Potássio|Potassio|Калий|钾|カリウム|Potasyum|Kalium|Kalium
W=Tungsten|Tungstène|Wolframio|Tungstênio|Tungsteno|Вольфрам|钨|タングステン|Tungsten|Wolfram|Wolfram
Sb=Antimony|Antimoine|Antimonio|Antimônio|Antimonio|Сурьма|锑|アンチモン|Antimon|Antimon|Antimon
He=Helium|Hélium|Helio|Hélio|Elio|Гелий|氦|ヘリウム|Helyum|Helium|Helium
H=Hydrogen|Hydrogène|Hidrógeno|Hidrogênio|Idrogeno|Водород|氢|水素|Hidrojen|Wasserstoff|Hidrogen
O=Oxygen|Oxygène|Oxígeno|Oxigênio|Ossigeno|Кислород|氧|酸素|Oksijen|Sauerstoff|Oksigen
N=Nitrogen|Azote|Nitrógeno|Nitrogênio|Azoto|Азот|氮|窒素|Azot|Stickstoff|Nitrogen
C=Carbon|Carbone|Carbono|Carbono|Carbonio|Углерод|碳|炭素|Karbon|Kohlenstoff|Karbon
Si=Silicon|Silicium|Silicio|Silício|Silicio|Кремний|硅|ケイ素|Silisyum|Silizium|Silikon
Al=Aluminium|Aluminium|Aluminio|Alumínio|Alluminio|Алюминий|铝|アルミニウム|Alüminyum|Aluminium|Aluminium
Ca=Calcium|Calcium|Calcio|Cálcio|Calcio|Кальций|钙|カルシウム|Kalsiyum|Kalzium|Kalsium
Mg=Magnesium|Magnésium|Magnesio|Magnésio|Magnesio|Магний|镁|マグネシウム|Magnezyum|Magnesium|Magnesium
Mnn=Manganese|Manganèse|Manganeso|Manganês|Manganese|Марганец|锰|マンガン|Mangan|Mangan|Mangan
Cl=Chlorine|Chlore|Cloro|Cloro|Cloro|Хлор|氯|塩素|Klor|Chlor|Klor
Zn=Zinc|Zinc|Zinc|Zinco|Zinco|Цинк|锌|亜鉛|Çinko|Zink|Seng
Ni=Nickel|Nickel|Níquel|Níquel|Nichel|Никель|镍|ニッケル|Nikel|Nickel|Nikel
Co=Cobalt|Cobalt|Cobalto|Cobalto|Cobalto|Кобальт|钴|コバルト|Kobalt|Kobalt|Kobalt
Ne=Neon|Néon|Neón|Neônio|Neon|Неон|氖|ネオン|Neon|Neon|Neon
Ar=Argon|Argon|Argón|Argônio|Argon|Аргон|氩|アルゴン|Argon|Argon|Argon
P=Phosphorus|Phosphore|Fósforo|Fósforo|Fosforo|Фосфор|磷|リン|Fosfor|Phosphor|Fosfor
U=Uranium|Uranium|Uranio|Urânio|Uranio|Уран|铀|ウラン|Uranyum|Uran|Uranium
CO2=Carbon dioxide|Dioxyde de carbone|Dióxido de carbono|Dióxido de carbono|Anidride carbonica|Углекислый газ|二氧化碳|二酸化炭素|Karbondioksit|Kohlendioxid|Karbon dioksida
force=Force|La force|La fuerza|A força|La forza|Силу|力|力|Kuvvet|Die Kraft|Gaya
press=Pressure|La pression|La presión|A pressão|La pressione|Давление|压强|圧力|Basınç|Der Druck|Tekanan
energy=Energy|L’énergie|La energía|A energia|L’energia|Энергию|能量|エネルギー|Enerji|Die Energie|Energi
power=Power|La puissance|La potencia|A potência|La potenza|Мощность|功率|仕事率|Güç|Die Leistung|Daya
freq=Frequency|La fréquence|La frecuencia|A frequência|La frequenza|Частоту|频率|周波数|Frekans|Die Frequenz|Frekuensi
res=Electrical resistance|La résistance électrique|La resistencia eléctrica|A resistência elétrica|La resistenza elettrica|Электрическое сопротивление|电阻|電気抵抗|Elektrik direnci|Den elektrischen Widerstand|Hambatan listrik
charge=Electric charge|La charge électrique|La carga eléctrica|A carga elétrica|La carica elettrica|Электрический заряд|电荷量|電気量（電荷）|Elektrik yükü|Die elektrische Ladung|Muatan listrik
volt=Voltage|La tension électrique|La tensión eléctrica|A tensão elétrica|La tensione elettrica|Электрическое напряжение|电压|電圧|Elektrik gerilimi|Die elektrische Spannung|Tegangan listrik
cap=Electrical capacitance|La capacité électrique|La capacidad eléctrica|A capacitância|La capacità elettrica|Электрическую ёмкость|电容|静電容量|Elektrik sığası|Die elektrische Kapazität|Kapasitansi
mag=Magnetic flux density|L’induction magnétique|La inducción magnética|A indução magnética|L’induzione magnetica|Магнитную индукцию|磁感应强度|磁束密度|Manyetik akı yoğunluğu|Die magnetische Flussdichte|Kerapatan fluks magnet
temp=Temperature|La température|La temperatura|A temperatura|La temperatura|Температуру|温度|温度|Sıcaklık|Die Temperatur|Suhu
cur=Electric current|L’intensité du courant électrique|La corriente eléctrica|A corrente elétrica|La corrente elettrica|Силу электрического тока|电流|電流|Elektrik akımı|Die elektrische Stromstärke|Arus listrik
lum=Luminous intensity|L’intensité lumineuse|La intensidad luminosa|A intensidade luminosa|L’intensità luminosa|Силу света|发光强度|光度|Işık şiddeti|Die Lichtstärke|Intensitas cahaya
amt=Amount of substance|La quantité de matière|La cantidad de sustancia|A quantidade de matéria|La quantità di sostanza|Количество вещества|物质的量|物質量|Madde miktarı|Die Stoffmenge|Jumlah zat
speed=Speed|La vitesse|La velocidad|A velocidade|La velocità|Скорость|速度|速さ|Hız|Die Geschwindigkeit|Kecepatan
skin=The skin|La peau|La piel|A pele|La pelle|Кожа|皮肤|皮膚|Deri|Die Haut|Kulit
liver=The liver|Le foie|El hígado|O fígado|Il fegato|Печень|肝脏|肝臓|Karaciğer|Die Leber|Hati
lungs=The lungs|Les poumons|Los pulmones|Os pulmões|I polmoni|Лёгкие|肺|肺|Akciğerler|Die Lunge|Paru-paru
brain=The brain|Le cerveau|El cerebro|O cérebro|Il cervello|Мозг|大脑|脳|Beyin|Das Gehirn|Otak
panc=The pancreas|Le pancréas|El páncreas|O pâncreas|Il pancreas|Поджелудочная железа|胰腺|膵臓|Pankreas|Die Bauchspeicheldrüse|Pankreas
kid=The kidneys|Les reins|Los riñones|Os rins|I reni|Почки|肾脏|腎臓|Böbrekler|Die Nieren|Ginjal
spl=The spleen|La rate|El bazo|O baço|La milza|Селезёнка|脾脏|脾臓|Dalak|Die Milz|Limpa
thigh=In the thigh|Dans la cuisse|En el muslo|Na coxa|Nella coscia|В бедре|大腿|太もも|Uylukta|Im Oberschenkel|Di paha
arm=In the arm|Dans le bras|En el brazo|No braço|Nel braccio|В руке|手臂|腕|Kolda|Im Arm|Di lengan
back=In the back|Dans le dos|En la espalda|Nas costas|Nella schiena|В спине|背部|背中|Sırtta|Im Rücken|Di punggung
foot=In the foot|Dans le pied|En el pie|No pé|Nel piede|В стопе|脚|足先|Ayakta|Im Fuß|Di kaki bagian bawah
ear=In the ear|Dans l’oreille|En el oído|No ouvido|Nell’orecchio|В ухе|耳朵|耳|Kulakta|Im Ohr|Di telinga
nose=In the nose|Dans le nez|En la nariz|No nariz|Nel naso|В носу|鼻子|鼻|Burunda|In der Nase|Di hidung
hand=In the hand|Dans la main|En la mano|Na mão|Nella mano|В кисти руки|手|手|Elde|In der Hand|Di tangan
dia=Diamond|Le diamant|El diamante|O diamante|Il diamante|Алмаз|钻石|ダイヤモンド|Elmas|Diamant|Intan
qua=Quartz|Le quartz|El cuarzo|O quartzo|Il quarzo|Кварц|石英|石英|Kuvars|Quarz|Kuarsa
top=Topaz|La topaze|El topacio|O topázio|Il topazio|Топаз|黄玉|トパーズ|Topaz|Topas|Topas
cor=Corundum|Le corindon|El corindón|O coríndon|Il corindone|Корунд|刚玉|コランダム|Korindon|Korund|Korundum
tal=Talc|Le talc|El talco|O talco|Il talco|Тальк|滑石|滑石（タルク）|Talk|Talk|Talk
gyp=Gypsum|Le gypse|El yeso|A gipsita|Il gesso|Гипс|石膏|石膏|Alçıtaşı|Gips|Gipsum
hard=The hardness of minerals|La dureté des minéraux|La dureza de los minerales|A dureza dos minerais|La durezza dei minerali|Твёрдость минералов|矿物的硬度|鉱物の硬さ|Minerallerin sertliği|Die Härte von Mineralen|Kekerasan mineral
quake=The strength of earthquakes|La force des séismes|La fuerza de los terremotos|A força dos terremotos|La forza dei terremoti|Силу землетрясений|地震的强度|地震の強さ|Depremlerin gücü|Die Stärke von Erdbeben|Kekuatan gempa bumi
wind=Wind speed|La vitesse du vent|La velocidad del viento|A velocidade do vento|La velocità del vento|Скорость ветра|风速|風の速さ|Rüzgâr hızı|Die Windgeschwindigkeit|Kecepatan angin
acid=The acidity of liquids|L’acidité des liquides|La acidez de los líquidos|A acidez dos líquidos|L’acidità dei liquidi|Кислотность жидкостей|液体的酸度|液体の酸性度|Sıvıların asitliği|Den Säuregehalt von Flüssigkeiten|Keasaman cairan""".split('\n'):
    k, s = line.split('=', 1); assert k not in V, k; V[k] = Z(s)
NASA, IUP, SI = 'NASA Science, solar system', 'IUPAC, table of the elements', 'BIPM, International System of Units (SI)'
P, S = [], []   # (niveau, bonne réponse, trois mauvaises, énoncés, source)
ORD = Z('Counting from the Sun, which planet is number {}?|En partant du Soleil, quelle planète est la numéro {} ?|Contando desde el Sol, ¿qué planeta es el número {}?|Contando a partir do Sol, qual planeta é o número {}?|Partendo dal Sole, qual è il pianeta numero {}?|Какая планета стоит под номером {}, если считать от Солнца?|从太阳往外数，第{}颗行星是哪一颗？|太陽から数えて{}番目の惑星は？|Güneş’ten başlayarak {}. gezegen hangisidir?|Welcher Planet ist, von der Sonne aus gezählt, Nummer {}?|Dihitung dari Matahari, planet nomor {} adalah?')
MOON = Z('Which planet does the moon {} orbit?|Autour de quelle planète tourne la lune {} ?|¿Alrededor de qué planeta gira la luna {}?|A lua {} gira em torno de qual planeta?|Attorno a quale pianeta ruota la luna {}?|Вокруг какой планеты обращается спутник {}?|卫星“{}”围绕哪颗行星运行？|衛星「{}」はどの惑星を回っている？|{} adlı uydu hangi gezegenin çevresinde döner?|Um welchen Planeten kreist der Mond {}?|Bulan bernama {} mengorbit planet apa?')
fill = lambda T, x: {l: T[l].replace('{}', x[l]) for l in A}
for lv, n, g, b in ((1, 1, 'me', 've ma ne'), (2, 2, 've', 'me ma ju'), (1, 3, 'ea', 've ma ju'), (1, 4, 'ma', 've ju sa'), (2, 5, 'ju', 'ma sa ur'), (2, 6, 'sa', 'ju ur ne'), (3, 7, 'ur', 'sa ne ju'), (2, 8, 'ne', 'ur sa me')):
    P.append((lv, g, b, fill(ORD, Z(str(n))), NASA))
for lv, g, b, m in ((2, 'ma', 'ju sa ne', 'Phobos|Phobos|Fobos|Fobos|Fobos|Фобос|福波斯|フォボス|Phobos|Phobos|Phobos'), (3, 'ma', 'ur sa ju', 'Deimos|Déimos|Deimos|Deimos|Deimos|Деймос|得摩斯|ダイモス|Deimos|Deimos|Deimos'),
  (2, 'ju', 'sa ma ur', 'Io|Io|Ío|Io|Io|Ио|艾奥|イオ|Io|Io|Io'), (2, 'ju', 'ne sa ma', 'Europa|Europe|Europa|Europa|Europa|Европа|欧罗巴|エウロパ|Europa|Europa|Europa'), (2, 'ju', 'ur ne sa', 'Callisto|Callisto|Calisto|Calisto|Callisto|Каллисто|卡利斯托|カリスト|Callisto|Kallisto|Callisto'),
  (2, 'sa', 'ju ur ma', 'Titan|Titan|Titán|Titã|Titano|Титан|泰坦|タイタン|Titan|Titan|Titan'), (3, 'sa', 'ne ju ur', 'Enceladus|Encelade|Encélado|Encélado|Encelado|Энцелад|恩克拉多斯|エンケラドゥス|Enceladus|Enceladus|Enceladus'),
  (3, 'ur', 'sa ne ju', 'Titania|Titania|Titania|Titânia|Titania|Титания|泰坦妮亚|チタニア|Titania|Titania|Titania'), (3, 'ur', 'ju ma ne', 'Miranda|Miranda|Miranda|Miranda|Miranda|Миранда|米兰达|ミランダ|Miranda|Miranda|Miranda'), (3, 'ne', 'ur sa ju', 'Triton|Triton|Tritón|Tritão|Tritone|Тритон|特里同|トリトン|Triton|Triton|Triton')):
    P.append((lv, g, b, fill(MOON, Z(m)), NASA))
WWF = 'Live Science, largest animals of their kind'
for r in f"""1~ju~sa ne ea~{NASA}~Which planet is the largest in the solar system?|Quelle est la plus grande planète du Système solaire ?|¿Cuál es el planeta más grande del sistema solar?|Qual é o maior planeta do Sistema Solar?|Qual è il pianeta più grande del Sistema solare?|Какая планета самая большая в Солнечной системе?|太阳系中最大的行星是哪一颗？|太陽系で最も大きい惑星は？|Güneş Sistemi’nin en büyük gezegeni hangisidir?|Welcher Planet ist der größte im Sonnensystem?|Planet terbesar di tata surya adalah?
2~sa~ur ne ea~{NASA}~Which planet is the second-largest in the solar system?|Quelle est la deuxième plus grande planète du Système solaire ?|¿Cuál es el segundo planeta más grande del sistema solar?|Qual é o segundo maior planeta do Sistema Solar?|Qual è il secondo pianeta più grande del Sistema solare?|Какая планета вторая по величине в Солнечной системе?|太阳系中第二大的行星是哪一颗？|太陽系で2番目に大きい惑星は？|Güneş Sistemi’nin ikinci büyük gezegeni hangisidir?|Welcher Planet ist der zweitgrößte im Sonnensystem?|Planet terbesar kedua di tata surya adalah?
1~me~ma ve ea~{NASA}~Which planet is the smallest in the solar system?|Quelle est la plus petite planète du Système solaire ?|¿Cuál es el planeta más pequeño del sistema solar?|Qual é o menor planeta do Sistema Solar?|Qual è il pianeta più piccolo del Sistema solare?|Какая планета самая маленькая в Солнечной системе?|太阳系中最小的行星是哪一颗？|太陽系で最も小さい惑星は？|Güneş Sistemi’nin en küçük gezegeni hangisidir?|Welcher Planet ist der kleinste im Sonnensystem?|Planet terkecil di tata surya adalah?
2~ve~me ma ju~BBC Science Focus, solar system planets in order~Which planet is the hottest in the solar system?|Quelle est la planète la plus chaude du Système solaire ?|¿Cuál es el planeta más caliente del sistema solar?|Qual é o planeta mais quente do Sistema Solar?|Qual è il pianeta più caldo del Sistema solare?|Какая планета самая горячая в Солнечной системе?|太阳系中最热的行星是哪一颗？|太陽系で最も熱い惑星は？|Güneş Sistemi’nin en sıcak gezegeni hangisidir?|Welcher Planet ist der heißeste im Sonnensystem?|Planet terpanas di tata surya adalah?
3~ju~ea ma ne~BBC Science Focus, solar system planets in order~Which planet has the shortest day?|Quelle planète a la journée la plus courte ?|¿Qué planeta tiene el día más corto?|Qual planeta tem o dia mais curto?|Quale pianeta ha il giorno più corto?|На какой планете самые короткие сутки?|哪颗行星的一天最短？|1日が最も短い惑星は？|Hangi gezegende bir gün en kısadır?|Auf welchem Planeten ist ein Tag am kürzesten?|Planet mana yang memiliki hari terpendek?
3~ve~ma sa ea~NASA JPL, Solar System Extremes~On which planet is a day longer than a year?|Sur quelle planète un jour dure-t-il plus longtemps qu’une année ?|¿En qué planeta un día dura más que un año?|Em qual planeta um dia dura mais que um ano?|Su quale pianeta un giorno dura più di un anno?|На какой планете сутки длиннее года?|哪颗行星上的一天比一年还长？|1日が1年より長い惑星は？|Hangi gezegende bir gün bir yıldan uzundur?|Auf welchem Planeten dauert ein Tag länger als ein Jahr?|Di planet mana satu hari lebih lama daripada satu tahun?
2~sa~ma ne ea~NASA, Planetary Fact Sheet~Which planet has the most known moons?|Quelle planète a le plus de lunes connues ?|¿Qué planeta tiene más lunas conocidas?|Qual planeta tem mais luas conhecidas?|Quale pianeta ha più lune conosciute?|У какой планеты больше всего известных спутников?|哪颗行星已知的卫星最多？|知られている衛星が最も多い惑星は？|Bilinen uydusu en çok olan gezegen hangisidir?|Welcher Planet hat die meisten bekannten Monde?|Planet mana yang memiliki bulan terbanyak yang diketahui?
2~ma~ve me ea~BBC Science Focus, solar system planets in order~Olympus Mons is a giant volcano on which planet?|Sur quelle planète se trouve le volcan géant Olympus Mons ?|¿En qué planeta está el volcán gigante Monte Olimpo (Olympus Mons)?|Em qual planeta fica o vulcão gigante Monte Olimpo (Olympus Mons)?|Su quale pianeta si trova il vulcano gigante Olympus Mons?|На какой планете находится гигантский вулкан Олимп (Olympus Mons)?|巨型火山奥林帕斯山位于哪颗行星？|巨大な山オリンポス山（Olympus Mons）がある惑星は？|Dev yanardağ Olympus Mons hangi gezegendedir?|Auf welchem Planeten liegt der Riesenvulkan Olympus Mons?|Gunung berapi raksasa Olympus Mons ada di planet mana?
3~gan~tit moo tri~{NASA}~Which moon is the largest in the solar system?|Quelle est la plus grande lune du Système solaire ?|¿Cuál es la luna más grande del sistema solar?|Qual é a maior lua do Sistema Solar?|Qual è la luna più grande del Sistema solare?|Какой спутник самый большой в Солнечной системе?|太阳系中最大的卫星是哪一颗？|太陽系で最も大きい衛星は？|Güneş Sistemi’nin en büyük uydusu hangisidir?|Welcher Mond ist der größte im Sonnensystem?|Bulan terbesar di tata surya adalah?
1~pac~atl ind arc~NOAA, ocean facts~Which ocean is the largest?|Quel est le plus grand océan ?|¿Cuál es el océano más grande?|Qual é o maior oceano?|Qual è l’oceano più grande?|Какой океан самый большой?|世界上最大的洋是哪一个？|世界で最も広い海洋は？|En büyük okyanus hangisidir?|Welcher Ozean ist der größte?|Samudra terluas di dunia adalah?
2~arc~ind atl sou~NOAA, ocean facts~Which ocean is the smallest?|Quel est le plus petit océan ?|¿Cuál es el océano más pequeño?|Qual é o menor oceano?|Qual è l’oceano più piccolo?|Какой океан самый маленький?|世界上最小的洋是哪一个？|世界で最も狭い海洋は？|En küçük okyanus hangisidir?|Welcher Ozean ist der kleinste?|Samudra tersempit di dunia adalah?
2~atl~ind arc sou~NOAA, ocean facts~Which ocean is the second-largest?|Quel est le deuxième plus grand océan ?|¿Cuál es el segundo océano más grande?|Qual é o segundo maior oceano?|Qual è il secondo oceano più grande?|Какой океан второй по величине?|世界第二大洋是哪一个？|世界で2番目に広い海洋は？|İkinci büyük okyanus hangisidir?|Welcher Ozean ist der zweitgrößte?|Samudra terluas kedua di dunia adalah?
2~pac~atl ind arc~NOAA, ocean facts~In which ocean is the Mariana Trench, the deepest place on Earth?|Dans quel océan se trouve la fosse des Mariannes, l’endroit le plus profond de la Terre ?|¿En qué océano está la fosa de las Marianas, el lugar más profundo de la Tierra?|Em qual oceano fica a Fossa das Marianas, o lugar mais profundo da Terra?|In quale oceano si trova la Fossa delle Marianne, il punto più profondo della Terra?|В каком океане находится Марианская впадина, самое глубокое место на Земле?|地球最深处马里亚纳海沟位于哪个洋？|地球で最も深いマリアナ海溝がある海洋は？|Dünyanın en derin yeri Mariana Çukuru hangi okyanustadır?|In welchem Ozean liegt der Marianengraben, der tiefste Ort der Erde?|Palung Mariana, tempat terdalam di Bumi, ada di samudra mana?
1~bw~el ws hi~{WWF}~What is the largest animal alive today?|Quel est le plus grand animal vivant aujourd’hui ?|¿Cuál es el animal más grande que vive hoy?|Qual é o maior animal vivo hoje?|Qual è il più grande animale vivente?|Какое животное самое большое из ныне живущих?|现存最大的动物是什么？|現在生きている最大の動物は？|Bugün yaşayan en büyük hayvan hangisidir?|Welches heute lebende Tier ist das größte?|Hewan terbesar yang hidup saat ini adalah?
1~el~hi rh ho~Discover Wildlife, biggest animals~What is the heaviest land animal?|Quel est l’animal terrestre le plus lourd ?|¿Cuál es el animal terrestre más pesado?|Qual é o animal terrestre mais pesado?|Qual è l’animale terrestre più pesante?|Какое сухопутное животное самое тяжёлое?|最重的陆地动物是什么？|最も重い陸上動物は？|En ağır kara hayvanı hangisidir?|Welches Landtier ist das schwerste?|Hewan darat terberat adalah?
1~gi~el os ho~BBC Science Focus, largest animals~What is the tallest land animal?|Quel est l’animal terrestre le plus haut ?|¿Cuál es el animal terrestre más alto?|Qual é o animal terrestre mais alto?|Qual è l’animale terrestre più alto?|Какое сухопутное животное самое высокое?|最高的陆地动物是什么？|最も背が高い陸上動物は？|En uzun boylu kara hayvanı hangisidir?|Welches Landtier ist das höchste?|Hewan darat tertinggi adalah?
1~os~em co ep~CBS News, largest animals of their kind~What is the largest bird alive today?|Quel est le plus grand oiseau vivant aujourd’hui ?|¿Cuál es el ave más grande que vive hoy?|Qual é a maior ave viva hoje?|Qual è il più grande uccello vivente?|Какая птица самая большая из ныне живущих?|现存最大的鸟是什么？|現在生きている最大の鳥は？|Bugün yaşayan en büyük kuş hangisidir?|Welcher heute lebende Vogel ist der größte?|Burung terbesar yang hidup saat ini adalah?
2~ws~gw tu mr~{WWF}~What is the largest fish?|Quel est le plus grand poisson ?|¿Cuál es el pez más grande?|Qual é o maior peixe?|Qual è il pesce più grande?|Какая рыба самая большая?|最大的鱼是什么？|最も大きい魚は？|En büyük balık hangisidir?|Welcher Fisch ist der größte?|Ikan terbesar adalah?
2~ko~ig cl gk~{WWF}~What is the largest lizard?|Quel est le plus grand lézard ?|¿Cuál es el lagarto más grande?|Qual é o maior lagarto?|Qual è la lucertola più grande?|Какая ящерица самая большая?|最大的蜥蜴是什么？|最も大きいトカゲは？|En büyük kertenkele hangisidir?|Welche Echse ist die größte?|Kadal terbesar adalah?
2~cp~bv pu rt~{WWF}~What is the largest rodent?|Quel est le plus grand rongeur ?|¿Cuál es el roedor más grande?|Qual é o maior roedor?|Qual è il roditore più grande?|Какой грызун самый большой?|最大的啮齿动物是什么？|最も大きいげっ歯類は？|En büyük kemirgen hangisidir?|Welches Nagetier ist das größte?|Hewan pengerat terbesar adalah?
1~ch~li ho os~IFAW, fastest animals on Earth~What is the fastest land animal?|Quel est l’animal terrestre le plus rapide ?|¿Cuál es el animal terrestre más rápido?|Qual é o animal terrestre mais rápido?|Qual è l’animale terrestre più veloce?|Какое сухопутное животное самое быстрое?|跑得最快的陆地动物是什么？|最も速い陸上動物は？|En hızlı kara hayvanı hangisidir?|Welches Landtier ist das schnellste?|Hewan darat tercepat adalah?
2~pf~ow pl co~IFAW, fastest animals on Earth~Which bird is the fastest when it dives?|Quel oiseau est le plus rapide en piqué ?|¿Qué ave es la más rápida al lanzarse en picado?|Qual ave é a mais rápida em mergulho no ar?|Quale uccello è il più veloce in picchiata?|Какая птица самая быстрая в пикировании?|哪种鸟俯冲速度最快？|急降下が最も速い鳥は？|Dalışta en hızlı kuş hangisidir?|Welcher Vogel ist im Sturzflug der schnellste?|Burung mana yang tercepat saat menukik?
1~N~O CO2 Ar~Met Office, Earth’s atmosphere~Which gas makes up most of the air around us?|Quel gaz compose la plus grande partie de l’air ?|¿Qué gas forma la mayor parte del aire?|Qual gás compõe a maior parte do ar?|Quale gas costituisce la maggior parte dell’aria?|Какого газа больше всего в воздухе?|空气中含量最多的气体是什么？|空気中に最も多く含まれる気体は？|Havada en çok bulunan gaz hangisidir?|Welches Gas macht den größten Teil der Luft aus?|Gas apa yang paling banyak terdapat di udara?
3~Ar~CO2 He Ne~UCAR, What’s in the Air?~Which gas is the third most abundant in dry air?|Quel est le troisième gaz le plus abondant de l’air sec ?|¿Cuál es el tercer gas más abundante del aire seco?|Qual é o terceiro gás mais abundante no ar seco?|Qual è il terzo gas più abbondante nell’aria secca?|Какой газ занимает третье место по содержанию в сухом воздухе?|干燥空气中含量排第三的气体是什么？|乾いた空気中で3番目に多い気体は？|Kuru havada en çok bulunan üçüncü gaz hangisidir?|Welches Gas ist in trockener Luft das dritthäufigste?|Gas terbanyak ketiga di udara kering adalah?
2~st~tr ms th~National Geographic, Atmosphere~Which layer of the atmosphere contains the ozone layer?|Dans quelle couche de l’atmosphère se trouve la couche d’ozone ?|¿En qué capa de la atmósfera está la capa de ozono?|Em qual camada da atmosfera fica a camada de ozônio?|In quale strato dell’atmosfera si trova lo strato di ozono?|В каком слое атмосферы находится озоновый слой?|臭氧层位于大气的哪一层？|オゾン層がある大気の層は？|Ozon tabakası atmosferin hangi katmanındadır?|In welcher Schicht der Atmosphäre liegt die Ozonschicht?|Lapisan ozon berada di lapisan atmosfer mana?
2~tr~st ms th~EBSCO, Atmosphere~In which layer of the atmosphere does most weather occur?|Dans quelle couche de l’atmosphère se forme l’essentiel de la météo ?|¿En qué capa de la atmósfera ocurre la mayor parte del tiempo meteorológico?|Em qual camada da atmosfera ocorre a maior parte dos fenômenos do tempo?|In quale strato dell’atmosfera avviene la maggior parte dei fenomeni meteorologici?|В каком слое атмосферы происходит большинство погодных явлений?|大多数天气现象发生在大气的哪一层？|天気の変化のほとんどが起こる大気の層は？|Hava olaylarının çoğu atmosferin hangi katmanında görülür?|In welcher Schicht der Atmosphäre spielt sich das meiste Wetter ab?|Sebagian besar cuaca terjadi di lapisan atmosfer mana?
2~oc~cr mn ic~USGS, Inside the Earth~Which layer of the Earth is liquid?|Quelle couche de la Terre est liquide ?|¿Qué capa de la Tierra es líquida?|Qual camada da Terra é líquida?|Quale strato della Terra è liquido?|Какой слой Земли жидкий?|地球的哪一层是液态的？|地球の層のうち、液体なのは？|Dünya’nın hangi katmanı sıvıdır?|Welche Schicht der Erde ist flüssig?|Lapisan Bumi mana yang cair?
2~mn~cr oc ic~University of Saskatchewan, Physical Geology~Which layer makes up most of the Earth’s volume?|Quelle couche occupe la plus grande partie du volume de la Terre ?|¿Qué capa ocupa la mayor parte del volumen de la Tierra?|Qual camada ocupa a maior parte do volume da Terra?|Quale strato occupa la maggior parte del volume della Terra?|Какой слой занимает большую часть объёма Земли?|地球体积中占比最大的是哪一层？|地球の体積の大部分を占める層は？|Dünya’nın hacminin çoğunu hangi katman oluşturur?|Welche Schicht macht den größten Teil des Erdvolumens aus?|Lapisan mana yang mengisi sebagian besar volume Bumi?
3~O~Fe Si Al~NSF, Voyage Into Planet Earth~Which element is the most abundant in the Earth’s crust?|Quel est l’élément le plus abondant de la croûte terrestre ?|¿Cuál es el elemento más abundante de la corteza terrestre?|Qual é o elemento mais abundante da crosta terrestre?|Qual è l’elemento più abbondante della crosta terrestre?|Какого элемента больше всего в земной коре?|地壳中含量最多的元素是什么？|地殻に最も多く含まれる元素は？|Yer kabuğunda en çok bulunan element hangisidir?|Welches Element ist in der Erdkruste am häufigsten?|Unsur yang paling melimpah di kerak bumi adalah?
1~#8~#7 #9 #12~{NASA}~How many planets are there in the solar system?|Combien y a-t-il de planètes dans le Système solaire ?|¿Cuántos planetas hay en el sistema solar?|Quantos planetas há no Sistema Solar?|Quanti pianeti ci sono nel Sistema solare?|Сколько планет в Солнечной системе?|太阳系有几颗行星？|太陽系の惑星はいくつ？|Güneş Sistemi’nde kaç gezegen vardır?|Wie viele Planeten gibt es im Sonnensystem?|Ada berapa planet di tata surya?
3~#2~#1 #4 #5~{NASA}~How many moons does Mars have?|Combien de lunes Mars a-t-elle ?|¿Cuántas lunas tiene Marte?|Quantas luas Marte tem?|Quante lune ha Marte?|Сколько спутников у Марса?|火星有几颗卫星？|火星の衛星はいくつ？|Mars’ın kaç uydusu vardır?|Wie viele Monde hat der Mars?|Berapa jumlah bulan yang dimiliki Mars?""".split('\n'):
    lv, g, b, src, q = r.split('~'); P.append((int(lv), g, b, Z(q), src))
SYM = Z('Which chemical element has the symbol {}?|Quel élément chimique a pour symbole {} ?|¿Qué elemento químico tiene el símbolo {}?|Qual elemento químico tem o símbolo {}?|Quale elemento chimico ha il simbolo {}?|Какой химический элемент обозначается символом {}?|化学符号{}代表哪种元素？|元素記号{}の元素は？|Simgesi {} olan element hangisidir?|Welches chemische Element hat das Symbol {}?|Unsur kimia mana yang berlambang {}?')
for r in '1 Au Ag Cu Al|1 Ag Au Al Ar|1 Fe Pb Cu Zn|2 Na N Ne Ni|2 K Ca C P|2 Pb P Sn Fe|2 Hg Mg H Mnn|2 Sn Si Na Zn|1 Cu Co C Fe|3 W U Zn Pb|3 Sb Sn Si Na|1 He H Hg Ne|1 O Au N H|1 C Ca Cu Cl|2 Mg Mnn Hg Ag|2 Ca C K Co|2 Si Ag Na Sn|2 Cl C Ca Cu'.split('|'):
    lv, g, *b = r.split(); S.append((int(lv), g, ' '.join(b), fill(SYM, Z(g)), IUP))
NUM = Z('Which element has atomic number {}?|Quel élément a le numéro atomique {} ?|¿Qué elemento tiene el número atómico {}?|Qual elemento tem o número atômico {}?|Quale elemento ha numero atomico {}?|У какого элемента атомный номер {}?|原子序数为{}的元素是哪一种？|原子番号{}の元素は？|Atom numarası {} olan element hangisidir?|Welches Element hat die Ordnungszahl {}?|Unsur mana yang memiliki nomor atom {}?')
for lv, n, g, b in ((1, 1, 'H', 'He O C'), (2, 2, 'He', 'H N Ne'), (2, 6, 'C', 'O N Si'), (2, 8, 'O', 'N C He'), (3, 79, 'Au', 'Ag Pb Fe'), (3, 26, 'Fe', 'Cu Al Zn')): S.append((lv, g, b, fill(NUM, Z(str(n))), IUP))
UNIT = Z('What is measured in {}?|Que mesure-t-on en {} ?|¿Qué se mide en {}?|O que se mede em {}?|Che cosa si misura in {}?|Что измеряют в {}?|{}是哪种量的单位？|{}は何の単位？|{} neyin birimidir?|Was misst man in {}?|{} adalah satuan untuk apa?')
for r in """1~force~press energy temp~newtons|newtons|newtons|newtons|newton|ньютонах|牛顿|ニュートン|Newton|Newton|Newton
2~press~force power volt~pascals|pascals|pascales|pascais|pascal|паскалях|帕斯卡|パスカル|Pascal|Pascal|Pascal
2~energy~force freq press~joules|joules|julios|joules|joule|джоулях|焦耳|ジュール|Joule|Joule|Joule
1~power~speed press charge~watts|watts|vatios|watts|watt|ваттах|瓦特|ワット|Watt|Watt|Watt
1~freq~volt speed temp~hertz|hertz|hercios|hertz|hertz|герцах|赫兹|ヘルツ|Hertz|Hertz|Hertz
2~res~charge cur power~ohms|ohms|ohmios|ohms|ohm|омах|欧姆|オーム|Ohm|Ohm|Ohm
3~charge~res volt freq~coulombs|coulombs|culombios|coulombs|coulomb|кулонах|库仑|クーロン|Coulomb|Coulomb|Coulomb
1~volt~temp force speed~volts|volts|voltios|volts|volt|вольтах|伏特|ボルト|Volt|Volt|Volt
3~cap~res lum energy~farads|farads|faradios|farads|farad|фарадах|法拉|ファラド|Farad|Farad|Farad
3~mag~press cap amt~teslas|teslas|teslas|teslas|tesla|теслах|特斯拉|テスラ|Tesla|Tesla|Tesla
1~temp~press energy speed~kelvins|kelvins|kelvins|kelvins|kelvin|кельвинах|开尔文|ケルビン|Kelvin|Kelvin|Kelvin
2~cur~force freq press~amperes|ampères|amperios|amperes|ampere|амперах|安培|アンペア|Amper|Ampere|Ampere
3~lum~cur speed amt~candelas|candelas|candelas|candelas|candele|канделах|坎德拉|カンデラ|Kandela|Candela|Kandela
3~amt~energy force lum~moles|moles|moles|mols|moli|молях|摩尔|モル|Mol|Mol|Mol""".split('\n'):
    lv, g, b, u = r.split('~'); S.append((int(lv), g, b, fill(UNIT, Z(u)), SI))
MOHS = 'Queensborough Community College, Hardness of Minerals'
for r in f"""1~skin~liver lungs brain~Live Science, human body~What is the largest organ of the human body?|Quel est le plus grand organe du corps humain ?|¿Cuál es el órgano más grande del cuerpo humano?|Qual é o maior órgão do corpo humano?|Qual è l’organo più grande del corpo umano?|Какой орган человеческого тела самый большой?|人体最大的器官是什么？|人体で最も大きい臓器・器官は？|İnsan vücudunun en büyük organı hangisidir?|Welches ist das größte Organ des menschlichen Körpers?|Organ terbesar tubuh manusia adalah?
2~panc~liver kid spl~Live Science, human body~Which organ produces insulin?|Quel organe produit l’insuline ?|¿Qué órgano produce la insulina?|Qual órgão produz a insulina?|Quale organo produce l’insulina?|Какой орган вырабатывает инсулин?|哪个器官分泌胰岛素？|インスリンを作る臓器は？|İnsülini hangi organ üretir?|Welches Organ produziert Insulin?|Organ mana yang memproduksi insulin?
1~thigh~arm back foot~Live Science, longest and shortest bones~Where is the longest bone in the human body?|Où se trouve l’os le plus long du corps humain ?|¿Dónde está el hueso más largo del cuerpo humano?|Onde fica o osso mais longo do corpo humano?|Dove si trova l’osso più lungo del corpo umano?|Где находится самая длинная кость человека?|人体最长的骨头在哪里？|人体で最も長い骨はどこにある？|İnsan vücudunun en uzun kemiği nerededir?|Wo befindet sich der längste Knochen des Menschen?|Di mana letak tulang terpanjang manusia?
2~ear~nose hand foot~Live Science, longest and shortest bones~Where is the smallest bone in the human body?|Où se trouve le plus petit os du corps humain ?|¿Dónde está el hueso más pequeño del cuerpo humano?|Onde fica o menor osso do corpo humano?|Dove si trova l’osso più piccolo del corpo umano?|Где находится самая маленькая кость человека?|人体最小的骨头在哪里？|人体で最も小さい骨はどこにある？|İnsan vücudunun en küçük kemiği nerededir?|Wo befindet sich der kleinste Knochen des Menschen?|Di mana letak tulang terkecil manusia?
2~#206~#106 #156 #306~Discover Magazine, the human body~How many bones does an adult usually have?|Combien d’os un adulte a-t-il en général ?|¿Cuántos huesos suele tener un adulto?|Quantos ossos um adulto costuma ter?|Quante ossa ha di solito un adulto?|Сколько костей обычно у взрослого человека?|成年人通常有多少块骨头？|大人の骨はふつう何本？|Bir yetişkinde genellikle kaç kemik vardır?|Wie viele Knochen hat ein Erwachsener normalerweise?|Berapa jumlah tulang orang dewasa pada umumnya?
1~#4~#2 #3 #6~IIT Kanpur, SATHEE Biology~How many chambers does the human heart have?|Combien de cavités le cœur humain a-t-il ?|¿Cuántas cavidades tiene el corazón humano?|Quantas cavidades tem o coração humano?|Quante cavità ha il cuore umano?|Сколько камер в сердце человека?|人的心脏有几个腔？|人の心臓にはいくつの部屋がある？|İnsan kalbinde kaç odacık vardır?|Wie viele Kammern und Vorhöfe hat das menschliche Herz insgesamt?|Ada berapa ruang di jantung manusia?
2~#118~#88 #98 #148~IUPAC, table of the elements~How many elements are there in the periodic table?|Combien d’éléments le tableau périodique compte-t-il ?|¿Cuántos elementos tiene la tabla periódica?|Quantos elementos tem a tabela periódica?|Quanti elementi ci sono nella tavola periodica?|Сколько элементов в периодической таблице?|元素周期表中有多少种元素？|周期表にある元素はいくつ？|Periyodik tabloda kaç element vardır?|Wie viele Elemente hat das Periodensystem?|Ada berapa unsur dalam tabel periodik?
3~#7~#5 #10 #12~{SI}~How many base units does the International System (SI) have?|Combien d’unités de base le Système international (SI) compte-t-il ?|¿Cuántas unidades básicas tiene el Sistema Internacional (SI)?|Quantas unidades de base tem o Sistema Internacional (SI)?|Quante unità di base ha il Sistema internazionale (SI)?|Сколько основных единиц в Международной системе (СИ)?|国际单位制（SI）有几个基本单位？|国際単位系（SI）の基本単位はいくつ？|Uluslararası Birimler Sistemi’nde (SI) kaç temel birim vardır?|Wie viele Basiseinheiten hat das Internationale Einheitensystem (SI)?|Ada berapa satuan pokok dalam Sistem Internasional (SI)?
1~dia~qua top cor~{MOHS}~Which mineral is the hardest?|Quel minéral est le plus dur ?|¿Qué mineral es el más duro?|Qual mineral é o mais duro?|Quale minerale è il più duro?|Какой минерал самый твёрдый?|哪种矿物最硬？|最も硬い鉱物は？|En sert mineral hangisidir?|Welches Mineral ist das härteste?|Mineral mana yang paling keras?
3~tal~gyp qua top~{MOHS}~Which mineral is the softest on the Mohs scale?|Quel minéral est le plus tendre sur l’échelle de Mohs ?|¿Qué mineral es el más blando en la escala de Mohs?|Qual mineral é o mais mole na escala de Mohs?|Quale minerale è il più tenero nella scala di Mohs?|Какой минерал самый мягкий по шкале Мооса?|莫氏硬度表中最软的矿物是哪一种？|モース硬度で最も軟らかい鉱物は？|Mohs ölçeğinde en yumuşak mineral hangisidir?|Welches Mineral ist auf der Mohs-Skala das weichste?|Mineral mana yang paling lunak pada skala Mohs?
2~hard~quake wind acid~{MOHS}~What does the Mohs scale measure?|Que mesure l’échelle de Mohs ?|¿Qué mide la escala de Mohs?|O que mede a escala de Mohs?|Che cosa misura la scala di Mohs?|Что измеряет шкала Мооса?|莫氏标度衡量的是什么？|モース・スケールは何を測るもの？|Mohs ölçeği neyi ölçer?|Was misst die Mohs-Skala?|Apa yang diukur oleh skala Mohs?""".split('\n'):
    lv, g, b, src, q = r.split('~'); S.append((int(lv), g, b, Z(q), src))
def make(theme, rows):
    out, seen = [], [0] * 4; W = lambda k, l: k[1:] if k[0] == '#' else V[k][l]
    for lv, g, b, q, src in rows:
        bad = b.split(); pos = [3, 1, 0, 2][len(out) % 4]; o = bad[:pos] + [g] + bad[pos:]
        if g[0] == '#': o = sorted(o, key=lambda k: int(k[1:])); pos = o.index(g)
        seen[pos] += 1; assert len(bad) == 3 and len(set(o)) == 4, q['en']
        for l in A:
            t = [W(k, l) for k in o]; assert len(set(t)) == 4, (l, t)
            if len(W(g, l)) > 1 and W(g, l).lower() in q[l].lower() and g[0] != '#': print('RÉPONSE DANS L’ÉNONCÉ', l, q[l], W(g, l))
            if len(q[l]) > 125: print('LONG', l, len(q[l]), q[l])
        out.append(dict(theme=theme, question=q['en'], options=[W(k, 'en') for k in o], answer=pos, level=lv, source=src, i18n={l: dict(question=q[l], options=[W(k, l) for k in o]) for l in L}))
    assert len({q['question'] for q in out}) == len(out)
    print(theme, len(out), 'niveaux', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], 'places', seen); return out
for p, rows, th in ((sys.argv[1], P, 'planet'), (sys.argv[2], S, 'science')): json.dump(add_langs(make(th, rows)), open(p, 'w'), ensure_ascii=False, indent=0)
