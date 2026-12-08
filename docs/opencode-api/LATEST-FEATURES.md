# Latest-feature audit

**Audit time:** `2026-12-08T02:09:54Z` (initial); verification completion pass 2026-12-08 evening UTC (backup `2026-12-08T205912Z`)
**Verdict:** The installed CLI/server/desktop baseline is `2.4.6` (all clients upgraded/updated 2026-12-08; npm latest is also 2.4.6). The installed schema lists 207 operations; the published schema lists 209 — the 2 MCP-app additions are published-only (installed server returns 404). All **91 installed experimental operations** are covered by guide 10, with gates and side effects recorded in `FEATURE-MATRIX.md`. Verification completion + baseline bump passes (2026-12-08): labs and the guide 04 example re-run on 2.4.6; TUI home re-verified on 2.4.6 (session list/palette pixel-verified on 2.4.5); VS Code sidebar and desktop home/settings pixel-verified; `/wait` rechecked at 204. Remaining gaps are deep GUI flows not driven (drawers, permission cards, browser/diff panes) and unrun gated/costly executions.

## Sources retrieved

| Source | Retrieved | Result |
| --- | --- | --- |
| `https://opencode.ai/docs/llms.txt` | 2026-12-08 | Complete V2 docs index enumerated below |
| `https://opencode.ai/docs/openapi.json` | 2026-12-08 | 209 operations / 601 schemas (2.4.6; initial capture 205/579); SHA-256 `9365555D5BB7E480062FD28A0565688F0EF421A1706FC36C159BA10C22B10971` |
| `https://opencode.ai/docs/build/api/` | 2026-12-08 | States "209 operations" (2.4.6) |
| `https://opencode.ai/docs/build/client/` | 2026-12-08 | `@opencode/client` 2.x API |
| `https://opencode.ai/docs/build/sdk/` | 2026-12-08 | `@opencode/sdk` embedded host |
| `https://opencode.ai/docs/build/sdk/cloudflare/` | 2026-12-08 | `@opencode/sdk/workerd` subpath |
| `https://opencode.ai/docs/cli/`, `/cli/tui/`, `/cli/config/`, `/cli/keybinds/`, `/cli/web/`, `/cli/commands/` | 2026-12-08 | TUI/service/auth behavior |
| `https://opencode.ai/docs/permissions/`, `/migrate-v1/`, `/network/` | 2026-12-08 | Permissions, V1/V2 split, proxy behavior |
| `https://opencode.ai/desktop` and its changelog | 2026-12-08 | Desktop 2.4.6 current; installed stable 2.4.6 (updated from beta) |
| `https://opencode.ai/changelog.xml` | 2026-12-08 | 18 public V2 entries (v2.2.0–v2.4.6); archived in `changelogs/` |
| `https://github.com/anomalyco/opencode-beta/releases` | 2026-12-08 | Beta tags are `v0.0.0-beta-*`; release bodies only `beta`, no feature notes |
| Marketplace `mrakulis.opencode2-vscode-gui` | 2026-12-08 | Version 1.24.9 current; built on `@opencode/client` 2.x |

Live installed evidence: OpenCode 2.4.6, CLI package 2.4.6, server `http://127.0.0.1:28894`, live schema 207 operations / 612 schemas / SHA-256 `3A77FEEFCF158F87FD43973E29622A060057BB5052C133E10E4F2561FD0A6490`. Desktop client: stable 2.4.6 (updated from beta; see guide 08).

## Version comparison

| Component | Installed | Latest upstream | Classification |
| --- | --- | --- | --- |
| OpenCode CLI/server | 2.4.6 | 2.4.6 (`@opencode/cli`) | installed-verified, current |
| `@opencode/client` | not installed | 2.4.6 | upstream-not-installed |
| `@opencode/sdk` | not installed | 2.4.6 | upstream-not-installed |
| `@opencode/sdk/workerd` | not installed | subpath of 2.4.6 | upstream-not-installed |
| V1 `@opencode-ai/sdk` | 1.17.3 | 1.19.6 | changed (V1 line; not a V2 client) |
| VS Code sidebar | 1.24.9 | 1.24.9 | installed-verified, current |
| Desktop app | 2.4.6 (stable) | 2.4.6 | installed-verified, current (updated from beta 2026-12-08) |
| Installed OpenAPI | 207 ops / 612 schemas | 209 ops / 601 schemas | installed subset identical; 2 upstream-only MCP-app ops in published schema (see diff below) |

## Complete API surface classification

All 207 installed operations are **installed-verified** in the sense that they are present in the live schema. "Exercised" marks the subset called during this capture.

| Tag | Ops | Classification | Notes |
| --- | ---: | --- | --- |
| `server`, `location` | 5 | installed-verified, exercised | `/api/info`, `/api/location` |
| `session` | 46 | installed-verified, partly exercised | create/get/list/prompt/message/inbox/delete exercised |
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

**Experimental coverage:** 91 installed operations are under `/api/experimental/` or tagged `experimental`/`voice` (including the 2.4.6 session-context routes; the 2 published MCP-app routes are not installed), spanning the `session`, `generate`, `voice`, `integration`, `mcp`, `filesystem`, `persistentPty`, `config`, `migration`, `usage`, `flag`, and `experimental` tags. They are grouped and exercised in guide 10; the per-group version/status is in `FEATURE-MATRIX.md`.

**Operation-set diff (initial capture):** upstream-only operations: none. Installed-only operations: none. Upstream-only schemas: `Artifact.Visibility`, `Event.VersionEncoded_c3ea984aceae`, `Event.VersionEncoded_c77c5abcb68d` (3). Installed-only schemas: 17 generated alias names such as `Shell.Info_1`, `Session.Message.Native_1`, `Event.VersionEncoded_49`. These are serialization aliases, not documented features. **2026-12-08 evening:** the published schema was republished as 2.4.6 (209 operations / 170 paths / 601 schemas, SHA-256 `9365555D5BB7E480062FD28A0565688F0EF421A1706FC36C159BA10C22B10971`). The installed CLI/server was then upgraded to 2.4.6 (207 operations / 168 paths / 612 schemas, SHA-256 `3A77FEEFCF158F87FD43973E29622A060057BB5052C133E10E4F2561FD0A6490`): the 2 session-context operations are now installed, while the 2 MCP-app operations remain published-only (absent from the installed server schema, verified 404 live). No operation was removed; the 33 tags are unchanged. Schema-name counts still differ by generated aliases (installed 612 vs published 601).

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
| Experimental routes (91 installed; 93 published) | installed-verified/partly exercised | Guide 10 and `FEATURE-MATRIX.md`; 403/400 gates recorded |
| Server auth/pairing/web | installed-verified | Guide 02 updated with Basic auth and remote exposure |
| TUI commands/settings/keybinds | installed-verified for CLI/config; home screen re-verified on 2.4.6, session list/palette pixel-verified on 2.4.5 | Guide 07 cites official keybinds; composer/@/! flows remain doc-sourced |
| `@opencode/client` usage | upstream-not-installed | Guide 02 says it is absent; no copy-paste V2 import |
| `@opencode/sdk`, `/workerd` | upstream-not-installed | Guide 02 marks it not installed; official source cited |
| Desktop features (Question UI, parallel tabs, browser) | installed-verified for home/session-list/settings surfaces (stable 2.4.6 client, pixel-verified 2026-12-08); browser pane and diff commenting not driven | Guide 08 recaptured for stable 2.4.6 (replaces beta 0.0.0-beta-19723); CLI/server upgraded to 2.4.6 same day |
| VS Code sidebar commands/settings | installed-verified in manifest; live sidebar pixel-verified 2026-12-08 (header/feed/composer) | Guide 06; `?` menu groups remain source-verified |
| Console, Cloudflare hosting, harnesses, enterprise/policies | upstream documentation, not installed client features | Not presented as local behavior; client selection points to the relevant guide |
| `POST /experimental/session/{id}/wait` | installed-verified (recheck) | Returned 204 on an idle lab session 2026-12-08, matching docs; first capture's 404 not reproduced — guides 03 and 10 still use execution events |
| Artifacts / machines | **gated** | Live 403: `experimental.artifacts` / `experimental.machines` (both boolean in config schema); guide 10 records the gate |
| V1 `@opencode-ai/sdk` `./v2` exports | installed-verified (structure) | Package 1.17.3 exports `./v2`, `./v2/client`, `./v2/gen/client`, `./v2/server` all resolve to existing files (checked 2026-12-08); not exercised as a V2 client; not recommended |
| Generated schema alias names | changed | No user-facing behavior change; counts differ |

## New / changed / removed features

- **New operations:** none at initial capture; since the 2.4.6 bump the installed snapshot gains the 2 session-context operations (published schema additionally lists 2 MCP-app operations not installed).
- **Removed operations:** none.
- **Changed operations:** none detected in path/method/operation ID for the installed subset.
- **Changed documentation:** official docs now describe `@opencode/client`, `@opencode/sdk`, the Workerd profile, Basic auth with `OPENCODE_PASSWORD`, V2 permissions arrays, one global `cli.json`, and a 2.4.5 desktop Question UI. This refresh added guide 10 (all 91 installed experimental operations at the 2.4.6 bump) and `FEATURE-MATRIX.md` (version/status/update map).

## Changelog benchmark

The official V2 changelog archive is now in [`changelogs/`](changelogs/README.md): **18 entries from v2.2.0 through v2.4.6** (all clients at 2.4.6), converted from `https://opencode.ai/changelog.xml`. The changelog is used as a **feature locator**, not proof of installation: each headline is mapped to a matrix row in [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md#changelog-benchmark-highlights) and must be confirmed against the live schema/client. The pre-v2.2 beta line (`v0.0.0-beta-*`) has no feature release notes; its former installed build (`0.0.0-beta-19723`) was replaced by stable desktop 2.4.6 on 2026-12-08.

## Rebuild decision

**Incremental refresh; no full rebuild.** The installed API surface and the published surface match at the operation level. This refresh added a guide and the feature matrix rather than reorganizing the core guide. A future full rebuild is warranted if any of the following changes:

1. A new API tag or a new operation set that does not fit the current capability index.
2. A client (desktop/sidebar/TUI) gains a verified feature that needs its own hands-on guide.
3. A V2 client/SDK becomes installed locally, adding a new example stack.
4. A major auth, permission, or event-contract change.
5. An experimental gate changes (new 403/400/404 or a config key), requiring guide 10 and the matrix to change.
6. A new route is added to an existing tag, requiring a matrix row and, if experimental, an inventory row.

## Validation results

- Live schema exported and parsed; 207 operations / 168 paths / 612 schemas; SHA-256 `3A77…` recorded (2.4.6 bump; initial capture was 205 / 166 / 593).
- Installed vs published operation sets compared by method and path: installed (207) is a strict subset of published (209); 2 published MCP-app operations are absent from the installed server (live 404); schema-name differences are generated aliases.
- Unauthenticated `/api/info` → 401; Basic auth → 200.
- Guide 04 example executed twice: `execution.started` → `execution.succeeded`, `pong`, inbox count 1, session deleted; service URL unchanged.
- Experimental probes: flags/usage/migration/voice models/stats/export/log/instructions/terminal list; automation create→get→pause→resume→delete; blob create→get→delete; text generation; artifacts/machines 403; client MCP 400.
- Changelog archive: 18 official V2 entries generated from RSS, all v2.2.0–v2.4.6; beta line checked and documented as having no feature bodies.
- Backup restored byte-for-byte; the initial staged-rebuild dry run validated links and a 13-file manifest; the current bundle is 14 Markdown files.
- **Not validated:** deep GUI flows (VS Code drawers/`?` menu contents, desktop browser pane/diff commenting/tab switching/permission cards, TUI composer `@`/`!` sends), image/video/voice generation execution, artifacts/machines after enabling their gates, spaces lifecycle, persistent PTY creation, MCP/config writes. (`/wait` idle semantics resolved on recheck: 204.)

## Confidence and uncertainty

- **High:** installed versions, schema hashes, operation subset parity (installed 207 ⊂ published 209), Basic auth, session/message/event shapes, Node example, experimental read-only endpoints, automation/blob/text-generation labs, extension identity, desktop identity/update source.
- **Medium:** deep TUI/desktop/sidebar flows, because they were not driven (home/lists/settings/sidebar surfaces were pixel-verified); experimental image/video/voice contracts, because they were schema-read only.
- **Low / unresolved:** first-capture `/wait` 404 (not reproduced; recheck 204); V1 package `./v2` entrypoint behavior beyond file existence; artifacts/machines once enabled; spaces introduction version and lifecycle; persistent PTY lifecycle.

This audit is current as of the timestamp above. If `llms.txt` or `openapi.json` cannot be fetched, the affected claims must be marked `UNVERIFIED` and the audit must not be called current.




