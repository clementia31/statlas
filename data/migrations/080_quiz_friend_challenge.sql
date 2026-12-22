-- 080 : défier un ami par un lien (demande de Clem, maquette du 22 déc. 2026).
-- Celui qui défie joue cinq nouvelles questions, puis reçoit un lien (…/quiz#d-CODE) valable 7 jours. Chaque ami qui
-- ouvre le lien joue les mêmes cinq questions contre cette partie ; plusieurs amis peuvent relever le même défi.
-- Décisions de Clem : un défi entre amis est possible entre deux joueurs du même pays. Pour cette raison, et parce qu'un
-- lien se partage à volonté, un défi entre amis ne compte ni dans le bilan contre les pays ni dans le classement des
-- joueurs (sinon un joueur pourrait se faire monter par des comptes amis). Les réponses comptent pour le pays de chacun,
-- comme dans toute partie. Le défi n'est jamais proposé à un inconnu.
-- Mécanique : la partie du défieur devient un duel « modèle » (friendly, challenge_code) ; chaque ami reçoit une copie
-- de ce duel, réservée pour lui, et la joue par le chemin déjà en place pour les revanches (intention « accept »).

alter table public.quiz_duels add column if not exists friendly boolean not null default false;
alter table public.quiz_duels add column if not exists challenge_code text;
alter table public.quiz_duels add column if not exists challenge_until timestamptz;
create unique index if not exists quiz_duels_challenge_code on public.quiz_duels (challenge_code) where challenge_code is not null;

alter table public.quiz_rematch_intents alter column duel_id drop not null;
alter table public.quiz_rematch_intents drop constraint if exists quiz_rematch_intents_kind_check;
alter table public.quiz_rematch_intents add constraint quiz_rematch_intents_kind_check check (kind in ('ask', 'accept', 'challenge'));

-- « Défier un ami » : la prochaine partie du joueur sera un défi.
create or replace function public.quiz_challenge_new()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  if (select count(*) from quiz_games where player_id = v_uid) < 3 then raise exception 'Play your three practice games first.'; end if;
  if (select count(*) from quiz_duels where player_a = v_uid and challenge_code is not null and created_at > now() - interval '1 day') >= 20 then
    raise exception 'That is a lot of challenges for one day. Come back tomorrow.';
  end if;
  insert into quiz_rematch_intents (player_id, kind, duel_id, opponent, game_id, created_at)
  values (v_uid, 'challenge', null, null, null, now())
  on conflict (player_id) do update set kind = 'challenge', duel_id = null, opponent = null, game_id = null, created_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- La partie lancée juste après une demande de revanche ou de défi est rattachée à cette demande.
create or replace function public.quiz_games_rematch() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.duel_id is null and not new.practice and new.player_id is not null then
    update quiz_rematch_intents set game_id = new.id
    where player_id = new.player_id and kind in ('ask', 'challenge') and game_id is null and created_at > now() - interval '5 minutes';
  end if;
  return null;
end $$;

-- Le duel né de cette partie est réservé à l'adversaire (revanche) ou devient le modèle d'un défi entre amis.
create or replace function public.quiz_duels_rematch() returns trigger language plpgsql security definer set search_path = public as $$
declare
  i quiz_rematch_intents;
begin
  if not new.replay and new.game_b is null and new.player_a is not null and new.challenge_code is null and not new.friendly then
    delete from quiz_rematch_intents where game_id = new.game_a and kind in ('ask', 'challenge') returning * into i;
    if i.kind = 'ask' and i.opponent is not null then
      new.reserved_for := i.opponent;
      new.reserved_until := now() + interval '24 hours';
      new.rematch_of := i.duel_id;
    elsif i.kind = 'challenge' then
      -- Réservé à son auteur : personne d'autre ne le reçoit par le tirage ordinaire.
      new.friendly := true;
      new.reserved_for := new.player_a;
      new.reserved_until := 'infinity';
      new.challenge_until := now() + interval '7 days';
      new.challenge_code := substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
    end if;
  end if;
  return new;
end $$;

-- Ce que voit celui qui ouvre un lien : qui le défie. Lisible sans compte (le pseudo et le pays, rien d'autre).
create or replace function public.quiz_challenge_peek(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', d.name_a, 'country', e.name_default, 'iso', lower(e.iso_code),
                            'open', d.challenge_until > now(), 'mine', d.player_a = auth.uid(),
                            'played', exists (select 1 from quiz_duels c where c.rematch_of = d.id and c.friendly and auth.uid() in (c.player_b, c.reserved_for)))
  from quiz_duels d join entities e on e.id = d.nat_a
  where d.challenge_code = p_code and length(p_code) between 6 and 20
$$;

-- « Relever le défi » : une copie du duel modèle est réservée au joueur, qui la joue à son prochain départ.
create or replace function public.quiz_challenge_join(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  d quiz_duels;
  v_copy uuid;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  if not exists (select 1 from reader_profiles where id = v_uid) then raise exception 'Create your reader profile to play'; end if;
  select * into d from quiz_duels where challenge_code = p_code;
  if d.id is null or d.challenge_until < now() then raise exception 'This challenge is no longer open.'; end if;
  if d.player_a = v_uid then raise exception 'This is your own challenge. Send the link to a friend.'; end if;
  if exists (select 1 from quiz_duels c where c.rematch_of = d.id and c.friendly and c.player_b = v_uid and c.game_b is not null) then
    raise exception 'You have already played this challenge.';
  end if;
  if (select count(*) from quiz_duels c where c.rematch_of = d.id and c.friendly) >= 200 then raise exception 'This challenge is full.'; end if;
  if exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active) then
    raise exception 'This challenge is no longer open.';
  end if;
  select c.id into v_copy from quiz_duels c where c.rematch_of = d.id and c.friendly and c.reserved_for = v_uid and c.game_b is null;
  if v_copy is null then
    insert into quiz_duels (theme, question_ids, game_a, player_a, nat_a, name_a, score_a, ms_a, choices_a, friendly, reserved_for, reserved_until, rematch_of)
    values (d.theme, d.question_ids, d.game_a, d.player_a, d.nat_a, d.name_a, d.score_a, d.ms_a, d.choices_a, true, v_uid, now() + interval '7 days', d.id)
    returning id into v_copy;
  end if;
  insert into quiz_rematch_intents (player_id, kind, duel_id, opponent, game_id, created_at)
  values (v_uid, 'accept', v_copy, null, null, now())
  on conflict (player_id) do update set kind = 'accept', duel_id = excluded.duel_id, opponent = null, game_id = null, created_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- Fin d'un duel : un défi entre amis n'entre pas dans le bilan contre les pays.
create or replace function public.quiz_duel_complete(p_duel uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  d quiz_duels;
  gb quiz_games;
  v_win text;
begin
  select * into d from quiz_duels where id = p_duel and completed_at is null for update;
  if not found or d.game_b is null then return; end if;
  select * into gb from quiz_games where id = d.game_b;
  if not found or gb.finished_at is null then return; end if;
  v_win := case when gb.score > d.score_a then 'b' when gb.score < d.score_a then 'a'
                when gb.total_ms < d.ms_a then 'b' when gb.total_ms > d.ms_a then 'a' else 'tie' end;
  update quiz_duels set score_b = gb.score, ms_b = gb.total_ms, choices_b = gb.choices, winner = v_win, completed_at = now() where id = d.id;
  if d.friendly then return; end if;
  if d.player_a is not null then
    insert into quiz_duel_stats (player_id, opp_nat, wins, losses, ties)
    values (d.player_a, d.nat_b, (v_win = 'a')::int, (v_win = 'b')::int, (v_win = 'tie')::int)
    on conflict (player_id, opp_nat) do update set wins = quiz_duel_stats.wins + excluded.wins, losses = quiz_duel_stats.losses + excluded.losses, ties = quiz_duel_stats.ties + excluded.ties;
  end if;
  if d.player_b is not null then
    insert into quiz_duel_stats (player_id, opp_nat, wins, losses, ties)
    values (d.player_b, d.nat_a, (v_win = 'b')::int, (v_win = 'a')::int, (v_win = 'tie')::int)
    on conflict (player_id, opp_nat) do update set wins = quiz_duel_stats.wins + excluded.wins, losses = quiz_duel_stats.losses + excluded.losses, ties = quiz_duel_stats.ties + excluded.ties;
  end if;
end $$;

-- Ni dans le classement des joueurs.
create or replace function public.quiz_duel_rate(d public.quiz_duels)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_a uuid := coalesce(d.player_a, (select g.player_id from quiz_games g where g.id = d.game_a));
  v_ra int; v_rb int; v_sb numeric;
begin
  if d.completed_at is null or d.winner is null or d.player_b is null or d.friendly then return; end if;
  v_ra := coalesce((select rating from quiz_player_stats where player_id = v_a and theme = 'all'), 1000);
  v_rb := coalesce((select rating from quiz_player_stats where player_id = d.player_b and theme = 'all'), 1000);
  v_sb := case d.winner when 'b' then 1 when 'a' then 0 else 0.5 end;
  perform quiz_rate_player(d.player_b, v_ra, v_sb);
  if not d.replay and d.player_a is not null then perform quiz_rate_player(d.player_a, v_rb, 1 - v_sb); end if;
end $$;

-- État des revanches et des défis du joueur connecté.
create or replace function public.quiz_rematch_state(p_game uuid default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as id),
  last as (
    select d.id, case when d.player_a = me.id then d.player_b else d.player_a end as opp,
           case when d.player_a = me.id then d.name_b else d.name_a end as name,
           case when d.player_a = me.id then d.nat_b else d.nat_a end as nat
    from quiz_games g join me on g.player_id = me.id join quiz_duels d on d.id = g.duel_id
    where g.id = p_game and d.completed_at is not null and not d.replay and not d.friendly and d.player_a is not null and d.player_b is not null
  )
  select case when (select id from me) is null then null else jsonb_build_object(
    'after', (
      select jsonb_build_object('duel', l.id, 'name', l.name, 'iso', lower(e.iso_code),
        'online', exists (select 1 from quiz_games x where x.player_id = l.opp and x.step_started_at > now() - interval '5 minutes'),
        'pending', exists (select 1 from quiz_duels x, me where x.player_a = me.id and x.reserved_for = l.opp and not x.friendly and x.game_b is null and x.reserved_until > now()))
      from last l join entities e on e.id = l.nat where exists (select 1 from reader_profiles p where p.id = l.opp)),
    'incoming', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', d.name_a, 'country', e.name_default, 'iso', lower(e.iso_code)) order by d.created_at)
      from (select x.* from quiz_duels x, me where x.reserved_for = me.id and not x.friendly and x.game_b is null and x.reserved_until > now() order by x.created_at limit 3) d
      join entities e on e.id = d.nat_a), '[]'::jsonb),
    'waiting', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', p.username, 'iso', lower(e.iso_code)) order by d.created_at desc)
      from (select x.* from quiz_duels x, me where x.player_a = me.id and x.reserved_for is not null and not x.friendly and x.game_b is null and x.reserved_until > now() order by x.created_at desc limit 3) d
      join reader_profiles p on p.id = d.reserved_for join entities e on e.id = p.nationality_id), '[]'::jsonb),
    'declined', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', p.username, 'iso', lower(e.iso_code)) order by d.declined_at desc)
      from (select x.* from quiz_duels x, me where x.player_a = me.id and not x.friendly and x.declined_at > now() - interval '48 hours' order by x.declined_at desc limit 3) d
      join reader_profiles p on p.id = d.reserved_for join entities e on e.id = p.nationality_id), '[]'::jsonb),
    'played', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', d.name_b, 'iso', lower(e.iso_code), 'you', d.score_a, 'them', d.score_b,
        'result', case d.winner when 'tie' then 'tie' when 'a' then 'won' else 'lost' end) order by d.completed_at desc)
      from (select x.* from quiz_duels x, me where x.player_a = me.id and x.rematch_of is not null and not x.friendly and x.player_b = x.reserved_for
              and x.completed_at > now() - interval '48 hours' order by x.completed_at desc limit 3) d
      join entities e on e.id = d.nat_b), '[]'::jsonb),
    -- Défi né de la partie qui vient de finir : le lien à envoyer.
    'challenge', (
      select jsonb_build_object('code', d.challenge_code, 'until', d.challenge_until)
      from quiz_duels d, me where d.game_a = p_game and d.player_a = me.id and d.challenge_code is not null and d.challenge_until > now()),
    -- Amis qui ont relevé un de mes défis ces sept derniers jours.
    'friends', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', d.name_b, 'iso', lower(e.iso_code), 'you', d.score_a, 'them', d.score_b,
        'result', case d.winner when 'tie' then 'tie' when 'a' then 'won' else 'lost' end) order by d.completed_at desc)
      from (select x.* from quiz_duels x, me where x.player_a = me.id and x.friendly and x.rematch_of is not null
              and x.completed_at > now() - interval '7 days' order by x.completed_at desc limit 5) d
      join entities e on e.id = d.nat_b), '[]'::jsonb)
  ) end
$$;

-- quiz_start : une partie de défi se joue seul, comme une revanche demandée ; l'écran sait qu'un duel est amical.
do $do$
declare
  src text := pg_get_functiondef('public.quiz_start(text, text)'::regprocedure);
  a1 constant text := E'not (v_int.kind is not distinct from ''ask'' and v_int.game_id is null)';
  a2 constant text := E'jsonb_build_object(''replay'', v_duel.replay, ';
  -- Un ami tout juste inscrit relève le défi tout de suite, sans passer d'abord par ses trois parties d'entraînement.
  a3 constant text := E'  select * into v_int from quiz_rematch_intents where player_id = v_uid and created_at > now() - interval ''5 minutes'';\n';
  b3 constant text := E'  if v_int.kind = ''accept'' and exists (select 1 from quiz_duels fd where fd.id = v_int.duel_id and fd.friendly) then\n'
    || E'    v_level := null; v_n := greatest(v_n, 3);\n  end if;\n';
begin
  if position('v_duel.friendly' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a1, ''))) / length(a1) <> 1 or (length(src) - length(replace(src, a2, ''))) / length(a2) <> 1
     or (length(src) - length(replace(src, a3, ''))) / length(a3) <> 1 then
    raise exception 'quiz_start is not the expected version. Nothing was changed.';
  end if;
  src := replace(src, a1, E'not (coalesce(v_int.kind, '''') in (''ask'', ''challenge'') and v_int.game_id is null)');
  src := replace(src, a3, a3 || b3);
  src := replace(src, a2, a2 || E'''friendly'', v_duel.friendly, ');
  execute src;
end $do$;

-- Fiche du joueur : les dix derniers duels ne comptent pas les défis entre amis (ils ne sont pas dans le bilan non plus).
do $do$
declare
  src text := pg_get_functiondef('public.quiz_my_stats()'::regprocedure);
  a constant text := '(d.player_a = me.id or d.player_b = me.id) and d.completed_at is not null';
begin
  if position('not d.friendly' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 then raise exception 'quiz_my_stats is not the expected version. Nothing was changed.'; end if;
  execute replace(src, a, a || ' and not d.friendly');
end $do$;

revoke all on function public.quiz_challenge_new(), public.quiz_challenge_join(text), public.quiz_challenge_peek(text) from public, anon;
grant execute on function public.quiz_challenge_new(), public.quiz_challenge_join(text) to authenticated, service_role;
grant execute on function public.quiz_challenge_peek(text) to anon, authenticated, service_role;
revoke all on function public.quiz_duel_complete(uuid), public.quiz_duel_rate(public.quiz_duels) from public, anon, authenticated;
grant execute on function public.quiz_duel_complete(uuid), public.quiz_duel_rate(public.quiz_duels) to service_role;

select (select count(*) from information_schema.columns where table_name = 'quiz_duels' and column_name in ('friendly', 'challenge_code', 'challenge_until')) as new_columns,
       (select count(*) from pg_proc where proname like 'quiz\_challenge\_%') as challenge_functions,
       (pg_get_functiondef('public.quiz_start(text, text)'::regprocedure) like '%v_duel.friendly%') as start_ready;
