-- 101 : des questions faciles et moyennes tirées de nos données (demande de Clem, 27 déc. 2026).
-- Constat : toutes les questions de statistique naissaient « difficiles », donc un débutant (3 faciles + 2 moyennes) n'en voyait jamais.
-- Ici : quatre pays que tout le monde connaît et un écart net entre la bonne réponse et les autres.
-- Les phrases sont celles de quiz_indicators, déjà traduites dans les onze langues : rien à changer sur le site.
-- À relancer après un import, à la suite de quiz_generate_theme : select * from quiz_generate_easy();
create or replace function public.quiz_generate_easy(p_variants int default 2)
returns table (theme text, easy bigint, medium bigint)
language plpgsql security definer set search_path = public set statement_timeout = '60s' as $$
declare qi record; v_rule text; v_prompt text; v_keys text[];
  v_known text[] := '{us,gb,fr,de,es,it,pt,ie,ch,se,no,dk,fi,be,nl,at,pl,gr,tr,ru,cn,jp,kr,in,id,th,vn,ph,pk,sa,ir,eg,ma,za,ng,ke,ca,mx,br,ar,cl,co,pe,au,nz,cu}';
begin
  for qi in
    select q.indicator_slug as slug, q.theme as th, q.prompt_highest, q.prompt_lowest, c.id as indicator_id, c.ref_year, c.unit, c.source_name,
           coalesce(r.lvl, 2)::smallint as lvl, coalesce(r.gap, 0.3) as gap
    from quiz_indicators q join indicator_catalog c on c.slug = q.indicator_slug
    left join (values
      -- Sujets que chacun peut deviner : niveau facile. gap : écart minimal entre la bonne réponse et la suivante.
      ('population-total', 1, 0.5), ('land-area', 1, 0.5), ('gdp-nominal-usd', 1, 0.5), ('gdp-nominal-per-capita-usd', 1, 0.5), ('population-density', 1, 0.6),
      ('life-expectancy-birth', 1, 0.12), ('human-development-index', 1, 0.12), ('median-age', 1, 0.25), ('fertility-rate', 1, 0.4), ('infant-mortality', 1, 0.6),
      ('population-65-plus', 1, 0.4), ('population-0-14', 1, 0.4), ('co2-emissions-total', 1, 0.5), ('internet-users', 1, 0.25), ('electricity-access', 1, 0.25),
      ('nobel-laureates', 1, 0.6), ('satellites-active', 1, 0.6), ('football-world-cup-titles', 1, 0.3), ('rugby-world-cup-titles', 1, 0.3),
      ('olympics-summer-medals', 1, 0.6), ('olympics-winter-medals', 1, 0.6), ('tour-de-france-wins', 1, 0.5), ('hosts-olympics-summer', 1, 0.5),
      -- Valeurs resserrées entre les pays : un écart plus petit est déjà net.
      ('female-labor-participation', 2, 0.15), ('services-share-gdp', 2, 0.2), ('urban-population-share', 2, 0.25), ('gini-index', 2, 0.2)
    ) r(s, lvl, gap) on r.s = q.indicator_slug
    where c.ref_year is not null and c.source_name is not null
      and q.indicator_slug not in ('inflation-rate-cpi', 'net-migration', 'mobile-subscriptions', 'gdp-real-constant-prices', 'tourist-arrivals', 'tax-revenue-gdp')
    order by q.indicator_slug
  loop
    v_keys := '{}';
    foreach v_rule in array array['highest', 'lowest'] loop
      v_prompt := case v_rule when 'highest' then qi.prompt_highest else qi.prompt_lowest end;
      continue when v_prompt is null;
      with v as materialized (
        select p.id, p.name, p.iso, y.value_number as val
        from obs_yearly y join quiz_pool p on p.id = y.entity_id
        where y.indicator_id = qi.indicator_id and y.year = qi.ref_year and not y.is_projection and y.value_number >= 0 and p.iso = any (v_known)
      ), w as (
        select v.*, g.n from v cross join generate_series(1, p_variants) as g(n) where v_rule = 'lowest' or v.val > 0
      ), o as (
        -- Tirage stable (md5) : relancer la fabrique redonne les mêmes questions, sans rouvrir celles que Clem a retirées.
        select w.id as win, w.n, x.id, x.name, x.iso, x.val,
               (row_number() over (partition by w.id, w.n order by md5(w.id::text || x.id::text || w.n::text || qi.slug || 'place')) - 1)::int as pos
        from w cross join lateral (
          select w.id, w.name, w.iso, w.val
          union all
          select l.id, l.name, l.iso, l.val from (
            select l.* from v l
            where l.id <> w.id and case when v_rule = 'highest' then l.val <= w.val * (1 - qi.gap) else w.val <= l.val * (1 - qi.gap) end
            order by md5(w.id::text || l.id::text || w.n::text || qi.slug || v_rule) limit 3) l
        ) x
      ), k as (
        select distinct on (dk) z.* from (
          select 'easy|' || qi.slug || '|' || v_rule || '|' || o.win::text || '|' || md5(string_agg(o.id::text, ',' order by o.id)) as dk,
                 jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso, 'value', o.val) order by o.pos) as opts,
                 max(o.pos) filter (where o.id = o.win) as pos
          from o group by o.win, o.n having count(*) = 4) z
        order by dk
      ), ins as (
        insert into quiz_questions (kind, theme, prompt, indicator_slug, data_year, unit, source, options, correct_idx, dedup_key, base_difficulty)
        select 'stat', qi.th, v_prompt, qi.slug, qi.ref_year, qi.unit, qi.source_name, k.opts, k.pos, k.dk, qi.lvl from k
        on conflict (dedup_key) do update
          set options = excluded.options, correct_idx = excluded.correct_idx, data_year = excluded.data_year, unit = excluded.unit,
              source = excluded.source, prompt = excluded.prompt, theme = excluded.theme, base_difficulty = excluded.base_difficulty
        returning dedup_key
      )
      select v_keys || coalesce(array_agg(ins.dedup_key), '{}') into v_keys from ins;
    end loop;
    -- Une question que les nouvelles données ne permettent plus est mise de côté, jamais effacée.
    update quiz_questions q set active = false
    where q.kind = 'stat' and q.indicator_slug = qi.slug and q.dedup_key like 'easy|%' and q.active and q.dedup_key <> all (v_keys);
  end loop;

  return query
    select q.theme, count(distinct q.qkey) filter (where q.difficulty = 1), count(distinct q.qkey) filter (where q.difficulty = 2)
    from quiz_questions q where q.dedup_key like 'easy|%' and q.active group by q.theme order by q.theme;
end $$;
revoke all on function public.quiz_generate_easy(int) from public, anon, authenticated;
grant execute on function public.quiz_generate_easy(int) to service_role;

-- L'ancienne fabrique mettait de côté toutes les statistiques d'un indicateur avant de les refaire : elle laisse désormais celles-ci tranquilles.
do $do$
declare src text; a text := 'update quiz_questions set active = false where kind = ''stat'' and indicator_slug = p_slug;';
begin
  src := pg_get_functiondef('public.quiz_generate_one(text, int)'::regprocedure);
  if position('easy|%' in src) = 0 then
    if position(a in src) = 0 then raise exception 'quiz_generate_one: texte attendu introuvable'; end if;
    execute replace(src, a, 'update quiz_questions set active = false where kind = ''stat'' and indicator_slug = p_slug and dedup_key not like ''easy|%'';');
  end if;
end $do$;
