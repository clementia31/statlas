with a as (
  select g.player_id, g.id as partie, g.started_at, x.ok, x.ms, x.blur, x.lv
  from public.quiz_games g
  cross join lateral unnest(g.correct, g.answer_ms, g.blurs, g.levels) as x(ok, ms, blur, lv)
  where g.player_id is not null and not g.practice and g.finished_at is not null
    and g.started_at > now() - interval '14 days'
), h as (
  select player_id, max(n) as pic from (
    select player_id, count(*) over (partition by player_id order by started_at
      range between interval '1 hour' preceding and current row) as n
    from public.quiz_games where player_id is not null and started_at > now() - interval '14 days') t
  group by player_id
), s as (
  select player_id, count(distinct partie) as parties, count(*) as reponses,
    round(100.0 * count(*) filter (where ok) / count(*)) as bonnes_pct,
    count(*) filter (where lv = 3) as difficiles,
    round(100.0 * count(*) filter (where lv = 3 and ok) / nullif(count(*) filter (where lv = 3), 0)) as difficiles_pct,
    round((percentile_cont(0.5) within group (order by ms) filter (where ok and ms > 0) / 1000.0)::numeric, 1) as temps_median_s,
    round((stddev_samp(ms) filter (where ms > 0) / 1000.0)::numeric, 1) as ecart_s,
    round(100.0 * count(*) filter (where blur > 0) / count(*)) as ecran_quitte_pct,
    round(100.0 * count(*) filter (where blur > 0 and ok) / nullif(count(*) filter (where blur > 0), 0)) as bonnes_si_quitte_pct
  from a group by player_id having count(*) >= 30
), f as (
  select s.*, coalesce(h.pic, 0) as pic_par_heure, concat_ws(' + ',
    case when temps_median_s < 1.5 then 'répond trop vite' end,
    case when ecart_s < 0.4 then 'régulier comme une machine' end,
    case when ecran_quitte_pct >= 40 and bonnes_si_quitte_pct >= 85 then 'quitte l''écran et a juste' end,
    case when bonnes_pct >= 92 and reponses >= 50 then 'presque tout juste' end,
    case when difficiles >= 15 and difficiles_pct >= 85 then 'trop fort sur les difficiles' end,
    case when bonnes_pct < 20 then 'répond faux exprès' end,
    case when coalesce(h.pic, 0) >= 100 then 'cadence de robot' end) as signaux
  from s left join h using (player_id)
)
select p.username as pseudo, e.name_default as pays, coalesce(u.is_anonymous, false) as sans_email,
  f.parties, f.reponses, f.bonnes_pct, f.difficiles_pct, f.temps_median_s, f.ecart_s,
  f.ecran_quitte_pct, f.bonnes_si_quitte_pct, f.pic_par_heure, f.signaux
from f join public.reader_profiles p on p.id = f.player_id
left join public.entities e on e.id = p.nationality_id
left join auth.users u on u.id = f.player_id
where f.signaux <> '' and not coalesce(p.is_staff, false)
order by length(f.signaux) - length(replace(f.signaux, '+', '')) desc, f.reponses desc
limit 40;
