-- 116 : validation en une fois des 84 questions du lot 24 (traditions UNESCO, films lauréats), demande de Clem du 1er janv. 2027.
-- Même effet que le bouton « Approve » : active = true, review = null, seulement pour les questions encore « to_approve ».
-- Une question mise de côté (« Not yet ») ou supprimée dans le Studio n'est pas touchée. Questions retrouvées par leur énoncé
-- anglais et leur bonne réponse. Relançable.
with f as (
  select jsonb_array_elements((select content from extensions.http_get(
    'https://raw.githubusercontent.com/clementia31/statlas/89ea9b23c35d6973d21bb8e5619128ee4d2937c2/data/seeds/quiz/lot-024.json'))::jsonb) as it
), k as (
  select btrim(it ->> 'question') as q, it -> 'options' ->> (it ->> 'answer')::int as a, it ->> 'theme' as theme from f
), u as (
  update public.quiz_questions x set active = true, review = null
  from k where x.kind = 'text' and x.prompt = k.q and x.options -> x.correct_idx ->> 'label' = k.a and x.review = 'to_approve'
  returning x.id
)
select k.theme, count(*) as dans_le_fichier, count(u.id) as validees,
  count(*) filter (where u.id is null and z.active) as deja_en_jeu,
  count(*) filter (where u.id is null and z.id is not null and not z.active) as laissees_de_cote,
  count(*) filter (where z.id is null) as absentes
from k
left join public.quiz_questions z on z.kind = 'text' and z.prompt = k.q and z.options -> z.correct_idx ->> 'label' = k.a
left join u on u.id = z.id
group by k.theme order by k.theme;
