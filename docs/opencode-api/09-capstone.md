# 09. Capstone: one session across API, TUI, sidebar, and desktop

**Decision:** Prove the client/server boundary with a single disposable session. Create it through the API, observe the same ID in every available client, complete one tiny no-tool turn, then delete it from the API. If a client is unavailable, its step is `UNVERIFIED` and the API half still counts.

**Verified:** 2026-12-08 against OpenCode 2.4.6. API steps re-verified; TUI session list, VS Code sidebar, and desktop session list were pixel-verified on 2026-12-08 (each showed live server sessions; the capstone's own disposable session was confirmed in the TUI list on 2.4.5, TUI home rechecked on 2.4.6).

## Learning outcomes

1. Demonstrate that sessions are server state shared by clients, not per-client conversations.
2. Handle completion through an execution event and a permission/form pause correctly.
3. Clean up without leaving a session, private server, or stream behind.

## Prerequisites and cost

- OpenCode 2.4.6 CLI and the shared service running (`opencode service status`).
- An optional provider; the default is `opencode-go/deepseek-v4.1-flash`, listed at $0.15 input / $0.60 output per million tokens on this machine. The capstone's default path uses `resume:false` and costs **nothing**; the optional pong turn costs a fraction of a cent.
- A disposable lab directory, not a real project: `%LOCALAPPDATA%\Temp\opencode-api-lab`.
- TUI, VS Code sidebar (`mrakulis.opencode2-vscode-gui` 1.24.9), and desktop beta are optional observers.

## Try it: the capstone path

### Step 1: Create the session through the API

```powershell
$pw = (Get-Content "$HOME\.config\opencode\service.json" -Raw | ConvertFrom-Json).password
$auth = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("opencode:$pw"))
$headers = @{ Authorization = "Basic $auth"; "Content-Type" = "application/json" }
$lab = Join-Path $env:LOCALAPPDATA 'Temp\opencode-api-lab'
New-Item -ItemType Directory -Force $lab | Out-Null
$session = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:28894/api/session -Headers $headers `
  -Body (@{ title = 'capstone-shared-session'; location = @{ directory = $lab } } | ConvertTo-Json)
$id = $session.data.id
$id
```

Expected: `ses_…` and a `location.directory` equal to the lab. Record the ID; every client must show this exact ID.

**Predict before you look:** which clients should show the session immediately, and which need a refresh?

Add context without running the model:

```powershell
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:28894/api/session/$id/prompt" -Headers $headers `
  -Body (@{ text = 'Capstone context: this session is disposable.'; resume = $false } | ConvertTo-Json)
```

Expected: an inbox item is created; no assistant message exists yet.

### Step 2: Observe it in each available client

| Client | Action | Observable evidence | Status |
| --- | --- | --- | --- |
| TUI | `opencode`, then `Ctrl+X` `L`, search for `capstone-shared-session` | Same `ses_…` ID and title | verified 2026-12-08 (session list screenshot; API-created session highlighted under Today in lab scope) |
| VS Code sidebar | **OpenCode: Focus Sidebar**, then **OpenCode: Refresh**, open sessions | Same ID appears in the list | verified 2026-12-08 (sidebar showed the live server session; Refresh/drawer not driven) |
| Desktop | Open the app and its session list | Same ID appears (if it uses the shared server) | verified 2026-12-08 (stable 2.4.6 home listed shared-server sessions incl. this session) |
| API | `opencode api get "/api/session?search=capstone-shared-session"` | `data[0].id` equals `$id` | verified |

If a client does not show it, check its server endpoint before concluding the session is missing: `opencode service status` versus the client's configured URL.

### Step 3: Complete one tiny turn (optional, low cost)

Use the guide 04 event pattern, or the shortened API-only sequence:

1. Subscribe to `/api/event` with repeated `types` for `session.execution.started`, `.succeeded`, `.failed`, `.interrupted`, `permission.asked`, and `form.created`.
2. Send `{ "text": "Reply with exactly: capstone" }` to `/api/session/{sessionID}/prompt`.
3. Wait for `session.execution.succeeded` for `$id`.
4. Read `GET /api/session/{sessionID}/message` and confirm one assistant `text` part equals `capstone`.
5. If `permission.asked` or `form.created` arrives, answer it (or reject) and do not report success until the execution event arrives.

Expected: `execution.started` then `execution.succeeded`, assistant text `capstone`. A permission/form pause is a legitimate state, not a failure; an unattended run that never answers it is a failed unattended run.

### Step 4: Cleanup

```powershell
opencode api delete /api/session/$id
opencode api get "/api/session?search=capstone-shared-session"
```

Expected: the delete returns 204, and the search returns `data: []`. Refresh each client; the session disappears from the list. Stop any private server you started; leave the shared service running unless you intentionally stopped it.

## Self-check

<details>
<summary>Why should every client show the same ID?</summary>

Sessions are stored by the server, keyed by `ses_…`. Clients render the same API resource; they do not own separate conversations. If a client shows a different list, it is probably connected to a different server endpoint.
</details>

<details>
<summary>Which event proves the turn is complete?</summary>

`session.execution.succeeded` (or `.failed` / `.interrupted`) for that session. An assistant message appearing is not equivalent; tools and further steps can still run.
</details>

<details>
<summary>What should you do when the capstone stalls after sending?</summary>

Look for `permission.asked` or `form.created`. They pause the run until the client answers. If neither arrived and no execution event follows, check the event subscription and server health rather than re-sending blindly.
</details>

<details>
<summary>What is the cleanup failure mode to watch for?</summary>

A private `--standalone`/`serve` process left running keeps a port. The shared service is not owned by the exercise and should remain. Delete the session and abort the stream; do not leave either open.
</details>

## Reduced path when a client is unavailable

Do steps 1, 3 (optional), and 4 through the API, and record the unavailable client as `UNVERIFIED`. Then use the read-only observation from guide 01:

```powershell
opencode api get /api/info
opencode api get "/api/session?limit=5"
```

The API evidence still demonstrates server-owned sessions; it does not claim the missing client's UI behavior.

**Next:** continue to [`10-experimental-features.md`](10-experimental-features.md) for all 91 installed experimental operations, gates, and safe labs, and use [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md) when updating.

