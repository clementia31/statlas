-- 070 : plus de questions répétées, et « PIB nominal » dit en toutes lettres (21 déc. 2026, retours de Clem après ses parties).
-- 1) Répétitions. Une même question existait en plusieurs variantes : même énoncé, même bonne réponse, autres mauvais choix
--    (trois par drapeau, six par capitale, plusieurs par « numéro 1 mondial » et par statistique). Le tirage ne regardait que le numéro
--    de la question, donc il pouvait reposer la même sous une autre forme. Chaque question reçoit une clé (`qkey`) : énoncé + bonne réponse ;
--    une question dont la clé a déjà été vue par le joueur compte comme vue. Les parties à thème suivent désormais la même règle que
--    les parties mélangées : jamais une question déjà vue tant qu'il en reste dans le thème.
-- 2) Économie : les trois questions sur « la plus grande économie » lisent le PIB nominal ; l'énoncé le dit (en parité de pouvoir d'achat,
--    le classement n'est pas le même).

alter table public.quiz_questions add column if not exists qkey text;

create or replace function public.quiz_question_key()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.qkey := case
    when new.kind in ('capital', 'capital_of') and new.subject is not null then new.subject
    when new.kind = 'flag' then 'flag:' || new.prompt
    when new.kind = 'top' then 'top:' || new.prompt
    when new.kind = 'stat' then 'stat:' || new.prompt || ':' || coalesce(new.options -> new.correct_idx ->> 'iso', new.options -> new.correct_idx ->> 'label', new.correct_idx::text)
    else new.kind || ':' || new.prompt end;
  return new;
end $$;
drop trigger if exists quiz_question_key on public.quiz_questions;
create trigger quiz_question_key before insert or update of kind, prompt, subject, options, correct_idx on public.quiz_questions
  for each row execute function public.quiz_question_key();

update public.quiz_questions set prompt = 'Which country has the largest economy in the world, by nominal GDP?' where prompt = 'Which country has the largest economy in the world?';
update public.quiz_questions set prompt = 'Which country has the second largest economy in the world, by nominal GDP?' where prompt = 'Which country has the second largest economy in the world?';
update public.quiz_questions set prompt = 'Which country has the largest economy, by nominal GDP?' where prompt = 'Which country has the largest economy?';
update public.quiz_tops set prompt_1 = 'Which country has the largest economy in the world, by nominal GDP?' where prompt_1 = 'Which country has the largest economy in the world?';
update public.quiz_tops set prompt_2 = 'Which country has the second largest economy in the world, by nominal GDP?' where prompt_2 = 'Which country has the second largest economy in the world?';
update public.quiz_indicators set prompt_highest = 'Which country has the largest economy, by nominal GDP?' where prompt_highest = 'Which country has the largest economy?';

-- Clé de toutes les questions (y compris celles que les lignes ci-dessus viennent de renommer).
update public.quiz_questions set kind = kind where qkey is null or qkey is distinct from case
    when kind in ('capital', 'capital_of') and subject is not null then subject
    when kind = 'flag' then 'flag:' || prompt
    when kind = 'top' then 'top:' || prompt
    when kind = 'stat' then 'stat:' || prompt || ':' || coalesce(options -> correct_idx ->> 'iso', options -> correct_idx ->> 'label', correct_idx::text)
    else kind || ':' || prompt end;
create index if not exists quiz_questions_qkey on public.quiz_questions (qkey);

-- quiz_start est longue : on y change seulement deux passages, et on s'arrête si elle n'est pas la version attendue (rien n'est alors modifié).
do $patch$
declare
  src text := pg_get_functiondef('public.quiz_start(text, text)'::regprocedure);
  a constant text := $old$  from (select question_ids from quiz_games where player_id = v_uid order by started_at desc limit 400) past
  cross join lateral unnest(past.question_ids) as u(id);
$old$;
  a2 constant text := $new$  from (select question_ids from quiz_games where player_id = v_uid order by started_at desc limit 400) past
  cross join lateral unnest(past.question_ids) as u(id);
  -- Une même question existe en plusieurs variantes (même réponse, autres mauvais choix) : toutes comptent comme déjà vues.
  select coalesce(array_agg(q.id), '{}') into v_seen from quiz_questions q where q.qkey in (select s.qkey from quiz_questions s where s.id = any (v_seen));
$new$;
  b constant text := $old$      -- Dosage : 2 faciles, 2 moyennes, 1 difficile, de la plus simple à la plus dure ; on complète avec ce qui reste si un niveau manque.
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
$old$;
  b2 constant text := $new$      -- Partie à thème : même règle que les parties mélangées (Clem, 21 déc. 2026). On ne repose jamais une question déjà vue tant qu'il en reste
      -- dans le thème, quitte à prendre un autre niveau ; dosage 2 faciles, 2 moyennes, 1 difficile quand c'est possible.
      v_ids := '{}';
      foreach v_slot in array array[1, 1, 2, 2, 3] loop
        select c.id into v_pick from (
          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen,
                 (q.qkey in (select p.qkey from quiz_questions p where p.id = any (v_ids))
                  or coalesce(q.indicator_slug, q.subject, q.kind || ':' || q.prompt) in (select coalesce(p.indicator_slug, p.subject, p.kind || ':' || p.prompt) from quiz_questions p where p.id = any (v_ids))) as same_grp
          from quiz_questions q where q.active and q.theme = p_theme and q.id <> all (v_ids)
        ) c
        order by c.was_seen, c.same_grp, (c.lvl <> v_slot), (c.lvl < v_slot), random() limit 1;
        exit when not found;
        v_ids := v_ids || v_pick;
      end loop;
      select array_agg(q.id order by q.difficulty, random()) into v_ids from quiz_questions q where q.id = any (v_ids);
$new$;
begin
  if position('q.qkey' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, a, ''))) / length(a) <> 1 or (length(src) - length(replace(src, b, ''))) / length(b) <> 1 then
    raise exception 'quiz_start is not the expected version. Nothing was changed.';
  end if;
  execute replace(replace(src, a, a2), b, b2);
end $patch$;

revoke execute on function public.quiz_question_key() from public, anon, authenticated;
grant execute on function public.quiz_question_key() to service_role;
