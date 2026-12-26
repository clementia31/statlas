-- 099 — Cinq premières parties très faciles (demande de Clem, 26 déc. 2026 : « afin de ne pas écœurer les joueurs au début »),
-- puis le dosage actuel (3 faciles et 2 moyennes jusqu'à la 100e partie).
-- « Très facile » est plus strict que le niveau 1 : pas de date à retrouver ni d'année de cérémonie, et seulement des pays très connus
-- pour les drapeaux, les capitales et les silhouettes. Si une famille n'a plus de question très facile, une autre famille prend sa place.
create or replace function public.quiz_is_starter(p_kind text, p_theme text, p_prompt text, p_difficulty smallint, p_iso text) returns boolean
language sql immutable set search_path = public as $$
  select p_difficulty = 1 and case
    when p_kind in ('flag', 'shape', 'capital', 'capital_of') then
      p_iso = any (case when p_kind = 'flag' then '{us,gb,fr,de,es,it,pt,ie,ch,se,no,dk,fi,gr,tr,ru,cn,jp,kr,in,ca,mx,br,ar,au,nz,za,eg}'::text[]
                        when p_kind = 'shape' then '{us,gb,fr,es,it,pt,gr,jp,ca,mx,br,ar,cl,au,nz,no,tr,eg}'::text[]
                        else '{us,gb,fr,de,es,it,pt,ie,se,no,dk,fi,gr,at,pl,hu,ru,cn,jp,kr,th,in,ar,cu,eg,be,nl}'::text[] end)
    when p_kind = 'text' then p_prompt not like 'In which year%' and p_prompt not like '%ceremony%' and p_prompt not like '%official language%' and p_prompt not like 'Counting from the Sun%'
    else true end
$$;
revoke all on function public.quiz_is_starter(text, text, text, smallint, text) from public, anon, authenticated;
grant execute on function public.quiz_is_starter(text, text, text, smallint, text) to service_role;

do $do$
declare r record; src text;
begin
  for r in select * from (values
    (E'  v_int quiz_rematch_intents;\nbegin\n', E'  v_int quiz_rematch_intents;\n  v_easy boolean := false;\nbegin\n'),
    (E'    v_slots := array[1, 1, 1, 2, 2];\n  end if;\n',
     E'    v_slots := array[1, 1, 1, 2, 2];\n  end if;\n  -- Les cinq premières parties : cinq questions très faciles (Clem, 26 déc. 2026).\n  v_easy := v_n - quiz_practice_credit(v_uid) < 5;\n  if v_easy then v_slots := array[1, 1, 1, 1, 1]; end if;\n'),
    -- Duel d'un inconnu ou rediffusion : pour un débutant, seulement si les cinq questions sont faciles.
    (E'    and not (d.question_ids && v_seen)\n    and not exists',
     E'    and not (d.question_ids && v_seen)\n    and (not v_easy or not exists (select 1 from quiz_questions q where q.id = any (d.question_ids) and q.difficulty > 1))\n    and not exists'),
    (E'      and not (d.question_ids && v_seen)\n      and not exists',
     E'      and not (d.question_ids && v_seen)\n      and (not v_easy or not exists (select 1 from quiz_questions q where q.id = any (d.question_ids) and q.difficulty > 1))\n      and not exists'),
    ('select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, quiz_family(q.kind, q.theme) as fam',
     'select q.id, case when not v_easy then q.difficulty::int when quiz_is_starter(q.kind, q.theme, q.prompt, q.difficulty, coalesce(q.options -> q.correct_idx::int ->> ''iso'', substr(q.subject, 5))) then 1 else q.difficulty + 1 end as lvl, (q.id = any (v_seen)) as was_seen, quiz_family(q.kind, q.theme) as fam'),
    ('order by (c.fam = any (v_prev)), (not bool_or',
     'order by (v_easy and not bool_or(c.lvl = 1 and not c.was_seen)), (c.fam = any (v_prev)), (not bool_or'),
    ('order by c.was_seen, (c.lvl <> v_slot), (c.lvl < v_slot), coalesce((v_last ->> quiz_topic(c.kind, c.theme, c.indicator_slug, c.prompt))::numeric, 0), random() limit 1;
        if v_pick',
     'order by c.was_seen, (c.lvl <> v_slot), (c.lvl < v_slot), (case when v_easy then c.lvl else 0 end), coalesce((v_last ->> quiz_topic(c.kind, c.theme, c.indicator_slug, c.prompt))::numeric, 0), random() limit 1;
        if v_pick'),
    ('select q.id, q.difficulty as lvl, (q.id = any (v_seen)) as was_seen, q.kind',
     'select q.id, case when not v_easy then q.difficulty::int when quiz_is_starter(q.kind, q.theme, q.prompt, q.difficulty, coalesce(q.options -> q.correct_idx::int ->> ''iso'', substr(q.subject, 5))) then 1 else q.difficulty + 1 end as lvl, (q.id = any (v_seen)) as was_seen, q.kind'),
    ('order by c.was_seen, c.same_grp, (c.lvl <> v_slot), (c.lvl < v_slot), coalesce',
     'order by c.was_seen, c.same_grp, (c.lvl <> v_slot), (c.lvl < v_slot), (case when v_easy then c.lvl else 0 end), coalesce')
  ) as t(old, new) loop
    src := pg_get_functiondef('public.quiz_start(text,text)'::regprocedure);
    if position(r.new in src) > 0 then continue; end if;
    if (length(src) - length(replace(src, r.old, ''))) <> length(r.old) then raise exception 'Unexpected text in quiz_start: %. Nothing was changed.', left(r.old, 60); end if;
    execute replace(src, r.old, r.new);
  end loop;
end $do$;
