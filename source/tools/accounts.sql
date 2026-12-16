-- Deepdelve accounts: a username and password that carry a player to every device and site.
-- Needs global-scores.sql and cloud-saves.sql first. Safe to run again.
-- An account holds one player id and secret (the same ones the leaderboard and cloud saves use). Signing in on a
-- device gives it that id and secret; cloud saves then keep its save slots in step. Passwords are stored only as
-- bcrypt hashes. There is no email: a forgotten password is reset with the account's one-time recovery code
-- (account_new_code / account_recover below), which is also stored only as a bcrypt hash.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.accounts (
  username    text primary key check (username ~ '^[a-z0-9_-]{3,16}$'),
  pass_hash   text not null,
  player_id   text not null unique,
  player_sec  text not null,
  created_at  timestamptz not null default now(),
  last_login  timestamptz
);
alter table public.accounts add column if not exists code_hash text;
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

-- recovery codes: 12 letters and digits (no 0/O/1/I), shown once. Making a new one replaces the old one.
create or replace function public.account_new_code(p_id text, p_secret text)
returns text language plpgsql security definer set search_path = '' as $$
declare abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea := extensions.gen_random_bytes(12); c text := ''; i int;
begin
  if not exists (select 1 from public.accounts where player_id = p_id and player_sec = p_secret) then return 'denied'; end if;
  for i in 0..11 loop c := c || substr(abc, (get_byte(b, i) % 32) + 1, 1); end loop;
  update public.accounts set code_hash = extensions.crypt(c, extensions.gen_salt('bf', 8)) where player_id = p_id;
  return substr(c, 1, 4) || '-' || substr(c, 5, 4) || '-' || substr(c, 9, 4);
end $$;

-- forgot password: the username, the recovery code and a new password. The code is used up; the game then shows a new one.
create or replace function public.account_recover(p_user text, p_code text, p_pass text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u text := lower(btrim(coalesce(p_user, ''))); c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  a public.accounts%rowtype;
begin
  if length(coalesce(p_pass, '')) not between 6 and 64 then return to_jsonb('bad_pass'::text); end if;
  delete from public.account_tries where at < now() - interval '15 minutes';
  if (select count(*) from public.account_tries where username = u) >= 10
     or (select count(*) from public.account_tries) >= 300 then return to_jsonb('busy'::text); end if;
  select * into a from public.accounts where username = u;
  if a.username is null or a.code_hash is null or length(c) <> 12 or a.code_hash <> extensions.crypt(c, a.code_hash) then
    insert into public.account_tries (username) values (u);
    return to_jsonb('wrong_code'::text);
  end if;
  update public.accounts set pass_hash = extensions.crypt(p_pass, extensions.gen_salt('bf', 8)), code_hash = null, last_login = now()
  where username = u;
  return jsonb_build_object('user', a.username, 'id', a.player_id, 'sec', a.player_sec);
end $$;

revoke all on function public.account_new_code(text, text) from public;
revoke all on function public.account_recover(text, text, text) from public;
grant execute on function public.account_new_code(text, text) to anon;
grant execute on function public.account_recover(text, text, text) to anon;
revoke execute on function public.account_new_code(text, text) from authenticated;
revoke execute on function public.account_recover(text, text, text) from authenticated;

-- accounts replace the old one-time link codes
drop function if exists public.cloud_link_make(text, text);
drop function if exists public.cloud_link_use(text);
drop table if exists public.cloud_links;
drop table if exists public.cloud_link_tries;
