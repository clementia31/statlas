-- 093 — Quiz : un pays entre au classement d'un thème dès 50 réponses (au lieu de 300), et liste des pays qui vont bientôt entrer
-- (22 déc. 2026, décision de Clem : « passer à 50 pour le début, afin d'avoir des pays le plus rapidement possible »).
-- Le classement général garde 1 000 réponses (200 parties). Changer un seuil : modifier quiz_rank_min, rien d'autre (la page le lit ici).
create or replace function public.quiz_rank_min(p_theme text)
returns int language sql immutable set search_path = public as $$
  select case when coalesce(p_theme, 'all') = 'all' then 1000 else 50 end
$$;

create or replace function public.get_quiz_ranking(p_theme text default 'all')
returns table (rank bigint, country text, slug text, iso text, pct numeric, games bigint, answers bigint)
language sql stable security definer set search_path = public as $$
  select rank() over (order by quiz_share(s.points, s.points_max, s.correct, s.answers) desc), e.name_default, e.slug, lower(e.iso_code),
         round(100 * quiz_share(s.points, s.points_max, s.correct, s.answers), 1), s.games, s.answers
  from quiz_country_stats s join entities e on e.id = s.nationality_id
  where s.theme = coalesce(p_theme, 'all') and s.answers >= quiz_rank_min(p_theme)
  order by 1, e.name_default
$$;

-- Seuils et, pour chaque thème, les vingt pays les plus proches d'entrer (nombre de réponses seulement, jamais leur taux de réussite).
create or replace function public.get_quiz_race()
returns jsonb language sql stable security definer set search_path = public as $$
  with r as (
    select s.theme, e.name_default as country, e.slug, lower(e.iso_code) as iso, s.answers,
           row_number() over (partition by s.theme order by s.answers desc, e.name_default) as n
    from quiz_country_stats s join entities e on e.id = s.nationality_id
    where s.answers > 0 and s.answers < quiz_rank_min(s.theme) and e.iso_code is not null
  )
  select jsonb_build_object('min_all', quiz_rank_min('all'), 'min_theme', quiz_rank_min('theme'),
    'next', coalesce((select jsonb_object_agg(theme, rows) from (
      select theme, jsonb_agg(jsonb_build_object('country', country, 'slug', slug, 'iso', iso, 'answers', answers) order by n) as rows
      from r where n <= 20 group by theme) x), '{}'::jsonb))
$$;

revoke all on function public.quiz_rank_min(text), public.get_quiz_ranking(text), public.get_quiz_race() from public, anon, authenticated;
grant execute on function public.quiz_rank_min(text) to service_role;
grant execute on function public.get_quiz_ranking(text), public.get_quiz_race() to anon, authenticated, service_role;
