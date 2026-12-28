"""Sixième lot de questions rédigées du quiz (21 déc. 2026) : 33 fleuves, en onze langues (treize avec le grec et le polonais, ajoutés par more_langs.py).
Source : tracés des fleuves de Natural Earth (domaine public), croisés avec les frontières. « Dans quel pays » : seulement les fleuves
dont tout le cours est dans un seul pays ; les autres (Nil, Danube, Mékong…) donnent une question « sur quel continent ».
Écartés : les fleuves dont Natural Earth ne trace qu'une partie (Euphrate, Tigre, Rhin, Ienisseï) et les noms portés par plusieurs fleuves.
Noms de pays : ceux du navigateur (CLDR), fichier lot_006_countries.json. Sortie : data/seeds/quiz/lot-006.json."""
import json, random, sys
from more_langs import add as add_langs   # grec et polonais, voir more_langs.py

L = ['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id']
LANGS = ['en'] + L
random.seed(20261221 + 9)  # graine choisie pour que la bonne réponse occupe les quatre places à parts voisines
C = json.load(open(sys.argv[2]))
C['TR']['en'] = 'Turkey'; C['KR']['ru'] = 'Южная Корея'; C['US']['ru'] = 'США'; C['MM']['en'] = 'Myanmar'
out = []
T = dict(en='Through which country does {} flow?', fr='Dans quel pays coule {} ?', es='¿Por qué país pasa {}?', pt='Por que país passa {}?', it='In quale paese scorre {}?', ru='По территории какой страны протекает {}?',
         zh='{}流经哪个国家？', ja='{}はどの国を流れていますか？', tr='{} hangi ülkeden geçer?', de='Durch welches Land fließt {}?', id='Di negara mana {} mengalir?')
TC = dict(en='On which continent does {} flow?', fr='Sur quel continent coule {} ?', es='¿Por qué continente pasa {}?', pt='Por que continente passa {}?', it='In quale continente scorre {}?', ru='На каком континенте протекает {}?',
          zh='{}位于哪个大洲？', ja='{}はどの大陸を流れていますか？', tr='{} hangi kıtadadır?', de='Auf welchem Kontinent fließt {}?', id='Di benua mana {} mengalir?')
# (niveau, pays, autres pays, nom en, fr, es, pt, it, ru, zh, ja, tr, de, id)
COUNTRY_Q = [
 (1, 'FR', ['ES', 'IT', 'DE'], 'the Loire', 'la Loire', 'el río Loira', 'o rio Loire', 'la Loira', 'река Луара', '卢瓦尔河', 'ロワール川', 'Loire Nehri', 'die Loire', 'Sungai Loire'),
 (1, 'GB', ['IE', 'NL', 'DK'], 'the River Thames', 'la Tamise', 'el río Támesis', 'o rio Tâmisa', 'il Tamigi', 'река Темза', '泰晤士河', 'テムズ川', 'Thames Nehri', 'die Themse', 'Sungai Thames'),
 (2, 'RU', ['KZ', 'PL', 'FI'], 'the Volga', 'la Volga', 'el río Volga', 'o rio Volga', 'il Volga', 'река Волга', '伏尔加河', 'ヴォルガ川', 'Volga Nehri', 'die Wolga', 'Sungai Volga'),
 (1, 'CN', ['JP', 'VN', 'IN'], 'the Yangtze', 'le Yangtsé', 'el río Yangtsé', 'o rio Yangtzé', 'lo Yangtze', 'река Янцзы', '长江', '長江', 'Yangtze Nehri', 'der Jangtsekiang', 'Sungai Yangtze'),
 (1, 'US', ['CA', 'MX', 'AU'], 'the Mississippi River', 'le Mississippi', 'el río Misisipi', 'o rio Mississippi', 'il Mississippi', 'река Миссисипи', '密西西比河', 'ミシシッピ川', 'Mississippi Nehri', 'der Mississippi', 'Sungai Mississippi'),
 (3, 'AU', ['NZ', 'CA', 'GB'], 'the Murray River', 'le Murray', 'el río Murray', 'o rio Murray', 'il Murray', 'река Муррей', '墨累河', 'マレー川', 'Murray Nehri', 'der Murray River', 'Sungai Murray'),
 (2, 'PL', ['RO', 'HU', 'DE'], 'the Vistula', 'la Vistule', 'el río Vístula', 'o rio Vístula', 'la Vistola', 'река Висла', '维斯瓦河', 'ヴィスワ川', 'Vistül Nehri', 'die Weichsel', 'Sungai Vistula'),
 (2, 'IT', ['FR', 'ES', 'GR'], 'the River Po', 'le Pô', 'el río Po', 'o rio Pó', 'il Po', 'река По', '波河', 'ポー川', 'Po Nehri', 'der Po', 'Sungai Po'),
 (2, 'ES', ['PT', 'IT', 'FR'], 'the Ebro', 'l’Èbre', 'el río Ebro', 'o rio Ebro', 'l’Ebro', 'река Эбро', '埃布罗河', 'エブロ川', 'Ebro Nehri', 'der Ebro', 'Sungai Ebro'),
 (1, 'FR', ['IT', 'DE', 'ES'], 'the Seine', 'la Seine', 'el río Sena', 'o rio Sena', 'la Senna', 'река Сена', '塞纳河', 'セーヌ川', 'Sen Nehri', 'die Seine', 'Sungai Seine'),
 (3, 'IE', ['GB', 'IS', 'CA'], 'the River Shannon', 'le Shannon', 'el río Shannon', 'o rio Shannon', 'lo Shannon', 'река Шаннон', '香农河', 'シャノン川', 'Shannon Nehri', 'der Shannon', 'Sungai Shannon'),
 (2, 'CN', ['KR', 'MN', 'JP'], 'the Yellow River', 'le fleuve Jaune', 'el río Amarillo', 'o rio Amarelo', 'il Fiume Giallo', 'река Хуанхэ', '黄河', '黄河', 'Sarı Irmak', 'der Gelbe Fluss', 'Sungai Kuning'),
 (3, 'RU', ['CA', 'FI', 'MN'], 'the Lena River', 'la Léna', 'el río Lena', 'o rio Lena', 'la Lena', 'река Лена', '勒拿河', 'レナ川', 'Lena Nehri', 'die Lena', 'Sungai Lena'),
 (3, 'MM', ['TH', 'IN', 'VN'], 'the Irrawaddy', 'l’Irrawaddy', 'el río Irawadi', 'o rio Irauádi', 'l’Irrawaddy', 'река Иравади', '伊洛瓦底江', 'エーヤワディー川', 'İrrawaddy Nehri', 'der Irrawaddy', 'Sungai Irrawaddy'),
 (3, 'TH', ['VN', 'MM', 'MY'], 'the Chao Phraya River', 'le Chao Phraya', 'el río Chao Phraya', 'o rio Chao Phraya', 'il Chao Phraya', 'река Чаупхрая', '湄南河', 'チャオプラヤー川', 'Chao Phraya Nehri', 'der Chao Phraya', 'Sungai Chao Phraya'),
 (3, 'CO', ['ES', 'MX', 'PE'], 'the Magdalena River', 'le río Magdalena', 'el río Magdalena', 'o rio Magdalena', 'il fiume Magdalena', 'река Магдалена', '马格达莱纳河', 'マグダレナ川', 'Magdalena Nehri', 'der Río Magdalena', 'Sungai Magdalena'),
 (2, 'ES', ['PT', 'MA', 'MX'], 'the Guadalquivir', 'le Guadalquivir', 'el río Guadalquivir', 'o rio Guadalquivir', 'il Guadalquivir', 'река Гвадалквивир', '瓜达尔基维尔河', 'グアダルキビル川', 'Guadalquivir Nehri', 'der Guadalquivir', 'Sungai Guadalquivir'),
 (2, 'US', ['CA', 'MX', 'GB'], 'the Missouri River', 'le Missouri', 'el río Misuri', 'o rio Missouri', 'il Missouri', 'река Миссури', '密苏里河', 'ミズーリ川', 'Missouri Nehri', 'der Missouri', 'Sungai Missouri'),
 (3, 'NZ', ['AU', 'JP', 'CL'], 'the Waikato River', 'le Waikato', 'el río Waikato', 'o rio Waikato', 'il Waikato', 'река Уаикато', '怀卡托河', 'ワイカト川', 'Waikato Nehri', 'der Waikato River', 'Sungai Waikato'),
 (3, 'ZA', ['NL', 'KE', 'AU'], 'the Vaal River', 'le Vaal', 'el río Vaal', 'o rio Vaal', 'il Vaal', 'река Вааль', '瓦尔河', 'バール川', 'Vaal Nehri', 'der Vaal', 'Sungai Vaal'),
 (2, 'IT', ['GR', 'FR', 'TR'], 'the Tiber', 'le Tibre', 'el río Tíber', 'o rio Tibre', 'il Tevere', 'река Тибр', '台伯河', 'テヴェレ川', 'Tiber Nehri', 'der Tiber', 'Sungai Tiber'),
 (3, 'BR', ['PE', 'CO', 'MX'], 'the Tocantins River', 'le Tocantins', 'el río Tocantins', 'o rio Tocantins', 'il Tocantins', 'река Токантинс', '托坎廷斯河', 'トカンチンス川', 'Tocantins Nehri', 'der Rio Tocantins', 'Sungai Tocantins'),
]
for lvl, c, others, *names in COUNTRY_Q:
    assert len(names) == 11
    opts = [c] + others; random.shuffle(opts)
    out.append(dict(theme='geography', question=T['en'].format(names[0]), options=[C[o]['en'] for o in opts], answer=opts.index(c), level=lvl, source='Natural Earth',
                    i18n={l: {'question': T[l].format(n), 'options': [C[o][l] for o in opts]} for l, n in zip(L, names[1:])}))

CONT = {'AF': ('Africa', 'Afrique', 'África', 'África', 'Africa', 'Африка', '非洲', 'アフリカ', 'Afrika', 'Afrika', 'Afrika'),
        'AS': ('Asia', 'Asie', 'Asia', 'Ásia', 'Asia', 'Азия', '亚洲', 'アジア', 'Asya', 'Asien', 'Asia'),
        'EU': ('Europe', 'Europe', 'Europa', 'Europa', 'Europa', 'Европа', '欧洲', 'ヨーロッパ', 'Avrupa', 'Europa', 'Eropa'),
        'NA': ('North America', 'Amérique du Nord', 'América del Norte', 'América do Norte', 'America del Nord', 'Северная Америка', '北美洲', '北アメリカ', 'Kuzey Amerika', 'Nordamerika', 'Amerika Utara'),
        'SA': ('South America', 'Amérique du Sud', 'América del Sur', 'América do Sul', 'America del Sud', 'Южная Америка', '南美洲', '南アメリカ', 'Güney Amerika', 'Südamerika', 'Amerika Selatan'),
        'OC': ('Oceania', 'Océanie', 'Oceanía', 'Oceania', 'Oceania', 'Океания', '大洋洲', 'オセアニア', 'Okyanusya', 'Ozeanien', 'Oseania')}
# (niveau, continent, nom en, fr, es, pt, it, ru, zh, ja, tr, de, id)
CONT_Q = [
 (1, 'AF', 'the Nile', 'le Nil', 'el río Nilo', 'o rio Nilo', 'il Nilo', 'река Нил', '尼罗河', 'ナイル川', 'Nil Nehri', 'der Nil', 'Sungai Nil'),
 (1, 'SA', 'the Amazon River', 'l’Amazone', 'el río Amazonas', 'o rio Amazonas', 'il Rio delle Amazzoni', 'река Амазонка', '亚马孙河', 'アマゾン川', 'Amazon Nehri', 'der Amazonas', 'Sungai Amazon'),
 (1, 'EU', 'the Danube', 'le Danube', 'el río Danubio', 'o rio Danúbio', 'il Danubio', 'река Дунай', '多瑙河', 'ドナウ川', 'Tuna Nehri', 'die Donau', 'Sungai Donau'),
 (2, 'AS', 'the Mekong', 'le Mékong', 'el río Mekong', 'o rio Mekong', 'il Mekong', 'река Меконг', '湄公河', 'メコン川', 'Mekong Nehri', 'der Mekong', 'Sungai Mekong'),
 (1, 'AF', 'the Congo River', 'le fleuve Congo', 'el río Congo', 'o rio Congo', 'il fiume Congo', 'река Конго', '刚果河', 'コンゴ川', 'Kongo Nehri', 'der Fluss Kongo', 'Sungai Kongo'),
 (2, 'AF', 'the Niger River', 'le fleuve Niger', 'el río Níger', 'o rio Níger', 'il fiume Niger', 'река Нигер', '尼日尔河', 'ニジェール川', 'Nijer Nehri', 'der Fluss Niger', 'Sungai Niger'),
 (2, 'AF', 'the Zambezi', 'le Zambèze', 'el río Zambeze', 'o rio Zambeze', 'lo Zambesi', 'река Замбези', '赞比西河', 'ザンベジ川', 'Zambezi Nehri', 'der Sambesi', 'Sungai Zambezi'),
 (3, 'SA', 'the Orinoco', 'l’Orénoque', 'el río Orinoco', 'o rio Orinoco', 'l’Orinoco', 'река Ориноко', '奥里诺科河', 'オリノコ川', 'Orinoco Nehri', 'der Orinoco', 'Sungai Orinoco'),
 (2, 'AS', 'the Indus', 'l’Indus', 'el río Indo', 'o rio Indo', 'l’Indo', 'река Инд', '印度河', 'インダス川', 'İndus Nehri', 'der Indus', 'Sungai Indus'),
 (3, 'SA', 'the Paraná River', 'le Paraná', 'el río Paraná', 'o rio Paraná', 'il Paraná', 'река Парана', '巴拉那河', 'パラナ川', 'Paraná Nehri', 'der Río Paraná', 'Sungai Paraná'),
 (3, 'AF', 'the Limpopo', 'le Limpopo', 'el río Limpopo', 'o rio Limpopo', 'il Limpopo', 'река Лимпопо', '林波波河', 'リンポポ川', 'Limpopo Nehri', 'der Limpopo', 'Sungai Limpopo'),
]
for lvl, c, *names in CONT_Q:
    assert len(names) == 11
    opts = [c] + random.sample([k for k in CONT if k != c], 3); random.shuffle(opts)
    out.append(dict(theme='geography', question=TC['en'].format(names[0]), options=[CONT[o][0] for o in opts], answer=opts.index(c), level=lvl, source='Natural Earth',
                    i18n={l: {'question': TC[l].format(n), 'options': [CONT[o][i + 1] for o in opts]} for i, (l, n) in enumerate(zip(L, names[1:]))}))

places = [sum(q['answer'] == n for q in out) for n in range(4)]
assert len({q['question'] for q in out}) == len(out) and min(places) >= 7, places
for q in out:
    assert len(set(q['options'])) == 4 and set(q['i18n']) == set(L)
    for l in L: assert len(set(q['i18n'][l]['options'])) == 4 and all(q['i18n'][l]['options'])
json.dump(add_langs(out), open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(out), 'questions; levels', [sum(q['level'] == n for q in out) for n in (1, 2, 3)], '; answer positions', places)
