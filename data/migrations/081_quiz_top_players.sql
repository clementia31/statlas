-- 081 : classement des meilleurs joueurs (maquette validée par Clem le 22 déc. 2026).
-- Décisions de Clem : les pseudos deviennent publics (pseudo, pays, classement, nombre de duels, taux de bonnes réponses : rien d'autre) ;
-- un joueur entre au classement après 10 duels classés ; « national » = le classement de son propre pays.
-- Le classement mondial est lu avec la page (gardé une heure). La place du joueur et le classement de son pays
-- voyagent dans get_my_quiz_score (clé « board ») : aucun appel de plus.
-- Jamais montrés : les comptes « is_staff » (retirés des classements) et les comptes supprimés.

create index if not exists quiz_player_stats_board on public.quiz_player_stats (rating desc) where theme = 'all' and rated >= 10;

-- Relançable, y compris par-dessus une première version sans le taux de bonnes réponses.
drop function if exists public.get_quiz_top_players(int);
drop function if exists public.quiz_board_rows();

-- Les joueurs classés. Une seule définition, pour que le monde, le pays et « ma place » ne divergent jamais.
create or replace function public.quiz_board_rows()
returns table (player_id uuid, username text, nat uuid, iso text, country text, rating int, duels int, accuracy int, world_rank bigint, nat_rank bigint)
language sql stable security definer set search_path = public as $$
  select s.player_id, p.username, p.nationality_id, lower(e.iso_code), e.name_default, s.rating, s.rated,
         case when s.answers > 0 then round(100.0 * s.correct / s.answers)::int end,
         rank() over (order by s.rating desc),
         rank() over (partition by p.nationality_id order by s.rating desc)
  from quiz_player_stats s
  join reader_profiles p on p.id = s.player_id and not p.is_staff
  join entities e on e.id = p.nationality_id
  where s.theme = 'all' and s.rated >= 10
$$;

-- Classement mondial, public : pseudo, pays, classement, duels, taux de bonnes réponses. Rien d'autre ne sort.
create or replace function public.get_quiz_top_players(p_limit int default 50)
returns table (rank bigint, username text, iso text, country text, rating int, duels int, accuracy int)
language sql stable security definer set search_path = public as $$
  select b.world_rank, b.username, b.iso, b.country, b.rating, b.duels, b.accuracy
  from quiz_board_rows() b
  order by b.world_rank, b.duels desc, b.username
  limit least(greatest(coalesce(p_limit, 50), 1), 100)
$$;

-- Pour le joueur connecté : sa place au monde et dans son pays, et les dix premiers de son pays.
create or replace function public.quiz_my_board()
returns jsonb language sql stable security definer set search_path = public as $$
  with me as (select p.id, p.username, p.nationality_id as nat, p.is_staff, lower(e.iso_code) as iso, e.name_default as country
              from reader_profiles p join entities e on e.id = p.nationality_id where p.id = auth.uid()),
  b as (select * from quiz_board_rows()),
  mine as (select b.* from b, me where b.player_id = me.id),
  home as (select b.* from b, me where b.nat = me.nat)
  select case when not exists (select 1 from me) then null else (
    select jsonb_build_object(
      'username', me.username, 'iso', me.iso, 'country', me.country,
      'rated', coalesce((select s.rated from quiz_player_stats s where s.player_id = me.id and s.theme = 'all'), 0),
      'needed', 10,
      'hidden', me.is_staff,
      'rating', (select rating from mine), 'accuracy', (select accuracy from mine),
      'world_rank', (select world_rank from mine), 'world_players', (select count(*) from b),
      'country_rank', (select nat_rank from mine), 'country_players', (select count(*) from home),
      'home', coalesce((select jsonb_agg(jsonb_build_object('rank', h.nat_rank, 'username', h.username, 'rating', h.rating, 'duels', h.duels, 'accuracy', h.accuracy, 'me', h.player_id = me.id)
                                         order by h.nat_rank, h.duels desc, h.username)
                        from (select * from home order by nat_rank, duels desc, username limit 10) h), '[]'::jsonb))
    from me) end
$$;

do $do$
declare
  src text := pg_get_functiondef('public.get_my_quiz_score(uuid)'::regprocedure);
  a constant text := E'    ''themes'', coalesce((';
begin
  if position('quiz_my_board' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 then
    raise exception 'get_my_quiz_score is not the expected version. Nothing was changed.';
  end if;
  execute replace(src, a, E'    ''board'', public.quiz_my_board(),\n' || a);
end $do$;

revoke all on function public.quiz_board_rows(), public.get_quiz_top_players(int), public.quiz_my_board() from public, anon, authenticated;
grant execute on function public.quiz_board_rows() to service_role;
grant execute on function public.get_quiz_top_players(int) to anon, authenticated, service_role;
grant execute on function public.quiz_my_board() to authenticated, service_role;

select (select count(*) from pg_proc where proname in ('quiz_board_rows', 'get_quiz_top_players', 'quiz_my_board')) as board_functions,
       (pg_get_functiondef('public.get_my_quiz_score(uuid)'::regprocedure) like '%quiz_my_board%') as score_ready,
       (select count(*) from public.get_quiz_top_players(100)) as players_ranked;
