-- Statlas Quiz : duels en différé entre joueurs de pays différents (21 déc. 2026, maquettes validées par Clem).
-- Une partie terminée devient un duel ouvert : le prochain joueur d'un autre pays reçoit les mêmes cinq questions.
-- Le second joueur voit, après chacune de ses réponses, ce que le premier avait répondu (drapeau sur sa réponse).
-- Règles validées : égalité au score départagée au temps total de réponse ; jamais contre un joueur de son propre pays ;
-- quand personne n'est disponible, un « joueur maison » clairement affiché comme tel, qui ne compte pour aucun pays.
-- Le classement des pays (quiz_country_stats) ne change pas : un duel ne compte que pour le joueur (quiz_duel_stats).

alter table public.quiz_games add column if not exists duel_id uuid;
alter table public.quiz_games add column if not exists total_ms int not null default 0;
-- Part de bonnes réponses par question, pour le niveau du joueur maison.
alter table public.quiz_questions add column if not exists shown bigint not null default 0;
alter table public.quiz_questions add column if not exists right_count bigint not null default 0;

create table if not exists public.quiz_duels (
  id uuid primary key default gen_random_uuid(),
  theme text,
  question_ids bigint[] not null,
  game_a uuid not null references public.quiz_games(id) on delete cascade,
  player_a uuid references auth.users(id) on delete set null,
  nat_a uuid not null,
  name_a text not null,
  score_a smallint not null,
  ms_a int not null,
  choices_a smallint[] not null,
  game_b uuid references public.quiz_games(id) on delete set null,
  player_b uuid references auth.users(id) on delete set null,
  nat_b uuid,
  name_b text,
  score_b smallint,
  ms_b int,
  choices_b smallint[],
  winner text check (winner in ('a', 'b', 'tie')),
  created_at timestamptz not null default now(),
  taken_at timestamptz,
  completed_at timestamptz
);
create index if not exists quiz_duels_open on public.quiz_duels (created_at) where game_b is null;
create index if not exists quiz_duels_stale on public.quiz_duels (taken_at) where completed_at is null and game_b is not null;
create index if not exists quiz_duels_a on public.quiz_duels (player_a, created_at desc);
create index if not exists quiz_duels_b on public.quiz_duels (player_b, completed_at desc);

-- Bilan d'un joueur contre les joueurs de chaque pays (la carte « You against the world »).
create table if not exists public.quiz_duel_stats (
  player_id uuid not null references auth.users(id) on delete cascade,
  opp_nat uuid not null,
  wins int not null default 0,
  losses int not null default 0,
  ties int not null default 0,
  primary key (player_id, opp_nat)
);

-- Comparaison avec le joueur maison : une seule par partie, jamais comptée pour un pays ni dans le bilan des duels.
create table if not exists public.quiz_house_results (
  game_id uuid primary key references public.quiz_games(id) on delete cascade,
  house_name text not null,
  house_score smallint not null,
  house_choices smallint[] not null,
  created_at timestamptz not null default now()
);

alter table public.quiz_duels enable row level security;
alter table public.quiz_duel_stats enable row level security;
alter table public.quiz_house_results enable row level security;
revoke all on public.quiz_duels, public.quiz_duel_stats, public.quiz_house_results from anon, authenticated;
grant all on public.quiz_duels, public.quiz_duel_stats, public.quiz_house_results to service_role;

-- Clôt un duel dont le second joueur a fini : vainqueur au score, puis au temps total ; bilan des deux joueurs.
create or replace function public.quiz_duel_complete(p_duel uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  d quiz_duels;
  gb quiz_games;
  v_win text;
begin
  select * into d from quiz_duels where id = p_duel and completed_at is null for update;
  if not found or d.game_b is null then return; end if;
  select * into gb from quiz_games where id = d.game_b;
  if not found or gb.finished_at is null then return; end if;
  v_win := case when gb.score > d.score_a then 'b' when gb.score < d.score_a then 'a'
                when gb.total_ms < d.ms_a then 'b' when gb.total_ms > d.ms_a then 'a' else 'tie' end;
  update quiz_duels set score_b = gb.score, ms_b = gb.total_ms, choices_b = gb.choices, winner = v_win, completed_at = now() where id = d.id;
  if d.player_a is not null then
    insert into quiz_duel_stats (player_id, opp_nat, wins, losses, ties)
    values (d.player_a, d.nat_b, (v_win = 'a')::int, (v_win = 'b')::int, (v_win = 'tie')::int)
    on conflict (player_id, opp_nat) do update set wins = quiz_duel_stats.wins + excluded.wins, losses = quiz_duel_stats.losses + excluded.losses, ties = quiz_duel_stats.ties + excluded.ties;
  end if;
  if d.player_b is not null then
    insert into quiz_duel_stats (player_id, opp_nat, wins, losses, ties)
    values (d.player_b, d.nat_a, (v_win = 'b')::int, (v_win = 'a')::int, (v_win = 'tie')::int)
    on conflict (player_id, opp_nat) do update set wins = quiz_duel_stats.wins + excluded.wins, losses = quiz_duel_stats.losses + excluded.losses, ties = quiz_duel_stats.ties + excluded.ties;
  end if;
end $$;

-- Solde une partie laissée en plan : les questions restantes comptent fausses, au temps maximal ; son duel est clos.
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
  for t in
    select q.theme, count(*)::int as n from unnest(g.question_ids[g.step + 1:]) as r(id) join quiz_questions q on q.id = r.id group by q.theme
  loop
    perform quiz_count(g.nationality_id, t.theme, t.n, 0, 0);
  end loop;
  perform quiz_count(g.nationality_id, 'all', v_left, 0, 1);
  update quiz_games set
    finished_at = now(),
    score = (select count(*) from unnest(g.correct) c where c),
    total_ms = g.total_ms + 15000 * v_left,
    choices = g.choices || array_fill(-1::smallint, array[v_left]),
    correct = g.correct || array_fill(false, array[v_left])
  where id = g.id;
  if g.duel_id is not null then perform quiz_duel_complete(g.duel_id); end if;
end $$;

-- Démarrer une partie. Nouveau : s'il existe un duel ouvert d'un joueur d'un autre pays, sur des questions que ce joueur
-- n'a pas vues, la partie reprend ces cinq questions ; sinon tirage sans redite, comme dans la migration 056.
create or replace function public.quiz_start(p_theme text default null)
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
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select nationality_id, username into v_nat, v_name from reader_profiles where id = v_uid;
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

  select coalesce(array_agg(distinct u.id), '{}') into v_seen
  from (select question_ids from quiz_games where player_id = v_uid order by started_at desc limit 80) past
  cross join lateral unnest(past.question_ids) as u(id);

  select * into v_duel from quiz_duels d
  where d.game_b is null and d.nat_a <> v_nat and d.player_a is distinct from v_uid
    and d.theme is not distinct from p_theme
    and not (d.question_ids && v_seen)
    and not exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active)
  order by d.created_at
  limit 1
  for update skip locked;

  if found then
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

  insert into quiz_games (player_id, nationality_id, theme, question_ids, duel_id)
  values (v_uid, v_nat, p_theme, v_ids, v_duel.id) returning id into v_game;
  if v_duel.id is not null then
    update quiz_duels set game_b = v_game, player_b = v_uid, nat_b = v_nat, name_b = v_name, taken_at = now() where id = v_duel.id;
  end if;

  return jsonb_build_object(
    'game_id', v_game,
    'seconds', 15,
    -- L'adversaire est annoncé (pseudo et pays), jamais ses réponses : elles arrivent une à une, après celles du joueur.
    'duel', case when v_duel.id is null then null else (
      select jsonb_build_object('opponent', jsonb_build_object('name', v_duel.name_a, 'country', e.name_default, 'iso', lower(e.iso_code)))
      from entities e where e.id = v_duel.nat_a) end,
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

-- Répondre à la question en cours. Nouveau : temps de réponse compté, réponse de l'adversaire renvoyée (second joueur),
-- et à la cinquième question le duel est clos (second joueur) ou ouvert aux autres pays (premier joueur).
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
  perform quiz_count(g.nationality_id, q.theme, 1, v_ok::int, 0);
  perform quiz_count(g.nationality_id, 'all', 1, v_ok::int, v_done::int);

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

    if g.duel_id is not null then
      perform quiz_duel_complete(g.duel_id);
      select * into d from quiz_duels where id = g.duel_id;
      v_out := v_out || jsonb_build_object('duel', (
        select jsonb_build_object(
          'status', 'done', 'id', d.id, 'you', d.score_b, 'them', d.score_a,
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

-- Mes duels : bilan, duels en attente, et les derniers duels terminés avec le détail question par question.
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
    'waiting', (select count(*) from mine where i_am_a and completed_at is null),
    'wins', coalesce((select sum(s.wins) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'losses', coalesce((select sum(s.losses) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'ties', coalesce((select sum(s.ties) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'duels', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', x.id, 'at', x.completed_at, 'theme', x.theme,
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

-- Ma carte : victoires et défaites contre les joueurs de chaque pays.
create or replace function public.get_my_duel_map()
returns table (iso text, country text, slug text, wins int, losses int, ties int)
language sql stable security definer set search_path = public as $$
  select lower(e.iso_code), e.name_default, e.slug, s.wins, s.losses, s.ties
  from quiz_duel_stats s join entities e on e.id = s.opp_nat
  where s.player_id = auth.uid()
  order by (s.wins - s.losses) desc, e.name_default
$$;

-- Joueur maison : pas une personne, et affiché comme tel. Son score est la moyenne des vrais joueurs sur ces cinq questions.
-- Il ne compte pour aucun pays, n'entre pas dans le bilan des duels, et la partie reste ouverte à un vrai adversaire.
create or replace function public.quiz_house_compare(p_game uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  g quiz_games;
  h quiz_house_results;
  v_names constant text[] := array['Atlas', 'Mercator', 'Meridian', 'Compass', 'Almanac', 'Gazetteer'];
  v_k int;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select * into g from quiz_games where id = p_game and player_id = v_uid;
  if not found then raise exception 'Game not found'; end if;
  if g.finished_at is null then raise exception 'Finish this game first'; end if;

  select * into h from quiz_house_results where game_id = g.id;
  if not found then
    -- Part de bonnes réponses de chaque question (une question peu jouée vaut une chance sur deux).
    select round(sum(case when q.shown >= 5 then q.right_count::numeric / q.shown else 0.5 end))::int into v_k
    from unnest(g.question_ids) as u(id) join quiz_questions q on q.id = u.id;
    insert into quiz_house_results (game_id, house_name, house_score, house_choices)
    select g.id, v_names[1 + (abs(hashtext(g.id::text)) % array_length(v_names, 1))], v_k,
           array_agg((case when z.rk <= v_k then z.correct_idx else (z.correct_idx + 1 + (abs(hashtext(g.id::text || z.n::text)) % 3)) % 4 end)::smallint order by z.n)
    from (
      select u.n, q.correct_idx,
             row_number() over (order by (case when q.shown >= 5 then q.right_count::numeric / q.shown else 0.5 end) desc, hashtext(g.id::text || q.id::text)) as rk
      from unnest(g.question_ids) with ordinality as u(id, n) join quiz_questions q on q.id = u.id
    ) z
    on conflict (game_id) do nothing;
    select * into h from quiz_house_results where game_id = g.id;
  end if;

  return jsonb_build_object(
    'house', true, 'name', h.house_name, 'you', g.score, 'them', h.house_score,
    'result', case when g.score > h.house_score then 'won' when g.score < h.house_score then 'lost' else 'tie' end,
    'choices', to_jsonb(h.house_choices));
end $$;

-- Droits : explicites, y compris pour la clé de service (voir migration 053).
revoke execute on function
  public.quiz_duel_complete(uuid), public.quiz_close_game(uuid), public.get_my_duels(int), public.get_my_duel_map(), public.quiz_house_compare(uuid)
  from public, anon, authenticated;
grant execute on function public.quiz_duel_complete(uuid), public.quiz_close_game(uuid) to service_role;
grant execute on function public.get_my_duels(int), public.get_my_duel_map(), public.quiz_house_compare(uuid) to authenticated, service_role;
