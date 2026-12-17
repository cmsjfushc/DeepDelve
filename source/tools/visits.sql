-- Deepdelve visit counts, for /player: who is on now, how many played today, all time. Safe to run again.
-- Anonymous: a random device id the game makes (not the leaderboard id), the site, the version and times.
-- Players can't read the table; they can only call ping(). The /player command reads it with the Supabase connector.

create table if not exists public.visits (
  id       text not null,             -- random device id, made by the game
  day      date not null,             -- UTC day
  site     text,                      -- website, itch or other
  version  text,
  first_at timestamptz not null default now(),
  last_at  timestamptz not null default now(),
  play_at  timestamptz,               -- last time this device was in a run (not menus)
  beats    integer not null default 1,-- about one a minute while the game is open
  runs     integer not null default 0,-- runs finished that day
  primary key (id, day)
);
create index if not exists visits_by_last on public.visits (last_at desc);
create index if not exists visits_by_day on public.visits (day);
alter table public.visits enable row level security;
revoke all on public.visits from anon, authenticated;

create or replace function public.ping(p_id text, p_site text, p_version text, p_play boolean, p_runs integer)
returns text language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'utc')::date; old public.visits%rowtype;
begin
  if p_id is null or p_id !~ '^[a-z0-9]{8,20}$' then return 'invalid'; end if;
  select * into old from public.visits where id = p_id and day = d for update;
  if not found then
    if (select count(*) from public.visits where first_at > now() - interval '1 minute') >= 300 then return 'busy'; end if;
    insert into public.visits (id, day, site, version, play_at, runs)
    values (p_id, d, left(p_site, 12), left(p_version, 12), case when p_play then now() end, greatest(0, least(coalesce(p_runs, 0), 500)))
    on conflict (id, day) do nothing;
    return 'ok';
  end if;
  if old.last_at > now() - interval '20 seconds' then return 'soon'; end if;
  update public.visits set last_at = now(), beats = least(beats + 1, 2000),
    play_at = case when p_play then now() else play_at end,
    runs = greatest(runs, least(coalesce(p_runs, 0), 500)),
    site = coalesce(left(p_site, 12), site), version = coalesce(left(p_version, 12), version)
  where id = p_id and day = d;
  return 'ok';
end $$;

revoke all on function public.ping(text, text, text, boolean, integer) from public;
grant execute on function public.ping(text, text, text, boolean, integer) to anon;
revoke execute on function public.ping(text, text, text, boolean, integer) from authenticated;
