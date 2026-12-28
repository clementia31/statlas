-- 104 : entrée plus simple et défi d'un ami en un geste (28 déc. 2026, maquettes validées par Clem). Aucune table créée.
-- 1) Le pays est proposé d'avance sur l'écran de départ : le joueur peut le corriger jusqu'à sa troisième partie comptée.
--    Ses réponses suivent : elles sont retirées de l'ancien pays et ajoutées au nouveau.
create or replace function public.quiz_change_nationality(p_nat uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_old uuid; t record;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select nationality_id into v_old from reader_profiles where id = v_uid for update;
  if not found then raise exception 'Create your reader profile to play'; end if;
  if not exists (select 1 from entities where id = p_nat and entity_type = 'country' and iso_code is not null) then raise exception 'Unknown country'; end if;
  if v_old = p_nat then return jsonb_build_object('ok', true); end if;
  if (select count(*) from quiz_games where player_id = v_uid and finished_at is not null and not practice) > 3 then
    raise exception 'Your nationality can no longer be changed. Write to us if it is wrong.' using errcode = 'P0001';
  end if;
  for t in
    with a as (
      select coalesce(q.theme, 'x') as theme, g.correct[n]::int as ok, coalesce(g.levels[n], 2) as w
      from quiz_games g cross join lateral generate_subscripts(g.correct, 1) as n join quiz_questions q on q.id = g.question_ids[n]
      where g.player_id = v_uid and g.nationality_id = v_old and not g.practice and not g.uncounted)
    select coalesce(theme, 'all') as theme, count(*)::int as answers, sum(ok)::int as correct, sum(ok * w)::int as points, sum(w)::int as points_max,
           case when theme is null then (select count(*)::int from quiz_games g where g.player_id = v_uid and g.nationality_id = v_old and g.finished_at is not null and not g.practice and not g.uncounted) else 0 end as games
    from a group by grouping sets ((theme), ()) having count(*) > 0
  loop
    update quiz_country_stats set games = greatest(0, games - t.games), answers = greatest(0, answers - t.answers), correct = greatest(0, correct - t.correct),
      points = greatest(0, points - t.points), points_max = greatest(0, points_max - t.points_max) where nationality_id = v_old and theme = t.theme;
    insert into quiz_country_stats (nationality_id, theme, games, answers, correct, points, points_max)
    values (p_nat, t.theme, t.games, t.answers, t.correct, t.points, t.points_max)
    on conflict (nationality_id, theme) do update set games = quiz_country_stats.games + excluded.games, answers = quiz_country_stats.answers + excluded.answers,
      correct = quiz_country_stats.correct + excluded.correct, points = quiz_country_stats.points + excluded.points, points_max = quiz_country_stats.points_max + excluded.points_max;
  end loop;
  update quiz_games set nationality_id = p_nat where player_id = v_uid and nationality_id = v_old;
  update quiz_duels set nat_a = p_nat where player_a = v_uid and game_b is null;
  perform set_config('statlas.nat_ok', v_uid::text, true);
  update reader_profiles set nationality_id = p_nat where id = v_uid;
  perform set_config('statlas.nat_ok', '', true);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.quiz_change_nationality(uuid) from public, anon;
grant execute on function public.quiz_change_nationality(uuid) to authenticated, service_role;

-- Le verrou de la migration 083 reste en place pour tout autre chemin.
do $do$
declare src text := pg_get_functiondef('public.reader_profiles_guard()'::regprocedure);
  a text := 'if tg_op = ''UPDATE'' and new.nationality_id is distinct from old.nationality_id';
begin
  if position('statlas.nat_ok' in src) = 0 then
    if position(a in src) = 0 then raise exception 'reader_profiles_guard: texte attendu introuvable'; end if;
    execute replace(src, a, a || ' and coalesce(current_setting(''statlas.nat_ok'', true), '''') <> old.id::text');
  end if;
end $do$;

-- 2) « Défier un ami » avec la partie qu'on vient de jouer : elle devient le modèle d'un défi (migration 080), sans rejouer.
create or replace function public.quiz_challenge_from(p_game uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); g quiz_games; v_code text;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select * into g from quiz_games where id = p_game and player_id = v_uid and finished_at is not null and not practice for update;
  if not found then raise exception 'Game not found'; end if;
  select challenge_code into v_code from quiz_duels where game_a = g.id and player_a = v_uid and challenge_code is not null and challenge_until > now() limit 1;
  if v_code is not null then return jsonb_build_object('code', v_code); end if;
  if (select count(*) from quiz_duels where player_a = v_uid and challenge_code is not null and created_at > now() - interval '1 day') >= 20 then
    raise exception 'That is a lot of challenges for one day. Come back tomorrow.';
  end if;
  v_code := substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
  insert into quiz_duels (theme, question_ids, game_a, player_a, nat_a, name_a, score_a, ms_a, choices_a, friendly, reserved_for, reserved_until, challenge_until, challenge_code)
  select g.theme, g.question_ids, g.id, v_uid, g.nationality_id, p.username, g.score, g.total_ms, g.choices, true, v_uid, 'infinity', now() + interval '7 days', v_code
  from reader_profiles p where p.id = v_uid;
  return jsonb_build_object('code', v_code);
end $$;
revoke all on function public.quiz_challenge_from(uuid) from public, anon;
grant execute on function public.quiz_challenge_from(uuid) to authenticated, service_role;

-- 3) Mesure : fenêtre montrée, partage touché, lien ouvert par un ami, ami inscrit. Mêmes totaux anonymes que la migration 100.
alter table public.quiz_funnel_daily drop constraint if exists quiz_funnel_daily_step_check;
alter table public.quiz_funnel_daily add constraint quiz_funnel_daily_step_check
  check (step in ('view', 'tap', 'form', 'check', 'error', 'start', 'finish', 'again', 'f_shown', 'f_sent', 'f_open', 'f_join'));
do $do$
declare src text := pg_get_functiondef('public.quiz_step(text, text)'::regprocedure); a text := '''finish'', ''again'')';
begin
  if position('f_shown' in src) = 0 then
    if position(a in src) = 0 then raise exception 'quiz_step: texte attendu introuvable'; end if;
    execute replace(src, a, '''finish'', ''again'', ''f_shown'', ''f_sent'', ''f_open'', ''f_join'')');
  end if;
  src := pg_get_functiondef('public.studio_quiz_funnel(integer)'::regprocedure);
  if position('f\_%' in src) = 0 then
    if position('where d.day >= lim.since)' in src) = 0 then raise exception 'studio_quiz_funnel: texte attendu introuvable'; end if;
    execute replace(src, 'where d.day >= lim.since)', 'where d.day >= lim.since and d.step not like ''f\_%'')');
  end if;
end $do$;

-- La fenêtre prépare son lien en s'ouvrant : « Friend challenges » ne compte que ceux qu'un ami a ouverts en jouant,
-- et les défis lancés par le bouton (migration 080).
do $do$
declare src text := pg_get_functiondef('public.studio_quiz_metrics(integer)'::regprocedure); a text := 'where x.challenge_code is not null and x.created_at >= lim.since';
begin
  if position('lg.duel_id' in src) = 0 then
    if position(a in src) = 0 then raise exception 'studio_quiz_metrics: texte attendu introuvable'; end if;
    execute replace(src, a, a || ' and (exists (select 1 from quiz_games lg where lg.id = x.game_a and lg.duel_id = x.id) or exists (select 1 from quiz_duels lc where lc.rematch_of = x.id and lc.friendly))');
  end if;
end $do$;

create or replace function public.studio_quiz_friends(p_days int default 30) returns jsonb
language sql stable security definer set search_path = public as $$
  with lim as (select case when p_days is null then '-infinity'::date else (now() at time zone 'Europe/Paris')::date - greatest(p_days, 1) + 1 end as since)
  select jsonb_build_object(
    'shown', coalesce(sum(n) filter (where step = 'f_shown'), 0), 'sent', coalesce(sum(n) filter (where step = 'f_sent'), 0),
    'opened', coalesce(sum(n) filter (where step = 'f_open'), 0), 'joined', coalesce(sum(n) filter (where step = 'f_join'), 0),
    'played', (select count(*) from quiz_duels d, lim where d.friendly and d.rematch_of is not null and (d.completed_at at time zone 'Europe/Paris')::date >= lim.since))
  from quiz_funnel_daily f, lim where f.day >= lim.since
$$;
revoke all on function public.studio_quiz_friends(int) from public, anon, authenticated;
grant execute on function public.studio_quiz_friends(int) to service_role;
