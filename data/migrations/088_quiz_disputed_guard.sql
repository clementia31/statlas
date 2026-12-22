-- 088 : questions dont la réponse dépend d'une façon de compter (22 déc. 2026, audit). Elles sont mises de côté (active = false), jamais effacées.
-- Olympiques, handball féminin : notre total réunit l'Allemagne de l'Est et de l'Ouest, l'URSS et la Russie ; le CIO et l'IHF les comptent à part (l'or d'hiver revient alors à la Norvège).
-- Superficie : le Canada est 2e avec ses lacs, 4e sans. Touristes : la source compte aussi les visiteurs d'un jour dans certains pays ; seul le 1er rang est gardé.
-- Drapeaux : paires impossibles à distinguer. Un déclencheur, pour qu'une nouvelle fabrique ne les remette pas dans le jeu.
create or replace function public.quiz_question_disputed(p_kind text, p_slug text, p_key text, p_options jsonb, p_idx int) returns boolean
language sql immutable set search_path = public as $$
  select case
    when p_kind = 'flag' then exists (
      select 1 from (values ('id', 'mc'), ('id', 'pl'), ('mc', 'pl'), ('ro', 'td'), ('nl', 'lu')) p(a, b)
      where p_options @> jsonb_build_array(jsonb_build_object('iso', p.a)) and p_options @> jsonb_build_array(jsonb_build_object('iso', p.b)))
    when p_kind not in ('stat', 'top') then false
    when p_slug in ('olympics-summer-medals', 'olympics-summer-gold', 'olympics-winter-medals', 'olympics-winter-gold', 'handball-women-world-titles', 'handball-men-world-titles')
      then lower(p_options -> p_idx ->> 'iso') in ('de', 'ru') or (p_slug <> 'handball-men-world-titles' and p_key ~ '^rank\|[a-z-]+\|[2-9]\|')
    when p_slug = 'land-area' then p_key ~ '^rank\|land-area\|[23]\|'
    when p_slug = 'tourist-arrivals' then not (p_kind = 'top' and p_options -> p_idx ->> 'iso' is not null
      and (p_options -> p_idx ->> 'value')::numeric = (select max((o ->> 'value')::numeric) from jsonb_array_elements(p_options) o) and p_key !~ '^rank\|[a-z-]+\|[2-9]\|')
    else false end;
$$;
revoke execute on function public.quiz_question_disputed(text, text, text, jsonb, int) from public, anon, authenticated;
grant execute on function public.quiz_question_disputed(text, text, text, jsonb, int) to service_role;

create or replace function public.quiz_question_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if new.active and quiz_question_disputed(new.kind, new.indicator_slug, new.dedup_key, new.options, new.correct_idx) then new.active := false; end if;
  return new;
end $$;
revoke execute on function public.quiz_question_guard() from public, anon, authenticated;
grant execute on function public.quiz_question_guard() to service_role;
drop trigger if exists quiz_question_guard on public.quiz_questions;
create trigger quiz_question_guard before insert or update of active, options, correct_idx on public.quiz_questions for each row execute function public.quiz_question_guard();

update public.quiz_questions set active = false
where active and quiz_question_disputed(kind, indicator_slug, dedup_key, options, correct_idx);
