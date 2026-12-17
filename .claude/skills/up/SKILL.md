---
name: up
description: Check whether the Deepdelve website and the itch.io page are up and serving the latest version. Use when the user types /up or asks if the site or itch.io is up, live or updated.
---

# /up: is the game up?

Check both places the game is published and tell the user in a few short lines. The user is often on a phone:
no commands, no file names, just plain words.

## 1. The website (GitHub Pages)
From the repository root (`/home/user/DeepDelve` or wherever it is cloned):

```bash
git fetch -q origin main
curl -s -o /tmp/up-site.html -w "%{http_code}" https://cmsjfushc.github.io/DeepDelve/
cmp -s /tmp/up-site.html <(git show origin/main:index.html) && echo LATEST || echo OLDER
```

- 200 and LATEST: up, latest version.
- 200 and OLDER: up, but still showing an older version. If the last push to main was under ~10 minutes ago,
  say it's still updating; otherwise check the Pages build:
  `gh api "repos/cmsjfushc/DeepDelve/pages/builds?per_page=1" --jq '.[0] | "\(.status) \(.error.message)"'`.
- Anything else: down; say what came back.

## 2. itch.io
a) The upload: the newest run of the itch workflow, and whether it was for the latest commit that touched the game.

```bash
gh api "repos/cmsjfushc/DeepDelve/actions/workflows/itch.yml/runs?per_page=1" --jq '.workflow_runs[0] | "\(.head_sha[0:7]) \(.status) \(.conclusion) \(.created_at)"'
git log -1 --format=%h origin/main -- source/index.html source/js
```

b) The page itself, once (itch.io answers 429 if checked too often, so don't loop on it):

```bash
curl -s -o /tmp/up-itch.html -w "%{http_code}" https://rougeofmodor12321.itch.io/deepdelv
python3 -I -c "import re,html;s=html.unescape(open('/tmp/up-itch.html',errors='replace').read());m=re.search(r'\"load_url\":\"([^\"]+)',s);print(m.group(1).replace('\\\\/','/') if m else '')"
```
Fetch that load_url once. `{"status":"extracting"}` means itch.io is still unpacking the newest upload (usually
under ~10 minutes); an html answer with `html-classic.itch.zone/html/<id>/` means the game is ready.

- Page 200, latest commit uploaded with success, ready: up, latest version.
- Upload still running, or extracting: up, the update is on its way.
- Upload failed: say so and read the failed step's log (`gh api repos/cmsjfushc/DeepDelve/actions/runs/<id>/jobs`).
- Page not 200 (other than 429): down. On 429 say itch.io is rate-limiting checks and report the upload status only.

If a host is refused by the network proxy, say that check couldn't be made rather than calling the site down.

## 3. Answer
Two lines, one per place, e.g.:
- **Website:** up, latest version.
- **itch.io:** up, latest version uploaded (still unpacking, give it a few minutes).

Add one line only if something needs the user to act. If the user asked about just one of the two, report only that one.
