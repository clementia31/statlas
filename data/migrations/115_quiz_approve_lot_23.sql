-- 115 : validation en une fois des 584 questions du lot 23 (villes), demande de Clem du 31 déc. 2026.
-- Même effet que le bouton « Approve » : active = true, review = null, seulement pour les questions encore « to_approve ».
-- Une question mise de côté (« Not yet ») ou supprimée dans le Studio n'est pas touchée. Les questions sont retrouvées par leur
-- énoncé anglais et leur bonne réponse (plusieurs questions partagent la même phrase depuis la migration 114). Relançable.
with f as (
  select jsonb_array_elements((select content from extensions.http_get(
    'https://raw.githubusercontent.com/clementia31/statlas/3693daf1a50588319d39c0fd90da73f341a36e76/data/seeds/quiz/lot-023.json'))::jsonb) as it
), k as (
  select btrim(it ->> 'question') as q, it -> 'options' ->> (it ->> 'answer')::int as a, it ->> 'note' as modele from f
), u as (
  update public.quiz_questions x set active = true, review = null
  from k where x.kind = 'text' and x.prompt = k.q and x.options -> x.correct_idx ->> 'label' = k.a and x.review = 'to_approve'
  returning x.id
)
select k.modele, count(*) as dans_le_fichier, count(u.id) as validees,
  count(*) filter (where u.id is null and z.active) as deja_en_jeu,
  count(*) filter (where u.id is null and z.id is not null and not z.active) as laissees_de_cote,
  count(*) filter (where z.id is null) as absentes
from k
left join public.quiz_questions z on z.kind = 'text' and z.prompt = k.q and z.options -> z.correct_idx ->> 'label' = k.a
left join u on u.id = z.id
group by k.modele order by k.modele;
