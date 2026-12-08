# 10. Experimental features: the complete hands-on lab

**Decision:** Treat every `/api/experimental/*` route and every `experimental` or `voice` tag operation as a lab feature, not a production contract. Learn them read-only first, use a disposable session/blob/automation for writes, and record the version and gate in [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md). A 403 or 400 is evidence about a gate, not a broken install.

**Verified:** 2026-12-08 against OpenCode 2.4.6 (labs re-run; originally verified on 2.4.5). The installed API surface has **91 experimental operations** across 21 capability groups, arranged into eight runnable labs. Read-only calls and the session, blob, automation, and text-generation labs below were executed. (The published 2.4.6 schema lists 2 more MCP-app operations that this server does not expose — see Lab 4.)

## Learning outcomes

1. Find every experimental operation and its gate without guessing from the path alone.
2. Run safe read-only labs for status, sessions, generation, MCP, blobs, automation, push, and persistent PTY.
3. Explain why artifacts and machines return 403, why client MCP returns 400, and why `/wait` returns 404 here.
4. Clean up every disposable session, blob, automation, and stream.

## What counts as experimental

An operation is experimental when its path starts with `/api/experimental/`, or its tag is `experimental` or `voice`. That is **91 operations** in the installed snapshot (the published schema lists 2 more MCP-app operations this server does not expose). Some are in "stable" tags (`session`, `mcp`, `filesystem`, `persistentPty`, `config`, `migration`, `usage`, `flag`) because only the path is experimental; the matrix records both.

```powershell
node -e "const j=require('./docs/opencode-api/openapi.json'); const ops=Object.entries(j.paths).flatMap(([p,i])=>Object.entries(i).filter(([m,o])=>['get','post','put','patch','delete'].includes(m)&&(p.includes('/api/experimental/')||(o.tags||[]).some(t=>t==='experimental'||t==='voice'))).map(([m])=>m+' '+p)); console.log(ops.length)"
```

Expected: `91`.

Experimental means:

- The contract may change or disappear without a compatibility promise.
- Some routes are **gated** by configuration and return `403 Forbidden`.
- Some routes create provider cost (generation, voice) or durable state (automation, push registration, spaces).
- Some routes are streams or WebSocket upgrades (`session/log`, `client-mcp`, `browser/tunnel`, `space/subscribe`, persistent PTY connect).
- A 400 can be intentional: a missing transport, name, ticket, or session.

**Never** put an experimental route in an unattended workflow without a matrix row, a permission plan, a watchdog, and a cleanup path.

## Experimental configuration and gates

Experimental behavior also comes from `opencode.json(c)` and the feature-flag endpoint. Only the first four keys are described in the official config page; the gates were discovered from live 403 responses.

| Key / flag | Default / observed | Effect | Evidence |
| --- | --- | --- | --- |
| `experimental.todo` | `false` | Enables the `todowrite` tool | official config docs |
| `experimental.subagent_depth` | `1` | How deeply subagents can start subagents | official config docs |
| `experimental.image_generate.model` | unset | Default image model for `generate_image` | official config docs |
| `experimental.location_idle_timeout` | `"60 minutes"` | Unloads idle project locations; `false` disables | official config docs |
| `experimental.artifacts` | unset | Gates artifact routes; without it, 403 | live `ForbiddenError` |
| `experimental.machines` | unset | Gates machine routes; without it, 403 | live `ForbiddenError` |
| `full_codemode` (feature flag) | `false` on this machine | Returned by `GET /api/experimental/flag` | live |
| `experimental.policies` | deprecated | Use top-level `policies` | official config docs |

Both keys are booleans in the official config schema (`properties.experimental.artifacts` / `.machines`: `{"type":"boolean"}`; fetched 2026-12-08), and live calls return `ForbiddenError` naming the key (machines: "Machines are disabled; enable experimental.machines"). Do not enable either just to run a lesson.

## Lab map

| Lab | Group | Ops | Risk | Verified here |
| --- | --- | ---: | --- | --- |
| 1 | Status: flags, usage, migration, voice models | 4 | read-only | yes |
| 2 | Session utilities: stats, export, log, instructions, terminal list, context usage/raw | 11 | creates one disposable session | yes (re-run 2.4.6) |
| 3 | Generation and voice | 8 | provider cost; audio/provider setup | text generation yes; image/video/voice not run |
| 4 | Integrations, MCP, config | 11 | changes global config/network if written | read-only MCP; writes not run |
| 5 | Filesystem, blobs, media | 12 | writes files/blobs | blob lifecycle yes; FS writes not run |
| 6 | Automation, jobs, artifacts | 16 | schedules work; artifacts gated | automation CRUD yes; artifacts 403 |
| 7 | Machines, push, spaces | 22 | registers devices/syncs state; gated | push read yes; machines 403 |
| 8 | Persistent PTY | 11 | starts/kills terminals | list only |

The operation-by-operation inventory is at the end of this guide.

## Try it: run the labs in order

Each lab is independent except that Labs 2, 6, and 8 create a disposable session. Run them in a terminal in the lab directory and delete what you create.

## Lab 1: Read-only status

```powershell
opencode api get /api/experimental/flag
opencode api get /api/experimental/usage/limits
opencode api get /api/experimental/migration/v1
opencode api get /api/experimental/voice/models
```

Expected evidence from this machine:

- `flag.data.full_codemode` is a boolean (`false` here). This is the only flag returned; do not invent names.
- `usage.data` has `workspace`, `go`, and `budgets`. Do not publish the workspace ID or usage values.
- `migration` returns `{ "status": "completed" }`.
- `voice.models` returns `data.models[]` with `model`, `name`, `engine`, `provider`, `transports[]`, `available`, plus `data.default`. Ten models were listed; availability varies.

No state is created. No cleanup.

## Lab 2: Session utilities (disposable session)

```powershell
$pw = (Get-Content "$HOME\.config\opencode\service.json" -Raw | ConvertFrom-Json).password
$auth = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("opencode:$pw"))
$headers = @{ Authorization = "Basic $auth"; "Content-Type" = "application/json" }
$lab = Join-Path $env:LOCALAPPDATA 'Temp\opencode-api-lab'
New-Item -ItemType Directory -Force $lab | Out-Null

$session = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:28894/api/session -Headers $headers `
  -Body (@{ title = 'docs-exp-session'; location = @{ directory = $lab } } | ConvertTo-Json)
$id = $session.data.id
$project = $session.data.projectID

$stats = Invoke-RestMethod -Uri "http://127.0.0.1:28894/api/experimental/session/stats?project=$project" -Headers $headers
$stats.data.sessions
$stats.data.prompts

$exported = Invoke-RestMethod -Uri "http://127.0.0.1:28894/api/experimental/session/$id/export?sanitize=true" -Headers $headers
$exported.data.info.id
$exported.data.messages.Count

$entries = Invoke-RestMethod -Uri "http://127.0.0.1:28894/api/experimental/session/$id/instructions/entries" -Headers $headers
$entries.data.Count

Invoke-RestMethod -Method Put -Uri "http://127.0.0.1:28894/api/experimental/session/$id/instructions/entries/docs-lab" -Headers $headers `
  -Body (@{ value = @{ note = 'temporary' } } | ConvertTo-Json)

$after = Invoke-RestMethod -Uri "http://127.0.0.1:28894/api/experimental/session/$id/instructions/entries" -Headers $headers
$after.data.Count
$after.data[0].key

Invoke-RestMethod -Method Delete -Uri "http://127.0.0.1:28894/api/experimental/session/$id/instructions/entries/docs-lab" -Headers $headers

$terminals = Invoke-RestMethod -Uri "http://127.0.0.1:28894/api/experimental/session/$id/terminal" -Headers $headers
$terminals.data.Count

Invoke-RestMethod -Method Delete -Uri "http://127.0.0.1:28894/api/session/$id" -Headers $headers
```

Expected evidence: an empty lab session reports a numeric `sessions` value (`0` in a clean lab) for its project; export returns `data.info.id` equal to `$id`; instructions go `0 → 1 → 0` with key `docs-lab`; terminal list is `0`; delete succeeds (204).

`GET /api/experimental/session/{sessionID}/log` is **SSE**, not JSON. Its first frame is `log.synced`; read it with the parser from guide 04. The live probe returned `text/event-stream` and `data: {"type":"log.synced",…}`. Do not use `Invoke-RestMethod` on it.

`POST /api/experimental/session/{sessionID}/wait` returned **204** for an idle lab session on recheck (2026-12-08), matching its "returns at once when idle" description; the first capture observed 404 (not reproduced, cause unknown). Execution events remain the authoritative completion signal (guide 03).

## Lab 3: Generation and voice

### Text generation (verified, low cost)

```powershell
$body = @{ prompt = 'Reply with exactly: exp' } | ConvertTo-Json -Compress
opencode api experimental.generate.text --data $body
```

Expected: `{"data":{"text":"exp"}}`. The request can include `model: { providerID, id }` (both required by `Model.Ref`); omitted, the server default is used. This is a direct model call, not a session, so there is no session to delete. Cost is provider-dependent; use a free/local model if you need zero cost.

### Image, video, and decisions (schema only here)

| Route | Request must include | Result |
| --- | --- | --- |
| `POST /api/experimental/generate/image` | `model`, `prompt`; optional `images`, `n`, `aspect`, `resolution` | `Generate.ImageResult` |
| `POST /api/experimental/generate/video` | `model`, `prompt`; optional `start`, `end`, `references`, `duration`, `aspect`, `resolution`, `sound` | video job |
| `GET /api/experimental/generate/video/{id}` | path `id` | job status/result |
| `POST /api/experimental/generate/decisions` | `model`, `input[]`, `questions[]` | structured decision answers |

Image/video generation needs an image/video model and may cost money. A video is asynchronous: create it, then poll by ID. The legacy `POST /api/experimental/generate` is a deprecated alias for text generation; prefer `/generate/text`.

The session-scoped sibling `POST /api/session/{sessionID}/generate` is not under `/experimental/`, so it is not in the 89 count, but it is the same model-call family: it returns `{ data: { text, tokens, cost } }` and costs a model call. Use guide 03's session and cleanup rules if you try it.

### Voice

`GET /api/experimental/voice/models` is safe. `POST /api/experimental/voice/session` needs `model`, `transport` (`webrtc` with SDP, or `websocket`), and optionally a session object. It opens a live audio transport, may use a provider key, and was **not** run here. The installed extension's voice feature is a separate client (guide 06), not evidence that a voice provider is configured.

## Lab 4: Integrations, MCP, config, flags

```powershell
opencode api get /api/mcp | ConvertFrom-Json |
  ForEach-Object { $_.data | Select-Object name, @{ n = 'status'; e = { $_.status.status } } }

opencode api get "/api/experimental/client-mcp?name=docs"
```

Expected: seven configured MCP servers with statuses such as `connected` or `needs_auth`; the client-MCP call returns **400** because a plain GET is not a client transport (name/ticket/WebSocket are required). That is the contract, not a bug. The published 2.4.6 schema also lists `POST /api/experimental/mcp/{server}/app/resource` and `/app/call`; this server returns 404 for them (upstream-only at this baseline — verified 2026-12-08).

| Route | Effect | Safe lab? |
| --- | --- | --- |
| `PUT/DELETE /api/experimental/mcp/{server}` | Adds/removes an MCP server | Changes config; do not run without approval |
| `POST /api/experimental/mcp/{server}/connect|disconnect` | Changes server connection state | Side effect; skip |
| `POST /api/experimental/client-mcp/token` | Creates a client MCP token | Needs client transport; skip |
| `POST /api/experimental/integration/wellknown` | Adds an integration from a URL | Network + config; skip |
| `PATCH /api/experimental/config` | Updates **global** config (`shell`, `agents.title.model`) | Global side effect; skip |
| `GET /api/experimental/flag`, `usage/limits`, `migration/v1` | Read-only | Lab 1 |

`GET /api/experimental/skill/{skillID}/file/*` reads a skill file; use `GET /api/skill` to find a real skill ID and a relative file path. It is read-only.

## Lab 5: Filesystem, blobs, media

### Blob lifecycle (verified)

```powershell
$blob = opencode api experimental.blob.create --param name=docs-lab.txt | ConvertFrom-Json
$blobID = $blob.data.id
opencode api experimental.blob.get --param blobID=$blobID | ConvertFrom-Json | ForEach-Object { $_.data.name, $_.data.bytes }
opencode api experimental.blob.remove --param blobID=$blobID
```

Expected: `docs-lab.txt`, `0` bytes, then a 204 delete. A created blob with no content is a valid zero-byte file. `GET /api/experimental/blob?sessionID=…` lists blobs; `GET /api/experimental/blob/{blobID}/content` reads content; `PATCH` replaces metadata (up to 100 KB JSON).

### Side-effect routes

| Route | Effect | Safe lab? |
| --- | --- | --- |
| `POST /api/experimental/fs/write` | Writes a file at `path` under `location` | Lab directory only |
| `POST/DELETE /api/experimental/fs/watch` | Adds/removes a filesystem watcher | Do not leave watchers running |
| `GET /api/experimental/media/{hash}` | Reads a media blob | Read-only |
| `GET /api/experimental/browser/tunnel` | Opens a binary stream tunnel | Upgrade; skip |

`fs.write` takes `location` and `path` query parameters and a raw body; it is not a JSON endpoint. `fs.watch` takes `{ "path": "…" }`. Do not point either at a real project for a lesson.

## Lab 6: Automation, jobs, artifacts

### Automation lifecycle (verified)

```powershell
$lab = Join-Path $env:LOCALAPPDATA 'Temp\opencode-api-lab'
$session = opencode api session.create --data (@{ title = 'docs-exp-automation-host'; location = @{ directory = $lab } } | ConvertTo-Json -Compress) | ConvertFrom-Json
$sessionID = $session.data.id

$body = @{
  name = 'docs-exp-automation'
  sessionID = $sessionID
  trigger = @{ type = 'at'; at = 'in 2 hours' }
  action = @{ type = 'shell'; command = 'echo docs-exp' }
} | ConvertTo-Json -Compress
$automation = opencode api experimental.automation.create --data $body | ConvertFrom-Json
$automationID = $automation.data.id
$automation.data.status
$automation.data.nextDueAt

opencode api experimental.automation.get --param automationID=$automationID | ConvertFrom-Json | ForEach-Object { $_.data.name }
opencode api experimental.automation.pause --param automationID=$automationID | ConvertFrom-Json | ForEach-Object { $_.data.status }
opencode api experimental.automation.resume --param automationID=$automationID | ConvertFrom-Json | ForEach-Object { $_.data.status }
opencode api experimental.automation.delete --param automationID=$automationID

opencode api delete /api/session/$sessionID
```

Expected: `active`, a future `nextDueAt`, `docs-exp-automation`, `paused`, `active`, then delete. A shell action **requires a session**; without `sessionID` the create returns `400` "A shell action needs a session". An `at` trigger of `in 2 hours` prevents execution during the lab. Never create an automation with `every`/`cron` just to watch it; delete it before it can run.

Trigger types: `at`, `every`, `cron`, `event`. Actions: `prompt` (needs `to`), `shell`, `code` (Code Mode). Every action has side effects; the lifecycle above is the safe minimum because it is deleted immediately.

### Jobs and artifacts

`GET /api/experimental/job` lists background jobs (`shell`, `subagent`, `image`, `video`, `codemode`); `POST /api/experimental/job/{id}/cancel` cancels one by ID. Read-only listing is safe.

Artifacts are **gated off** here: `GET /api/experimental/artifacts/providers` returns `403 Forbidden` with "Artifacts are disabled; set experimental.artifacts in config". The create body is `{ title, files }` (a map of path→content), optionally `entry`, `provider`, `sessionID`. Do not enable the gate merely to run a lesson; record the 403 in the matrix.

## Lab 7: Machines, push, spaces

```powershell
opencode api get /api/experimental/machine
opencode api get /api/experimental/push
```

Expected: machines returns `403 Forbidden` ("Machines are disabled; enable experimental.machines"); push returns `settings`, `devices`, and `sessions` (usually empty). Push registration needs a callback URL, public key, expiry, platform, and name; do not register a device in a lesson.

| Group | Routes | Contract |
| --- | --- | --- |
| Machines | `link`, `list`, `add`, `remove`, `update`, file `ticket`/`read`/`list` | Gated `experimental.machines`; remote worker management |
| Push | `get`, device `register/update/remove`, session bells, settings | Phone notifications; durable device state |
| Spaces | `write`, `sync`, `subscribe`, `unsubscribe`, `reset` | Revisioned client state; streams; no list route |

Spaces have no read-only "list" call in the schema; do not invent one. `space/subscribe` is a stream and `space/reset` discards revisions.

## Lab 8: Persistent PTY

```powershell
$session = opencode api session.create --data (@{ title = 'docs-exp-pty'; location = @{ directory = $env:LOCALAPPDATA + '\Temp\opencode-api-lab' } } | ConvertTo-Json -Compress) | ConvertFrom-Json
$id = $session.data.id
opencode api experimental.persistentPty.list --param sessionID=$id
opencode api delete /api/session/$id
```

Expected: `{ "data": [] }` when the session has no terminal. A persistent PTY create body needs `args`, `title`, `env`, and optionally `command`, `cwd`, `size`; read it with `snapshot`/`read`, connect with a ticket or WebSocket, and stop it with `shutdown`/`remove`. Creating a terminal runs a process in the lab; do not point it at a shell that modifies real files.

## Self-check

<details>
<summary>Why do artifacts and machines return 403 while flags and usage return 200?</summary>

Artifacts and machines are gated by `experimental.artifacts` and `experimental.machines`; the server returns `ForbiddenError` when the gate is off. Flags, usage, migration, voice models, automations, blobs, jobs, and push settings are enabled in this build.
</details>

<details>
<summary>Why does a plain GET on client MCP return 400?</summary>

Client MCP is a transport attachment, not a normal JSON read. A plain GET lacks the required name/ticket/WebSocket upgrade. The 400 "Missing key at [\"name\"]" is the schema telling you the request shape is incomplete.
</details>

<details>
<summary>Why is <code>session.wait</code> not used for completion?</summary>

It returned 204 for an idle lab session on recheck (2026-12-08), matching its description; the first capture's 404 was not reproduced. `session.execution.succeeded` / `.failed` / `.interrupted` is the verified completion signal.
</details>

<details>
<summary>What makes the automation lab safe?</summary>

It uses a disposable session, an `at` trigger two hours in the future, and deletes the automation immediately. A shell action without a session fails with 400; a recurring trigger could run unattended.
</details>

<details>
<summary>Which experimental routes should never be run in a lesson?</summary>

Config/MCP/integration writes, filesystem writes/watchers, device registration, space reset, persistent PTY creation, image/video/voice generation without a cost plan, and any automation that is not deleted before its trigger. The matrix marks these as side-effect or gated.
</details>

## Cleanup

Delete anything you created:

```powershell
# Sessions by title (repeat for docs-exp-automation-host and docs-exp-pty)
$id = (opencode api get "/api/session?search=docs-exp-session" | ConvertFrom-Json).data[0].id
opencode api delete /api/session/$id
```

Automations: delete by `automationID` printed by the create call. Blobs: delete by `blobID`. Stop streams with their `AbortController`. Leave the shared service running. No cleanup is needed for the read-only labs.

## Complete experimental operation inventory
### Session utilities (11 operations)

| Operation | ID | Notes |
| --- | --- | --- |
| `GET /api/experimental/session/stats` | `experimental.session.stats` | params: from:query,to:query,project:query,timezone:query,tools:query \|
| `POST /api/experimental/session/import` | `experimental.session.import` | body: info:Session.Info, messages:array, location:Location.PublicRef\|null \|
| `GET /api/experimental/session/{sessionID}/export` | `experimental.session.export` | params: sessionID:path,sanitize:query \|
| `POST /api/experimental/session/{sessionID}/skill` | `experimental.session.skill` | body: id:Skill.ID, resume:boolean\|null \|
| `POST /api/experimental/session/{sessionID}/wait` | `experimental.session.wait` | params: sessionID:path; side effect \|
| `GET /api/experimental/session/{sessionID}/instructions/entries` | `experimental.session.instructions.entry.list` | params: sessionID:path \|
| `PUT /api/experimental/session/{sessionID}/instructions/entries/{key}` | `experimental.session.instructions.entry.put` | body: value:? \|
| `DELETE /api/experimental/session/{sessionID}/instructions/entries/{key}` | `experimental.session.instructions.entry.remove` | params: sessionID:path,key:path; side effect \|
| `GET /api/experimental/session/{sessionID}/log` | `experimental.session.log` | params: sessionID:path,after:query,follow:query |
| `GET /api/experimental/session/{sessionID}/context/usage` | `experimental.session.contextUsage` | params: sessionID:path,topItems:query,includeText:query |
| `GET /api/experimental/session/{sessionID}/context/raw` | `experimental.session.contextRaw` | params: sessionID:path,includePrompt:query |

### Generation (6 operations)

| Operation | ID | Notes |
| --- | --- | --- |
| `POST /api/experimental/generate/text` | `experimental.generate.text` | body: prompt:string, model:Model.Ref\|null \|
| `POST /api/experimental/generate` | `experimental.generate.textLegacy` | body: prompt:string, model:Model.Ref\|null \|
| `POST /api/experimental/generate/image` | `experimental.generate.image` | body: Generate.ImageRequest \|
| `POST /api/experimental/generate/video` | `experimental.generate.video.create` | body: Generate.VideoRequest \|
| `GET /api/experimental/generate/video/{id}` | `experimental.generate.video.get` | params: id:path \|
| `POST /api/experimental/generate/decisions` | `experimental.generate.decisions` | body: Generate.DecisionRequest \|

### Voice (2 operations)

| Operation | ID | Notes |
| --- | --- | --- |
| `GET /api/experimental/voice/models` | `experimental.voice.models` | read-only \|
| `POST /api/experimental/voice/session` | `experimental.voice.session` | body: model:string, session:object\|null, transport:VoiceTransportInput \|

### Integrations, MCP, config, flags (11 operations)

| Operation | ID | Notes |
| --- | --- | --- |
| `POST /api/experimental/integration/wellknown` | `experimental.integration.wellknown.add` | body: url:string \|
| `PUT /api/experimental/mcp/{server}` | `experimental.mcp.add` | body: config:Mcp.LocalConfigEncoded\|Mcp.RemoteConfigEncoded \|
| `DELETE /api/experimental/mcp/{server}` | `experimental.mcp.remove` | params: server:path,location:query; side effect \|
| `POST /api/experimental/mcp/{server}/connect` | `experimental.mcp.connect` | params: server:path,location:query; side effect \|
| `POST /api/experimental/mcp/{server}/disconnect` | `experimental.mcp.disconnect` | params: server:path,location:query; side effect \|
| `POST /api/experimental/client-mcp/token` | `experimental.mcp.client.token` | params: x-opencode-ticket:header,location:query,name:query; side effect \|
| `GET /api/experimental/client-mcp` | `experimental.mcp.client` | params: location:query,name:query,ticket:query \|
| `GET /api/experimental/migration/v1` | `experimental.migration.v1.status` | read-only \|
| `GET /api/experimental/usage/limits` | `experimental.usage.limits` | params: location:query \|
| `GET /api/experimental/flag` | `experimental.flag.get` | params: location:query \|
| `PATCH /api/experimental/config` | `experimental.config.update` | body: Config.Patch \|

### Filesystem, blobs, media (12 operations)

| Operation | ID | Notes |
| --- | --- | --- |
| `POST /api/experimental/fs/write` | `experimental.fs.write` | params: location:query,path:query; side effect \|
| `POST /api/experimental/fs/watch` | `experimental.fs.watch` | body: path:string \|
| `DELETE /api/experimental/fs/watch` | `experimental.fs.unwatch` | body: path:string \|
| `GET /api/experimental/skill/{skillID}/file/*` | `experimental.skill.file` | params: skillID:path,location:query \|
| `GET /api/experimental/media/{hash}` | `experimental.media.get` | params: hash:path \|
| `GET /api/experimental/blob` | `experimental.blob.list` | params: sessionID:query,mime:query,limit:query,cursor:query \|
| `POST /api/experimental/blob` | `experimental.blob.create` | params: name:query,sessionID:query; side effect \|
| `GET /api/experimental/blob/{blobID}` | `experimental.blob.get` | params: blobID:path \|
| `PATCH /api/experimental/blob/{blobID}` | `experimental.blob.update` | body: Blob.UpdatePayload \|
| `DELETE /api/experimental/blob/{blobID}` | `experimental.blob.remove` | params: blobID:path; side effect \|
| `GET /api/experimental/blob/{blobID}/content` | `experimental.blob.content` | params: blobID:path \|
| `GET /api/experimental/browser/tunnel` | `experimental.browser.tunnel` | read-only \|

### Automation, jobs, artifacts (16 operations)

| Operation | ID | Notes |
| --- | --- | --- |
| `POST /api/experimental/automation` | `experimental.automation.create` | body: Automation.CreatePayload \|
| `GET /api/experimental/automation` | `experimental.automation.list` | params: sessionID:query,directory:query \|
| `GET /api/experimental/automation/{automationID}` | `experimental.automation.get` | params: automationID:path \|
| `DELETE /api/experimental/automation/{automationID}` | `experimental.automation.delete` | params: automationID:path; side effect \|
| `POST /api/experimental/automation/{automationID}/pause` | `experimental.automation.pause` | params: automationID:path; side effect \|
| `POST /api/experimental/automation/{automationID}/resume` | `experimental.automation.resume` | params: automationID:path; side effect \|
| `POST /api/experimental/automation/{automationID}/run` | `experimental.automation.run` | params: automationID:path; side effect \|
| `GET /api/experimental/artifacts/providers` | `experimental.artifacts.providers` | params: location:query \|
| `GET /api/experimental/artifacts` | `experimental.artifacts.list` | params: location:query,sessionID:query,provider:query \|
| `POST /api/experimental/artifacts` | `experimental.artifacts.create` | body: Artifact.CreateInput \|
| `GET /api/experimental/artifacts/{artifactID}` | `experimental.artifacts.get` | params: artifactID:path,location:query \|
| `PATCH /api/experimental/artifacts/{artifactID}` | `experimental.artifacts.update` | body: Artifact.UpdateInput \|
| `DELETE /api/experimental/artifacts/{artifactID}` | `experimental.artifacts.delete` | params: artifactID:path,location:query; side effect \|
| `GET /api/experimental/artifacts/{artifactID}/view/*` | `experimental.artifacts.view` | params: artifactID:path,location:query \|
| `GET /api/experimental/job` | `experimental.job.list` | params: sessionID:query,kind:query,status:query,descendants:query \|
| `POST /api/experimental/job/{id}/cancel` | `experimental.job.cancel` | params: id:path; side effect \|

### Machines, push, spaces (22 operations)

| Operation | ID | Notes |
| --- | --- | --- |
| `GET /api/experimental/machine/link` | `experimental.machine.link` | read-only \|
| `GET /api/experimental/machine` | `experimental.machine.list` | read-only \|
| `POST /api/experimental/machine` | `experimental.machine.add` | body: Machine.AddPayload \|
| `DELETE /api/experimental/machine/{name}` | `experimental.machine.remove` | params: name:path; side effect \|
| `POST /api/experimental/machine/{name}/update` | `experimental.machine.update` | body: Machine.UpdatePayload \|
| `POST /api/experimental/machine/file/ticket` | `experimental.machine.file.ticket` | params: path:query; side effect \|
| `GET /api/experimental/machine/file/read` | `experimental.machine.file.read` | params: path:query,ticket:query \|
| `GET /api/experimental/machine/file/list` | `experimental.machine.file.list` | params: path:query \|
| `GET /api/experimental/push` | `experimental.push.get` | read-only \|
| `PUT /api/experimental/push/device/{deviceID}` | `experimental.push.device.register` | body: Push.Register \|
| `DELETE /api/experimental/push/device/{deviceID}` | `experimental.push.device.remove` | params: deviceID:path; side effect \|
| `PATCH /api/experimental/push/device/{deviceID}` | `experimental.push.device.update` | body: Push.DevicePatch \|
| `PUT /api/experimental/push/device/{deviceID}/session/{sessionID}` | `experimental.push.device.session.set` | body: Push.Bell \|
| `DELETE /api/experimental/push/device/{deviceID}/session/{sessionID}` | `experimental.push.device.session.remove` | params: deviceID:path,sessionID:path; side effect \|
| `PUT /api/experimental/push/session/{sessionID}` | `experimental.push.session.set` | body: Push.Bell \|
| `DELETE /api/experimental/push/session/{sessionID}` | `experimental.push.session.remove` | params: sessionID:path; side effect \|
| `PUT /api/experimental/push/settings` | `experimental.push.settings.set` | body: Push.Settings \|
| `POST /api/experimental/space/write` | `experimental.space.write` | body: changes:array \|
| `POST /api/experimental/space/sync` | `experimental.space.sync` | body: spaces:array \|
| `POST /api/experimental/space/subscribe` | `experimental.space.subscribe` | body: stream:string, spaces:array \|
| `POST /api/experimental/space/unsubscribe` | `experimental.space.unsubscribe` | body: stream:string, spaces:array \|
| `POST /api/experimental/space/reset` | `experimental.space.reset` | side effect; no body \|

### Persistent PTY (11 operations)

| Operation | ID | Notes |
| --- | --- | --- |
| `GET /api/experimental/session/{sessionID}/terminal/read` | `experimental.persistentPty.read` | params: sessionID:path,lines:query \|
| `GET /api/experimental/session/{sessionID}/terminal` | `experimental.persistentPty.list` | params: sessionID:path \|
| `POST /api/experimental/session/{sessionID}/terminal` | `experimental.persistentPty.create` | body: PersistentPty.CreateInput \|
| `POST /api/experimental/persistent-pty/shutdown` | `experimental.persistentPty.shutdown` | side effect; no body \|
| `POST /api/experimental/persistent-pty/handoff` | `experimental.persistentPty.handoff` | side effect; no body \|
| `GET /api/experimental/persistent-pty/{ptyID}` | `experimental.persistentPty.get` | params: ptyID:path \|
| `PUT /api/experimental/persistent-pty/{ptyID}` | `experimental.persistentPty.update` | body: PersistentPty.UpdateInput \|
| `DELETE /api/experimental/persistent-pty/{ptyID}` | `experimental.persistentPty.remove` | params: ptyID:path; side effect \|
| `GET /api/experimental/persistent-pty/{ptyID}/snapshot` | `experimental.persistentPty.snapshot` | params: ptyID:path \|
| `POST /api/experimental/persistent-pty/{ptyID}/connect-token` | `experimental.persistentPty.connectToken` | params: ptyID:path,x-opencode-ticket:header; side effect \|
| `GET /api/experimental/persistent-pty/{ptyID}/connect` | `experimental.persistentPty.connect` | params: ptyID:path,attachment_id:query,cursor:query,role:query,takeover:query,input_protocol:query,ticket:query \|
