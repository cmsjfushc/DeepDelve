-- Deepdelve worldwide leaderboard. Paste all of this into Supabase > SQL Editor and press Run. Safe to run again.
-- Players can't touch the table directly: they can only call the three functions below.

create table if not exists public.scores (
  id          text primary key,
  secret_hash text not null,
  name        text not null,
  score       integer not null,
  hero        text not null,
  floor       integer not null,
  won         boolean not null,
  kills       integer not null,
  diff        integer not null,
  heat        integer not null,
  heroes      integer not null,
  runs        integer not null default 1,
  played_at   timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.scores add column if not exists mrank integer not null default 1;
-- beat: 0 = not yet, 1-4 = hardest difficulty the player has beaten floor 50 on (kept apart from the best run)
alter table public.scores add column if not exists beat integer not null default 0;
create index if not exists scores_by_score on public.scores (score desc, played_at);
alter table public.scores enable row level security;
revoke all on public.scores from anon, authenticated;

-- save a player's best run (only the player who first used an id, and knows its secret, can change it)
-- p_mrank: the mastery rank (1-10) of the hero in the best run; older games leave it out
drop function if exists public.submit_score(text, text, text, integer, text, integer, boolean, integer, integer, integer, integer, integer);
drop function if exists public.submit_score(text, text, text, integer, text, integer, boolean, integer, integer, integer, integer, integer, integer);
create or replace function public.submit_score(
  p_id text, p_secret text, p_name text, p_score integer, p_hero text, p_floor integer, p_won boolean,
  p_kills integer, p_diff integer, p_heat integer, p_heroes integer, p_runs integer, p_mrank integer default 1,
  p_beat integer default 0
) returns text language plpgsql security definer set search_path = '' as $$
declare
  h text := encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex');
  n text := coalesce(nullif(left(btrim(regexp_replace(coalesce(p_name, ''), '[<>[:cntrl:]]', '', 'g')), 16), ''), 'Wanderer');
  mult numeric; cap numeric; old public.scores%rowtype;
begin
  if p_id is null or p_id !~ '^u[a-z0-9]{1,14}$' or length(coalesce(p_secret, '')) not between 16 and 64
     or p_score is null or p_score < 1 or p_won is null
     or p_hero is null or p_hero not in ('knight', 'ranger', 'pyro', 'rogue', 'cave', 'paladin', 'huntress', 'necro', 'tamer')
     or p_floor is null or p_floor not between 1 and 50 or (p_won and p_floor < 4)
     or p_kills is null or p_kills not between 0 and 20000
     or p_diff is null or p_diff not between 0 and 3
     or p_heat is null or p_heat not between 0 and 7
     or p_heroes is null or p_heroes not between 1 and 4 then
    return 'invalid';
  end if;
  -- the most a run like this could be worth, with generous room for gold
  mult := (array[0.75, 1, 1.4, 1.8])[p_diff + 1] * (1 + 0.1 * p_heat);
  -- the score adds the gold you carry, which grows a lot over a 50-floor run, so the room above floors and kills is wide
  cap := (p_floor * 1000 + p_kills * 15 + 200000 + case when p_won then 8000 else 0 end + 3000000) * mult;
  if p_score > cap then return 'invalid'; end if;

  select * into old from public.scores where id = p_id for update;
  if not found then
    if (select count(*) from public.scores where created_at > now() - interval '1 minute') >= 60 then return 'busy'; end if;
    insert into public.scores (id, secret_hash, name, score, hero, floor, won, kills, diff, heat, heroes, runs, mrank, beat)
    values (p_id, h, n, p_score, p_hero, p_floor, p_won, p_kills, p_diff, p_heat, p_heroes, greatest(1, least(coalesce(p_runs, 1), 99999)), greatest(1, least(coalesce(p_mrank, 1), 10)), greatest(0, least(coalesce(p_beat, 0), 4)))
    on conflict (id) do nothing;
    return 'ok';
  end if;
  if old.secret_hash <> h then return 'denied'; end if;
  update public.scores set name = n, runs = greatest(runs, least(coalesce(p_runs, 1), 99999)), beat = greatest(beat, least(coalesce(p_beat, 0), 4)), updated_at = now() where id = p_id;
  if p_hero = old.hero then update public.scores set mrank = greatest(1, least(coalesce(p_mrank, 1), 10)) where id = p_id; end if;
  if p_score > old.score then
    update public.scores set score = p_score, hero = p_hero, floor = p_floor, won = p_won, kills = p_kills,
      diff = p_diff, heat = p_heat, heroes = p_heroes, mrank = greatest(1, least(coalesce(p_mrank, 1), 10)), played_at = now() where id = p_id;
  end if;
  return 'ok';
end $$;

-- the top 100, how many players there are, and where one player stands
create or replace function public.top_scores(p_id text default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'total', (select count(*) from public.scores),
    'rank', (select 1 + count(*) from public.scores s, public.scores me
             where me.id = p_id and (s.score > me.score or (s.score = me.score and s.played_at < me.played_at))
             having exists (select 1 from public.scores where id = p_id)),
    'top', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'n', t.name, 's', t.score, 'c', t.hero, 'f', t.floor,
        'w', t.won, 'k', t.kills, 'd', t.diff, 'h', t.heat, 'm', t.heroes, 'r', t.runs, 'mr', t.mrank, 'b', t.beat,
        'at', floor(extract(epoch from t.played_at) * 1000)) order by t.score desc, t.played_at)
      from (select * from public.scores order by score desc, played_at limit 100) t), '[]'::jsonb));
$$;

-- a player taking their own score off the board
create or replace function public.remove_score(p_id text, p_secret text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  delete from public.scores where id = p_id
    and secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex');
  return 'ok';
end $$;

revoke all on function public.submit_score(text, text, text, integer, text, integer, boolean, integer, integer, integer, integer, integer, integer, integer) from public;
revoke all on function public.top_scores(text) from public;
revoke all on function public.remove_score(text, text) from public;
grant execute on function public.submit_score(text, text, text, integer, text, integer, boolean, integer, integer, integer, integer, integer, integer, integer) to anon;
grant execute on function public.top_scores(text) to anon;
grant execute on function public.remove_score(text, text) to anon;
-- Supabase gives signed-in users these too by default; the game never signs in
revoke execute on function public.submit_score(text, text, text, integer, text, integer, boolean, integer, integer, integer, integer, integer, integer, integer) from authenticated;
revoke execute on function public.top_scores(text) from authenticated;
revoke execute on function public.remove_score(text, text) from authenticated;

-- To remove a bad entry later: Table Editor > scores > select the row > delete.