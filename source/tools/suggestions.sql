-- Deepdelve suggestions: players send ideas and bug reports from the game (Suggest, in camp).
-- Nobody can read them through the game: the developer reads them in the database (the /report command).
-- Needs global-scores.sql first (uses the same project). Safe to run again.

create table if not exists public.suggestions (
  id          bigserial primary key,
  at          timestamptz not null default now(),
  kind        text not null default 'idea' check (kind in ('idea', 'bug', 'other')),
  msg         text not null check (length(msg) between 3 and 1000),
  name        text check (name is null or length(name) <= 24),
  player_id   text,
  site        text check (site is null or length(site) <= 20),
  version     text check (version is null or length(version) <= 12),
  reported_at timestamptz            -- set when /report has shown it
);
create index if not exists suggestions_at on public.suggestions (at);
create index if not exists suggestions_new on public.suggestions (reported_at) where reported_at is null;
alter table public.suggestions enable row level security;
revoke all on public.suggestions from anon, authenticated;
revoke all on sequence public.suggestions_id_seq from anon, authenticated;

-- send one. Limits: 5 an hour from one player, 300 an hour in all, so it can't be flooded
create or replace function public.send_suggestion(p_msg text, p_kind text, p_name text, p_id text, p_site text, p_version text)
returns text language plpgsql security definer set search_path = '' as $$
declare m text := btrim(coalesce(p_msg, '')); n text := nullif(btrim(coalesce(p_name, '')), '');
begin
  if length(m) < 3 then return 'too_short'; end if;
  if length(m) > 1000 then return 'too_long'; end if;
  if p_id is not null and p_id !~ '^[A-Za-z0-9_-]{4,40}$' then p_id := null; end if;
  if p_id is not null and (select count(*) from public.suggestions where player_id = p_id and at > now() - interval '1 hour') >= 5 then return 'busy'; end if;
  if (select count(*) from public.suggestions where at > now() - interval '1 hour') >= 300 then return 'busy'; end if;
  insert into public.suggestions (kind, msg, name, player_id, site, version)
  values (case when p_kind in ('idea', 'bug', 'other') then p_kind else 'other' end, m, left(n, 24), p_id, left(p_site, 20), left(p_version, 12));
  return 'ok';
end $$;

revoke all on function public.send_suggestion(text, text, text, text, text, text) from public;
grant execute on function public.send_suggestion(text, text, text, text, text, text) to anon;
revoke execute on function public.send_suggestion(text, text, text, text, text, text) from authenticated;

-- ============ two-way: replies (added 17 December 2026) ============
-- The developer replies by inserting into suggestion_msgs (from_dev = true); the player reads it under "Your messages"
-- in the game and can answer (from_dev = false). A player proves a thread is theirs with a random key kept on their
-- device; only its sha256 hash is stored (suggestions.key_hash). Nobody can read these tables through the game.
alter table public.suggestions add column if not exists key_hash text;
create index if not exists suggestions_key on public.suggestions (key_hash) where key_hash is not null;
create table if not exists public.suggestion_msgs (
  id bigserial primary key,
  sid bigint not null references public.suggestions(id) on delete cascade,
  at timestamptz not null default now(),
  from_dev boolean not null,
  msg text not null check (length(msg) between 1 and 1000),
  reported_at timestamptz            -- set when /report has shown a player's follow-up
);
create index if not exists suggestion_msgs_sid on public.suggestion_msgs (sid, at);
alter table public.suggestion_msgs enable row level security;
revoke all on public.suggestion_msgs from anon, authenticated;
revoke all on sequence public.suggestion_msgs_id_seq from anon, authenticated;
-- send_suggestion(7 arguments, with p_key), my_threads(p_key) and add_followup(p_key, p_sid, p_msg) were applied to the
-- project with the connector (migration "suggestion_threads"); see the migration for their bodies.
-- Reply to suggestion 12:  insert into public.suggestion_msgs (sid, from_dev, msg) values (12, true, 'Thanks! Which floor?');
