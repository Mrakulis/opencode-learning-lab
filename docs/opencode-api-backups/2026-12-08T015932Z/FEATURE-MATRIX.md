# Feature matrix and update check map

**Purpose:** answer two questions at a glance: *which features are implemented in the installed build?* and *what should an agent re-check when updating the learning tool?* Markdown is the source of truth; `docs/opencode-api/openapi.json` is the authoritative operation list for the current version.

**Baseline:** OpenCode CLI/server **2.4.5**, schema SHA-256 `D0FC5C624F8726EF67D3CAF047DC704F2F99BD8621D406C52D5B21F442CDCE96`, 205 operations / 166 paths / 593 schemas. Last checked **2026-12-08T01:52:36Z**.

## Legend

| Status | Meaning |
| --- | --- |
| `stable` | Present in 2.4.5 and documented as normal behavior |
| `stable + exp. paths` | Stable tag, but some operations live under `/api/experimental/` |
| `experimental` | Unstable contract; may change or disappear |
| `gated` | Returns 403 until an `experimental.*` config gate is enabled |
| `upstream-only` | In current official sources, not installed here |
| `UNVERIFIED` | Not exercised; do not present as verified |

## Version history

| Date | Build | API surface | Documentation |
| --- | --- | --- | --- |
| 2026-12-08 | 2.4.3 (observed before upgrade) | 159 paths / 195 operations | Not documented; superseded |
| 2026-12-08 | **2.4.5** (installed) | 166 paths / 205 operations / 593 schemas | This guide |
| 2026-12-08 | 2.4.5 (official published) | 166 paths / 205 operations / 579 schemas | Upstream comparison |

**Version column rule:** `First captured` in the tables means “first version in which this guide verified the feature”, not the release that introduced it. Exact introduction versions are `UNVERIFIED` unless a source names them. This keeps future updates honest: add a row when a feature first appears; do not back-date it.

## Core feature matrix (installed API)

| # | Feature / tag | Ops | First captured | Installed | Upstream | Status | Taught in | Re-check source |
| ---: | --- | ---: | --- | --- | --- | --- | --- | --- |
| 1 | `server` | 3 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01, 02 | `openapi` tag `server`; `/docs/build/api` |
| 2 | `location` | 2 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01, 02 | tag `location`; `/docs/build/api` |
| 3 | `agent` | 2 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 02, 03 | tag `agent`; `/docs/agents` |
| 4 | `plugin` | 4 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01, 07 | tag `plugin`; `/docs/plugins` |
| 5 | `session` | 44 | 2.4.5 | 2.4.5 | 2.4.5 | stable + exp. paths (9) | 03, 04, 05, 10 | tag `session`; `/docs/build/api` |
| 6 | `model` | 2 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 02 | tag `model`; `/docs/models` |
| 7 | `generate` | 6 | 2.4.5 | 2.4.5 | 2.4.5 | experimental-only | 10 | tag `generate`; guide 10 |
| 8 | `voice` | 2 | 2.4.5 | 2.4.5 | 2.4.5 | experimental-only | 10 | tag `voice`; guide 10 |
| 9 | `provider` | 2 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 02 | tag `provider`; `/docs/providers` |
| 10 | `integration` | 12 | 2.4.5 | 2.4.5 | 2.4.5 | stable + exp. path (1) | 02, 10 | tag `integration`; `/docs/build/api` |
| 11 | `mcp` | 8 | 2.4.5 | 2.4.5 | 2.4.5 | stable + exp. paths (6) | 01, 10 | tag `mcp`; `/docs/mcp-servers` |
| 12 | `credential` | 5 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 02 | tag `credential`; `/docs/providers` |
| 13 | `project` | 2 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01, 02 | tag `project`; `/docs/config` |
| 14 | `form` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 03, 05 | tag `form`; `/docs/build/api` |
| 15 | `permission` | 8 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 03, 05 | tag `permission`; `/docs/permissions` |
| 16 | `filesystem` | 6 | 2.4.5 | 2.4.5 | 2.4.5 | stable + exp. paths (3) | 01, 10 | tag `filesystem`; guide 10 |
| 17 | `command` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01, 07 | tag `command`; `/docs/commands` |
| 18 | `skill` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01 | tag `skill`; `/docs/skills` |
| 19 | `rpc` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01 | tag `rpc`; `/docs/build/plugins/rpc` |
| 20 | `event` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 03 | tag `event`; `/docs/build/api` |
| 21 | `pty` | 7 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01, 10 (related) | tag `pty`; `/docs/build/api` |
| 22 | `persistentPty` | 11 | 2.4.5 | 2.4.5 | 2.4.5 | experimental-only | 10 | tag `persistentPty`; guide 10 |
| 23 | `shell` | 5 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01 | tag `shell`; `/docs/build/api` |
| 24 | `reference` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01 | tag `reference`; `/docs/references` |
| 25 | `worktree` | 4 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01 | tag `worktree`; `/docs/config` |
| 26 | `vcs` | 6 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01 | tag `vcs`; `/docs/snapshots` |
| 27 | `debug` | 3 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01 | tag `debug`; `/docs/troubleshooting` |
| 28 | `migration` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | experimental-only | 10 | tag `migration`; guide 10 |
| 29 | `websearch` | 2 | 2.4.5 | 2.4.5 | 2.4.5 | stable | 01 | tag `websearch`; `/docs/websearch` |
| 30 | `usage` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | experimental-only | 10 | tag `usage`; guide 10 |
| 31 | `flag` | 1 | 2.4.5 | 2.4.5 | 2.4.5 | experimental-only | 10 | tag `flag`; guide 10 |
| 32 | `config` | 3 | 2.4.5 | 2.4.5 | 2.4.5 | stable + exp. path (1) | 01, 10 | tag `config`; `/docs/config` |
| 33 | `experimental` | 47 | 2.4.5 | 2.4.5 | 2.4.5 | experimental | 10 | tag `experimental`; guide 10 |

**Total:** 205 operations across 33 operation tags.

## Experimental feature matrix

The 89 experimental operations are grouped here; the full operation-ID inventory is in guide 10.

| Group | Ops | First captured | Installed | Status | Gate / caveat | Lab | Re-check |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| Session utilities | 9 | 2.4.5 | 2.4.5 | experimental | `/wait` returned 404; log is SSE | 2 | `tag session`, `/experimental/session` |
| Generation | 6 | 2.4.5 | 2.4.5 | experimental | image/video/decision cost and models | 3 | `tag generate` |
| Voice | 2 | 2.4.5 | 2.4.5 | experimental | live audio/provider setup | 3 | `tag voice` |
| Integrations, MCP, config, flags | 11 | 2.4.5 | 2.4.5 | experimental | config/MCP writes are global side effects | 4 | `/experimental/mcp`, `/client-mcp`, `/config` |
| Filesystem, blobs, media | 12 | 2.4.5 | 2.4.5 | experimental | FS writes/watchers; blob CRUD verified | 5 | `/experimental/fs`, `/blob`, `/media` |
| Automation, jobs, artifacts | 16 | 2.4.5 | 2.4.5 | experimental + gated | artifacts 403 unless `experimental.artifacts` | 6 | `/automation`, `/job`, `/artifacts` |
| Machines, push, spaces | 22 | 2.4.5 | 2.4.5 | experimental + gated | machines 403 unless `experimental.machines`; spaces streams | 7 | `/machine`, `/push`, `/space` |
| Persistent PTY | 11 | 2.4.5 | 2.4.5 | experimental | starts/stops processes; list is safe | 8 | `tag persistentPty` |

## Client feature matrix

Use this only for the exact cell you see; never copy a feature across clients.

| Capability | API | TUI | Desktop | VS Code sidebar |
| --- | --- | --- | --- | --- |
| Sessions / prompts | verified | docs | **UNVERIFIED** | README/manifest |
| Event streaming / status | verified | docs | **UNVERIFIED** | README |
| Permissions / questions | verified API; UI cards unverified | docs | official 2.4.5 changelog; installed beta **UNVERIFIED** | README |
| Diffs / review | API `vcs/diff` verified | docs | official page; UI **UNVERIFIED** | README |
| Tabs | API sessions | docs | official page; UI **UNVERIFIED** | **UNVERIFIED** |
| Terminal / PTY | verified API | docs | **UNVERIFIED** | README (terminal tab) |
| MCP / providers / plugins | verified API | docs | **UNVERIFIED** | README + manifest settings |
| Voice | experimental API | **UNVERIFIED** | **UNVERIFIED** | README (voice page) |
| Automations / artifacts / push / machines | experimental API | **UNVERIFIED** | **UNVERIFIED** | README mentions scheduled prompts/artifacts |
| Worktrees | verified API | docs | **UNVERIFIED** | README |

Legend: `verified` = locally exercised; `docs` = official V2 docs; `README/manifest` = installed extension's own files; `UNVERIFIED` = not inspected. All cells are checked against the versions in the baseline; a cell's evidence does not transfer to another client or version.

## Update check map

When updating the learning tool, work in this order. Do the backup first (README maintenance).

1. **Record the baseline.** `opencode --version`, `opencode api get /api/info`, `opencode service status`.
2. **Diff the live API.** Export a fresh `/openapi.json` outside the docs directory; hash it; diff paths, methods, operation IDs, tags, and schemas against `docs/opencode-api/openapi.json`. Every new/removed operation gets a matrix row and, if experimental, a guide 10 inventory row.
3. **Diff upstream.** Fetch `https://opencode.ai/docs/llms.txt` and `https://opencode.ai/docs/openapi.json`; compare documentation areas and operation/schema sets. Update `LATEST-FEATURES.md`.
4. **Diff versions.** `npm view @opencode/cli version`, `@opencode/client`, `@opencode/sdk`, `@opencode-ai/sdk`; update the version history and V1/V2 matrix.
5. **Diff clients.** `code --list-extensions --show-versions` plus the extension manifest; desktop executable version, `app-update.yml`, and official desktop page. Update the client matrix.
6. **Diff terminal config.** `opencode --help`, command-specific `--help`, `~/.config/opencode/cli.json`, and the official keybind page. Update guide 07.
7. **Re-run the labs.** Guide 04 example, guide 10 Labs 1–8, and the capstone. Record pass/fail and cleanup.
8. **Update the record.** Add a `FEATURE-MATRIX` change-log row, update `LATEST-FEATURES` classifications, append `REFRESH-HISTORY`, update README baseline/file count/reading order, and back up again after validation.

### What to check per matrix row

| Matrix row | First place to look | If it changed |
| --- | --- | --- |
| Core tag | `openapi.json` tag + `/docs/build/api` | Update guide 01 index and the relevant guide |
| Experimental group | `/api/experimental/...` live read + guide 10 | Update guide 10 inventory, lab, and matrix |
| Client cell | That client's manifest/help/page | Update the client guide; keep `UNVERIFIED` until exercised |
| Version | CLI/package/extension/desktop metadata | Add a version-history row; never rewrite old rows |
| Gate (`403`) | Live call + config docs/schema | Record the exact error and gate name; do not enable it just to pass |
| Exercise | Re-run the lab | Record evidence and cleanup; fix or mark the lab |

## Change log

| Date | Build | Change | Files |
| --- | --- | --- | --- |
| 2026-12-08 | 2.4.3 | Observed before the upgrade; not documented | ledger only |
| 2026-12-08 | 2.4.5 | Initial guide (12 Markdown files) | 01–09, README, history, latest |
| 2026-12-08 | 2.4.5 | Added complete experimental lab and this matrix (14 Markdown files) | 01–10, README, history, latest, matrix |

## Known uncertainties

- Exact introduction version for each feature is not tracked; the matrix records first capture.
- TUI, desktop, and sidebar visuals were not inspected; those cells remain `UNVERIFIED`.
- Artifacts and machines are gated; their live behavior beyond the 403 is `UNVERIFIED`.
- `session.wait` returns 404 on idle here; the documented idle behavior is contradicted.
- Client MCP over plain HTTP returns 400; the WebSocket/client path was not exercised.

