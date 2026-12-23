-- Deepdelve weekly challenge board. One row per player per week (ISO week, UTC, like '2026-W51').
-- Players can't touch the table directly: they can only call the two functions below. Safe to run again.

create table if not exists public.weekly_scores (
  week        text not null,
  id          text not null,
  secret_hash text not null,
  name        text not null,
  score       integer not null,
  hero        text not null,
  floor       integer not null,
  won         boolean not null,
  kills       integer not null,
  tries       integer not null default 1,
  played_at   timestamptz not null default now(),
  primary key (week, id)
);
create index if not exists weekly_by_score on public.weekly_scores (week, score desc, played_at);
alter table public.weekly_scores enable row level security;
revoke all on public.weekly_scores from anon, authenticated;

-- save a player's best run this week. The week must be this one or last one (a run can cross midnight on Sunday).
-- If the id is already on the main board, the secret must match it there too.
create or replace function public.submit_weekly(
  p_id text, p_secret text, p_name text, p_week text, p_score integer, p_hero text, p_floor integer, p_won boolean, p_kills integer
) returns text language plpgsql security definer set search_path = '' as $$
declare
  h text := encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex');
  n text := coalesce(nullif(left(btrim(regexp_replace(coalesce(p_name, ''), '[<>[:cntrl:]]', '', 'g')), 16), ''), 'Wanderer');
  wk_now text := to_char(now() at time zone 'utc', 'IYYY-"W"IW');
  wk_last text := to_char((now() at time zone 'utc') - interval '7 days', 'IYYY-"W"IW');
  main_hash text; old public.weekly_scores%rowtype;
begin
  if p_id is null or p_id !~ '^u[a-z0-9]{1,14}$' or length(coalesce(p_secret, '')) not between 16 and 64
     or p_week is null or p_week not in (wk_now, wk_last)
     or p_score is null or p_score < 1 or p_won is null
     or p_hero is null or p_hero not in ('knight', 'ranger', 'pyro', 'rogue', 'cave', 'paladin', 'huntress', 'necro', 'tamer')
     or p_floor is null or p_floor not between 1 and 50 or (p_won and p_floor < 4)
     or p_kills is null or p_kills not between 0 and 20000 then
    return 'invalid';
  end if;
  if p_score > (p_floor * 1000 + p_kills * 15 + 200000 + (case when p_won then 8000 else 0 end)) then return 'invalid'; end if;
  select secret_hash into main_hash from public.scores where id = p_id;
  if main_hash is not null and main_hash <> h then return 'denied'; end if;

  select * into old from public.weekly_scores where week = p_week and id = p_id for update;
  if not found then
    if (select count(*) from public.weekly_scores where played_at > now() - interval '1 minute') >= 60 then return 'busy'; end if;
    insert into public.weekly_scores (week, id, secret_hash, name, score, hero, floor, won, kills)
    values (p_week, p_id, h, n, p_score, p_hero, p_floor, p_won, p_kills)
    on conflict (week, id) do nothing;
    return 'ok';
  end if;
  if old.secret_hash <> h then return 'denied'; end if;
  update public.weekly_scores set name = n, tries = least(tries + 1, 9999) where week = p_week and id = p_id;
  if p_score > old.score then
    update public.weekly_scores set score = p_score, hero = p_hero, floor = p_floor, won = p_won, kills = p_kills, played_at = now()
    where week = p_week and id = p_id;
  end if;
  return 'ok';
end $$;

-- the week's top 20, how many played, and where one player stands
create or replace function public.top_weekly(p_week text, p_id text default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'total', (select count(*) from public.weekly_scores where week = p_week),
    'rank', (select 1 + count(*) from public.weekly_scores s, public.weekly_scores me
             where me.week = p_week and me.id = p_id and s.week = p_week
               and (s.score > me.score or (s.score = me.score and s.played_at < me.played_at))
             having exists (select 1 from public.weekly_scores where week = p_week and id = p_id)),
    'top', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'n', t.name, 's', t.score, 'c', t.hero, 'f', t.floor, 'w', t.won)
        order by t.score desc, t.played_at)
      from (select * from public.weekly_scores where week = p_week order by score desc, played_at limit 20) t), '[]'::jsonb));
$$;

revoke all on function public.submit_weekly(text, text, text, text, integer, text, integer, boolean, integer) from public;
revoke all on function public.top_weekly(text, text) from public;
grant execute on function public.submit_weekly(text, text, text, text, integer, text, integer, boolean, integer) to anon;
grant execute on function public.top_weekly(text, text) to anon;
