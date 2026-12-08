# Refresh history

Append-only. Newest entry last. Each entry records the baseline, sources, validation, backup, restore steps, and remaining uncertainty.

## 2026-12-08T01:06:12Z — Initial guide creation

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
- **Remaining uncertainty:** TUI interactive screen not driven; VS Code sidebar UI not inspected; desktop UI not inspected; installed desktop beta differs from official 2.4.5; `POST /wait` returned 404 despite its “returns at once when idle” description; the V1 `@opencode-ai/sdk@1.17.3` `./v2` entrypoints were listed but not exercised as a V2 client.

## 2026-12-08T01:35:48Z — Experimental-feature lab + feature matrix (incremental refresh)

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
