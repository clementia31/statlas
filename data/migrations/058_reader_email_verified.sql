-- Comptes lecteurs : e-mail vérifié, tenu par nous (21 déc. 2026).
-- Le jeu accepte désormais une inscription par e-mail et mot de passe sans vérification (décision de Clem), ce qui demande
-- de couper « Confirm email » dans Supabase. Or, une fois coupé, Supabase marque tout e-mail comme confirmé :
-- la règle des Polls (« un vote demande un e-mail confirmé ») ne peut plus s'appuyer sur auth.users.email_confirmed_at.
-- On note donc nous-mêmes la vérification, dans reader_profiles.email_verified_at, d'après la façon dont le lecteur s'est connecté :
-- lien reçu par e-mail, Google ou Apple = adresse prouvée ; mot de passe seul = non prouvée (il peut jouer, pas voter).
-- À LANCER AVANT de couper « Confirm email » : la reprise ci-dessous marque les comptes existants, tous créés par lien e-mail.
alter table public.reader_profiles add column if not exists email_verified_at timestamptz;

update public.reader_profiles p set email_verified_at = u.email_confirmed_at
from auth.users u where u.id = p.id and u.email_confirmed_at is not null and p.email_verified_at is null;

-- La session en cours prouve-t-elle l'adresse ? (champ « amr » du jeton de connexion Supabase)
create or replace function public.reader_session_verified() returns boolean
language sql stable set search_path = public as $$
  select exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt() -> 'amr') = 'array' then auth.jwt() -> 'amr' else '[]'::jsonb end) a
    where (case when jsonb_typeof(a) = 'object' then a ->> 'method' else a #>> '{}' end) in ('oauth', 'otp', 'magiclink', 'recovery', 'invite', 'sso/saml')
  )
$$;
revoke execute on function public.reader_session_verified() from public, anon;
grant execute on function public.reader_session_verified() to authenticated, service_role;

-- cast_vote : identique à la migration 049, sauf la vérification de l'e-mail (la chaîne d'empreintes ne change pas).
create or replace function public.cast_vote(p_poll_id uuid, p_option_id uuid)
returns table (vote_seq bigint, voted_at timestamptz, receipt_hash text)
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_poll polls;
  v_prof reader_profiles;
  v_prev text;
  v_ts timestamptz := now();
  v_hash text;
  v_seq bigint;
begin
  if v_uid is null then raise exception 'Sign in to vote'; end if;
  select * into v_prof from reader_profiles where id = v_uid;
  if not found then raise exception 'Create your reader profile to vote'; end if;
  -- E-mail vérifié : une fois pour toutes, à la première connexion par lien reçu par e-mail, Google ou Apple.
  if v_prof.email_verified_at is null then
    if not reader_session_verified() then raise exception 'Confirm your email to vote'; end if;
    update reader_profiles set email_verified_at = now() where id = v_uid;
  end if;

  select * into v_poll from polls where id = p_poll_id and is_published for update;
  if not found then raise exception 'Poll not found'; end if;
  if v_ts < v_poll.opens_at then raise exception 'This poll is not open yet'; end if;
  if v_ts >= poll_closes_at(v_poll) then raise exception 'This poll is closed'; end if;
  if not exists (select 1 from poll_options where id = p_option_id and poll_id = p_poll_id) then
    raise exception 'Unknown option';
  end if;
  if exists (select 1 from poll_votes where poll_id = p_poll_id and voter_id = v_uid) then
    raise exception 'You already voted on this poll';
  end if;
  if (select count(*) from poll_votes where voter_id = v_uid and created_at > v_ts - interval '1 hour') >= 60 then
    raise exception 'Too many votes in a short time. Try again later.';
  end if;

  select row_hash into v_prev from poll_votes where poll_id = p_poll_id order by seq desc limit 1;
  v_prev := coalesce(v_prev, 'GENESIS:' || p_poll_id::text);
  v_hash := poll_vote_hash(p_poll_id, p_option_id, v_prof.nationality_id, v_prof.residence_id, v_prof.age_band, v_ts, v_prev);

  insert into poll_votes (poll_id, option_id, voter_id, nationality_id, residence_id, age_band, created_at, prev_hash, row_hash)
  values (p_poll_id, p_option_id, v_uid, v_prof.nationality_id, v_prof.residence_id, v_prof.age_band, v_ts, v_prev, v_hash)
  returning seq into v_seq;

  return query select v_seq, v_ts, v_hash;
end $$;
