-- Statlas Polls : tous les votes du lecteur connecté en un seul appel (page /polls).
create or replace function public.my_poll_votes()
returns table (poll_id uuid, option_id uuid, voted_at timestamptz, receipt_hash text)
language sql stable security definer set search_path = public as $$
  select poll_id, option_id, created_at, row_hash from poll_votes where voter_id = auth.uid()
$$;
revoke execute on function public.my_poll_votes() from public, anon, authenticated;
grant execute on function public.my_poll_votes() to authenticated;
