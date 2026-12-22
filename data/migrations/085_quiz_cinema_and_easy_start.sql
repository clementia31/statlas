-- 085 — Quiz : thème « Cinéma » accepté, et des parties plus faciles pour les débutants (22 déc. 2026, demandes de Clem).
-- Aucune table modifiée. À lancer dans Supabase avec « Run without RLS ». Relançable sans risque.

create or replace function public.quiz_add_proposals(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  it jsonb; v_added int := 0; v_refused jsonb := '[]'::jsonb; v_why text; v_lang text; v_numeric boolean; v_id bigint;
  langs constant text[] := array['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja', 'tr', 'de', 'id'];
begin
  if jsonb_typeof(p) <> 'array' then raise exception 'Expected a list of questions'; end if;
  for it in select * from jsonb_array_elements(p) loop
    v_why := null;
    v_numeric := not exists (select 1 from jsonb_array_elements_text(coalesce(it -> 'options', '[]'::jsonb)) o where o !~ '^[0-9 .,-]+$');
    if coalesce(btrim(it ->> 'question'), '') = '' then v_why := 'no question';
    elsif coalesce(it ->> 'theme', '') not in ('history', 'geography', 'culture', 'cinema') then v_why := 'unknown theme';
    elsif jsonb_typeof(it -> 'options') <> 'array' or jsonb_array_length(it -> 'options') <> 4 then v_why := 'four answers are needed';
    elsif (select count(distinct o) from jsonb_array_elements_text(it -> 'options') o) <> 4 then v_why := 'two answers are the same';
    elsif coalesce(it ->> 'answer', '') !~ '^[0-3]$' then v_why := 'answer must be 0, 1, 2 or 3';
    elsif coalesce(btrim(it ->> 'source'), '') = '' then v_why := 'no source';
    elsif coalesce(it ->> 'level', '') !~ '^[1-3]$' then v_why := 'level must be 1, 2 or 3';
    else
      foreach v_lang in array langs loop
        if coalesce(btrim(it #>> array['i18n', v_lang, 'question']), '') = '' then v_why := 'question not translated: ' || v_lang; exit; end if;
        if not v_numeric and (jsonb_typeof(it #> array['i18n', v_lang, 'options']) is distinct from 'array' or jsonb_array_length(it #> array['i18n', v_lang, 'options']) <> 4
           or exists (select 1 from jsonb_array_elements_text(it #> array['i18n', v_lang, 'options']) o where btrim(o) = '')) then
          v_why := 'answers not translated: ' || v_lang; exit;
        end if;
      end loop;
    end if;
    if v_why is null and exists (select 1 from quiz_questions where dedup_key = 'text|' || md5(lower(btrim(it ->> 'question')))) then v_why := 'already in the bank'; end if;
    if v_why is not null then
      v_refused := v_refused || jsonb_build_object('question', it ->> 'question', 'reason', v_why);
      continue;
    end if;
    insert into quiz_questions (kind, theme, prompt, source, options, correct_idx, dedup_key, base_difficulty, active, review, note, i18n, data_year)
    values ('text', it ->> 'theme', btrim(it ->> 'question'), btrim(it ->> 'source'),
            (select jsonb_agg(jsonb_build_object('label', o) order by n) from jsonb_array_elements_text(it -> 'options') with ordinality as x(o, n)),
            (it ->> 'answer')::smallint, 'text|' || md5(lower(btrim(it ->> 'question'))), (it ->> 'level')::smallint, false, 'to_approve', nullif(btrim(coalesce(it ->> 'note', '')), ''),
            (select jsonb_object_agg(l, jsonb_build_object('prompt', it #>> array['i18n', l, 'question'], 'options', case when v_numeric then it -> 'options' else it #> array['i18n', l, 'options'] end)) from unnest(langs) l),
            null)
    returning id into v_id;
    v_added := v_added + 1;
  end loop;
  return jsonb_build_object('added', v_added, 'refused', v_refused);
end $function$;
revoke execute on function public.quiz_add_proposals(jsonb) from public, anon, authenticated;
grant execute on function public.quiz_add_proposals(jsonb) to service_role;

create or replace function public.quiz_start(p_theme text DEFAULT NULL::text, p_bot text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_nat uuid;
  v_name text;
  v_ids bigint[];
  v_seen bigint[];
  v_game uuid;
  v_duel quiz_duels;
  it record;
  v_n int;
  v_level text;
  v_k int;
  v_bot quiz_bots;
  v_bot_choices smallint[];
  v_bot_ms int;
  v_staff boolean;
  v_slot int;
  v_pick bigint;
  v_fam text;
  v_fams text[] := '{}';
  v_done text[];
  v_age jsonb;
  v_prev text[];
  v_slots int[] := array[1, 1, 2, 2, 3];
  v_last jsonb;
  v_int quiz_rematch_intents;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select nationality_id, username, is_staff into v_nat, v_name, v_staff from reader_profiles where id = v_uid;
  if v_nat is null then raise exception 'Create your reader profile to play'; end if;
  if (select count(*) from quiz_games where player_id = v_uid and started_at > now() - interval '1 hour') >= 40 then
    raise exception 'That is a lot of games. Come back in a little while.';
  end if;

  -- Parties du joueur laissées en plan, puis quelques duels pris par un joueur qui n'a pas fini depuis dix minutes.
  for it in select id from quiz_games where player_id = v_uid and finished_at is null loop
    perform quiz_close_game(it.id);
  end loop;
  for it in select game_b from quiz_duels where completed_at is null and game_b is not null and taken_at < now() - interval '10 minutes' order by taken_at limit 3 loop
    perform quiz_close_game(it.game_b);
  end loop;

  -- Les trois premières parties d'un joueur sont des parties d'entraînement contre un bot (facile, moyen, expert) ;
  -- ensuite le bot ne vient que si le joueur le demande. Une partie contre un bot ne compte pour aucun pays.
  select count(*) into v_n from quiz_games where player_id = v_uid;
  if v_n < 3 then
    v_level := (array['easy', 'medium', 'expert'])[v_n + 1];
  elsif p_bot in ('easy', 'medium', 'expert') then
    v_level := p_bot;
  end if;

  -- Débuter en douceur (Clem, 22 déc. 2026) : pendant les 100 premières parties, 3 faciles et 2 moyennes, aucune difficile.
  -- Ensuite, le joueur qui réussit moins d'une réponse sur deux garde ce dosage ; les autres passent à 2 faciles, 2 moyennes, 1 difficile.
  if v_n < 100 or coalesce((select s.correct < 0.5 * s.answers from quiz_player_stats s where s.player_id = v_uid and s.theme = 'all' and s.answers > 0), false) then
    v_slots := array[1, 1, 1, 2, 2];
  end if;

  select coalesce(array_agg(distinct u.id), '{}') into v_seen
  from (select question_ids from quiz_games where player_id = v_uid order by started_at desc limit 400) past
  cross join lateral unnest(past.question_ids) as u(id);
  -- Une même question existe en plusieurs variantes (même réponse, autres mauvais choix) : toutes comptent comme déjà vues.
  select coalesce(array_agg(q.id), '{}') into v_seen from quiz_questions q where q.qkey in (select s.qkey from quiz_questions s where s.id = any (v_seen));
  -- Sujets déjà posés à ce joueur (une statistique, ou une tournure comme « On which continent is »), avec la date de la dernière fois :
  -- à niveau égal, on repose d'abord ceux qu'il n'a pas vus depuis le plus longtemps.
  select coalesce(jsonb_object_agg(z.topic, z.t), '{}') into v_last from (
    select quiz_topic(q.kind, q.theme, q.indicator_slug, q.prompt) as topic, max(extract(epoch from g.started_at)) as t
    from (select question_ids, started_at from quiz_games where player_id = v_uid order by started_at desc limit 60) g
    cross join lateral unnest(g.question_ids) as u(id) join quiz_questions q on q.id = u.id
    group by 1) z where z.topic is not null;
  -- Familles de questions des dernières parties (1 = la partie d'avant) : une famille ne revient pas deux parties de suite.
  select coalesce(jsonb_object_agg(z.fam, z.ago), '{}'), coalesce(array_agg(z.fam) filter (where z.ago = 1), '{}') into v_age, v_prev from (
    select quiz_family(q.kind, q.theme) as fam, min(g.ago) as ago
    from (select question_ids, row_number() over (order by started_at desc) as ago from quiz_games where player_id = v_uid order by started_at desc limit 12) g
    cross join lateral unnest(g.question_ids) as u(id) join quiz_questions q on q.id = u.id
    group by 1) z;

  -- Revanche (migration 075) : ce que le joueur vient de demander, dans les cinq dernières minutes.
  select * into v_int from quiz_rematch_intents where player_id = v_uid and created_at > now() - interval '5 minutes';
  if v_int.kind = 'accept' and exists (select 1 from quiz_duels fd where fd.id = v_int.duel_id and fd.friendly) then
    v_level := null; v_n := greatest(v_n, 3);
  end if;
  if v_level is null and v_int.kind = 'accept' then
    delete from quiz_rematch_intents where player_id = v_uid;
    select * into v_duel from quiz_duels d
    where d.id = v_int.duel_id and d.game_b is null and d.reserved_for = v_uid and d.reserved_until > now()
      and not exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active)
    for update skip locked;
  end if;
  if v_level is null and v_duel.id is null and not (coalesce(v_int.kind, '') in ('ask', 'challenge') and v_int.game_id is null) then
  select * into v_duel from quiz_duels d
  where d.game_b is null and (d.reserved_for is null or d.reserved_until < now()) and d.nat_a <> v_nat and d.player_a is distinct from v_uid
    and d.theme is not distinct from p_theme
    and not (d.question_ids && v_seen)
    and not exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active)
    -- Parties mélangées : pas plus de deux familles communes avec la partie d'avant, sinon le joueur a l'impression de rejouer la même.
    and (p_theme is not null or (select count(distinct quiz_family(q.kind, q.theme)) from quiz_questions q where q.id = any (d.question_ids) and quiz_family(q.kind, q.theme) = any (v_prev)) <= 2)
  order by d.created_at
  limit 1
  for update skip locked;

  -- Personne en attente : le joueur affronte une vraie partie déjà jouée par un joueur d'un autre pays (« replay »).
  -- C'est une copie du duel d'origine, annoncée comme une rediffusion ; elle compte pour le bilan du joueur,
  -- pas pour celui du joueur d'origine (player_a vide), qui a déjà eu son vrai duel.
  if v_duel.id is null then
    insert into quiz_duels (theme, question_ids, game_a, player_a, nat_a, name_a, score_a, ms_a, choices_a, replay)
    select d.theme, d.question_ids, d.game_a, null, d.nat_a, d.name_a, d.score_a, d.ms_a, d.choices_a, true
    from quiz_duels d
    where not d.replay and d.game_b is not null and d.nat_a <> v_nat and d.player_a is distinct from v_uid
      and d.theme is not distinct from p_theme
      and not (d.question_ids && v_seen)
      and not exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active)
      and (p_theme is not null or (select count(distinct quiz_family(q.kind, q.theme)) from quiz_questions q where q.id = any (d.question_ids) and quiz_family(q.kind, q.theme) = any (v_prev)) <= 2)
    order by random()
    limit 1
    returning * into v_duel;
  end if;
  end if;

  if v_duel.id is not null then
    v_ids := v_duel.question_ids;
  else
    if p_theme is null then
      -- « All themes » : cinq familles différentes dans une partie (un drapeau, une capitale, une date, un lieu, une statistique…),
      -- avec le dosage de v_slots. Règles de Clem (21 et 22 déc. 2026) :
      -- les familles tournent : celles de la partie d'avant ne reviennent pas, puis on prend celles qu'il n'a pas eues depuis le plus longtemps ;
      -- une famille dont le joueur a vu toutes les questions ne sort plus ; dans une famille, on ne repose pas une question
      -- déjà vue : s'il n'en reste pas au niveau voulu, on prend une question plus difficile.
      select coalesce(array_agg(z.fam) filter (where z.unseen = 0), '{}') into v_done
      from (select quiz_family(q.kind, q.theme) as fam, count(*) filter (where q.id <> all (v_seen)) as unseen from quiz_questions q where q.active group by 1) z;
      v_fams := v_done;
      v_ids := '{}';
      foreach v_slot in array v_slots loop
        v_pick := null;
        with c as (
          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, quiz_family(q.kind, q.theme) as fam, q.kind, q.theme, q.indicator_slug, q.prompt
          from quiz_questions q where q.active and q.id <> all (v_ids)
        ), f as (
          select c.fam from c where c.fam <> all (v_fams)
          group by c.fam
          -- Les familles qui ont des questions faciles sont gardées pour les places faciles, pour que le dosage tienne partie après partie.
          order by (c.fam = any (v_prev)), (not bool_or(c.lvl = v_slot and not c.was_seen)), (v_slot > 1 and bool_or(c.lvl = 1 and not c.was_seen)),
                   coalesce((v_age ->> c.fam)::int, 99) desc, random() limit 1
        )
        select c.id, c.fam into v_pick, v_fam from c join f on f.fam = c.fam
        order by c.was_seen, (c.lvl <> v_slot), (c.lvl < v_slot), coalesce((v_last ->> quiz_topic(c.kind, c.theme, c.indicator_slug, c.prompt))::numeric, 0), random() limit 1;
        if v_pick is null then
          select q.id, 'any' into v_pick, v_fam from quiz_questions q
          where q.active and q.id <> all (v_ids)
          order by (q.id = any (v_seen)), (quiz_family(q.kind, q.theme) = any (v_fams || v_done)), (q.difficulty <> v_slot), random() limit 1;
        end if;
        exit when v_pick is null;
        v_ids := v_ids || v_pick;
        v_fams := v_fams || v_fam;
      end loop;
      select array_agg(q.id order by q.difficulty, random()) into v_ids from quiz_questions q where q.id = any (v_ids);
    else
      -- Partie à thème : même règle que les parties mélangées (Clem, 21 déc. 2026). On ne repose jamais une question déjà vue tant qu'il en reste
      -- dans le thème, quitte à prendre un autre niveau ; dosage 2 faciles, 2 moyennes, 1 difficile quand c'est possible.
      v_ids := '{}';
      foreach v_slot in array v_slots loop
        select c.id into v_pick from (
          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, q.kind, q.theme, q.indicator_slug, q.prompt,
                 (q.qkey in (select p.qkey from quiz_questions p where p.id = any (v_ids))
                  or coalesce(q.indicator_slug, q.subject, q.kind || ':' || q.prompt) in (select coalesce(p.indicator_slug, p.subject, p.kind || ':' || p.prompt) from quiz_questions p where p.id = any (v_ids))) as same_grp
          from quiz_questions q where q.active and q.theme = p_theme and q.id <> all (v_ids)
        ) c
        order by c.was_seen, c.same_grp, (c.lvl <> v_slot), (c.lvl < v_slot), coalesce((v_last ->> quiz_topic(c.kind, c.theme, c.indicator_slug, c.prompt))::numeric, 0), random() limit 1;
        exit when not found;
        v_ids := v_ids || v_pick;
      end loop;
      select array_agg(q.id order by q.difficulty, random()) into v_ids from quiz_questions q where q.id = any (v_ids);
    end if;
  end if;
  if v_ids is null or array_length(v_ids, 1) < 5 then raise exception 'No questions are ready for this theme yet'; end if;

  if v_level is not null then
    -- Un bot du niveau voulu, toujours d'un autre pays que le joueur. Il a juste sur 2, 3 ou 5 questions tirées au hasard,
    -- et son temps total est fixé d'avance (le niveau expert reste battable : même score, c'est le plus rapide qui gagne).
    select * into v_bot from quiz_bots b where b.level = v_level and b.nat <> v_nat order by random() limit 1;
    if v_bot.id is null then raise exception 'No bot is ready yet'; end if;
    v_k := case v_level when 'easy' then 2 when 'medium' then 3 else 5 end;
    select array_agg((case when z.rk <= v_k then q.correct_idx else (q.correct_idx + 1 + floor(random() * 3)::int) % 4 end)::smallint order by z.n)
    into v_bot_choices
    from (select u.id, u.n, row_number() over (order by random()) as rk from unnest(v_ids) with ordinality as u(id, n)) z
    join quiz_questions q on q.id = z.id;
    v_bot_ms := 5 * (case v_level when 'easy' then 9000 when 'medium' then 7000 else 5000 end) + floor(random() * 2000)::int;
  end if;

  insert into quiz_games (player_id, nationality_id, theme, question_ids, duel_id, bot_id, practice, bot_choices, bot_ms, uncounted)
  values (v_uid, v_nat, p_theme, v_ids, v_duel.id, v_bot.id, v_level is not null, v_bot_choices, v_bot_ms, coalesce(v_staff, false)) returning id into v_game;
  if v_duel.id is not null then
    update quiz_duels set game_b = v_game, player_b = v_uid, nat_b = v_nat, name_b = v_name, taken_at = now() where id = v_duel.id;
  end if;

  return jsonb_build_object(
    'game_id', v_game,
    'seconds', 15,
    -- L'adversaire est annoncé (pseudo et pays), jamais ses réponses : elles arrivent une à une, après celles du joueur.
    'duel', case when v_duel.id is null then null else (
      select jsonb_build_object('replay', v_duel.replay, 'friendly', v_duel.friendly, 'opponent', jsonb_build_object('name', v_duel.name_a, 'country', e.name_default, 'iso', lower(e.iso_code)))
      from entities e where e.id = v_duel.nat_a) end,
    -- Bot : annoncé comme tel, avec son niveau. Entraînement : rang de la partie parmi les trois premières.
    'bot', case when v_bot.id is null then null else (
      select jsonb_build_object('name', v_bot.name, 'level', v_bot.level, 'country', e.name_default, 'iso', lower(e.iso_code))
      from entities e where e.id = v_bot.nat) end,
    'practice', case when v_n < 3 then jsonb_build_object('n', v_n + 1, 'of', 3) else null end,
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt, 'i18n', q.i18n, 'year', case when q.kind in ('stat', 'top') then q.data_year end,
        'options', (
          select jsonb_agg(case when q.kind = 'flag' then jsonb_build_object('iso', o -> 'iso')
                                else jsonb_build_object('label', o -> 'label', 'iso', o -> 'iso') end order by n)
          from jsonb_array_elements(q.options) with ordinality as e(o, n)
        )) order by x.n)
      from unnest(v_ids) with ordinality as x(id, n) join quiz_questions q on q.id = x.id
    )
  );
end $function$;
revoke execute on function public.quiz_start(text, text) from public, anon;
grant execute on function public.quiz_start(text, text) to authenticated, service_role;
