-- 082 : chiffres du jeu pour le Studio (vue « Metrics », maquette validée par Clem le 22 déc. 2026).
-- Confidentiel : seule la clé de service lit cette fonction, rien n'en sort sur le site public.
-- Les comptes d'équipe (is_staff) ne sont comptés nulle part. Les jours sont ceux de Paris.
-- p_days : 7, 30, ou vide pour « depuis le lancement ». Les deux courbes couvrent toujours les 14 derniers jours.
-- Non compté, faute de donnée fiable : la langue du jeu (pas enregistrée) et la façon de se connecter.

create index if not exists quiz_games_started_at on public.quiz_games (started_at);

create or replace function public.studio_quiz_metrics(p_days int default 30) returns jsonb
language sql stable security definer set search_path = public set statement_timeout = '20s' as $$
  with lim as (select case when p_days is null then '-infinity'::timestamptz else now() - make_interval(days => greatest(p_days, 1)) end as since),
  pl as (select p.id, p.nationality_id as nat, p.created_at, p.age_band from reader_profiles p where not p.is_staff),
  g as (select x.player_id, x.started_at, x.finished_at, x.practice, x.theme, (x.started_at at time zone 'Europe/Paris')::date as day
        from quiz_games x join pl on pl.id = x.player_id),
  per as (select player_id, count(distinct day) as days, max(started_at) as last_at,
                 count(*) filter (where finished_at is not null and not practice) as games
          from g group by player_id),
  d as (select x.* from quiz_duels x, lim where x.completed_at is not null and x.completed_at >= lim.since),
  links as (select x.id from quiz_duels x, lim where x.challenge_code is not null and x.created_at >= lim.since),
  nat as (
    select pl.nat,
           count(*) as players,
           count(*) filter (where per.last_at >= now() - interval '7 days') as active7,
           count(*) filter (where pl.created_at >= (select since from lim)) as fresh
    from pl left join per on per.player_id = pl.id group by pl.nat),
  natg as (select pl.nat, count(*) as games from g join pl on pl.id = g.player_id, lim
           where g.finished_at is not null and not g.practice and g.started_at >= lim.since group by pl.nat),
  days as (select generate_series((now() at time zone 'Europe/Paris')::date - 13, (now() at time zone 'Europe/Paris')::date, interval '1 day')::date as day)
  select jsonb_build_object(
    'days', p_days,
    'registered', (select count(*) from pl),
    'registered_new', (select count(*) from pl, lim where pl.created_at >= lim.since),
    'played', (select count(*) from per),
    'active7', (select count(*) from per where last_at >= now() - interval '7 days'),
    'active_yesterday', (select count(distinct player_id) from g where day = (now() at time zone 'Europe/Paris')::date - 1),
    'returned', (select count(*) from per where days >= 2),
    'games', (select count(*) from g, lim where g.finished_at is not null and not g.practice and g.started_at >= lim.since),
    'practice_games', (select count(*) from g, lim where g.finished_at is not null and g.practice and g.started_at >= lim.since),
    'game_players', (select count(distinct g.player_id) from g, lim where g.finished_at is not null and not g.practice and g.started_at >= lim.since),
    'duels', (select count(*) from d),
    'ties', (select count(*) from d where winner = 'tie'),
    'replays', (select count(*) from d where replay),
    'challenge_links', (select count(*) from links),
    'challenge_friends', (select count(*) from quiz_duels c join links on links.id = c.rematch_of where c.friendly),
    'countries', (select count(*) from nat),
    'countries_ranked', (select count(*) from get_quiz_ranking('all')),
    'daily', (select jsonb_agg(jsonb_build_object('day', days.day,
                 'games', (select count(*) from g where g.day = days.day and g.finished_at is not null and not g.practice),
                 'new', (select count(*) from pl where (pl.created_at at time zone 'Europe/Paris')::date = days.day)) order by days.day) from days),
    'by_country', coalesce((select jsonb_agg(jsonb_build_object('country', e.name_default, 'iso', lower(e.iso_code), 'players', nat.players, 'active7', nat.active7,
                 'games', coalesce(natg.games, 0), 'new', nat.fresh,
                 'answers', coalesce(cs.answers, 0), 'correct', coalesce(cs.correct, 0)) order by nat.players desc, e.name_default)
               from nat join entities e on e.id = nat.nat left join natg on natg.nat = nat.nat
               left join quiz_country_stats cs on cs.nationality_id = nat.nat and cs.theme = 'all'), '[]'::jsonb),
    'themes', coalesce((select jsonb_agg(jsonb_build_object('theme', t.theme, 'games', t.n) order by t.n desc, t.theme)
               from (select coalesce(g.theme, 'all') as theme, count(*) as n from g, lim
                     where g.finished_at is not null and not g.practice and g.started_at >= lim.since group by 1) t), '[]'::jsonb),
    'ages', coalesce((select jsonb_agg(jsonb_build_object('band', a.age_band, 'players', a.n) order by a.age_band)
               from (select age_band, count(*) as n from pl where age_band is not null group by 1) a), '[]'::jsonb),
    'age_missing', (select count(*) from pl where age_band is null))
$$;

revoke all on function public.studio_quiz_metrics(int) from public, anon, authenticated;
grant execute on function public.studio_quiz_metrics(int) to service_role;

select (select count(*) from pg_proc where proname = 'studio_quiz_metrics') as metrics_function,
       has_function_privilege('anon', 'public.studio_quiz_metrics(int)', 'execute') as open_to_public,
       (public.studio_quiz_metrics(30) ->> 'registered')::int as registered_players;
