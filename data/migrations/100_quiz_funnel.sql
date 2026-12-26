-- 100 : où les visiteurs s'arrêtent avant de jouer (validé par Clem le 26 déc. 2026).
-- Totaux par jour, étape, provenance et pays : ni compte, ni adresse, ni identifiant. Lisible par le Studio seulement.
create table if not exists public.quiz_funnel_daily (
  day date not null,
  step text not null check (step in ('view', 'tap', 'form', 'check', 'error', 'start', 'finish', 'again')),
  source text not null,
  country text not null,
  n bigint not null default 0,
  primary key (day, step, source, country)
);
alter table public.quiz_funnel_daily enable row level security;
revoke all on public.quiz_funnel_daily from public, anon, authenticated;
grant all on public.quiz_funnel_daily to service_role;

-- Une étape franchie par un visiteur sans compte. Le pays vient de l'hébergeur (en-tête de la requête), jamais du visiteur.
create or replace function public.quiz_step(p_step text, p_source text default 'direct') returns void
language plpgsql security definer set search_path = public as $$
declare
  v_day date := (now() at time zone 'Europe/Paris')::date;
  v_source text := coalesce(nullif(left(regexp_replace(coalesce(p_source, ''), '[^A-Za-z0-9._-]', '', 'g'), 40), ''), 'direct');
  v_country text := '';
begin
  if p_step is null or p_step not in ('view', 'tap', 'form', 'check', 'error', 'start', 'finish', 'again') then return; end if;
  begin
    v_country := left(regexp_replace(upper(coalesce(current_setting('request.headers', true)::json ->> 'cf-ipcountry', '')), '[^A-Z]', '', 'g'), 2);
  exception when others then v_country := '';
  end;
  update quiz_funnel_daily set n = n + 1 where day = v_day and step = p_step and source = v_source and country = v_country;
  if found then return; end if;
  -- Garde-fou : un robot qui inventerait des provenances ne peut pas remplir la base.
  if (select count(*) from quiz_funnel_daily where day = v_day) >= 3000 then return; end if;
  insert into quiz_funnel_daily (day, step, source, country, n) values (v_day, p_step, v_source, v_country, 1)
  on conflict (day, step, source, country) do update set n = quiz_funnel_daily.n + 1;
end $$;
revoke all on function public.quiz_step(text, text) from public;
grant execute on function public.quiz_step(text, text) to anon, authenticated, service_role;

create or replace function public.studio_quiz_funnel(p_days int default 30) returns jsonb
language sql stable security definer set search_path = public as $$
  with lim as (select case when p_days is null then '-infinity'::date else (now() at time zone 'Europe/Paris')::date - greatest(p_days, 1) + 1 end as since),
  f as (select d.* from quiz_funnel_daily d, lim where d.day >= lim.since),
  g as (select source, country,
          coalesce(sum(n) filter (where step = 'view'), 0) as view, coalesce(sum(n) filter (where step = 'tap'), 0) as tap,
          coalesce(sum(n) filter (where step = 'form'), 0) as form, coalesce(sum(n) filter (where step = 'check'), 0) as "check",
          coalesce(sum(n) filter (where step = 'error'), 0) as error, coalesce(sum(n) filter (where step = 'start'), 0) as start,
          coalesce(sum(n) filter (where step = 'finish'), 0) as finish, coalesce(sum(n) filter (where step = 'again'), 0) as again
        from f group by grouping sets ((source, country), ()))
  select jsonb_build_object(
    'since', (select min(day) from quiz_funnel_daily),
    'total', (select to_jsonb(g) - 'source' - 'country' from g where source is null),
    'rows', (select coalesce(jsonb_agg(to_jsonb(x) order by x.view desc, x.start desc, x.source, x.country), '[]'::jsonb)
             from (select * from g where source is not null order by view desc, start desc, source, country limit 20) x))
$$;
revoke all on function public.studio_quiz_funnel(int) from public, anon, authenticated;
grant execute on function public.studio_quiz_funnel(int) to service_role;
