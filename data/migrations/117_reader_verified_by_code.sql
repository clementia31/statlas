-- 117 : un e-mail prouvé par le code à 6 chiffres compte comme prouvé (1er janv. 2027, « garder mon score » sans mot de passe).
-- Quand un joueur sans e-mail ajoute une adresse et tape le code reçu, Supabase note la session « email_change » ;
-- quand un nouveau compte confirme son adresse, « email/signup ». Les deux prouvent l'adresse, comme le lien ou le code
-- de connexion (« magiclink », « otp ») déjà acceptés par la migration 058. Le mot de passe seul ne prouve toujours rien.
-- Même fonction qu'en 058, deux méthodes de plus. Relançable.
create or replace function public.reader_session_verified() returns boolean
language sql stable set search_path = public as $$
  select exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt() -> 'amr') = 'array' then auth.jwt() -> 'amr' else '[]'::jsonb end) a
    where (case when jsonb_typeof(a) = 'object' then a ->> 'method' else a #>> '{}' end)
      in ('oauth', 'otp', 'magiclink', 'recovery', 'invite', 'sso/saml', 'email_change', 'email/signup')
  )
$$;
revoke execute on function public.reader_session_verified() from public, anon;
grant execute on function public.reader_session_verified() to authenticated, service_role;
select 'ok' as reader_session_verified, pg_get_functiondef('public.reader_session_verified()'::regprocedure) like '%email_change%' as accepte_le_code;
