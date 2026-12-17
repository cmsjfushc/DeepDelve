---
name: "12"
description: Show how far along the current game update is, as a percentage. Use when the user types /12 or asks how far along, how close to done, or what percent done an update is.
---

# /12: how far along is the update?

The user wants one quick number while a game change is being made. They are often on a phone.

## Where the progress lives
During every game update, keep `/tmp/deepdelve-progress.json` current (overwrite it at each step):

```json
{"task":"Fix sound on iPhone","pct":55,"step":"Testing on a simulated iPhone","started":"2026-12-17T00:20:00Z","updated":"2026-12-17T00:31:00Z"}
```

Use these fixed steps so the number means the same thing every time:

| pct | step |
|---|---|
| 5 | Started: reading the request |
| 15 | Finding the cause in the code |
| 35 | Making the change |
| 55 | Testing it |
| 70 | Fixing anything the tests found (stay at 70 while retesting) |
| 80 | Building the website file and publishing to main |
| 90 | Waiting for the website to go live |
| 95 | Waiting for the itch.io upload |
| 100 | Done: live on the website and uploaded to itch.io |

Write it with a one-liner, for example:
`printf '{"task":"%s","pct":%d,"step":"%s","updated":"%s"}\n' "Fix sound" 55 "Testing it" "$(date -u +%FT%TZ)" > /tmp/deepdelve-progress.json`

When the update is finished (or abandoned), write pct 100 (or step "Stopped") so an old number never shows.

## When /12 is typed
1. Read `/tmp/deepdelve-progress.json`.
2. If it exists and isn't finished, answer in one or two lines:
   **55%**: Fix sound on iPhone. Testing it.
   Add a rough time left only if you have a real reason to think so; never invent one.
3. If it says 100, or there is no file, say no update is running right now and name the last one that finished, if known.
4. If /12 arrives in the middle of your own work (as a message during a running turn), answer with the
   current number in one line, then keep working. Don't stop the update to answer it.

Never give a percentage you didn't take from the file or the table above.
