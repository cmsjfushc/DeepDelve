---
name: announce
description: Post a public game announcement (PGA) that every Deepdelve player sees as a banner in the menus. Use when the user types /announce or asks to announce, broadcast or post news to all players.
---

# /announce: public game announcements

An announcement is a row in `public.announcements` in the Supabase project `deepdelve` (id `rvpzlcvoclxebkdpsnhj`,
`source/tools/announcements.sql`). Every player's game reads the live ones (`announcements_now()`) when it opens and
about every 10 minutes, and shows the newest as a banner in the menus (title and camp) with a Close button. It is
public: everyone who plays sees it, on the website and itch.io.

Because it goes out to everyone, never post without the user's exact words or their OK on your draft. Show the text
you will post, and post only after they say yes (unless they already gave the exact text and said to post it).

## Post
1. Keep it to one or two short, plain sentences, at most 300 letters, no personal details, no links to anything but
   the game's own pages. Level `news` (gold) is the default; `warn` (red) only for something urgent (a bug, downtime).
2. Run with the Supabase connector's `execute_sql` (the text goes through single quotes: double any `'` in it):
   ```sql
   insert into public.announcements (lvl, msg, until) values ('news', '<text>', now() + interval '7 days') returning id;
   ```
   Change the `interval` to make it last longer or shorter.
3. Tell the user it is live and when it ends. Players see it within about 10 minutes (immediately on a new visit).

## See, end or fix one
- Live ones: `select id, at, until, lvl, msg from public.announcements order by id desc limit 10;`
- End it now: `update public.announcements set until = now() where id = <id>;`
- A fix: end the old one and post a new one (a player who closed the old one still sees the new one).
