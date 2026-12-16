-- Statlas Polls : questions proposées par Claude, à valider dans Studio › Polls (« To approve »).
-- Une proposition est un brouillon (jamais publique) marqué proposed_by ; reviewed_at se remplit quand Clem a tranché.
-- La note interne ne doit jamais être lisible du public : la lecture publique de polls passe à une liste de colonnes.
alter table public.polls
  add column if not exists proposed_by text check (proposed_by in ('claude')),
  add column if not exists proposal_note text check (length(proposal_note) <= 600),
  add column if not exists reviewed_at timestamptz;

revoke select on public.polls from anon, authenticated;
grant select (id, slug, poll_type, question, indicator_id, data_year, article_id, opens_at, closes_at, closed_early_at, is_published, in_banner, created_at)
  on public.polls to anon, authenticated;

-- Propositions refusées à l'entrée (donnée manquante, format) : affichées dans le Studio pour que rien ne disparaisse en silence.
create table if not exists public.poll_proposal_rejections (
  id bigint generated always as identity primary key,
  question text not null,
  reason text not null,
  created_at timestamptz not null default now(),
  dismissed_at timestamptz
);
alter table public.poll_proposal_rejections enable row level security;
revoke all on public.poll_proposal_rejections from anon, authenticated;
grant all on public.poll_proposal_rejections to service_role;
