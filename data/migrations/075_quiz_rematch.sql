-- 075 : revanche après un duel (idée de Clem, maquette validée le 21 déc. 2026).
-- Toujours en différé, jamais en direct : celui qui demande la revanche joue tout de suite cinq nouvelles questions ;
-- sa partie devient un duel réservé à son adversaire pendant 24 heures. L'adversaire accepte (il reçoit les mêmes
-- questions) ou refuse : le demandeur en est informé et sa partie passe à un autre joueur. Sans réponse sous 24 heures,
-- elle passe aussi à un autre joueur. Règles de Clem : pas de revanche contre un bot (ni contre une rediffusion ou un
-- joueur maison : personne pour la recevoir) ; revanches sans limite tant que les deux acceptent, une à la fois.
-- « En ligne » = l'adversaire a joué dans les cinq dernières minutes : rien n'est surveillé en direct.
-- Aucun appel de plus par partie : l'état des revanches voyage dans get_my_quiz_score, déjà lu à l'ouverture et en fin de partie.

alter table public.quiz_duels add column if not exists reserved_for uuid references auth.users (id) on delete set null;
alter table public.quiz_duels add column if not exists reserved_until timestamptz;
alter table public.quiz_duels add column if not exists rematch_of uuid;
alter table public.quiz_duels add column if not exists declined_at timestamptz;
create index if not exists quiz_duels_reserved on public.quiz_duels (reserved_for, created_at) where reserved_for is not null and game_b is null;

-- Ce que le joueur vient de demander : « ask » (je veux ma revanche, ma prochaine partie lui sera réservée) ou
-- « accept » (je joue la revanche qu'on me propose). Une ligne par joueur, lue par quiz_start dans les cinq minutes.
create table if not exists public.quiz_rematch_intents (
  player_id uuid primary key references auth.users (id) on delete cascade,
  kind text not null check (kind in ('ask', 'accept')),
  duel_id uuid not null,
  opponent uuid,
  game_id uuid,
  created_at timestamptz not null default now()
);
alter table public.quiz_rematch_intents enable row level security;
revoke all on public.quiz_rematch_intents from anon, authenticated;

create or replace function public.quiz_rematch_ask(p_duel uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  d quiz_duels;
  v_opp uuid;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select * into d from quiz_duels where id = p_duel;
  if d.id is null or d.completed_at is null or d.replay or d.player_a is null or d.player_b is null or v_uid not in (d.player_a, d.player_b) then
    raise exception 'A rematch is not possible for this game.';
  end if;
  v_opp := case when d.player_a = v_uid then d.player_b else d.player_a end;
  if not exists (select 1 from reader_profiles where id = v_opp) then raise exception 'This player is no longer here.'; end if;
  if exists (select 1 from quiz_duels x where x.player_a = v_uid and x.reserved_for = v_opp and x.game_b is null and x.reserved_until > now()) then
    raise exception 'Your rematch is already waiting for this player.';
  end if;
  insert into quiz_rematch_intents (player_id, kind, duel_id, opponent, game_id, created_at)
  values (v_uid, 'ask', p_duel, v_opp, null, now())
  on conflict (player_id) do update set kind = 'ask', duel_id = excluded.duel_id, opponent = excluded.opponent, game_id = null, created_at = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.quiz_rematch_accept(p_duel uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  if not exists (select 1 from quiz_duels d where d.id = p_duel and d.reserved_for = v_uid and d.game_b is null and d.reserved_until > now()) then
    raise exception 'This rematch is no longer available.';
  end if;
  insert into quiz_rematch_intents (player_id, kind, duel_id, opponent, game_id, created_at)
  values (v_uid, 'accept', p_duel, null, null, now())
  on conflict (player_id) do update set kind = 'accept', duel_id = excluded.duel_id, opponent = null, game_id = null, created_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- Refus : le demandeur le saura (declined_at) et sa partie redevient un duel ouvert à tous.
create or replace function public.quiz_rematch_decline(p_duel uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  update quiz_duels set declined_at = now(), reserved_until = now() - interval '1 second'
  where id = p_duel and reserved_for = v_uid and game_b is null and declined_at is null;
  delete from quiz_rematch_intents where player_id = v_uid and kind = 'accept' and duel_id = p_duel;
  return jsonb_build_object('ok', true);
end $$;

-- La partie que le demandeur lance juste après sa demande est rattachée à cette demande…
create or replace function public.quiz_games_rematch() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.duel_id is null and not new.practice and new.player_id is not null then
    update quiz_rematch_intents set game_id = new.id
    where player_id = new.player_id and kind = 'ask' and game_id is null and created_at > now() - interval '5 minutes';
  end if;
  return null;
end $$;
drop trigger if exists quiz_games_rematch on public.quiz_games;
create trigger quiz_games_rematch after insert on public.quiz_games for each row execute function public.quiz_games_rematch();

-- … et le duel ouvert né de cette partie est réservé à l'adversaire pendant 24 heures.
create or replace function public.quiz_duels_rematch() returns trigger language plpgsql security definer set search_path = public as $$
declare
  i quiz_rematch_intents;
begin
  if not new.replay and new.game_b is null and new.player_a is not null then
    delete from quiz_rematch_intents where game_id = new.game_a and kind = 'ask' returning * into i;
    if i.player_id is not null and i.opponent is not null then
      new.reserved_for := i.opponent;
      new.reserved_until := now() + interval '24 hours';
      new.rematch_of := i.duel_id;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists quiz_duels_rematch on public.quiz_duels;
create trigger quiz_duels_rematch before insert on public.quiz_duels for each row execute function public.quiz_duels_rematch();

-- État des revanches du joueur connecté. p_game : la partie qu'il vient de finir (peut-il demander sa revanche ?).
create or replace function public.quiz_rematch_state(p_game uuid default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as id),
  last as (
    select d.id, case when d.player_a = me.id then d.player_b else d.player_a end as opp,
           case when d.player_a = me.id then d.name_b else d.name_a end as name,
           case when d.player_a = me.id then d.nat_b else d.nat_a end as nat
    from quiz_games g join me on g.player_id = me.id join quiz_duels d on d.id = g.duel_id
    where g.id = p_game and d.completed_at is not null and not d.replay and d.player_a is not null and d.player_b is not null
  )
  select case when (select id from me) is null then null else jsonb_build_object(
    'after', (
      select jsonb_build_object('duel', l.id, 'name', l.name, 'iso', lower(e.iso_code),
        'online', exists (select 1 from quiz_games x where x.player_id = l.opp and x.step_started_at > now() - interval '5 minutes'),
        'pending', exists (select 1 from quiz_duels x, me where x.player_a = me.id and x.reserved_for = l.opp and x.game_b is null and x.reserved_until > now()))
      from last l join entities e on e.id = l.nat where exists (select 1 from reader_profiles p where p.id = l.opp)),
    'incoming', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', d.name_a, 'country', e.name_default, 'iso', lower(e.iso_code)) order by d.created_at)
      from (select x.* from quiz_duels x, me where x.reserved_for = me.id and x.game_b is null and x.reserved_until > now() order by x.created_at limit 3) d
      join entities e on e.id = d.nat_a), '[]'::jsonb),
    'waiting', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', p.username, 'iso', lower(e.iso_code)) order by d.created_at desc)
      from (select x.* from quiz_duels x, me where x.player_a = me.id and x.reserved_for is not null and x.game_b is null and x.reserved_until > now() order by x.created_at desc limit 3) d
      join reader_profiles p on p.id = d.reserved_for join entities e on e.id = p.nationality_id), '[]'::jsonb),
    'declined', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', p.username, 'iso', lower(e.iso_code)) order by d.declined_at desc)
      from (select x.* from quiz_duels x, me where x.player_a = me.id and x.declined_at > now() - interval '48 hours' order by x.declined_at desc limit 3) d
      join reader_profiles p on p.id = d.reserved_for join entities e on e.id = p.nationality_id), '[]'::jsonb),
    'played', coalesce((
      select jsonb_agg(jsonb_build_object('duel', d.id, 'name', d.name_b, 'iso', lower(e.iso_code), 'you', d.score_a, 'them', d.score_b,
        'result', case d.winner when 'tie' then 'tie' when 'a' then 'won' else 'lost' end) order by d.completed_at desc)
      from (select x.* from quiz_duels x, me where x.player_a = me.id and x.rematch_of is not null and x.player_b = x.reserved_for
              and x.completed_at > now() - interval '48 hours' order by x.completed_at desc limit 3) d
      join entities e on e.id = d.nat_b), '[]'::jsonb)
  ) end
$$;

-- quiz_start : une revanche acceptée se joue en priorité ; une revanche demandée se joue seul (nouvelles questions) ;
-- un duel réservé à quelqu'un n'est pas proposé aux autres avant son échéance ou son refus.
do $do$
declare
  src text := pg_get_functiondef('public.quiz_start(text, text)'::regprocedure);
  a1 constant text := E'  v_last jsonb;\nbegin\n';
  a2 constant text := E'  if v_level is null then\n  select * into v_duel from quiz_duels d\n  where d.game_b is null and d.nat_a <> v_nat';
  b2 constant text := E'  -- Revanche (migration 075) : ce que le joueur vient de demander, dans les cinq dernières minutes.\n'
    || E'  select * into v_int from quiz_rematch_intents where player_id = v_uid and created_at > now() - interval ''5 minutes'';\n'
    || E'  if v_level is null and v_int.kind = ''accept'' then\n'
    || E'    delete from quiz_rematch_intents where player_id = v_uid;\n'
    || E'    select * into v_duel from quiz_duels d\n'
    || E'    where d.id = v_int.duel_id and d.game_b is null and d.reserved_for = v_uid and d.reserved_until > now()\n'
    || E'      and not exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active)\n'
    || E'    for update skip locked;\n'
    || E'  end if;\n'
    || E'  if v_level is null and v_duel.id is null and not (v_int.kind is not distinct from ''ask'' and v_int.game_id is null) then\n'
    || E'  select * into v_duel from quiz_duels d\n  where d.game_b is null and (d.reserved_for is null or d.reserved_until < now()) and d.nat_a <> v_nat';
begin
  if position('v_int quiz_rematch_intents' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a1, ''))) / length(a1) <> 1 or (length(src) - length(replace(src, a2, ''))) / length(a2) <> 1 then
    raise exception 'quiz_start is not the expected version. Nothing was changed.';
  end if;
  src := replace(src, a1, E'  v_last jsonb;\n  v_int quiz_rematch_intents;\nbegin\n');
  src := replace(src, a2, b2);
  execute src;
end $do$;

-- get_my_quiz_score : l'état des revanches voyage avec le bilan (pas d'appel de plus).
do $do$
declare
  src text := pg_get_functiondef('public.get_my_quiz_score(uuid)'::regprocedure);
  a constant text := E'    ''themes'', coalesce((';
begin
  if position('quiz_rematch_state' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 then
    raise exception 'get_my_quiz_score is not the expected version. Nothing was changed.';
  end if;
  execute replace(src, a, E'    ''rematch'', public.quiz_rematch_state(p_game),\n' || a);
end $do$;

revoke all on function public.quiz_rematch_ask(uuid), public.quiz_rematch_accept(uuid), public.quiz_rematch_decline(uuid), public.quiz_rematch_state(uuid) from public, anon;
grant execute on function public.quiz_rematch_ask(uuid), public.quiz_rematch_accept(uuid), public.quiz_rematch_decline(uuid), public.quiz_rematch_state(uuid) to authenticated, service_role;
revoke all on function public.quiz_games_rematch(), public.quiz_duels_rematch() from public, anon;
grant execute on function public.quiz_games_rematch(), public.quiz_duels_rematch() to authenticated, service_role;

select (select count(*) from information_schema.columns where table_name = 'quiz_duels' and column_name in ('reserved_for', 'reserved_until', 'rematch_of', 'declined_at')) as new_columns,
       (select count(*) from pg_proc where proname like 'quiz\_rematch\_%') as rematch_functions,
       (pg_get_functiondef('public.quiz_start(text, text)'::regprocedure) like '%v_int quiz_rematch_intents%') as start_ready,
       (pg_get_functiondef('public.get_my_quiz_score(uuid)'::regprocedure) like '%quiz_rematch_state%') as score_ready;
