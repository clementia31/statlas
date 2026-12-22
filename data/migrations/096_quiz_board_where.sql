-- 096 — Correctif (22 déc. 2026, signalé et approuvé par Clem : « DELETE requires a WHERE clause » au lancement d'une partie).
-- Supabase refuse, quand l'appel vient d'un visiteur ou d'un joueur, tout DELETE ou UPDATE sans WHERE, même à l'intérieur d'une fonction.
-- quiz_board_refresh en contenait deux : la table du classement est entièrement refaite à chaque calcul, c'est voulu, et il faut le dire (where true).
-- Lancée depuis l'éditeur SQL elle marchait ; déclenchée par la fin du duel d'un joueur, une heure après le dernier calcul, elle échouait :
-- la fin de la partie était perdue, puis le joueur ne pouvait plus en lancer une autre. quiz_build_pool a le même défaut (éditeur SQL seulement).
do $do$
declare r record; src text;
begin
  for r in select * from (values
    ('public.quiz_board_refresh(boolean)', 'delete from quiz_board;', 'delete from quiz_board where true;'),
    ('public.quiz_board_refresh(boolean)', E'from cum) as below\n  ) h;', E'from cum) as below\n  ) h\n  where true;'),
    ('public.quiz_build_pool()', 'delete from quiz_pool;', 'delete from quiz_pool where true;')
  ) as t(fn, old, new) loop
    src := pg_get_functiondef(r.fn::regprocedure);
    if position(r.new in src) > 0 then continue; end if;
    if (length(src) - length(replace(src, r.old, ''))) <> length(r.old) then raise exception 'Unexpected text in %. Nothing was changed.', r.fn; end if;
    execute replace(src, r.old, r.new);
  end loop;
end $do$;

-- Un souci dans le classement des joueurs n'empêche plus une partie de se finir : il est noté dans le journal de la base (warning), la partie continue.
create or replace function public.quiz_duels_board() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    perform quiz_board_refresh(false);
  exception when others then raise warning 'quiz_board_refresh failed: %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.quiz_board_refresh(boolean), public.quiz_duels_board(), public.quiz_build_pool() from public, anon, authenticated;
grant execute on function public.quiz_board_refresh(boolean), public.quiz_duels_board(), public.quiz_build_pool() to service_role;
select public.quiz_board_refresh(true);
