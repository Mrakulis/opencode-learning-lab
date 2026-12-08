# OpenCode Learning Lab

A local app for learning **every installed OpenCode 2.4.6 feature** by running it against the live server.

## Run it

No dependencies, no build step.

```powershell
node app/server.mjs
```

Open **http://127.0.0.1:4173**.

Stop with **Ctrl+C** in the server terminal (or close its window). Exiting the Lab never stops your OpenCode server or sessions — it only closes the Lab web server and cleans up `lab-` state. Set `LAB_QUIET=1` before starting to silence the startup line (and skip auto-opening your browser; `LAB_NO_OPEN=1` skips only the browser).

For a no-touch first run, use the root `start-lab-sandbox.ps1` launcher instead: it runs the Lab against an isolated throwaway server (own temp home/DB/config/password, deleted on exit) — see the root README.

Optional:

```powershell
$env:PORT=4174; node app/server.mjs
$env:OPENCODE_URL="http://127.0.0.1:28894"; node app/server.mjs
```

It reads the OpenCode service registration from `~/.config/opencode/service.json`, authenticates server-side, and never sends the password to the browser.

## What is in the app

- **Course:** 37 lessons in 6 modules, starting from "what is a server" and ending with a cross-client capstone and a troubleshooting table.
- **Lesson pages:** why the topic matters, prerequisites, outcomes, numbered steps, what to watch for, a self-check, and official reading links.
- **Glossary:** 58 plain-language terms, searchable and linked from every lesson.
- **Client skins:** TUI, desktop, and VS Code palettes taken from the real clients. Client lessons switch to the matching skin.
- **Coverage map:** every API tag and operation count, with the lesson that teaches it or "catalog only".
- **Docs index:** all 74 official `llms.txt` areas with `taught` / `guided` / `external` / `gap` status.
- **API catalog:** all **207 operations**, every tag, request body, parameters, responses, operation ID, experimental flag, and guide link.
- **API explorer:** read-only GET requests proxied with server authentication.
- **Live events:** server-sent event stream from the OpenCode server.
- **Changelogs:** 18 public V2 changelog files from v2.2.0 to v2.4.6.
- **Feature matrix:** the installed/upstream/version/update map.
- **Guides:** the full Markdown guide library rendered in the app.
- **BYOK keys:** optional panel that forwards a provider API key to your OpenCode server's credential vault (never stored, logged, or echoed by the Lab).
- **Progress:** local JSON progress, per-step checkboxes, reset, and export.

## Safety model

- Browser requests are read-only through `/oc` (GET only).
- Lessons create only `lab-` prefixed sessions, automations, and blobs, and delete them.
- Model-cost lessons require explicit confirmation.
- Reset deletes only `lab-` state, never arbitrary sessions.
- The app binds to `127.0.0.1`.

## Files

| Path | Purpose |
| --- | --- |
| `server.mjs` | Local HTTP server, API proxy, SSE proxy, JSON endpoints |
| `lib/opencode.mjs` | Auth, HTTP calls, lab cleanup |
| `lib/catalog.mjs` | OpenAPI catalog, guides, changelogs |
| `lib/curriculum.mjs` | Course modules, explanations, steps, self-checks |
| `lib/glossary.mjs` | Plain-language terms |
| `lib/lesson-defs.mjs` | Lesson definitions shared by the web and desktop apps |
| `lib/lessons.mjs` | Web platform adapter for the lessons |
| `lib/progress.mjs` | Progress persistence, including step checkboxes |
| `public/` | UI (HTML, CSS, ES modules, platform adapter) |
| `.data/progress.json` | Runtime progress (created on first run) |

## Limits

- The TUI, desktop app, and VS Code sidebar cannot be embedded in a web page; they are guided lessons with live server-state checks. The VS Code lesson is source-verified against the read-only extension tree at `D:\_Code\Opencode2 VS Code Extention`; the live sidebar (plus TUI home/lists and desktop home/settings) was pixel-verified on 2026-12-08 via window captures, though deep flows (drawers, permission cards) remain guided-only.
- The installed extension 1.24.9 manifest has 18 commands; the source tree has two Unreleased additions (`cycleAgent`, `focusComposer`) that are not taught as installed.
- Write operations are catalogued and taught in labs, not exposed as arbitrary browser calls.
- The app targets the installed 2.4.6 server. If the server version changes, refresh the docs/catalog first.

The Markdown source of truth remains `docs/opencode-api/`. The app reads its schema, guides, changelogs, and matrix from there.
