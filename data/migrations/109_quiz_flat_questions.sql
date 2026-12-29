-- 109 : questions de statistique dont les valeurs se touchent (29 déc. 2026, signalé par Clem).
-- Cas vu en jeu : « quel pays reçoit le plus d'argent de ses émigrés, par rapport à son économie ? », réponse Chili (0,03 % du PIB,
-- chiffre de la Banque mondiale), les trois autres pays encore plus près de zéro. L'écart exigé jusqu'ici était relatif
-- (30 % de moins que la bonne réponse) : entre 0,03 et 0,02, il est tenu, mais la question n'a aucun sens et l'écran affiche des zéros.
-- Règle ajoutée : l'écart entre la bonne réponse et la plus proche des autres doit valoir au moins 2 % de l'étendue de la statistique
-- dans le monde cette année-là (du 10e au 90e centile des pays). Les questions concernées sont mises de côté, jamais effacées.
create or replace function public.quiz_question_flat(p_kind text, p_slug text, p_year int, p_options jsonb, p_idx int)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare v_win numeric; v_gap numeric; v_spread numeric;
begin
  if p_kind <> 'stat' or p_slug is null or p_year is null then return false; end if;
  v_win := nullif(p_options -> p_idx ->> 'value', '')::numeric;
  if v_win is null then return false; end if;
  select min(abs((o.value ->> 'value')::numeric - v_win)) into v_gap
  from jsonb_array_elements(p_options) with ordinality as o(value, n)
  where o.n - 1 <> p_idx and nullif(o.value ->> 'value', '') is not null;
  if v_gap is null then return false; end if;
  select percentile_cont(0.9) within group (order by y.value_number) - percentile_cont(0.1) within group (order by y.value_number) into v_spread
  from obs_yearly y join indicators i on i.id = y.indicator_id join entities e on e.id = y.entity_id
  where i.slug = p_slug and y.year = p_year and not y.is_projection and e.entity_type = 'country' and y.value_number is not null;
  if v_spread is null or v_spread <= 0 then return false; end if;
  return v_gap < 0.02 * v_spread;
end $$;
revoke all on function public.quiz_question_flat(text, text, int, jsonb, int) from public, anon, authenticated;
grant execute on function public.quiz_question_flat(text, text, int, jsonb, int) to service_role;

create or replace function public.quiz_question_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if new.active and (quiz_question_disputed(new.kind, new.indicator_slug, new.dedup_key, new.options, new.correct_idx)
      or quiz_question_unreliable(new.kind, new.indicator_slug, new.data_year, new.dedup_key, new.options, new.correct_idx)
      or quiz_question_flat(new.kind, new.indicator_slug, new.data_year, new.options, new.correct_idx)) then new.active := false; end if;
  return new;
end $$;

-- Repasse sur les questions déjà en jeu : le déclencheur met de côté celles que la règle attrape.
update public.quiz_questions set active = active where kind = 'stat' and active;
-- La réserve de la partie d'essai ne doit pas garder une question mise de côté.
delete from public.quiz_demo_pool d using public.quiz_questions q where q.id = d.question_id and not q.active;
