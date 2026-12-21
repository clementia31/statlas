-- 076 : catégorie « Maths » (idée de Clem, 21 déc. 2026, sur le modèle qu'il a montré : « (5 + 2) × 6 = ? », réponses 42, 54, 44, 52).
-- Calcul mental simple, petits nombres, une ou deux opérations. Rien à traduire (l'énoncé est le calcul) et rien à sourcer
-- (ce n'est pas une donnée). Questions de type « text », thème « math » : une famille de plus pour les parties mélangées.
-- Les mauvaises réponses sont proches de la bonne (± 1, ± 2, ± 10) et, quand il existe, on y met le résultat obtenu en
-- oubliant les parenthèses ou la priorité de la multiplication.
-- Fabrique : select * from quiz_generate_math();  (relançable : elle complète jusqu'à 200 questions par niveau, sans doublon)

create or replace function public.quiz_math_add(p_prompt text, p_ans int, p_level int, p_traps int[] default '{}')
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_wrong int[];
  v_opts int[];
  v_n int;
begin
  if p_ans is null or p_ans < 0 then return false; end if;
  -- Un piège au plus (erreur de priorité), seulement s'il reste proche de la bonne réponse (12 d'écart au plus, comme dans
  -- l'exemple de Clem : 42, 44, 52, 54), puis des valeurs voisines, sans doublon ni nombre négatif.
  select array_agg(x order by ord) into v_wrong from (
    select distinct on (x) x, ord from (
      select x, 0 + random() as ord from (select x from unnest(p_traps) as x where x is not null and x >= 1 and x <> p_ans and abs(x - p_ans) <= 12 order by random() limit 1) t
      union all
      select x, 1 + random() from unnest(array[p_ans + 1, p_ans - 1, p_ans + 2, p_ans - 2, p_ans + 10, p_ans - 10]) as x where x >= 1
    ) c where x <> p_ans order by x, ord
  ) d;
  if v_wrong is null or array_length(v_wrong, 1) < 3 then return false; end if;
  select array_agg(x order by random()) into v_opts from unnest(v_wrong[1:3] || p_ans) as x;
  insert into quiz_questions (kind, theme, prompt, options, correct_idx, dedup_key, base_difficulty, note)
  values ('text', 'math', p_prompt,
          (select jsonb_agg(jsonb_build_object('label', x::text) order by n) from unnest(v_opts) with ordinality as u(x, n)),
          array_position(v_opts, p_ans) - 1, 'math|' || p_prompt, p_level, 'Generated arithmetic (migration 076)')
  on conflict (dedup_key) do nothing;
  get diagnostics v_n = row_count;
  return v_n > 0;
end $$;

create or replace function public.quiz_generate_math(p_per_level int default 200)
returns table (level int, questions bigint) language plpgsql security definer set search_path = public as $$
declare
  r record;
  v_need int;
  v_lvl int;
begin
  create temp table if not exists quiz_math_c (lvl int, fam text, prompt text, ans int, traps int[]) on commit drop;
  truncate quiz_math_c;
  -- Facile : une opération, petits nombres.
  insert into quiz_math_c select 1, 'add', a || ' + ' || b || ' = ?', a + b, '{}'::int[] from generate_series(2, 30) a, generate_series(2, 9) b;
  insert into quiz_math_c select 1, 'sub', a || ' − ' || b || ' = ?', a - b, '{}'::int[] from generate_series(5, 30) a, generate_series(2, 9) b where a - b >= 1;
  insert into quiz_math_c select 1, 'mul', a || ' × ' || b || ' = ?', a * b, array[a * (b + 1), a * (b - 1)] from generate_series(2, 5) a, generate_series(3, 9) b;
  insert into quiz_math_c select 1, 'div', (a * b) || ' ÷ ' || b || ' = ?', a, '{}'::int[] from generate_series(2, 9) a, generate_series(2, 5) b;
  -- Moyenne : deux opérations avec de petits nombres, comme « (5 + 2) × 6 », et les tables de 6 à 9.
  insert into quiz_math_c select 2, 'paren', '(' || a || ' + ' || b || ') × ' || c || ' = ?', (a + b) * c, array[a + b * c, a * c + b]
    from generate_series(1, 9) a, generate_series(1, 9) b, generate_series(2, 9) c where a + b between 3 and 10;
  insert into quiz_math_c select 2, 'paren', '(' || a || ' − ' || b || ') × ' || c || ' = ?', (a - b) * c, array[a - b * c, a * c - b]
    from generate_series(4, 12) a, generate_series(1, 9) b, generate_series(2, 9) c where a - b between 2 and 9;
  insert into quiz_math_c select 2, 'mix', a || ' × ' || b || ' + ' || c || ' = ?', a * b + c, array[a * (b + c)]
    from generate_series(2, 9) a, generate_series(2, 9) b, generate_series(1, 9) c;
  insert into quiz_math_c select 2, 'mix', a || ' × ' || b || ' − ' || c || ' = ?', a * b - c, array[a * (b - c)]
    from generate_series(2, 9) a, generate_series(2, 9) b, generate_series(1, 9) c where a * b - c >= 1;
  insert into quiz_math_c select 2, 'mul', a || ' × ' || b || ' = ?', a * b, array[a * (b + 1), a * (b - 1)] from generate_series(6, 9) a, generate_series(3, 9) b;
  insert into quiz_math_c select 2, 'div', (a * b) || ' ÷ ' || b || ' = ?', a, '{}'::int[] from generate_series(3, 9) a, generate_series(6, 9) b;
  -- Difficile : les mêmes formes avec des nombres un peu plus grands, ou deux multiplications.
  insert into quiz_math_c select 3, 'paren', '(' || a || ' + ' || b || ') × ' || c || ' = ?', (a + b) * c, array[a + b * c, a * c + b]
    from generate_series(5, 12) a, generate_series(2, 9) b, generate_series(2, 6) c where a + b between 11 and 15;
  insert into quiz_math_c select 3, 'two', a || ' × ' || b || ' + ' || c || ' × ' || d || ' = ?', a * b + c * d, array[(a * b + c) * d]
    from generate_series(2, 9) a, generate_series(2, 9) b, generate_series(2, 9) c, generate_series(2, 9) d;
  insert into quiz_math_c select 3, 'two', a || ' × ' || b || ' − ' || c || ' × ' || d || ' = ?', a * b - c * d, array[(a * b - c) * d]
    from generate_series(4, 9) a, generate_series(4, 9) b, generate_series(2, 9) c, generate_series(2, 9) d where a * b - c * d >= 1;
  insert into quiz_math_c select 3, 'minus', n || ' − ' || a || ' × ' || b || ' = ?', n - a * b, array[(n - a) * b]
    from generate_series(50, 100, 10) n, generate_series(3, 9) a, generate_series(3, 9) b where n - a * b >= 1;
  insert into quiz_math_c select 3, 'pp', '(' || a || ' + ' || b || ') × (' || c || ' + ' || d || ') = ?', (a + b) * (c + d), array[a + b * c + d]
    from generate_series(1, 6) a, generate_series(1, 6) b, generate_series(1, 6) c, generate_series(1, 6) d where a + b between 3 and 9 and c + d between 3 and 9 and a <= b and c <= d;

  for v_lvl in 1..3 loop
    v_need := p_per_level - (select count(*) from quiz_questions q where q.theme = 'math' and q.active and q.base_difficulty = v_lvl);
    -- À parts égales entre les formes de calcul du niveau, tirées au hasard.
    for r in
      select c.prompt, c.ans, c.traps from (
        select c.*, row_number() over (partition by c.fam order by random()) as k from quiz_math_c c
        where c.lvl = v_lvl and not exists (select 1 from quiz_questions q where q.dedup_key = 'math|' || c.prompt)
      ) c order by c.k, random()
    loop
      exit when v_need <= 0;
      if quiz_math_add(r.prompt, r.ans, v_lvl, r.traps) then v_need := v_need - 1; end if;
    end loop;
  end loop;
  return query select q.base_difficulty::int, count(*) from quiz_questions q where q.theme = 'math' and q.active group by 1 order by 1;
end $$;

revoke all on function public.quiz_math_add(text, int, int, int[]), public.quiz_generate_math(int) from public, anon, authenticated;
grant execute on function public.quiz_math_add(text, int, int, int[]), public.quiz_generate_math(int) to service_role;
