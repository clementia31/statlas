-- 102 : monnaies (27 déc. 2026, demande de Clem). Aucune table créée.
-- 1) Monnaie d'avant l'euro sur les fiches pays : 21 pays. Source : Banque centrale européenne, « Fixed euro conversion rates » (www.ecb.europa.eu/euro/intro).
alter table public.country_facts
  add column if not exists former_currency_name text, add column if not exists former_currency_code text,
  add column if not exists euro_rate numeric, add column if not exists euro_since int, add column if not exists euro_cash_since int;
comment on column public.country_facts.euro_rate is 'Unités de l''ancienne monnaie pour 1 euro, taux fixe (Banque centrale européenne)';

update public.country_facts f
set former_currency_code = v.code, former_currency_name = v.nom, euro_rate = v.rate, euro_since = v.depuis, euro_cash_since = v.especes
from public.entities e, (values
  ('AT', 'ATS', 'Austrian schilling', 13.7603, 1999, 2002), ('BE', 'BEF', 'Belgian franc', 40.3399, 1999, 2002), ('BG', 'BGN', 'Bulgarian lev', 1.95583, 2026, 2026),
  ('HR', 'HRK', 'Croatian kuna', 7.53450, 2023, 2023), ('CY', 'CYP', 'Cypriot pound', 0.585274, 2008, 2008), ('EE', 'EEK', 'Estonian kroon', 15.6466, 2011, 2011),
  ('FI', 'FIM', 'Finnish markka', 5.94573, 1999, 2002), ('FR', 'FRF', 'French franc', 6.55957, 1999, 2002), ('DE', 'DEM', 'Deutsche Mark', 1.95583, 1999, 2002),
  ('GR', 'GRD', 'Greek drachma', 340.750, 2001, 2002), ('IE', 'IEP', 'Irish pound', 0.787564, 1999, 2002), ('IT', 'ITL', 'Italian lira', 1936.27, 1999, 2002),
  ('LV', 'LVL', 'Latvian lats', 0.702804, 2014, 2014), ('LT', 'LTL', 'Lithuanian litas', 3.45280, 2015, 2015), ('LU', 'LUF', 'Luxembourg franc', 40.3399, 1999, 2002),
  ('MT', 'MTL', 'Maltese lira', 0.429300, 2008, 2008), ('NL', 'NLG', 'Dutch guilder', 2.20371, 1999, 2002), ('PT', 'PTE', 'Portuguese escudo', 200.482, 1999, 2002),
  ('SK', 'SKK', 'Slovak koruna', 30.1260, 2009, 2009), ('SI', 'SIT', 'Slovenian tolar', 239.640, 2007, 2007), ('ES', 'ESP', 'Spanish peseta', 166.386, 1999, 2002)
) as v(iso, code, nom, rate, depuis, especes)
where e.id = f.entity_id and e.iso_code = v.iso and e.entity_type = 'country';

-- 2) La Bulgarie utilise l'euro depuis le 1er janvier 2026 ; le jeu de données d'origine dit encore « lev ».
insert into public.currencies (code, name) values ('EUR', 'Euro') on conflict (code) do nothing;
update public.country_facts f set currency_code = 'EUR'
from public.entities e where e.id = f.entity_id and e.iso_code = 'BG' and e.entity_type = 'country' and f.currency_code is distinct from 'EUR';

-- 3) Questions rédigées acceptées pour le thème « economy ».
do $do$
declare src text := pg_get_functiondef('public.quiz_add_proposals(jsonb)'::regprocedure); a text := '''food'', ''planet'', ''science'')'; b text := '''food'', ''planet'', ''science'', ''economy'')';
begin
  if position(b in src) = 0 then
    if position(a in src) = 0 then raise exception 'quiz_add_proposals: texte attendu introuvable'; end if;
    execute replace(src, a, b);
  end if;
end $do$;
