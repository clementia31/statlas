-- Statlas Quiz : tirage sans redite (21 déc. 2026, demande de Clem).
-- quiz_start choisit d'abord des questions que le joueur n'a pas vues récemment, et varie les sujets dans une partie.
-- Seule la partie « tirage » change ; le reste de la fonction est identique à la migration 054. Les droits sont conservés.
create or replace function public.quiz_start(p_theme text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_nat uuid;
  v_ids bigint[];
  v_game uuid;
  g record;
  t record;
begin
  if v_uid is null then raise exception 'Sign in to play'; end if;
  select nationality_id into v_nat from reader_profiles where id = v_uid;
  if v_nat is null then raise exception 'Create your reader profile to play'; end if;
  if (select count(*) from quiz_games where player_id = v_uid and started_at > now() - interval '1 hour') >= 40 then
    raise exception 'That is a lot of games. Come back in a little while.';
  end if;

  for g in select * from quiz_games where player_id = v_uid and finished_at is null for update loop
    for t in
      select q.theme, count(*)::int as n from unnest(g.question_ids[g.step + 1:]) as r(id) join quiz_questions q on q.id = r.id group by q.theme
    loop
      perform quiz_count(g.nationality_id, t.theme, t.n, 0, 0);
    end loop;
    perform quiz_count(g.nationality_id, 'all', coalesce(array_length(g.question_ids, 1), 0) - g.step, 0, 1);
    update quiz_games set finished_at = now(), score = (select count(*) from unnest(g.correct) c where c) where id = g.id;
  end loop;

  -- Tirage sans redite : d'abord les questions que le joueur n'a pas vues dans ses 80 dernières parties,
  -- et jamais deux questions du même indicateur (ou du même drapeau) dans une partie tant que le thème le permet.
  with seen as (
    select distinct u.id
    from (select question_ids from quiz_games where player_id = v_uid order by started_at desc limit 80) past
    cross join lateral unnest(past.question_ids) as u(id)
  ), cand as (
    select q.id, coalesce(q.indicator_slug, q.kind || ':' || q.prompt) as grp, (s.id is not null) as was_seen, random() as r
    from quiz_questions q left join seen s on s.id = q.id
    where q.active and (p_theme is null or q.theme = p_theme)
  ), ranked as (
    select c.*, row_number() over (partition by c.grp order by c.was_seen, c.r) as k from cand c
  )
  select array_agg(x.id) into v_ids from (
    select id from ranked order by (k > 1), was_seen, r limit 5
  ) x;
  -- L'ordre des cinq questions est remélangé (sinon les questions jamais vues viendraient toujours en premier).
  select array_agg(m.id order by random()) into v_ids from unnest(v_ids) as m(id);
  if v_ids is null or array_length(v_ids, 1) < 5 then raise exception 'No questions are ready for this theme yet'; end if;

  insert into quiz_games (player_id, nationality_id, theme, question_ids)
  values (v_uid, v_nat, p_theme, v_ids) returning id into v_game;

  return jsonb_build_object(
    'game_id', v_game,
    'seconds', 15,
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'kind', q.kind, 'theme', q.theme, 'prompt', q.prompt,
        'options', (
          select jsonb_agg(case when q.kind = 'flag' then jsonb_build_object('iso', o -> 'iso')
                                else jsonb_build_object('label', o -> 'label', 'iso', o -> 'iso') end order by n)
          from jsonb_array_elements(q.options) with ordinality as e(o, n)
        )) order by r.n)
      from unnest(v_ids) with ordinality as r(id, n) join quiz_questions q on q.id = r.id
    )
  );
end $$;
