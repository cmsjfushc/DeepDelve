-- Deepdelve public game announcements (PGA): the developer posts one, every player's game shows it as a banner in
-- the menus until it ends. Applied to the project with the connector (migration "announcements"). Safe to run again.
create table if not exists public.announcements (
  id    bigserial primary key,
  at    timestamptz not null default now(),
  until timestamptz not null default now() + interval '7 days',
  lvl   text not null default 'news' check (lvl in ('news', 'warn')),
  msg   text not null check (length(msg) between 3 and 300)
);
alter table public.announcements enable row level security;
revoke all on public.announcements from anon, authenticated;
revoke all on sequence public.announcements_id_seq from anon, authenticated;
create or replace function public.announcements_now()
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(t), '[]'::json) from (
    select id, at, lvl, msg from public.announcements where until > now() order by id desc limit 3) t
$$;
revoke all on function public.announcements_now() from public;
grant execute on function public.announcements_now() to anon;
revoke execute on function public.announcements_now() from authenticated;
-- post one:      insert into public.announcements (msg) values ('Version 3.1 is out: ...');
-- a warning:     insert into public.announcements (lvl, msg, until) values ('warn', '...', now() + interval '1 day');
-- end it early:  update public.announcements set until = now() where id = 3;

-- temporary announcements (/tempannounce): migration "temp_announcements". Level 'temp' lasts seconds; the game hears a ping
-- on the public Realtime channel 'deepdelve-news' (realtime.send('{}'::jsonb, 'ping', 'deepdelve-news', false)) and then
-- reads the words with temp_announcement(). announcements_now() leaves 'temp' rows out.
