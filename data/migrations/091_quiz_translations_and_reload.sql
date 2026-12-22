-- 091 : audit des traductions et rechargement des chiffres périmés (22 déc. 2026, demandes de Clem).
-- 1) Le nom chinois de douze plats contenait le pays (« nouilles vietnamiennes »), et celui de Cléopâtre la disait égyptienne : la réponse était dans la
--    question. Portugais : formes du Portugal remplacées par celles du Brésil. Turc : nom de la fédération australienne. Relançable.
with fix(prompt, lang, txt) as (values
  ('Paella is a national dish of which country?', 'zh', '海鲜饭（paella）是哪个国家的国菜？'),
  ('Pho noodle soup is a national dish of which country?', 'zh', '河粉汤（pho）是哪个国家的国菜？'),
  ('Bacalhau (salt cod) is a national dish of which country?', 'zh', '盐渍鳕鱼干（bacalhau）是哪个国家的国菜？'),
  ('Asado is a national dish of which country?', 'zh', '炭火烤肉（asado）是哪个国家的国菜？'),
  ('Nasi goreng is a national dish of which country?', 'zh', '甜酱油炒饭（nasi goreng）是哪个国家的国菜？'),
  ('Köttbullar meatballs are a national dish of which country?', 'zh', '奶油酱肉丸（köttbullar）是哪个国家的国菜？'),
  ('Pot-au-feu is a national dish of which country?', 'zh', '蔬菜炖牛肉（pot-au-feu）是哪个国家的国菜？'),
  ('Mole poblano is a national dish of which country?', 'zh', '巧克力辣酱（mole poblano）是哪个国家的国菜？'),
  ('Bulgogi is a national dish of which country?', 'zh', '酱腌烤牛肉（bulgogi）是哪个国家的国菜？'),
  ('Bigos is a national dish of which country?', 'zh', '酸菜炖肉（bigos）是哪个国家的国菜？'),
  ('Stamppot is a national dish of which country?', 'zh', '土豆泥拌菜（stamppot）是哪个国家的国菜？'),
  ('Bobotie is a national dish of which country?', 'zh', '咖喱肉饼（bobotie）是哪个国家的国菜？'),
  ('Cleopatra is a historical figure of which country?', 'zh', '克利奥帕特拉七世是哪个国家的历史人物？'),
  ('In which year did the Australian colonies unite to form the Commonwealth of Australia?', 'tr', 'Avustralya kolonileri hangi yıl birleşerek Avustralya Federasyonu’nu kurdu?'),
  ('In which year did the Indian Ocean earthquake and tsunami strike?', 'pt', 'Em que ano ocorreram o terremoto e o tsunami do Oceano Índico?'),
  ('In which year did the Tōhoku earthquake and tsunami cause the Fukushima nuclear disaster?', 'pt', 'Em que ano o terremoto e o tsunami de Tōhoku provocaram o acidente nuclear de Fukushima?'),
  ('In which year was the Roman emperor Romulus Augustulus deposed by Odoacer?', 'pt', 'Em que ano o imperador romano Rômulo Augústulo foi deposto por Odoacro?'),
  ('In which year was the Magna Carta sealed by King John of England?', 'pt', 'Em que ano a Magna Carta foi selada pelo rei João da Inglaterra?'),
  ('In which year was King Charles I of England executed?', 'pt', 'Em que ano foi executado o rei Carlos I da Inglaterra?'),
  ('In which year did James VI of Scotland also become King James I of England?', 'pt', 'Em que ano Jaime VI da Escócia se tornou também Jaime I da Inglaterra?')
), agg as (select prompt, jsonb_object_agg(lang, txt) as tr from fix group by prompt)
update public.quiz_questions x
set i18n = (select jsonb_object_agg(e.key, case when a.tr ? e.key then jsonb_set(e.value, '{prompt}', a.tr -> e.key) else e.value end) from jsonb_each(x.i18n) e)
from agg a where x.kind = 'text' and x.prompt = a.prompt and x.i18n is not null;

-- 2) Recharge chez la Banque mondiale les indicateurs que source_checks trouve différents ou incomplets. S'arrête au bout de p_seconds secondes ; à
--    relancer jusqu'à remaining = 0. Une réponse vide ou amputée est refusée (l'ancienne série reste). Les recettes fiscales ne sont pas rechargées :
--    la source publie 47 328 % pour la Somalie en 2022. Ensuite : refresh_statlas(), fabrique des questions, nouveau contrôle.
create or replace function public.statlas_reload_stale(p_seconds int default 40)
returns table (reloaded bigint, remaining bigint, failed text)
language plpgsql security definer set search_path = public, extensions as $$
declare t record; v_start timestamptz := clock_timestamp(); v_before int; v_after int; v_done bigint := 0;
begin
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '25000');
  for t in select k.slug, k.code, i.id from source_checks k join indicators i on i.slug = k.slug
    where k.provider = 'world-bank' and k.status = 'ok' and (k.different > 0 or k.missing > 0) and k.slug <> 'tax-revenue-gdp' order by k.different desc, k.slug
  loop
    exit when clock_timestamp() - v_start > make_interval(secs => p_seconds);
    begin
      v_before := (select count(*) from observations o where o.indicator_id = t.id);
      perform import_worldbank(t.code, t.slug, null, null, current_date);
      v_after := (select count(*) from observations o where o.indicator_id = t.id);
      if v_after < 0.95 * v_before then raise exception 'only % values, had %', v_after, v_before; end if;
      update source_checks set status = 'reloaded', tries = 0, checked_at = '2000-01-01' where slug = t.slug;
      v_done := v_done + 1;
    exception when others then
      update source_checks set status = left('reload failed: ' || sqlerrm, 200) where slug = t.slug;
    end;
  end loop;
  return query select v_done,
    (select count(*) from source_checks k where k.provider = 'world-bank' and k.status = 'ok' and (k.different > 0 or k.missing > 0) and k.slug <> 'tax-revenue-gdp'),
    (select string_agg(k.slug || ' ' || k.status, ', ') from source_checks k where k.status like 'reload failed%');
end $$;
revoke execute on function public.statlas_reload_stale(int) from public, anon, authenticated;
grant execute on function public.statlas_reload_stale(int) to service_role;
