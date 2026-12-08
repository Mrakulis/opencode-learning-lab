# OpenCode 2 interactive learning guide

A guide to the OpenCode 2.4.6 API/TUI/server/desktop client, Mrakulis VS Code sidebar, and the 91 experimental API operations in the installed snapshot on this machine. Anything marked installed was captured here on **2026-12-08**. Upstream-only features are labeled and never shown as installed.

## Run the learning app

The interactive app is outside this docs folder at [`../../app`](../../app). Start it with:

```powershell
node app/server.mjs
```

Open `http://127.0.0.1:4173`. It runs a 37-lesson, 6-module course with a 58-term glossary, client-themed skins, live checks, an API catalog/explorer, progress, and cleanup. See [`app/README.md`](../../app/README.md).

> **This is a living document.** Update it with the prompt at the end. Documentation refreshes are authorized; installing or upgrading software is not. Back up first, stage changes, validate, then replace.

## Baseline (installed)

| Component | Installed | Evidence |
| --- | --- | --- |
| CLI / TUI | **2.4.6** | `opencode --version` → `opencode v2.4.6`; `@opencode/cli@2.4.6` |
| Background server | **2.4.6**, `http://127.0.0.1:28894` | `opencode api get /api/info`; `opencode service status` |
| V1 SDK | **1.17.3** | `~/.config/opencode/node_modules/@opencode-ai/sdk/package.json` |
| V2 client `@opencode/client` | **not installed** (upstream 2.4.6) | absent from global and config `node_modules` |
| V2 SDK `@opencode/sdk` | **not installed** (upstream 2.4.6) | absent locally; `/workerd` documented upstream |
| VS Code sidebar | **1.24.9** | `mrakulis.opencode2-vscode-gui@1.24.9` |
| Desktop app | **2.4.6** (stable; updated 2026-12-08 from beta) | `OpenCode.exe` file version 2.4.6; bundled CLI `opencode v2.4.6`; stable `latest` channel (see guide 08) |
| OpenAPI snapshot | 207 operations / 168 paths / 612 schemas | `docs/opencode-api/openapi.json` |
| OpenAPI SHA-256 | `3A77FEEFCF158F87FD43973E29622A060057BB5052C133E10E4F2561FD0A6490` | `Get-FileHash` |
| Official published schema | 209 operations / 601 schemas, SHA-256 `9365555D5BB7E480062FD28A0565688F0EF421A1706FC36C159BA10C22B10971` (2.4.6; initial capture was 205 operations / 579 schemas) | `https://opencode.ai/docs/openapi.json` |
| Last verified (UTC) | 2026-12-08 (verification completion pass; backup `2026-12-08T205912Z`) | labs re-run + window captures; see REFRESH-HISTORY |
| Feature matrix | [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md) | 33 core tags / 91 experimental operations / client matrix |
| Changelog archive | [`changelogs/`](changelogs/README.md) | 18 public V2 entries (v2.2.0–v2.4.6; all clients at 2.4.6) + beta note |

At initial capture the installed and published operation sets matched (schema-name counts differed only by generated alias suffixes). The published schema has since been republished as 2.4.6 (209 operations): the 2 session-context operations are now in the installed snapshot (207 operations); the 2 MCP-app operations remain **published-only** (the installed server does not expose them). Details and the full audit are in [`LATEST-FEATURES.md`](LATEST-FEATURES.md). All 91 installed experimental operations are covered in [`10-experimental-features.md`](10-experimental-features.md), and [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md) records what is installed, first captured, and where to re-check it. The guide bundle has **14 Markdown files** (guides 01–10 plus README, `REFRESH-HISTORY.md`, `LATEST-FEATURES.md`, and `FEATURE-MATRIX.md`); [`changelogs/`](changelogs/README.md) adds 18 version files, a beta note, and a gap note.

**Desktop service note:** while the stable desktop app runs, the shared service may be served by its bundled CLI (2.4.6) on the same port/database; otherwise the PATH CLI (2.4.6) serves it — same version either way since the 2026-12-08 upgrade (before the upgrade, `/api/info` flipped between 2.4.6 with the desktop running and 2.4.5 after it closed). Guide facts target the 2.4.6 API surface.

**Blocker:** if `opencode api get /api/info` does not return `"version":"2.4.6"`, stop. These instructions are tied to this baseline; capture a new one instead of substituting a remote schema or another release.

## Prerequisites and safe lab

- **OS evidence:** Windows (this capture). The API is platform-neutral; the default service port differs (28894 on Windows, 49374 on macOS/Linux/WSL).
- **CLI:** `opencode` 2.4.6 already installed. Do not install or upgrade it to follow this guide.
- **Provider/account:** model turns need provider credentials stored by the server (`opencode auth list`). A tiny turn on the default model costs a fraction of a cent; every cost-free exercise is marked.
- **Node:** Node 22+ for the Node example (`node --version` was `v22.20.0`).
- **Safe lab:** create `%LOCALAPPDATA%\Temp\opencode-api-lab`. Never point test sessions at a real project or home directory.
- **No secrets:** never paste `service.json`, `opencode service get env`, auth exports, prompts, or private file contents into an issue, screenshot, or another model.
- **Clients:** TUI home/session-list/palette, VS Code sidebar, and desktop home/settings were pixel-verified on 2026-12-08; deeper flows (drawers, permission cards, browser/diff panes) remain marked `UNVERIFIED`; every guide has an API read-only alternative.

## Choose a client

| If you want… | Use | Start with |
| --- | --- | --- |
| Automate or integrate | HTTP API + `opencode api` | 02, 03, 04 |
| Keyboard-first coding | TUI | 07 |
| Visual review with diffs in the editor | VS Code sidebar (Mrakulis) | 06 |
| Multi-agent desktop workflow | Desktop app | 08 |
| A browser or phone | `opencode pair` links / companion | 02, 06 |
| End-to-end proof | All available clients | 09 |
| Experimental APIs and gates | HTTP API + guide 10 | 10 |

Do not assume feature parity between clients. A feature's presence in one client is not evidence for another.

## Reading order (ten lines)

1. [01. Architecture](01-architecture.md): server ownership, data flow, capability index.
2. [02. Versions, auth, isolation](02-version-and-auth.md): V1/V2 matrix, Basic auth, binding, locations.
3. [03. Sessions and events](03-sessions-and-events.md): lifecycle, message shape, subscribe-before-send, completion.
4. [04. Examples](04-examples.md): the tested Node script and `opencode api`.
5. [05. Operations](05-operations-and-troubleshooting.md): CI checklist and symptom table.
6. [06. VS Code sidebar](06-vscode-sidebar-extension.md): Mrakulis extension identity and workflow.
7. [07. TUI](07-tui.md): launch, keys, settings, server correlation.
8. [08. Desktop](08-desktop-app.md): installed beta, official surface, correlation.
9. [09. Capstone](09-capstone.md): one session across clients, with cleanup.
10. [10. Experimental features](10-experimental-features.md): all 91 installed experimental operations, gates, and safe labs.

Then use [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md) as the version/status/update map.

## Learning progress

- [ ] 01. I can name the server-owned responsibilities and find any tag in the capability index.
- [ ] 02. I authenticated with Basic auth and explained the schema's missing security declaration.
- [ ] 03. I created a session, used `resume:false`, and read `content[]` instead of `parts[]`.
- [ ] 04. I ran the Node example twice and saw `pong` and a clean delete.
- [ ] 05. I reproduced the 401 and the comma-`types` 400 and can diagnose a stalled approval.
- [ ] 06. I identified the exact extension ID, version, commands, and settings.
- [ ] 07. I know the leader key, session keys, and where `cli.json` lives.
- [ ] 08. I know the installed desktop build (stable 2.4.6) and its separate client version.
- [ ] 09. I observed one session across available clients and cleaned it up.
- [ ] 10. I can name all 91 installed experimental operations by group, run the safe labs, and explain the 403/400 gates.
- [ ] Matrix: I can use `FEATURE-MATRIX.md` to find where to re-check a feature on the next update.
- [ ] Changelog: I can map a changelog headline from `changelogs/` to a matrix row and say whether it is installed, gated, or only documented.

## Glossary

| Term | Meaning here |
| --- | --- |
| **Location** | A directory the server serves; sessions are bound to one. |
| **Project** | A Git repository or standalone directory grouping locations/worktrees. |
| **Session** | Server-side conversation with `ses_…` ID, messages, cost, and status. |
| **Inbox** | Inputs queued for a session but not yet delivered (`resume:false` adds one). |
| **Execution** | One agent run; `session.execution.*` events mark its boundaries. |
| **Permission** | An `allow`/`deny`/`ask` rule; an `ask` pauses the run. |
| **Form** | A structured question the agent asks a client. |
| **SSE** | Server-sent events used by `GET /api/event`. |
| **V1 / V2** | `@opencode-ai/sdk` (V1) versus `@opencode/client` / `@opencode/sdk` (V2). |
| **Shared service** | The background server every local client uses by default. |
| **Standalone** | A private server (`opencode --standalone` or `opencode serve`). |

## Visual aids

No raster screenshots are committed in this guide bundle (verification window captures from 2026-12-08 were kept outside `docs/` because they can contain prompts and paths). Every instruction has a text equivalent (command, JSON shape, or key sequence). If images are added later, name them with client and version (for example `tui-2.4.6-session-list.png`), redact prompts/paths/tokens, and provide alt text plus the text equivalent here. UI-only steps that were not inspected are marked `UNVERIFIED`.

## Maintenance: backup, restore, refresh, rebuild

- **Backup before every refresh/rebuild:** copy the current Markdown, `changelogs/`, `openapi.json`, and `assets/` to `docs/opencode-api-backups/<UTC>/`. The pre-refresh backup for this update is `docs/opencode-api-backups/2026-12-08T015932Z/`; the validated snapshot is `docs/opencode-api-backups/2026-12-08T020954Z/`; the earlier snapshots are `2026-12-08T020808Z/`, `2026-12-08T015236Z/`, and `2026-12-08T010612Z/`; the 2026-12-08 verification-completion backup is `2026-12-08T205912Z/` and the 2.4.6 baseline-bump backup is `2026-12-08T214215Z/`.
- **Restore:** copy that directory's contents back over `docs/opencode-api/` (or into a temp directory and diff first). No Git is required.
- **Changelog archive:** refresh [`changelogs/`](changelogs/README.md) from `https://opencode.ai/changelog.xml`; add new version files, never rewrite old entries. The beta line has no feature notes; do not infer features from `v0.0.0-beta-*` tags.
- **History:** append every change to [`REFRESH-HISTORY.md`](REFRESH-HISTORY.md); never rewrite old entries.
- **Incremental vs rebuild:** use an incremental edit for a new route or corrected label; use a staged full rebuild when the feature surface or guide structure no longer fits. Build in isolated staging, validate links/examples/exercises, then replace once.
- **Software changes are out of scope.** If a feature requires upgrading OpenCode, a client, the desktop app, or the extension, stop and ask. After approval, recapture the entire baseline before documenting the feature as installed.
- **Scheduled audit (inactive):** an optional monthly job may fetch the official sources and write a report for human review. It must not publish documentation, open ports, or change software. Do not enable it without separate approval. To stage one manually: copy `docs/opencode-api/` to a temp directory, run the update prompt with "write the audit to a staged `LATEST-FEATURES.md` and do not publish," review the diff, then apply it by hand. Do not create a Windows scheduled task or cron entry until you explicitly approve it.

### Update with an agent and latest-feature audit

**Start with [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md):** its "Update check map" is the ordered checklist for the prompt below, including the exact API, docs, package, extension, and desktop sources to diff.

Copy this prompt to an agent after an upgrade or whenever the guide must discover the newest available features. The request authorizes documentation rebuilds, not installed-software changes:

```text
Refresh the interactive OpenCode learning guide in docs/opencode-api/ and audit the newest current official V2 features. Work from evidence, not memory. Rebuild the documentation if necessary.

1. Read docs/opencode-api/README.md, REFRESH-HISTORY.md, LATEST-FEATURES.md, and docs/opencode-api-documentation-plan.md. Before editing, back up all current guide Markdown files, openapi.json, and assets to docs/opencode-api-backups/<UTC>/ and record the intended restore path.
2. Capture the installed baseline before drafting: run opencode --version and opencode api get /api/info; export and parse a fresh live /openapi.json candidate outside the docs directory; inventory @opencode/sdk, @opencode/client, @opencode-ai/sdk, relevant subpath exports/declarations, the mrakulis VS Code extension, TUI help/configuration, and desktop metadata. Record exact versions or not installed.
3. Fetch the complete current official V2 documentation index at https://opencode.ai/docs/llms.txt, the official published OpenAPI schema at https://opencode.ai/docs/openapi.json, and current official sources for relevant clients and the mrakulis extension. Record source URLs and UTC retrieval time. Never substitute these upstream sources for the live installed schema. If upstream sources cannot be checked, mark the affected latest-feature claims UNVERIFIED and do not call the audit current.
4. Diff the complete installed and upstream surfaces: all OpenAPI paths/operations/schemas/tags, installed exports, official documentation areas, TUI commands/keybindings, desktop workflows, extension contributions, and client feature matrices. Update LATEST-FEATURES.md with every discovered feature classified as installed-verified, upstream-not-installed, changed, removed, or UNVERIFIED. Do not limit discovery to previously documented sections.
5. Decide between an incremental refresh and a full documentation rebuild. This request authorizes a full rebuild in isolated staging, including adding, removing, splitting, or reorganizing guides and updating reading orders, file counts, assets, and the implementation plan when the current structure cannot represent the discovered surface. Preserve accurate content where useful, preserve interactive learning, and keep REFRESH-HISTORY.md append-only. Do not overwrite the last-known-good guide before the staged replacement validates.
6. Do not install, upgrade, remove, or rebuild OpenCode, SDKs, TUI, desktop, or extensions under this authorization. If using an upstream-only feature requires a software change, stop and request separate explicit approval. After any approved software change, recapture the entire installed baseline and repeat the audit before documenting the feature as installed.
7. Update all affected routes, payloads, types, auth rules, examples, troubleshooting rows, capability matrices, prerequisites, client-selection guidance, glossary entries, TUI/desktop/sidebar instructions, expected observations, self-check answers, capstone steps, and visual aids. Keep V1 and V2 separate and never assume client feature parity. Mark unproven claims UNVERIFIED.
8. Preserve or recreate progressive learning outcomes, safe Try it exercises, observable evidence, collapsible-answer self-checks, cleanup, and the final capstone. Add safe exercises for newly documented capabilities where possible. Redact and version visual assets and provide alt text plus text equivalents.
9. Run both API examples, all safe exercises, and the capstone in reading order, including available UI workflows. Validate the staged file manifest, links, reading order, feature coverage, schema, and backup restore procedure. Do not disable permissions, expose secrets, leave processes running, or claim success for checks that could not run.
10. Only after validation, replace the guide and docs/opencode-api/openapi.json from the validated staged result. Update README versions, schema SHA-256, visual index, and last-verified UTC timestamp. Append the refresh/rebuild to REFRESH-HISTORY.md with old/new versions, changes, validation results, backup path, restore instructions, and remaining uncertainty. Finalize LATEST-FEATURES.md with the audit and rebuild decision.
11. Return a concise report listing installed and upstream versions, new/changed/removed features, whether the guide was incrementally updated or fully rebuilt, files changed, examples/exercises run, backup location, cleanup status, checks not run, and every remaining UNVERIFIED item. Do not claim the guide or feature inventory is current if required verification failed or was skipped.
```

For a shorter request after this prompt has been included in the README, tell the agent: **"Run the Update with an agent and latest-feature audit in `docs/opencode-api/README.md`. Rebuild the documentation in staging if necessary, validate it, preserve a rollback backup, and do not change installed software without my separate approval."**




