-- 105 : grec (el) et polonais (pl) pour les 1 005 questions rédigées (28 déc. 2026, demande de Clem : publicités « Turquie ou Grèce » et « Pologne ou Allemagne »).
-- 1) Journal privé du chargement. 2) Lecture des deux fichiers de traduction à un envoi précis, comparaison des réponses anglaises de la base
--    avec celles sur lesquelles la traduction a été écrite (les réponses se traduisent par leur place : une réponse changée dans la base
--    décalerait la traduction), puis chargement par quiz_add_translations. Une question dont les réponses diffèrent n'est PAS chargée : elle est notée.
-- 3) quiz_add_proposals refuse tout nouveau lot sans grec ni polonais, seulement si les deux langues sont complètes. Relançable.

create table if not exists public.quiz_translation_log (
  id bigint generated always as identity primary key, lang text not null, loaded_at timestamptz not null default now(),
  in_file int not null, translated int not null, mismatched jsonb not null, refused jsonb not null, still_missing jsonb not null, proposals_require boolean not null default false);
alter table public.quiz_translation_log enable row level security;
revoke all on public.quiz_translation_log from public, anon, authenticated;
grant select, insert on public.quiz_translation_log to service_role;

do $do$
declare
  v_base constant text := 'https://raw.githubusercontent.com/clementia31/statlas/7ef27a184a2b7f414490dab5b785108c794e0bc4/data/seeds/quiz/';
  v_lang text; v_status int; v_txt text; v_items jsonb; v_bad jsonb; v_good jsonb; v_res jsonb; v_left jsonb; v_complete boolean := true;
  v_src text; a constant text := '''tr'', ''de'', ''id'']'; b constant text := '''tr'', ''de'', ''id'', ''el'', ''pl'']';
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '25000');
  foreach v_lang in array array['el', 'pl'] loop
    v_status := (select r.status from extensions.http_get(v_base || v_lang || '-001.json') r);
    v_txt := (select r.content from extensions.http_get(v_base || v_lang || '-001.json') r);
    if v_status is distinct from 200 or coalesce(length(v_txt), 0) < 100000 then raise exception 'Fichier % illisible (statut %, % caractères)', v_lang, v_status, coalesce(length(v_txt), 0); end if;
    v_items := v_txt::jsonb;
    if jsonb_typeof(v_items) <> 'array' or jsonb_array_length(v_items) <> 1005 then raise exception 'Fichier % : 1 005 traductions attendues', v_lang; end if;
    -- Réponses anglaises de la base (dans l'ordre) contre celles du fichier.
    v_bad := coalesce((select jsonb_agg(jsonb_build_object('question', it ->> 'question', 'file', it -> 'en', 'base', x.labels))
      from jsonb_array_elements(v_items) it
      join public.quiz_questions q on q.kind = 'text' and q.prompt = it ->> 'question'
      cross join lateral (select jsonb_agg(o ->> 'label' order by n) as labels from jsonb_array_elements(q.options) with ordinality as z(o, n)) x
      where it ? 'en' and x.labels is distinct from it -> 'en'), '[]'::jsonb);
    v_good := coalesce((select jsonb_agg(it) from jsonb_array_elements(v_items) it
      where not exists (select 1 from jsonb_array_elements(v_bad) m where m ->> 'question' = it ->> 'question')), '[]'::jsonb);
    v_res := public.quiz_add_translations(v_good);
    -- Questions rédigées de la base (hors calcul mental) restées sans cette langue.
    v_left := coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'question', q.prompt) order by q.id) from public.quiz_questions q
      where q.kind = 'text' and q.theme <> 'math' and not (coalesce(q.i18n, '{}'::jsonb) ? v_lang)), '[]'::jsonb);
    if jsonb_array_length(v_left) > 0 then v_complete := false; end if;
    insert into public.quiz_translation_log (lang, in_file, translated, mismatched, refused, still_missing)
    values (v_lang, jsonb_array_length(v_items), (v_res ->> 'translated')::int, v_bad, coalesce(v_res -> 'refused', '[]'::jsonb), v_left);
  end loop;
  -- Tout nouveau lot doit désormais porter le grec et le polonais, mais seulement si la banque est complète dans les deux langues.
  if v_complete then
    v_src := pg_get_functiondef('public.quiz_add_proposals(jsonb)'::regprocedure);
    if position(b in v_src) = 0 then
      if position(a in v_src) = 0 then raise exception 'quiz_add_proposals: texte attendu introuvable'; end if;
      execute replace(v_src, a, b);
    end if;
    update public.quiz_translation_log l set proposals_require = true where l.id in (select id from public.quiz_translation_log order by id desc limit 2);
  end if;
end $do$;
