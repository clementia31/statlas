-- 062 : capitales, « numéro 1 / numéro 2 mondial », et difficulté mesurée par le taux de réussite.
-- Décisions de Clem (21 déc. 2026) : dosage 2 faciles, 2 moyennes, 1 difficile ; les questions de statistiques
-- existantes restent, classées difficiles au départ ; thème « Capitals ».

alter table public.quiz_questions drop constraint if exists quiz_questions_kind_check;
alter table public.quiz_questions add constraint quiz_questions_kind_check check (kind in ('stat', 'flag', 'capital', 'capital_of', 'top'));
alter table public.quiz_questions add column if not exists base_difficulty smallint not null default 3;
alter table public.quiz_questions add column if not exists difficulty smallint not null default 3;
alter table public.quiz_questions add column if not exists subject text;

-- 1 facile, 2 moyenne, 3 difficile. Après 30 réponses, c'est le taux de réussite qui décide ; avant, l'estimation de départ.
create or replace function public.quiz_question_level() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.shown >= 30 then
    new.difficulty := case when new.right_count > 0.7 * new.shown then 1 when new.right_count >= 0.4 * new.shown then 2 else 3 end;
  else
    new.difficulty := new.base_difficulty;
  end if;
  return new;
end $$;
revoke execute on function public.quiz_question_level() from public, anon, authenticated;
grant execute on function public.quiz_question_level() to service_role;
drop trigger if exists quiz_question_level on public.quiz_questions;
create trigger quiz_question_level before insert or update of shown, right_count, base_difficulty on public.quiz_questions
  for each row execute function public.quiz_question_level();

-- Drapeaux : difficulté de départ selon la taille du pays.
update public.quiz_questions q
set base_difficulty = case when p.pop >= 40000000 then 1 when p.pop >= 8000000 then 2 else 3 end
from public.quiz_pool p
where q.kind = 'flag' and p.name = q.prompt;

-- Indicateurs qui donnent une question « numéro 1 mondial » (et « numéro 2 » quand la phrase existe).
create table if not exists public.quiz_tops (
  indicator_slug text primary key,
  prompt_1 text not null,
  prompt_2 text
);
alter table public.quiz_tops enable row level security;
revoke all on public.quiz_tops from anon, authenticated;
grant all on public.quiz_tops to service_role;

insert into public.quiz_tops (indicator_slug, prompt_1, prompt_2) values
  ('tourist-arrivals', 'Which is the most visited country in the world?', 'Which is the second most visited country in the world?'),
  ('population-total', 'Which is the most populous country in the world?', 'Which is the second most populous country in the world?'),
  ('gdp-nominal-usd', 'Which country has the largest economy in the world?', 'Which country has the second largest economy in the world?'),
  ('co2-emissions-total', 'Which country emits the most CO2 in the world?', 'Which country is the second largest emitter of CO2 in the world?'),
  ('satellites-active', 'Which country owns the most active satellites in the world?', 'Which country owns the second most active satellites in the world?'),
  ('land-area', 'Which is the largest country in the world by land area?', null),
  ('nobel-laureates', 'Which country is the birthplace of the most Nobel laureates in the world?', null),
  ('football-world-cup-titles', 'Which country has won the most men''s football World Cups in history?', null),
  ('olympics-summer-gold', 'Which country has won the most Summer Olympic gold medals in history?', null)
on conflict (indicator_slug) do update set prompt_1 = excluded.prompt_1, prompt_2 = excluded.prompt_2;

-- Capitales, dans les deux sens. États membres de l'ONU ; on écarte les pays à capitale multiple ou contestée,
-- et ceux dont la capitale porte le nom du pays (la réponse serait dans la question).
create or replace function public.quiz_generate_capitals(p_variants int default 3) returns bigint
language plpgsql security definer set search_path = public set statement_timeout = '20s' as $$
declare i int;
begin
  drop table if exists _caps;
  create temp table _caps on commit drop as
  select p.id, p.name, p.iso, f.capital as city,
         (case when p.pop >= 40000000 then 1 when p.pop >= 8000000 then 2 else 3 end)::smallint as lvl
  from quiz_pool p join country_facts f on f.entity_id = p.id
  where p.un_member and f.capital is not null and btrim(f.capital) <> ''
    and p.iso not in ('za', 'bo', 'il', 'bj', 'lk', 'my', 'sz', 'bi', 'nr', 'me')
    and position(lower(left(p.name, 4)) in lower(f.capital)) = 0
    and position(lower(left(f.capital, 4)) in lower(p.name)) = 0;
  if (select count(*) from _caps) < 4 then return 0; end if;

  for i in 1..p_variants loop
    insert into quiz_questions (kind, theme, prompt, source, options, correct_idx, dedup_key, base_difficulty, subject)
    select 'capital', 'capitals', c.name, 'mledoze/countries', x.opts, x.pos, 'capital|' || c.id::text || '|' || x.key, c.lvl, 'cap:' || c.iso
    from _caps c
    cross join lateral (
      with s as (
        select d.id, d.city, random() as rnd from (select u.id, u.city from _caps u where u.id <> c.id and u.city <> c.city order by random() limit 3) d
        union all select c.id, c.city, random()
      ), o as (select s.*, (row_number() over (order by s.rnd) - 1)::int as pos from s)
      select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.city) order by o.pos) as opts,
             max(o.pos) filter (where o.id = c.id) as pos, md5(string_agg(o.id::text, ',' order by o.id)) as key
      from o
    ) x
    on conflict (dedup_key) do nothing;

    insert into quiz_questions (kind, theme, prompt, source, options, correct_idx, dedup_key, base_difficulty, subject)
    select 'capital_of', 'capitals', c.city, 'mledoze/countries', x.opts, x.pos, 'capital_of|' || c.id::text || '|' || x.key, c.lvl, 'cap:' || c.iso
    from _caps c
    cross join lateral (
      with s as (
        select d.id, d.name, d.iso, random() as rnd from (select u.id, u.name, u.iso from _caps u where u.id <> c.id order by random() limit 3) d
        union all select c.id, c.name, c.iso, random()
      ), o as (select s.*, (row_number() over (order by s.rnd) - 1)::int as pos from s)
      select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso) order by o.pos) as opts,
             max(o.pos) filter (where o.id = c.id) as pos, md5(string_agg(o.id::text, ',' order by o.id)) as key
      from o
    ) x
    on conflict (dedup_key) do nothing;
  end loop;
  return (select count(*) from quiz_questions where kind in ('capital', 'capital_of') and active);
end $$;

-- « Numéro 1 / numéro 2 mondial » : classement de tous les pays du jeu à l'année de référence, jamais de projection.
-- La question n'est gardée que si le rang est net : au moins 1 % d'écart avec le pays juste devant et juste derrière.
create or replace function public.quiz_generate_tops(p_variants int default 8)
returns table (indicator text, questions bigint)
language plpgsql security definer set search_path = public set statement_timeout = '20s' as $$
declare t record; n int; v_prompt text;
begin
  for t in
    select q.indicator_slug, q.prompt_1, q.prompt_2, c.id as indicator_id, c.ref_year, c.unit, c.source_name,
           coalesce((select i.theme from quiz_indicators i where i.indicator_slug = q.indicator_slug), 'people') as q_theme
    from quiz_tops q join indicator_catalog c on c.slug = q.indicator_slug
    where c.ref_year is not null and c.source_name is not null
  loop
    update quiz_questions set active = false where kind = 'top' and indicator_slug = t.indicator_slug;
    for n in 1..2 loop
      v_prompt := case n when 1 then t.prompt_1 else t.prompt_2 end;
      continue when v_prompt is null;
      with v as materialized (
        select p.id, p.name, p.iso, y.value_number as val,
               row_number() over (order by y.value_number desc, p.id) as rk
        from obs_yearly y join quiz_pool p on p.id = y.entity_id
        where y.indicator_id = t.indicator_id and y.year = t.ref_year and not y.is_projection and y.value_number is not null
      ), a as (
        select v.* from v
        where v.rk = n and v.val > 0
          and coalesce((select b.val - v.val >= 0.01 * b.val from v b where b.rk = n - 1), true)
          and coalesce((select v.val - b.val >= 0.01 * v.val from v b where b.rk = n + 1), false)
      ), c as (
        select g.i, x.id, x.name, x.iso, x.val, x.rnd
        from a cross join generate_series(1, p_variants * 3) as g(i)
        cross join lateral (
          select d.id, d.name, d.iso, d.val, random() as rnd
          from (select w.* from v w where w.rk <= 12 and w.rk <> n and g.i is not null order by random() limit 3) d
          union all select a.id, a.name, a.iso, a.val, random()
        ) x
      ), o as (select c.*, (row_number() over (partition by c.i order by c.rnd) - 1)::int as pos from c),
      q as (
        select o.i, jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso, 'value', o.val) order by o.pos) as opts,
               max(o.pos) filter (where o.id = (select a.id from a)) as pos,
               md5(string_agg(o.id::text, ',' order by o.id)) as key, count(*) as cnt
        from o group by o.i
      ), k as (select distinct on (q.key) q.* from q where q.cnt = 4 order by q.key, q.i)
      insert into quiz_questions (kind, theme, prompt, indicator_slug, data_year, unit, source, options, correct_idx, dedup_key, base_difficulty)
      select 'top', t.q_theme, v_prompt, t.indicator_slug, t.ref_year, t.unit, t.source_name, k.opts, k.pos,
             'top|' || t.indicator_slug || '|' || n || '|' || k.key, n
      from k limit p_variants
      on conflict (dedup_key) do update
        set options = excluded.options, correct_idx = excluded.correct_idx, data_year = excluded.data_year, unit = excluded.unit,
            source = excluded.source, prompt = excluded.prompt, theme = excluded.theme, base_difficulty = excluded.base_difficulty, active = true;
    end loop;
    return query select t.indicator_slug, (select count(*) from quiz_questions where kind = 'top' and indicator_slug = t.indicator_slug and active);
  end loop;
end $$;

revoke execute on function public.quiz_generate_capitals(int), public.quiz_generate_tops(int) from public, anon, authenticated;
grant execute on function public.quiz_generate_capitals(int), public.quiz_generate_tops(int) to service_role;

create or replace function public.quiz_start(p_theme text default null, p_bot text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_nat uuid;
  v_name text;
  v_ids bigint[];
  v_seen bigint[];
  v_game uuid;
  v_duel quiz_duels;
  it record;
  v_n int;
  v_level text;
  v_k int;
  v_bot quiz_bots;
  v_bot_choices smallint[];
  v_bot_ms int;
  v_staff boolean;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select nationality_id, username, is_staff into v_nat, v_name, v_staff from reader_profiles where id = v_uid;
  if v_nat is null then raise exception 'Create your reader profile to play'; end if;
  if (select count(*) from quiz_games where player_id = v_uid and started_at > now() - interval '1 hour') >= 40 then
    raise exception 'That is a lot of games. Come back in a little while.';
  end if;

  -- Parties du joueur laissées en plan, puis quelques duels pris par un joueur qui n'a pas fini depuis dix minutes.
  for it in select id from quiz_games where player_id = v_uid and finished_at is null loop
    perform quiz_close_game(it.id);
  end loop;
  for it in select game_b from quiz_duels where completed_at is null and game_b is not null and taken_at < now() - interval '10 minutes' order by taken_at limit 3 loop
    perform quiz_close_game(it.game_b);
  end loop;

  -- Les trois premières parties d'un joueur sont des parties d'entraînement contre un bot (facile, moyen, expert) ;
  -- ensuite le bot ne vient que si le joueur le demande. Une partie contre un bot ne compte pour aucun pays.
  select count(*) into v_n from quiz_games where player_id = v_uid;
  if v_n < 3 then
    v_level := (array['easy', 'medium', 'expert'])[v_n + 1];
  elsif p_bot in ('easy', 'medium', 'expert') then
    v_level := p_bot;
  end if;

  select coalesce(array_agg(distinct u.id), '{}') into v_seen
  from (select question_ids from quiz_games where player_id = v_uid order by started_at desc limit 80) past
  cross join lateral unnest(past.question_ids) as u(id);

  if v_level is null then
  select * into v_duel from quiz_duels d
  where d.game_b is null and d.nat_a <> v_nat and d.player_a is distinct from v_uid
    and d.theme is not distinct from p_theme
    and not (d.question_ids && v_seen)
    and not exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active)
  order by d.created_at
  limit 1
  for update skip locked;

  -- Personne en attente : le joueur affronte une vraie partie déjà jouée par un joueur d'un autre pays (« replay »).
  -- C'est une copie du duel d'origine, annoncée comme une rediffusion ; elle compte pour le bilan du joueur,
  -- pas pour celui du joueur d'origine (player_a vide), qui a déjà eu son vrai duel.
  if v_duel.id is null then
    insert into quiz_duels (theme, question_ids, game_a, player_a, nat_a, name_a, score_a, ms_a, choices_a, replay)
    select d.theme, d.question_ids, d.game_a, null, d.nat_a, d.name_a, d.score_a, d.ms_a, d.choices_a, true
    from quiz_duels d
    where not d.replay and d.game_b is not null and d.nat_a <> v_nat and d.player_a is distinct from v_uid
      and d.theme is not distinct from p_theme
      and not (d.question_ids && v_seen)
      and not exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active)
    order by random()
    limit 1
    returning * into v_duel;
  end if;
  end if;

  if v_duel.id is not null then
    v_ids := v_duel.question_ids;
  else
    -- Dosage : 2 faciles, 2 moyennes, 1 difficile, de la plus simple à la plus dure ; on complète avec ce qui reste si un niveau manque.
    with cand as (
      select q.id, q.difficulty as lvl, coalesce(q.indicator_slug, q.subject, q.kind || ':' || q.prompt) as grp, (q.id = any (v_seen)) as was_seen, random() as r
      from quiz_questions q
      where q.active and (p_theme is null or q.theme = p_theme)
    ), ranked as (
      select c.*, row_number() over (partition by c.grp order by c.was_seen, c.r) as k from cand c
    ), lev as (
      select x.*, row_number() over (partition by x.lvl order by (x.k > 1), x.was_seen, x.r) as dk from ranked x
    )
    select array_agg(z.id order by z.lvl, z.r) into v_ids from (
      select l.id, l.lvl, l.r from lev l
      order by (l.dk > case l.lvl when 3 then 1 else 2 end), (l.k > 1), l.was_seen, l.r limit 5
    ) z;
  end if;
  if v_ids is null or array_length(v_ids, 1) < 5 then raise exception 'No questions are ready for this theme yet'; end if;

  if v_level is not null then
    -- Un bot du niveau voulu, toujours d'un autre pays que le joueur. Il a juste sur 2, 3 ou 5 questions tirées au hasard,
    -- et son temps total est fixé d'avance (le niveau expert reste battable : même score, c'est le plus rapide qui gagne).
    select * into v_bot from quiz_bots b where b.level = v_level and b.nat <> v_nat order by random() limit 1;
    if v_bot.id is null then raise exception 'No bot is ready yet'; end if;
    v_k := case v_level when 'easy' then 2 when 'medium' then 3 else 5 end;
    select array_agg((case when z.rk <= v_k then q.correct_idx else (q.correct_idx + 1 + floor(random() * 3)::int) % 4 end)::smallint order by z.n)
    into v_bot_choices
    from (select u.id, u.n, row_number() over (order by random()) as rk from unnest(v_ids) with ordinality as u(id, n)) z
    join quiz_questions q on q.id = z.id;
    v_bot_ms := 5 * (case v_level when 'easy' then 9000 when 'medium' then 7000 else 5000 end) + floor(random() * 2000)::int;
  end if;

  insert into quiz_games (player_id, nationality_id, theme, question_ids, duel_id, bot_id, practice, bot_choices, bot_ms, uncounted)
  values (v_uid, v_nat, p_theme, v_ids, v_duel.id, v_bot.id, v_level is not null, v_bot_choices, v_bot_ms, coalesce(v_staff, false)) returning id into v_game;
  if v_duel.id is not null then
    update quiz_duels set game_b = v_game, player_b = v_uid, nat_b = v_nat, name_b = v_name, taken_at = now() where id = v_duel.id;
  end if;

  return jsonb_build_object(
    'game_id', v_game,
    'seconds', 15,
    -- L'adversaire est annoncé (pseudo et pays), jamais ses réponses : elles arrivent une à une, après celles du joueur.
    'duel', case when v_duel.id is null then null else (
      select jsonb_build_object('replay', v_duel.replay, 'opponent', jsonb_build_object('name', v_duel.name_a, 'country', e.name_default, 'iso', lower(e.iso_code)))
      from entities e where e.id = v_duel.nat_a) end,
    -- Bot : annoncé comme tel, avec son niveau. Entraînement : rang de la partie parmi les trois premières.
    'bot', case when v_bot.id is null then null else (
      select jsonb_build_object('name', v_bot.name, 'level', v_bot.level, 'country', e.name_default, 'iso', lower(e.iso_code))
      from entities e where e.id = v_bot.nat) end,
    'practice', case when v_n < 3 then jsonb_build_object('n', v_n + 1, 'of', 3) else null end,
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt,
        'options', (
          select jsonb_agg(case when q.kind = 'flag' then jsonb_build_object('iso', o -> 'iso')
                                else jsonb_build_object('label', o -> 'label', 'iso', o -> 'iso') end order by n)
          from jsonb_array_elements(q.options) with ordinality as e(o, n)
        )) order by x.n)
      from unnest(v_ids) with ordinality as x(id, n) join quiz_questions q on q.id = x.id
    )
  );
end $$;

revoke execute on function public.quiz_start(text, text) from public, anon;
grant execute on function public.quiz_start(text, text) to authenticated, service_role;
