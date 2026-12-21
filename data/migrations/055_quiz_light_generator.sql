-- Statlas Quiz : fabrique de questions en petits passages (21 déc. 2026).
-- Le jour du lancement des blocs de la migration 054, la base de Clem a cessé de répondre (projet « Unhealthy », redémarré).
-- Cause non établie : rejouée sur 1,6 million de valeurs en local, l'ancienne fabrique prend moins d'une seconde.
-- Par prudence : une liste de pays préparée une fois (quiz_pool), puis un indicateur à la fois, en une requête chacun,
-- et une limite de temps par commande (elle s'arrête d'elle-même au lieu de bloquer la base).
drop function if exists public.quiz_generate(int, int);

create table if not exists public.quiz_pool (
  id uuid primary key,
  name text not null,
  iso text not null,
  pop numeric not null default 0,
  un_member boolean not null default false
);
alter table public.quiz_pool enable row level security;
revoke all on public.quiz_pool from anon, authenticated;
grant all on public.quiz_pool to service_role;

-- 1) Liste des pays du jeu : code ISO à deux lettres, dernière population connue, appartenance à l'ONU.
create or replace function public.quiz_build_pool() returns bigint
language plpgsql security definer set search_path = public set statement_timeout = '20s' as $$
declare v_pop uuid; v_n bigint;
begin
  select id into v_pop from indicators where slug = 'population-total';
  delete from quiz_pool;
  insert into quiz_pool (id, name, iso, pop, un_member)
  select e.id, e.name_default, lower(e.iso_code), coalesce(p.v, 0), coalesce(cf.un_member, false)
  from entities e
  left join (
    select distinct on (y.entity_id) y.entity_id, y.value_number as v
    from obs_yearly y where y.indicator_id = v_pop and not y.is_projection and y.value_number is not null
    order by y.entity_id, y.year desc
  ) p on p.entity_id = e.id
  left join country_facts cf on cf.entity_id = e.id
  where e.entity_type = 'country' and e.iso_code is not null and length(e.iso_code) = 2;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

-- 2) Questions d'un indicateur. Mêmes règles qu'avant : année de référence, jamais de projection, écart d'au moins 8 %.
create or replace function public.quiz_generate_one(p_slug text, p_per_rule int default 40)
returns table (indicator text, questions bigint)
language plpgsql security definer set search_path = public set statement_timeout = '20s' as $$
declare qi record; v_rule text; v_prompt text;
begin
  select q.indicator_slug, q.theme as q_theme, q.prompt_highest, q.prompt_lowest, q.min_population,
         c.id as indicator_id, c.ref_year, c.unit, c.source_name
  into qi
  from quiz_indicators q join indicator_catalog c on c.slug = q.indicator_slug
  where q.indicator_slug = p_slug and c.ref_year is not null and c.source_name is not null;
  if not found then
    return query select p_slug, 0::bigint;
    return;
  end if;

  update quiz_questions set active = false where kind = 'stat' and indicator_slug = p_slug;

  foreach v_rule in array array['highest', 'lowest'] loop
    v_prompt := case v_rule when 'highest' then qi.prompt_highest else qi.prompt_lowest end;
    continue when v_prompt is null;
    with v as materialized (
      select p.id, p.name, p.iso, y.value_number as val
      from obs_yearly y join quiz_pool p on p.id = y.entity_id
      where y.indicator_id = qi.indicator_id and y.year = qi.ref_year and not y.is_projection
        and y.value_number is not null and p.pop >= qi.min_population
    ), c as (
      select g.n, x.id, x.name, x.iso, x.val, x.rnd
      from generate_series(1, p_per_rule * 4) as g(n)
      cross join lateral (select v.id, v.name, v.iso, v.val, random() as rnd from v where g.n is not null order by random() limit 4) x
    ), o as (
      select c.*, (row_number() over (partition by c.n order by c.rnd) - 1)::int as pos,
             row_number() over (partition by c.n order by case when v_rule = 'highest' then -c.val else c.val end, c.id) as rk
      from c
    ), q as (
      select o.n, jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso, 'value', o.val) order by o.pos) as opts,
             max(o.pos) filter (where o.rk = 1) as pos, max(o.val) filter (where o.rk = 1) as a, max(o.val) filter (where o.rk = 2) as b,
             md5(string_agg(o.id::text, ',' order by o.id)) as key, count(*) as cnt
      from o group by o.n
    ), k as (
      select distinct on (q.key) q.* from q
      where q.cnt = 4 and q.a <> q.b and abs(q.a - q.b) >= 0.08 * greatest(abs(q.a), abs(q.b))
      order by q.key, q.n
    )
    insert into quiz_questions (kind, theme, prompt, indicator_slug, data_year, unit, source, options, correct_idx, dedup_key)
    select 'stat', qi.q_theme, v_prompt, qi.indicator_slug, qi.ref_year, qi.unit, qi.source_name, k.opts, k.pos,
           qi.indicator_slug || '|' || v_rule || '|' || k.key
    from k limit p_per_rule
    on conflict (dedup_key) do update
      set options = excluded.options, correct_idx = excluded.correct_idx, data_year = excluded.data_year,
          unit = excluded.unit, source = excluded.source, prompt = excluded.prompt, theme = excluded.theme, active = true;
  end loop;

  return query select p_slug, (select count(*) from quiz_questions where kind = 'stat' and indicator_slug = p_slug and active);
end $$;

-- 3) Tous les indicateurs d'un thème, l'un après l'autre.
create or replace function public.quiz_generate_theme(p_theme text, p_per_rule int default 40)
returns table (indicator text, questions bigint)
language plpgsql security definer set search_path = public set statement_timeout = '60s' as $$
declare r record;
begin
  for r in select indicator_slug from quiz_indicators where theme = p_theme order by indicator_slug loop
    return query select * from quiz_generate_one(r.indicator_slug, p_per_rule);
  end loop;
end $$;

-- 4) Drapeaux : États membres de l'ONU, quatre drapeaux, un seul bon ; jamais deux drapeaux presque identiques ensemble.
create or replace function public.quiz_generate_flags(p_variants int default 3) returns bigint
language plpgsql security definer set search_path = public set statement_timeout = '20s' as $$
declare i int;
begin
  if (select count(*) from quiz_pool where un_member) < 4 then return 0; end if;
  for i in 1..p_variants loop
    insert into quiz_questions (kind, theme, prompt, options, correct_idx, dedup_key)
    select 'flag', 'flags', c.name, x.opts, x.pos, 'flag|' || c.id::text || '|' || x.key
    from quiz_pool c
    cross join lateral (
      with s as (
        select d.id, d.name, d.iso, random() as rnd
        from (select u.id, u.name, u.iso from quiz_pool u where u.un_member and u.id <> c.id order by random() limit 3) d
        union all select c.id, c.name, c.iso, random()
      ), o as (select s.*, (row_number() over (order by s.rnd) - 1)::int as pos from s)
      select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso) order by o.pos) as opts,
             max(o.pos) filter (where o.id = c.id) as pos, md5(string_agg(o.id::text, ',' order by o.id)) as key
      from o
    ) x
    where c.un_member
    on conflict (dedup_key) do nothing;
  end loop;
  delete from quiz_questions q
  where q.kind = 'flag' and exists (
    select 1 from (values ('id', 'mc'), ('ro', 'td'), ('nl', 'lu'), ('id', 'pl'), ('mc', 'pl')) as pair(a, b)
    where q.options @> jsonb_build_array(jsonb_build_object('iso', pair.a))
      and q.options @> jsonb_build_array(jsonb_build_object('iso', pair.b))
  ) and not exists (select 1 from quiz_games g where q.id = any (g.question_ids));
  return (select count(*) from quiz_questions where kind = 'flag' and active);
end $$;

revoke execute on function public.quiz_build_pool(), public.quiz_generate_one(text, int), public.quiz_generate_theme(text, int),
  public.quiz_generate_flags(int) from public, anon, authenticated;
grant execute on function public.quiz_build_pool(), public.quiz_generate_one(text, int), public.quiz_generate_theme(text, int),
  public.quiz_generate_flags(int) to service_role;
