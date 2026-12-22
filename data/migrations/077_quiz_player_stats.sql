-- 077 : fiche de statistiques du joueur (demande de Clem, maquette validée le 22 déc. 2026) : parties, duels gagnés,
-- bonnes réponses, points par partie, série de victoires, classement, bonne réponse la plus rapide, pays battus,
-- meilleur bilan, adversaire le plus coriace, dix dernières parties.
-- Deux choses nouvelles sont enregistrées à partir de maintenant :
--   * la bonne réponse la plus rapide (la base ne gardait que le temps total d'une partie : pas de rattrapage possible) ;
--   * un classement de type Elo : 1000 au départ, K = 32, mis à jour à la fin de chaque duel contre un vrai joueur.
--     Décisions de Clem : les bots ne comptent pas ; une rediffusion compte pour celui qui la joue (contre le classement
--     actuel de l'auteur de la partie), pas pour l'auteur. Les duels déjà terminés sont repris dans l'ordre.
-- Le reste est calculé à la lecture à partir de ce qui existe déjà. Aucun appel de plus : tout voyage dans get_my_quiz_score.

alter table public.quiz_player_stats add column if not exists fastest_ms int;
alter table public.quiz_player_stats add column if not exists rating int not null default 1000;
alter table public.quiz_player_stats add column if not exists best_rating int;
alter table public.quiz_player_stats add column if not exists rated int not null default 0;
alter table public.quiz_player_stats add column if not exists duel_streak int not null default 0;
alter table public.quiz_player_stats add column if not exists best_duel_streak int not null default 0;

-- Bonne réponse la plus rapide : à chaque réponse, le temps ajouté au total de la partie est celui de cette réponse.
create or replace function public.quiz_games_fastest() returns trigger language plpgsql security definer set search_path = public as $$
declare v_ms int;
begin
  if new.step = old.step + 1 and not new.practice and new.player_id is not null and coalesce(new.correct[new.step], false) then
    v_ms := new.total_ms - old.total_ms;
    if v_ms > 0 then
      insert into quiz_player_stats (player_id, theme, fastest_ms) values (new.player_id, 'all', v_ms)
      on conflict (player_id, theme) do update set fastest_ms = least(coalesce(quiz_player_stats.fastest_ms, excluded.fastest_ms), excluded.fastest_ms);
    end if;
  end if;
  return null;
end $$;
drop trigger if exists quiz_games_fastest on public.quiz_games;
create trigger quiz_games_fastest after update on public.quiz_games for each row execute function public.quiz_games_fastest();

-- Classement et série de victoires d'un joueur après un duel. p_score : 1 gagné, 0 perdu, 0.5 égalité.
create or replace function public.quiz_rate_player(p_player uuid, p_opp_rating int, p_score numeric)
returns void language plpgsql security definer set search_path = public as $$
declare v_r int; v_new int;
begin
  if p_player is null then return; end if;
  insert into quiz_player_stats (player_id, theme) values (p_player, 'all') on conflict (player_id, theme) do nothing;
  select rating into v_r from quiz_player_stats where player_id = p_player and theme = 'all' for update;
  v_new := v_r + round(32 * (p_score - 1 / (1 + power(10::numeric, (p_opp_rating - v_r) / 400.0))))::int;
  update quiz_player_stats set
    rating = v_new, best_rating = greatest(coalesce(best_rating, 1000), v_new), rated = rated + 1,
    duel_streak = case when p_score = 1 then duel_streak + 1 else 0 end,
    best_duel_streak = greatest(best_duel_streak, case when p_score = 1 then duel_streak + 1 else 0 end)
  where player_id = p_player and theme = 'all';
end $$;

create or replace function public.quiz_duel_rate(d public.quiz_duels)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_a uuid := coalesce(d.player_a, (select g.player_id from quiz_games g where g.id = d.game_a));
  v_ra int; v_rb int; v_sb numeric;
begin
  if d.completed_at is null or d.winner is null or d.player_b is null then return; end if;
  v_ra := coalesce((select rating from quiz_player_stats where player_id = v_a and theme = 'all'), 1000);
  v_rb := coalesce((select rating from quiz_player_stats where player_id = d.player_b and theme = 'all'), 1000);
  v_sb := case d.winner when 'b' then 1 when 'a' then 0 else 0.5 end;
  perform quiz_rate_player(d.player_b, v_ra, v_sb);
  -- L'auteur d'une partie rediffusée a déjà eu son vrai duel : son classement ne bouge pas une seconde fois.
  if not d.replay and d.player_a is not null then perform quiz_rate_player(d.player_a, v_rb, 1 - v_sb); end if;
end $$;

create or replace function public.quiz_duels_rate() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.completed_at is null and new.completed_at is not null then perform quiz_duel_rate(new); end if;
  return null;
end $$;
drop trigger if exists quiz_duels_rate on public.quiz_duels;
create trigger quiz_duels_rate after update on public.quiz_duels for each row execute function public.quiz_duels_rate();

-- Reprise des duels déjà terminés, dans l'ordre, une seule fois.
do $do$
declare d public.quiz_duels;
begin
  if exists (select 1 from public.quiz_player_stats where rated > 0) then return; end if;
  for d in select * from public.quiz_duels where completed_at is not null order by completed_at, id loop
    perform public.quiz_duel_rate(d);
  end loop;
end $do$;

-- La fiche du joueur connecté.
create or replace function public.quiz_my_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as id),
  t as (select s.* from quiz_player_stats s, me where s.player_id = me.id and s.theme = 'all'),
  dz as (
    select s.opp_nat, s.wins, s.losses, s.ties, s.wins + s.losses + s.ties as n,
           (s.wins + 0.5 * s.ties) / nullif(s.wins + s.losses + s.ties, 0) as share
    from quiz_duel_stats s, me where s.player_id = me.id and s.wins + s.losses + s.ties > 0),
  tot as (select coalesce(sum(wins), 0) as w, coalesce(sum(losses), 0) as l, coalesce(sum(ties), 0) as ti from dz),
  -- Meilleur bilan et adversaire le plus coriace : parmi les pays affrontés au moins deux fois, s'il y en a.
  pool as (select * from dz where n >= case when exists (select 1 from dz where n >= 2) then 2 else 1 end),
  -- Un pays contre lequel on perd plus qu'on ne gagne n'est pas un « meilleur bilan » ; un pays toujours battu n'est pas « coriace ».
  best as (select * from pool where share >= 0.5 order by share desc, n desc, opp_nat limit 1),
  hard as (select * from pool where share < 1 and opp_nat not in (select opp_nat from best) order by share, n desc, opp_nat limit 1),
  card as (
    select 'best' as k, b.*, e.name_default, lower(e.iso_code) as iso from best b join entities e on e.id = b.opp_nat
    union all select 'hard', h.*, e.name_default, lower(e.iso_code) from hard h join entities e on e.id = h.opp_nat)
  select case when (select id from me) is null or not exists (select 1 from t) then null else (
    select jsonb_build_object(
      'games', t.games, 'answers', t.answers, 'correct', t.correct,
      'points', t.points, 'points_max', t.points_max,
      'wins', tot.w, 'losses', tot.l, 'ties', tot.ti,
      'streak', t.duel_streak, 'best_streak', t.best_duel_streak,
      'rating', case when t.rated > 0 then t.rating end, 'best_rating', case when t.rated > 0 then t.best_rating end, 'rated', t.rated,
      'fastest_ms', t.fastest_ms,
      'beaten', (select count(*) from dz where wins > 0), 'played', (select count(*) from dz),
      'best', (select jsonb_build_object('country', c.name_default, 'iso', c.iso, 'wins', c.wins, 'losses', c.losses, 'ties', c.ties, 'pct', round(100 * c.share)) from card c where c.k = 'best'),
      'toughest', (select jsonb_build_object('country', c.name_default, 'iso', c.iso, 'wins', c.wins, 'losses', c.losses, 'ties', c.ties, 'pct', round(100 * c.share)) from card c where c.k = 'hard'),
      'last', coalesce((
        select jsonb_agg(x.r order by x.at desc) from (
          select d.completed_at as at, case when d.winner = 'tie' then 'tie' when (d.winner = 'a') = (d.player_a = me.id) then 'won' else 'lost' end as r
          from quiz_duels d, me where (d.player_a = me.id or d.player_b = me.id) and d.completed_at is not null
          order by d.completed_at desc limit 10) x), '[]'::jsonb))
    from t, tot) end
$$;

do $do$
declare
  src text := pg_get_functiondef('public.get_my_quiz_score(uuid)'::regprocedure);
  a constant text := E'    ''themes'', coalesce((';
begin
  if position('quiz_my_stats' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 then
    raise exception 'get_my_quiz_score is not the expected version. Nothing was changed.';
  end if;
  execute replace(src, a, E'    ''stats'', public.quiz_my_stats(),\n' || a);
end $do$;

-- Le classement ne se change que par les déclencheurs : un joueur ne peut pas appeler ces fonctions lui-même.
revoke all on function public.quiz_games_fastest(), public.quiz_rate_player(uuid, int, numeric), public.quiz_duel_rate(public.quiz_duels), public.quiz_duels_rate(), public.quiz_my_stats() from public, anon, authenticated;
grant execute on function public.quiz_games_fastest(), public.quiz_rate_player(uuid, int, numeric), public.quiz_duel_rate(public.quiz_duels), public.quiz_duels_rate() to service_role;
grant execute on function public.quiz_my_stats() to authenticated, service_role;

select (select count(*) from information_schema.columns where table_name = 'quiz_player_stats' and column_name in ('fastest_ms', 'rating', 'best_rating', 'rated', 'duel_streak', 'best_duel_streak')) as new_columns,
       (select count(*) from pg_trigger where tgname in ('quiz_games_fastest', 'quiz_duels_rate')) as triggers,
       (pg_get_functiondef('public.get_my_quiz_score(uuid)'::regprocedure) like '%quiz_my_stats%') as score_ready,
       (select count(*) from public.quiz_player_stats where rated > 0) as players_rated;
