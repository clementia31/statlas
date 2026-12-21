import json
LANGS=['en','fr','es','pt','it','ru','zh','ja','tr','de','id']
L={
'agriculture-share-gdp':["share of agriculture in GDP","la part de l’agriculture dans le PIB","peso de la agricultura en el PIB","peso da agricultura no PIB","quota dell’agricoltura nel PIL","Доля сельского хозяйства в ВВП","农业占GDP比重","GDPに占める農業の割合","Tarımın GSYH içindeki payı","Anteil der Landwirtschaft am BIP","porsi pertanian dalam PDB"],
'exports-gdp':["exports as a share of GDP","les exportations en part du PIB","exportaciones como porcentaje del PIB","exportações em percentagem do PIB","esportazioni in percentuale del PIL","Экспорт в процентах от ВВП","出口占GDP比重","GDPに対する輸出の割合","İhracatın GSYH’ye oranı","Exporte in Prozent des BIP","ekspor sebagai persentase PDB"],
'gdp-nominal-per-capita-usd':["nominal GDP per capita","le PIB nominal par habitant","PIB nominal per cápita","PIB nominal per capita","PIL nominale pro capite","Номинальный ВВП на душу населения","人均名义GDP","1人当たり名目GDP","Kişi başına nominal GSYH","nominales BIP pro Kopf","PDB nominal per kapita"],
'gdp-nominal-usd':["nominal GDP","le PIB nominal","PIB nominal","PIB nominal","PIL nominale","Номинальный ВВП","名义GDP","名目GDP","Nominal GSYH","nominales BIP","PDB nominal"],
'inflation-rate-cpi':["inflation rate","le taux d’inflation","tasa de inflación","taxa de inflação","tasso di inflazione","Уровень инфляции","通货膨胀率","インフレ率","Enflasyon oranı","Inflationsrate","tingkat inflasi"],
'public-debt-gdp-percent':["public debt as a share of GDP","la dette publique en part du PIB","deuda pública como porcentaje del PIB","dívida pública em percentagem do PIB","debito pubblico in percentuale del PIL","Государственный долг в процентах от ВВП","公共债务占GDP比重","GDPに対する公的債務の割合","Kamu borcunun GSYH’ye oranı","Staatsverschuldung in Prozent des BIP","utang publik sebagai persentase PDB"],
'tax-revenue-gdp':["tax revenue as a share of GDP","les recettes fiscales en part du PIB","ingresos fiscales como porcentaje del PIB","receita fiscal em percentagem do PIB","entrate fiscali in percentuale del PIL","Налоговые доходы в процентах от ВВП","税收占GDP比重","GDPに対する税収の割合","Vergi gelirlerinin GSYH’ye oranı","Steuereinnahmen in Prozent des BIP","penerimaan pajak sebagai persentase PDB"],
'unemployment-rate':["unemployment rate","le taux de chômage","tasa de desempleo","taxa de desemprego","tasso di disoccupazione","Уровень безработицы","失业率","失業率","İşsizlik oranı","Arbeitslosenquote","tingkat pengangguran"],
'median-age':["median age","l’âge médian","edad mediana","idade mediana","età mediana","Медианный возраст","年龄中位数","年齢の中央値","Ortanca yaş","Medianalter","usia median"],
'population-density':["population density","la densité de population","densidad de población","densidade populacional","densità di popolazione","Плотность населения","人口密度","人口密度","Nüfus yoğunluğu","Bevölkerungsdichte","kepadatan penduduk"],
'population-total':["population","la population","población","população","popolazione","Численность населения","人口","人口","Nüfus","Bevölkerung","jumlah penduduk"],
'women-in-parliament':["share of women in parliament","la part des femmes au parlement","porcentaje de mujeres en el parlamento","percentagem de mulheres no parlamento","quota di donne in parlamento","Доля женщин в парламенте","议会中女性比例","議会における女性の割合","Parlamentodaki kadın oranı","Frauenanteil im Parlament","porsi perempuan di parlemen"],
'co2-emissions-total':["total CO2 emissions","les émissions totales de CO2","emisiones totales de CO2","emissões totais de CO2","emissioni totali di CO2","Общие выбросы CO2","二氧化碳排放总量","CO2総排出量","Toplam CO2 emisyonu","gesamte CO2-Emissionen","total emisi CO2"],
'forest-area-share':["share of land covered by forest","la part du territoire couverte de forêts","porcentaje del territorio cubierto de bosques","percentagem do território coberta por florestas","quota di territorio coperta da foreste","Доля территории, покрытой лесами","森林覆盖率","国土に占める森林の割合","Ormanlarla kaplı alanın payı","Waldanteil an der Landfläche","porsi wilayah yang tertutup hutan"],
'land-area':["land area","la superficie terrestre","superficie terrestre","área terrestre","superficie terrestre","Площадь суши","陆地面积","陸地面積","Kara yüzölçümü","Landfläche","luas daratan"],
'renewable-energy-share':["share of renewable energy","la part des énergies renouvelables","porcentaje de energías renovables","percentagem de energias renováveis","quota di energie rinnovabili","Доля возобновляемой энергии","可再生能源占比","再生可能エネルギーの割合","Yenilenebilir enerjinin payı","Anteil erneuerbarer Energien","porsi energi terbarukan"],
'nobel-laureates':["Nobel laureates by country of birth","le nombre de lauréats du prix Nobel par pays de naissance","premios Nobel por país de nacimiento","laureados com o Nobel por país de nascimento","premi Nobel per paese di nascita","Число нобелевских лауреатов по стране рождения","按出生国统计的诺贝尔奖得主人数","出生国別のノーベル賞受賞者数","Doğum ülkesine göre Nobel ödüllü sayısı","Nobelpreisträger nach Geburtsland","jumlah peraih Nobel menurut negara kelahiran"],
'rd-expenditure-gdp':["research spending as a share of GDP","les dépenses de recherche en part du PIB","gasto en investigación como porcentaje del PIB","despesa em investigação em percentagem do PIB","spesa per la ricerca in percentuale del PIL","Расходы на исследования в процентах от ВВП","研发支出占GDP比重","GDPに対する研究開発費の割合","Araştırma harcamalarının GSYH’ye oranı","Forschungsausgaben in Prozent des BIP","belanja riset sebagai persentase PDB"],
'football-world-cup-titles':["men's football World Cup titles","le nombre de Coupes du monde de football masculines remportées","títulos de la Copa Mundial de fútbol masculino","títulos da Copa do Mundo de futebol masculino","titoli della Coppa del mondo di calcio maschile","Число побед на чемпионатах мира по футболу среди мужчин","男足世界杯冠军次数","男子サッカーワールドカップの優勝回数","Erkekler Dünya Kupası şampiyonluk sayısı","Titel bei der Fußball-Weltmeisterschaft der Männer","jumlah gelar Piala Dunia sepak bola putra"],
'formula1-drivers-titles':["Formula 1 drivers' world titles","le nombre de titres mondiaux de pilotes de Formule 1","títulos mundiales de pilotos de Fórmula 1","títulos mundiais de pilotos de Fórmula 1","titoli mondiali piloti di Formula 1","Число чемпионских титулов пилотов «Формулы-1»","一级方程式车手世界冠军次数","F1ドライバーズタイトルの獲得回数","Formula 1 pilotlar şampiyonluğu sayısı","Fahrer-Weltmeistertitel der Formel 1","jumlah gelar juara dunia pembalap Formula 1"],
'olympics-summer-gold':["Summer Olympic gold medals","le nombre de médailles d’or aux Jeux olympiques d’été","medallas de oro en los Juegos Olímpicos de verano","medalhas de ouro nos Jogos Olímpicos de Verão","medaglie d’oro ai Giochi olimpici estivi","Число золотых медалей летних Олимпийских игр","夏季奥运会金牌数","夏季オリンピックの金メダル数","Yaz Olimpiyatları altın madalya sayısı","Goldmedaillen bei Olympischen Sommerspielen","jumlah medali emas Olimpiade Musim Panas"],
'olympics-summer-medals':["Summer Olympic medals","le nombre de médailles aux Jeux olympiques d’été","medallas en los Juegos Olímpicos de verano","medalhas nos Jogos Olímpicos de Verão","medaglie ai Giochi olimpici estivi","Число медалей летних Олимпийских игр","夏季奥运会奖牌数","夏季オリンピックのメダル数","Yaz Olimpiyatları madalya sayısı","Medaillen bei Olympischen Sommerspielen","jumlah medali Olimpiade Musim Panas"],
'olympics-winter-medals':["Winter Olympic medals","le nombre de médailles aux Jeux olympiques d’hiver","medallas en los Juegos Olímpicos de invierno","medalhas nos Jogos Olímpicos de Inverno","medaglie ai Giochi olimpici invernali","Число медалей зимних Олимпийских игр","冬季奥运会奖牌数","冬季オリンピックのメダル数","Kış Olimpiyatları madalya sayısı","Medaillen bei Olympischen Winterspielen","jumlah medali Olimpiade Musim Dingin"],
'rugby-world-cup-titles':["Rugby World Cup titles","le nombre de Coupes du monde de rugby remportées","títulos de la Copa Mundial de Rugby","títulos da Copa do Mundo de Rugby","titoli della Coppa del mondo di rugby","Число побед на чемпионатах мира по регби","橄榄球世界杯冠军次数","ラグビーワールドカップの優勝回数","Rugby Dünya Kupası şampiyonluk sayısı","Titel bei der Rugby-Weltmeisterschaft","jumlah gelar Piala Dunia Rugbi"],
'tennis-grand-slam-men':["men's Grand Slam titles won by its players","le nombre de titres du Grand Chelem masculin remportés par ses joueurs","títulos de Grand Slam masculinos ganados por sus jugadores","títulos de Grand Slam masculinos conquistados pelos seus jogadores","titoli del Grande Slam maschile vinti dai suoi giocatori","Число титулов «Большого шлема» у мужчин, выигранных её игроками","本国球员赢得的男子大满贯冠军数","自国選手による男子グランドスラム優勝回数","Oyuncularının kazandığı erkekler Grand Slam şampiyonluğu sayısı","Grand-Slam-Titel der Herren, gewonnen von Spielern des Landes","jumlah gelar Grand Slam putra yang diraih para pemainnya"],
'tour-de-france-wins':["Tour de France wins by its riders","le nombre de Tours de France remportés par ses coureurs","victorias en el Tour de Francia de sus ciclistas","vitórias na Volta a França dos seus ciclistas","vittorie al Tour de France dei suoi corridori","Число побед её гонщиков на «Тур де Франс»","本国车手赢得的环法自行车赛冠军数","自国選手によるツール・ド・フランス総合優勝回数","Sporcularının Fransa Bisiklet Turu zafer sayısı","Tour-de-France-Siege von Fahrern des Landes","jumlah kemenangan Tour de France para pembalapnya"],
}
assert all(len(v)==11 and all(v) for v in L.values()) and len({v[0] for v in L.values()})==len(L)
ts="""import type { QuizLang } from './quiz-i18n';

// Questions de rang (migration 073, idée de Clem du 21 déc. 2026) : « lequel de ces pays est deuxième, troisième, cinquième au monde »
// pour une statistique. La base garde la phrase anglaise ; ici, son modèle dans les onze langues et le nom de chaque statistique.
// Le classement va toujours du plus élevé au plus bas, et la phrase le dit. « Lequel de ces pays » reste exact en cas d'égalité :
// un seul des pays à égalité est proposé. Aucune de ces traductions n'a été relue par un locuteur natif.
const RE = /^World ranking by (.+), from highest to lowest: which of these countries is (first|second|third|fifth)\\?$/;
const N: Record<string, number> = { first: 1, second: 2, third: 3, fifth: 5 };
const ORD: Partial<Record<QuizLang, Record<number, string>>> = {
  fr: { 1: 'premier', 2: 'deuxième', 3: 'troisième', 5: 'cinquième' },
  es: { 1: 'primero', 2: 'segundo', 3: 'tercero', 5: 'quinto' },
  pt: { 1: 'primeiro', 2: 'segundo', 3: 'terceiro', 5: 'quinto' },
  it: { 1: 'primo', 2: 'secondo', 3: 'terzo', 5: 'quinto' },
  ru: { 1: 'первом', 2: 'втором', 3: 'третьем', 5: 'пятом' },
};
const FRAME: Record<Exclude<QuizLang, 'en'>, (label: string, n: number) => string> = {
  fr: (l, n) => `Classement mondial selon ${l}, du plus élevé au plus bas : lequel de ces pays est ${ORD.fr![n]} ?`,
  es: (l, n) => `Clasificación mundial por ${l}, de mayor a menor: ¿cuál de estos países es el ${ORD.es![n]}?`,
  pt: (l, n) => `Ranking mundial por ${l}, do maior para o menor: qual destes países é o ${ORD.pt![n]}?`,
  it: (l, n) => `Classifica mondiale per ${l}, dal più alto al più basso: quale di questi paesi è ${ORD.it![n]}?`,
  ru: (l, n) => `Мировой рейтинг по показателю «${l}», от большего к меньшему: какая из этих стран на ${ORD.ru![n]} месте?`,
  zh: (l, n) => `按“${l}”从高到低的世界排名中，下列哪个国家排在第${n}位？`,
  ja: (l, n) => `「${l}」の高い順の世界ランキングで、次のうち第${n}位の国はどれですか？`,
  tr: (l, n) => `“${l}” için büyükten küçüğe dünya sıralamasında bu ülkelerden hangisi ${n}. sıradadır?`,
  de: (l, n) => `Weltrangliste nach „${l}“, vom höchsten zum niedrigsten Wert: Welches dieser Länder liegt auf Platz ${n}?`,
  id: (l, n) => `Peringkat dunia menurut ${l}, dari yang tertinggi: manakah dari negara-negara ini yang berada di peringkat ${n}?`,
};
// Nom de la statistique : clé = le nom anglais écrit dans la question ; ordre fr, es, pt, it, ru, zh, ja, tr, de, id.
const ORDER = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id'] as const;
const LABELS: Record<string, string[]> = {
"""+"".join("  "+json.dumps(v[0])+": ["+", ".join(json.dumps(x,ensure_ascii=False) for x in v[1:])+"],\n" for v in L.values())+"""};

// Traduction d'une question de rang ; null si la phrase n'en est pas une ou si la statistique n'a pas encore de nom traduit.
export function rankPrompt(lang: QuizLang, prompt: string): string | null {
  if (lang === 'en') return null;
  const m = prompt.match(RE);
  if (!m) return null;
  const label = LABELS[m[1]]?.[ORDER.indexOf(lang as (typeof ORDER)[number])];
  return label ? FRAME[lang](label, N[m[2]]) : null;
}
"""
open('lib/quiz-ranks-i18n.ts','w').write(ts)
vals=",\n".join("  ('%s', '%s')" % (k, v[0].replace("'","''")) for k,v in L.items())
open('/tmp/rank_values.sql','w').write(vals)
