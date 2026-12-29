-- 111 : règle « valeurs qui se touchent », troisième réglage (29 déc. 2026). Après la 110, 132 questions restaient de côté sur la
-- vraie base ; les exemples lus par Clem et Claude montrent encore de bonnes questions parmi elles (PIB par habitant : Tunisie
-- 4 181 $ contre Angola 3 156 $ ; santé : Thaïlande 327 $ contre Maroc 232 $ ; superficie : Bangladesh contre Tunisie).
-- Règle :
--   a) même affichage à l'écran (inchangé) ;
--   b) écart sous 2 % de l'étendue mondiale, du mauvais côté de la médiane, ET écart peu net : moins de 15 % de la bonne
--      réponse, ou moins de 0,5 % de l'étendue ;
--   c) « le plus » dont la bonne réponse est négative (« solde migratoire le plus élevé : -6 987 »).
-- Les questions que la 110 avait mises de côté et que cette règle ne retient plus reviennent en jeu (hors « to_approve »).
-- À lancer une fois, après la 110.

alter function public.quiz_question_flat(text, text, int, jsonb, int, text) rename to quiz_question_flat_110;

create or replace function public.quiz_question_flat(p_kind text, p_slug text, p_year int, p_options jsonb, p_idx int, p_unit text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare v_win numeric; v_near numeric; v_gap numeric; v_max numeric; v_min numeric; v_spread numeric; v_mid numeric;
begin
  if p_kind <> 'stat' or p_slug is null or p_year is null then return false; end if;
  v_win := nullif(p_options -> p_idx ->> 'value', '')::numeric;
  if v_win is null then return false; end if;
  select (o.value ->> 'value')::numeric into v_near
  from jsonb_array_elements(p_options) with ordinality as o(value, n)
  where o.n - 1 <> p_idx and nullif(o.value ->> 'value', '') is not null
  order by abs((o.value ->> 'value')::numeric - v_win) limit 1;
  if v_near is null then return false; end if;
  if quiz_shown(v_win, p_unit) = quiz_shown(v_near, p_unit) then return true; end if;
  select max((o.value ->> 'value')::numeric), min((o.value ->> 'value')::numeric) into v_max, v_min
  from jsonb_array_elements(p_options) as o(value) where nullif(o.value ->> 'value', '') is not null;
  select percentile_cont(0.9) within group (order by y.value_number) - percentile_cont(0.1) within group (order by y.value_number),
         percentile_cont(0.5) within group (order by y.value_number) into v_spread, v_mid
  from obs_yearly y join indicators i on i.id = y.indicator_id join entities e on e.id = y.entity_id
  where i.slug = p_slug and y.year = p_year and not y.is_projection and e.entity_type = 'country' and y.value_number is not null;
  if v_spread is null or v_spread <= 0 then return false; end if;
  v_gap := abs(v_win - v_near);
  -- c) « le plus » dont la bonne réponse est négative (solde migratoire, croissance) : la question se lit mal.
  if v_win = v_max and v_win < 0 then return true; end if;
  -- b) petit écart du mauvais côté, sauf si l'écart reste net : 15 % au moins de la bonne réponse et 0,5 % au moins de l'étendue.
  return v_gap < 0.02 * v_spread and ((v_win = v_max and v_win < v_mid) or (v_win = v_min and v_win > v_mid))
     and (v_gap < 0.15 * abs(v_win) or v_gap < 0.005 * v_spread);
end $$;
revoke all on function public.quiz_question_flat(text, text, int, jsonb, int, text) from public, anon, authenticated;
grant execute on function public.quiz_question_flat(text, text, int, jsonb, int, text) to service_role;

update public.quiz_questions set active = true
where kind = 'stat' and not active and review is null
  and public.quiz_question_flat_110(kind, indicator_slug, data_year, options, correct_idx, unit);
update public.quiz_questions set active = active where kind = 'stat' and active;
delete from public.quiz_demo_pool d using public.quiz_questions q where q.id = d.question_id and not q.active;
drop function public.quiz_question_flat_110(text, text, int, jsonb, int, text);
