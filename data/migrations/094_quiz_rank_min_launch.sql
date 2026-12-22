-- 094 — Quiz : pour le lancement, un pays entre au classement général dès 250 réponses (50 parties) au lieu de 1 000 (200 parties)
-- (validé par Clem le 22 déc. 2026 ; à remonter quand il y aura assez de joueurs). Les thèmes restent à 50 réponses.
create or replace function public.quiz_rank_min(p_theme text)
returns int language sql immutable set search_path = public as $$
  select case when coalesce(p_theme, 'all') = 'all' then 250 else 50 end
$$;
revoke all on function public.quiz_rank_min(text) from public, anon, authenticated;
grant execute on function public.quiz_rank_min(text) to service_role;
