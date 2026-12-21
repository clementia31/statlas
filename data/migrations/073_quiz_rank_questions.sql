-- 073 : questions de rang (21 déc. 2026, idée de Clem) : pour une même statistique, demander le premier, le deuxième, le troisième
-- et le cinquième du classement mondial. Plus de questions avec les mêmes données, à des niveaux différents.
-- Règles : le rang se compte sur les valeurs (deux pays à égalité partagent le même rang) ; un rang n'est retenu que si sa valeur
-- est à 1 % au moins de la valeur d'avant et de celle d'après ; en cas d'égalité, chaque pays à égalité donne sa propre question et
-- les autres pays à égalité ne sont jamais proposés parmi les réponses (règle de Clem). La phrase dit « lequel de ces pays » : elle reste
-- exacte même à égalité. Les rangs 1 et 2 déjà couverts par quiz_tops (« le pays le plus visité du monde ») ne sont pas refaits.

-- La clé d'une question « rang » inclut sa bonne réponse : deux pays à égalité font deux questions différentes.
create or replace function public.quiz_question_key()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.qkey := case
    when new.kind in ('capital', 'capital_of') and new.subject is not null then new.subject
    when new.kind = 'flag' then 'flag:' || new.prompt
    when new.kind in ('top', 'stat') then new.kind || ':' || new.prompt || ':' || coalesce(new.options -> new.correct_idx ->> 'iso', new.options -> new.correct_idx ->> 'label', new.correct_idx::text)
    else new.kind || ':' || new.prompt end;
  return new;
end $$;
update public.quiz_questions set kind = kind where kind = 'top';

create table if not exists public.quiz_ranks (
  indicator_slug text primary key,
  label text not null
);
alter table public.quiz_ranks enable row level security;
revoke all on public.quiz_ranks from anon, authenticated;
grant all on public.quiz_ranks to service_role;

insert into public.quiz_ranks (indicator_slug, label) values
  ('agriculture-share-gdp', 'share of agriculture in GDP'),
  ('exports-gdp', 'exports as a share of GDP'),
  ('gdp-nominal-per-capita-usd', 'nominal GDP per capita'),
  ('gdp-nominal-usd', 'nominal GDP'),
  ('inflation-rate-cpi', 'inflation rate'),
  ('public-debt-gdp-percent', 'public debt as a share of GDP'),
  ('tax-revenue-gdp', 'tax revenue as a share of GDP'),
  ('unemployment-rate', 'unemployment rate'),
  ('median-age', 'median age'),
  ('population-density', 'population density'),
  ('population-total', 'population'),
  ('women-in-parliament', 'share of women in parliament'),
  ('co2-emissions-total', 'total CO2 emissions'),
  ('forest-area-share', 'share of land covered by forest'),
  ('land-area', 'land area'),
  ('renewable-energy-share', 'share of renewable energy'),
  ('nobel-laureates', 'Nobel laureates by country of birth'),
  ('rd-expenditure-gdp', 'research spending as a share of GDP'),
  ('football-world-cup-titles', 'men''s football World Cup titles'),
  ('formula1-drivers-titles', 'Formula 1 drivers'' world titles'),
  ('olympics-summer-gold', 'Summer Olympic gold medals'),
  ('olympics-summer-medals', 'Summer Olympic medals'),
  ('olympics-winter-medals', 'Winter Olympic medals'),
  ('rugby-world-cup-titles', 'Rugby World Cup titles'),
  ('tennis-grand-slam-men', 'men''s Grand Slam titles won by its players'),
  ('tour-de-france-wins', 'Tour de France wins by its riders')
on conflict (indicator_slug) do update set label = excluded.label;

-- Fabrique, un thème à la fois : select * from quiz_generate_ranks('sport');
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
    where y.indicator_id = t.indicator_id and y.year = t.ref_year and not y.is_projection and y.value_number > 0;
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
