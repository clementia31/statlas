-- 098 — Jouer sans e-mail (décision de Clem, 25 déc. 2026, maquettes validées) : un pseudo et une nationalité suffisent,
-- et la première partie compte. S'appuie sur les comptes anonymes de Supabase (Authentication › Anonymous sign-ins).
-- Sans e-mail : 20 parties comptées par 24 heures ; au-delà, le joueur joue toujours, mais il ajoute un e-mail pour que cela compte pour son pays.
alter table public.reader_profiles add column if not exists started_as_guest boolean not null default false;

create or replace function public.quiz_is_guest(p_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select u.is_anonymous from auth.users u where u.id = p_uid), false)
$$;
create or replace function public.quiz_guest_over(p_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select quiz_is_guest(p_uid) and (select count(*) from quiz_games g
    where g.player_id = p_uid and not g.practice and not g.uncounted and g.started_at > now() - interval '24 hours') >= 20
$$;
revoke all on function public.quiz_is_guest(uuid), public.quiz_guest_over(uuid) from public, anon, authenticated;
grant execute on function public.quiz_is_guest(uuid), public.quiz_guest_over(uuid) to service_role;

-- Pseudo libre ? Demandé avant de créer le joueur, pour ne pas laisser de compte vide derrière un pseudo déjà pris.
create or replace function public.quiz_username_free(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from reader_profiles p where lower(p.username) = lower(btrim(p_name)))
$$;
revoke all on function public.quiz_username_free(text) from public;
grant execute on function public.quiz_username_free(text) to anon, authenticated, service_role;

do $do$
declare r record; src text;
begin
  for r in select * from (values
    ('public.quiz_start(text,text)', 'v_bot_choices, v_bot_ms, coalesce(v_staff, false)) returning', 'v_bot_choices, v_bot_ms, coalesce(v_staff, false) or quiz_guest_over(v_uid)) returning'),
    ('public.quiz_start(text,text)', E'    ''seconds'', 15,\n', E'    ''seconds'', 15,\n    ''limited'', (select x.uncounted and not coalesce(v_staff, false) from quiz_games x where x.id = v_game),\n'),
    -- Tous les pays commencés sont montrés au classement général (sans pourcentage), vingt par thème.
    ('public.get_quiz_race()', 'from r where n <= 20 group by theme', 'from r where n <= case when theme = ''all'' then 250 else 20 end group by theme'),
    -- Oubli de la migration 094 : la fin de partie et le total des pays classés comptaient encore jusqu'à 1 000 réponses (200 parties).
    ('public.quiz_answer(uuid,integer,integer)', 'v_min constant int := 1000;', 'v_min constant int := quiz_rank_min(''all'');'),
    ('public.get_quiz_totals()', 's.answers >= 1000', 's.answers >= quiz_rank_min(''all'')'),
    ('public.reader_profiles_guard()', E'  if auth.uid() is null then return new; end if;\n', E'  if auth.uid() is null then return new; end if;\n  if tg_op = ''INSERT'' then new.started_as_guest := quiz_is_guest(auth.uid()); end if;\n'),
    ('public.studio_quiz_players(uuid,text,integer)', 'p.is_staff as staff, p.created_at,', 'p.is_staff as staff, quiz_is_guest(p.id) as guest, p.created_at,')
  ) as t(fn, old, new) loop
    src := pg_get_functiondef(r.fn::regprocedure);
    if position(r.new in src) > 0 then continue; end if;
    if (length(src) - length(replace(src, r.old, ''))) <> length(r.old) then raise exception 'Unexpected text in %. Nothing was changed.', r.fn; end if;
    execute replace(src, r.old, r.new);
  end loop;
end $do$;

-- Studio › Quiz › Metrics : ce que deviennent les joueurs arrivés sans e-mail. Comptes d'équipe exclus, jours de Paris.
create or replace function public.studio_quiz_guests(p_days int default 30) returns jsonb
language sql stable security definer set search_path = public as $$
  with lim as (select case when p_days is null then '-infinity'::timestamptz else now() - make_interval(days => greatest(p_days, 1)) end as since),
  first as (select (min(created_at) at time zone 'Europe/Paris')::date as day from reader_profiles where started_as_guest and not is_staff),
  p as (select r.id, quiz_is_guest(r.id) as still from reader_profiles r, lim where r.started_as_guest and not r.is_staff and r.created_at >= lim.since),
  g as (select x.player_id, count(*) filter (where x.finished_at is not null and not x.practice) as games, count(distinct (x.started_at at time zone 'Europe/Paris')::date) as days
        from quiz_games x join p on p.id = x.player_id group by 1)
  select jsonb_build_object(
    'since', (select day from first),
    'visits', (select coalesce(sum(v.views), 0) from studio_visits_daily v, lim, first where v.path = '/quiz' and v.day >= first.day and v.day >= (lim.since at time zone 'Europe/Paris')::date),
    'players', (select count(*) from p),
    'finished', (select count(*) from g where games >= 1),
    'three', (select count(*) from g where games >= 3),
    'returned', (select count(*) from g where days >= 2),
    'email', (select count(*) from p where not still),
    'all_with_email', (select count(*) from reader_profiles r where not r.is_staff and not quiz_is_guest(r.id)),
    'all_without_email', (select count(*) from reader_profiles r where not r.is_staff and quiz_is_guest(r.id)))
$$;
revoke all on function public.studio_quiz_guests(int) from public, anon, authenticated;
grant execute on function public.studio_quiz_guests(int) to service_role;
