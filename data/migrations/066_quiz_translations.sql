-- 066 : ajouter une langue aux questions rédigées déjà en base (kind = 'text').
-- Décision de Clem (21 déc. 2026) : ajouter le turc, l'allemand et l'indonésien. Les questions rédigées portent leurs
-- traductions dans i18n ; cette fonction fusionne une langue de plus, question par question (clé : la phrase anglaise).
-- Les réponses faites seulement de chiffres (une année) sont reprises telles quelles.
create or replace function public.quiz_add_translations(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  it jsonb; v_done int := 0; v_missing jsonb := '[]'::jsonb; v_id bigint; v_opts jsonb; v_numeric boolean;
begin
  if jsonb_typeof(p) <> 'array' then raise exception 'Expected a list of translations'; end if;
  for it in select * from jsonb_array_elements(p) loop
    v_id := (select q.id from quiz_questions q where q.kind = 'text' and q.prompt = it ->> 'question');
    if v_id is null then
      v_missing := v_missing || jsonb_build_object('question', it ->> 'question', 'reason', 'question not in the bank');
      continue;
    end if;
    v_opts := (select q.options from quiz_questions q where q.id = v_id);
    v_numeric := not exists (select 1 from jsonb_array_elements(v_opts) o where (o ->> 'label') !~ '^[0-9 .,-]+$');
    if coalesce(it ->> 'lang', '') !~ '^[a-z]{2}$' or coalesce(btrim(it ->> 'prompt'), '') = '' then
      v_missing := v_missing || jsonb_build_object('question', it ->> 'question', 'reason', 'no language or no translated question');
      continue;
    end if;
    if not v_numeric and (jsonb_typeof(it -> 'options') is distinct from 'array' or jsonb_array_length(it -> 'options') <> jsonb_array_length(v_opts)) then
      v_missing := v_missing || jsonb_build_object('question', it ->> 'question', 'reason', 'answers not translated');
      continue;
    end if;
    update quiz_questions q
    set i18n = coalesce(q.i18n, '{}'::jsonb) || jsonb_build_object(it ->> 'lang', jsonb_build_object(
          'prompt', btrim(it ->> 'prompt'),
          'options', case when v_numeric then (select jsonb_agg(o ->> 'label' order by n) from jsonb_array_elements(v_opts) with ordinality as x(o, n)) else it -> 'options' end))
    where q.id = v_id;
    v_done := v_done + 1;
  end loop;
  return jsonb_build_object('translated', v_done, 'refused', v_missing);
end $$;
revoke execute on function public.quiz_add_translations(jsonb) from public, anon, authenticated;
grant execute on function public.quiz_add_translations(jsonb) to service_role;
