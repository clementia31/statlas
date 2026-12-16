-- Statlas Polls : la nationalité du lecteur devient obligatoire (décision de Clem, 16 déc. 2026, qualité des données).
-- Résidence et tranche d'âge restent facultatives. Le formulaire l'exige déjà ; la base le garantit.
alter table public.reader_profiles alter column nationality_id set not null;
