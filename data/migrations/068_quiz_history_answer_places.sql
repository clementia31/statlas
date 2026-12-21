-- 068 : place de la bonne réponse dans les questions d'histoire des lots 1 et 2 (21 déc. 2026).
-- Défaut : la bonne année n'était jamais la plus ancienne ni la plus récente des quatre. 24 questions reçoivent d'autres mauvaises années ;
-- ni la question ni la bonne réponse ne changent (vérifié ligne par ligne par la dernière condition). Fabriqué par un script à graine fixe.
with fix(prompt, opts, idx) as (values
  ('In which year was the United States Declaration of Independence adopted?', '["1776", "1786", "1796", "1806"]'::jsonb, 0),
  ('In which year did Haiti gain independence from France?', '["1804", "1824", "1844", "1864"]'::jsonb, 0),
  ('In which year did Brazil declare its independence from Portugal?', '["1822", "1842", "1889", "1909"]'::jsonb, 0),
  ('In which year did the Wright brothers make the first powered flight?', '["1903", "1913", "1923", "1933"]'::jsonb, 0),
  ('In which year did the Titanic sink?', '["1912", "1919", "1926", "1933"]'::jsonb, 0),
  ('In which year did the attack on Pearl Harbor take place?', '["1941", "1943", "1945", "1947"]'::jsonb, 0),
  ('In which year did Mexico’s war of independence end with independence from Spain?', '["1821", "1841", "1861", "1881"]'::jsonb, 0),
  ('In which year did Edward Jenner administer the first smallpox vaccination?', '["1796", "1846", "1896", "1946"]'::jsonb, 0),
  ('In which year did the Boston Tea Party take place?', '["1773", "1783", "1793", "1813"]'::jsonb, 0),
  ('In which year did the Cuban Revolution end with Fidel Castro taking power?', '["1959", "1965", "1969", "1979"]'::jsonb, 0),
  ('In which year was the first telephone call made?', '["1876", "1886", "1896", "1916"]'::jsonb, 0),
  ('In which year did the Second World War end?', '["1945", "1946", "1947", "1949"]'::jsonb, 0),
  ('In which year did Napoleon stage a coup and become First Consul of France?', '["1779", "1789", "1794", "1799"]'::jsonb, 3),
  ('In which year was George Washington elected the first President of the United States?', '["1766", "1776", "1783", "1789"]'::jsonb, 3),
  ('In which year did Napoleon crown himself Emperor of the French?', '["1784", "1794", "1799", "1804"]'::jsonb, 3),
  ('In which year was slavery officially abolished throughout the United States?', '["1835", "1845", "1855", "1865"]'::jsonb, 3),
  ('In which year was serfdom abolished in Russia?', '["1801", "1821", "1841", "1861"]'::jsonb, 3),
  ('In which year did the Golden Law abolish slavery in Brazil?', '["1828", "1848", "1868", "1888"]'::jsonb, 3),
  ('In which year did the Iranian Revolution take place?', '["1959", "1969", "1973", "1979"]'::jsonb, 3),
  ('In which year did James Cook claim the east coast of Australia for Britain?', '["1620", "1670", "1720", "1770"]'::jsonb, 3),
  ('In which year did humans first walk on the Moon?', '["1957", "1961", "1965", "1969"]'::jsonb, 3),
  ('In which year did the Berlin Conference on colonial borders in Africa open?', '["1854", "1864", "1874", "1884"]'::jsonb, 3),
  ('In which year was the Soviet Union dissolved?', '["1983", "1985", "1989", "1991"]'::jsonb, 3),
  ('In which year did India become independent?', '["1932", "1937", "1942", "1947"]'::jsonb, 3)
)
update public.quiz_questions q
set options = (select jsonb_agg(jsonb_build_object('label', o) order by n) from jsonb_array_elements_text(f.opts) with ordinality t(o, n)),
    correct_idx = f.idx,
    i18n = (select jsonb_object_agg(e.key, case when e.value ? 'options' then jsonb_set(e.value, '{options}', f.opts) else e.value end) from jsonb_each(q.i18n) e)
from fix f
where q.kind = 'text' and q.theme = 'history' and q.prompt = f.prompt
  and q.options -> q.correct_idx ->> 'label' = f.opts ->> f.idx;
