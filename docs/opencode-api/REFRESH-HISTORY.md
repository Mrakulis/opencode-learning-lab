# Refresh history

Append-only. Newest entry last. Each entry records the baseline, sources, validation, backup, restore steps, and remaining uncertainty.

## 2026-12-08T01:06:12Z: Initial guide creation

- **Change type:** initial documentation build. No prior guide existed; only `docs/opencode-api-documentation-plan.md`.
- **Installed baseline:** OpenCode CLI/server `2.4.5` (`@opencode/cli@2.4.5`); server `http://127.0.0.1:28894`; V1 `@opencode-ai/sdk@1.17.3`; V2 `@opencode/client` and `@opencode/sdk` not installed; VS Code `mrakulis.opencode2-vscode-gui@1.24.9`; desktop `0.0.0-beta-19723`.
- **Schema:** live `/openapi.json` snapshot, 205 operations / 166 paths / 593 schemas, SHA-256 `D0FC5C624F8726EF67D3CAF047DC704F2F99BD8621D406C52D5B21F442CDCE96`.
- **Upstream sources:** `https://opencode.ai/docs/llms.txt`, `https://opencode.ai/docs/openapi.json` (205 operations / 579 schemas, SHA-256 `7DC91D38E3EC858A61D5C86E8E95B383E6C0AB4781B4E1EBF79ACEC560B251FF`), `https://opencode.ai/docs/build/api/`, `https://opencode.ai/docs/build/client/`, `https://opencode.ai/docs/build/sdk/`, `https://opencode.ai/docs/build/sdk/cloudflare/`, `https://opencode.ai/docs/cli/`, `https://opencode.ai/docs/cli/tui/`, `https://opencode.ai/docs/cli/config/`, `https://opencode.ai/docs/cli/keybinds/`, `https://opencode.ai/docs/cli/web/`, `https://opencode.ai/docs/cli/commands/`, `https://opencode.ai/docs/permissions/`, `https://opencode.ai/docs/migrate-v1/`, `https://opencode.ai/docs/network/`, `https://opencode.ai/desktop`, Marketplace listing for `mrakulis.opencode2-vscode-gui`, retrieved 2026-12-08.
- **Validation performed:**
  - `opencode --version` → `opencode v2.4.5`; `opencode api get /api/info` → version 2.4.5.
  - Live schema exported, parsed, hash recorded; 205 operations confirmed.
  - Unauthenticated `GET /api/info` → 401; Basic `opencode:<service password>` → 200.
  - Node example (guide 04) run twice: `execution.started` → `execution.succeeded`, assistant text `pong`, inbox count 1, session deleted; no new listener; `opencode service status` unchanged.
  - `resume:false` inbox flow verified; `noReply`/`parts` silently ignored; comma-separated event `types` returns 400; `POST /wait` returns 404 for idle sessions.
  - All links and the nine-line reading order checked in guide review.
  - Guide 04's JavaScript block extracted verbatim and executed: `execution.started` → `execution.succeeded`, `pong`, inbox count 1, delete succeeded.
  - Rollback test: backup restored into `%LOCALAPPDATA%\Temp\opencode-rollback-test`; byte-identical SHA-256 comparison passed.
  - Staged-rebuild dry run: copied to `%LOCALAPPDATA%\Temp\opencode-rebuild-stage`, added a representative `10-client-parity.md` manifest, validated links and a 13-file count; not published. Scheduled audit remains inactive.
- **Backup:** `docs/opencode-api-backups/2026-12-08T010612Z/` contains this capture's Markdown, `openapi.json`, and the (empty) `assets/` placeholder.
- **Restore:**
  1. Copy `docs/opencode-api-backups/2026-12-08T010612Z/` into an empty temp directory.
  2. Diff it against `docs/opencode-api/` to confirm the intended rollback target.
  3. Copy the backup contents over `docs/opencode-api/` (or restore only the affected files).
  4. Re-run `opencode api get /api/info` and the guide 04 example to confirm the restored guide still matches the live server.
- **Remaining uncertainty:** TUI interactive screen not driven; VS Code sidebar UI not inspected; desktop UI not inspected; installed desktop beta differs from official 2.4.5; `POST /wait` returned 404 despite its "returns at once when idle" description; the V1 `@opencode-ai/sdk@1.17.3` `./v2` entrypoints were listed but not exercised as a V2 client.

## 2026-12-08T01:35:48Z: Experimental-feature lab + feature matrix (incremental refresh)

- **Change type:** incremental refresh. Added `10-experimental-features.md` (all 89 experimental operations, eight safe labs) and `FEATURE-MATRIX.md` (core/experimental/client matrices, version history, update check map). README reading order changed from nine to ten lines; file count from 12 to 14 Markdown files.
- **Installed baseline:** unchanged OpenCode CLI/server 2.4.5; live schema 205 operations / 166 paths / 593 schemas; SHA-256 `D0FC5C624F8726EF67D3CAF047DC704F2F99BD8621D406C52D5B21F442CDCE96`.
- **Experimental surface:** 89 operations under `/api/experimental/` or tagged `experimental`/`voice`, grouped into session utilities (9), generation (6), voice (2), integrations/MCP/config/flags (11), filesystem/blobs/media (12), automation/jobs/artifacts (16), machines/push/spaces (22), persistent PTY (11).
- **Validation performed:**
  - Read-only probes: flags, usage limits, migration status, voice models, session stats, export, log, instructions list, terminal list, MCP list, push settings, jobs; all returned documented shapes.
  - Session lab: instruction entry `0 → 1 → 0`; export `info.id` matched; terminal list empty; session deleted.
  - Automation lifecycle: create → get → pause → resume → delete; a shell action without a session correctly returned 400.
  - Blob lifecycle: create zero-byte → get → delete.
  - Text generation: `POST /api/experimental/generate/text` returned `{"data":{"text":"exp"}}`.
  - Gated features: artifacts and machines returned 403; client MCP plain GET returned 400.
  - Review fixes applied: guide 04 now waits for the `server.connected` marker instead of a fixed sleep; session-list examples flatten `location.directory`; guide 05 cleanup search title corrected; guide 01 count command counts operations; guide 08 adds authentication/settings steps.
- **Backup:** `docs/opencode-api-backups/2026-12-08T013548Z/` contains the pre-refresh Markdown, `openapi.json`, and an empty `assets/` placeholder.
- **Restore:** copy the backup into a temp directory, diff against `docs/opencode-api/`, then restore only the files being rolled back. Re-run `opencode api get /api/info` and the guide 04 example.
- **Remaining uncertainty:** TUI/desktop/sidebar UIs not inspected; image/video/voice generation not run; artifacts/machines behavior after enabling gates not run; spaces and persistent PTY creation not run; `session.wait` still returns 404 on idle; client MCP transport path not exercised.
- **Re-check at 2026-12-08T01:40Z:** npm still reports `@opencode/cli`, `@opencode/client`, `@opencode/sdk` 2.4.5 and `@opencode-ai/sdk` 1.19.6; official schema still 166 paths / 579 schemas with SHA-256 `7DC91D38E3EC858A61D5C86E8E95B383E6C0AB4781B4E1EBF79ACEC560B251FF`.
- **Post-validation snapshot:** `docs/opencode-api-backups/2026-12-08T015236Z/` contains the validated 14-file guide and schema for the next rollback.

## 2026-12-08T02:04:38Z: Official V2 changelog archive and benchmark

- **Change type:** incremental documentation refresh. Added `docs/opencode-api/changelogs/` with **17 official V2 changelog files** (v2.2.0–v2.4.5), a generated index, raw RSS source, a beta-line note, and a v2.0/v2.1 gap note. Added a changelog benchmark section to `FEATURE-MATRIX.md` and linked the archive from `README.md` and `LATEST-FEATURES.md`.
- **Answer to the audit question:** the earlier feature matrix used the official docs index, published/live OpenAPI, npm versions, extension manifest, and desktop page. It did **not** systematically use the official changelogs. This refresh adds them as a feature locator and benchmark.
- **Sources:** `https://opencode.ai/changelog.xml` (retrieved 2026-12-08), `https://opencode.ai/changelog` and per-version pages, `https://github.com/anomalyco/opencode/releases`, `https://github.com/anomalyco/opencode-beta/releases`.
- **Coverage finding:** the public V2 changelog starts at **v2.2.0** (2026-10-27); `v2.0.0` and `v2.1.0` pages return 404. The pre-v2.2 beta line uses `v0.0.0-beta-*` tags; the installed desktop `v0.0.0-beta-19723` (2026-09-17) has the release body `beta` and no feature notes. Hundreds of beta builds exist; they are not copied because they contain no changelog.
- **Validation:** 17 files generated with title/date/source/release metadata; content converted from RSS (math formatting is lossy in RSS). Archive links checked. Changelog headlines mapped to matrix rows; no new feature was claimed installed solely from a changelog.
- **Backup:** `docs/opencode-api-backups/2026-12-08T015932Z/` contains the pre-refresh 14-file guide and schema. The previous validated snapshot remains `2026-12-08T015236Z`.
- **Remaining uncertainty:** beta build bodies are empty; exact feature introduction versions remain `UNVERIFIED` unless the changelog names them; changelog claims still require live/client confirmation.
- **Post-validation snapshot:** `docs/opencode-api-backups/2026-12-08T020808Z/` contains the validated guide, `changelogs/` (17 V2 files + beta note), `openapi.json`, and assets placeholder.
- **Final snapshot:** `docs/opencode-api-backups/2026-12-08T020954Z/` contains the validated guide, `changelogs/`, `openapi.json`, and assets placeholder.

## 2026-12-08T02:30:00Z: VS Code sidebar source audit

- **Source:** read-only tree at `D:\_Code\Opencode2 VS Code Extention` version 1.24.9, plus installed `mrakulis.opencode2-vscode-gui@1.24.9`.
- **Finding:** installed manifest has 18 commands and 3 keybindings; the source tree has the same 3 keybindings but 20 commands. `opencode2.cycleAgent` and `opencode2.focusComposer` are Unreleased source-only additions and are not taught as installed.
- **Source-verified layout:** header (Sessions, editable title, Ready/Working/Offline, follow-ups, voice mic, +, Mobile & Companion, `?`), exact `?` menu groups, composer (`/`, `@`, `?`, model/reasoning/permissions tabs), sessions drawer (Recent/Projects/Activity, this folder/all projects, archived), approval Dock keys, status strip, and drawer inventory.
- **Changes:** rewrote `docs/opencode-api/06-vscode-sidebar-extension.md`; updated the app's `vscode` guided lesson, `FEATURE-MATRIX` client cells/update map, and app README.
- **Verification:** source files read only; no source code copied into the guide. Live UI still not driven, so appearance remains `UNVERIFIED (UI not inspected)`. No software installed or upgraded.
