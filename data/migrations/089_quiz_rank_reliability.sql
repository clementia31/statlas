-- 089 : fiabilité des questions de classement (22 déc. 2026, suite de l'audit). Rien n'est effacé : active = false.
-- 1) « Premier au monde » exige que personne ne manque : si un pays sans valeur l'année de référence avait, dans les douze années d'avant,
--    une valeur qui l'aurait placé au-dessus (ou à moins de 10 % en dessous), la question est mise de côté. Exemples trouvés : l'inflation 2025
--    (la source n'a ni le Venezuela, ni le Soudan du Sud, ni le Soudan), l'indice de Gini 2021 (l'Afrique du Sud manque).
-- 2) Territoires (Hong Kong, Macao, Sainte-Hélène…) : jamais la réponse à « quel pays », et ils ne prennent plus de rang.
-- 3) Solde migratoire à partir de 2024 : c'est une hypothèse de l'ONU (retour des réfugiés ukrainiens), pas une mesure.
-- 4) Téléphones par habitant : la valeur des Fidji passe de 112 à 361 en un an à la source ; classement retiré.
-- 5) Ballon d'or de l'URSS (deux des trois lauréats sont ukrainiens) et tennis masculin au 3e rang (le total de la France dépend des éditions comptées).
create or replace function public.quiz_question_unreliable(p_kind text, p_slug text, p_year int, p_key text, p_options jsonb, p_idx int) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare v_iso text := lower(p_options -> p_idx ->> 'iso'); v_val numeric; v_ind uuid;
begin
  if p_kind not in ('stat', 'top') or p_slug is null then return false; end if;
  if p_slug = 'net-migration' and p_year >= 2024 then return true; end if;
  if p_slug = 'ballon-dor-wins' and v_iso = 'ru' then return true; end if;
  if exists (select 1 from quiz_pool p where p.iso = v_iso and not p.un_member and p.iso not in ('va', 'ps', 'tw', 'xk')) then return true; end if;
  if p_kind <> 'top' then return false; end if;
  if p_slug in ('mobile-subscriptions', 'inflation-rate-cpi') then return true; end if;
  if p_slug = 'tennis-grand-slam-men' and p_key like 'rank|tennis-grand-slam-men|3|%' then return true; end if;
  v_val := (p_options -> p_idx ->> 'value')::numeric;
  if v_val is null or v_val <= 0 then return false; end if;
  v_ind := (select id from indicator_catalog where slug = p_slug limit 1);
  return exists (
    select 1 from (
      select distinct on (y.entity_id) y.entity_id, y.year, y.value_number as val
      from obs_yearly y join quiz_pool p on p.id = y.entity_id
      where y.indicator_id = v_ind and y.year between p_year - 12 and p_year and not y.is_projection and y.value_number is not null
        and (p.un_member or p.iso in ('va', 'ps', 'tw', 'xk'))
      order by y.entity_id, y.year desc) l
    where l.year < p_year and l.val >= 0.9 * v_val);
end $$;
revoke execute on function public.quiz_question_unreliable(text, text, int, text, jsonb, int) from public, anon, authenticated;
grant execute on function public.quiz_question_unreliable(text, text, int, text, jsonb, int) to service_role;

create or replace function public.quiz_question_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if new.active and (quiz_question_disputed(new.kind, new.indicator_slug, new.dedup_key, new.options, new.correct_idx)
      or quiz_question_unreliable(new.kind, new.indicator_slug, new.data_year, new.dedup_key, new.options, new.correct_idx)) then new.active := false; end if;
  return new;
end $$;
revoke execute on function public.quiz_question_guard() from public, anon, authenticated;
grant execute on function public.quiz_question_guard() to service_role;

create or replace function public.quiz_generate_ranks(p_theme text, p_variants int default 3)
returns table (indicator text, questions bigint)
language plpgsql security definer set search_path = public set statement_timeout = '50s' as $$
declare t record; a record; n int; v_prompt text;
begin
  for t in
    select r.indicator_slug, r.label, c.id as indicator_id, c.ref_year, c.unit, c.source_name, i.theme,
           (select q.prompt_1 is not null from quiz_tops q where q.indicator_slug = r.indicator_slug) as has_1,
           (select q.prompt_2 is not null from quiz_tops q where q.indicator_slug = r.indicator_slug) as has_2
    from quiz_ranks r join quiz_indicators i on i.indicator_slug = r.indicator_slug join indicator_catalog c on c.slug = r.indicator_slug
    where i.theme = p_theme and c.ref_year is not null and c.source_name is not null
  loop
    update quiz_questions set active = false where kind = 'top' and dedup_key like 'rank|' || t.indicator_slug || '|%';
    create temp table if not exists _rank_v (id uuid, name text, iso text, val numeric, dr bigint, rk bigint) on commit drop;
    truncate _rank_v;
    insert into _rank_v
    select p.id, p.name, p.iso, y.value_number, dense_rank() over (order by y.value_number desc), row_number() over (order by y.value_number desc, p.id)
    from obs_yearly y join quiz_pool p on p.id = y.entity_id
    where y.indicator_id = t.indicator_id and y.year = t.ref_year and not y.is_projection and y.value_number > 0
      and (p.un_member or p.iso in ('va', 'ps', 'tw', 'xk'));  -- la phrase dit « quel pays » : Hong Kong, Macao, Sainte-Hélène… ne prennent plus de rang
    foreach n in array array[1, 2, 3, 5] loop
      continue when (n = 1 and coalesce(t.has_1, false)) or (n = 2 and coalesce(t.has_2, false));
      -- valeur du rang à 1 % au moins de ses deux voisines (la première n'a pas de voisine au-dessus)
      continue when not coalesce((
        select (b.val is null or b.val - x.val >= 0.01 * b.val) and c.val is not null and x.val - c.val >= 0.01 * x.val
        from (select distinct val from _rank_v where dr = n) x
        left join (select distinct val from _rank_v where dr = n - 1) b on true
        left join (select distinct val from _rank_v where dr = n + 1) c on true), false);
      v_prompt := format('World ranking by %s, from highest to lowest: which of these countries is %s?', t.label,
                         case n when 1 then 'first' when 2 then 'second' when 3 then 'third' else 'fifth' end);
      for a in select * from _rank_v where dr = n loop
        with c as (
          select g.i, x.id, x.name, x.iso, x.val, x.rnd
          from generate_series(1, p_variants * 3) as g(i)
          cross join lateral (
            select d.id, d.name, d.iso, d.val, random() as rnd
            from (select w.* from _rank_v w where w.rk <= 15 and w.val <> a.val and g.i is not null order by random() limit 3) d
            union all select a.id, a.name, a.iso, a.val, random()
          ) x
        ), o as (select c.*, (row_number() over (partition by c.i order by c.rnd) - 1)::int as pos from c),
        q as (
          select o.i, jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso, 'value', o.val) order by o.pos) as opts,
                 max(o.pos) filter (where o.id = a.id) as pos,
                 md5(string_agg(o.id::text, ',' order by o.id)) as key, count(*) as cnt
          from o group by o.i
        ), k as (select distinct on (q.key) q.* from q where q.cnt = 4 order by q.key, q.i)
        insert into quiz_questions (kind, theme, prompt, indicator_slug, data_year, unit, source, options, correct_idx, dedup_key, base_difficulty)
        select 'top', t.theme, v_prompt, t.indicator_slug, t.ref_year, t.unit, t.source_name, k.opts, k.pos,
               'rank|' || t.indicator_slug || '|' || n || '|' || a.id || '|' || k.key, case when n <= 2 then 2 else 3 end
        from k limit p_variants
        on conflict (dedup_key) do update
          set options = excluded.options, correct_idx = excluded.correct_idx, data_year = excluded.data_year, unit = excluded.unit,
              source = excluded.source, prompt = excluded.prompt, theme = excluded.theme, base_difficulty = excluded.base_difficulty, active = true;
      end loop;
    end loop;
    return query select t.indicator_slug, (select count(distinct qq.qkey) from quiz_questions qq where qq.kind = 'top' and qq.active and qq.dedup_key like 'rank|' || t.indicator_slug || '|%');
  end loop;
end $$;

revoke execute on function public.quiz_generate_ranks(text, int) from public, anon, authenticated;
grant execute on function public.quiz_generate_ranks(text, int) to service_role;

update public.quiz_questions set active = false
where active and kind in ('stat', 'top') and quiz_question_unreliable(kind, indicator_slug, data_year, dedup_key, options, correct_idx);
