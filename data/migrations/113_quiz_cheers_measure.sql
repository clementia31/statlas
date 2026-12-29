-- 113 : mesure des fenêtres de félicitations (29 déc. 2026, validé par Clem). Mêmes totaux anonymes que les migrations 100 et 104 :
-- par jour, étape, provenance et pays ; rien par joueur. c_rank : fenêtre du classement montrée (n° 1, podium, Top, places gagnées) ;
-- c_mile : fenêtre d'un cap montrée (100e partie, 10e et 100e duel gagné) ; c_share : un bouton de partage touché dans l'une des deux.
-- Relançable.
alter table public.quiz_funnel_daily drop constraint if exists quiz_funnel_daily_step_check;
alter table public.quiz_funnel_daily add constraint quiz_funnel_daily_step_check
  check (step in ('view', 'tap', 'form', 'check', 'error', 'start', 'finish', 'again', 'f_shown', 'f_sent', 'f_open', 'f_join', 'c_rank', 'c_mile', 'c_share'));
do $do$
declare src text := pg_get_functiondef('public.quiz_step(text, text)'::regprocedure); a text := '''f_open'', ''f_join'')';
begin
  if position('c_rank' in src) = 0 then
    if position(a in src) = 0 then raise exception 'quiz_step: texte attendu introuvable'; end if;
    execute replace(src, a, '''f_open'', ''f_join'', ''c_rank'', ''c_mile'', ''c_share'')');
  end if;
  -- Ces étapes ne font pas partie du parcours des nouveaux visiteurs.
  src := pg_get_functiondef('public.studio_quiz_funnel(integer)'::regprocedure);
  if position('c\_%' in src) = 0 then
    if position('and d.step not like ''f\_%'')' in src) = 0 then raise exception 'studio_quiz_funnel: texte attendu introuvable'; end if;
    execute replace(src, 'and d.step not like ''f\_%'')', 'and d.step not like ''f\_%'' and d.step not like ''c\_%'')');
  end if;
end $do$;

create or replace function public.studio_quiz_cheers(p_days int default 30) returns jsonb
language sql stable security definer set search_path = public as $$
  with lim as (select case when p_days is null then '-infinity'::date else (now() at time zone 'Europe/Paris')::date - greatest(p_days, 1) + 1 end as since)
  select jsonb_build_object(
    'rank', coalesce(sum(n) filter (where step = 'c_rank'), 0), 'mile', coalesce(sum(n) filter (where step = 'c_mile'), 0),
    'share', coalesce(sum(n) filter (where step = 'c_share'), 0))
  from quiz_funnel_daily f, lim where f.day >= lim.since
$$;
revoke all on function public.studio_quiz_cheers(int) from public, anon, authenticated;
grant execute on function public.studio_quiz_cheers(int) to service_role;
