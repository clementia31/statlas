-- 079 : signaux pour repérer la triche (demande de Clem, 22 déc. 2026). Rien n'est bloqué ni affiché au joueur :
-- on enregistre seulement, à chaque réponse, son temps et le nombre de fois où l'écran du jeu a été quitté pendant
-- la question. Ces données ne se rattrapent pas : elles ne valent que pour les parties jouées après ce fichier.
-- La vue « Suspects » du Studio et le bouton « Ne plus compter » viendront ensuite (maquette à valider).
-- quiz_answer reçoit un troisième paramètre facultatif (p_away) : les pages déjà ouvertes, qui n'en envoient que deux,
-- continuent de fonctionner.

alter table public.quiz_games add column if not exists answer_ms int[] not null default '{}';
alter table public.quiz_games add column if not exists blurs smallint[] not null default '{}';

-- Temps de chaque réponse : ce que la réponse ajoute au temps total de la partie.
create or replace function public.quiz_games_times() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.step = old.step + 1 then new.answer_ms := old.answer_ms || greatest(new.total_ms - old.total_ms, 0); end if;
  return new;
end $$;
drop trigger if exists quiz_games_times on public.quiz_games;
create trigger quiz_games_times before update on public.quiz_games for each row execute function public.quiz_games_times();
revoke all on function public.quiz_games_times() from public, anon, authenticated;
grant execute on function public.quiz_games_times() to service_role;

do $do$
declare
  src text;
  h constant text := 'quiz_answer(p_game uuid, p_choice integer DEFAULT NULL::integer)';
  a constant text := E'    total_ms = total_ms + v_ms,\n';
begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'quiz_answer' and p.pronargs = 3) then return; end if;
  src := pg_get_functiondef('public.quiz_answer(uuid, integer)'::regprocedure);
  if (length(src) - length(replace(src, h, ''))) / length(h) <> 1 or (length(src) - length(replace(src, a, ''))) / length(a) <> 1 then
    raise exception 'quiz_answer is not the expected version. Nothing was changed.';
  end if;
  src := replace(src, h, 'quiz_answer(p_game uuid, p_choice integer DEFAULT NULL::integer, p_away integer DEFAULT 0)');
  src := replace(src, a, a || E'    blurs = blurs || least(greatest(coalesce(p_away, 0), 0), 99)::smallint,\n');
  drop function public.quiz_answer(uuid, integer);
  execute src;
  revoke all on function public.quiz_answer(uuid, integer, integer) from public, anon;
  grant execute on function public.quiz_answer(uuid, integer, integer) to authenticated, service_role;
end $do$;

select (select count(*) from information_schema.columns where table_name = 'quiz_games' and column_name in ('answer_ms', 'blurs')) as new_columns,
       (select string_agg(pronargs::text, ',') from pg_proc where proname = 'quiz_answer') as answer_arguments,
       has_function_privilege('authenticated', 'public.quiz_answer(uuid, integer, integer)', 'execute') as players_can_answer,
       has_function_privilege('anon', 'public.quiz_answer(uuid, integer, integer)', 'execute') as visitors_can_answer;
