-- 107 : limites de jeu (décisions de Clem du 29 déc. 2026, d'après les chiffres des sept derniers jours).
-- 1) Sans e-mail : 60 parties comptées par 24 heures au lieu de 20 (une partie sur cinq ne comptait plus pour le pays du joueur).
-- 2) La limite de 40 parties par heure bloquait de vrais joueurs : elle est retirée pour eux. Il reste un filet à 200 départs par heure,
--    qu'un joueur ne peut pas atteindre à la main (une partie dure au moins vingt secondes) et qui arrête un script.
-- Relançable. quiz_start est corrigée sur place (son texte actuel est relu dans la base), tout ou rien.
create or replace function public.quiz_guest_over(p_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select quiz_is_guest(p_uid) and (select count(*) from quiz_games g
    where g.player_id = p_uid and not g.practice and not g.uncounted and g.started_at > now() - interval '24 hours') >= 60
$$;
revoke all on function public.quiz_guest_over(uuid) from public, anon, authenticated;
grant execute on function public.quiz_guest_over(uuid) to service_role;

do $do$
declare
  src text;
  a constant text := $t$interval '1 hour') >= 40 then$t$;
  b constant text := $t$interval '1 hour') >= 200 then$t$;
begin
  src := pg_get_functiondef('public.quiz_start(text,text)'::regprocedure);
  if position(b in src) = 0 then
    if (length(src) - length(replace(src, a, ''))) <> length(a) then
      raise exception 'quiz_start: texte attendu introuvable, rien n''a été changé';
    end if;
    execute replace(src, a, b);
  end if;
end $do$;

select (pg_get_functiondef('public.quiz_guest_over(uuid)'::regprocedure) like '%>= 60%') as plafond_60,
       (pg_get_functiondef('public.quiz_start(text,text)'::regprocedure) like '%>= 200 then%') as limite_horaire_200;
