-- Migration 114 (31 déc. 2026) : une même phrase peut porter plusieurs questions quand la bonne réponse change.
-- Besoin : lot 23 (villes). « Brazil: which of these cities is in this country? » existe pour Rio, Recife, Manaus… ;
-- quiz_add_proposals refusait la deuxième (« already in the bank ») car sa clé ne lisait que la phrase.
-- Règle : la première question d'une phrase garde l'ancienne clé (rien ne change pour les lots déjà chargés, un lot relancé
-- est toujours refusé) ; une question de même phrase mais d'une autre bonne réponse reçoit une clé « phrase + réponse ».
-- Le jeu les distingue déjà (qkey = énoncé + bonne réponse, migration 070). Relançable.
create or replace function public.quiz_text_key(p_question text, p_answer text) returns text
language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from quiz_questions q
                 where q.dedup_key = 'text|' || md5(lower(btrim(p_question)))
                   and lower(btrim(q.options -> q.correct_idx ->> 'label')) is distinct from lower(btrim(p_answer)))
      then 'text|' || md5(lower(btrim(p_question)) || '|' || lower(btrim(p_answer)))
    else 'text|' || md5(lower(btrim(p_question)))
  end
$$;
revoke execute on function public.quiz_text_key(text, text) from public, anon, authenticated;
grant execute on function public.quiz_text_key(text, text) to service_role;

do $do$
declare
  v_src text;
  a text := $a$'text|' || md5(lower(btrim(it ->> 'question')))$a$;
  b text := $b$quiz_text_key(it ->> 'question', it -> 'options' ->> (it ->> 'answer')::int)$b$;
begin
  v_src := pg_get_functiondef('public.quiz_add_proposals(jsonb)'::regprocedure);
  if position(b in v_src) = 0 then
    if position(a in v_src) = 0 then raise exception 'quiz_add_proposals: texte attendu introuvable'; end if;
    execute replace(v_src, a, b);
  end if;
end $do$;

-- Le jeu : pour une question rédigée, la clé « déjà vue » lit aussi la bonne réponse. Sans cela, avoir vu « Brazil: … » avec Rio
-- ferait passer pour déjà vues celles de Recife et de Manaus. Les autres familles gardent leur clé.
do $do$
declare
  v_src text;
  a text := $a$else new.kind || ':' || new.prompt end;$a$;
  b text := $b$when new.kind = 'text' then 'text:' || new.prompt || ':' || coalesce(new.options -> new.correct_idx ->> 'label', new.correct_idx::text)
    else new.kind || ':' || new.prompt end;$b$;
begin
  v_src := pg_get_functiondef('public.quiz_question_key()'::regprocedure);
  if position($c$when new.kind = 'text' then$c$ in v_src) = 0 then
    if position(a in v_src) = 0 then raise exception 'quiz_question_key: texte attendu introuvable'; end if;
    execute replace(v_src, a, b);
  end if;
end $do$;
-- Clés recalculées pour les questions rédigées déjà en base (le déclencheur se relance sur « kind »).
update public.quiz_questions set kind = kind
where kind = 'text' and qkey is distinct from 'text:' || prompt || ':' || coalesce(options -> correct_idx ->> 'label', correct_idx::text);
