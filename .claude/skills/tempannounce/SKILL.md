---
name: tempannounce
description: Show a short message to every Deepdelve player who has the game open right now, for about 10 seconds, then it disappears. Use when the user types /tempannounce or asks for a quick live message to everyone online.
---

# /tempannounce: a 10 second message to everyone playing now

A temporary announcement is a row in `public.announcements` with level `temp` that ends after 10 seconds, plus a ping on
the public Realtime channel `deepdelve-news`. Every game that is open and visible (menus or in a run) hears the ping,
asks the database for the words (`temp_announcement()`), shows them in a box at the top of the screen for the seconds
that are left, and then hides it. Players whose network blocks websockets (some schools) won't get it, and nobody who
isn't playing at that moment sees it at all (use `/announce` for something that should wait for them).

It goes to everyone online, so never send without the user's exact words or their OK on your draft. Show the text you
will send and send only after they say yes (unless they already gave the exact text and said to send it).

## Send
1. One short sentence, at most 300 letters (it is on screen for only 10 seconds, so aim for under 100), plain, nothing
   private. Double any `'` in it.
2. Run these as two separate `execute_sql` calls with the Supabase connector (project `rvpzlcvoclxebkdpsnhj`), the
   first one finished before the second, so the text is saved before games ask for it:
   ```sql
   insert into public.announcements (lvl, msg, until) values ('temp', '<text>', now() + interval '10 seconds') returning id;
   ```
   ```sql
   select realtime.send('{}'::jsonb, 'ping', 'deepdelve-news', false);
   ```
3. Tell the user it went out and that it lasts about 10 seconds. If they want a longer one, change the `interval`
   (the game shows it for the seconds left, at least 3 and at most 15).

The row stays in the table (it is harmless once it ends); `delete from public.announcements where lvl = 'temp' and until < now() - interval '1 day';` tidies old ones.
