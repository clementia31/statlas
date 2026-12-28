-- 108 : validation en une fois des 197 questions des lots 18 à 22 (demande de Clem du 29 déc. 2026, à la place de la validation une par une du Studio).
-- Fait exactement ce que fait le bouton « Approve » : active = true, review = null, et seulement pour les questions encore « to_approve ».
-- Une question mise de côté (« Not yet ») ou supprimée dans le Studio n'est pas touchée. Les questions sont retrouvées par leur énoncé anglais,
-- lu dans les fichiers du dépôt à un envoi précis. Relançable : une seconde fois, tout passe dans « deja_en_jeu ».
with f as (
  select n as lot, jsonb_array_elements((select content from extensions.http_get(
    'https://raw.githubusercontent.com/clementia31/statlas/b7472cc91195e923c5e067fa539c634db8168a5c/data/seeds/quiz/lot-0' || n || '.json'))::jsonb) ->> 'question' as q
  from generate_series(18, 22) n
), k as (
  select lot, 'text|' || md5(lower(btrim(q))) as cle from f
), u as (
  update public.quiz_questions x set active = true, review = null
  from k where x.dedup_key = k.cle and x.review = 'to_approve'
  returning x.dedup_key
)
select k.lot, count(*) as dans_le_fichier, count(u.dedup_key) as validees,
  count(*) filter (where u.dedup_key is null and z.active) as deja_en_jeu,
  count(*) filter (where u.dedup_key is null and z.id is not null and not z.active) as laissees_de_cote,
  count(*) filter (where z.id is null) as absentes
from k left join u on u.dedup_key = k.cle left join public.quiz_questions z on z.dedup_key = k.cle
group by k.lot order by k.lot;
