-- Deepdelve accounts: a username and password that carry a player to every device and site.
-- Needs global-scores.sql and cloud-saves.sql first. Safe to run again.
-- An account holds one player id and secret (the same ones the leaderboard and cloud saves use). Signing in on a
-- device gives it that id and secret; cloud saves then keep its save slots in step. Passwords are stored only as
-- bcrypt hashes. There is no email, so a forgotten password can't be recovered.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.accounts (
  username    text primary key check (username ~ '^[a-z0-9_-]{3,16}$'),
  pass_hash   text not null,
  player_id   text not null unique,
  player_sec  text not null,
  created_at  timestamptz not null default now(),
  last_login  timestamptz
);
alter table public.accounts enable row level security;
revoke all on public.accounts from anon, authenticated;

-- failed sign-ins, so passwords can't be guessed
create table if not exists public.account_tries (
  username text not null,
  at       timestamptz not null default now()
);
create index if not exists account_tries_user on public.account_tries (username, at);
alter table public.account_tries enable row level security;
revoke all on public.account_tries from anon, authenticated;

-- make an account for the player id this device already has (its scores and cloud saves come along)
create or replace function public.account_create(p_user text, p_pass text, p_id text, p_secret text)
returns text language plpgsql security definer set search_path = '' as $$
declare u text := lower(btrim(coalesce(p_user, ''))); own text := public.cloud_owner(p_id, p_secret);
begin
  if u !~ '^[a-z0-9_-]{3,16}$' then return 'bad_name'; end if;
  if length(coalesce(p_pass, '')) not between 6 and 64 then return 'bad_pass'; end if;
  if own in ('invalid', 'denied') then return own; end if;
  if exists (select 1 from public.accounts where username = u) then return 'taken'; end if;
  if exists (select 1 from public.accounts where player_id = p_id) then return 'has_account'; end if;
  if (select count(*) from public.accounts where created_at > now() - interval '1 minute') >= 30 then return 'busy'; end if;
  insert into public.accounts (username, pass_hash, player_id, player_sec)
  values (u, extensions.crypt(p_pass, extensions.gen_salt('bf', 8)), p_id, p_secret)
  on conflict do nothing;
  if not found then return 'taken'; end if;
  return 'ok';
end $$;

-- sign in: gives back the account's player id and secret
create or replace function public.account_login(p_user text, p_pass text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u text := lower(btrim(coalesce(p_user, ''))); a public.accounts%rowtype;
begin
  delete from public.account_tries where at < now() - interval '15 minutes';
  if (select count(*) from public.account_tries where username = u) >= 10
     or (select count(*) from public.account_tries) >= 300 then return to_jsonb('busy'::text); end if;
  select * into a from public.accounts where username = u;
  if a.username is null or a.pass_hash <> extensions.crypt(coalesce(p_pass, ''), a.pass_hash) then
    insert into public.account_tries (username) values (u);
    return to_jsonb('wrong'::text);
  end if;
  update public.accounts set last_login = now() where username = u;
  return jsonb_build_object('user', a.username, 'id', a.player_id, 'sec', a.player_sec);
end $$;

revoke all on function public.account_create(text, text, text, text) from public;
revoke all on function public.account_login(text, text) from public;
grant execute on function public.account_create(text, text, text, text) to anon;
grant execute on function public.account_login(text, text) to anon;
revoke execute on function public.account_create(text, text, text, text) from authenticated;
revoke execute on function public.account_login(text, text) from authenticated;

-- accounts replace the old one-time link codes
drop function if exists public.cloud_link_make(text, text);
drop function if exists public.cloud_link_use(text);
drop table if exists public.cloud_links;
drop table if exists public.cloud_link_tries;
