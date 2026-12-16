-- Deepdelve cloud saves: the same saves on the website, itch.io and any other device.
-- Paste all of this into Supabase > SQL Editor and press Run. Safe to run again. Needs global-scores.sql first.
-- A player is the same id and secret as on the leaderboard. Players can't touch the tables directly:
-- they can only call the four functions below.

create table if not exists public.cloud_saves (
  id          text not null,
  slot        integer not null check (slot between 1 and 3),
  secret_hash text not null,
  data        jsonb not null,
  best        integer not null default 0,
  saved_at    bigint not null,
  updated_at  timestamptz not null default now(),
  primary key (id, slot)
);
alter table public.cloud_saves enable row level security;
revoke all on public.cloud_saves from anon, authenticated;

-- short codes that carry a player's id and secret to another device for 10 minutes
create table if not exists public.cloud_links (
  code       text primary key,
  id         text not null,
  secret     text not null,
  expires_at timestamptz not null
);
alter table public.cloud_links enable row level security;
revoke all on public.cloud_links from anon, authenticated;

-- every attempt to use a code, so codes can't be guessed
create table if not exists public.cloud_link_tries (at timestamptz not null default now());
create index if not exists cloud_link_tries_at on public.cloud_link_tries (at);
alter table public.cloud_link_tries enable row level security;
revoke all on public.cloud_link_tries from anon, authenticated;

-- is this the owner of this id? The leaderboard row decides first, then any cloud save.
create or replace function public.cloud_owner(p_id text, p_secret text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare h text := encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex'); known text;
begin
  if p_id is null or p_id !~ '^u[a-z0-9]{1,14}$' or length(coalesce(p_secret, '')) not between 16 and 64 then return 'invalid'; end if;
  select secret_hash into known from public.scores where id = p_id;
  if known is null then select secret_hash into known from public.cloud_saves where id = p_id limit 1; end if;
  if known is null then return 'new'; end if;
  return case when known = h then 'ok' else 'denied' end;
end $$;
revoke all on function public.cloud_owner(text, text) from public, anon, authenticated;

-- store one save slot. An older copy never replaces a newer one. Empty data means the slot was reset.
create or replace function public.cloud_put(p_id text, p_secret text, p_slot integer, p_data jsonb, p_best integer, p_at bigint)
returns text language plpgsql security definer set search_path = '' as $$
declare own text := public.cloud_owner(p_id, p_secret); h text := encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex');
begin
  if own in ('invalid', 'denied') then return own; end if;
  if p_slot is null or p_slot not between 1 and 3 or p_data is null or jsonb_typeof(p_data) <> 'object'
     or octet_length(p_data::text) > 200000 or p_at is null or p_at < 0 then return 'invalid'; end if;
  if own = 'new' and (select count(*) from public.cloud_saves where updated_at > now() - interval '1 minute') >= 120 then return 'busy'; end if;
  insert into public.cloud_saves as c (id, slot, secret_hash, data, best, saved_at)
  values (p_id, p_slot, h, p_data, greatest(0, least(coalesce(p_best, 0), 99)), p_at)
  on conflict (id, slot) do update set data = excluded.data, best = excluded.best, saved_at = excluded.saved_at,
    secret_hash = excluded.secret_hash, updated_at = now()
  where c.saved_at <= excluded.saved_at;
  return 'ok';
end $$;

-- all of a player's save slots
create or replace function public.cloud_get(p_id text, p_secret text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare own text := public.cloud_owner(p_id, p_secret);
begin
  if own in ('invalid', 'denied') then return to_jsonb(own); end if;
  return coalesce((select jsonb_agg(jsonb_build_object('slot', slot, 'data', data, 'best', best, 'at', saved_at))
    from public.cloud_saves where id = p_id), '[]'::jsonb);
end $$;

-- make a code for another device (8 letters and digits, no look-alikes, lasts 10 minutes)
create or replace function public.cloud_link_make(p_id text, p_secret text)
returns text language plpgsql security definer set search_path = '' as $$
declare own text := public.cloud_owner(p_id, p_secret); abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text; i integer;
begin
  if own in ('invalid', 'denied') then return own; end if;
  delete from public.cloud_links where expires_at < now() or id = p_id;
  if (select count(*) from public.cloud_links) >= 500 then return 'busy'; end if;
  loop
    c := '';
    for i in 1..8 loop c := c || substr(abc, 1 + floor(random() * length(abc))::integer, 1); end loop;
    exit when not exists (select 1 from public.cloud_links where code = c);
  end loop;
  insert into public.cloud_links (code, id, secret, expires_at) values (c, p_id, p_secret, now() + interval '10 minutes');
  return c;
end $$;

-- use a code once: gives back the id and secret it carries
create or replace function public.cloud_link_use(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')); r public.cloud_links%rowtype;
begin
  delete from public.cloud_link_tries where at < now() - interval '1 minute';
  if (select count(*) from public.cloud_link_tries) >= 60 then return to_jsonb('busy'::text); end if;
  insert into public.cloud_link_tries default values;
  delete from public.cloud_links where code = c and expires_at >= now() returning * into r;
  if r.code is null then return to_jsonb('unknown'::text); end if;
  return jsonb_build_object('id', r.id, 'sec', r.secret);
end $$;

revoke all on function public.cloud_put(text, text, integer, jsonb, integer, bigint) from public;
revoke all on function public.cloud_get(text, text) from public;
revoke all on function public.cloud_link_make(text, text) from public;
revoke all on function public.cloud_link_use(text) from public;
grant execute on function public.cloud_put(text, text, integer, jsonb, integer, bigint) to anon;
grant execute on function public.cloud_get(text, text) to anon;
grant execute on function public.cloud_link_make(text, text) to anon;
grant execute on function public.cloud_link_use(text) to anon;
revoke execute on function public.cloud_put(text, text, integer, jsonb, integer, bigint) from authenticated;
revoke execute on function public.cloud_get(text, text) from authenticated;
revoke execute on function public.cloud_link_make(text, text) from authenticated;
revoke execute on function public.cloud_link_use(text) from authenticated;
