-- 083 : tenue en charge et garde-fous (audit du 22 déc. 2026, décisions de Clem).
-- 1. Fonctions d'import et de recalcul de Statlas : elles étaient appelables avec la clé publique du site. Fermées.
-- 2. Classement des joueurs : recalculé une fois par heure dans une table (décision de Clem), au lieu d'être
--    recalculé à chaque fin de partie (0,9 s par appel avec 200 000 joueurs classés, mesuré sur une copie).
-- 3. « Vous faites mieux que X % des joueurs » : lu dans un relevé horaire, plus de parcours de tous les joueurs.
-- 4. Nationalité verrouillée après la première partie comptée (décision de Clem) ; pseudos réservés.
-- 5. Une réponse envoyée avant l'affichage de la question ne gagne plus de temps.
-- Relançable sans dégât.

-- 1 ------------------------------------------------------------------------------------------------------------
do $do$
declare r record;
begin
  for r in select p.oid::regprocedure as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('import_imf_weo', 'import_psv', 'import_psv_at', 'import_translations', 'import_worldbank', 'import_worldbank_aggregates', 'refresh_statlas')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', r.f);
    execute format('grant execute on function %s to service_role', r.f);
  end loop;
end $do$;

-- 2 ------------------------------------------------------------------------------------------------------------
create table if not exists public.quiz_board (
  player_id uuid primary key references public.reader_profiles(id) on delete cascade,
  username text not null, nat uuid not null, iso text, country text,
  rating int not null, duels int not null, accuracy int,
  world_rank bigint not null, nat_rank bigint not null, nat_players bigint not null
);
create index if not exists quiz_board_world on public.quiz_board (world_rank, duels desc, username);
create index if not exists quiz_board_home on public.quiz_board (nat, nat_rank, duels desc, username);
create index if not exists quiz_board_rating on public.quiz_board (rating);
create index if not exists quiz_board_nat_rating on public.quiz_board (nat, rating);

-- Une seule ligne : l'heure du dernier calcul, le nombre de joueurs classés, et le relevé des taux de réussite
-- (share_below[i] = nombre de joueurs dont le taux, en millièmes, est inférieur à i - 1 ; 1 001 cases).
create table if not exists public.quiz_board_meta (
  id boolean primary key default true check (id),
  refreshed_at timestamptz not null default '-infinity',
  players bigint not null default 0,
  share_players bigint not null default 0,
  share_below bigint[] not null default '{}'
);
insert into public.quiz_board_meta (id) values (true) on conflict do nothing;

alter table public.quiz_board enable row level security;
alter table public.quiz_board_meta enable row level security;
revoke all on public.quiz_board, public.quiz_board_meta from public, anon, authenticated;
grant all on public.quiz_board, public.quiz_board_meta to service_role;

-- Recalcul complet, au plus une fois par heure (ou tout de suite avec p_force). Un seul à la fois.
create or replace function public.quiz_board_refresh(p_force boolean default false) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not p_force and (select refreshed_at from quiz_board_meta) > now() - interval '1 hour' then return false; end if;
  if not pg_try_advisory_xact_lock(8306001) then return false; end if;
  if not p_force and (select refreshed_at from quiz_board_meta) > now() - interval '1 hour' then return false; end if;

  delete from quiz_board;
  insert into quiz_board (player_id, username, nat, iso, country, rating, duels, accuracy, world_rank, nat_rank, nat_players)
  select b.player_id, b.username, b.nat, b.iso, b.country, b.rating, b.duels, b.accuracy, b.world_rank, b.nat_rank, count(*) over (partition by b.nat)
  from quiz_board_rows() b;

  update quiz_board_meta set
    refreshed_at = now(),
    players = (select count(*) from quiz_board),
    share_players = h.n,
    share_below = h.below
  from (
    with c as materialized (
      select least(1000, greatest(0, floor(1000 * quiz_share(x.points, x.points_max, x.correct, x.answers))::int)) as k, count(*) as n
      from quiz_player_stats x where x.theme = 'all' and x.answers >= 50 group by 1),
    cum as (select i, coalesce(sum(c.n), 0)::bigint as below from generate_series(0, 1000) i left join c on c.k < i group by i)
    select (select coalesce(sum(n), 0) from c)::bigint as n, (select array_agg(below order by i) from cum) as below
  ) h;
  return true;
end $$;

-- Le recalcul part quand un duel se termine (c'est le seul moment où un classement bouge) et que l'heure est passée.
create or replace function public.quiz_duels_board() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform quiz_board_refresh(false);
  return null;
end $$;
drop trigger if exists quiz_duels_board on public.quiz_duels;
create trigger quiz_duels_board after update on public.quiz_duels for each row
  when (new.completed_at is not null and old.completed_at is null) execute function public.quiz_duels_board();

-- Classement mondial, public : lu dans la table.
create or replace function public.get_quiz_top_players(p_limit int default 50)
returns table (rank bigint, username text, iso text, country text, rating int, duels int, accuracy int)
language sql stable security definer set search_path = public as $$
  select b.world_rank, b.username, b.iso, b.country, b.rating, b.duels, b.accuracy
  from quiz_board b
  order by b.world_rank, b.duels desc, b.username
  limit least(greatest(coalesce(p_limit, 50), 1), 100)
$$;

-- Pour le joueur connecté. Son classement et son nombre de duels sont à jour ; sa place est celle du dernier calcul.
-- Un joueur entré au classement depuis le dernier calcul reçoit une place estimée par simple comptage.
create or replace function public.quiz_my_board()
returns jsonb language sql stable security definer set search_path = public as $$
  with me as (select p.id, p.username, p.nationality_id as nat, p.is_staff, lower(e.iso_code) as iso, e.name_default as country
              from reader_profiles p join entities e on e.id = p.nationality_id where p.id = auth.uid()),
  st as (select s.rating, s.rated, case when s.answers > 0 then round(100.0 * s.correct / s.answers)::int end as accuracy
         from quiz_player_stats s, me where s.player_id = me.id and s.theme = 'all'),
  mine as (select b.* from quiz_board b, me where b.player_id = me.id),
  ok as (select coalesce((select rated from st), 0) >= 10 and not coalesce((select is_staff from me), false) as ranked)
  select case when not exists (select 1 from me) then null else (
    select jsonb_build_object(
      'username', me.username, 'iso', me.iso, 'country', me.country,
      'rated', coalesce((select rated from st), 0),
      'needed', 10,
      'hidden', me.is_staff,
      'rating', case when (select ranked from ok) then (select rating from st) end,
      'accuracy', case when (select ranked from ok) then (select accuracy from st) end,
      'world_rank', case when not (select ranked from ok) then null
                         else coalesce((select world_rank from mine), 1 + (select count(*) from quiz_board b where b.rating > (select rating from st))) end,
      'world_players', greatest((select players from quiz_board_meta), case when (select ranked from ok) then 1 else 0 end),
      'country_rank', case when not (select ranked from ok) then null
                           else coalesce((select nat_rank from mine), 1 + (select count(*) from quiz_board b where b.nat = me.nat and b.rating > (select rating from st))) end,
      'country_players', greatest(coalesce((select b.nat_players from quiz_board b where b.nat = me.nat limit 1), 0), case when (select ranked from ok) then 1 else 0 end),
      'home', coalesce((select jsonb_agg(jsonb_build_object('rank', h.nat_rank, 'username', h.username, 'rating', h.rating, 'duels', h.duels, 'accuracy', h.accuracy, 'me', h.player_id = me.id)
                                         order by h.nat_rank, h.duels desc, h.username)
                        from (select * from quiz_board b where b.nat = me.nat order by b.nat_rank, b.duels desc, b.username limit 10) h), '[]'::jsonb))
    from me) end
$$;

-- 3 ------------------------------------------------------------------------------------------------------------
do $do$
declare
  src text := pg_get_functiondef('public.get_my_quiz_score(uuid)'::regprocedure);
  new text;
begin
  if position('share_below' in src) > 0 then return; end if;
  new := regexp_replace(src,
    'ranked as \(.*?from quiz_player_stats s where s\.theme = ''all'' and s\.answers >= 50\s*\)',
    E'ranked as (\n    select m.share_players as n,\n           coalesce(m.share_below[1 + least(1000, greatest(0, floor(1000 * (select quiz_share(t.points, t.points_max, t.correct, t.answers) from tot t))::int))], 0) as below\n    from quiz_board_meta m\n  )');
  if new = src or position('share_below' in new) = 0 or position('from quiz_player_stats s where s.theme = ''all'' and s.answers >= 50' in new) > 0 then
    raise exception 'get_my_quiz_score is not the expected version. Nothing was changed.';
  end if;
  execute new;
end $do$;

-- 5 ------------------------------------------------------------------------------------------------------------
do $do$
declare
  src text := pg_get_functiondef('public.quiz_answer(uuid, integer, integer)'::regprocedure);
  a constant text := 'else least(15000, greatest(0, (extract(epoch from now() - g.step_started_at) * 1000)::int)) end;';
begin
  if position('before the question was shown' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 then
    raise exception 'quiz_answer is not the expected version. Nothing was changed.';
  end if;
  execute replace(src, a,
    E'-- before the question was shown: no time is gained (a script answering during the result screen)\n'
    || E'               when now() < g.step_started_at - interval ''1500 milliseconds'' then 15000\n'
    || E'               else least(15000, greatest(300, (extract(epoch from now() - g.step_started_at) * 1000)::int)) end;');
end $do$;

-- 4 ------------------------------------------------------------------------------------------------------------
-- Ne s'applique qu'aux lecteurs connectés : l'éditeur SQL et la clé de service (Clem) peuvent toujours corriger un profil.
create or replace function public.reader_profiles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'UPDATE' and new.nationality_id is distinct from old.nationality_id
     and exists (select 1 from quiz_games g where g.player_id = old.id and g.finished_at is not null and not g.practice) then
    raise exception 'Your nationality can no longer be changed once you have played. Write to us if it is wrong.' using errcode = 'P0001';
  end if;
  if (tg_op = 'INSERT' or new.username is distinct from old.username)
     and (new.username ~* '(statlas|admin|moderat|official|support|gazette|know.?the.?world)'
          or lower(new.username) in ('atlas', 'mercator', 'meridian', 'compass', 'almanac', 'gazetteer', 'bot', 'system', 'staff', 'team')) then
    raise exception 'This username is reserved. Choose another one.' using errcode = 'P0002';
  end if;
  return new;
end $$;
drop trigger if exists reader_profiles_guard on public.reader_profiles;
create trigger reader_profiles_guard before insert or update on public.reader_profiles for each row execute function public.reader_profiles_guard();

revoke all on function public.quiz_board_refresh(boolean), public.quiz_duels_board(), public.reader_profiles_guard(), public.quiz_my_board(), public.get_quiz_top_players(int) from public, anon, authenticated;
grant execute on function public.quiz_board_refresh(boolean), public.quiz_duels_board(), public.reader_profiles_guard() to service_role;
grant execute on function public.get_quiz_top_players(int) to anon, authenticated, service_role;
grant execute on function public.quiz_my_board() to authenticated, service_role;

select public.quiz_board_refresh(true);

select (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname ~ '^(import_|refresh_statlas)'
          and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))) as import_functions_still_open,
       (select refreshed_at > now() - interval '1 minute' from public.quiz_board_meta) as board_computed,
       (pg_get_functiondef('public.get_my_quiz_score(uuid)'::regprocedure) like '%share_below%') as score_ready,
       (pg_get_functiondef('public.quiz_answer(uuid, integer, integer)'::regprocedure) like '%before the question was shown%') as answer_ready,
       (select count(*) from pg_trigger where tgname in ('reader_profiles_guard', 'quiz_duels_board') and not tgisinternal) as guards;
