-- 103 : un pseudo n'est pas une adresse e-mail (27 déc. 2026, validé par Clem). Le pseudo est public (duels, classement des joueurs).
-- Même règle dans lib/polls.ts (USERNAME_IS_EMAIL) : le site prévient avant, la base fait foi.
create or replace function public.username_is_email(p text) returns boolean language sql immutable set search_path = public as $$
  select p ~* '(gmail|googlemail|hotmail|protonmail|icloud|yahoo)\.?[a-z]{0,3}(\.[a-z]{0,3})?$'
      or p ~* '(outlook|live|orange|free|sfr|laposte|wanadoo|gmx|web|libero|mail|bol|uol|qq|yandex)\.[a-z]{2,3}(\.[a-z]{2})?$'
      or p ~* '\.(com|net|org|edu)(\.[a-z]{2})?$'
$$;
revoke all on function public.username_is_email(text) from public, anon, authenticated;
grant execute on function public.username_is_email(text) to service_role;

do $do$
declare
  src text := pg_get_functiondef('public.reader_profiles_guard()'::regprocedure);
  a text := 'new.username ~* ''(statlas|admin|moderat|official|support|gazette|know.?the.?world)''';
  r record; v_base text; v_new text; n int;
begin
  if position('username_is_email' in src) = 0 then
    if position(a in src) = 0 then raise exception 'reader_profiles_guard: texte attendu introuvable'; end if;
    execute replace(src, a, 'public.username_is_email(new.username) or ' || a);
  end if;

  -- Joueurs déjà inscrits : on garde ce qui précède le fournisseur. Parties, points et classement ne changent pas.
  for r in select id, username from reader_profiles where username_is_email(username) loop
    v_base := regexp_replace(r.username, '[._-]*(gmail|googlemail|hotmail|protonmail|icloud|yahoo|outlook|live|orange|free|sfr|laposte|wanadoo|gmx|web|libero|mail|bol|uol|qq|yandex)[a-z.]*$', '', 'i');
    v_base := regexp_replace(v_base, '\.(com|net|org|edu)(\.[a-z]{2})?$', '', 'i');
    if length(v_base) < 3 then v_base := 'player_' || v_base; end if;
    v_base := left(v_base, 26); v_new := v_base; n := 1;
    while username_is_email(v_new) or exists (select 1 from reader_profiles p where lower(p.username) = lower(v_new) and p.id <> r.id) loop
      n := n + 1; v_new := case when username_is_email(v_base) then 'player_' || n else v_base || '_' || n end;
    end loop;
    update reader_profiles set username = v_new where id = r.id;
    update quiz_duels set name_a = v_new where name_a = r.username;
    update quiz_duels set name_b = v_new where name_b = r.username;
    update quiz_board set username = v_new where player_id = r.id;
  end loop;
end $do$;
