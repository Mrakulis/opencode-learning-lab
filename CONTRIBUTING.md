# Contributing

Thanks for your interest in the OpenCode Learning Lab. This is an unofficial, community-run teaching project (see the root README for license and affiliation).

## Setup

- Node 22+ for the web app (zero dependencies; no install step).
- A locally installed OpenCode (CLI + shared service running) for live labs.
- Rust stable + Tauri v2 system deps only if you work on `desktop/` (see `desktop/README.md`).

```powershell
node app/server.mjs   # http://127.0.0.1:4173
```

The desktop data under `desktop/ui/data/` is generated. Never edit `desktop/ui/app.js`, `desktop/ui/index.html`, or `desktop/ui/lesson-defs.js` by hand — edit the sources in `app/` and `docs/`, then regenerate:

```powershell
node desktop/scripts/build-data.mjs
```

`desktop/ui/backend.js` and `desktop/ui/platform.js` are hand-maintained desktop adapters; edit those directly when the desktop platform surface changes.

## Before you open a PR

Static checks (no server needed):

```powershell
node --experimental-vm-modules app/test/syntax-check.mjs
node app/test/catalog-parity.mjs
node desktop/scripts/build-data.mjs   # then commit any desktop/ui changes
```

Full end-to-end (needs the app and your OpenCode server running; runs every lesson against disposable `lab-` state and restores your progress file afterwards):

```powershell
node app/test/e2e.mjs                  # model lessons included
$env:E2E_WITH_MODEL = "0"; node app/test/e2e.mjs   # skip model-calling lessons
```

Docs live in `docs/opencode-api/` and are the source of truth; the app renders them. Keep version claims tied to the pinned schema snapshot in that folder, keep historical entries in `REFRESH-HISTORY.md` append-only, and never commit backups (`docs/opencode-api-backups/`), runtime progress (`.data/`), screenshots, or secrets.

## Style

- Guides are decision-first: state the rule, then the minimal proof (command, path, or schema field). Mark anything unproven `UNVERIFIED` instead of guessing.
- Plain words over filler. No em-dashes in prose (periods/commas instead); the verbatim changelog archive and append-only history are exempt.
