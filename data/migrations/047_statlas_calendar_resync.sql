-- Statlas sur X : calendrier du Studio remis d'accord avec le compte @statlasresearch (relevé du 8 déc. 2026).
-- 1) Les 5 publications du calendrier déjà sur X sont marquées publiées, à leur vraie date.
--    (Les 4 phrases sans visuel publiées à la main les 18, 19, 21 et 22 nov. ne sont pas dans le Studio : rien à faire.)
-- 2) Les 29 autres reprennent à la suite, 2 par jour : vidéo à 18 h à partir du 8 déc., image à 12 h à partir du 9 déc. Elles passent « à valider ».
-- L'image sur la fécondité en Corée passe en dernier, pour ne pas suivre la vidéo sur le même sujet.
-- Les brouillons plus anciens (variantes Nobel, Coupe du monde, JO…) ne sont pas touchés.
begin;

update public.social_posts p set
  status = 'published',
  published_at = v.d::timestamptz,
  scheduled_at = v.d::timestamptz,
  account = coalesce(p.account, 'statlas'),
  updated_at = now()
from (values
  ('nobel-top5-social',          '2026-11-06 10:47:00+00'),
  ('img-women-parliament-top10', '2026-11-17 18:07:00+00'),
  ('img-world-2100-top10',       '2026-11-18 19:13:00+00'),
  ('vid-life-expectancy-top6',   '2026-11-19 15:43:00+00'),
  ('vid-gdp-top5',               '2026-11-20 17:34:00+00')
) as v(slug, d)
where p.slug = v.slug;

with reste as (
  select id, kind,
         row_number() over (partition by kind order by (slug = 'img-korea-fertility'), scheduled_at nulls last, slug) - 1 as n
  from public.social_posts
  where status <> 'published' and kind in ('image', 'video')
    and slug in ('quote-holmes', 'img-korea-fertility', 'img-hdi-map', 'img-youngest-top10', 'img-internet-map', 'quote-galton',
                 'img-renewable-map', 'quote-box', 'img-debt-map', 'quote-feynman', 'img-rd-top10', 'img-nobel-per-million',
                 'quote-kelvin', 'img-japan-median-age', 'quote-laplace',
                 'vid-population-top6', 'vid-fertility-1960-2024', 'vid-olympics-summer-race', 'vid-wealth-200y', 'vid-catching-up',
                 'vid-champions-league-race', 'vid-inflation-top5', 'vid-democracy-1900-2025', 'vid-extreme-poverty',
                 'vid-tour-de-france-race', 'vid-ballon-dor-race', 'vid-grand-slam-women-race', 'vid-africa-christians',
                 'vid-west-africa-muslims')
)
update public.social_posts p set
  status = 'to_approve',
  approved_at = null,
  account = coalesce(p.account, 'statlas'),
  scheduled_at = case when r.kind = 'video'
    then (timestamp '2026-12-08 18:00' + r.n * interval '1 day') at time zone 'Europe/Paris'
    else (timestamp '2026-12-09 12:00' + r.n * interval '1 day') at time zone 'Europe/Paris' end,
  updated_at = now()
from reste r
where p.id = r.id;

commit;

-- Contrôle : publiées en haut, puis la suite du calendrier jour par jour.
select to_char(scheduled_at at time zone 'Europe/Paris', 'DD/MM HH24:MI') as quand, status, kind, slug
from public.social_posts
where project = 'statlas' and 'x' = any(platforms) and status in ('published', 'to_approve')
order by scheduled_at;
