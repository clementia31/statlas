-- 106 : Studio › Quiz › Players, voir tous les joueurs (28 déc. 2026, demande de Clem : la liste s'arrêtait aux 100 premiers).
-- studio_quiz_players reçoit un quatrième paramètre, p_offset, et accepte jusqu'à 5 000 lignes par appel (300 avant). Le reste de la fonction ne change pas :
-- elle est reprise telle qu'elle est dans la base (migrations 063 et 098), avec deux remplacements vérifiés. Relançable.
do $do$
declare
  src text; a constant text := 'p_limit integer DEFAULT 100)'; b constant text := 'p_limit integer DEFAULT 100, p_offset integer DEFAULT 0)';
  c constant text := 'coalesce(p_limit, 100), 1), 300)) x'; d constant text := 'coalesce(p_limit, 100), 1), 5000) offset greatest(coalesce(p_offset, 0), 0)) x';
begin
  if to_regprocedure('public.studio_quiz_players(uuid,text,integer,integer)') is null then
    src := pg_get_functiondef('public.studio_quiz_players(uuid,text,integer)'::regprocedure);
    if (length(src) - length(replace(src, a, ''))) <> length(a) or (length(src) - length(replace(src, c, ''))) <> length(c) then
      raise exception 'studio_quiz_players: texte attendu introuvable, rien n''a été changé';
    end if;
    execute replace(replace(src, a, b), c, d);
  end if;
  revoke all on function public.studio_quiz_players(uuid, text, integer, integer) from public, anon, authenticated;
  grant execute on function public.studio_quiz_players(uuid, text, integer, integer) to service_role;
  drop function if exists public.studio_quiz_players(uuid, text, integer);
end $do$;
