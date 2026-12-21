-- 065 : remplace le tirage de la migration 064 (inutile de lancer la 064 si elle ne l'a pas été).
-- Parties « All themes » : cinq familles différentes ; une petite famille ne sort qu'une partie sur deux ;
-- pas de question déjà vue tant qu'il en reste, quitte à monter en difficulté ; une famille épuisée ne sort plus.

create or replace function public.quiz_family(p_kind text, p_theme text) returns text
language sql immutable as $$
  select case when p_kind in ('capital', 'capital_of') then 'capital' when p_kind = 'flag' then 'flag'
              when p_kind = 'text' then p_theme else 'stat:' || p_theme end
$$;
revoke execute on function public.quiz_family(text, text) from public, anon;
grant execute on function public.quiz_family(text, text) to authenticated, service_role;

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
  v_slot int;
  v_pick bigint;
  v_fam text;
  v_fams text[] := '{}';
  v_done text[];
  v_skip text[];
  v_forced text[];
  v_nfam int;
  v_small constant int := 150;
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
  from (select question_ids from quiz_games where player_id = v_uid order by started_at desc limit 400) past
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
    if p_theme is null then
      -- « All themes » : cinq familles différentes dans une partie (un drapeau, une capitale, une date, un lieu, une statistique…),
      -- avec le dosage 2 faciles, 2 moyennes, 1 difficile. Règles de Clem (21 déc. 2026) :
      -- une petite famille (moins de 150 questions) ne sort qu'une partie sur deux, pour ne pas s'user trop vite ;
      -- une famille dont le joueur a vu toutes les questions ne sort plus ; dans une famille, on ne repose pas une question
      -- déjà vue : s'il n'en reste pas au niveau voulu, on prend une question plus difficile.
      select coalesce(array_agg(z.fam) filter (where z.unseen = 0), '{}'),
             coalesce(array_agg(z.fam) filter (where z.unseen > 0 and z.n < v_small and z.coin < 0.5), '{}'),
             coalesce(array_agg(z.fam) filter (where z.unseen > 0 and z.n < v_small and z.coin >= 0.5), '{}'),
             count(*)
      into v_done, v_skip, v_forced, v_nfam
      from (
        select quiz_family(q.kind, q.theme) as fam, count(*) as n, count(*) filter (where q.id <> all (v_seen)) as unseen, random() as coin
        from quiz_questions q where q.active group by 1
      ) z;
      if v_nfam - cardinality(v_done) - cardinality(v_skip) < 5 then v_skip := '{}'; end if;
      v_fams := v_done || v_skip;
      v_ids := '{}';
      foreach v_slot in array array[1, 1, 2, 2, 3] loop
        v_pick := null;
        with c as (
          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, quiz_family(q.kind, q.theme) as fam
          from quiz_questions q where q.active and q.id <> all (v_ids)
        ), f as (
          select c.fam from c where c.fam <> all (v_fams)
          group by c.fam
          order by (not bool_or(c.lvl = v_slot and not c.was_seen)), (c.fam <> all (v_forced)), (not bool_or(not c.was_seen)), random() limit 1
        )
        select c.id, c.fam into v_pick, v_fam from c join f on f.fam = c.fam
        order by c.was_seen, (c.lvl <> v_slot), (c.lvl < v_slot), random() limit 1;
        if v_pick is null then
          select q.id, 'any' into v_pick, v_fam from quiz_questions q
          where q.active and q.id <> all (v_ids)
          order by (q.id = any (v_seen)), (quiz_family(q.kind, q.theme) = any (v_fams || v_done)), (q.difficulty <> v_slot), random() limit 1;
        end if;
        exit when v_pick is null;
        v_ids := v_ids || v_pick;
        v_fams := v_fams || v_fam;
      end loop;
      select array_agg(q.id order by q.difficulty, random()) into v_ids from quiz_questions q where q.id = any (v_ids);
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
        'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt, 'i18n', q.i18n,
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
