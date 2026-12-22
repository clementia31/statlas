-- 092 — Quiz : questions rédigées acceptées pour les thèmes « Planet » et « Science » (22 déc. 2026, demande de Clem).
-- Aucune table modifiée. À lancer dans Supabase avec « Run without RLS ». Relançable sans risque.

create or replace function public.quiz_add_proposals(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  it jsonb; v_added int := 0; v_refused jsonb := '[]'::jsonb; v_why text; v_lang text; v_numeric boolean; v_id bigint;
  langs constant text[] := array['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id'];
begin
  if jsonb_typeof(p) <> 'array' then raise exception 'Expected a list of questions'; end if;
  for it in select * from jsonb_array_elements(p) loop
    v_why := null;
    v_numeric := not exists (select 1 from jsonb_array_elements_text(coalesce(it -> 'options', '[]'::jsonb)) o where o !~ '^[0-9 .,-]+$');
    if coalesce(btrim(it ->> 'question'), '') = '' then v_why := 'no question';
    elsif coalesce(it ->> 'theme', '') not in ('history', 'geography', 'culture', 'cinema', 'food', 'planet', 'science') then v_why := 'unknown theme';
    elsif jsonb_typeof(it -> 'options') <> 'array' or jsonb_array_length(it -> 'options') <> 4 then v_why := 'four answers are needed';
    elsif (select count(distinct o) from jsonb_array_elements_text(it -> 'options') o) <> 4 then v_why := 'two answers are the same';
    elsif coalesce(it ->> 'answer', '') !~ '^[0-3]$' then v_why := 'answer must be 0, 1, 2 or 3';
    elsif coalesce(btrim(it ->> 'source'), '') = '' then v_why := 'no source';
    elsif coalesce(it ->> 'level', '') !~ '^[1-3]$' then v_why := 'level must be 1, 2 or 3';
    else
      foreach v_lang in array langs loop
        if coalesce(btrim(it #>> array['i18n', v_lang, 'question']), '') = '' then v_why := 'question not translated: ' || v_lang; exit; end if;
        if not v_numeric and (jsonb_typeof(it #> array['i18n', v_lang, 'options']) is distinct from 'array' or jsonb_array_length(it #> array['i18n', v_lang, 'options']) <> 4
           or exists (select 1 from jsonb_array_elements_text(it #> array['i18n', v_lang, 'options']) o where btrim(o) = '')) then
          v_why := 'answers not translated: ' || v_lang; exit;
        end if;
      end loop;
    end if;
    if v_why is null and exists (select 1 from quiz_questions where dedup_key = 'text|' || md5(lower(btrim(it ->> 'question')))) then v_why := 'already in the bank'; end if;
    if v_why is not null then
      v_refused := v_refused || jsonb_build_object('question', it ->> 'question', 'reason', v_why);
      continue;
    end if;
    insert into quiz_questions (kind, theme, prompt, source, options, correct_idx, dedup_key, base_difficulty, active, review, note, i18n, data_year)
    values ('text', it ->> 'theme', btrim(it ->> 'question'), btrim(it ->> 'source'),
            (select jsonb_agg(jsonb_build_object('label', o) order by n) from jsonb_array_elements_text(it -> 'options') with ordinality as x(o, n)),
            (it ->> 'answer')::smallint, 'text|' || md5(lower(btrim(it ->> 'question'))), (it ->> 'level')::smallint, false, 'to_approve', nullif(btrim(coalesce(it ->> 'note', '')), ''),
            (select jsonb_object_agg(l, jsonb_build_object('prompt', it #>> array['i18n', l, 'question'], 'options', case when v_numeric then it -> 'options' else it #> array['i18n', l, 'options'] end)) from unnest(langs) l),
            null)
    returning id into v_id;
    v_added := v_added + 1;
  end loop;
  return jsonb_build_object('added', v_added, 'refused', v_refused);
end $function$;
revoke execute on function public.quiz_add_proposals(jsonb) from public, anon, authenticated;
grant execute on function public.quiz_add_proposals(jsonb) to service_role;

