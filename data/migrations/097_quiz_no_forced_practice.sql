-- 097 — Plus de parties d'entraînement obligatoires (décision de Clem, 22 déc. 2026, « pour le début »).
-- Toute partie jouée après l'inscription compte pour le pays du joueur. Les bots restent disponibles sur demande, annoncés comme bots,
-- et ces parties-là ne comptent toujours pas.
-- Pour les remettre : quiz_practice_credit doit rendre 3 seulement si reader_profiles.quiz_demo_at est rempli, et 0 sinon.
create or replace function public.quiz_practice_credit(p_uid uuid) returns int
language sql immutable set search_path = public as $$ select 3 $$;
revoke all on function public.quiz_practice_credit(uuid) from public, anon, authenticated;
grant execute on function public.quiz_practice_credit(uuid) to service_role;

do $do$
declare r record; src text;
begin
  for r in select * from (values
    ('public.quiz_start(text,text)',
     'count(*) + case when exists (select 1 from reader_profiles where id = v_uid and quiz_demo_at is not null) then 3 else 0 end into v_n',
     'count(*) + quiz_practice_credit(v_uid) into v_n'),
    ('public.quiz_challenge_new()',
     'if (select count(*) from quiz_games where player_id = v_uid) < 3 and not exists (select 1 from reader_profiles where id = v_uid and quiz_demo_at is not null) then',
     'if (select count(*) from quiz_games where player_id = v_uid) + quiz_practice_credit(v_uid) < 3 then'),
    ('public.get_my_duels(integer)',
     '(select case when exists (select 1 from reader_profiles p, me where p.id = me.id and p.quiz_demo_at is not null) then 3 else 0 end)',
     'coalesce((select quiz_practice_credit(me.id) from me), 0)')
  ) as t(fn, old, new) loop
    src := pg_get_functiondef(r.fn::regprocedure);
    if position(r.new in src) > 0 then continue; end if;
    if (length(src) - length(replace(src, r.old, ''))) <> length(r.old) then raise exception 'Unexpected text in %. Nothing was changed.', r.fn; end if;
    execute replace(src, r.old, r.new);
  end loop;
end $do$;
