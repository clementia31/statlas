-- Statlas Polls : le Studio (clé de service) doit pouvoir exécuter les fonctions d'appui appelées par les verrous.
-- Sans ce droit, l'enregistrement des options d'une question échouait (« permission denied for function poll_is_locked ») :
-- ce projet n'accorde pas automatiquement les nouvelles fonctions à la clé de service. Constaté le 16 déc. 2026.
grant execute on function
  public.poll_is_locked(uuid),
  public.poll_closes_at(public.polls),
  public.poll_vote_hash(uuid, uuid, uuid, uuid, text, timestamptz, text),
  public.get_poll_counts(),
  public.get_poll_final_hash(uuid)
  to service_role;
