-- 118 : lien de retour personnel, à s'envoyer sur WhatsApp (2 janv. 2027, maquette validée par Clem).
-- Un joueur sans e-mail n'existe que dans son navigateur (souvent celui de Facebook) : le lien le ramène à son compte, partout.
-- Le lien porte un jeton tiré au hasard ; la base n'en garde que l'empreinte. Tout passe par la porte /api/quiz/return
-- (clé de service) : le public ne lit ni n'écrit ces tables. Cinq liens valables au plus par joueur ; un lien s'éteint
-- un an après son dernier usage. Un joueur sans e-mail reçoit une adresse technique (…@players.statlasresearch.com, jamais
-- de courrier) : il reste « sans e-mail » pour le plafond du jour et pour le vote des Polls. Relançable.

create table if not exists public.quiz_return_links (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  uses int not null default 0
);
create index if not exists quiz_return_links_user on public.quiz_return_links (user_id, created_at desc);
-- Sessions ouvertes par un lien de retour : elles ne prouvent aucune adresse e-mail.
create table if not exists public.quiz_return_sessions (
  session_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.quiz_return_links enable row level security;
alter table public.quiz_return_sessions enable row level security;
revoke all on public.quiz_return_links, public.quiz_return_sessions from public, anon, authenticated;
grant select, insert, update, delete on public.quiz_return_links, public.quiz_return_sessions to service_role;

create or replace function public.quiz_tech_email(p_email text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(lower(p_email) like '%@players.statlasresearch.com', false)
$$;
revoke all on function public.quiz_tech_email(text) from public, anon, authenticated;
grant execute on function public.quiz_tech_email(text) to service_role;

-- « Sans e-mail » : compte anonyme, ou compte qui n'a que l'adresse technique du lien de retour.
create or replace function public.quiz_is_guest(p_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select u.is_anonymous or quiz_tech_email(u.email) from auth.users u where u.id = p_uid), false)
$$;
revoke all on function public.quiz_is_guest(uuid) from public, anon, authenticated;
grant execute on function public.quiz_is_guest(uuid) to service_role;

-- Enregistre un lien pour un joueur (il doit avoir un profil) et ne garde que ses cinq plus récents.
create or replace function public.quiz_return_new(p_uid uuid, p_hash text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from reader_profiles p where p.id = p_uid) then return false; end if;
  insert into quiz_return_links (token_hash, user_id) values (p_hash, p_uid) on conflict (token_hash) do nothing;
  if not exists (select 1 from quiz_return_links l where l.token_hash = p_hash and l.user_id = p_uid) then return false; end if;
  delete from quiz_return_links l where l.user_id = p_uid
    and l.token_hash not in (select k.token_hash from quiz_return_links k where k.user_id = p_uid order by k.created_at desc, k.token_hash limit 5);
  return true;
end $$;

-- À qui est ce lien ? p_use : le lien sert à rentrer (compté). Rien si le lien est inconnu ou éteint.
create or replace function public.quiz_return_find(p_hash text, p_use boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid; v_name text;
begin
  select l.user_id into v_uid from quiz_return_links l
   where l.token_hash = p_hash and coalesce(l.last_used_at, l.created_at) > now() - interval '365 days';
  if v_uid is null then return null; end if;
  select p.username into v_name from reader_profiles p where p.id = v_uid;
  if v_name is null then return null; end if;
  if p_use then
    update quiz_return_links l set last_used_at = now(), uses = l.uses + 1 where l.token_hash = p_hash;
  end if;
  return jsonb_build_object('id', v_uid, 'username', v_name);
end $$;

create or replace function public.quiz_return_mark(p_session uuid, p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into quiz_return_sessions (session_id, user_id) values (p_session, p_uid) on conflict (session_id) do nothing;
  delete from quiz_return_sessions s where s.created_at < now() - interval '400 days';
end $$;
revoke all on function public.quiz_return_new(uuid, text), public.quiz_return_find(text, boolean), public.quiz_return_mark(uuid, uuid) from public, anon, authenticated;
grant execute on function public.quiz_return_new(uuid, text), public.quiz_return_find(text, boolean), public.quiz_return_mark(uuid, uuid) to service_role;

-- Vote des Polls : une session ouverte par un lien de retour, ou une adresse technique, ne prouve pas une adresse e-mail.
create or replace function public.reader_session_verified() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt() -> 'amr') = 'array' then auth.jwt() -> 'amr' else '[]'::jsonb end) a
    where (case when jsonb_typeof(a) = 'object' then a ->> 'method' else a #>> '{}' end)
      in ('oauth', 'otp', 'magiclink', 'recovery', 'invite', 'sso/saml', 'email_change', 'email/signup')
  )
  and not exists (select 1 from quiz_return_sessions s where s.session_id::text = auth.jwt() ->> 'session_id')
  and not exists (select 1 from auth.users u where u.id = auth.uid() and quiz_tech_email(u.email))
$$;
revoke execute on function public.reader_session_verified() from public, anon;
grant execute on function public.reader_session_verified() to authenticated, service_role;

-- Mesure, mêmes totaux anonymes que les migrations 100, 104 et 113 : w_shown (encadré montré), w_sent (bouton WhatsApp touché),
-- w_back (joueur rentré par son lien).
alter table public.quiz_funnel_daily drop constraint if exists quiz_funnel_daily_step_check;
alter table public.quiz_funnel_daily add constraint quiz_funnel_daily_step_check
  check (step in ('view', 'tap', 'form', 'check', 'error', 'start', 'finish', 'again', 'f_shown', 'f_sent', 'f_open', 'f_join', 'c_rank', 'c_mile', 'c_share', 'w_shown', 'w_sent', 'w_back'));
do $do$
declare src text := pg_get_functiondef('public.quiz_step(text, text)'::regprocedure); a text := '''c_mile'', ''c_share'')';
begin
  if position('w_shown' in src) = 0 then
    if position(a in src) = 0 then raise exception 'quiz_step: texte attendu introuvable (lancer la migration 113 d''abord)'; end if;
    execute replace(src, a, '''c_mile'', ''c_share'', ''w_shown'', ''w_sent'', ''w_back'')');
  end if;
  src := pg_get_functiondef('public.studio_quiz_funnel(integer)'::regprocedure);
  if position('w\_%' in src) = 0 then
    if position('and d.step not like ''c\_%'')' in src) = 0 then raise exception 'studio_quiz_funnel: texte attendu introuvable'; end if;
    execute replace(src, 'and d.step not like ''c\_%'')', 'and d.step not like ''c\_%'' and d.step not like ''w\_%'')');
  end if;
end $do$;

create or replace function public.studio_quiz_return(p_days int default 30) returns jsonb
language sql stable security definer set search_path = public as $$
  with lim as (select case when p_days is null then '-infinity'::date else (now() at time zone 'Europe/Paris')::date - greatest(p_days, 1) + 1 end as since)
  select jsonb_build_object(
    'shown', coalesce(sum(n) filter (where step = 'w_shown'), 0), 'sent', coalesce(sum(n) filter (where step = 'w_sent'), 0),
    'back', coalesce(sum(n) filter (where step = 'w_back'), 0),
    'players', (select count(distinct l.user_id) from quiz_return_links l, lim where (l.created_at at time zone 'Europe/Paris')::date >= lim.since),
    'returned', (select count(distinct l.user_id) from quiz_return_links l, lim where l.uses > 0 and (l.last_used_at at time zone 'Europe/Paris')::date >= lim.since))
  from quiz_funnel_daily f, lim where f.day >= lim.since
$$;
revoke all on function public.studio_quiz_return(int) from public, anon, authenticated;
grant execute on function public.studio_quiz_return(int) to service_role;

select (select count(*) from public.quiz_return_links) as liens,
       pg_get_functiondef('public.quiz_step(text, text)'::regprocedure) like '%w_back%' as etapes_comptees,
       pg_get_functiondef('public.reader_session_verified()'::regprocedure) like '%quiz_return_sessions%' as vote_protege,
       has_function_privilege('anon', 'public.quiz_return_find(text, boolean)', 'execute') as ouvert_au_public;
