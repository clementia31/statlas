-- 087 : audit de la banque de questions (22 déc. 2026, demande de Clem après « Noursoultan »).
-- Des mauvaises réponses étaient défendables (delta de la Volga au Kazakhstan, désert d'Atacama jusqu'au Pérou, pont Suède - Danemark, origine du kipferl,
-- lieu de naissance d'un personnage). Elles sont remplacées dans les onze langues ; ni la question ni la bonne réponse ne changent. Relançable.
with fix(prompt, old, new) as (values
  ('Through which country does the Volga flow?', 'Kazakhstan', '{"en": "Turkey", "fr": "Turquie", "es": "Turquía", "pt": "Turquia", "it": "Turchia", "ru": "Турция", "zh": "土耳其", "ja": "トルコ", "tr": "Türkiye", "de": "Türkei", "id": "Turki"}'::jsonb),
  ('In which country is the Atacama Desert?', 'Peru', '{"en": "Brazil", "fr": "Brésil", "es": "Brasil", "pt": "Brasil", "it": "Brasile", "ru": "Бразилия", "zh": "巴西", "ja": "ブラジル", "tr": "Brezilya", "de": "Brasilien", "id": "Brasil"}'::jsonb),
  ('In which country is the Atacama Desert?', 'Argentina', '{"en": "Colombia", "fr": "Colombie", "es": "Colombia", "pt": "Colômbia", "it": "Colombia", "ru": "Колумбия", "zh": "哥伦比亚", "ja": "コロンビア", "tr": "Kolombiya", "de": "Kolumbien", "id": "Kolombia"}'::jsonb),
  ('Which of these countries borders Sweden?', 'Denmark', '{"en": "Poland", "fr": "Pologne", "es": "Polonia", "pt": "Polônia", "it": "Polonia", "ru": "Польша", "zh": "波兰", "ja": "ポーランド", "tr": "Polonya", "de": "Polen", "id": "Polandia"}'::jsonb),
  ('Which of these countries borders Papua New Guinea?', 'Australia', '{"en": "Fiji", "fr": "Fidji", "es": "Fiyi", "pt": "Fiji", "it": "Figi", "ru": "Фиджи", "zh": "斐济", "ja": "フィジー", "tr": "Fiji", "de": "Fidschi", "id": "Fiji"}'::jsonb),
  ('Cleopatra is a historical figure of which country?', 'Greece', '{"en": "Iraq", "fr": "Irak", "es": "Irak", "pt": "Iraque", "it": "Iraq", "ru": "Ирак", "zh": "伊拉克", "ja": "イラク", "tr": "Irak", "de": "Irak", "id": "Irak"}'::jsonb),
  ('Napoleon Bonaparte is a historical figure of which country?', 'Italy', '{"en": "Spain", "fr": "Espagne", "es": "España", "pt": "Espanha", "it": "Spagna", "ru": "Испания", "zh": "西班牙", "ja": "スペイン", "tr": "İspanya", "de": "Spanien", "id": "Spanyol"}'::jsonb),
  ('Catherine the Great is a historical figure of which country?', 'Poland', '{"en": "Denmark", "fr": "Danemark", "es": "Dinamarca", "pt": "Dinamarca", "it": "Danimarca", "ru": "Дания", "zh": "丹麦", "ja": "デンマーク", "tr": "Danimarka", "de": "Dänemark", "id": "Denmark"}'::jsonb),
  ('Mustafa Kemal Atatürk is a historical figure of which country?', 'Greece', '{"en": "Iraq", "fr": "Irak", "es": "Irak", "pt": "Iraque", "it": "Iraq", "ru": "Ирак", "zh": "伊拉克", "ja": "イラク", "tr": "Irak", "de": "Irak", "id": "Irak"}'::jsonb),
  ('In which country is Mount Ararat?', 'Armenia', '{"en": "Greece", "fr": "Grèce", "es": "Grecia", "pt": "Grécia", "it": "Grecia", "ru": "Греция", "zh": "希腊", "ja": "ギリシャ", "tr": "Yunanistan", "de": "Griechenland", "id": "Yunani"}'::jsonb),
  ('The croissant was inspired by the kipferl, a crescent-shaped pastry from which country?', 'Hungary', '{"en": "Netherlands", "fr": "Pays-Bas", "es": "Países Bajos", "pt": "Países Baixos", "it": "Paesi Bassi", "ru": "Нидерланды", "zh": "荷兰", "ja": "オランダ", "tr": "Hollanda", "de": "Niederlande", "id": "Belanda"}'::jsonb)
), hit as (
  select q.id, (o.n - 1)::int as pos, f.new
  from fix f join public.quiz_questions q on q.kind = 'text' and q.prompt = f.prompt
  cross join lateral jsonb_array_elements(q.options) with ordinality o(v, n)
  where o.v ->> 'label' = f.old and o.n - 1 <> q.correct_idx
), agg as (select id, jsonb_agg(jsonb_build_object('pos', pos, 'new', new)) as ch from hit group by id)
update public.quiz_questions q
set options = (select jsonb_agg(coalesce((select jsonb_build_object('label', c -> 'new' ->> 'en') from jsonb_array_elements(a.ch) c where (c ->> 'pos')::int = o.n - 1), o.v) order by o.n)
               from jsonb_array_elements(q.options) with ordinality o(v, n)),
    i18n = (select jsonb_object_agg(e.key, jsonb_set(e.value, '{options}', (
              select jsonb_agg(coalesce((select c -> 'new' -> e.key from jsonb_array_elements(a.ch) c where (c ->> 'pos')::int = o.n - 1), o.v) order by o.n)
              from jsonb_array_elements(e.value -> 'options') with ordinality o(v, n)))) from jsonb_each(q.i18n) e)
from agg a where a.id = q.id;
