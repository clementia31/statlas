-- 078 : catégorie « Country shapes » (demande de Clem, 22 déc. 2026 : pays seulement) : reconnaître un pays à sa silhouette.
-- Les tracés viennent de Natural Earth (domaine public), préparés par scripts/quiz/shapes.py (data/seeds/quiz/shapes.json).
-- Le tracé voyage dans le champ « prompt » de la question : rien, ni un nom de fichier ni une adresse d'image, ne donne
-- la réponse au navigateur avant que le joueur ait répondu.
-- Ordre : ce fichier, puis select public.quiz_load_shapes(<contenu de shapes.json>); puis select public.quiz_generate_shapes();

alter table public.quiz_questions drop constraint if exists quiz_questions_kind_check;
alter table public.quiz_questions add constraint quiz_questions_kind_check check (kind in ('stat', 'flag', 'capital', 'capital_of', 'top', 'text', 'shape'));

create or replace function public.quiz_family(p_kind text, p_theme text)
returns text language sql immutable as $$
  select case when p_kind in ('capital', 'capital_of') then 'capital' when p_kind = 'flag' then 'flag' when p_kind = 'shape' then 'shape'
              when p_kind = 'text' then p_theme else 'stat:' || p_theme end
$$;

-- Clé d'une question : pour une silhouette, le pays (le tracé est trop long pour servir de clé).
create or replace function public.quiz_question_key() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.qkey := case
    when new.kind in ('capital', 'capital_of') and new.subject is not null then new.subject
    when new.kind = 'shape' then 'shape:' || coalesce(new.subject, md5(new.prompt))
    when new.kind = 'flag' then 'flag:' || new.prompt
    when new.kind in ('top', 'stat') then new.kind || ':' || new.prompt || ':' || coalesce(new.options -> new.correct_idx ->> 'iso', new.options -> new.correct_idx ->> 'label', new.correct_idx::text)
    else new.kind || ':' || new.prompt end;
  return new;
end $$;

create table if not exists public.quiz_shapes (
  iso text primary key,
  cont text not null,
  level smallint not null check (level between 1 and 3),
  d text not null
);
alter table public.quiz_shapes enable row level security;
revoke all on public.quiz_shapes from anon, authenticated;

create or replace function public.quiz_load_shapes(p jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  insert into quiz_shapes (iso, cont, level, d)
  select lower(x ->> 'iso'), x ->> 'cont', (x ->> 'level')::smallint, x ->> 'd'
  from jsonb_array_elements(p) x where length(x ->> 'd') > 20
  on conflict (iso) do update set cont = excluded.cont, level = excluded.level, d = excluded.d;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

-- Trois questions par pays (États membres de l'ONU ayant une silhouette) : quatre pays proposés, un seul bon.
-- Les mauvaises réponses sont d'abord des pays du même continent, sinon le continent suffirait à deviner.
create or replace function public.quiz_generate_shapes(p_variants int default 3)
returns bigint language plpgsql security definer set search_path = public set statement_timeout = '30s' as $$
declare i int;
begin
  -- Quelques passages de plus que de variantes : deux tirages identiques ne comptent qu'une fois.
  for i in 1..p_variants + 4 loop
    insert into quiz_questions (kind, theme, prompt, subject, options, correct_idx, dedup_key, base_difficulty, source, note)
    select 'shape', 'shapes', s.d, s.iso, x.opts, x.pos, 'shape|' || s.iso || '|' || x.key, s.level, 'Natural Earth', 'Country outline (migration 078)'
    from quiz_pool c join quiz_shapes s on s.iso = lower(c.iso)
    cross join lateral (
      with w as (
        select u.id, u.name, u.iso from quiz_pool u join quiz_shapes t on t.iso = lower(u.iso)
        where u.un_member and u.id <> c.id
        order by (t.cont <> s.cont), random() limit 3
      ), o as (
        select z.*, (row_number() over (order by random()) - 1)::int as pos
        from (select * from w union all select c.id, c.name, c.iso) z
      )
      select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.name, 'iso', o.iso) order by o.pos) as opts,
             max(o.pos) filter (where o.id = c.id) as pos, md5(string_agg(o.id::text, ',' order by o.id)) as key, count(*) as n
      from o
    ) x
    where c.un_member and x.n = 4
      and (select count(*) from quiz_questions q where q.kind = 'shape' and q.subject = s.iso) < p_variants  -- relançable sans grossir
    on conflict (dedup_key) do nothing;
  end loop;
  return (select count(*) from quiz_questions where kind = 'shape' and active);
end $$;

revoke all on function public.quiz_load_shapes(jsonb), public.quiz_generate_shapes(int) from public, anon, authenticated;
grant execute on function public.quiz_load_shapes(jsonb), public.quiz_generate_shapes(int) to service_role;
