-- 090 : contrôle des valeurs à la source (22 déc. 2026, demande de Clem : « à chaque vérification, check la source »).
-- statlas_check_sources() relit chaque indicateur de la Banque mondiale et du FMI chez l'organisme d'origine et compare, valeur par valeur et année
-- par année, avec ce que le site affiche. Elle ne corrige rien : elle note le résultat dans source_checks (table privée).
-- S'arrête au bout de p_seconds secondes ; à relancer jusqu'à remaining = 0. Relit ce qui a plus de p_days jours.
create table if not exists public.source_checks (
  slug text primary key, provider text not null, code text not null, checked_at timestamptz not null default now(), status text not null, tries int not null default 1,
  compared int, same int, different int, missing int, extra int, scale numeric, ref_year int, ref_countries int, ref_absent int, examples text
);
alter table public.source_checks enable row level security;
revoke all on public.source_checks from public, anon, authenticated;
grant all on public.source_checks to service_role;

create or replace function public.statlas_check_sources(p_seconds int default 40, p_days int default 7)
returns table (checked bigint, remaining bigint, unreachable bigint)
language plpgsql security definer set search_path = public, extensions as $$
declare t record; v_start timestamptz := clock_timestamp(); v_js jsonb; v_iso jsonb; v_status text; v_scale numeric; r record;
begin
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '25000');
  create temp table if not exists _src (iso text, year int, val numeric) on commit drop;
  create temp table if not exists _our (iso text, year int, val numeric) on commit drop;
  create temp table if not exists _todo (indicator_id uuid, slug text, ref_year int, provider text, code text) on commit drop;
  truncate _todo;
  insert into _todo
  select c.id, c.slug, c.ref_year, s.slug, d.dataset_id_external
  from indicator_catalog c
  cross join lateral (select y.source_document_id as doc from obs_yearly y where y.indicator_id = c.id and y.source_document_id is not null limit 1) x
  join source_documents d on d.id = x.doc join sources s on s.id = d.source_id
  where s.slug = 'world-bank' or d.dataset_id_external like 'IMF.WEO.%';

  for t in
    select o.* from _todo o left join source_checks k on k.slug = o.slug
    where k.slug is null or k.checked_at < now() - make_interval(days => p_days) or (k.status <> 'ok' and k.tries < 3)
    order by (k.slug is not null), (not exists (select 1 from quiz_indicators q where q.indicator_slug = o.slug)), o.slug
  loop
    exit when clock_timestamp() - v_start > make_interval(secs => p_seconds);
    truncate _src; truncate _our; v_status := 'ok';
    begin
      if t.provider = 'world-bank' then
        v_js := (select content::jsonb -> 1 from http_get('https://api.worldbank.org/v2/country/all/indicator/' || t.code || '?format=json&per_page=20000&date=1960:2025'));
        insert into _src select upper(x -> 'country' ->> 'id'), (x ->> 'date')::int, (x ->> 'value')::numeric
        from jsonb_array_elements(v_js) x where x ->> 'value' is not null;
      else
        if v_iso is null then
          v_iso := (select jsonb_object_agg(c ->> 'id', c ->> 'iso2Code') from (select jsonb_array_elements(content::jsonb -> 1) as c from http_get('https://api.worldbank.org/v2/country?format=json&per_page=400')) z);
        end if;
        v_js := (select content::jsonb -> 'values' -> replace(t.code, 'IMF.WEO.', '') from http_get('https://www.imf.org/external/datamapper/api/v1/' || replace(t.code, 'IMF.WEO.', '')));
        insert into _src select v_iso ->> k.key, y.key::int, (y.value #>> '{}')::numeric
        from jsonb_each(v_js) k, jsonb_each(k.value) y where v_iso ? k.key and jsonb_typeof(y.value) = 'number';
      end if;
      if (select count(*) from _src) = 0 then v_status := 'empty answer'; end if;
    exception when others then v_status := left('unreachable: ' || sqlerrm, 200);
    end;
    insert into _our select upper(e.iso_code), y.year, y.value_number
    from obs_yearly y join entities e on e.id = y.entity_id and e.entity_type = 'country' and e.iso_code is not null
    where y.indicator_id = t.indicator_id and y.value_number is not null and (t.provider <> 'world-bank' or y.year <= 2025);
    if v_status = 'ok' then
      -- unité : milliards à la source, millions chez nous ; accepté seulement si c'est une puissance de dix exacte
      v_scale := (select percentile_cont(0.5) within group (order by (o.val / s.val)::float8) from _our o join _src s using (iso, year) where s.val <> 0);
      v_scale := case when v_scale > 0 and abs(v_scale / power(10::numeric, round(log(v_scale))) - 1) < 0.01 then power(10::numeric, round(log(v_scale))) else 1 end;
      select count(*) filter (where o.val is not null and s.val is not null) as cmp,
             count(*) filter (where abs(o.val - s.val * v_scale) <= greatest(0.005 * abs(s.val * v_scale), 0.0000001)) as same,
             count(*) filter (where s.val is not null and o.val is null and exists (select 1 from entities e where e.iso_code = iso and e.entity_type = 'country')) as mis,
             count(*) filter (where o.val is not null and s.val is null) as ext
        into r from _our o full join _src s using (iso, year);
      insert into source_checks as k (slug, provider, code, status, compared, same, different, missing, extra, scale, ref_year, ref_countries, ref_absent, examples)
      values (t.slug, t.provider, t.code, 'ok', r.cmp, r.same, r.cmp - r.same, r.mis, r.ext, v_scale, t.ref_year,
        (select count(*) from _our where year = t.ref_year),
        (select count(*) from quiz_pool p where p.un_member and not exists (select 1 from _our o where o.year = t.ref_year and o.iso = upper(p.iso))),
        (select string_agg(z.l, ', ') from (
           select iso || ' ' || year || ' ' || round(o.val, 2) || '>' || round(s.val * v_scale, 2) as l
           from _our o join _src s using (iso, year)
           where abs(o.val - s.val * v_scale) > greatest(0.005 * abs(s.val * v_scale), 0.0000001)
           order by (year = t.ref_year) desc, abs(o.val - s.val * v_scale) / greatest(abs(s.val * v_scale), 0.0000001) desc limit 4) z))
      on conflict (slug) do update set provider = excluded.provider, code = excluded.code, status = 'ok', checked_at = now(), tries = 1, compared = excluded.compared,
        same = excluded.same, different = excluded.different, missing = excluded.missing, extra = excluded.extra, scale = excluded.scale,
        ref_year = excluded.ref_year, ref_countries = excluded.ref_countries, ref_absent = excluded.ref_absent, examples = excluded.examples;
    else
      insert into source_checks as k (slug, provider, code, status) values (t.slug, t.provider, t.code, v_status)
      on conflict (slug) do update set status = excluded.status, checked_at = now(), tries = case when k.status = 'ok' then 1 else k.tries + 1 end;
    end if;
  end loop;
  return query select (select count(*) from _todo o join source_checks k using (slug) where k.status = 'ok' and k.checked_at >= now() - make_interval(days => p_days)),
    (select count(*) from _todo o left join source_checks k using (slug) where k.slug is null or k.checked_at < now() - make_interval(days => p_days) or (k.status <> 'ok' and k.tries < 3)),
    (select count(*) from _todo o join source_checks k using (slug) where k.status <> 'ok' and k.tries >= 3);
end $$;
revoke execute on function public.statlas_check_sources(int, int) from public, anon, authenticated;
grant execute on function public.statlas_check_sources(int, int) to service_role;

-- Tennis : le 3e rang est de nouveau net (championnats de France d'avant 1925 retirés du décompte). CO2 par habitant : les sources se contredisent
-- sur le premier (Palaos : 82,8 t selon la Banque mondiale, 63,7 selon EDGAR, 12,8 selon le Global Carbon Project) ; classement retiré du jeu.
create or replace function public.quiz_question_unreliable(p_kind text, p_slug text, p_year int, p_key text, p_options jsonb, p_idx int) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare v_iso text := lower(p_options -> p_idx ->> 'iso'); v_val numeric; v_ind uuid;
begin
  if p_kind not in ('stat', 'top') or p_slug is null then return false; end if;
  if p_slug = 'net-migration' and p_year >= 2024 then return true; end if;
  if p_slug = 'ballon-dor-wins' and v_iso = 'ru' then return true; end if;
  if exists (select 1 from quiz_pool p where p.iso = v_iso and not p.un_member and p.iso not in ('va', 'ps', 'tw', 'xk')) then return true; end if;
  if p_kind <> 'top' then return false; end if;
  if p_slug in ('mobile-subscriptions', 'inflation-rate-cpi', 'co2-emissions-per-capita') then return true; end if;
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

update public.quiz_questions set active = false
where active and kind in ('stat', 'top') and quiz_question_unreliable(kind, indicator_slug, data_year, dedup_key, options, correct_idx);

update public.indicators set definition = replace(definition, 'by the player''s nationality', 'by the player''s nationality; French Championships counted from 1925, when they opened to foreign players')
where slug in ('tennis-grand-slam-men', 'tennis-grand-slam-women') and definition not like '%from 1925%';
