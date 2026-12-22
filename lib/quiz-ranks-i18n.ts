import type { QuizLang } from './quiz-i18n';

// Questions de rang (migration 073, idée de Clem du 21 déc. 2026). La base garde une phrase anglaise technique, qui sert de clé
// (« World ranking by <nom>, from highest to lowest: which of these countries is third? ») ; le joueur lit ici une phrase directe,
// dans les onze langues, anglais compris (demande de Clem : « Quel pays est troisième au monde pour … ? »).
// Pour un taux ou une part, la phrase ajoute que l'on compte à partir du plus élevé ; pour une taille, un total ou des titres
// (liste PLAIN), « troisième au monde » suffit. Aucune de ces traductions n'a été relue par un locuteur natif.
const RE = /^World ranking by (.+), from highest to lowest: which of these countries is (first|second|third|fifth)\?$/;
const N: Record<string, number> = { first: 1, second: 2, third: 3, fifth: 5 };
const ORD: Partial<Record<QuizLang, Record<number, string>>> = {
  en: { 1: 'first', 2: 'second', 3: 'third', 5: 'fifth' },
  fr: { 1: 'premier', 2: 'deuxième', 3: 'troisième', 5: 'cinquième' },
  es: { 1: 'primero', 2: 'segundo', 3: 'tercero', 5: 'quinto' },
  pt: { 1: 'primeiro', 2: 'segundo', 3: 'terceiro', 5: 'quinto' },
  it: { 1: 'primo', 2: 'secondo', 3: 'terzo', 5: 'quinto' },
  ru: { 1: 'первом', 2: 'втором', 3: 'третьем', 5: 'пятом' },
};
// l : nom de la statistique ; n : rang ; hi : vrai quand il faut dire « à partir du plus élevé ».
const FRAME: Record<QuizLang, (l: string, n: number, hi: boolean) => string> = {
  en: (l, n, hi) => `Which country ranks ${ORD.en![n]} in the world for ${l}${hi ? ' (highest first)' : ''}?`,
  fr: (l, n, hi) => `Quel pays est ${ORD.fr![n]} au monde pour ${l}${hi ? ', en partant du plus élevé' : ''} ?`,
  es: (l, n, hi) => `¿Qué país es el ${ORD.es![n]} del mundo en ${l}${hi ? ', de mayor a menor' : ''}?`,
  pt: (l, n, hi) => `Qual país é o ${ORD.pt![n]} do mundo em ${l}${hi ? ', do maior para o menor' : ''}?`,
  it: (l, n, hi) => `Quale paese è ${ORD.it![n]} al mondo per ${l}${hi ? ', dal più alto al più basso' : ''}?`,
  ru: (l, n, hi) => `Какая страна на ${ORD.ru![n]} месте в мире по показателю «${l}»${hi ? ' (по убыванию)' : ''}?`,
  zh: (l, n, hi) => `按“${l}”${hi ? '从高到低' : ''}排名，哪个国家位居世界第${n}？`,
  ja: (l, n, hi) => `「${l}」${hi ? 'が高い順' : ''}で世界第${n}位の国はどこですか？`,
  tr: (l, n, hi) => `“${l}” ${hi ? 'için büyükten küçüğe sıralamada' : 'sıralamasında'} dünyada ${n}. olan ülke hangisidir?`,
  de: (l, n, hi) => `Welches Land liegt bei „${l}“ weltweit auf Platz ${n}${hi ? ' (absteigend)' : ''}?`,
  id: (l, n, hi) => `Negara mana peringkat ${n} dunia untuk ${l}${hi ? ' (dari yang tertinggi)' : ''}?`,
};
// Nom de la statistique : clé = le nom anglais écrit dans la question ; ordre fr, es, pt, it, ru, zh, ja, tr, de, id.
const ORDER = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id'] as const;
const LABELS: Record<string, string[]> = {
  "share of agriculture in GDP": ["la part de l’agriculture dans le PIB", "peso de la agricultura en el PIB", "peso da agricultura no PIB", "quota dell’agricoltura nel PIL", "Доля сельского хозяйства в ВВП", "农业占GDP比重", "GDPに占める農業の割合", "Tarımın GSYH içindeki payı", "Anteil der Landwirtschaft am BIP", "porsi pertanian dalam PDB"],
  "exports as a share of GDP": ["les exportations en part du PIB", "exportaciones como porcentaje del PIB", "exportações em percentagem do PIB", "esportazioni in percentuale del PIL", "Экспорт в процентах от ВВП", "出口占GDP比重", "GDPに対する輸出の割合", "İhracatın GSYH’ye oranı", "Exporte in Prozent des BIP", "ekspor sebagai persentase PDB"],
  "nominal GDP per capita": ["le PIB nominal par habitant", "PIB nominal per cápita", "PIB nominal per capita", "PIL nominale pro capite", "Номинальный ВВП на душу населения", "人均名义GDP", "1人当たり名目GDP", "Kişi başına nominal GSYH", "nominales BIP pro Kopf", "PDB nominal per kapita"],
  "nominal GDP": ["le PIB nominal", "PIB nominal", "PIB nominal", "PIL nominale", "Номинальный ВВП", "名义GDP", "名目GDP", "Nominal GSYH", "nominales BIP", "PDB nominal"],
  "inflation rate": ["le taux d’inflation", "tasa de inflación", "taxa de inflação", "tasso di inflazione", "Уровень инфляции", "通货膨胀率", "インフレ率", "Enflasyon oranı", "Inflationsrate", "tingkat inflasi"],
  "public debt as a share of GDP": ["la dette publique en part du PIB", "deuda pública como porcentaje del PIB", "dívida pública em percentagem do PIB", "debito pubblico in percentuale del PIL", "Государственный долг в процентах от ВВП", "公共债务占GDP比重", "GDPに対する公的債務の割合", "Kamu borcunun GSYH’ye oranı", "Staatsverschuldung in Prozent des BIP", "utang publik sebagai persentase PDB"],
  "tax revenue as a share of GDP": ["les recettes fiscales en part du PIB", "ingresos fiscales como porcentaje del PIB", "receita fiscal em percentagem do PIB", "entrate fiscali in percentuale del PIL", "Налоговые доходы в процентах от ВВП", "税收占GDP比重", "GDPに対する税収の割合", "Vergi gelirlerinin GSYH’ye oranı", "Steuereinnahmen in Prozent des BIP", "penerimaan pajak sebagai persentase PDB"],
  "unemployment rate": ["le taux de chômage", "tasa de desempleo", "taxa de desemprego", "tasso di disoccupazione", "Уровень безработицы", "失业率", "失業率", "İşsizlik oranı", "Arbeitslosenquote", "tingkat pengangguran"],
  "median age": ["l’âge médian", "edad mediana", "idade mediana", "età mediana", "Медианный возраст", "年龄中位数", "年齢の中央値", "Ortanca yaş", "Medianalter", "usia median"],
  "population density": ["la densité de population", "densidad de población", "densidade populacional", "densità di popolazione", "Плотность населения", "人口密度", "人口密度", "Nüfus yoğunluğu", "Bevölkerungsdichte", "kepadatan penduduk"],
  "population": ["la population", "población", "população", "popolazione", "Численность населения", "人口", "人口", "Nüfus", "Bevölkerung", "jumlah penduduk"],
  "share of women in parliament": ["la part des femmes au parlement", "porcentaje de mujeres en el parlamento", "percentagem de mulheres no parlamento", "quota di donne in parlamento", "Доля женщин в парламенте", "议会中女性比例", "議会における女性の割合", "Parlamentodaki kadın oranı", "Frauenanteil im Parlament", "porsi perempuan di parlemen"],
  "total CO2 emissions": ["les émissions totales de CO2", "emisiones totales de CO2", "emissões totais de CO2", "emissioni totali di CO2", "Общие выбросы CO2", "二氧化碳排放总量", "CO2総排出量", "Toplam CO2 emisyonu", "gesamte CO2-Emissionen", "total emisi CO2"],
  "share of land covered by forest": ["la part du territoire couverte de forêts", "porcentaje del territorio cubierto de bosques", "percentagem do território coberta por florestas", "quota di territorio coperta da foreste", "Доля территории, покрытой лесами", "森林覆盖率", "国土に占める森林の割合", "Ormanlarla kaplı alanın payı", "Waldanteil an der Landfläche", "porsi wilayah yang tertutup hutan"],
  "land area": ["la superficie terrestre", "superficie terrestre", "área terrestre", "superficie terrestre", "Площадь суши", "陆地面积", "陸地面積", "Kara yüzölçümü", "Landfläche", "luas daratan"],
  "share of renewable energy": ["la part des énergies renouvelables", "porcentaje de energías renovables", "percentagem de energias renováveis", "quota di energie rinnovabili", "Доля возобновляемой энергии", "可再生能源占比", "再生可能エネルギーの割合", "Yenilenebilir enerjinin payı", "Anteil erneuerbarer Energien", "porsi energi terbarukan"],
  "Nobel laureates by country of birth": ["le nombre de lauréats du prix Nobel par pays de naissance", "premios Nobel por país de nacimiento", "laureados com o Nobel por país de nascimento", "premi Nobel per paese di nascita", "Число нобелевских лауреатов по стране рождения", "按出生国统计的诺贝尔奖得主人数", "出生国別のノーベル賞受賞者数", "Doğum ülkesine göre Nobel ödüllü sayısı", "Nobelpreisträger nach Geburtsland", "jumlah peraih Nobel menurut negara kelahiran"],
  "research spending as a share of GDP": ["les dépenses de recherche en part du PIB", "gasto en investigación como porcentaje del PIB", "despesa em investigação em percentagem do PIB", "spesa per la ricerca in percentuale del PIL", "Расходы на исследования в процентах от ВВП", "研发支出占GDP比重", "GDPに対する研究開発費の割合", "Araştırma harcamalarının GSYH’ye oranı", "Forschungsausgaben in Prozent des BIP", "belanja riset sebagai persentase PDB"],
  "men's football World Cup titles": ["le nombre de Coupes du monde de football masculines remportées", "títulos de la Copa Mundial de fútbol masculino", "títulos da Copa do Mundo de futebol masculino", "titoli della Coppa del mondo di calcio maschile", "Число побед на чемпионатах мира по футболу среди мужчин", "男足世界杯冠军次数", "男子サッカーワールドカップの優勝回数", "Erkekler Dünya Kupası şampiyonluk sayısı", "Titel bei der Fußball-Weltmeisterschaft der Männer", "jumlah gelar Piala Dunia sepak bola putra"],
  "Formula 1 drivers' world titles": ["le nombre de titres mondiaux de pilotes de Formule 1", "títulos mundiales de pilotos de Fórmula 1", "títulos mundiais de pilotos de Fórmula 1", "titoli mondiali piloti di Formula 1", "Число чемпионских титулов пилотов «Формулы-1»", "一级方程式车手世界冠军次数", "F1ドライバーズタイトルの獲得回数", "Formula 1 pilotlar şampiyonluğu sayısı", "Fahrer-Weltmeistertitel der Formel 1", "jumlah gelar juara dunia pembalap Formula 1"],
  "Summer Olympic gold medals": ["le nombre de médailles d’or aux Jeux olympiques d’été", "medallas de oro en los Juegos Olímpicos de verano", "medalhas de ouro nos Jogos Olímpicos de Verão", "medaglie d’oro ai Giochi olimpici estivi", "Число золотых медалей летних Олимпийских игр", "夏季奥运会金牌数", "夏季オリンピックの金メダル数", "Yaz Olimpiyatları altın madalya sayısı", "Goldmedaillen bei Olympischen Sommerspielen", "jumlah medali emas Olimpiade Musim Panas"],
  "Summer Olympic medals": ["le nombre de médailles aux Jeux olympiques d’été", "medallas en los Juegos Olímpicos de verano", "medalhas nos Jogos Olímpicos de Verão", "medaglie ai Giochi olimpici estivi", "Число медалей летних Олимпийских игр", "夏季奥运会奖牌数", "夏季オリンピックのメダル数", "Yaz Olimpiyatları madalya sayısı", "Medaillen bei Olympischen Sommerspielen", "jumlah medali Olimpiade Musim Panas"],
  "Winter Olympic medals": ["le nombre de médailles aux Jeux olympiques d’hiver", "medallas en los Juegos Olímpicos de invierno", "medalhas nos Jogos Olímpicos de Inverno", "medaglie ai Giochi olimpici invernali", "Число медалей зимних Олимпийских игр", "冬季奥运会奖牌数", "冬季オリンピックのメダル数", "Kış Olimpiyatları madalya sayısı", "Medaillen bei Olympischen Winterspielen", "jumlah medali Olimpiade Musim Dingin"],
  "Rugby World Cup titles": ["le nombre de Coupes du monde de rugby remportées", "títulos de la Copa Mundial de Rugby", "títulos da Copa do Mundo de Rugby", "titoli della Coppa del mondo di rugby", "Число побед на чемпионатах мира по регби", "橄榄球世界杯冠军次数", "ラグビーワールドカップの優勝回数", "Rugby Dünya Kupası şampiyonluk sayısı", "Titel bei der Rugby-Weltmeisterschaft", "jumlah gelar Piala Dunia Rugbi"],
  "men's Grand Slam titles won by its players": ["le nombre de titres du Grand Chelem masculin remportés par ses joueurs", "títulos de Grand Slam masculinos ganados por sus jugadores", "títulos de Grand Slam masculinos conquistados pelos seus jogadores", "titoli del Grande Slam maschile vinti dai suoi giocatori", "Число титулов «Большого шлема» у мужчин, выигранных её игроками", "本国球员赢得的男子大满贯冠军数", "自国選手による男子グランドスラム優勝回数", "Oyuncularının kazandığı erkekler Grand Slam şampiyonluğu sayısı", "Grand-Slam-Titel der Herren, gewonnen von Spielern des Landes", "jumlah gelar Grand Slam putra yang diraih para pemainnya"],
  "Tour de France wins by its riders": ["le nombre de Tours de France remportés par ses coureurs", "victorias en el Tour de Francia de sus ciclistas", "vitórias na Volta a França dos seus ciclistas", "vittorie al Tour de France dei suoi corridori", "Число побед её гонщиков на «Тур де Франс»", "本国车手赢得的环法自行车赛冠军数", "自国選手によるツール・ド・フランス総合優勝回数", "Sporcularının Fransa Bisiklet Turu zafer sayısı", "Tour-de-France-Siege von Fahrern des Landes", "jumlah kemenangan Tour de France para pembalapnya"],
  "real GDP": ["la croissance du PIB réel", "crecimiento del PIB real", "crescimento do PIB real", "crescita del PIL reale", "Рост реального ВВП", "实际GDP增长率", "実質GDP成長率", "Reel GSYH büyümesi", "reales BIP-Wachstum", "pertumbuhan PDB riil"],
  "imports as a share of GDP": ["les importations en part du PIB", "importaciones como porcentaje del PIB", "importações em porcentagem do PIB", "importazioni in percentuale del PIL", "Импорт в процентах от ВВП", "进口占GDP比重", "GDPに対する輸入の割合", "İthalatın GSYH’ye oranı", "Importe in Prozent des BIP", "impor sebagai persentase PDB"],
  "share of industry in GDP": ["la part de l’industrie dans le PIB", "peso de la industria en el PIB", "peso da indústria no PIB", "quota dell’industria nel PIL", "Доля промышленности в ВВП", "工业占GDP比重", "GDPに占める工業の割合", "Sanayinin GSYH içindeki payı", "Anteil der Industrie am BIP", "porsi industri dalam PDB"],
  "remittances as a share of GDP": ["les transferts d’argent des migrants en part du PIB", "remesas como porcentaje del PIB", "remessas em porcentagem do PIB", "rimesse in percentuale del PIL", "Денежные переводы мигрантов в процентах от ВВП", "侨汇占GDP比重", "GDPに対する海外送金の割合", "İşçi dövizlerinin GSYH’ye oranı", "Rücküberweisungen in Prozent des BIP", "remitansi sebagai persentase PDB"],
  "share of services in GDP": ["la part des services dans le PIB", "peso de los servicios en el PIB", "peso dos serviços no PIB", "quota dei servizi nel PIL", "Доля услуг в ВВП", "服务业占GDP比重", "GDPに占めるサービス業の割合", "Hizmetlerin GSYH içindeki payı", "Anteil der Dienstleistungen am BIP", "porsi jasa dalam PDB"],
  "international tourist arrivals": ["les arrivées de touristes internationaux", "llegadas de turistas internacionales", "chegadas de turistas internacionais", "arrivi di turisti internazionali", "Число прибытий иностранных туристов", "国际游客入境人数", "国際観光客到着数", "Uluslararası turist girişleri", "internationale Touristenankünfte", "kedatangan wisatawan internasional"],
  "birth rate": ["le taux de natalité", "tasa de natalidad", "taxa de natalidade", "tasso di natalità", "Уровень рождаемости", "出生率", "出生率", "Doğum oranı", "Geburtenrate", "angka kelahiran"],
  "death rate": ["le taux de mortalité", "tasa de mortalidad", "taxa de mortalidade", "tasso di mortalità", "Уровень смертности", "死亡率", "死亡率", "Ölüm oranı", "Sterberate", "angka kematian"],
  "education spending as a share of GDP": ["les dépenses d’éducation en part du PIB", "gasto en educación como porcentaje del PIB", "gasto com educação em porcentagem do PIB", "spesa per l’istruzione in percentuale del PIL", "Расходы на образование в процентах от ВВП", "教育支出占GDP比重", "GDPに対する教育支出の割合", "Eğitim harcamalarının GSYH’ye oranı", "Bildungsausgaben in Prozent des BIP", "belanja pendidikan sebagai persentase PDB"],
  "income inequality (Gini index)": ["les inégalités de revenus (indice de Gini)", "desigualdad de ingresos (índice de Gini)", "desigualdade de renda (índice de Gini)", "disuguaglianza dei redditi (indice di Gini)", "Неравенство доходов (индекс Джини)", "收入不平等（基尼系数）", "所得格差（ジニ係数）", "Gelir eşitsizliği (Gini endeksi)", "Einkommensungleichheit (Gini-Index)", "ketimpangan pendapatan (indeks Gini)"],
  "health spending as a share of GDP": ["les dépenses de santé en part du PIB", "gasto en salud como porcentaje del PIB", "gasto com saúde em porcentagem do PIB", "spesa sanitaria in percentuale del PIL", "Расходы на здравоохранение в процентах от ВВП", "卫生支出占GDP比重", "GDPに対する保健医療支出の割合", "Sağlık harcamalarının GSYH’ye oranı", "Gesundheitsausgaben in Prozent des BIP", "belanja kesehatan sebagai persentase PDB"],
  "health spending per capita": ["les dépenses de santé par habitant", "gasto en salud per cápita", "gasto com saúde per capita", "spesa sanitaria pro capite", "Расходы на здравоохранение на душу населения", "人均卫生支出", "1人当たり保健医療支出", "Kişi başına sağlık harcaması", "Gesundheitsausgaben pro Kopf", "belanja kesehatan per kapita"],
  "infant mortality rate": ["le taux de mortalité infantile", "tasa de mortalidad infantil", "taxa de mortalidade infantil", "tasso di mortalità infantile", "Уровень младенческой смертности", "婴儿死亡率", "乳児死亡率", "Bebek ölüm oranı", "Säuglingssterblichkeit", "angka kematian bayi"],
  "net migration": ["le solde migratoire", "saldo migratorio", "saldo migratório", "saldo migratorio netto", "Чистая миграция", "净移民人数", "純移動数", "Net göç", "Wanderungssaldo", "migrasi bersih"],
  "physicians per inhabitant": ["le nombre de médecins par habitant", "médicos por habitante", "médicos por habitante", "medici per abitante", "Число врачей на душу населения", "人均医生数", "人口当たりの医師数", "Kişi başına düşen hekim sayısı", "Ärzte pro Einwohner", "jumlah dokter per penduduk"],
  "share of children under 15 in the population": ["la part des moins de 15 ans dans la population", "porcentaje de menores de 15 años en la población", "porcentagem de menores de 15 anos na população", "quota di minori di 15 anni nella popolazione", "Доля детей до 15 лет в населении", "15岁以下人口比例", "15歳未満人口の割合", "15 yaş altı nüfusun payı", "Anteil der unter 15-Jährigen an der Bevölkerung", "porsi penduduk di bawah 15 tahun"],
  "share of people aged 65 and over": ["la part des 65 ans et plus dans la population", "porcentaje de personas de 65 años o más", "porcentagem de pessoas com 65 anos ou mais", "quota di persone di 65 anni e più", "Доля людей в возрасте 65 лет и старше", "65岁及以上人口比例", "65歳以上人口の割合", "65 yaş ve üzeri nüfusun payı", "Anteil der ab 65-Jährigen an der Bevölkerung", "porsi penduduk berusia 65 tahun ke atas"],
  "share of people living in cities": ["la part de la population urbaine", "porcentaje de población urbana", "porcentagem de população urbana", "quota di popolazione urbana", "Доля городского населения", "城镇人口比例", "都市人口の割合", "Kentsel nüfusun payı", "Anteil der Stadtbevölkerung", "porsi penduduk perkotaan"],
  "youth unemployment rate": ["le taux de chômage des jeunes", "tasa de desempleo juvenil", "taxa de desemprego entre os jovens", "tasso di disoccupazione giovanile", "Уровень безработицы среди молодёжи", "青年失业率", "若年失業率", "Genç işsizlik oranı", "Jugendarbeitslosenquote", "tingkat pengangguran kaum muda"],
  "CO2 emissions per capita": ["les émissions de CO2 par habitant", "emisiones de CO2 per cápita", "emissões de CO2 per capita", "emissioni di CO2 pro capite", "Выбросы CO2 на душу населения", "人均二氧化碳排放量", "1人当たりCO2排出量", "Kişi başına CO2 emisyonu", "CO2-Emissionen pro Kopf", "emisi CO2 per kapita"],
  "exposure to fine-particle air pollution (PM2.5)": ["l’exposition aux particules fines (PM2,5)", "exposición a partículas finas (PM2,5)", "exposição a partículas finas (PM2,5)", "esposizione al particolato fine (PM2,5)", "Загрязнение воздуха мелкими частицами (PM2,5)", "细颗粒物（PM2.5）暴露水平", "微小粒子状物質（PM2.5）への曝露", "İnce partikül (PM2,5) maruziyeti", "Feinstaubbelastung (PM2,5)", "paparan polusi partikel halus (PM2,5)"],
  "Fields Medal laureates by country of birth": ["le nombre de lauréats de la médaille Fields par pays de naissance", "ganadores de la Medalla Fields por país de nacimiento", "vencedores da Medalha Fields por país de nascimento", "vincitori della Medaglia Fields per paese di nascita", "Число лауреатов Филдсовской премии по стране рождения", "按出生国统计的菲尔兹奖得主人数", "出生国別のフィールズ賞受賞者数", "Doğum ülkesine göre Fields Madalyası sahibi sayısı", "Fields-Medaillen-Träger nach Geburtsland", "jumlah peraih Medali Fields menurut negara kelahiran"],
  "mobile phone subscriptions per inhabitant": ["le nombre d’abonnements mobiles par habitant", "suscripciones de telefonía móvil por habitante", "assinaturas de celular por habitante", "abbonamenti di telefonia mobile per abitante", "Число абонентов мобильной связи на душу населения", "人均移动电话订阅数", "人口当たりの携帯電話契約数", "Kişi başına cep telefonu aboneliği", "Mobilfunkverträge pro Einwohner", "langganan telepon seluler per penduduk"],
  "active satellites": ["le nombre de satellites actifs", "satélites activos", "satélites ativos", "satelliti attivi", "Число действующих спутников", "在轨运行卫星数量", "稼働中の人工衛星数", "Aktif uydu sayısı", "aktive Satelliten", "jumlah satelit aktif"],
  "enrolment rate in higher education": ["le taux d’inscription dans l’enseignement supérieur", "tasa de matriculación en educación superior", "taxa de matrícula no ensino superior", "tasso di iscrizione all’istruzione superiore", "Охват высшим образованием", "高等教育入学率", "高等教育就学率", "Yükseköğretimde okullaşma oranı", "Einschreibungsquote im Hochschulbereich", "angka partisipasi pendidikan tinggi"],
  "Ballon d'Or awards won by its players": ["le nombre de Ballons d’Or de ses joueurs", "Balones de Oro de sus jugadores", "Bolas de Ouro dos seus jogadores", "Palloni d’Oro dei suoi giocatori", "Число «Золотых мячей» у её игроков", "本国球员获得的金球奖次数", "自国選手のバロンドール受賞回数", "Oyuncularının Ballon d’Or ödülü sayısı", "Ballon-d’Or-Auszeichnungen von Spielern des Landes", "jumlah Ballon d’Or para pemainnya"],
  "Davis Cup titles": ["le nombre de Coupes Davis remportées", "títulos de la Copa Davis", "títulos da Copa Davis", "titoli di Coppa Davis", "Число побед в Кубке Дэвиса", "戴维斯杯冠军次数", "デビスカップの優勝回数", "Davis Kupası şampiyonluk sayısı", "Davis-Cup-Titel", "jumlah gelar Piala Davis"],
  "UEFA Champions League titles won by its clubs": ["le nombre de Ligues des champions remportées par ses clubs", "títulos de la Liga de Campeones ganados por sus clubes", "títulos da Liga dos Campeões conquistados pelos seus clubes", "titoli di Champions League vinti dai suoi club", "Число побед её клубов в Лиге чемпионов УЕФА", "本国俱乐部赢得的欧冠冠军次数", "自国クラブのUEFAチャンピオンズリーグ優勝回数", "Kulüplerinin Şampiyonlar Ligi şampiyonluk sayısı", "Champions-League-Titel von Vereinen des Landes", "jumlah gelar Liga Champions klub-klubnya"],
  "Copa Am\u00e9rica titles": ["le nombre de Copa América remportées", "títulos de la Copa América", "títulos da Copa América", "titoli di Copa América", "Число побед в Кубке Америки", "美洲杯冠军次数", "コパ・アメリカの優勝回数", "Copa América şampiyonluk sayısı", "Copa-América-Titel", "jumlah gelar Copa América"],
  "UEFA European Championship titles": ["le nombre de championnats d’Europe de football remportés", "títulos de la Eurocopa", "títulos da Eurocopa", "titoli del campionato europeo di calcio", "Число побед на чемпионатах Европы по футболу", "欧洲杯冠军次数", "UEFA欧州選手権の優勝回数", "Avrupa Futbol Şampiyonası şampiyonluk sayısı", "Titel bei der Fußball-Europameisterschaft", "jumlah gelar Kejuaraan Eropa UEFA"],
  "men's golf major titles won by its players": ["le nombre de tournois majeurs de golf masculin remportés par ses joueurs", "majors de golf masculino ganados por sus jugadores", "majors de golfe masculino conquistados pelos seus jogadores", "major di golf maschile vinti dai suoi giocatori", "Число побед её гольфистов на мужских мэйджорах", "本国球员赢得的男子高尔夫大满贯赛冠军数", "自国選手の男子ゴルフメジャー優勝回数", "Oyuncularının erkekler golf major şampiyonluğu sayısı", "Major-Titel im Herrengolf von Spielern des Landes", "jumlah gelar major golf putra para pemainnya"],
  "men's handball world titles": ["le nombre de titres mondiaux de handball masculin", "títulos mundiales de balonmano masculino", "títulos mundiais de handebol masculino", "titoli mondiali di pallamano maschile", "Число побед на чемпионатах мира по гандболу среди мужчин", "男子手球世锦赛冠军次数", "男子ハンドボール世界選手権の優勝回数", "Erkekler hentbol dünya şampiyonluğu sayısı", "Weltmeistertitel im Männerhandball", "jumlah gelar juara dunia bola tangan putra"],
  "women's handball world titles": ["le nombre de titres mondiaux de handball féminin", "títulos mundiales de balonmano femenino", "títulos mundiais de handebol feminino", "titoli mondiali di pallamano femminile", "Число побед на чемпионатах мира по гандболу среди женщин", "女子手球世锦赛冠军次数", "女子ハンドボール世界選手権の優勝回数", "Kadınlar hentbol dünya şampiyonluğu sayısı", "Weltmeistertitel im Frauenhandball", "jumlah gelar juara dunia bola tangan putri"],
  "Summer Olympic Games hosted": ["le nombre de Jeux olympiques d’été organisés", "Juegos Olímpicos de verano organizados", "Jogos Olímpicos de Verão sediados", "Giochi olimpici estivi ospitati", "Число проведённых летних Олимпийских игр", "举办夏季奥运会的次数", "夏季オリンピックの開催回数", "Ev sahipliği yapılan Yaz Olimpiyatları sayısı", "ausgerichtete Olympische Sommerspiele", "jumlah Olimpiade Musim Panas yang diselenggarakan"],
  "Winter Olympic gold medals": ["le nombre de médailles d’or aux Jeux olympiques d’hiver", "medallas de oro en los Juegos Olímpicos de invierno", "medalhas de ouro nos Jogos Olímpicos de Inverno", "medaglie d’oro ai Giochi olimpici invernali", "Число золотых медалей зимних Олимпийских игр", "冬季奥运会金牌数", "冬季オリンピックの金メダル数", "Kış Olimpiyatları altın madalya sayısı", "Goldmedaillen bei Olympischen Winterspielen", "jumlah medali emas Olimpiade Musim Dingin"],
  "men's Alpine Ski World Cup overall titles won by its skiers": ["le nombre de gros globes de ski alpin masculin de ses skieurs", "títulos generales de la Copa del Mundo de esquí alpino masculino de sus esquiadores", "títulos gerais da Copa do Mundo de esqui alpino masculino dos seus esquiadores", "Coppe del Mondo generali di sci alpino maschile dei suoi sciatori", "Число побед её лыжников в общем зачёте Кубка мира по горным лыжам среди мужчин", "本国选手赢得的男子高山滑雪世界杯总冠军次数", "自国選手のアルペンスキーW杯男子総合優勝回数", "Erkekler Alp Kayağı Dünya Kupası genel şampiyonluk sayısı", "Gesamtweltcupsiege im alpinen Skisport der Herren von Athleten des Landes", "jumlah gelar umum Piala Dunia Ski Alpen putra para atletnya"],
  "women's Alpine Ski World Cup overall titles won by its skiers": ["le nombre de gros globes de ski alpin féminin de ses skieuses", "títulos generales de la Copa del Mundo de esquí alpino femenino de sus esquiadoras", "títulos gerais da Copa do Mundo de esqui alpino feminino das suas esquiadoras", "Coppe del Mondo generali di sci alpino femminile delle sue sciatrici", "Число побед её лыжниц в общем зачёте Кубка мира по горным лыжам среди женщин", "本国选手赢得的女子高山滑雪世界杯总冠军次数", "自国選手のアルペンスキーW杯女子総合優勝回数", "Kadınlar Alp Kayağı Dünya Kupası genel şampiyonluk sayısı", "Gesamtweltcupsiege im alpinen Skisport der Damen von Athletinnen des Landes", "jumlah gelar umum Piala Dunia Ski Alpen putri para atletnya"],
  "women's Grand Slam singles titles won by its players": ["le nombre de titres du Grand Chelem féminin remportés par ses joueuses", "títulos de Grand Slam femeninos ganados por sus jugadoras", "títulos de Grand Slam femininos conquistados pelas suas jogadoras", "titoli del Grande Slam femminile vinti dalle sue giocatrici", "Число титулов «Большого шлема» у женщин, выигранных её теннисистками", "本国球员赢得的女子大满贯单打冠军数", "自国選手による女子グランドスラム優勝回数", "Oyuncularının kazandığı kadınlar Grand Slam şampiyonluğu sayısı", "Grand-Slam-Titel der Damen, gewonnen von Spielerinnen des Landes", "jumlah gelar Grand Slam putri yang diraih para pemainnya"],
};
// Statistiques où le rang se comprend seul (voir plus haut).
const PLAIN = new Set<string>([
  "nominal GDP per capita",
  "nominal GDP",
  "population",
  "total CO2 emissions",
  "land area",
  "Nobel laureates by country of birth",
  "men's football World Cup titles",
  "Formula 1 drivers' world titles",
  "Summer Olympic gold medals",
  "Summer Olympic medals",
  "Winter Olympic medals",
  "Rugby World Cup titles",
  "men's Grand Slam titles won by its players",
  "Tour de France wins by its riders",
  "international tourist arrivals",
  "health spending per capita",
  "Fields Medal laureates by country of birth",
  "active satellites",
  "Ballon d'Or awards won by its players",
  "Davis Cup titles",
  "UEFA Champions League titles won by its clubs",
  "Copa Am\u00e9rica titles",
  "UEFA European Championship titles",
  "men's golf major titles won by its players",
  "men's handball world titles",
  "women's handball world titles",
  "Summer Olympic Games hosted",
  "Winter Olympic gold medals",
  "men's Alpine Ski World Cup overall titles won by its skiers",
  "women's Alpine Ski World Cup overall titles won by its skiers",
  "women's Grand Slam singles titles won by its players",
]);

// Sport : « Quel est le troisième pays qui a remporté le plus de … ? » (validé par Clem). Clé = le nom anglais de la statistique ;
// valeur = ce que le pays a remporté, ordre en, fr, es, pt, it, ru, de. Les autres langues reprennent LABELS.
const WON: Record<string, string[]> = {
  "men's football World Cup titles": ["men's football World Cups", "Coupes du monde de football masculines", "Copas Mundiales de fútbol masculino", "Copas do Mundo de futebol masculino", "Coppe del mondo di calcio maschile", "побед на чемпионатах мира по футболу среди мужчин", "Fußball-Weltmeisterschaften der Männer"],
  "Formula 1 drivers' world titles": ["Formula 1 drivers' world titles", "titres mondiaux de pilotes de Formule 1", "títulos mundiales de pilotos de Fórmula 1", "títulos mundiais de pilotos de Fórmula 1", "titoli mondiali piloti di Formula 1", "чемпионских титулов пилотов «Формулы-1»", "Fahrer-Weltmeistertitel in der Formel 1"],
  "Summer Olympic gold medals": ["Summer Olympic gold medals", "médailles d’or aux Jeux olympiques d’été", "medallas de oro en los Juegos Olímpicos de verano", "medalhas de ouro nos Jogos Olímpicos de Verão", "medaglie d’oro ai Giochi olimpici estivi", "золотых медалей летних Олимпийских игр", "Goldmedaillen bei Olympischen Sommerspielen"],
  "Summer Olympic medals": ["Summer Olympic medals", "médailles aux Jeux olympiques d’été", "medallas en los Juegos Olímpicos de verano", "medalhas nos Jogos Olímpicos de Verão", "medaglie ai Giochi olimpici estivi", "медалей летних Олимпийских игр", "Medaillen bei Olympischen Sommerspielen"],
  "Winter Olympic medals": ["Winter Olympic medals", "médailles aux Jeux olympiques d’hiver", "medallas en los Juegos Olímpicos de invierno", "medalhas nos Jogos Olímpicos de Inverno", "medaglie ai Giochi olimpici invernali", "медалей зимних Олимпийских игр", "Medaillen bei Olympischen Winterspielen"],
  "Winter Olympic gold medals": ["Winter Olympic gold medals", "médailles d’or aux Jeux olympiques d’hiver", "medallas de oro en los Juegos Olímpicos de invierno", "medalhas de ouro nos Jogos Olímpicos de Inverno", "medaglie d’oro ai Giochi olimpici invernali", "золотых медалей зимних Олимпийских игр", "Goldmedaillen bei Olympischen Winterspielen"],
  "Rugby World Cup titles": ["Rugby World Cups", "Coupes du monde de rugby", "Copas Mundiales de Rugby", "Copas do Mundo de Rugby", "Coppe del mondo di rugby", "побед на чемпионатах мира по регби", "Rugby-Weltmeisterschaften"],
  "men's Grand Slam titles won by its players": ["men's Grand Slam titles", "titres du Grand Chelem masculin", "títulos de Grand Slam masculinos", "títulos de Grand Slam masculinos", "titoli del Grande Slam maschile", "титулов «Большого шлема» у мужчин", "Grand-Slam-Titel der Herren"],
  "women's Grand Slam singles titles won by its players": ["women's Grand Slam singles titles", "titres du Grand Chelem féminin", "títulos de Grand Slam femeninos", "títulos de Grand Slam femininos", "titoli del Grande Slam femminile", "титулов «Большого шлема» у женщин", "Grand-Slam-Titel der Damen"],
  "Tour de France wins by its riders": ["Tours de France", "Tours de France", "Tours de Francia", "edições do Tour de France", "edizioni del Tour de France", "побед на «Тур де Франс»", "Ausgaben der Tour de France"],
  "Ballon d'Or awards won by its players": ["Ballon d'Or awards", "Ballons d’Or", "Balones de Oro", "Bolas de Ouro", "Palloni d’Oro", "«Золотых мячей»", "Ballons d’Or"],
  "Davis Cup titles": ["Davis Cups", "Coupes Davis", "Copas Davis", "Copas Davis", "Coppe Davis", "побед в Кубке Дэвиса", "Davis-Cup-Titel"],
  "UEFA Champions League titles won by its clubs": ["UEFA Champions League titles through its clubs", "Ligues des champions avec ses clubs", "Ligas de Campeones con sus clubes", "Ligas dos Campeões com seus clubes", "Champions League con i suoi club", "побед своих клубов в Лиге чемпионов УЕФА", "Champions-League-Titel mit seinen Vereinen"],
  "Copa Am\u00e9rica titles": ["Copa América titles", "Copa América", "Copas América", "Copas América", "edizioni della Copa América", "побед в Кубке Америки", "Copa-América-Titel"],
  "UEFA European Championship titles": ["UEFA European Championships", "championnats d’Europe de football", "Eurocopas", "Eurocopas", "campionati europei di calcio", "побед на чемпионатах Европы по футболу", "Fußball-Europameisterschaften"],
  "men's golf major titles won by its players": ["men's golf majors", "tournois majeurs de golf masculin", "majors de golf masculino", "majors de golfe masculino", "major di golf maschile", "побед на мужских мэйджорах по гольфу", "Major-Turniere im Herrengolf"],
  "men's handball world titles": ["men's handball world titles", "titres mondiaux de handball masculin", "títulos mundiales de balonmano masculino", "títulos mundiais de handebol masculino", "titoli mondiali di pallamano maschile", "побед на чемпионатах мира по гандболу среди мужчин", "Weltmeistertitel im Männerhandball"],
  "women's handball world titles": ["women's handball world titles", "titres mondiaux de handball féminin", "títulos mundiales de balonmano femenino", "títulos mundiais de handebol feminino", "titoli mondiali di pallamano femminile", "побед на чемпионатах мира по гандболу среди женщин", "Weltmeistertitel im Frauenhandball"],
  "Summer Olympic Games hosted": ["Summer Olympic Games", "Jeux olympiques d’été", "Juegos Olímpicos de verano", "Jogos Olímpicos de Verão", "Giochi olimpici estivi", "проведённых летних Олимпийских игр", "Olympischen Sommerspiele"],
  "men's Alpine Ski World Cup overall titles won by its skiers": ["men's Alpine Ski World Cup overall titles", "gros globes de ski alpin masculin", "títulos generales de la Copa del Mundo de esquí alpino masculino", "títulos gerais da Copa do Mundo de esqui alpino masculino", "Coppe del Mondo generali di sci alpino maschile", "побед в общем зачёте Кубка мира по горным лыжам среди мужчин", "Gesamtweltcups im alpinen Skisport der Herren"],
  "women's Alpine Ski World Cup overall titles won by its skiers": ["women's Alpine Ski World Cup overall titles", "gros globes de ski alpin féminin", "títulos generales de la Copa del Mundo de esquí alpino femenino", "títulos gerais da Copa do Mundo de esqui alpino feminino", "Coppe del Mondo generali di sci alpino femminile", "побед в общем зачёте Кубка мира по горным лыжам среди женщин", "Gesamtweltcups im alpinen Skisport der Damen"],
};
// La base garde « real GDP » comme clé, mais la valeur est une croissance en % : le joueur lit « real GDP growth » (audit du 22 déc. 2026).
const EN_SHOWN: Record<string, string> = { 'real GDP': 'real GDP growth' };
const HOSTED = "Summer Olympic Games hosted";
const WON_ORDER = ['en', 'fr', 'es', 'pt', 'it', 'ru', 'de'];
const ES3: Record<number, string> = { 2: 'segundo', 3: 'tercer', 5: 'quinto' };
const DE3: Record<number, string> = { 2: 'zweit', 3: 'dritt', 5: 'fünft' };
// o : ce qui est remporté ; l : nom de la statistique ; n : rang ; h : vrai pour « organisé » au lieu de « remporté ».
const WON_FRAME: Record<QuizLang, (o: string, l: string, n: number, h: boolean) => string> = {
  en: (o, _l, n, h) => `Which country has ${h ? 'hosted' : 'won'} the ${n === 1 ? '' : ORD.en![n] + '-'}most ${o}?`,
  fr: (o, _l, n, h) => (n === 1 ? `Quel pays a ${h ? 'organisé' : 'remporté'} le plus de ${o} ?` : `Quel est le ${ORD.fr![n]} pays qui a ${h ? 'organisé' : 'remporté'} le plus de ${o} ?`),
  es: (o, _l, n, h) => (n === 1 ? `¿Qué país ha ${h ? 'organizado' : 'ganado'} más ${o}?` : `¿Cuál es el ${ES3[n]} país que ha ${h ? 'organizado' : 'ganado'} más ${o}?`),
  pt: (o, _l, n, h) => (n === 1 ? `Qual país ${h ? 'sediou' : 'ganhou'} mais ${o}?` : `Qual é o ${ORD.pt![n]} país que mais ${h ? 'sediou' : 'ganhou'} ${o}?`),
  it: (o, _l, n, h) => (n === 1 ? `Quale paese ha ${h ? 'ospitato' : 'vinto'} più ${o}?` : `Qual è il ${ORD.it![n]} paese che ha ${h ? 'ospitato' : 'vinto'} più ${o}?`),
  ru: (o, _l, n) => `Какая страна на ${ORD.ru![n]} месте в мире по числу ${o}?`,
  de: (o, _l, n, h) => `Welches Land hat die ${n === 1 ? '' : DE3[n]}meisten ${o} ${h ? 'ausgerichtet' : 'gewonnen'}?`,
  zh: (_o, l, n) => (n === 1 ? `${l}最多的国家是哪个？` : `${l}排名世界第${n}的国家是哪个？`),
  ja: (_o, l, n) => (n === 1 ? `${l}が世界で最も多い国はどこですか？` : `${l}が世界で${n}番目に多い国はどこですか？`),
  tr: (_o, l, n) => (n === 1 ? `${l} en fazla olan ülke hangisidir?` : `${l} bakımından dünyada ${n}. sırada olan ülke hangisidir?`),
  id: (_o, l, n) => `Negara mana peringkat ${n} dunia untuk ${l}?`,
};

// Phrase d'une question de rang dans la langue du joueur ; null si la phrase n'en est pas une ou si la statistique n'a pas de nom.
export function rankPrompt(lang: QuizLang, prompt: string): string | null {
  const m = prompt.match(RE);
  if (!m || !LABELS[m[1]]) return null;
  const label = lang === 'en' ? (EN_SHOWN[m[1]] ?? m[1]) : LABELS[m[1]][ORDER.indexOf(lang as (typeof ORDER)[number])];
  const won = WON[m[1]];
  if (won && label) return WON_FRAME[lang](won[WON_ORDER.indexOf(lang)] ?? '', label, N[m[2]], m[1] === HOSTED);
  return label ? FRAME[lang](label, N[m[2]], !PLAIN.has(m[1])) : null;
}
