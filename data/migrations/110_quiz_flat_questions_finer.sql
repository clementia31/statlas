-- 110 : règle « valeurs qui se touchent » affinée (29 déc. 2026). La règle de la migration 109 (écart sous 2 % de l'étendue mondiale)
-- mettait de côté trop de questions justes : sur la vraie base, environ 400, surtout « le plus petit / le plus faible » entre pays
-- aux valeurs basses (PIB par habitant, densité, superficie), où l'écart est petit en valeur mais net en proportion.
-- Nouvelle règle, plus proche du défaut vu en jeu (Chili 0,03 % contre 0,02 %, affichés « 0,0 % ») :
--   a) la bonne réponse et la réponse la plus proche s'écrivent pareil à l'écran (même arrondi que lib/format.ts) ; ou
--   b) l'écart vaut moins de 2 % de l'étendue mondiale ET la question est posée du mauvais côté : « le plus » entre pays tous
--      sous la médiane mondiale, ou « le moins » entre pays tous au-dessus.
-- Les questions mises de côté par la seule règle 109 sont remises en jeu ; le déclencheur les repasse aux autres contrôles.

-- Ce que le jeu affiche pour une valeur : mêmes arrondis que formatValue (lib/format.ts). À tenir à jour avec ce fichier.
create or replace function public.quiz_shown_short(p_val numeric) returns text language sql immutable as $$
  select case when abs(p_val) >= 1e12 then round(p_val / 1e12, 2)::text || 'T' when abs(p_val) >= 1e9 then round(p_val / 1e9, 2)::text || 'B'
              when abs(p_val) >= 1e6 then round(p_val / 1e6, 2)::text || 'M' when abs(p_val) >= 1e4 then round(p_val / 1e3, 1)::text || 'K'
              else round(p_val, 0)::text end
$$;

create or replace function public.quiz_shown(p_val numeric, p_unit text) returns text language sql immutable as $$
  select case
    when p_val is null then null
    when u like '%million' then public.quiz_shown_short(p_val * 1e6)
    when u = 'people' then public.quiz_shown_short(p_val)
    when u like 'percent%' then round(p_val, 1)::text
    when u = 'index (0-1)' then round(p_val, 3)::text
    when u like 'index%' then round(p_val, 1)::text
    when u = 'years' then round(p_val, 1)::text
    when u = 'children per woman' then round(p_val, 2)::text
    when u like '%per sq mi%' then round(p_val, 0)::text
    when u like 't co2%' then round(p_val, 2)::text
    when u = 'mt co2e' then round(p_val, case when p_val < 10 then 2 when p_val < 1000 then 1 else 0 end)::text
    when u = 'people per km2' then round(p_val, case when p_val < 10 then 1 else 0 end)::text
    when u = 'km2' then public.quiz_shown_short(p_val)
    when u like 'per %' then round(p_val, case when p_val < 10 then 2 else 1 end)::text
    when u = 'µg/m3' then round(p_val, 1)::text
    when u like '%dollar%' or u = 'usd' then public.quiz_shown_short(p_val)
    when u in ('titles', 'medals', 'awards', 'wins', 'laureates', 'satellites') then round(p_val, 0)::text
    else round(p_val, case when abs(p_val) < 10 then 2 else 0 end)::text end
  from (select lower(coalesce(p_unit, '')) as u) x
$$;
-- L'ancienne règle, gardée le temps de retrouver ce qu'elle a mis de côté (effacée à la fin).
alter function public.quiz_question_flat(text, text, int, jsonb, int) rename to quiz_question_flat_109;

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
  return v_gap < 0.02 * v_spread and ((v_win = v_max and v_win < v_mid) or (v_win = v_min and v_win > v_mid));
end $$;
revoke all on function public.quiz_question_flat(text, text, int, jsonb, int, text) from public, anon, authenticated;
grant execute on function public.quiz_question_flat(text, text, int, jsonb, int, text) to service_role;
revoke all on function public.quiz_shown(numeric, text) from public, anon, authenticated;
revoke all on function public.quiz_shown_short(numeric) from public, anon, authenticated;
grant execute on function public.quiz_shown(numeric, text) to service_role;
grant execute on function public.quiz_shown_short(numeric) to service_role;

create or replace function public.quiz_question_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if new.active and (quiz_question_disputed(new.kind, new.indicator_slug, new.dedup_key, new.options, new.correct_idx)
      or quiz_question_unreliable(new.kind, new.indicator_slug, new.data_year, new.dedup_key, new.options, new.correct_idx)
      or quiz_question_flat(new.kind, new.indicator_slug, new.data_year, new.options, new.correct_idx, new.unit)) then new.active := false; end if;
  return new;
end $$;

-- Remise en jeu de ce que la règle 109 avait mis de côté ; le déclencheur garde de côté ce que les règles actuelles attrapent.
update public.quiz_questions set active = true
where kind = 'stat' and not active and review is null
  and public.quiz_question_flat_109(kind, indicator_slug, data_year, options, correct_idx);
-- Et passage de la nouvelle règle sur tout ce qui est en jeu.
update public.quiz_questions set active = active where kind = 'stat' and active;
delete from public.quiz_demo_pool d using public.quiz_questions q where q.id = d.question_id and not q.active;
drop function public.quiz_question_flat_109(text, text, int, jsonb, int);
