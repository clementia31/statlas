-- Statlas Quiz (21 déc. 2026) : parties de cinq questions, banque de questions préparée à l'avance, score par nationalité.
-- Les questions « stat » sortent de la base (réponse calculée, jamais saisie) ; les questions « flag » montrent quatre drapeaux.
-- Le public ne lit aucune de ces tables : tout passe par des fonctions, et la bonne réponse ne part qu'après la réponse du joueur.
-- Coût : une ligne par partie, et un petit tableau de totaux par pays (quiz_country_stats) pour le classement.

-- 1) Indicateurs retenus pour le jeu, avec une question rédigée à la main. Ceux absents de la base sont ignorés.
create table public.quiz_indicators (
  indicator_slug text primary key,
  theme text not null check (theme in ('economy', 'people', 'planet', 'science', 'sport')),
  prompt_highest text,
  prompt_lowest text,
  min_population bigint not null default 5000000
);

insert into public.quiz_indicators (indicator_slug, theme, prompt_highest, prompt_lowest, min_population) values
  ('gdp-nominal-per-capita-usd', 'economy', 'Which country has the highest GDP per capita?', 'Which country has the lowest GDP per capita?', 5000000),
  ('gdp-nominal-usd', 'economy', 'Which country has the largest economy?', null, 5000000),
  ('unemployment-rate', 'economy', 'Which country has the highest unemployment rate?', 'Which country has the lowest unemployment rate?', 5000000),
  ('inflation-rate-cpi', 'economy', 'Which country had the highest inflation?', null, 5000000),
  ('public-debt-gdp-percent', 'economy', 'Which country has the highest public debt, relative to the size of its economy?', null, 5000000),
  ('exports-gdp', 'economy', 'Which country exports the most, relative to the size of its economy?', null, 5000000),
  ('tax-revenue-gdp', 'economy', 'Which country collects the most tax, relative to the size of its economy?', null, 5000000),
  ('agriculture-share-gdp', 'economy', 'In which country does agriculture weigh the most in the economy?', null, 5000000),
  ('population-total', 'people', 'Which country has the largest population?', 'Which country has the smallest population?', 5000000),
  ('life-expectancy-birth', 'people', 'Where do people live the longest?', null, 5000000),
  ('fertility-rate', 'people', 'Which country has the highest fertility rate?', 'Which country has the lowest fertility rate?', 5000000),
  ('median-age', 'people', 'Which country has the oldest population?', 'Which country has the youngest population?', 5000000),
  ('population-density', 'people', 'Which country is the most densely populated?', 'Which country is the least densely populated?', 5000000),
  ('human-development-index', 'people', 'Which country has the highest Human Development Index?', null, 5000000),
  ('women-in-parliament', 'people', 'Which country has the largest share of women in its parliament?', null, 5000000),
  ('land-area', 'planet', 'Which country is the largest by land area?', 'Which country is the smallest by land area?', 5000000),
  ('forest-area-share', 'planet', 'Which country has the largest share of its land covered by forest?', 'Which country has the smallest share of its land covered by forest?', 5000000),
  ('co2-emissions-total', 'planet', 'Which country emits the most CO2?', null, 5000000),
  ('renewable-energy-share', 'planet', 'Which country gets the largest share of its energy from renewables?', null, 5000000),
  ('rd-expenditure-gdp', 'science', 'Which country spends the largest share of its GDP on research?', null, 5000000),
  ('internet-users', 'science', 'Which country has the largest share of its people online?', null, 5000000),
  ('nobel-laureates', 'science', 'Which country is the birthplace of the most Nobel laureates?', null, 0),
  ('olympics-summer-medals', 'sport', 'Which country has won the most Summer Olympic medals?', null, 0),
  ('olympics-summer-gold', 'sport', 'Which country has won the most Summer Olympic gold medals?', null, 0),
  ('olympics-winter-medals', 'sport', 'Which country has won the most Winter Olympic medals?', null, 0),
  ('football-world-cup-titles', 'sport', 'Which country has won the most men''s football World Cups?', null, 0),
  ('rugby-world-cup-titles', 'sport', 'Which country has won the most Rugby World Cups?', null, 0),
  ('tennis-grand-slam-men', 'sport', 'Which country''s players have won the most men''s Grand Slam titles?', null, 0),
  ('tour-de-france-wins', 'sport', 'Which country''s riders have won the most Tours de France?', null, 0),
  ('formula1-drivers-titles', 'sport', 'Which country''s drivers have won the most Formula 1 world titles?', null, 0);

-- 2) Banque de questions. options : [{id, label, iso, value}] dans l'ordre d'affichage ; correct_idx : position de la bonne réponse.
create table public.quiz_questions (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('stat', 'flag')),
  theme text not null,
  prompt text not null,
  indicator_slug text,
  data_year int,
  unit text,
  source text,
  options jsonb not null,
  correct_idx smallint not null,
  dedup_key text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index quiz_questions_theme on public.quiz_questions (theme) where active;

-- 3) Parties : une ligne par partie, réponses rangées dans la ligne.
create table public.quiz_games (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references auth.users(id) on delete set null,
  nationality_id uuid not null,
  theme text,
  question_ids bigint[] not null,
  choices smallint[] not null default '{}',
  correct boolean[] not null default '{}',
  step smallint not null default 0,
  step_started_at timestamptz not null default now(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  score smallint
);
create index quiz_games_player on public.quiz_games (player_id, started_at desc);

-- 4) Totaux par nationalité et par thème ('all' = tous thèmes). Le classement lit seulement ce tableau.
create table public.quiz_country_stats (
  nationality_id uuid not null,
  theme text not null,
  games bigint not null default 0,
  answers bigint not null default 0,
  correct bigint not null default 0,
  primary key (nationality_id, theme)
);

alter table public.quiz_indicators enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_games enable row level security;
alter table public.quiz_country_stats enable row level security;
revoke all on public.quiz_indicators, public.quiz_questions, public.quiz_games, public.quiz_country_stats from anon, authenticated;
grant all on public.quiz_indicators, public.quiz_questions, public.quiz_games, public.quiz_country_stats to service_role;

-- 5) Fabrique de la banque. À relancer après un import de données : les valeurs des questions existantes sont rafraîchies.
--    Règles : pays à code ISO seulement, année de référence de l'indicateur, jamais de projection,
--    écart d'au moins 8 % entre la bonne réponse et la suivante (pas de question à la décimale près).
create or replace function public.quiz_generate(p_per_rule int default 40, p_flag_variants int default 3)
returns table (theme text, questions bigint)
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  qi record;
  v_rule text;
  v_prompt text;
  v_made int;
  v_try int;
  v_opts jsonb;
  v_pos int;
  v_a numeric;
  v_b numeric;
  v_key text;
  v_n int;
begin
  drop table if exists _quiz_pool;
  create temp table _quiz_pool on commit drop as
    select e.id, e.name_default as name, lower(e.iso_code) as iso, coalesce(p.v, 0) as pop
    from entities e
    left join lateral (
      select y.value_number as v from obs_yearly y join indicators i on i.id = y.indicator_id
      where i.slug = 'population-total' and y.entity_id = e.id and not y.is_projection
      order by y.year desc limit 1
    ) p on true
    where e.entity_type = 'country' and e.iso_code is not null and length(e.iso_code) = 2;

  update quiz_questions set active = false where kind = 'stat';

  for qi in
    select q.indicator_slug, q.theme as q_theme, q.prompt_highest, q.prompt_lowest, q.min_population,
           c.id as indicator_id, c.ref_year, c.unit, c.source_name
    from quiz_indicators q join indicator_catalog c on c.slug = q.indicator_slug
    where c.ref_year is not null and c.source_name is not null
  loop
    drop table if exists _quiz_vals;
    create temp table _quiz_vals on commit drop as
      select p.id, p.name, p.iso, y.value_number as v
      from obs_yearly y join _quiz_pool p on p.id = y.entity_id
      where y.indicator_id = qi.indicator_id and y.year = qi.ref_year and not y.is_projection
        and y.value_number is not null and p.pop >= qi.min_population;
    select count(*) into v_n from _quiz_vals;
    continue when v_n < 4;

    foreach v_rule in array array['highest', 'lowest'] loop
      v_prompt := case v_rule when 'highest' then qi.prompt_highest else qi.prompt_lowest end;
      continue when v_prompt is null;
      v_made := 0;
      v_try := 0;
      while v_made < p_per_rule and v_try < p_per_rule * 10 loop
        v_try := v_try + 1;
        with s as (select d.id, d.name, d.iso, d.v, random() as rnd from (select * from _quiz_vals order by random() limit 4) d),
        o as (
          select s.*, (row_number() over (order by s.rnd) - 1)::int as pos,
                 row_number() over (order by case when v_rule = 'highest' then -s.v else s.v end, s.id) as rk
          from s
        )
        select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso, 'value', o.v) order by o.pos),
               max(o.pos) filter (where o.rk = 1), max(o.v) filter (where o.rk = 1), max(o.v) filter (where o.rk = 2),
               md5(string_agg(o.id::text, ',' order by o.id))
        into v_opts, v_pos, v_a, v_b, v_key
        from o;
        -- v_a : la bonne réponse ; v_b : la suivante. Écart mesuré sur la plus grande des deux.
        continue when abs(v_a - v_b) < 0.08 * greatest(abs(v_a), abs(v_b)) or v_a = v_b;
        insert into quiz_questions (kind, theme, prompt, indicator_slug, data_year, unit, source, options, correct_idx, dedup_key)
        values ('stat', qi.q_theme, v_prompt, qi.indicator_slug, qi.ref_year, qi.unit, qi.source_name, v_opts, v_pos,
                qi.indicator_slug || '|' || v_rule || '|' || v_key)
        on conflict (dedup_key) do update
          set options = excluded.options, correct_idx = excluded.correct_idx, data_year = excluded.data_year,
              unit = excluded.unit, source = excluded.source, prompt = excluded.prompt, theme = excluded.theme, active = true
          where not quiz_questions.active;
        if found then v_made := v_made + 1; end if;
      end loop;
    end loop;
  end loop;

  -- Drapeaux : États membres de l'ONU seulement, quatre drapeaux, un seul bon.
  drop table if exists _quiz_un;
  create temp table _quiz_un on commit drop as
    select p.id, p.name, p.iso from _quiz_pool p join country_facts cf on cf.entity_id = p.id and cf.un_member;
  select count(*) into v_n from _quiz_un;
  if v_n >= 4 then
    for v_try in 1..p_flag_variants loop
      insert into quiz_questions (kind, theme, prompt, options, correct_idx, dedup_key)
      select 'flag', 'flags', c.name, x.opts, x.pos, 'flag|' || c.id::text || '|' || x.key
      from _quiz_un c
      cross join lateral (
        with s as (
          select d.id, d.name, d.iso, random() as rnd from (select u.* from _quiz_un u where u.id <> c.id order by random() limit 3) d
          union all select c.id, c.name, c.iso, random()
        ), o as (select s.*, (row_number() over (order by s.rnd) - 1)::int as pos from s)
        select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso) order by o.pos) as opts,
               max(o.pos) filter (where o.id = c.id) as pos, md5(string_agg(o.id::text, ',' order by o.id)) as key
        from o
      ) x
      on conflict (dedup_key) do nothing;
    end loop;
    -- Drapeaux presque identiques : jamais dans la même question.
    delete from quiz_questions q
    where q.kind = 'flag' and exists (
      select 1 from (values ('id', 'mc'), ('ro', 'td'), ('nl', 'lu'), ('id', 'pl'), ('mc', 'pl')) as pair(a, b)
      where q.options @> jsonb_build_array(jsonb_build_object('iso', pair.a))
        and q.options @> jsonb_build_array(jsonb_build_object('iso', pair.b))
    ) and not exists (select 1 from quiz_games g where q.id = any (g.question_ids));
  end if;

  return query select q.theme, count(*) from quiz_questions q where q.active group by q.theme order by q.theme;
end $$;

-- 6) Compteur interne des totaux par pays.
create or replace function public.quiz_count(p_nat uuid, p_theme text, p_answers int, p_correct int, p_games int)
returns void language sql security definer set search_path = public as $$
  insert into quiz_country_stats (nationality_id, theme, games, answers, correct)
  values (p_nat, p_theme, p_games, p_answers, p_correct)
  on conflict (nationality_id, theme) do update
    set games = quiz_country_stats.games + excluded.games,
        answers = quiz_country_stats.answers + excluded.answers,
        correct = quiz_country_stats.correct + excluded.correct
$$;

-- 7) Démarrer une partie : cinq questions tirées au hasard, envoyées sans la réponse.
--    Une partie laissée en plan est d'abord soldée : ses questions restantes comptent comme fausses (pas d'abandon avantageux).
create or replace function public.quiz_start(p_theme text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_nat uuid;
  v_ids bigint[];
  v_game uuid;
  g record;
  t record;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select nationality_id into v_nat from reader_profiles where id = v_uid;
  if v_nat is null then raise exception 'Create your reader profile to play'; end if;
  if (select count(*) from quiz_games where player_id = v_uid and started_at > now() - interval '1 hour') >= 40 then
    raise exception 'That is a lot of games. Come back in a little while.';
  end if;

  for g in select * from quiz_games where player_id = v_uid and finished_at is null for update loop
    for t in
      select q.theme, count(*)::int as n from unnest(g.question_ids[g.step + 1:]) as r(id) join quiz_questions q on q.id = r.id group by q.theme
    loop
      perform quiz_count(g.nationality_id, t.theme, t.n, 0, 0);
    end loop;
    perform quiz_count(g.nationality_id, 'all', coalesce(array_length(g.question_ids, 1), 0) - g.step, 0, 1);
    update quiz_games set finished_at = now(), score = (select count(*) from unnest(g.correct) c where c) where id = g.id;
  end loop;

  select array_agg(s.id) into v_ids from (
    select id from quiz_questions where active and (p_theme is null or theme = p_theme) order by random() limit 5
  ) s;
  if v_ids is null or array_length(v_ids, 1) < 5 then raise exception 'No questions are ready for this theme yet'; end if;

  insert into quiz_games (player_id, nationality_id, theme, question_ids)
  values (v_uid, v_nat, p_theme, v_ids) returning id into v_game;

  return jsonb_build_object(
    'game_id', v_game,
    'seconds', 15,
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt,
        'options', (
          select jsonb_agg(case when q.kind = 'flag' then jsonb_build_object('iso', o -> 'iso')
                                else jsonb_build_object('label', o -> 'label', 'iso', o -> 'iso') end order by n)
          from jsonb_array_elements(q.options) with ordinality as e(o, n)
        )) order by r.n)
      from unnest(v_ids) with ordinality as r(id, n) join quiz_questions q on q.id = r.id
    )
  );
end $$;

-- 8) Répondre à la question en cours. p_choice : position choisie (0 à 3), ou null si le temps est écoulé.
--    Renvoie la bonne réponse, les valeurs et la source ; à la cinquième, le score et la place du pays.
create or replace function public.quiz_answer(p_game uuid, p_choice int default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  g quiz_games;
  q quiz_questions;
  v_late boolean;
  v_ok boolean;
  v_done boolean;
  v_out jsonb;
  v_min constant int := 1000;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select * into g from quiz_games where id = p_game and player_id = v_uid for update;
  if not found then raise exception 'Game not found'; end if;
  if g.finished_at is not null then raise exception 'This game is over'; end if;

  select * into q from quiz_questions where id = g.question_ids[g.step + 1];
  -- 15 secondes pour répondre, plus quelques secondes de marge pour le réseau.
  v_late := now() > g.step_started_at + interval '21 seconds';
  v_ok := not v_late and p_choice is not null and p_choice = q.correct_idx;
  v_done := g.step + 1 >= array_length(g.question_ids, 1);

  update quiz_games set
    choices = choices || (case when v_late or p_choice is null or p_choice not between 0 and 3 then -1 else p_choice end)::smallint,
    correct = correct || v_ok,
    step = step + 1,
    -- la question suivante ne s'affiche qu'après l'écran de réponse (environ 3 secondes)
    step_started_at = now() + interval '4 seconds',
    finished_at = case when v_done then now() end,
    score = case when v_done then (select count(*) from unnest(g.correct || v_ok) c where c) end
  where id = g.id
  returning * into g;

  perform quiz_count(g.nationality_id, q.theme, 1, v_ok::int, 0);
  perform quiz_count(g.nationality_id, 'all', 1, v_ok::int, v_done::int);

  v_out := jsonb_build_object(
    'step', g.step, 'is_correct', v_ok, 'timed_out', v_late, 'correct_idx', q.correct_idx,
    'options', q.options, 'unit', q.unit, 'source', q.source, 'year', q.data_year, 'indicator', q.indicator_slug,
    'finished', v_done);

  if v_done then
    v_out := v_out || jsonb_build_object('score', g.score, 'country', (
      with ranked as (
        select s.nationality_id, s.answers, s.correct, s.games,
               rank() over (order by s.correct::numeric / s.answers desc) as rk, count(*) over () as n
        from quiz_country_stats s where s.theme = 'all' and s.answers >= v_min
      )
      select jsonb_build_object(
        'name', e.name_default, 'iso', lower(e.iso_code), 'games', s.games,
        'pct', round(100.0 * s.correct / nullif(s.answers, 0), 1),
        'rank', r.rk, 'of', r.n, 'games_needed', greatest(0, ceil((v_min - s.answers) / 5.0)))
      from quiz_country_stats s join entities e on e.id = s.nationality_id
      left join ranked r on r.nationality_id = s.nationality_id
      where s.nationality_id = g.nationality_id and s.theme = 'all'
    ));
  end if;
  return v_out;
end $$;

-- 9) Classement public. Un pays apparaît après 1 000 réponses (200 parties) ; 300 réponses pour un thème.
create or replace function public.get_quiz_ranking(p_theme text default 'all')
returns table (rank bigint, country text, slug text, iso text, pct numeric, games bigint, answers bigint)
language sql stable security definer set search_path = public as $$
  select rank() over (order by s.correct::numeric / s.answers desc), e.name_default, e.slug, lower(e.iso_code),
         round(100.0 * s.correct / s.answers, 1), s.games, s.answers
  from quiz_country_stats s join entities e on e.id = s.nationality_id
  where s.theme = coalesce(p_theme, 'all') and s.answers >= case when coalesce(p_theme, 'all') = 'all' then 1000 else 300 end
  order by 1, e.name_default
$$;

-- 10) Chiffres d'ensemble, pour la page du jeu.
create or replace function public.get_quiz_totals()
returns table (games bigint, countries bigint, questions bigint)
language sql stable security definer set search_path = public as $$
  select coalesce((select sum(s.games) from quiz_country_stats s where s.theme = 'all'), 0)::bigint,
         (select count(*) from quiz_country_stats s where s.theme = 'all' and s.answers >= 1000),
         (select count(*) from quiz_questions where active)
$$;

-- Droits : explicites, y compris pour la clé de service (ce projet n'accorde rien automatiquement, voir migration 053).
revoke execute on function
  public.quiz_generate(int, int), public.quiz_count(uuid, text, int, int, int), public.quiz_start(text),
  public.quiz_answer(uuid, int), public.get_quiz_ranking(text), public.get_quiz_totals()
  from public, anon, authenticated;
grant execute on function public.quiz_start(text), public.quiz_answer(uuid, int) to authenticated, service_role;
grant execute on function public.get_quiz_ranking(text), public.get_quiz_totals() to anon, authenticated, service_role;
grant execute on function public.quiz_generate(int, int), public.quiz_count(uuid, text, int, int, int) to service_role;
