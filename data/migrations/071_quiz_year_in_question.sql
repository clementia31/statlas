-- 071 : l'année de la donnée part avec la question (21 déc. 2026, demande de Clem : « quand tu demandes une statistique sur l'inflation,
-- précise l'année »). Seulement pour les questions de statistiques (`stat`, `top`) ; l'année ne donne pas la réponse.
-- quiz_start est longue : on y ajoute un seul champ, et on s'arrête si elle n'est pas la version attendue (rien n'est alors modifié).
do $patch$
declare
  src text := pg_get_functiondef('public.quiz_start(text, text)'::regprocedure);
  a constant text := $old$'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt, 'i18n', q.i18n,$old$;
begin
  if position($new$'year', case when q.kind in$new$ in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 then
    raise exception 'quiz_start is not the expected version. Nothing was changed.';
  end if;
  execute replace(src, a, a || $new$ 'year', case when q.kind in ('stat', 'top') then q.data_year end,$new$);
end $patch$;
