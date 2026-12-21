-- Statlas Quiz : rediffusion d'une vraie partie (21 déc. 2026, demande de Clem pour le lancement).
-- Quand aucun duel n'est en attente, le joueur affronte une vraie partie déjà jouée par un joueur d'un autre pays.
-- Les réponses sont réelles et l'écran l'annonce (« Replay ») : ce n'est ni un bot ni un faux joueur.
-- Une même partie peut ainsi accueillir plusieurs nouveaux joueurs ; elle ne compte qu'une fois pour son auteur.
alter table public.quiz_duels add column if not exists replay boolean not null default false;

-- Compte de l'équipe (décision de Clem, 21 déc. 2026) : le propriétaire joue pour de vrai et ses parties servent d'adversaire
-- aux autres joueurs, mais elles ne comptent pas pour le classement de son pays. Le lecteur ne peut pas écrire cette case
-- lui-même (droits par colonne de la migration 049) : elle se pose à la main, par un bloc SQL.
alter table public.reader_profiles add column if not exists is_staff boolean not null default false;
alter table public.quiz_games add column if not exists uncounted boolean not null default false;

create or replace function public.quiz_close_game(p_game uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  g quiz_games;
  t record;
  v_left int;
begin
  select * into g from quiz_games where id = p_game and finished_at is null for update;
  if not found then return; end if;
  v_left := coalesce(array_length(g.question_ids, 1), 0) - g.step;
  if not g.practice and not g.uncounted then
    for t in
      select q.theme, count(*)::int as n from unnest(g.question_ids[g.step + 1:]) as r(id) join quiz_questions q on q.id = r.id group by q.theme
    loop
      perform quiz_count(g.nationality_id, t.theme, t.n, 0, 0);
    end loop;
    perform quiz_count(g.nationality_id, 'all', v_left, 0, 1);
  end if;
  update quiz_games set
    finished_at = now(),
    score = (select count(*) from unnest(g.correct) c where c),
    total_ms = g.total_ms + 15000 * v_left,
    choices = g.choices || array_fill(-1::smallint, array[v_left]),
    correct = g.correct || array_fill(false, array[v_left])
  where id = g.id;
  if g.duel_id is not null then perform quiz_duel_complete(g.duel_id); end if;
end $$;

-- Sans effet si la migration 060 est passée ; nécessaire si ses blocs 3 à 5 n'ont pas été lancés (ce fichier les remplace).
drop function if exists public.quiz_start(text);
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
    with cand as (
      select q.id, coalesce(q.indicator_slug, q.kind || ':' || q.prompt) as grp, (q.id = any (v_seen)) as was_seen, random() as r
      from quiz_questions q
      where q.active and (p_theme is null or q.theme = p_theme)
    ), ranked as (
      select c.*, row_number() over (partition by c.grp order by c.was_seen, c.r) as k from cand c
    )
    select array_agg(x.id) into v_ids from (
      select id from ranked order by (k > 1), was_seen, r limit 5
    ) x;
    select array_agg(m.id order by random()) into v_ids from unnest(v_ids) as m(id);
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

create or replace function public.quiz_answer(p_game uuid, p_choice int default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  g quiz_games;
  q quiz_questions;
  d quiz_duels;
  v_late boolean;
  v_ok boolean;
  v_done boolean;
  v_ms int;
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
  v_ms := case when v_late or p_choice is null then 15000
               else least(15000, greatest(0, (extract(epoch from now() - g.step_started_at) * 1000)::int)) end;

  update quiz_games set
    choices = choices || (case when v_late or p_choice is null or p_choice not between 0 and 3 then -1 else p_choice end)::smallint,
    correct = correct || v_ok,
    step = step + 1,
    total_ms = total_ms + v_ms,
    -- la question suivante ne s'affiche qu'après l'écran de réponse (environ 3 secondes)
    step_started_at = now() + interval '4 seconds',
    finished_at = case when v_done then now() end,
    score = case when v_done then (select count(*) from unnest(g.correct || v_ok) c where c) end
  where id = g.id
  returning * into g;

  update quiz_questions set shown = shown + 1, right_count = right_count + v_ok::int where id = q.id;
  -- Une partie contre un bot est un entraînement : elle ne compte pour aucun pays.
  if not g.practice and not g.uncounted then
    perform quiz_count(g.nationality_id, q.theme, 1, v_ok::int, 0);
    perform quiz_count(g.nationality_id, 'all', 1, v_ok::int, v_done::int);
  end if;

  v_out := jsonb_build_object(
    'step', g.step, 'is_correct', v_ok, 'timed_out', v_late, 'correct_idx', q.correct_idx,
    'options', q.options, 'unit', q.unit, 'source', q.source, 'year', q.data_year, 'indicator', q.indicator_slug,
    'finished', v_done);

  -- Second joueur d'un duel : la réponse du premier à cette question, maintenant que la sienne est enregistrée.
  if g.duel_id is not null then
    select * into d from quiz_duels where id = g.duel_id;
    if found and d.game_b = g.id then
      v_out := v_out || jsonb_build_object(
        'opponent_choice', d.choices_a[g.step],
        'opponent_score', (select count(*) from generate_series(1, g.step) i join quiz_questions x on x.id = d.question_ids[i] where d.choices_a[i] = x.correct_idx));
    end if;
  end if;

  if g.bot_id is not null then
    v_out := v_out || jsonb_build_object(
      'opponent_choice', g.bot_choices[g.step],
      'opponent_score', (select count(*) from generate_series(1, g.step) i join quiz_questions x on x.id = g.question_ids[i] where g.bot_choices[i] = x.correct_idx));
  end if;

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

    if g.bot_id is not null then
      -- Contre un bot : même règle que contre un joueur (score, puis temps total), mais rien n'est inscrit nulle part.
      v_out := v_out || jsonb_build_object('duel', (
        select jsonb_build_object(
          'status', 'done', 'bot', true, 'level', b.level, 'you', g.score, 'them', z.s,
          'result', case when g.score > z.s then 'won' when g.score < z.s then 'lost' when g.total_ms < g.bot_ms then 'won' when g.total_ms > g.bot_ms then 'lost' else 'tie' end,
          'by_time', g.score = z.s and g.total_ms <> g.bot_ms,
          'opponent', jsonb_build_object('name', b.name, 'country', e.name_default, 'iso', lower(e.iso_code)))
        from quiz_bots b join entities e on e.id = b.nat,
             lateral (select count(*)::int as s from generate_series(1, 5) i join quiz_questions x on x.id = g.question_ids[i] where g.bot_choices[i] = x.correct_idx) z
        where b.id = g.bot_id));
    elsif g.duel_id is not null then
      perform quiz_duel_complete(g.duel_id);
      select * into d from quiz_duels where id = g.duel_id;
      v_out := v_out || jsonb_build_object('duel', (
        select jsonb_build_object(
          'status', 'done', 'id', d.id, 'replay', d.replay, 'you', d.score_b, 'them', d.score_a,
          'result', case d.winner when 'b' then 'won' when 'a' then 'lost' else 'tie' end,
          'by_time', d.score_a = d.score_b and d.winner <> 'tie',
          'opponent', jsonb_build_object('name', d.name_a, 'country', e.name_default, 'iso', lower(e.iso_code)))
        from entities e where e.id = d.nat_a));
    else
      -- Premier joueur : sa partie devient un duel ouvert aux joueurs des autres pays.
      insert into quiz_duels (theme, question_ids, game_a, player_a, nat_a, name_a, score_a, ms_a, choices_a)
      select g.theme, g.question_ids, g.id, g.player_id, g.nationality_id, p.username, g.score, g.total_ms, g.choices
      from reader_profiles p where p.id = v_uid
      returning * into d;
      update quiz_games set duel_id = d.id where id = g.id;
      v_out := v_out || jsonb_build_object('duel', jsonb_build_object('status', 'waiting', 'id', d.id));
    end if;
  end if;
  return v_out;
end $$;

create or replace function public.get_my_duels(p_limit int default 20)
returns jsonb language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as id),
  mine as (
    select d.*, (d.player_a = me.id) as i_am_a
    from quiz_duels d, me
    where me.id is not null and (d.player_a = me.id or d.player_b = me.id)
  ),
  done as (
    select * from mine where completed_at is not null order by completed_at desc limit least(greatest(coalesce(p_limit, 20), 1), 50)
  )
  select jsonb_build_object(
    'games', (select count(*) from quiz_games g, me where g.player_id = me.id),
    'waiting', (select count(*) from mine where i_am_a and completed_at is null),
    'wins', coalesce((select sum(s.wins) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'losses', coalesce((select sum(s.losses) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'ties', coalesce((select sum(s.ties) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'duels', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', x.id, 'at', x.completed_at, 'theme', x.theme, 'replay', x.replay,
        'result', case when x.winner = 'tie' then 'tie' when (x.winner = 'a') = x.i_am_a then 'won' else 'lost' end,
        'by_time', x.score_a = x.score_b and x.winner <> 'tie',
        'you', case when x.i_am_a then x.score_a else x.score_b end,
        'them', case when x.i_am_a then x.score_b else x.score_a end,
        'opponent', jsonb_build_object('name', case when x.i_am_a then x.name_b else x.name_a end, 'country', e.name_default, 'iso', lower(e.iso_code)),
        'questions', (
          select jsonb_agg(jsonb_build_object(
            'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt, 'correct_idx', q.correct_idx,
            'options', (select jsonb_agg(jsonb_build_object('label', o -> 'label', 'iso', o -> 'iso') order by n) from jsonb_array_elements(q.options) with ordinality as oo(o, n)),
            'you', case when x.i_am_a then x.choices_a[u.n] else x.choices_b[u.n] end,
            'them', case when x.i_am_a then x.choices_b[u.n] else x.choices_a[u.n] end) order by u.n)
          from unnest(x.question_ids) with ordinality as u(id, n) join quiz_questions q on q.id = u.id)
      ) order by x.completed_at desc)
      from done x join entities e on e.id = case when x.i_am_a then x.nat_b else x.nat_a end
    ), '[]'::jsonb))
$$;

revoke execute on function public.quiz_start(text, text) from public, anon;
grant execute on function public.quiz_start(text, text) to authenticated, service_role;
