-- MyInvesta sur X : calendrier du Studio remis d'accord avec le compte @MyInvestaApp (relevé du 8 déc. 2026).
-- 1) Les 10 publications déjà sur X sont marquées publiées, à leur vraie date (3 sont parties deux fois).
-- 2) Toutes les autres reprennent (l'IRL, d'actualité, en premier) à la suite, 2 par jour : vidéo à 17 h à partir du 8 déc., photo à 8 h 30 à partir du 9 déc. Elles passent « à valider ».
begin;

update public.social_posts p set
  status = 'published',
  published_at = v.d::timestamptz,
  scheduled_at = v.d::timestamptz,
  duplicate_note = coalesce(v.note, p.duplicate_note),
  updated_at = now()
from (values
  ('myinvesta-01-prix-grandes-villes',           '2026-11-21 08:15:01+00', null),
  ('myinvesta-05-baisse-prix-grandes-villes',    '2026-11-21 11:17:03+00', 'Posted twice on X, on 21 and 27 November 2026.'),
  ('myinvesta-06-prix-5-grandes-villes',         '2026-11-21 15:16:00+00', null),
  ('myinvesta-02-loyers-grandes-villes',         '2026-11-22 09:21:00+00', null),
  ('myinvesta-03-taxe-fonciere-grandes-villes',  '2026-11-22 15:01:00+00', null),
  ('myinvesta-08-prix-avec-et-sans-inflation',   '2026-11-23 08:05:00+00', null),
  ('myinvesta-04-rendement-grandes-villes',      '2026-11-23 12:06:00+00', 'Posted twice on X, on 23 and 26 November 2026.'),
  ('myinvesta-09-hausse-prix-depuis-2014',       '2026-11-23 16:04:00+00', null),
  ('myinvesta-10-prix-en-euros-d-aujourd-hui',   '2026-11-24 08:18:00+00', 'Posted twice on X, on 24 and 28 November 2026.'),
  ('myinvesta-30-studio-ou-grand-appartement',   '2026-11-28 15:34:00+00', null)
) as v(slug, d, note)
where p.slug = v.slug;

with reste as (
  select id, kind,
         row_number() over (partition by kind order by (slug = 'myinvesta-26-irl-hausse-maximale-des-loyers') desc, scheduled_at nulls last, slug) - 1 as n
  from public.social_posts
  where project = 'myinvesta' and 'x' = any(platforms) and status <> 'published'
    and kind in ('image', 'video') and slug like 'myinvesta-__-%'
)
update public.social_posts p set
  status = 'to_approve',
  approved_at = null,
  scheduled_at = case when r.kind = 'video'
    then (timestamp '2026-12-08 17:00' + r.n * interval '1 day') at time zone 'Europe/Paris'
    else (timestamp '2026-12-09 08:30' + r.n * interval '1 day') at time zone 'Europe/Paris' end,
  updated_at = now()
from reste r
where p.id = r.id;

commit;

-- Contrôle : publiées en haut, puis la suite du calendrier jour par jour.
select to_char(scheduled_at at time zone 'Europe/Paris', 'DD/MM HH24:MI') as quand, status, kind, slug, duplicate_note
from public.social_posts
where project = 'myinvesta' and slug like 'myinvesta-__-%'
order by scheduled_at;
