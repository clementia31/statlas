-- 063 : Studio › Quiz (banque de questions, à valider, à surveiller, joueurs) et questions rédigées à la main.
-- Décisions de Clem (21 déc. 2026) : validation une par une ; pas de correction de texte dans le Studio (retirer ou
-- supprimer seulement) ; chaque question porte son numéro (quiz_questions.id) ; réussite par joueur et par nationalité.
-- Une question rédigée (kind 'text' : histoire, géographie, monuments) n'entre dans le jeu qu'après validation,
-- et seulement si elle est traduite dans les sept autres langues.

alter table public.quiz_questions drop constraint if exists quiz_questions_kind_check;
alter table public.quiz_questions add constraint quiz_questions_kind_check check (kind in ('stat', 'flag', 'capital', 'capital_of', 'top', 'text'));
alter table public.quiz_questions add column if not exists review text;
alter table public.quiz_questions drop constraint if exists quiz_questions_review_check;
alter table public.quiz_questions add constraint quiz_questions_review_check check (review in ('to_approve', 'not_yet'));
alter table public.quiz_questions add column if not exists i18n jsonb;
alter table public.quiz_questions add column if not exists note text;
alter table public.quiz_questions add column if not exists level_locked boolean not null default false;
create index if not exists quiz_games_question_ids on public.quiz_games using gin (question_ids);
create index if not exists quiz_questions_review on public.quiz_questions (review) where review is not null;

-- Niveau : un niveau fixé à la main dans le Studio n'est plus recalculé.
create or replace function public.quiz_question_level() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.level_locked then return new; end if;
  if new.shown >= 30 then
    new.difficulty := case when new.right_count > 0.7 * new.shown then 1 when new.right_count >= 0.4 * new.shown then 2 else 3 end;
  else
    new.difficulty := new.base_difficulty;
  end if;
  return new;
end $$;
drop trigger if exists quiz_question_level on public.quiz_questions;
create trigger quiz_question_level before insert or update of shown, right_count, base_difficulty, level_locked on public.quiz_questions
  for each row execute function public.quiz_question_level();

-- Dépôt de questions rédigées, en attente de validation. Refuse tout ce qui n'est pas complet :
-- quatre réponses, une bonne réponse, une source, et les sept traductions de la question et des réponses
-- (les réponses faites seulement de chiffres, comme une année, n'ont pas à être traduites).
create or replace function public.quiz_add_proposals(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  it jsonb; v_added int := 0; v_refused jsonb := '[]'::jsonb; v_why text; v_lang text; v_numeric boolean; v_id bigint;
  langs constant text[] := array['fr', 'es', 'pt', 'it', 'ru', 'zh', 'ja'];
begin
  if jsonb_typeof(p) <> 'array' then raise exception 'Expected a list of questions'; end if;
  for it in select * from jsonb_array_elements(p) loop
    v_why := null;
    v_numeric := not exists (select 1 from jsonb_array_elements_text(coalesce(it -> 'options', '[]'::jsonb)) o where o !~ '^[0-9 .,-]+$');
    if coalesce(btrim(it ->> 'question'), '') = '' then v_why := 'no question';
    elsif coalesce(it ->> 'theme', '') not in ('history', 'geography', 'culture') then v_why := 'unknown theme';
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
end $$;

-- Lectures du Studio (clé de service seulement).
create or replace function public.studio_quiz_summary() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'active', (select count(*) from quiz_questions where active),
    'removed', (select count(*) from quiz_questions where not active and review is null),
    'to_approve', (select count(*) from quiz_questions where review = 'to_approve'),
    'not_yet', (select count(*) from quiz_questions where review = 'not_yet'),
    'easy', (select count(*) from quiz_questions where active and difficulty = 1),
    'medium', (select count(*) from quiz_questions where active and difficulty = 2),
    'hard', (select count(*) from quiz_questions where active and difficulty = 3),
    'games', (select count(*) from quiz_games where finished_at is not null and not practice),
    'practice', (select count(*) from quiz_games where finished_at is not null and practice),
    'players', (select count(distinct player_id) from quiz_games where player_id is not null),
    'watch', (select count(*) from quiz_questions where active and shown >= 30 and (right_count < 0.15 * shown or right_count > 0.97 * shown)),
    'themes', (select coalesce(jsonb_agg(distinct theme), '[]'::jsonb) from quiz_questions),
    'isos', (select coalesce(jsonb_agg(iso order by iso), '[]'::jsonb) from quiz_pool))
$$;

create or replace function public.studio_quiz_proposals(p_review text default 'to_approve', p_limit int default 20) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.id), '[]'::jsonb) from (
    select q.id, q.kind, q.theme, q.prompt, q.options, q.correct_idx, q.source, q.note, q.i18n, q.base_difficulty as level
    from quiz_questions q where q.review = p_review order by q.id limit least(greatest(coalesce(p_limit, 20), 1), 100)
  ) x
$$;

-- La banque, regroupée par modèle (même type et même phrase) : on relit une phrase et quelques exemples.
-- p_prompts et p_isos : le Studio affiche les questions en français, il traduit donc le mot cherché en phrases et en pays.
drop function if exists public.studio_quiz_models(text, text, int, text, boolean, int, int);
create or replace function public.studio_quiz_models(p_theme text default null, p_kind text default null, p_level int default null, p_search text default null, p_active boolean default true, p_limit int default 40, p_offset int default 0, p_prompts text[] default null, p_isos text[] default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with f as (
    select q.* from quiz_questions q
    where q.review is null and q.active = coalesce(p_active, true)
      and (p_theme is null or q.theme = p_theme)
      and (p_kind is null or q.kind = p_kind or (p_kind = 'capital' and q.kind = 'capital_of'))
      and (p_level is null or q.difficulty = p_level)
      and case
            when coalesce(btrim(p_search), '') = '' then true
            when btrim(p_search) ~ '^#?[0-9]{1,15}$' then q.id = ltrim(btrim(p_search), '#')::bigint
            else q.prompt ilike '%' || btrim(p_search) || '%' or (q.i18n #>> '{fr,prompt}') ilike '%' || btrim(p_search) || '%'
                 or q.prompt = any (coalesce(p_prompts, '{}'))
                 or coalesce(substr(q.subject, 5), case when q.kind = 'flag' then q.options -> q.correct_idx ->> 'iso' end) = any (coalesce(p_isos, '{}'))
          end
  ), m as (
    select f.kind, f.prompt, min(f.theme) as theme, min(f.id) as first_id, count(*)::int as variants,
           sum(f.shown)::bigint as shown, sum(f.right_count)::bigint as right_count,
           min(f.difficulty)::int as level_min, max(f.difficulty)::int as level_max, bool_or(f.level_locked) as locked,
           (array_agg(coalesce(substr(f.subject, 5), case when f.kind = 'flag' then f.options -> f.correct_idx ->> 'iso' end) order by f.id))[1] as iso,
           (array_agg(f.i18n order by f.id))[1] as i18n, min(f.source) as source, max(f.data_year) as data_year
    from f group by f.kind, f.prompt
  )
  select jsonb_build_object(
    'total', (select count(*) from m),
    'questions', (select count(*) from f),
    'rows', coalesce((select jsonb_agg(to_jsonb(x)) from (select * from m order by m.shown desc, m.first_id limit least(greatest(coalesce(p_limit, 40), 1), 100) offset greatest(coalesce(p_offset, 0), 0)) x), '[]'::jsonb))
$$;

create or replace function public.studio_quiz_examples(p_first_id bigint, p_limit int default 5) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.id), '[]'::jsonb) from (
    select q.id, q.kind, q.prompt, q.options, q.correct_idx, q.shown, q.right_count, q.difficulty as level, q.level_locked as locked, q.active, q.unit, q.source, q.data_year, q.i18n
    from quiz_questions q join quiz_questions o on o.id = p_first_id and q.kind = o.kind and q.prompt = o.prompt and q.active = o.active
    where q.review is null order by q.id limit least(greatest(coalesce(p_limit, 5), 1), 40)
  ) x
$$;

-- Une question, par nationalité des joueurs. Sous 30 réponses, une nationalité n'est pas détaillée.
-- Seules les questions réellement posées comptent (g.step) : celles d'une partie abandonnée avant d'y arriver sont ignorées.
create or replace function public.studio_quiz_by_nationality(p_id bigint, p_min int default 30) returns jsonb
language sql stable security definer set search_path = public set statement_timeout = '10s' as $$
  with a as (
    select g.nationality_id, g.choices[array_position(g.question_ids, p_id)] as choice, g.correct[array_position(g.question_ids, p_id)] as ok
    from quiz_games g
    where g.question_ids @> array[p_id] and not g.uncounted
      and array_position(g.question_ids, p_id) <= g.step
  ), n as (
    select a.nationality_id, count(*)::int as answers, count(*) filter (where a.ok)::int as right_count,
           mode() within group (order by a.choice) filter (where not a.ok and a.choice >= 0) as wrong
    from a group by a.nationality_id
  )
  select jsonb_build_object(
    'question', (select jsonb_build_object('id', q.id, 'kind', q.kind, 'prompt', q.prompt, 'options', q.options, 'correct_idx', q.correct_idx, 'i18n', q.i18n,
                                         'iso', coalesce(substr(q.subject, 5), case when q.kind = 'flag' then q.options -> q.correct_idx ->> 'iso' end)) from quiz_questions q where q.id = p_id),
    'answers', (select count(*) from a), 'right', (select count(*) filter (where ok) from a),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('country', e.name_default, 'iso', lower(e.iso_code), 'answers', n.answers, 'right', n.right_count, 'wrong', n.wrong) order by n.answers desc, e.name_default)
                      from n join entities e on e.id = n.nationality_id where n.answers >= p_min), '[]'::jsonb),
    'others', (select jsonb_build_object('nationalities', count(*), 'answers', coalesce(sum(n.answers), 0)) from n where n.answers < p_min))
$$;

create or replace function public.studio_quiz_watch(p_limit int default 40) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.rate), '[]'::jsonb) from (
    select q.id, q.kind, q.theme, q.prompt, q.options, q.correct_idx, q.i18n, q.shown, q.right_count, q.difficulty as level,
           coalesce(substr(q.subject, 5), case when q.kind = 'flag' then q.options -> q.correct_idx ->> 'iso' end) as iso,
           q.right_count::numeric / q.shown as rate
    from quiz_questions q
    where q.active and q.shown >= 30 and (q.right_count < 0.15 * q.shown or q.right_count > 0.97 * q.shown)
    order by abs(q.right_count::numeric / q.shown - 0.5) desc, q.shown desc limit least(greatest(coalesce(p_limit, 40), 1), 100)
  ) x
$$;

-- Réussite par joueur, au total et par niveau. Les parties contre un bot ne sont pas comptées.
create or replace function public.studio_quiz_players(p_nationality uuid default null, p_sort text default 'games', p_limit int default 100) returns jsonb
language sql stable security definer set search_path = public set statement_timeout = '15s' as $$
  with a as (
    select g.player_id, g.id as game, g.correct[u.n] as ok, q.difficulty as lvl
    from quiz_games g cross join lateral unnest(g.question_ids) with ordinality as u(id, n) join quiz_questions q on q.id = u.id
    where g.player_id is not null and g.finished_at is not null and not g.practice
      and u.n <= g.step and (p_nationality is null or g.nationality_id = p_nationality)
  ), s as (
    select a.player_id, count(distinct a.game)::int as games, count(*)::int as answers, count(*) filter (where a.ok)::int as right_count,
           count(*) filter (where a.lvl = 1)::int as n1, count(*) filter (where a.lvl = 1 and a.ok)::int as r1,
           count(*) filter (where a.lvl = 2)::int as n2, count(*) filter (where a.lvl = 2 and a.ok)::int as r2,
           count(*) filter (where a.lvl = 3)::int as n3, count(*) filter (where a.lvl = 3 and a.ok)::int as r3
    from a group by a.player_id
  )
  select jsonb_build_object(
    'total', (select count(*) from s),
    'rows', coalesce((select jsonb_agg(to_jsonb(x)) from (
      select p.username, e.name_default as country, lower(e.iso_code) as iso, p.is_staff as staff, p.created_at, s.games, s.answers, s.right_count, s.n1, s.r1, s.n2, s.r2, s.n3, s.r3
      from s join reader_profiles p on p.id = s.player_id left join entities e on e.id = p.nationality_id
      order by case when p_sort = 'rate' then s.right_count::numeric / nullif(s.answers, 0) end desc nulls last,
               case when p_sort = 'new' then p.created_at end desc nulls last, s.games desc, p.username
      limit least(greatest(coalesce(p_limit, 100), 1), 300)) x), '[]'::jsonb),
    'nationalities', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'name', z.name_default) order by z.name_default) from (select distinct e.id, e.name_default from quiz_games g join entities e on e.id = g.nationality_id where not g.practice) z), '[]'::jsonb))
$$;

revoke execute on function public.quiz_add_proposals(jsonb), public.studio_quiz_summary(), public.studio_quiz_proposals(text, int),
  public.studio_quiz_models(text, text, int, text, boolean, int, int, text[], text[]), public.studio_quiz_examples(bigint, int),
  public.studio_quiz_by_nationality(bigint, int), public.studio_quiz_watch(int), public.studio_quiz_players(uuid, text, int) from public, anon, authenticated;
grant execute on function public.quiz_add_proposals(jsonb), public.studio_quiz_summary(), public.studio_quiz_proposals(text, int),
  public.studio_quiz_models(text, text, int, text, boolean, int, int, text[], text[]), public.studio_quiz_examples(bigint, int),
  public.studio_quiz_by_nationality(bigint, int), public.studio_quiz_watch(int), public.studio_quiz_players(uuid, text, int) to service_role;
revoke execute on function public.quiz_question_level() from public, anon, authenticated;
grant execute on function public.quiz_question_level() to service_role;

-- Le jeu envoie les traductions des questions rédigées (jamais la bonne réponse).
create or replace function public.quiz_start(p_theme text default null, p_bot text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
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

  select coalesce(array_agg(distinct u.id), '{}') into v_seen
  from (select question_ids from quiz_games where player_id = v_uid order by started_at desc limit 80) past
  cross join lateral unnest(past.question_ids) as u(id);

  if v_level is null then
  select * into v_duel from quiz_duels d
  where d.game_b is null and d.nat_a <> v_nat and d.player_a is distinct from v_uid
    and d.theme is not distinct from p_theme
    and not (d.question_ids && v_seen)
    and not exists (select 1 from unnest(d.question_ids) as u(id) left join quiz_questions q on q.id = u.id where q.id is null or not q.active)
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
    order by random()
    limit 1
    returning * into v_duel;
  end if;
  end if;

  if v_duel.id is not null then
    v_ids := v_duel.question_ids;
  else
    -- Dosage : 2 faciles, 2 moyennes, 1 difficile, de la plus simple à la plus dure ; on complète avec ce qui reste si un niveau manque.
    with cand as (
      select q.id, q.difficulty as lvl, coalesce(q.indicator_slug, q.subject, q.kind || ':' || q.prompt) as grp, (q.id = any (v_seen)) as was_seen, random() as r
      from quiz_questions q
      where q.active and (p_theme is null or q.theme = p_theme)
    ), ranked as (
      select c.*, row_number() over (partition by c.grp order by c.was_seen, c.r) as k from cand c
    ), lev as (
      select x.*, row_number() over (partition by x.lvl order by (x.k > 1), x.was_seen, x.r) as dk from ranked x
    )
    select array_agg(z.id order by z.lvl, z.r) into v_ids from (
      select l.id, l.lvl, l.r from lev l
      order by (l.dk > case l.lvl when 3 then 1 else 2 end), (l.k > 1), l.was_seen, l.r limit 5
    ) z;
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
      select jsonb_build_object('replay', v_duel.replay, 'opponent', jsonb_build_object('name', v_duel.name_a, 'country', e.name_default, 'iso', lower(e.iso_code)))
      from entities e where e.id = v_duel.nat_a) end,
    -- Bot : annoncé comme tel, avec son niveau. Entraînement : rang de la partie parmi les trois premières.
    'bot', case when v_bot.id is null then null else (
      select jsonb_build_object('name', v_bot.name, 'level', v_bot.level, 'country', e.name_default, 'iso', lower(e.iso_code))
      from entities e where e.id = v_bot.nat) end,
    'practice', case when v_n < 3 then jsonb_build_object('n', v_n + 1, 'of', 3) else null end,
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt, 'i18n', q.i18n,
        'options', (
          select jsonb_agg(case when q.kind = 'flag' then jsonb_build_object('iso', o -> 'iso')
                                else jsonb_build_object('label', o -> 'label', 'iso', o -> 'iso') end order by n)
          from jsonb_array_elements(q.options) with ordinality as e(o, n)
        )) order by x.n)
      from unnest(v_ids) with ordinality as x(id, n) join quiz_questions q on q.id = x.id
    )
  );
end $$;

create or replace function public.get_my_duels(p_limit int default 20)
returns jsonb language sql stable security definer set search_path = public as $$
  with me as (select auth.uid() as id),
  mine as (
    select d.*, (d.player_a = me.id) as i_am_a
    from quiz_duels d, me
    where me.id is not null and (d.player_a = me.id or d.player_b = me.id)
  ),
  done as (
    select * from mine where completed_at is not null order by completed_at desc limit least(greatest(coalesce(p_limit, 20), 1), 50)
  )
  select jsonb_build_object(
    'games', (select count(*) from quiz_games g, me where g.player_id = me.id),
    'waiting', (select count(*) from mine where i_am_a and completed_at is null),
    'wins', coalesce((select sum(s.wins) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'losses', coalesce((select sum(s.losses) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'ties', coalesce((select sum(s.ties) from quiz_duel_stats s, me where s.player_id = me.id), 0),
    'duels', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', x.id, 'at', x.completed_at, 'theme', x.theme, 'replay', x.replay,
        'result', case when x.winner = 'tie' then 'tie' when (x.winner = 'a') = x.i_am_a then 'won' else 'lost' end,
        'by_time', x.score_a = x.score_b and x.winner <> 'tie',
        'you', case when x.i_am_a then x.score_a else x.score_b end,
        'them', case when x.i_am_a then x.score_b else x.score_a end,
        'opponent', jsonb_build_object('name', case when x.i_am_a then x.name_b else x.name_a end, 'country', e.name_default, 'iso', lower(e.iso_code)),
        'questions', (
          select jsonb_agg(jsonb_build_object(
            'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt, 'i18n', q.i18n, 'correct_idx', q.correct_idx,
            'options', (select jsonb_agg(jsonb_build_object('label', o -> 'label', 'iso', o -> 'iso') order by n) from jsonb_array_elements(q.options) with ordinality as oo(o, n)),
            'you', case when x.i_am_a then x.choices_a[u.n] else x.choices_b[u.n] end,
            'them', case when x.i_am_a then x.choices_b[u.n] else x.choices_a[u.n] end) order by u.n)
          from unnest(x.question_ids) with ordinality as u(id, n) join quiz_questions q on q.id = u.id)
      ) order by x.completed_at desc)
      from done x join entities e on e.id = case when x.i_am_a then x.nat_b else x.nat_a end
    ), '[]'::jsonb))
$$;

revoke execute on function public.quiz_start(text, text) from public, anon;
grant execute on function public.quiz_start(text, text) to authenticated, service_role;
revoke execute on function public.get_my_duels(int) from public, anon;
grant execute on function public.get_my_duels(int) to authenticated, service_role;
