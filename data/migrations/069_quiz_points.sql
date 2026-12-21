-- 069 : points, strike et bilan du joueur (21 déc. 2026, maquette validée par Clem).
-- Règles : une bonne réponse vaut 1 point (facile), 2 (moyenne) ou 3 (difficile) ; le niveau de chaque question est figé au début de la partie.
-- Deux parties parfaites de suite : 1 point de bonus, puis 1 à chaque partie parfaite tant que la série tient (« strike »).
-- Les points et le strike sont au joueur. Le classement des pays reste un pourcentage : points gagnés / points possibles, sans le bonus.
-- Le dosage (2 faciles, 2 moyennes, 1 difficile) ne change pas. Une partie contre un bot ne donne ni points ni strike.
-- Tout passe par un déclencheur sur quiz_games : quiz_start, quiz_close_game et le tirage ne sont pas touchés.

-- 1) Colonnes et tableau du joueur.
alter table public.quiz_games add column if not exists levels smallint[];
alter table public.quiz_games add column if not exists points smallint;
alter table public.quiz_games add column if not exists bonus smallint not null default 0;
alter table public.quiz_country_stats add column if not exists points bigint not null default 0;
alter table public.quiz_country_stats add column if not exists points_max bigint not null default 0;

create table if not exists public.quiz_player_stats (
  player_id uuid not null references auth.users(id) on delete cascade,
  theme text not null,
  answers bigint not null default 0,
  correct bigint not null default 0,
  points bigint not null default 0,
  points_max bigint not null default 0,
  games bigint not null default 0,
  strike int not null default 0,
  best_strike int not null default 0,
  bonus bigint not null default 0,
  primary key (player_id, theme)
);
create index if not exists quiz_player_stats_theme on public.quiz_player_stats (theme) where answers >= 50;
alter table public.quiz_player_stats enable row level security;
revoke all on public.quiz_player_stats from anon, authenticated;
grant all on public.quiz_player_stats to service_role;

-- 2) Part des points gagnés. Sans points enregistrés (très anciennes lignes), on retombe sur la part de bonnes réponses.
create or replace function public.quiz_share(p_points bigint, p_max bigint, p_correct bigint, p_answers bigint)
returns numeric language sql immutable as $$
  select case when p_max > 0 then p_points::numeric / p_max when p_answers > 0 then p_correct::numeric / p_answers end
$$;

-- 3) Reprise de l'existant, avant de poser les déclencheurs : niveau actuel de chaque question, points des parties finies, totaux.
update public.quiz_games g
set levels = array(select coalesce(q.difficulty, 2)::smallint from unnest(g.question_ids) with ordinality as u(id, n) left join public.quiz_questions q on q.id = u.id order by u.n)
where g.levels is null;

update public.quiz_games g
set points = (select coalesce(sum(g.levels[n]), 0) from generate_subscripts(g.correct, 1) as n where g.correct[n])
where g.finished_at is not null and g.points is null;

with a as (
  select g.nationality_id, q.theme, g.levels[u.n]::int as w, coalesce(g.correct[u.n], false) as ok
  from public.quiz_games g cross join lateral unnest(g.question_ids) with ordinality as u(id, n) join public.quiz_questions q on q.id = u.id
  where not g.practice and not g.uncounted and u.n <= coalesce(array_length(g.correct, 1), 0)
), s as (
  select nationality_id, theme, sum(w * ok::int) as p, sum(w) as m from a group by 1, 2
  union all
  select nationality_id, 'all', sum(w * ok::int), sum(w) from a group by 1
)
update public.quiz_country_stats c set points = s.p, points_max = s.m from s where c.nationality_id = s.nationality_id and c.theme = s.theme;

with a as (
  select g.player_id, q.theme, g.levels[u.n]::int as w, coalesce(g.correct[u.n], false) as ok
  from public.quiz_games g cross join lateral unnest(g.question_ids) with ordinality as u(id, n) join public.quiz_questions q on q.id = u.id
  where not g.practice and g.player_id is not null and u.n <= coalesce(array_length(g.correct, 1), 0)
), s as (
  select player_id, theme, count(*) as n, sum(ok::int) as c, sum(w * ok::int) as p, sum(w) as m from a group by 1, 2
  union all
  select player_id, 'all', count(*), sum(ok::int), sum(w * ok::int), sum(w) from a group by 1
)
insert into public.quiz_player_stats (player_id, theme, answers, correct, points, points_max, games)
select s.player_id, s.theme, s.n, s.c, s.p, s.m,
       case when s.theme = 'all' then (select count(*) from public.quiz_games g where g.player_id = s.player_id and not g.practice and g.finished_at is not null) else 0 end
from s
on conflict (player_id, theme) do nothing;

-- 4) Déclencheurs. À la création d'une partie : niveaux figés. À chaque réponse enregistrée (ou soldée) : points du pays et du joueur.
--    À la fin de la partie : points de la partie, série de parties parfaites, bonus.
create or replace function public.quiz_games_levels()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.levels := array(select coalesce(q.difficulty, 2)::smallint from unnest(new.question_ids) with ordinality as u(id, n) left join quiz_questions q on q.id = u.id order by u.n);
  return new;
end $$;

create or replace function public.quiz_games_points()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_old int := coalesce(array_length(old.correct, 1), 0);
  v_new int := coalesce(array_length(new.correct, 1), 0);
  i int;
  w int;
  ok int;
  th text;
  v_perfect boolean;
  v_strike int;
begin
  if new.levels is null then
    new.levels := array(select coalesce(q.difficulty, 2)::smallint from unnest(new.question_ids) with ordinality as u(id, n) left join quiz_questions q on q.id = u.id order by u.n);
  end if;

  if v_new > v_old and not new.practice then
    for i in v_old + 1 .. v_new loop
      w := coalesce(new.levels[i], 2);
      ok := coalesce(new.correct[i], false)::int;
      th := (select q.theme from quiz_questions q where q.id = new.question_ids[i]);
      continue when th is null;
      if not new.uncounted then
        insert into quiz_country_stats (nationality_id, theme, points, points_max)
        values (new.nationality_id, th, ok * w, w), (new.nationality_id, 'all', ok * w, w)
        on conflict (nationality_id, theme) do update
          set points = quiz_country_stats.points + excluded.points, points_max = quiz_country_stats.points_max + excluded.points_max;
      end if;
      if new.player_id is not null then
        insert into quiz_player_stats (player_id, theme, answers, correct, points, points_max)
        values (new.player_id, th, 1, ok, ok * w, w), (new.player_id, 'all', 1, ok, ok * w, w)
        on conflict (player_id, theme) do update
          set answers = quiz_player_stats.answers + 1, correct = quiz_player_stats.correct + excluded.correct,
              points = quiz_player_stats.points + excluded.points, points_max = quiz_player_stats.points_max + excluded.points_max;
      end if;
    end loop;
  end if;

  if new.finished_at is not null and old.finished_at is null then
    new.points := (select coalesce(sum(new.levels[n]), 0) from generate_subscripts(new.correct, 1) as n where new.correct[n]);
    if not new.practice and new.player_id is not null then
      v_perfect := v_new >= 5 and (select bool_and(coalesce(c, false)) from unnest(new.correct) as c);
      insert into quiz_player_stats (player_id, theme, games, strike, best_strike)
      values (new.player_id, 'all', 1, v_perfect::int, v_perfect::int)
      on conflict (player_id, theme) do update
        set games = quiz_player_stats.games + 1,
            strike = case when v_perfect then quiz_player_stats.strike + 1 else 0 end,
            best_strike = greatest(quiz_player_stats.best_strike, case when v_perfect then quiz_player_stats.strike + 1 else 0 end)
      returning strike into v_strike;
      if v_perfect and v_strike >= 2 then
        new.bonus := 1;
        update quiz_player_stats set bonus = bonus + 1 where player_id = new.player_id and theme = 'all';
      end if;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists quiz_games_levels on public.quiz_games;
create trigger quiz_games_levels before insert on public.quiz_games for each row execute function public.quiz_games_levels();
drop trigger if exists quiz_games_points on public.quiz_games;
create trigger quiz_games_points before update on public.quiz_games for each row execute function public.quiz_games_points();

-- 5) Classement public : même forme qu'avant, mais « pct » est désormais la part des points possibles gagnés.
create or replace function public.get_quiz_ranking(p_theme text default 'all')
returns table (rank bigint, country text, slug text, iso text, pct numeric, games bigint, answers bigint)
language sql stable security definer set search_path = public as $$
  select rank() over (order by quiz_share(s.points, s.points_max, s.correct, s.answers) desc), e.name_default, e.slug, lower(e.iso_code),
         round(100 * quiz_share(s.points, s.points_max, s.correct, s.answers), 1), s.games, s.answers
  from quiz_country_stats s join entities e on e.id = s.nationality_id
  where s.theme = coalesce(p_theme, 'all') and s.answers >= case when coalesce(p_theme, 'all') = 'all' then 1000 else 300 end
  order by 1, e.name_default
$$;

-- 6) Le rang du pays annoncé en fin de partie suit la même règle. quiz_answer est longue : on y remplace seulement les deux formules,
--    et on s'arrête si elles ne s'y trouvent pas exactement une fois chacune (rien n'est alors modifié).
do $patch$
declare
  src text := pg_get_functiondef('public.quiz_answer(uuid, int)'::regprocedure);
  a constant text := 'rank() over (order by s.correct::numeric / s.answers desc)';
  b constant text := 'round(100.0 * s.correct / nullif(s.answers, 0), 1)';
begin
  if position('quiz_share' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 or (length(src) - length(replace(src, b, ''))) / length(b) <> 1 then
    raise exception 'quiz_answer is not the expected version. Nothing was changed.';
  end if;
  src := replace(src, a, 'rank() over (order by quiz_share(s.points, s.points_max, s.correct, s.answers) desc)');
  src := replace(src, b, 'round(100 * quiz_share(s.points, s.points_max, s.correct, s.answers), 1)');
  execute src;
end $patch$;

-- 7) Bilan du joueur connecté : sa dernière partie (points, niveaux), son total, sa série, ses thèmes.
--    « better_than » n'est donné qu'à partir de 50 réponses pour le joueur et de 100 joueurs dans ce cas ; un thème compte à partir de 10 réponses.
create or replace function public.get_my_quiz_score(p_game uuid default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as id),
  mine as (select s.* from quiz_player_stats s, me where s.player_id = me.id),
  tot as (select * from mine where theme = 'all'),
  ranked as (
    select count(*) as n,
           count(*) filter (where quiz_share(s.points, s.points_max, s.correct, s.answers) < (select quiz_share(t.points, t.points_max, t.correct, t.answers) from tot t)) as below
    from quiz_player_stats s where s.theme = 'all' and s.answers >= 50
  )
  select case when (select id from me) is null then null else jsonb_build_object(
    'game', (
      select jsonb_build_object('points', g.points, 'max', (select coalesce(sum(l), 0) from unnest(g.levels) as l), 'bonus', g.bonus,
                                'levels', to_jsonb(g.levels), 'correct', to_jsonb(g.correct), 'practice', g.practice)
      from quiz_games g, me where g.id = p_game and g.player_id = me.id and g.finished_at is not null),
    'me', (
      select jsonb_build_object(
        'points', t.points + t.bonus, 'bonus', t.bonus, 'answers', t.answers, 'games', t.games, 'strike', t.strike, 'best_strike', t.best_strike,
        'pct', round(100 * quiz_share(t.points, t.points_max, t.correct, t.answers), 1),
        'players', r.n, 'answers_needed', greatest(0, 50 - t.answers),
        'better_than', case when t.answers >= 50 and r.n >= 100 then round(100.0 * r.below / r.n) end)
      from tot t, ranked r),
    'themes', coalesce((
      select jsonb_agg(jsonb_build_object('theme', m.theme, 'answers', m.answers, 'pct', round(100 * quiz_share(m.points, m.points_max, m.correct, m.answers)))
                       order by quiz_share(m.points, m.points_max, m.correct, m.answers) desc, m.theme)
      from mine m where m.theme <> 'all' and m.answers >= 10), '[]'::jsonb)
  ) end
$$;

-- 8) Droits (ce projet n'accorde rien automatiquement, voir la migration 053).
revoke execute on function public.quiz_share(bigint, bigint, bigint, bigint), public.quiz_games_levels(), public.quiz_games_points(), public.get_my_quiz_score(uuid) from public, anon, authenticated;
grant execute on function public.quiz_share(bigint, bigint, bigint, bigint) to anon, authenticated, service_role;
grant execute on function public.quiz_games_levels(), public.quiz_games_points() to service_role;
grant execute on function public.get_my_quiz_score(uuid) to authenticated, service_role;
