-- 072 : faire tourner les phrases des questions de statistiques (21 déc. 2026, retour de Clem : « dans le sport j'ai l'impression que les réponses reviennent »).
-- Constat (comptage dans la base) : aucune réponse ne domine (47 réponses différentes pour 104 questions de sport), mais le sport n'a que 10 phrases,
-- les sciences 4, la planète 9 : la même phrase revenait souvent, avec d'autres pays. Désormais, parmi les questions jamais vues, le tirage prend
-- d'abord, à niveau égal, la phrase que le joueur n'a jamais eue, puis celle qu'il n'a pas eue depuis le plus longtemps (le dosage des niveaux passe avant). Le vrai remède reste d'ajouter des phrases.
-- quiz_start est longue : on y change six passages, et on s'arrête si l'un d'eux manque (rien n'est alors modifié).
do $patch$
declare
  src text := pg_get_functiondef('public.quiz_start(text, text)'::regprocedure);
begin
  if position('v_last' in src) > 0 then return; end if;
  if (length(src) - length(replace(src, $o1$  v_small constant int := 150;
$o1$, ''))) / length($o1$  v_small constant int := 150;
$o1$) <> 1 then raise exception 'quiz_start is not the expected version (part 1). Nothing was changed.'; end if;
  src := replace(src, $o1$  v_small constant int := 150;
$o1$, $n1$  v_small constant int := 150;
  v_last jsonb;
$n1$);
  if (length(src) - length(replace(src, $o2$  select coalesce(array_agg(q.id), '{}') into v_seen from quiz_questions q where q.qkey in (select s.qkey from quiz_questions s where s.id = any (v_seen));
$o2$, ''))) / length($o2$  select coalesce(array_agg(q.id), '{}') into v_seen from quiz_questions q where q.qkey in (select s.qkey from quiz_questions s where s.id = any (v_seen));
$o2$) <> 1 then raise exception 'quiz_start is not the expected version (part 2). Nothing was changed.'; end if;
  src := replace(src, $o2$  select coalesce(array_agg(q.id), '{}') into v_seen from quiz_questions q where q.qkey in (select s.qkey from quiz_questions s where s.id = any (v_seen));
$o2$, $n2$  select coalesce(array_agg(q.id), '{}') into v_seen from quiz_questions q where q.qkey in (select s.qkey from quiz_questions s where s.id = any (v_seen));
  -- Phrases de statistiques déjà posées à ce joueur, avec la date de la dernière fois : on repose d'abord celles qu'il n'a pas vues depuis le plus longtemps.
  select coalesce(jsonb_object_agg(z.prompt, z.t), '{}') into v_last from (
    select q.prompt, max(extract(epoch from g.started_at)) as t
    from (select question_ids, started_at from quiz_games where player_id = v_uid order by started_at desc limit 60) g
    cross join lateral unnest(g.question_ids) as u(id) join quiz_questions q on q.id = u.id
    where q.kind in ('stat', 'top') group by 1) z;
$n2$);
  if (length(src) - length(replace(src, $o3$          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, quiz_family(q.kind, q.theme) as fam
$o3$, ''))) / length($o3$          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, quiz_family(q.kind, q.theme) as fam
$o3$) <> 1 then raise exception 'quiz_start is not the expected version (part 3). Nothing was changed.'; end if;
  src := replace(src, $o3$          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, quiz_family(q.kind, q.theme) as fam
$o3$, $n3$          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, quiz_family(q.kind, q.theme) as fam, q.kind, q.prompt
$n3$);
  if (length(src) - length(replace(src, $o4$        order by c.was_seen, (c.lvl <> v_slot), (c.lvl < v_slot), random() limit 1;
$o4$, ''))) / length($o4$        order by c.was_seen, (c.lvl <> v_slot), (c.lvl < v_slot), random() limit 1;
$o4$) <> 1 then raise exception 'quiz_start is not the expected version (part 4). Nothing was changed.'; end if;
  src := replace(src, $o4$        order by c.was_seen, (c.lvl <> v_slot), (c.lvl < v_slot), random() limit 1;
$o4$, $n4$        order by c.was_seen, (c.lvl <> v_slot), (c.lvl < v_slot), case when c.kind in ('stat', 'top') then coalesce((v_last ->> c.prompt)::numeric, 0) else 0 end, random() limit 1;
$n4$);
  if (length(src) - length(replace(src, $o5$          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen,
                 (q.qkey in$o5$, ''))) / length($o5$          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen,
                 (q.qkey in$o5$) <> 1 then raise exception 'quiz_start is not the expected version (part 5). Nothing was changed.'; end if;
  src := replace(src, $o5$          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen,
                 (q.qkey in$o5$, $n5$          select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, q.kind, q.prompt,
                 (q.qkey in$n5$);
  if (length(src) - length(replace(src, $o6$        order by c.was_seen, c.same_grp, (c.lvl <> v_slot), (c.lvl < v_slot), random() limit 1;
$o6$, ''))) / length($o6$        order by c.was_seen, c.same_grp, (c.lvl <> v_slot), (c.lvl < v_slot), random() limit 1;
$o6$) <> 1 then raise exception 'quiz_start is not the expected version (part 6). Nothing was changed.'; end if;
  src := replace(src, $o6$        order by c.was_seen, c.same_grp, (c.lvl <> v_slot), (c.lvl < v_slot), random() limit 1;
$o6$, $n6$        order by c.was_seen, c.same_grp, (c.lvl <> v_slot), (c.lvl < v_slot), case when c.kind in ('stat', 'top') then coalesce((v_last ->> c.prompt)::numeric, 0) else 0 end, random() limit 1;
$n6$);
  execute src;
end $patch$;
