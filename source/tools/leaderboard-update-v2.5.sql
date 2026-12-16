-- Deepdelve v2.5: lets the world leaderboard store scores made with the Caveman (and floors 6 to 15). Run once in Supabase > SQL Editor.
create or replace function public.submit_score(
  p_id text, p_secret text, p_name text, p_score integer, p_hero text, p_floor integer, p_won boolean,
  p_kills integer, p_diff integer, p_heat integer, p_heroes integer, p_runs integer
) returns text language plpgsql security definer set search_path = '' as $$
declare
  h text := encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex');
  n text := coalesce(nullif(left(btrim(regexp_replace(coalesce(p_name, ''), '[<>[:cntrl:]]', '', 'g')), 16), ''), 'Wanderer');
  mult numeric; cap numeric; old public.scores%rowtype;
begin
  if p_id is null or p_id !~ '^u[a-z0-9]{1,14}$' or length(coalesce(p_secret, '')) not between 16 and 64
     or p_score is null or p_score < 1 or p_won is null
     or p_hero is null or p_hero not in ('knight', 'ranger', 'pyro', 'rogue', 'cave')
     or p_floor is null or p_floor not between 1 and 15 or (p_won and p_floor < 4)
     or p_kills is null or p_kills not between 0 and 3000
     or p_diff is null or p_diff not between 0 and 3
     or p_heat is null or p_heat not between 0 and 7
     or p_heroes is null or p_heroes not between 1 and 4 then
    return 'invalid';
  end if;
  -- the most a run like this could be worth, with generous room for gold
  mult := (array[0.75, 1, 1.4, 1.8])[p_diff + 1] * (1 + 0.1 * p_heat);
  cap := (p_floor * 1000 + p_kills * 15 + 20000 + case when p_won then 8000 else 0 end) * mult;
  if p_score > cap then return 'invalid'; end if;

  select * into old from public.scores where id = p_id for update;
  if not found then
    if (select count(*) from public.scores where created_at > now() - interval '1 minute') >= 60 then return 'busy'; end if;
    insert into public.scores (id, secret_hash, name, score, hero, floor, won, kills, diff, heat, heroes, runs)
    values (p_id, h, n, p_score, p_hero, p_floor, p_won, p_kills, p_diff, p_heat, p_heroes, greatest(1, least(coalesce(p_runs, 1), 99999)))
    on conflict (id) do nothing;
    return 'ok';
  end if;
  if old.secret_hash <> h then return 'denied'; end if;
  update public.scores set name = n, runs = greatest(runs, least(coalesce(p_runs, 1), 99999)), updated_at = now() where id = p_id;
  if p_score > old.score then
    update public.scores set score = p_score, hero = p_hero, floor = p_floor, won = p_won, kills = p_kills,
      diff = p_diff, heat = p_heat, heroes = p_heroes, played_at = now() where id = p_id;
  end if;
  return 'ok';
end $$;
