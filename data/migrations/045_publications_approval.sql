-- Studio, page Publications : circuit de validation (Claude prépare -> Clem valide -> le robot publie).
--  * deux nouveaux états : « to_approve » (préparé, à valider) et « approved » (validé, le robot peut publier) ;
--  * comptes de publication rangés dans une table (Statlas et MyInvesta au départ), d'autres ajoutables depuis le Studio ;
--  * chaque publication sur X ou Instagram est rattachée à un compte ;
--  * publications X déjà prêtes et datées d'aujourd'hui ou plus tard : elles passent « à valider » ;
--  * la vidéo MyInvesta « prix en euros d'aujourd'hui », partie deux fois sur X (24 et 28 nov.), est marquée publiée et signalée en double.
-- Table privée, comme social_posts : protection par ligne sans règle + droits retirés au public.
begin;

create table if not exists public.studio_social_accounts (
  slug text primary key check (slug ~ '^[a-z0-9-]{2,40}$'),
  label text not null,
  network text not null default 'x' check (network in ('x','instagram')),
  handle text not null,
  project text not null check (project in ('statlas','gazette','myinvesta')),
  color text not null default '#0A66D6' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.studio_social_accounts enable row level security;
revoke all on public.studio_social_accounts from anon, authenticated;

insert into public.studio_social_accounts (slug, label, network, handle, project, color) values
  ('statlas', 'Statlas', 'x', 'statlasresearch', 'statlas', '#0A66D6'),
  ('myinvesta', 'MyInvesta', 'x', 'MyInvestaApp', 'myinvesta', '#A15C07')
on conflict (slug) do nothing;

alter table public.social_posts drop constraint if exists social_posts_status_check;
alter table public.social_posts add constraint social_posts_status_check
  check (status in ('draft','to_approve','approved','scheduled','published'));

alter table public.social_posts
  add column if not exists account text references public.studio_social_accounts(slug) on update cascade,
  add column if not exists approved_at timestamptz,
  add column if not exists published_by text check (published_by is null or published_by in ('studio','robot')),
  add column if not exists duplicate_note text;

update public.social_posts set account = project
where account is null and project in ('statlas','myinvesta') and platforms && array['x','instagram'];

update public.social_posts set status = 'to_approve', updated_at = now()
where status = 'scheduled' and 'x' = any(platforms)
  and scheduled_at >= (date_trunc('day', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris');

update public.social_posts set
  status = 'published',
  published_at = coalesce(published_at, '2026-11-24 12:00:00 Europe/Paris'),
  duplicate_note = 'Posted twice on X, on 24 and 28 November 2026.',
  updated_at = now()
where slug = 'myinvesta-10-prix-en-euros-d-aujourd-hui';

create index if not exists social_posts_status_idx on public.social_posts (status, scheduled_at);

commit;

select status, account, count(*) as publications
from public.social_posts group by 1, 2 order by 1, 2;
