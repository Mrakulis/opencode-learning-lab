# OpenCode Interactive Learning Documentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a concise, interactive OpenCode learning guide whose API, TUI, desktop app, and VS Code sidebar workflows are verified against the exact installation, with an on-request latest-feature audit and a safe full-documentation rebuild path.

**Architecture:** Capture the live CLI/server, OpenAPI schema, installed package types, repository and terminal configuration, `mrakulis` VS Code extension, and desktop app before writing guidance. Treat local evidence as the installed compatibility boundary and current official V2 sources as the upstream comparison, keeping the two explicitly separate. Make every example and available UI workflow pass a live smoke test, build progressive exercises, and allow later agents to regenerate the documentation in isolated staging when incremental edits cannot accommodate newly discovered features.

**Tech Stack:** OpenCode CLI, TUI, desktop app, and live server; installed and official published OpenAPI schemas for separate installed/upstream comparisons; the official V2 documentation index; locally installed TypeScript SDK/client declarations and runtimes; VS Code and the `mrakulis` sidebar extension; Markdown and versioned image assets; PowerShell for verification commands.

**Spec:** The consolidated request is reproduced in **Specification** below; this is the only planning artifact to create now.

## Global Constraints

- Do not draft a route, payload, import, or method signature before Task 1 captures local ground truth.
- Do not rely on memory, blogs, mixed V1/V2 snippets, or the published schema as a substitute for the live schema.
- Mark a route, payload, field, or type `UNVERIFIED` when the live `openapi.json`, installed declarations, or repository code cannot substantiate it; never fill the gap with a plausible alternative.
- Explicitly separate V1 `@opencode-ai/sdk` from V2 `@opencode/sdk` and `@opencode/client`; treat `@opencode/sdk/workerd` as a subpath to verify in package exports, not as an assumed package name.
- Do not install, upgrade, remove, or rebuild OpenCode, SDKs, the desktop app, or extensions merely to make an example pass or to obtain upstream features. A latest-feature request authorizes documentation discovery/rebuild only; changing installed software requires separate explicit approval and a fresh ground-truth capture afterward.
- Do not expose credentials, tokens, auth headers, prompts, or private file contents in captures or documentation.
- Lead every documentation section with its decision or rule, followed by minimal proof: a command, path, symbol, or schema field.
- Explain the cause of each trap in one sentence, including client tool schemas being ignored, orphan processes retaining ports, and unattended runs waiting for approvals.
- Keep examples small, complete, and copy-pasteable: no placeholder imports, invented endpoints, ellipses that hide required logic, or `etc.`
- Make every numbered guide an interactive lesson with 1–3 learning outcomes, a safe **Try it** exercise that builds on earlier guides, the exact evidence the learner should observe, a self-check with a collapsible answer, and cleanup whenever the exercise creates state.
- Make `docs/opencode-api/06-vscode-sidebar-extension.md` a dedicated hands-on section for the VS Code sidebar extension by `mrakulis`; verify its exact extension ID, display name, version, repository, commands, UI labels, and OpenCode compatibility instead of inferring them from the publisher name.
- Make `docs/opencode-api/07-tui.md` and `docs/opencode-api/08-desktop-app.md` dedicated hands-on sections. Verify TUI commands, keybindings, configuration location, and terminal behavior from the installed CLI/config plus current official V2 docs; verify desktop installation, version, UI labels, update source, and workflows from the installed app plus official sources.
- Never guess a keybinding, command ID, desktop executable, menu label, or client feature. If the TUI or desktop app cannot be exercised locally, distinguish official-source instructions from locally tested behavior and mark the latter `UNVERIFIED`.
- Keep API and UI exercises non-destructive: use disposable sessions/workspaces where supported, never require disabling safety controls, and provide a read-only predict-and-verify alternative when a safe live action is unavailable.
- Cover the installed API's current feature surface and the current TUI/desktop/sidebar capabilities discovered during reconnaissance, not only sessions. Map each capability to a guide section or identify it as intentionally out of scope without calling it unsupported or assuming feature parity between clients.
- Treat the guide as a living document: `README.md` must contain the copy-paste **Agent refresh and latest-feature prompt** from this plan, a last-verified UTC timestamp, and enough schema/version provenance for a later agent to detect exactly what changed.
- Before every refresh or rebuild, create a timestamped backup under `docs/opencode-api-backups/<UTC>/` containing the current Markdown files, pinned schema, and `assets/`; record the backup and restore instructions in `REFRESH-HISTORY.md` before replacing a validated staged rebuild.
- On an explicit newest-features request, enumerate the complete current official V2 documentation index and published schema alongside installed evidence. Classify each feature as `installed-verified`, `upstream-not-installed`, `changed`, `removed`, or `UNVERIFIED`; never present upstream-only functionality as locally available.
- A newest-features request authorizes incremental updates or a full documentation rebuild, including new/reorganized guides when required. Build full replacements in isolated staging, validate them first, and never preserve the original guide count at the expense of feature coverage.
- Keep `REFRESH-HISTORY.md` append-only and `LATEST-FEATURES.md` current for the most recent audit. Include source URLs, comparison timestamps, installed/upstream versions, feature classifications, validation results, and uncertainty in every audit.
- Include learner prerequisites, a safe lab setup, a client-selection guide, a glossary, a final capstone, and versioned/redacted visual aids with alt text and text equivalents. Optional scheduled audits may stage a report for human review but must not publish or alter software automatically.
- The workspace is the Git repository `Mrakulis/opencode-learning-lab`. Commit only validated documentation changes; never commit `docs/opencode-api-backups/`, runtime progress (`.data/`), screenshots, or secrets.

## Review Focus

- **Unavailable server, stale baseline, or false latest claim:** readers must get a clear blocker rather than documentation silently sourced from another version; Task 1 verifies initial capture, and Tasks 11–12 require installed/upstream separation, current-source audits, and a stop before editing when required capture fails.
- **Version or client identity drift:** readers must not copy an import, shutdown call, keybinding, command, or UI label from another version or client; Tasks 1, 3, 5, and 7–9 verify package, extension, TUI, and desktop workflows.
- **Event races and approval pauses:** unattended clients must subscribe before submitting work and distinguish idle, permission, and form states; Tasks 4–6 verify event ordering and watchdog guidance against installed schemas.
- **Unsafe exposure, workspace crossover, or irreversible refresh:** readers must understand bind/authentication/workspace rules and retain a rollback path; Tasks 3, 7–9, and 11 verify local evidence, backups, and staged replacement.
- **Passive or incomplete learning:** a sessions-only reference without observable exercises can miss capabilities and leave readers unable to verify their integration; Tasks 2, 7–10, and 12 check feature coverage, hands-on outcomes, self-checks, UI lessons, and the capstone.

---

## Specification

Create the following final deliverables when this plan is executed:

1. `docs/opencode-api/01-architecture.md`: stateful agent-server model, server ownership of configuration/auth/sessions/workspace search/tool execution, absence of a client tool-call loop, and a short ASCII data-flow diagram.
2. `docs/opencode-api/02-version-and-auth.md`: installed version, SDK versus raw HTTP matrix with V1/V2 separation, `auth.*` versus environment configuration, binding/exposure rules, and one-workspace-per-server isolation.
3. `docs/opencode-api/03-sessions-and-events.md`: session lifecycle, `info` plus `parts[]` message shape, `noReply: true` context injection, subscribe-before-send event flow, and completion as session state.
4. `docs/opencode-api/04-examples.md`: one tested example for the installed stack with `try ... finally` server shutdown and one raw `opencode api` example verified against the live schema.
5. `docs/opencode-api/05-operations-and-troubleshooting.md`: unattended/CI checklist and a symptom → cause → fix table covering preconfigured permissions, idle/no-event watchdogs, schema-validated structured output, and schema pinning.
6. `docs/opencode-api/06-vscode-sidebar-extension.md`: a dedicated interactive section for the VS Code sidebar extension by `mrakulis`, with verified installation/identity, connection and workspace behavior, a sidebar learning workflow, and correlation with the underlying session/event concepts.
7. `docs/opencode-api/07-tui.md`: an interactive TUI lesson covering verified launch/navigation commands, sessions, prompts, agents, permissions, diffs, tabs, settings, keybindings, configuration, and server/session correlation without assuming unverified feature availability.
8. `docs/opencode-api/08-desktop-app.md`: an interactive desktop lesson covering verified installation/version, launch, workspace selection, server connection/auth, sessions, permissions, settings, updates, and server/session correlation without assuming parity with the TUI or extension.
9. `docs/opencode-api/09-capstone.md`: a final verified cross-client exercise with observable server state, safe permission/completion handling, self-check, and cleanup.
10. `docs/opencode-api/README.md`: prerequisites and safe lab setup, client-selection guide, glossary, learning progress checklist, visual-aid index, scheduled-audit instructions, a nine-line reading order, exact versions and schema provenance, and copy-paste refresh/latest-feature instructions.
11. `docs/opencode-api/REFRESH-HISTORY.md`: an append-only audit trail with timestamps, old/new versions, schema/API/client changes, validation results, backup paths, restore instructions, and remaining uncertainties.
12. `docs/opencode-api/LATEST-FEATURES.md`: the latest on-request comparison of installed and current official V2/upstream capabilities, with source URLs, feature classifications, rebuild decisions, and explicit not-installed or unverified states.
13. `docs/opencode-api/assets/`: optional versioned and redacted TUI/desktop/VS Code visual aids with alt text, text equivalents, capture dates, and source versions.

Every numbered guide must support interactive learning through progressive outcomes, a hands-on exercise, observable evidence, a self-check, and any necessary cleanup. The requested writing style is decision-first, evidence-backed, concise, and explicit about uncertainty. Initial execution must consider all features in the installed schema/declarations and current clients; every explicit newest-features request must additionally audit the complete current official V2 surface and permit a validated documentation rebuild rather than forcing new capabilities into an outdated structure.

## File Map

- `docs/opencode-api/openapi.json` (created during execution): exact live schema snapshot used for citations, example validation, feature inventory, and pinning guidance.
- `docs/opencode-api/01-architecture.md` (created during execution): ownership boundaries, data flow, and current-capability index.
- `docs/opencode-api/02-version-and-auth.md` (created during execution): compatibility, authentication, exposure, and workspace decisions.
- `docs/opencode-api/03-sessions-and-events.md` (created during execution): lifecycle and event-stream integration contract.
- `docs/opencode-api/04-examples.md` (created during execution): tested SDK/client or raw-runtime example plus raw CLI HTTP example.
- `docs/opencode-api/05-operations-and-troubleshooting.md` (created during execution): unattended operation and diagnosis.
- `docs/opencode-api/06-vscode-sidebar-extension.md` (created during execution): verified `mrakulis` sidebar workflow and interactive UI/API correlation exercise.
- `docs/opencode-api/07-tui.md` (created during execution): verified terminal workflow, keybindings/configuration, and interactive TUI/server correlation exercise.
- `docs/opencode-api/08-desktop-app.md` (created during execution): verified desktop workflow and interactive desktop/server correlation exercise.
- `docs/opencode-api/09-capstone.md` (created during execution): final cross-client integration exercise and cleanup.
- `docs/opencode-api/README.md` (created during execution): prerequisites, lab setup, client-selection guide, glossary, reading order, progress checklist, visual index, scheduled-audit instructions, refresh/latest-feature prompt, and verification baseline.
- `docs/opencode-api/REFRESH-HISTORY.md` (created during execution): append-only refresh/rebuild and rollback ledger.
- `docs/opencode-api/LATEST-FEATURES.md` (created during execution): latest installed-versus-upstream audit and rebuild decision record.
- `docs/opencode-api/assets/` (created as needed): versioned, redacted, accessible visual aids.
- `docs/opencode-api-backups/<UTC>/` (created on each refresh or rebuild): last-known-good Markdown/schema/assets backup used for rollback.
- `docs/opencode-api-documentation-plan.md` (this plan): no guide content is implemented by the planning task.

### Task 1: Capture the Installed Ground Truth

**Files:**
- Create: `docs/opencode-api/openapi.json`
- Inspect: workspace manifests, lockfiles, `opencode.json(c)`, `.opencode/`, relevant global OpenCode and CLI configuration, installed package declarations, the installed VS Code extension manifest, and desktop application metadata

**Interfaces:**
- Consumes: the live `opencode` executable/TUI, discoverable server, local configuration, installed dependency tree, VS Code CLI/extensions, and desktop installation.
- Produces: a parsed local OpenAPI snapshot plus version/source inventories for packages, the `mrakulis` sidebar extension, TUI, and desktop app consumed by later tasks.

- [ ] **Step 1: Record CLI and live-server identity before drafting prose**

Run:
```powershell
opencode --version
opencode api get /api/info
```
Expected: both commands succeed; preserve the exact version and non-sensitive identity fields for `README.md`. If either fails, record the error and stop route/example work rather than substituting a remote schema.

- [ ] **Step 2: Export and parse the exact live schema**

Run:
```powershell
New-Item -ItemType Directory -Force docs/opencode-api | Out-Null
opencode api get /openapi.json > docs/opencode-api/openapi.json
Get-Content -Raw docs/opencode-api/openapi.json | ConvertFrom-Json | Out-Null
Get-FileHash docs/opencode-api/openapi.json -Algorithm SHA256
```
Expected: valid JSON with OpenAPI `paths` and component schemas; record the hash and confirm the snapshot contains no credentials before retaining it.

- [ ] **Step 3: Inventory dependencies, declarations, and configuration**

Search for `package.json`, recognized lockfiles, `opencode.json`, `opencode.jsonc`, and `.opencode/opencode.json(c)`. Inspect only the relevant installed declaration and export files for `@opencode/sdk`, `@opencode/client`, `@opencode-ai/sdk`, and the `@opencode/sdk/workerd` export. Check global configuration only where local server/auth behavior requires it.
Expected: an inventory giving each package's exact version and declaration path, or `not installed`; include discovered agent, permission, auth, bind, and workspace settings without secrets. Do not infer a package version from the CLI version.

- [ ] **Step 4: Identify the VS Code sidebar extension by `mrakulis`**

Run `code --list-extensions --show-versions` and locate the extension whose verified publisher is `mrakulis`; inspect its installed `package.json` for the exact ID, display name, version, repository, contributed commands, views, configuration, and extension dependencies. If VS Code or the extension is not installed, record `not installed` and use only the publisher's official repository or Marketplace entry as an external source, marking local behavior `UNVERIFIED`.
Expected: the extension inventory contains no guessed ID or UI capability and distinguishes installed evidence from publisher documentation.

- [ ] **Step 5: Inventory the installed TUI and desktop app**

Run `opencode --help` and `opencode service status`; inspect the discovered global CLI/TUI configuration and current official V2 CLI/TUI documentation for the installed CLI version. Locate the desktop app through Windows installed-application metadata and inspect its actual package/version and official installation/update source; do not guess its executable name. Record desktop version/source or `not installed`.
Expected: an inventory of verified TUI commands/config/keybinding sources and desktop identity/capability sources, with locally absent or unobservable behavior explicitly identified.

- [ ] **Step 6: Verify that no API or UI claims predate the evidence**

Check that `docs/opencode-api/` contains only `openapi.json` at this point.
Expected: no guide, API example, or UI workflow has been drafted before the preceding checks pass.

### Task 2: Map Architecture and the Complete Current API/Client Surface

**Files:**
- Create: `docs/opencode-api/01-architecture.md`
- Consume: `docs/opencode-api/openapi.json`

**Interfaces:**
- Consumes: Task 1's schema, live server response, installed declarations, and repository configuration.
- Produces: the architecture vocabulary and current-capability index used to assign later topics and detect omissions.

- [ ] **Step 1: Enumerate the installed surface**

Parse every OpenAPI tag, path, method, and operation ID, plus exported client/SDK resources from the installed declarations.
Expected: a complete working list derived from local artifacts, with no route copied from memory. Group related operations but do not drop operations silently.

- [ ] **Step 2: Write the server-ownership rule and ASCII data flow**

Document which responsibilities are server-owned and whether any client tool-call loop exists in the installed API. Draw the client, HTTP/event boundary, server, session state, workspace, and tool execution using only verified relationships.
Expected: each arrow and ownership claim has an adjacent schema, declaration, repository, or live-server proof; an unproven responsibility is labeled `UNVERIFIED`.

- [ ] **Step 3: Add a compact current-capability index**

Map every discovered tag/top-level capability to one of the nine guides or to an explicit `not covered in this introductory guide` entry with a reason. Add a compact TUI/desktop/sidebar capability matrix only for locally or officially verified features, marking unknown parity rather than copying features between clients. Later latest-feature audits may add or reorganize guides instead of retaining this initial count.
Expected: the index represents the whole installed surface and distinguishes `present but out of scope`, `absent`, and `UNVERIFIED`; do not label a feature deprecated, new, or shared by all clients without evidence.

### Task 3: Document Version Selection, Authentication, and Isolation

**Files:**
- Create: `docs/opencode-api/02-version-and-auth.md`
- Consume: Task 1's package/config inventory and `docs/opencode-api/openapi.json`

**Interfaces:**
- Consumes: exact CLI/package versions, installed exports, verified auth settings, and server/workspace evidence.
- Produces: the allowed import matrix and connection/auth rules used by the examples.

- [ ] **Step 1: Write the SDK versus raw HTTP decision matrix**

Include separate rows for V1 `@opencode-ai/sdk`, V2 `@opencode/sdk`, V2 `@opencode/client`, verified subpaths, and raw HTTP/`opencode api`.
Expected: each row states installed version or absence, verified entrypoint, lifecycle model, and when to choose it. No V1 snippet appears as a V2 example.

- [ ] **Step 2: Document auth and exposure from verified fields**

Verify `auth.*`, relevant environment variables, bind defaults, and exposure behavior from installed schema/types/source and effective non-secret configuration.
Expected: every variable and field is spelled exactly as discovered; missing evidence becomes `UNVERIFIED`, not a guessed name or default. Explain why an unauthenticated non-loopback bind is unsafe only if that configuration is supported by the evidence.

- [ ] **Step 3: Prove the workspace isolation rule**

Trace the server/workspace relationship in live responses, installed declarations, or repository code.
Expected: the one-workspace-per-server rule is either demonstrated with a minimal proof or marked `UNVERIFIED`; include the practical multi-workspace consequence without claiming process isolation that was not observed.

### Task 4: Specify Session and Event Integration

**Files:**
- Create: `docs/opencode-api/03-sessions-and-events.md`
- Consume: `docs/opencode-api/openapi.json` and installed declarations

**Interfaces:**
- Consumes: verified session/message/event operation IDs, schemas, and client methods.
- Produces: the exact lifecycle and event sequence implemented by Task 5.

- [ ] **Step 1: Extract session and message contracts**

Locate the actual create/read/send/status operations and the schemas for message `info`, `parts[]`, part discriminators, and `noReply`.
Expected: names, required fields, and nesting match the local schema. If `noReply: true` is absent or has different semantics, say so and mark the requested behavior `UNVERIFIED` rather than forcing it into an example.

- [ ] **Step 2: Extract event and completion contracts**

Identify the live event subscription operation, event envelope, session status/idle representation, permission/form events, and disconnect behavior from local artifacts.
Expected: completion is defined using the verified session state/event, not the arrival of one assistant message. Any unavailable disconnect or status guarantee is labeled `UNVERIFIED`.

- [ ] **Step 3: Write the subscribe-before-send lifecycle**

Give the ordered rule: subscribe and confirm the stream, create or reuse a session, inject context with verified `noReply` semantics where applicable, send work, consume events until session completion, and handle approval/form pauses.
Expected: the ordering explains why subscribing after sending can miss fast events and why waiting only for an assistant message can report completion too early.

### Task 5: Build and Run the Examples

**Files:**
- Create: `docs/opencode-api/04-examples.md`
- Consume: verified interfaces from Tasks 3 and 4

**Interfaces:**
- Consumes: exact installed imports/methods or raw HTTP operations, event ordering, auth setup, and shutdown mechanism.
- Produces: two examples that can be copied without edits other than user-supplied non-secret input.

- [ ] **Step 1: Select the example stack without adding dependencies**

Use the installed V2 SDK/client when present; otherwise use raw HTTP through an already installed runtime and state that no SDK is installed. Use V1 only in the explicitly labeled V1 matrix, never as the primary V2 example.
Expected: imports and signatures resolve from the discovered declarations, and the example exercises session/event behavior from Task 4.

- [ ] **Step 2: Implement managed server lifetime and context injection**

Start or connect using the verified installed lifecycle API. Put work inside `try`, release the server/client resource in `finally`, subscribe before sending, and demonstrate `noReply: true` only if Task 4 verified it.
Expected: no placeholder import or hidden cleanup remains; the explanation states why orphan processes can retain ports and why server-side tools do not require a client tool-call loop.

- [ ] **Step 3: Execute the primary example and verify cleanup**

Run the exact code in a temporary file against the captured installation, then run it a second time.
Expected: both runs complete with the expected session state; no spawned process or listener remains after either run. A pause for permission/form input is treated as a failed unattended example until permissions or input are handled explicitly.

- [ ] **Step 4: Add and execute the raw HTTP example**

Choose a small read or session operation from `openapi.json`, invoke it with `opencode api <method> <path>` and only schema-valid flags/body fields, then paste the verified command into the guide.
Expected: the exact documented command succeeds and its request/response shape matches the local schema; redact sensitive output.

### Task 6: Document Unattended Operations and Troubleshooting

**Files:**
- Create: `docs/opencode-api/05-operations-and-troubleshooting.md`
- Consume: verified permission/form events, lifecycle behavior, example cleanup, and schema snapshot

**Interfaces:**
- Consumes: Task 4's non-idle states, Task 5's cleanup results, and Task 1's schema provenance.
- Produces: the CI checklist and diagnostic table used for release readiness.

- [ ] **Step 1: Write the unattended/CI checklist**

Include preconfigured non-interactive permissions, subscription liveness, an idle/no-event watchdog that distinguishes permission/form pauses from transport failure, structured-output schema validation, bounded retries, cleanup, and pinning the captured `openapi.json` hash/version.
Expected: every checklist item maps to a verified field, command, or observed example behavior; do not claim that prompt wording alone guarantees valid structured output.

- [ ] **Step 2: Write the symptom → cause → fix table**

Cover no events after send, runs stalled on approval/forms, client tool schemas having no effect, port already in use after a failed run, auth/bind failures, workspace mismatch, V1/V2 type errors, and schema drift.
Expected: each row gives a diagnostic signal and a concrete fix; the cause sentence explains the mechanism rather than merely restating the symptom.

### Task 7: Add the Interactive VS Code Sidebar Lesson

**Files:**
- Create: `docs/opencode-api/06-vscode-sidebar-extension.md`
- Consume: Task 1's extension inventory and Task 4's verified session/event contracts

**Interfaces:**
- Consumes: exact extension identity/version, contributed commands and views, verified OpenCode compatibility, and the session/event concepts learned earlier.
- Produces: a hands-on sidebar workflow that lets learners correlate what they see in VS Code with verified server behavior.

- [ ] **Step 1: Establish the extension boundary and compatibility**

Use the installed manifest and publisher's official source to state the exact extension ID, display name, publisher `mrakulis`, version, installation source, and compatible OpenCode/VS Code versions. Distinguish extension UI behavior from the public HTTP/SDK contract; do not present a private extension endpoint as public API.
Expected: every command, view, setting, and compatibility statement has a manifest, source, or live-UI proof; anything not established is labeled `UNVERIFIED`.

- [ ] **Step 2: Write the progressive sidebar lesson**

Give 1–3 learning outcomes, then document how to open the verified sidebar, select the intended workspace, connect or authenticate, and inspect sessions using only verified UI labels and commands. Link each action back to the architecture, auth, or session concept it demonstrates.
Expected: a reader who completed guides `01`–`03` can follow the workflow without guessing which VS Code extension or sidebar to use.

- [ ] **Step 3: Add the UI/API correlation exercise and self-check**

Create a safe **Try it** exercise that performs a verified non-destructive sidebar action, states the exact UI evidence to observe, and correlates that state with a verified API response or event from guide `03`. Include a collapsible-answer self-check and cleanup for any created session or state.
Expected: the learner verifies both the visual result and the underlying server state; if no safe live action is available, use a read-only predict-and-verify exercise instead.

- [ ] **Step 4: Test the documented sidebar workflow when installed**

Follow the final instructions in VS Code with the identified extension version and confirm the contributed commands, labels, workspace selection, observable state, and cleanup. If the extension is not installed, do not install it silently or claim a smoke test; mark the workflow `UNVERIFIED (extension not installed)` and retain only publisher-sourced instructions.
Expected: tested steps match the actual UI, while untested steps are unmistakably labeled rather than presented as verified.

### Task 8: Add the Interactive TUI Lesson

**Files:**
- Create: `docs/opencode-api/07-tui.md`
- Consume: Task 1's TUI inventory and Tasks 3–4's verified configuration/session contracts

**Interfaces:**
- Consumes: installed CLI/TUI version, help output, effective terminal configuration, official V2 command/keybinding references, and shared-server/session evidence.
- Produces: a verified terminal workflow and an exercise connecting TUI state to the same server concepts used by API clients.

- [ ] **Step 1: Verify the TUI command and keybinding surface**

Compare installed `opencode --help`, discovered command-specific help, effective CLI/TUI configuration, current official V2 references, and the running TUI. Record the source for each launch command, command ID, keybinding, settings location, and feature used in the lesson.
Expected: no shortcut or command is copied from memory, an older version, or CLI documentation that conflicts with the installed TUI; conflicts and unobservable behavior are marked `UNVERIFIED`.

- [ ] **Step 2: Write the progressive TUI lesson**

Give 1–3 learning outcomes, then teach launching in the intended workspace, navigating sessions, submitting prompts, selecting agents/models, handling permissions, reviewing diffs, using tabs, and changing settings only where each capability is verified. Explain the relationship between the TUI, terminal-only configuration, project/server configuration, and the shared server.
Expected: a reader can complete a basic TUI workflow and identify which configuration layer and server own each action without assuming every listed feature exists.

- [ ] **Step 3: Add the TUI/server correlation exercise and self-check**

Create a safe **Try it** exercise using a disposable session or read-only navigation flow, with exact terminal evidence to observe and a verified API/event or server-state correlation from guide `03`. Include a collapsible-answer self-check plus exit and cleanup steps.
Expected: the learner can demonstrate that the TUI session is server-backed rather than an isolated terminal-only interaction; no exercise requires destructive edits or suppressed approvals.

- [ ] **Step 4: Test the documented TUI workflow**

Follow the final instructions in an interactive terminal with the captured CLI version and verify every documented command, keybinding, label, observable state, and cleanup step. If the harness cannot drive or inspect the TUI, mark live behavior `UNVERIFIED` instead of claiming a smoke test from help text alone.
Expected: tested instructions match the installed TUI, and untested interactive behavior is clearly distinguished from command/help evidence.

### Task 9: Add the Interactive Desktop App Lesson

**Files:**
- Create: `docs/opencode-api/08-desktop-app.md`
- Consume: Task 1's desktop inventory and Tasks 3–4's verified auth/workspace/session contracts

**Interfaces:**
- Consumes: installed desktop identity/version, official installation/update sources, verified UI workflow, and shared-server/session evidence.
- Produces: a desktop usage lesson and an exercise connecting desktop state to the same server concepts used by the API, TUI, and extension.

- [ ] **Step 1: Verify desktop identity and current UI surface**

Confirm the installed desktop package/version and official installation/update source on this Windows environment. Inspect the running app and current official documentation for each window, menu, command, setting, and workflow used in the lesson; do not infer desktop capabilities from the TUI or VS Code extension.
Expected: the lesson has a precise app/version baseline and source-backed UI labels, with absent installation or version conflicts marked `UNVERIFIED`.

- [ ] **Step 2: Write the progressive desktop lesson**

Give 1–3 learning outcomes, then teach verified installation/launch, workspace selection, server discovery or connection, authentication, session use, permission handling, settings, and updates. Explain which state belongs to the desktop client versus the shared server and identify any verified differences from the TUI/extension.
Expected: a reader can use the desktop app for a basic session without guessing how to connect or assuming cross-client feature parity.

- [ ] **Step 3: Add the desktop/server correlation exercise and self-check**

Create a safe **Try it** exercise that opens a verified workspace/session or performs another non-destructive desktop action, states the exact UI evidence to observe, and correlates it with a verified API response, event, or server-state inspection. Include a collapsible-answer self-check and cleanup.
Expected: the learner verifies both the desktop result and underlying server state; use a read-only predict-and-verify alternative if no safe live action exists.

- [ ] **Step 4: Test the documented desktop workflow when installed**

Follow the final instructions with the identified desktop version and confirm launch, labels, workspace selection, connection/auth, observable state, and cleanup. If the app is not installed or the UI cannot be inspected, do not install it silently or claim a smoke test; mark the workflow `UNVERIFIED (desktop not installed)` or `UNVERIFIED (UI not inspected)` as applicable.
Expected: tested steps match the actual app, while untested steps remain unmistakably labeled.

### Task 10: Add the Capstone and Versioned Visual Aids

**Files:**
- Create: `docs/opencode-api/09-capstone.md`
- Create as needed: `docs/opencode-api/assets/`
- Consume: all verified API and client workflows from Tasks 2–9

**Interfaces:**
- Consumes: verified cross-client session/state relationships, safe lab actions, client versions, and cleanup procedures.
- Produces: an end-to-end learner assessment and an accessible visual-aid index consumed by the README.

- [ ] **Step 1: Design a verified cross-client capstone path**

Select one non-destructive session/workflow that can be observed through the API and each available client without assuming shared visibility. Define the safe test workspace/data, provider or account prerequisites, potential model-cost warning, expected permission/completion states, and a reduced path for unavailable clients.
Expected: every claimed transition is supported by prior local evidence; unverified cross-client behavior is excluded or explicitly labeled rather than presented as a required step.

- [ ] **Step 2: Write the capstone assessment**

Give 1–3 learning outcomes and a progressive **Try it** exercise that creates or selects a safe session, inspects it through the API, reopens or correlates it in available TUI/desktop/sidebar clients, handles a verified permission or completion state, and cleans up. Include exact observations, a collapsible-answer final self-check, and troubleshooting references.
Expected: the learner demonstrates integration knowledge across the guide rather than repeating an isolated copy-paste example.

- [ ] **Step 3: Add accessible, versioned visual aids**

Capture only useful redacted TUI/desktop/VS Code images that can be inspected locally. Record client/version and UTC capture date in the filename or sidecar metadata, provide alt text and a complete text equivalent, and prepare a README visual-aid index. Do not expose prompts, tokens, paths containing private data, or private filenames.
Expected: no instruction depends on an image alone, every image is traceable to a client version, and unavailable visuals do not block the text lesson.

- [ ] **Step 4: Execute the capstone and validate the assets**

Run every available capstone path in reading order, verify expected API/UI evidence and cleanup, and check that screenshots match the documented client versions and text alternatives.
Expected: available paths pass without suppressed approvals or orphaned processes; unavailable paths are labeled `UNVERIFIED` and have a verified read-only alternative.

### Task 11: Publish Maintenance, Latest-Feature Audit, and Rebuild Runbooks

**Files:**
- Create: `docs/opencode-api/README.md`
- Create: `docs/opencode-api/REFRESH-HISTORY.md`
- Create: `docs/opencode-api/LATEST-FEATURES.md`
- Consume: every prior task's versions, sources, lessons, assets, capability matrix, and uncertainties

**Interfaces:**
- Consumes: the complete initial guide and evidence baseline.
- Produces: learner onboarding, versioned history, rollback instructions, scheduled-audit guidance, and an on-request latest-feature/full-rebuild procedure.

- [ ] **Step 1: Write learner onboarding and the exact README baseline**

Add prerequisites and safe lab setup covering provider/account needs, potential model costs, supported terminal/OS evidence, a safe test workspace, non-secret data, and missing-client behavior. Add a client-selection guide, glossary, progress checklist, visual-aid index, and exactly nine numbered reading-order lines for `01` through `09`. End with the exact CLI/TUI, package, extension, and desktop versions or `not installed`, OpenAPI SHA-256, and last-verified UTC timestamp.
Expected: a learner can choose a client and prepare a safe environment without installing anything implicitly, and every baseline value matches Task 1.

- [ ] **Step 2: Seed refresh history, rollback, and scheduled-audit instructions**

Create `REFRESH-HISTORY.md` with the initial versions, schema hash, sources, validation results, and uncertainties. Specify the timestamped `docs/opencode-api-backups/<UTC>/` format, what each backup contains, and exact restore steps for future entries. Add instructions for an optional monthly audit that stages a report for human review; do not activate scheduling or automatic publication without separate user approval.
Expected: every future refresh can be rolled back without Git, history is append-only, and automation cannot silently replace the verified guide or change installed software.

- [ ] **Step 3: Implement the on-request latest-feature audit**

During initial execution and on each explicit newest-features request, fetch the complete current official V2 documentation index at `https://opencode.ai/docs/llms.txt`, the official published OpenAPI schema at `https://opencode.ai/docs/openapi.json`, and current official sources for installed/supported clients and the `mrakulis` extension. Compare them with the live installed schema, declarations, UI evidence, existing capability matrix, and README baseline. Write `LATEST-FEATURES.md` with source URLs, UTC comparison time, old/new versions, and every discovered feature classified as `installed-verified`, `upstream-not-installed`, `changed`, `removed`, or `UNVERIFIED`.
Expected: discovery covers newly added official documentation areas rather than a hardcoded feature list; upstream-only features never appear as installed functionality, and unavailable upstream evidence prevents a `latest` claim.

- [ ] **Step 4: Add the full-documentation rebuild runbook and agent prompt**

Document when to use an incremental refresh versus a staged full rebuild. A newest-features request authorizes rebuilding documentation, adding/reorganizing guides, and updating reading orders/file counts when incremental edits cannot represent the current surface. Require a backup, isolated staging, complete feature inventory, interactive-lesson preservation, full validation, a human-readable change summary, and a single validated replacement step with rollback ready. If obtaining a feature requires upgrading or rebuilding installed software, stop and request separate approval before changing the environment, then recapture ground truth.
Expected: an agent can fulfill a newest-features request even when the documentation must be regenerated, without silently rebuilding software or losing the last known-good guide. Include the complete prompt below in README.

### Task 12: Verify Documentation and Rebuild Readiness

**Files:**
- Verify: all files under `docs/opencode-api/`, the initial backup, and the staged-rebuild test output

**Interfaces:**
- Consumes: every prior task's versions, sources, hashes, examples, capstone, visual aids, history, audit report, rollback runbook, and rebuild runbook.
- Produces: a verified initial learning guide and evidence that later agents can refresh or rebuild it safely.

- [ ] **Step 1: Run structural, source, and interactive-lesson checks**

Confirm the initial set contains twelve Markdown files: guides `01`–`09`, `README.md`, `REFRESH-HISTORY.md`, and `LATEST-FEATURES.md`. Check all local links, the nine-line reading order, prerequisites/lab setup, client-selection guide, glossary, visual index, exact versions, schema hash, UTC timestamps, and source URLs. Check each numbered guide for learning outcomes, a safe **Try it**, observable evidence, a collapsible-answer self-check, and cleanup; validate visual alt text/text equivalents and every `UNVERIFIED` marker.
Expected: no passive guide, placeholder, broken link, missing provenance, inaccessible image-only instruction, invented route/keybinding/UI label, or ambiguous maintenance instruction remains. Later validated rebuilds must recalculate these counts rather than treating twelve as permanent.

- [ ] **Step 2: Test rollback and the staged full-rebuild path without publishing it**

Create the initial timestamped backup, restore it into an isolated temporary directory, and diff the restored content against the source. Perform a full documentation rebuild dry run in isolated staging from captured evidence, including a representative new/reorganized guide manifest, updated reading order, and updated file counts. Do not replace the validated guide during this test; confirm the scheduled-audit instructions remain inactive until separately approved and cannot publish automatically.
Expected: rollback restores the last-known-good content, the rebuild path is executable rather than aspirational, and no hardcoded guide count blocks a future feature area.

- [ ] **Step 3: Re-run compatibility, latest-feature, and learning-path checks**

Execute both API examples, all safe exercises, and the capstone in reading order, including sidebar, TUI, and desktop workflows when installed and inspectable. Compare the final API/client matrices with fresh local evidence and the `LATEST-FEATURES.md` upstream audit; verify feature classifications, source URLs, and the rebuild decision. Scan imports/method names against the V1/V2 boundary.
Expected: available exercises produce their stated evidence and clean up; self-check answers match observed behavior; installed and upstream-only features are separated; every discovered capability is covered or explicitly out of scope; no mixed-version signature, unverified UI claim, or assumed parity is presented as current.

- [ ] **Step 4: Perform the final prose review**

Check that each trap includes its one-sentence cause and that editing has not removed prerequisites, cost/privacy warnings, learning outcomes, expected observations, self-check answers, version qualifiers, uncertainty markers, source URLs, commands, keybindings, UI labels, backup/restore steps, rebuild authorization boundaries, or cleanup requirements.
Expected: the guide remains concise, decision-first, interactive, maintainable, and explicit that documentation may be rebuilt on request while installed software changes require separate approval.

## Reusable Agent Refresh and Latest-Feature Prompt

Copy this instruction to an agent after an upgrade or whenever the guide must discover the newest available features. The request authorizes documentation rebuilds, not installed-software changes:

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

For a shorter request after this prompt has been included in the generated README, tell the agent: **"Run the Update with an agent and latest-feature audit in `docs/opencode-api/README.md`. Rebuild the documentation in staging if necessary, validate it, preserve a rollback backup, and do not change installed software without my separate approval."**
