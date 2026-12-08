# Feature matrix and update check map

**Purpose:** answer two questions: which features work in the installed build, and what to re-check when updating the learning tool. Markdown is the source of truth; `docs/opencode-api/openapi.json` is the authoritative operation list for the current version.

**Baseline:** OpenCode CLI/server/desktop **2.4.6**, schema SHA-256 `3A77FEEFCF158F87FD43973E29622A060057BB5052C133E10E4F2561FD0A6490`, 207 operations / 168 paths / 612 schemas (installed snapshot; published schema: 209 / 170 / 601 — see changelog notes). Last checked **2026-12-08** (2.4.6 baseline bump; backup `2026-12-08T214215Z`).

## Legend

| Status | Meaning |
| --- | --- |
| `stable` | Present in 2.4.6 and documented as normal behavior |
| `stable + exp. paths` | Stable tag, but some operations live under `/api/experimental/` |
| `experimental` | Unstable contract; may change or disappear |
| `gated` | Returns 403 until an `experimental.*` config gate is enabled |
| `upstream-only` | In current official sources, not installed here |
| `UNVERIFIED` | Not exercised; do not present as verified |

## Version history

| Date | Build | API surface | Documentation |
| --- | --- | --- | --- |
| 2026-09-17 | `v0.0.0-beta-19723` (installed desktop beta) | bundled CLI reports same beta version | [`changelogs/beta/`](changelogs/beta/README.md); no feature body |
| 2026-10-27 | v2.2.0 (first public V2 changelog) | not captured | [`changelogs/v2.2.0.md`](changelogs/v2.2.0.md) |
| 2026-12-08 | 2.4.3 (observed before upgrade) | 159 paths / 195 operations | Not documented; superseded |
| 2026-12-08 | **2.4.5** (installed) | 166 paths / 205 operations / 593 schemas | This guide |
| 2026-12-08 | 2.4.5 (official published) | 166 paths / 205 operations / 579 schemas | Upstream comparison |
| 2026-12-08 | 2.4.6 (desktop client installed; CLI upstream only) | CLI/server surface unchanged (2.4.5 baseline); published schema now 170 paths / 209 operations / 601 schemas | [`changelogs/v2.4.6.md`](changelogs/v2.4.6.md); guide 08 recapture |
| 2026-12-08 | **2.4.6** (installed, all clients) | 168 paths / 207 operations / 612 schemas (installed snapshot) | This guide (baseline bump) |

**Version column rule:** `First captured` means "first version in which this guide verified the feature", not the release that introduced it. `Changelog first seen` is the earliest archived changelog entry that names the feature; it is evidence, not a formal introduction guarantee. This keeps future updates honest: add a row when a feature first appears; do not back-date it.

## Changelog benchmark highlights

The official changelogs are archived in [`changelogs/`](changelogs/README.md) (v2.2.0–v2.4.6; the pre-v2.2 beta line has no feature notes. v2.4.6 installed for all clients). Use this table to locate the feature behind a release headline, then verify it in the live schema/client before changing a matrix row. A changelog claim is **evidence of intent**, not proof that the feature is enabled on this machine.

| Changelog | Headline / claim | Tracked as | Verification note |
| --- | --- | --- | --- |
| v2.4.6 | Audio/video file reading; media recovery; desktop launcher stack + attachment mentions; Go usage windows | core/media, desktop | installed (CLI/server/desktop; MCP-app ops published-only); desktop home/settings pixel-verified |
| v2.4.5 | MCP servers survive dropped connections; new Question UI; run automation now; session.form SDK; blob mime filter; push relays | `mcp`, `form`, `exp.automation`, `exp.blob`, `exp.push`, desktop | API/form/automation/blob surfaces present; desktop home/settings pixel-verified on stable 2.4.6 |
| v2.4.4 | HTTP hook responses; pop-out settings; session-ID deep links; automation policy actions; blob dedup | plugin, desktop, session, `exp.automation`, `exp.blob` | API surfaces present; desktop Settings nav pixel-verified on 2.4.6 |
| v2.4.3 | Desktop Automations; 11 themes; OpenMono; voice/embedding models from config; machine worker behind flag; `@opencode/sdk/workerd` features | `exp.automation`, desktop, `exp.voice`, `exp.machines`, SDK | automation/voice models verified; machines gated 403 |
| v2.4.2 | GPT-6.2 system prompt; Esc returns message; automations survive failure; archived sessions unarchive | core, TUI, `exp.automation` | behavior prose; not a new API route |
| v2.4.1 | macOS 12 session fix; config-only providers; unread `/btw`; model speeds experiment | core, providers, desktop | platform-specific; not exercised |
| v2.4.0 | Built-in desktop browser; automations; `generate_video`; new TUI look; Windows taskbar status | desktop, `exp.automation`, `exp.generate`, TUI | generate schema present; browser/diff UI not driven on 2.4.6 |
| v2.3.2 | GPT-6.2 prompt caching | core/providers | model behavior; no route |
| v2.3.1 | Timed-out shell commands keep running | `shell`/`pty` | not exercised |
| v2.3.0 | Background subagents by default | session/subagent | not exercised |
| v2.2.7 | GitHub Copilot Auto | providers/credential | not exercised |
| v2.2.6 | Shared MCP connections | `mcp` | MCP list verified |
| v2.2.5 | Worktree and shell-mode shortcuts | `worktree`, TUI | documented |
| v2.2.4 | Persistent desktop terminals | `persistentPty`, desktop | list verified; create not run |
| v2.2.3 | Use Claude Code in OpenCode | agent/provider | not exercised |
| v2.2.2 | Image generation by default | `exp.generate` | schema present; not run |
| v2.2.1 | Keep working toward a goal | TUI/agent | not exercised |
| v2.2.0 | Create/install/share desktop plugins (experimental) | plugin/desktop | plugin manifest/list verified |

**Beta numbering:** pre-v2.2 desktop builds use `v0.0.0-beta-*` and have no feature changelog body; the former installed `0.0.0-beta-19723` (replaced by stable 2.4.6 on 2026-12-08) is recorded in [`changelogs/beta/`](changelogs/beta/README.md), not treated as a feature release.

## Core feature matrix (installed API)

| # | Feature / tag | Ops | First captured | Installed | Upstream | Status | Taught in | Re-check source |
| ---: | --- | ---: | --- | --- | --- | --- | --- | --- |
| 1 | `server` | 3 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01, 02 | `openapi` tag `server`; `/docs/build/api` |
| 2 | `location` | 2 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01, 02 | tag `location`; `/docs/build/api` |
| 3 | `agent` | 2 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 02, 03 | tag `agent`; `/docs/agents` |
| 4 | `plugin` | 4 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01, 07 | tag `plugin`; `/docs/plugins` |
| 5 | `session` | 46 | 2.4.5 | 2.4.6 | 2.4.6 | stable + exp. paths (11) | 03, 04, 05, 10 | tag `session`; `/docs/build/api` |
| 6 | `model` | 2 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 02 | tag `model`; `/docs/models` |
| 7 | `generate` | 6 | 2.4.5 | 2.4.6 | 2.4.6 | experimental-only | 10 | tag `generate`; guide 10 |
| 8 | `voice` | 2 | 2.4.5 | 2.4.6 | 2.4.6 | experimental-only | 10 | tag `voice`; guide 10 |
| 9 | `provider` | 2 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 02 | tag `provider`; `/docs/providers` |
| 10 | `integration` | 12 | 2.4.5 | 2.4.6 | 2.4.6 | stable + exp. path (1) | 02, 10 | tag `integration`; `/docs/build/api` |
| 11 | `mcp` | 8 | 2.4.5 | 2.4.6 | 2.4.6 | stable + exp. paths (6) | 01, 10 | tag `mcp`; `/docs/mcp-servers` |
| 12 | `credential` | 5 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 02 | tag `credential`; `/docs/providers` |
| 13 | `project` | 2 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01, 02 | tag `project`; `/docs/config` |
| 14 | `form` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 03, 05 | tag `form`; `/docs/build/api` |
| 15 | `permission` | 8 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 03, 05 | tag `permission`; `/docs/permissions` |
| 16 | `filesystem` | 6 | 2.4.5 | 2.4.6 | 2.4.6 | stable + exp. paths (3) | 01, 10 | tag `filesystem`; guide 10 |
| 17 | `command` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01, 07 | tag `command`; `/docs/commands` |
| 18 | `skill` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01 | tag `skill`; `/docs/skills` |
| 19 | `rpc` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01 | tag `rpc`; `/docs/build/plugins/rpc` |
| 20 | `event` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 03 | tag `event`; `/docs/build/api` |
| 21 | `pty` | 7 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01, 10 (related) | tag `pty`; `/docs/build/api` |
| 22 | `persistentPty` | 11 | 2.4.5 | 2.4.6 | 2.4.6 | experimental-only | 10 | tag `persistentPty`; guide 10 |
| 23 | `shell` | 5 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01 | tag `shell`; `/docs/build/api` |
| 24 | `reference` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01 | tag `reference`; `/docs/references` |
| 25 | `worktree` | 4 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01 | tag `worktree`; `/docs/config` |
| 26 | `vcs` | 6 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01 | tag `vcs`; `/docs/snapshots` |
| 27 | `debug` | 3 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01 | tag `debug`; `/docs/troubleshooting` |
| 28 | `migration` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | experimental-only | 10 | tag `migration`; guide 10 |
| 29 | `websearch` | 2 | 2.4.5 | 2.4.6 | 2.4.6 | stable | 01 | tag `websearch`; `/docs/websearch` |
| 30 | `usage` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | experimental-only | 10 | tag `usage`; guide 10 |
| 31 | `flag` | 1 | 2.4.5 | 2.4.6 | 2.4.6 | experimental-only | 10 | tag `flag`; guide 10 |
| 32 | `config` | 3 | 2.4.5 | 2.4.6 | 2.4.6 | stable + exp. path (1) | 01, 10 | tag `config`; `/docs/config` |
| 33 | `experimental` | 47 | 2.4.5 | 2.4.6 | 2.4.6 | experimental | 10 | tag `experimental`; guide 10 |

**Total:** 207 operations across 33 operation tags.

## Experimental feature matrix

The 91 installed experimental operations are grouped here (the published schema lists 2 more MCP-app operations not in the installed server); the full operation-ID inventory is in guide 10.

| Group | Ops | Changelog first seen | First captured | Installed | Status | Gate / caveat | Lab | Re-check |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- |
| Session utilities | 11 | v2.2.0 (instructions), v2.2.7 (export); stats/log verified on recheck | 2.4.6 | 2.4.6 | experimental | `/wait` returned 204 on idle (recheck 2026-12-08; first capture saw 404); log is SSE | 2 | `tag session`, `/experimental/session` |
| Generation | 6 | v2.2.2 (image), v2.4.0 (video); text/decisions `UNVERIFIED` | 2.4.6 | 2.4.6 | experimental | image/video/decision cost and models | 3 | `tag generate` |
| Voice | 2 | v2.2.0 (desktop voice beta); API `UNVERIFIED` | 2.4.6 | 2.4.6 | experimental | live audio/provider setup | 3 | `tag voice` |
| Integrations, MCP, config, flags | 11 | v2.2.6 (shared MCP); client MCP/config `UNVERIFIED` | 2.4.6 | 2.4.6 | experimental | config/MCP writes are global side effects; published schema adds 2 MCP-app ops not in installed server | 4 | `/experimental/mcp`, `/client-mcp`, `/config` |
| Filesystem, blobs, media | 12 | v2.2.0 (blob storage); fs/write + fs/watch verified on recheck, media `UNVERIFIED` | 2.4.6 | 2.4.6 | experimental | FS write/watch + blob CRUD verified (lab only) | 5 | `/experimental/fs`, `/blob`, `/media` |
| Automation, jobs, artifacts | 16 | v2.2.4 (artifacts), v2.2.6 (jobs), v2.3.1→v2.4.0 (automations) | 2.4.6 | 2.4.6 | experimental + gated | artifacts 403 unless `experimental.artifacts` | 6 | `/automation`, `/job`, `/artifacts` |
| Machines, push, spaces | 22 | v2.4.0 (push), v2.4.3 (machines); spaces `UNVERIFIED` | 2.4.6 | 2.4.6 | experimental + gated | machines 403 unless `experimental.machines`; spaces streams | 7 | `/machine`, `/push`, `/space` |
| Persistent PTY | 11 | v2.2.4 (desktop terminals / SDK update) | 2.4.6 | 2.4.6 | experimental | starts/stops processes; list is safe | 8 | `tag persistentPty` |

## Client feature matrix

Use this only for the exact cell you see; never copy a feature across clients.

| Capability | API | TUI | Desktop | VS Code sidebar |
| --- | --- | --- | --- | --- |
| Sessions / prompts | verified | verified pixels 12-08 | verified pixels (stable 2.4.6) | source + manifest + live pixels |
| Event streaming / status | verified | docs | **UNVERIFIED** | source + live pixels |
| Permissions / questions | verified API; UI cards unverified | docs | stable 2.4.6 installed; permission-card labels **UNVERIFIED** (not driven) | source |
| Diffs / review | API `vcs/diff` verified | docs | stable 2.4.6 installed; diff UI **UNVERIFIED** (not driven) | README |
| Tabs | API sessions | docs | tab bar observed (2.4.6); switching not driven | **UNVERIFIED** |
| Terminal / PTY | verified API | docs | **UNVERIFIED** | source |
| MCP / providers / plugins | verified API | docs | Settings → Extensions observed (2.4.6); MCP UI not driven | source + manifest settings |
| Voice | experimental API | **UNVERIFIED** | **UNVERIFIED** | source (voice page) |
| Automations / artifacts / push / machines | experimental API | **UNVERIFIED** | Automations nav observed (2.4.6 home); CRUD not driven | source + README |
| Worktrees | verified API | docs | Settings → Worktrees observed (2.4.6); flow not driven | source |

Legend: `verified` = locally exercised; `docs` = official V2 docs; `README/manifest` = installed extension's own files; `UNVERIFIED` = not inspected. All cells are checked against the versions in the baseline; a cell's evidence does not transfer to another client or version.

## Update check map

When updating the learning tool, work in this order. Do the backup first (README maintenance).

1. **Record the baseline.** `opencode --version`, `opencode api get /api/info`, `opencode service status`.
2. **Diff the live API.** Export a fresh `/openapi.json` outside the docs directory; hash it; diff paths, methods, operation IDs, tags, and schemas against `docs/opencode-api/openapi.json`. Every new/removed operation gets a matrix row and, if experimental, a guide 10 inventory row.
3. **Diff upstream and changelogs.** Fetch `https://opencode.ai/docs/llms.txt`, `https://opencode.ai/docs/openapi.json`, and `https://opencode.ai/changelog.xml`; add new changelog versions under `changelogs/`, compare release headlines with the matrix, and update `LATEST-FEATURES.md`. The beta line has no feature notes, so never infer features from a beta tag.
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
| 2026-12-08 | 2.4.5 | Added official V2 changelog archive (17 versions) and beta note | `changelogs/` |
| 2026-12-08 | 2.4.6 (desktop) | Desktop updated beta `0.0.0-beta-19723` → stable 2.4.6; added v2.4.6 changelog entry (18 total; CLI/server remain 2.4.5) | `changelogs/v2.4.6.md`, 08 |
| 2026-12-08 | 2.4.5 | Verification completion: `/wait` 204 recheck, stats/log/fs/blob labs re-run, artifacts/machines schema types, TUI/VSCode/desktop pixel verification via window captures | 05, 06, 07, 08, 09, 10, this matrix, LATEST-FEATURES |
| 2026-12-08 | 2.4.6 | Baseline bump: CLI/server upgraded 2.4.5→2.4.6, schema recaptured (207 ops), labs + guide 04 example re-run, TUI home recaptured | 01–10, this matrix, LATEST-FEATURES, READMEs, `openapi.json` |

## Known uncertainties

- Exact introduction version for each feature is not tracked; the matrix records first capture.
- TUI home/session-list/palette, desktop home/settings, and VS Code sidebar header/feed/composer were pixel-verified on 2026-12-08; deeper flows (drawers, permission cards, browser/diff panes) remain `UNVERIFIED`.
- Artifacts and machines are gated (both boolean config keys, schema-verified); their live behavior beyond the 403 is `UNVERIFIED`.
- `session.wait` returned 204 on an idle lab session on recheck (2026-12-08); the first capture's 404 was not reproduced and remains unexplained.
- Client MCP over plain HTTP returns 400; the WebSocket/client path was not exercised.




**VS Code sidebar source note:** the sidebar cells were checked against the supplied read-only source tree at `D:\_Code\Opencode2 VS Code Extention` (version 1.24.9) plus the installed manifest. Source layout/labels are verified and the live sidebar was driven on 2026-12-08 (expanded via `OpenCode: Focus Sidebar`; Working status, tool feed, and composer chips pixel-verified) — the `?` menu drawer contents remain source-verified only. The installed 1.24.9 manifest has 18 commands; the source tree has 20 (two Unreleased commands), so source-only commands remain `UNVERIFIED` for the installed build.
