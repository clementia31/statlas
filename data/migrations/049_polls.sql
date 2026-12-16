-- Statlas Polls (16 déc. 2026) : comptes lecteurs, questions, votes horodatés et chaînés (audit), sécurité.
-- Déjà exécutée par Clem le 16 déc. 2026 (4 blocs). Votes : jamais modifiés ni supprimés ; verify_poll_chains() détecte toute retouche.

-- STATLAS POLLS · BLOCK 1/4 · Tables

create table public.reader_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[A-Za-z0-9_.-]{3,30}$'),
  nationality_id uuid references public.entities(id),
  residence_id uuid references public.entities(id),
  age_band text check (age_band in ('under_25','25_34','35_44','45_54','55_64','65_plus')),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.polls (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  poll_type text not null check (poll_type in ('guess','debate')),
  question text not null check (length(question) between 5 and 300),
  indicator_id uuid references public.indicators(id),
  data_year int,
  article_id uuid references public.articles(id),
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  closed_early_at timestamptz,
  is_published boolean not null default false,
  in_banner boolean not null default false,
  created_at timestamptz not null default now(),
  check (closes_at > opens_at)
);

create table public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  label text not null check (length(label) between 1 and 120),
  entity_id uuid references public.entities(id),
  position int not null default 0,
  is_correct boolean not null default false
);
create index on public.poll_options(poll_id);

create table public.poll_votes (
  seq bigint generated always as identity primary key,
  poll_id uuid not null references public.polls(id),
  option_id uuid not null references public.poll_options(id),
  voter_id uuid references auth.users(id) on delete set null,
  nationality_id uuid,
  residence_id uuid,
  age_band text,
  created_at timestamptz not null default now(),
  prev_hash text not null,
  row_hash text not null unique
);
create unique index poll_votes_one_per_voter on public.poll_votes(poll_id, voter_id);
create index on public.poll_votes(poll_id, seq);
create index on public.poll_votes(voter_id, created_at);

create table public.poll_events (
  id bigint generated always as identity primary key,
  poll_id uuid not null,
  event_type text not null,
  details jsonb,
  at timestamptz not null default now()
);

-- STATLAS POLLS · BLOCK 2/4 · Locks and audit protection

create or replace function public.poll_is_locked(p_poll_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_published and opens_at <= now() from polls where id = p_poll_id), false)
$$;

create or replace function public.polls_guard_update() returns trigger
language plpgsql set search_path = public as $$
begin
  if old.is_published and old.opens_at <= now() then
    if (new.slug, new.poll_type, new.question, new.indicator_id, new.data_year, new.article_id,
        new.opens_at, new.closes_at, new.is_published, new.created_at)
       is distinct from
       (old.slug, old.poll_type, old.question, old.indicator_id, old.data_year, old.article_id,
        old.opens_at, old.closes_at, old.is_published, old.created_at) then
      raise exception 'Poll % is open or closed: question, options and dates are locked', old.slug;
    end if;
    if new.closed_early_at is distinct from old.closed_early_at then
      if old.closed_early_at is not null or now() >= old.closes_at then
        raise exception 'Poll % is already closed', old.slug;
      end if;
      new.closed_early_at := now();
    end if;
  end if;
  return new;
end $$;
create trigger polls_guard_update before update on public.polls
  for each row execute function public.polls_guard_update();

create or replace function public.polls_guard_delete() returns trigger
language plpgsql set search_path = public as $$
begin
  if (old.is_published and old.opens_at <= now())
     or exists (select 1 from poll_votes where poll_id = old.id) then
    raise exception 'Poll % has opened and can never be deleted', old.slug;
  end if;
  return old;
end $$;
create trigger polls_guard_delete before delete on public.polls
  for each row execute function public.polls_guard_delete();

create or replace function public.poll_options_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if poll_is_locked(coalesce(new.poll_id, old.poll_id))
     or (tg_op = 'UPDATE' and poll_is_locked(old.poll_id)) then
    raise exception 'Options are locked once a poll opens';
  end if;
  return coalesce(new, old);
end $$;
create trigger poll_options_guard before insert or update or delete on public.poll_options
  for each row execute function public.poll_options_guard();

-- Votes: never edited, never deleted. Only exception: voter_id set to null when an account is deleted.
create or replace function public.poll_votes_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if new.voter_id is null
       and (new.seq, new.poll_id, new.option_id, new.nationality_id, new.residence_id, new.age_band,
            new.created_at, new.prev_hash, new.row_hash)
           is not distinct from
           (old.seq, old.poll_id, old.option_id, old.nationality_id, old.residence_id, old.age_band,
            old.created_at, old.prev_hash, old.row_hash) then
      return new;
    end if;
    raise exception 'Votes cannot be edited';
  end if;
  raise exception 'Votes cannot be deleted';
end $$;
create trigger poll_votes_guard before update or delete on public.poll_votes
  for each row execute function public.poll_votes_guard();

create or replace function public.block_truncate() returns trigger
language plpgsql as $$ begin raise exception 'Table % is append-only', tg_table_name; end $$;
create trigger poll_votes_no_truncate before truncate on public.poll_votes
  for each statement execute function public.block_truncate();

-- Admin log: append-only
create or replace function public.poll_events_guard() returns trigger
language plpgsql as $$ begin raise exception 'Poll history cannot be changed'; end $$;
create trigger poll_events_guard before update or delete on public.poll_events
  for each row execute function public.poll_events_guard();
create trigger poll_events_no_truncate before truncate on public.poll_events
  for each statement execute function public.block_truncate();

create or replace function public.polls_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into poll_events(poll_id, event_type, details) values (new.id, 'created', to_jsonb(new));
  elsif new.closed_early_at is not null and old.closed_early_at is null then
    insert into poll_events(poll_id, event_type, details) values (new.id, 'closed_early', jsonb_build_object('at', new.closed_early_at));
  elsif to_jsonb(new) - 'in_banner' is distinct from to_jsonb(old) - 'in_banner' then
    insert into poll_events(poll_id, event_type, details) values (new.id, 'edited', jsonb_build_object('before', to_jsonb(old), 'after', to_jsonb(new)));
  end if;
  return new;
end $$;
create trigger polls_log after insert or update on public.polls
  for each row execute function public.polls_log();

-- STATLAS POLLS · BLOCK 3/4 · Voting, results and audit functions

create or replace function public.poll_vote_hash(
  p_poll_id uuid, p_option_id uuid, p_nat uuid, p_res uuid, p_age text, p_ts timestamptz, p_prev text
) returns text language sql immutable as $$
  select encode(sha256(convert_to(concat_ws('|',
    p_poll_id::text, p_option_id::text, coalesce(p_nat::text, ''), coalesce(p_res::text, ''),
    coalesce(p_age, ''), to_char(p_ts at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'), p_prev
  ), 'UTF8')), 'hex')
$$;

create or replace function public.poll_closes_at(p public.polls) returns timestamptz
language sql immutable as $$ select least(p.closes_at, coalesce(p.closed_early_at, p.closes_at)) $$;

-- Cast a vote. Returns a receipt the reader can keep.
create or replace function public.cast_vote(p_poll_id uuid, p_option_id uuid)
returns table (vote_seq bigint, voted_at timestamptz, receipt_hash text)
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_poll polls;
  v_prof reader_profiles;
  v_prev text;
  v_ts timestamptz := now();
  v_hash text;
  v_seq bigint;
begin
  if v_uid is null then raise exception 'Sign in to vote'; end if;
  if not exists (select 1 from auth.users where id = v_uid and email_confirmed_at is not null) then
    raise exception 'Confirm your email to vote';
  end if;
  select * into v_prof from reader_profiles where id = v_uid;
  if not found then raise exception 'Create your reader profile to vote'; end if;

  select * into v_poll from polls where id = p_poll_id and is_published for update;
  if not found then raise exception 'Poll not found'; end if;
  if v_ts < v_poll.opens_at then raise exception 'This poll is not open yet'; end if;
  if v_ts >= poll_closes_at(v_poll) then raise exception 'This poll is closed'; end if;
  if not exists (select 1 from poll_options where id = p_option_id and poll_id = p_poll_id) then
    raise exception 'Unknown option';
  end if;
  if exists (select 1 from poll_votes where poll_id = p_poll_id and voter_id = v_uid) then
    raise exception 'You already voted on this poll';
  end if;
  if (select count(*) from poll_votes where voter_id = v_uid and created_at > v_ts - interval '1 hour') >= 60 then
    raise exception 'Too many votes in a short time. Try again later.';
  end if;

  select row_hash into v_prev from poll_votes where poll_id = p_poll_id order by seq desc limit 1;
  v_prev := coalesce(v_prev, 'GENESIS:' || p_poll_id::text);
  v_hash := poll_vote_hash(p_poll_id, p_option_id, v_prof.nationality_id, v_prof.residence_id, v_prof.age_band, v_ts, v_prev);

  insert into poll_votes (poll_id, option_id, voter_id, nationality_id, residence_id, age_band, created_at, prev_hash, row_hash)
  values (p_poll_id, p_option_id, v_uid, v_prof.nationality_id, v_prof.residence_id, v_prof.age_band, v_ts, v_prev, v_hash)
  returning seq into v_seq;

  return query select v_seq, v_ts, v_hash;
end $$;

-- Public: vote totals per published poll (for the banner and the polls page)
create or replace function public.get_poll_counts()
returns table (poll_id uuid, votes bigint)
language sql stable security definer set search_path = public as $$
  select p.id, count(v.seq) from polls p left join poll_votes v on v.poll_id = p.id
  where p.is_published group by p.id
$$;

-- Signed-in readers who voted (or any signed-in reader once the poll is closed)
create or replace function public.can_see_results(p_poll_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (
    select 1 from polls p where p.id = p_poll_id and p.is_published
      and (now() >= poll_closes_at(p)
           or exists (select 1 from poll_votes v where v.poll_id = p.id and v.voter_id = auth.uid())))
$$;

create or replace function public.get_poll_results(p_poll_id uuid)
returns table (option_id uuid, label text, entity_id uuid, "position" int, votes bigint, pct numeric, is_correct boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not can_see_results(p_poll_id) then raise exception 'Sign in and vote to see the results'; end if;
  return query
    select o.id, o.label, o.entity_id, o.position, count(v.seq),
           round(100.0 * count(v.seq) / nullif(sum(count(v.seq)) over (), 0), 1),
           o.is_correct
    from poll_options o left join poll_votes v on v.option_id = o.id
    where o.poll_id = p_poll_id
    group by o.id order by o.position;
end $$;

-- Results by nationality or residence, only for groups of 50 voters or more
create or replace function public.get_poll_breakdown(p_poll_id uuid, p_dimension text default 'nationality')
returns table (country_id uuid, country text, group_votes bigint, option_id uuid, votes bigint, pct numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not can_see_results(p_poll_id) then raise exception 'Sign in and vote to see the results'; end if;
  if p_dimension not in ('nationality', 'residence') then raise exception 'Unknown breakdown'; end if;
  return query
    with v as (
      select case when p_dimension = 'nationality' then nationality_id else residence_id end as cid, pv.option_id
      from poll_votes pv where pv.poll_id = p_poll_id
    ), g as (
      select cid, count(*) as n from v where cid is not null group by cid having count(*) >= 50
    )
    select g.cid, e.name_default, g.n, o.id, count(v.cid), round(100.0 * count(v.cid) / g.n, 1)
    from g join entities e on e.id = g.cid
    cross join poll_options o
    left join v on v.cid = g.cid and v.option_id = o.id
    where o.poll_id = p_poll_id
    group by g.cid, e.name_default, g.n, o.id, o.position
    order by g.n desc, o.position;
end $$;

create or replace function public.my_poll_vote(p_poll_id uuid)
returns table (option_id uuid, voted_at timestamptz, receipt_hash text)
language sql stable security definer set search_path = public as $$
  select option_id, created_at, row_hash from poll_votes where poll_id = p_poll_id and voter_id = auth.uid()
$$;

-- Public proof for a closed poll: final hash of the chain
create or replace function public.get_poll_final_hash(p_poll_id uuid)
returns table (closed_at timestamptz, votes bigint, final_hash text)
language sql stable security definer set search_path = public as $$
  select poll_closes_at(p), (select count(*) from poll_votes where poll_id = p.id),
         coalesce((select row_hash from poll_votes where poll_id = p.id order by seq desc limit 1), 'GENESIS:' || p.id::text)
  from polls p where p.id = p_poll_id and p.is_published and now() >= poll_closes_at(p)
$$;

-- Studio: recompute every chain and report the first broken vote, if any
create or replace function public.verify_poll_chains(p_poll_id uuid default null)
returns table (poll_id uuid, slug text, votes bigint, chain_ok boolean, first_broken_seq bigint, final_hash text)
language plpgsql stable security definer set search_path = public as $$
declare p record; v record; v_prev text; v_ok boolean; v_broken bigint; v_n bigint;
begin
  for p in select id, polls.slug from polls where p_poll_id is null or id = p_poll_id order by created_at loop
    v_prev := 'GENESIS:' || p.id::text; v_ok := true; v_broken := null; v_n := 0;
    for v in select * from poll_votes where poll_votes.poll_id = p.id order by seq loop
      v_n := v_n + 1;
      if v_ok and (v.prev_hash <> v_prev or v.row_hash <> poll_vote_hash(v.poll_id, v.option_id,
          v.nationality_id, v.residence_id, v.age_band, v.created_at, v.prev_hash)) then
        v_ok := false; v_broken := v.seq;
      end if;
      v_prev := v.row_hash;
    end loop;
    poll_id := p.id; slug := p.slug; votes := v_n; chain_ok := v_ok; first_broken_seq := v_broken; final_hash := v_prev;
    return next;
  end loop;
end $$;

-- Studio: anonymized audit file (no account ids)
create or replace function public.export_poll_audit(p_poll_id uuid)
returns table (seq bigint, option_label text, nationality text, residence text, age_band text, voted_at timestamptz, prev_hash text, row_hash text)
language sql stable security definer set search_path = public as $$
  select v.seq, o.label, n.name_default, r.name_default, v.age_band, v.created_at, v.prev_hash, v.row_hash
  from poll_votes v join poll_options o on o.id = v.option_id
  left join entities n on n.id = v.nationality_id left join entities r on r.id = v.residence_id
  where v.poll_id = p_poll_id order by v.seq
$$;

-- Studio: close a poll before its end date (logged)
create or replace function public.close_poll_now(p_poll_id uuid) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare v_at timestamptz;
begin
  update polls set closed_early_at = now() where id = p_poll_id returning closed_early_at into v_at;
  if v_at is null then raise exception 'Poll not found'; end if;
  return v_at;
end $$;

-- STATLAS POLLS · BLOCK 4/4 · Security (RLS and permissions)

-- Reader deletes their account: profile removed, votes kept but detached from the person
create or replace function public.delete_my_reader_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  delete from auth.users where id = auth.uid();
end $$;

alter table public.reader_profiles enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
alter table public.poll_events enable row level security;

revoke all on public.reader_profiles, public.polls, public.poll_options, public.poll_votes, public.poll_events from anon, authenticated;

grant select on public.polls to anon, authenticated;
create policy "Published polls are public" on public.polls for select using (is_published);

grant select (id, poll_id, label, entity_id, position) on public.poll_options to anon, authenticated;
create policy "Options of published polls are public" on public.poll_options for select
  using (exists (select 1 from public.polls p where p.id = poll_id and p.is_published));

grant select, delete on public.reader_profiles to authenticated;
grant insert (id, username, nationality_id, residence_id, age_band) on public.reader_profiles to authenticated;
grant update (username, nationality_id, residence_id, age_band) on public.reader_profiles to authenticated;
create policy "Readers see their own profile" on public.reader_profiles for select using (id = auth.uid());
create policy "Readers create their own profile" on public.reader_profiles for insert with check (id = auth.uid());
create policy "Readers edit their own profile" on public.reader_profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "Readers delete their own profile" on public.reader_profiles for delete using (id = auth.uid());

revoke execute on function
  public.poll_is_locked(uuid), public.poll_vote_hash(uuid, uuid, uuid, uuid, text, timestamptz, text),
  public.poll_closes_at(public.polls), public.cast_vote(uuid, uuid), public.get_poll_counts(),
  public.can_see_results(uuid), public.get_poll_results(uuid), public.get_poll_breakdown(uuid, text),
  public.my_poll_vote(uuid), public.get_poll_final_hash(uuid), public.verify_poll_chains(uuid),
  public.export_poll_audit(uuid), public.close_poll_now(uuid), public.delete_my_reader_account()
  from public, anon, authenticated;

grant execute on function public.get_poll_counts(), public.get_poll_final_hash(uuid) to anon, authenticated;
grant execute on function public.cast_vote(uuid, uuid), public.get_poll_results(uuid),
  public.get_poll_breakdown(uuid, text), public.my_poll_vote(uuid), public.delete_my_reader_account()
  to authenticated;
grant execute on function public.verify_poll_chains(uuid), public.export_poll_audit(uuid),
  public.close_poll_now(uuid) to service_role;
grant all on public.reader_profiles, public.polls, public.poll_options, public.poll_votes, public.poll_events to service_role;

