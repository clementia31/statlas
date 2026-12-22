-- 095 — Quiz : une première partie sans compte (22 déc. 2026, maquette validée par Clem).
-- Le visiteur joue cinq questions faciles contre un bot, puis on lui propose de créer son compte. Rien n'est noté sur lui :
-- seulement des totaux par jour (parties d'essai commencées, finies, comptes créés ensuite). La partie d'essai ne compte pour aucun pays.
-- Ses questions viennent d'une petite réserve à part : leurs réponses partent avec elles, elles ne doivent donc jamais couvrir toute la banque.

-- 1. Réserve de questions d'essai (faciles, traduites en onze langues), au plus 12 par famille.
create table if not exists public.quiz_demo_pool (question_id bigint primary key references public.quiz_questions(id) on delete cascade, fam text not null);
create table if not exists public.quiz_demo_daily (day date not null, step text not null check (step in ('start', 'finish', 'signup')), shard smallint not null, n bigint not null default 0, primary key (day, step, shard));
alter table public.quiz_demo_pool enable row level security;
alter table public.quiz_demo_daily enable row level security;
revoke all on public.quiz_demo_pool, public.quiz_demo_daily from public, anon, authenticated;
grant all on public.quiz_demo_pool, public.quiz_demo_daily to service_role;

create or replace function public.quiz_demo_refresh() returns int
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  delete from quiz_demo_pool where true;
  insert into quiz_demo_pool (question_id, fam)
  select z.id, z.fam from (
    select y.id, y.fam, row_number() over (partition by y.fam order by random()) as n from (
      select distinct on (q.qkey) q.id, case when q.kind in ('capital', 'capital_of') then 'capital' when q.kind = 'text' then q.theme else q.kind end as fam
      from quiz_questions q
      where q.active and q.difficulty = 1 and (q.kind in ('flag', 'capital', 'capital_of', 'shape') or (q.kind = 'text' and q.theme in ('geography', 'history', 'food', 'planet', 'science', 'cinema')))
      order by q.qkey, random()) y) z
  where z.n <= 12;
  get diagnostics v = row_count;
  return v;
end $$;

-- 2. Compteurs du jour, répartis sur seize lignes pour que des centaines de départs en même temps ne s'attendent pas.
create or replace function public.quiz_demo_count(p_step text) returns void
language sql security definer set search_path = public as $$
  insert into quiz_demo_daily (day, step, shard, n) values ((now() at time zone 'Europe/Paris')::date, p_step, floor(random() * 16)::int, 1)
  on conflict (day, step, shard) do update set n = quiz_demo_daily.n + 1
$$;

-- 3. La partie d'essai : cinq familles différentes, un bot facile (2 bonnes réponses sur 5), annoncé comme bot.
create or replace function public.quiz_demo_start() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ids bigint[]; v_bot quiz_bots; v_right int[]; v_out jsonb;
begin
  select array_agg(z.question_id order by random()) into v_ids from (
    select y.question_id from (
      select distinct on (p.fam) p.fam, p.question_id from quiz_demo_pool p join quiz_questions q on q.id = p.question_id and q.active order by p.fam, random()) y
    order by (y.fam = 'flag') desc, random() limit 5) z;
  if coalesce(array_length(v_ids, 1), 0) < 5 then raise exception 'No trial game is ready yet'; end if;
  select * into v_bot from quiz_bots where level = 'easy' order by random() limit 1;
  select array_agg(i) into v_right from (select i from generate_series(1, 5) i order by random() limit 2) r;
  v_out := jsonb_build_object('seconds', 15,
    'bot', (select jsonb_build_object('name', v_bot.name, 'level', v_bot.level, 'country', e.name_default, 'iso', lower(e.iso_code)) from entities e where e.id = v_bot.nat),
    'questions', (select jsonb_agg(jsonb_build_object('kind', q.kind, 'theme', q.theme, 'prompt', q.prompt, 'i18n', q.i18n,
        'options', (select jsonb_agg(case when q.kind = 'flag' then jsonb_build_object('iso', o -> 'iso') else jsonb_build_object('label', o -> 'label', 'iso', o -> 'iso') end order by n)
                    from jsonb_array_elements(q.options) with ordinality as e(o, n))) order by x.n)
      from unnest(v_ids) with ordinality as x(id, n) join quiz_questions q on q.id = x.id),
    'answers', (select jsonb_agg(jsonb_build_object('correct_idx', q.correct_idx, 'options', q.options, 'unit', q.unit, 'source', q.source, 'year', q.data_year,
        'bot', case when x.n = any (v_right) then q.correct_idx else (q.correct_idx + 1 + floor(random() * 3)::int) % 4 end) order by x.n)
      from unnest(v_ids) with ordinality as x(id, n) join quiz_questions q on q.id = x.id));
  perform quiz_demo_count('start');
  return v_out;
end $$;

create or replace function public.quiz_demo_finish() returns void
language sql security definer set search_path = public as $$ select quiz_demo_count('finish') $$;

-- 4. Après l'inscription : l'essai remplace les trois parties d'entraînement (validé par Clem). Sans effet pour qui a déjà joué.
alter table public.reader_profiles add column if not exists quiz_demo_at timestamptz;
create or replace function public.quiz_demo_claim() returns boolean
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null or exists (select 1 from quiz_games where player_id = v_uid) then return false; end if;
  update reader_profiles set quiz_demo_at = now() where id = v_uid and quiz_demo_at is null;
  if not found then return false; end if;
  if exists (select 1 from reader_profiles where id = v_uid and created_at > now() - interval '1 day') then perform quiz_demo_count('signup'); end if;
  return true;
end $$;

-- 5. Chiffres du Studio (confidentiels) : visites de la page du jeu, essais commencés, finis, comptes créés ensuite.
create or replace function public.studio_quiz_demo(p_days int default 30) returns jsonb
language sql stable security definer set search_path = public as $$
  with lim as (select case when p_days is null then '-infinity'::date else (now() at time zone 'Europe/Paris')::date - greatest(p_days, 1) + 1 end as since,
                      (select min(day) from quiz_demo_daily) as first_day)
  select jsonb_build_object(
    'since', (select first_day from lim),
    'visits', (select coalesce(sum(v.views), 0) from studio_visits_daily v, lim where v.path = '/quiz' and v.day >= greatest(lim.since, lim.first_day)),
    'start', (select coalesce(sum(n), 0) from quiz_demo_daily, lim where step = 'start' and day >= lim.since),
    'finish', (select coalesce(sum(n), 0) from quiz_demo_daily, lim where step = 'finish' and day >= lim.since),
    'signup', (select coalesce(sum(n), 0) from quiz_demo_daily, lim where step = 'signup' and day >= lim.since))
$$;

revoke all on function public.quiz_demo_refresh(), public.quiz_demo_count(text), public.quiz_demo_start(), public.quiz_demo_finish(), public.quiz_demo_claim(), public.studio_quiz_demo(int) from public, anon, authenticated;
grant execute on function public.quiz_demo_refresh(), public.quiz_demo_count(text), public.studio_quiz_demo(int) to service_role;
grant execute on function public.quiz_demo_start(), public.quiz_demo_finish() to anon, authenticated, service_role;
grant execute on function public.quiz_demo_claim() to authenticated, service_role;

-- 6. Les trois fonctions qui comptent les parties d'entraînement tiennent compte de l'essai.
do $do$
declare r record; src text;
begin
  for r in select * from (values
    ('public.quiz_start(text,text)', 'select count(*) into v_n from quiz_games where player_id = v_uid;',
     'select count(*) + case when exists (select 1 from reader_profiles where id = v_uid and quiz_demo_at is not null) then 3 else 0 end into v_n from quiz_games where player_id = v_uid;'),
    ('public.quiz_challenge_new()', 'if (select count(*) from quiz_games where player_id = v_uid) < 3 then',
     'if (select count(*) from quiz_games where player_id = v_uid) < 3 and not exists (select 1 from reader_profiles where id = v_uid and quiz_demo_at is not null) then'),
    ('public.get_my_duels(integer)', '(select count(*) from quiz_games g, me where g.player_id = me.id)',
     '(select count(*) from quiz_games g, me where g.player_id = me.id) + (select case when exists (select 1 from reader_profiles p, me where p.id = me.id and p.quiz_demo_at is not null) then 3 else 0 end)')
  ) as t(fn, old, new) loop
    src := pg_get_functiondef(r.fn::regprocedure);
    if position(r.new in src) > 0 then continue; end if;
    if (length(src) - length(replace(src, r.old, ''))) <> length(r.old) then raise exception 'Unexpected text in %. Nothing was changed.', r.fn; end if;
    execute replace(src, r.old, r.new);
  end loop;
end $do$;

select public.quiz_demo_refresh();
