---
name: player
description: Show Deepdelve player numbers, like itch.io's analytics: who is playing right now, players today, this week and all time, new versus returning, runs and hours played, website versus itch.io, and leaderboard, account and weekly challenge counts. Use when the user types /player or asks how many people play, are online, or played today.
---

# /player: how many people play Deepdelve

The game pings the Supabase project `deepdelve` (id `rvpzlcvoclxebkdpsnhj`) about once a minute while it is open
and visible (`source/js/analytics.js`, table `public.visits` from `source/tools/visits.sql`): one row per device
per UTC day, with a random device id (not the leaderboard id), the site, the version, `last_at`, `play_at` (last
time in a run), `beats` (about one a minute open) and `runs` finished that day. Test windows (`?ns=`) don't ping.
Counting started on 17 December 2026; say so if the user asks about earlier days.

Read it with the Supabase connector's `execute_sql`. If the connector isn't available, say so and stop; never ask
for a password or secret key. Only read: never change these tables from this command.

## Queries

1. Headline numbers (UTC days):
   ```sql
   select
     count(distinct id) filter (where last_at > now() - interval '2 minutes') as on_now,
     count(distinct id) filter (where play_at > now() - interval '2 minutes') as in_a_run_now,
     count(distinct id) filter (where day = (now() at time zone 'utc')::date) as today,
     count(distinct id) filter (where day = (now() at time zone 'utc')::date - 1) as yesterday,
     count(distinct id) filter (where day >= (now() at time zone 'utc')::date - 6) as last_7_days,
     count(distinct id) filter (where day >= (now() at time zone 'utc')::date - 29) as last_30_days,
     count(distinct id) as all_time,
     coalesce(sum(runs) filter (where day = (now() at time zone 'utc')::date), 0) as runs_today,
     coalesce(sum(runs), 0) as runs_all_time,
     round(coalesce(sum(beats) filter (where day = (now() at time zone 'utc')::date), 0) / 60.0, 1) as hours_today,
     round(coalesce(sum(beats), 0) / 60.0, 1) as hours_all_time,
     min(day) as counting_since
   from public.visits;
   ```
2. New and returning today, and the average time each player spent today:
   ```sql
   with f as (select id, min(day) first_day from public.visits group by id), t as (select (now() at time zone 'utc')::date d)
   select count(*) filter (where f.first_day = t.d) as new_today,
          count(*) filter (where f.first_day < t.d) as returning_today,
          round(avg(v.beats)) as avg_minutes_today
   from public.visits v join f using (id), t where v.day = t.d;
   ```
3. The last 14 days, one line each:
   ```sql
   with f as (select id, min(day) first_day from public.visits group by id)
   select v.day, count(*) as players, count(*) filter (where f.first_day = v.day) as new,
          sum(v.runs) as runs, round(sum(v.beats) / 60.0, 1) as hours
   from public.visits v join f using (id)
   where v.day >= (now() at time zone 'utc')::date - 13 group by v.day order by v.day desc;
   ```
4. Where they play, and which version (last 7 days):
   ```sql
   select coalesce(site, 'other') as site, count(distinct id) as players from public.visits
   where day >= (now() at time zone 'utc')::date - 6 group by 1 order by 2 desc;
   ```
   ```sql
   select coalesce(version, '?') as version, count(distinct id) as players from public.visits
   where day >= (now() at time zone 'utc')::date - 6 group by 1 order by 2 desc;
   ```
5. The rest of the game's numbers:
   ```sql
   select (select count(*) from public.scores) as on_world_leaderboard,
          (select max(floor) from public.scores) as deepest_floor,
          (select count(*) from public.scores where won) as winners,
          (select count(*) from public.weekly_scores where week = to_char(now() at time zone 'utc', 'IYYY-"W"IW')) as weekly_players,
          (select count(*) from public.accounts) as accounts,
          (select count(*) from public.cloud_saves) as cloud_saves,
          (select count(*) from public.suggestions where reported_at is null) as unread_suggestions;
   ```
   If a table or column is missing, leave that number out rather than failing.

## How to show it

Short and plain (the user is often on a phone), like a small dashboard in text:

- **Right now:** N playing (M in a run, the rest in menus). "Right now" means seen in the last 2 minutes.
- **Today:** players, of them new and returning, runs finished, hours played, average minutes each.
- **Yesterday, last 7 days, last 30 days, all time:** players.
- **All time:** runs and hours, and since when the game has been counting.
- **Last 14 days:** a small table (day, players, new, runs, hours), newest first. Skip it if there is only one day.
- **Where:** website versus itch.io, and versions in use if more than one (old versions mean players haven't reloaded).
- **Game:** leaderboard entries, deepest floor, winners, weekly challenge players this week, accounts, cloud saves,
  unread suggestions (mention /report if there are any).

Notes to keep it honest: a "player" is a device (one person on two computers counts twice; clearing browser data
makes a new one). Hours count only while the game is open and visible. itch.io's own page views and downloads
are only on itch.io's dashboard (https://itch.io/dashboard), which this can't read.
