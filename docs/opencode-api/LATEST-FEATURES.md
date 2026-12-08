# Latest-feature audit

**Audit time:** `2026-12-08T02:09:54Z`
**Verdict:** The installed CLI/server is on the current public release line (`2.4.5`). The installed and published OpenAPI operation sets are identical (205 operations / 166 paths). All **89 experimental operations** are now covered by guide 10, with gates and side effects recorded in `FEATURE-MATRIX.md`. The remaining gaps are client UI verification and an installed desktop beta that is older than the current desktop build.

## Sources retrieved

| Source | Retrieved | Result |
| --- | --- | --- |
| `https://opencode.ai/docs/llms.txt` | 2026-12-08 | Complete V2 docs index enumerated below |
| `https://opencode.ai/docs/openapi.json` | 2026-12-08 | 205 operations / 579 schemas; SHA-256 `7DC91D38E3EC858A61D5C86E8E95B383E6C0AB4781B4E1EBF79ACEC560B251FF` |
| `https://opencode.ai/docs/build/api/` | 2026-12-08 | States "205 operations and 579 schemas" |
| `https://opencode.ai/docs/build/client/` | 2026-12-08 | `@opencode/client` 2.x API |
| `https://opencode.ai/docs/build/sdk/` | 2026-12-08 | `@opencode/sdk` embedded host |
| `https://opencode.ai/docs/build/sdk/cloudflare/` | 2026-12-08 | `@opencode/sdk/workerd` subpath |
| `https://opencode.ai/docs/cli/`, `/cli/tui/`, `/cli/config/`, `/cli/keybinds/`, `/cli/web/`, `/cli/commands/` | 2026-12-08 | TUI/service/auth behavior |
| `https://opencode.ai/docs/permissions/`, `/migrate-v1/`, `/network/` | 2026-12-08 | Permissions, V1/V2 split, proxy behavior |
| `https://opencode.ai/desktop` and its changelog | 2026-12-08 | Desktop 2.4.5 current; installed beta differs |
| `https://opencode.ai/changelog.xml` | 2026-12-08 | 17 public V2 entries (v2.2.0–v2.4.5); archived in `changelogs/` |
| `https://github.com/anomalyco/opencode-beta/releases` | 2026-12-08 | Beta tags are `v0.0.0-beta-*`; release bodies only `beta`, no feature notes |
| Marketplace `mrakulis.opencode2-vscode-gui` | 2026-12-08 | Version 1.24.9 current; built on `@opencode/client` 2.x |

Live installed evidence: OpenCode 2.4.5, CLI package 2.4.5, server `http://127.0.0.1:28894`, live schema 205 operations / 593 schemas / SHA-256 `D0FC5C624F8726EF67D3CAF047DC704F2F99BD8621D406C52D5B21F442CDCE96`.

## Version comparison

| Component | Installed | Latest upstream | Classification |
| --- | --- | --- | --- |
| OpenCode CLI/server | 2.4.5 | 2.4.5 (`@opencode/cli`) | installed-verified, current |
| `@opencode/client` | not installed | 2.4.5 | upstream-not-installed |
| `@opencode/sdk` | not installed | 2.4.5 | upstream-not-installed |
| `@opencode/sdk/workerd` | not installed | subpath of 2.4.5 | upstream-not-installed |
| V1 `@opencode-ai/sdk` | 1.17.3 | 1.19.6 | changed (V1 line; not a V2 client) |
| VS Code sidebar | 1.24.9 | 1.24.9 | installed-verified, current |
| Desktop app | 0.0.0-beta-19723 | 2.4.5 | upstream-not-installed (different release line) |
| Installed OpenAPI | 205 ops / 593 schemas | 205 ops / 579 schemas | same operations; generated alias-name differences |

## Complete API surface classification

All 205 installed operations are **installed-verified** in the sense that they are present in the live schema. "Exercised" marks the subset called during this capture.

| Tag | Ops | Classification | Notes |
| --- | ---: | --- | --- |
| `server`, `location` | 5 | installed-verified, exercised | `/api/info`, `/api/location` |
| `session` | 44 | installed-verified, partly exercised | create/get/list/prompt/message/inbox/delete exercised |
| `event` | 1 | installed-verified, exercised | SSE, filters, disconnect semantics |
| `permission` | 8 | installed-verified, schema-read | reply contract verified from schema/docs |
| `form` | 1 | installed-verified, schema-read | detail/reply contracts |
| `agent` | 2 | installed-verified, exercised | 7 agents listed |
| `model` | 2 | installed-verified, exercised | default model read |
| `provider` | 2 | installed-verified, schema-read | |
| `credential` | 5 | installed-verified, schema-read | no secret values read |
| `integration` | 12 | installed-verified, schema-read | |
| `config` | 3 | installed-verified, exercised | effective config read |
| `command` | 1 | installed-verified, exercised | 5 commands |
| `skill` | 1 | installed-verified, exercised | 77 skills |
| `plugin` | 4 | installed-verified, exercised | 106 plugins |
| `filesystem`, `vcs`, `worktree`, `reference`, `shell`, `pty`, `persistentPty` | 40 | installed-verified, not exercised | available; out of introductory scope |
| `experimental` | 47 | installed-verified, partly exercised | automation CRUD, blobs, jobs, push, artifacts 403, machines 403; guide 10 |
| `generate`, `voice`, `websearch`, `usage`, `flag`, `debug`, `migration`, `rpc`, `mcp`, `project` | 27 | installed-verified, partly exercised | text generation and voice models exercised; guide 10 |

**Experimental coverage:** 89 operations are under `/api/experimental/` or tagged `experimental`/`voice`, spanning the `session`, `generate`, `voice`, `integration`, `mcp`, `filesystem`, `persistentPty`, `config`, `migration`, `usage`, `flag`, and `experimental` tags. They are grouped and exercised in guide 10; the per-group version/status is in `FEATURE-MATRIX.md`.

**Operation-set diff:** upstream-only operations: none. Installed-only operations: none. Upstream-only schemas: `Artifact.Visibility`, `Event.VersionEncoded_c3ea984aceae`, `Event.VersionEncoded_c77c5abcb68d` (3). Installed-only schemas: 17 generated alias names such as `Shell.Info_1`, `Session.Message.Native_1`, `Event.VersionEncoded_49`. These are serialization aliases, not documented features.

## Official V2 documentation index (complete enumeration)

**Docs (5):** Intro, Config, Migrate from V1, Enterprise, Troubleshooting.
**Configure (20):** Agents, Models, Skills, Themes, Commands, Plugins, Providers, Web search, Network, Snapshots, Compaction, Formatters, References, Attachments, Tools, MCP servers, Permissions, Policies, Instructions, Warming.
**CLI (10):** Intro, TUI, Settings, Web, Providers, Commands, ACP, Theme, Plugins, Keybinds.
**Build (15):** Intro; Plugins (Overview, Server, TUI, GUI, RPC, Migrate from V1); Client (JavaScript); SDK (Overview, Cloudflare); Effect (Plugins, RPC, Client, SDK); Server (API).
**Console (24):** Intro; Models, Providers, Web search, Go; Workspace (Basics, Members, SSO, SCIM, Budgets, Billing); API (Overview, Models, Inference, Batches, Providers, Usage export); Harnesses (Overview, Claude Code, Codex, Hermes, OpenClaw, Pi, Raycast).
**Total:** 5 + 20 + 10 + 15 + 24 = 74 documentation areas.

**Coverage comparison:** the app's **Docs index** page maps all 74 areas: **13 taught**, **20 guided**, **25 external** (Console/harness/enterprise products, not the installed client), and **16 gaps**. The gaps are explicit: Snapshots, Compaction, Formatters, Policies, Warming, ACP, six plugin-authoring pages, and four Effect pages. They are not claimed as taught. The desktop app is not an llms.txt area; its tutorial sources are https://opencode.ai/desktop and the desktop changelog, while the TUI maps to the CLI/TUI/Settings/Keybinds areas.

## Classifications by area

| Area | Classification | Decision |
| --- | --- | --- |
| API routes (all 33 tags) | installed-verified | Guide 01 index + guide 10 for experimental paths |
| Experimental routes (89) | installed-verified/partly exercised | Guide 10 and `FEATURE-MATRIX.md`; 403/400/404 gates recorded |
| Server auth/pairing/web | installed-verified | Guide 02 updated with Basic auth and remote exposure |
| TUI commands/settings/keybinds | installed-verified for CLI/config; **UNVERIFIED** for visual behavior | Guide 07 cites official keybinds and flags live TUI steps |
| `@opencode/client` usage | upstream-not-installed | Guide 02 says it is absent; no copy-paste V2 import |
| `@opencode/sdk`, `/workerd` | upstream-not-installed | Guide 02 marks it not installed; official source cited |
| Desktop 2.4.5 features (Question UI, parallel tabs, browser) | upstream-not-installed | Guide 08 separates official 2.4.5 from installed beta |
| VS Code sidebar commands/settings | installed-verified in manifest; **UNVERIFIED** UI | Guide 06 labels UI steps |
| Console, Cloudflare hosting, harnesses, enterprise/policies | upstream documentation, not installed client features | Not presented as local behavior; client selection points to the relevant guide |
| `POST /experimental/session/{id}/wait` | **UNVERIFIED / discrepancy** | Documented "returns at once when idle" but live returned 404 on idle; guides 03 and 10 use execution events |
| Artifacts / machines | **gated** | Live 403: `experimental.artifacts` / `experimental.machines`; guide 10 records the gate |
| V1 `@opencode-ai/sdk` `./v2` exports | **UNVERIFIED** | Exports exist locally; not exercised as a V2 client; not recommended |
| Generated schema alias names | changed | No user-facing behavior change; counts differ |

## New / changed / removed features

- **New operations:** none.
- **Removed operations:** none.
- **Changed operations:** none detected in path/method/operation ID.
- **Changed documentation:** official docs now describe `@opencode/client`, `@opencode/sdk`, the Workerd profile, Basic auth with `OPENCODE_PASSWORD`, V2 permissions arrays, one global `cli.json`, and a 2.4.5 desktop Question UI. This refresh added guide 10 (all 89 experimental operations) and `FEATURE-MATRIX.md` (version/status/update map).

## Changelog benchmark

The official V2 changelog archive is now in [`changelogs/`](changelogs/README.md): **17 entries from v2.2.0 through v2.4.5**, converted from `https://opencode.ai/changelog.xml`. The changelog is used as a **feature locator**, not proof of installation: each headline is mapped to a matrix row in [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md#changelog-benchmark-highlights) and must be confirmed against the live schema/client. The pre-v2.2 beta line (`v0.0.0-beta-*`) has no feature release notes, so it is recorded only as the installed desktop baseline.

## Rebuild decision

**Incremental refresh; no full rebuild.** The installed API surface and the published surface match at the operation level. This refresh added a guide and the feature matrix rather than reorganizing the core guide. A future full rebuild is warranted if any of the following changes:

1. A new API tag or a new operation set that does not fit the current capability index.
2. A client (desktop/sidebar/TUI) gains a verified feature that needs its own hands-on guide.
3. A V2 client/SDK becomes installed locally, adding a new example stack.
4. A major auth, permission, or event-contract change.
5. An experimental gate changes (new 403/400/404 or a config key), requiring guide 10 and the matrix to change.
6. A new route is added to an existing tag, requiring a matrix row and, if experimental, an inventory row.

## Validation results

- Live schema exported and parsed; 205 operations / 166 paths / 593 schemas; SHA-256 recorded.
- Installed vs published operation sets compared by method and path: identical; upstream-only schemas limited to three generated names.
- Unauthenticated `/api/info` → 401; Basic auth → 200.
- Guide 04 example executed twice: `execution.started` → `execution.succeeded`, `pong`, inbox count 1, session deleted; service URL unchanged.
- Experimental probes: flags/usage/migration/voice models/stats/export/log/instructions/terminal list; automation create→get→pause→resume→delete; blob create→get→delete; text generation; artifacts/machines 403; client MCP 400.
- Changelog archive: 17 official V2 entries generated from RSS, all v2.2.0–v2.4.5; beta line checked and documented as having no feature bodies.
- Backup restored byte-for-byte; the initial staged-rebuild dry run validated links and a 13-file manifest; the current bundle is 14 Markdown files.
- **Not validated:** TUI interactive UI, VS Code sidebar UI, desktop UI, desktop 2.4.5 behavior, `/wait` idle semantics, image/video/voice generation, artifacts/machines after enabling their gates, spaces, persistent PTY creation, MCP/config writes.

## Confidence and uncertainty

- **High:** installed version, schema hash, operation parity, Basic auth, session/message/event shapes, Node example, experimental read-only endpoints, automation/blob/text-generation labs, extension identity, desktop identity/update source.
- **Medium:** official docs semantics for TUI/desktop UI, because they were not visually inspected; experimental image/video/voice contracts, because they were schema-read only.
- **Low / unresolved:** `/wait` idle behavior; V1 package `./v2` entrypoint behavior; whether the installed beta desktop will ever update to the 2.4.5 line without a channel change; artifacts/machines once enabled; spaces and persistent PTY lifecycle.

This audit is current as of the timestamp above. If `llms.txt` or `openapi.json` cannot be fetched, the affected claims must be marked `UNVERIFIED` and the audit must not be called current.




