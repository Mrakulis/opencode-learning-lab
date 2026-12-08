# 03. Sessions, messages, events, and completion

**Decision:** Create a session with an explicit location, subscribe to `/api/event` **before** sending work, send with `resume: false` when you only want to add context, and treat `session.execution.succeeded` / `.failed` / `.interrupted` as completion. Do not wait for "one assistant message".

**Verified:** 2026-12-08 against OpenCode 2.4.6 (labs re-run; originally verified on 2.4.5).

## Learning outcomes

1. Create a session and add context without starting the model.
2. Read the real message shape (`content[]`, not `parts[]`) and identify assistant tool state.
3. Order subscription and submission so no event is missed, then recognize completion and approval pauses.

## Session lifecycle

```text
POST /api/session { location }        → Session.Info
POST /api/session/{id}/prompt          → inbox item (queued, not finished)
GET  /api/session/{id}/message         → messages + cursor
GET  /api/session/{id}/inbox           → inputs not yet delivered
event stream                            → execution.started → … → execution.succeeded
DELETE /api/session/{id}               → 204, removes child sessions too
```

`POST /api/session` is idempotent on the client-supplied `id`: retrying with the same ID returns the existing session instead of creating a second one.

### Create payload (verified fields)

```json
{
  "title": "docs-lab",
  "location": { "directory": "C:\\Users\\you\\AppData\\Local\\Temp\\opencode-api-lab" },
  "agent": "build",
  "model": { "providerID": "opencode-go", "modelID": "deepseek-v4.1-flash" },
  "parentID": null,
  "metadata": {},
  "permissions": []
}
```

Response: `{ "data": Session.Info }`. Required output fields include `id`, `projectID`, `cost`, `tokens`, `time`, and `location`.

## Sending text and injecting context

`POST /api/session/{sessionID}/prompt` accepts:

| Field | Meaning |
| --- | --- |
| `text` (required) | User text |
| `files[]` | Attachments |
| `agents[]`, `skills[]` | Prompt attachments |
| `metadata` | Stored on the message; the model does not see it |
| `delivery` | `steer` (default) or `queue` |
| `resume` | `false` adds the message to the inbox and does **not** start the agent; omitted/`true` starts it |

The response is `{ "data": Session.Inbox.User }`, not the final answer. The description is explicit: "Returns once the message is queued, not when the agent finishes."

### The V1 `noReply` flag does not exist

The 2.4.6 schema has no `noReply` property (the only `parts` property in the schema is `SessionContextUsage.RawInfo.parts`, unrelated to messages). Because the server ignores unknown JSON body fields, sending `{"text":"x","noReply":true}` returns **200** and silently behaves like a normal prompt. Verified. Use `resume: false` instead:

```json
{ "text": "Background note for later.", "resume": false }
```

That produced an inbox item with `delivery: "steer"`, `inbox count=1`, and `message count=0` in the exercise below.

## Message shape

`GET /api/session/{sessionID}/message` returns:

```json
{
  "data": [
    {
      "id": "msg_…",
      "time": { "created": 1796691925051 },
      "type": "user",
      "text": "Reply with exactly: pong"
    },
    {
      "id": "msg_…",
      "time": { "created": 1796691926000, "completed": 1796691926500 },
      "type": "assistant",
      "agent": "build",
      "model": { "providerID": "opencode-go", "modelID": "deepseek-v4.1-flash" },
      "content": [
        { "type": "text", "text": "pong" }
      ]
    }
  ],
  "cursor": { "previous": null, "next": null }
}
```

There is no `info` wrapper and no `parts[]` array in V2. Those are V1 shapes. Assistant `content[]` items are `text`, `reasoning`, or `tool`. A tool item carries `state.status` of `streaming`, `running`, `completed`, or `error`, and a completed tool has `input` plus `content[]`.

## Events

`GET /api/event` is a live-only SSE stream:

```text
data: {"id":"evt_…","type":"server.connected","data":{"stream":"…"}}

: heartbeat

data: {"id":"evt_…","created":1796691925000,"type":"session.execution.started","location":{"directory":"…"},"data":{"sessionID":"ses_…"},"durable":{"aggregateID":"ses_…","seq":0,"version":1}}
```

- Every frame starts with `data: ` and a JSON object, followed by a blank line. `: heartbeat` frames carry no event.
- The first event is always `server.connected`; use it as the subscription-ready marker.
- Envelope fields: `id`, `created` (present on durable events), `type`, `location`, `data`, and optional `durable`.
- The stream is volatile: no replay, and events during a disconnect are lost. A slow consumer can overflow and fail the stream.
- Filter with **repeated** query parameters: `?types=session.execution.started&types=session.idle`. A comma-separated value (`types=a,b`) returns `400 InvalidRequestError`. Verified.

### Completion, status, and pauses

| Signal | Meaning |
| --- | --- |
| `session.execution.started` | The agent began this run |
| `session.execution.succeeded` | The run finished successfully |
| `session.execution.failed` | The run finished with `data.error` |
| `session.execution.interrupted` | The run stopped (`user`, `shutdown`, `superseded`, `inactivity`) |
| `session.status` | `data.status.type` is `idle`, `busy`, or `retry` |
| `session.idle` | Additional idle signal; not a replacement for the execution result |
| `permission.asked` | A tool needs a decision; the run is paused |
| `form.created` | The agent asked a structured question; the run is paused |

In the verified run, the stream delivered `session.execution.started` then `session.execution.succeeded`; no `session.idle` arrived before the success. Use the execution event as the authoritative completion boundary. After completion, `GET /api/session/{sessionID}` can also expose the durable `outcome` (`succeeded`, `failed`, or `interrupted`) when present.

## Subscribe-before-send lifecycle

1. Open `/api/event` and wait for `server.connected`.
2. Create or reuse the session.
3. Optionally inject context with `resume: false`.
4. Send the work.
5. Consume events until `session.execution.succeeded`, `.failed`, or `.interrupted` for that `sessionID`.
6. On `permission.asked` or `form.created`, stop treating the run as unattended and answer it or abort.
7. Read messages only after the execution event; delete the session in a `finally` block.

**Why the order matters:** the stream has no replay. Subscribing after the send can miss `execution.started` or a fast success. Waiting for the first assistant message can report success while tools or additional steps are still running.

## Try it (no model call, no cost)

Run this in PowerShell. It creates a disposable session in the temp lab, queues context without starting the agent, inspects the inbox, and deletes the session.

```powershell
$pw = (Get-Content "$HOME\.config\opencode\service.json" -Raw | ConvertFrom-Json).password
$auth = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("opencode:$pw"))
$headers = @{ Authorization = "Basic $auth"; "Content-Type" = "application/json" }
$lab = Join-Path $env:LOCALAPPDATA 'Temp\opencode-api-lab'
New-Item -ItemType Directory -Force $lab | Out-Null

$session = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:28894/api/session -Headers $headers `
  -Body (@{ title = 'docs-03-tryit'; location = @{ directory = $lab } } | ConvertTo-Json)
$id = $session.data.id
$id

$item = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:28894/api/session/$id/prompt" -Headers $headers `
  -Body (@{ text = 'Remember: the lab is temporary.'; resume = $false } | ConvertTo-Json)
$item.data.id
$item.data.delivery

(Invoke-RestMethod -Uri "http://127.0.0.1:28894/api/session/$id/inbox" -Headers $headers).data.Count
(Invoke-RestMethod -Uri "http://127.0.0.1:28894/api/session/$id/message" -Headers $headers).data.Count

Invoke-RestMethod -Method Delete -Uri "http://127.0.0.1:28894/api/session/$id" -Headers $headers
```

Expected evidence: a `ses_…` ID, a `msg_…` inbox ID, `steer`, inbox count `1`, message count `0`, and a successful delete (`204`, no body). The counts are the proof that `resume:false` did not run the agent.

## Self-check

<details>
<summary>Why did `noReply: true` return 200 but still start the agent?</summary>

The 2.4.6 prompt schema has no `noReply` field, and the server ignores unknown body properties instead of rejecting them. The request became a normal prompt. Use `resume: false` to add an inbox item without starting the agent.
</details>

<details>
<summary>Is the first assistant message proof that the run finished?</summary>

No. Assistant messages can be written while steps and tools are still running. Completion is `session.execution.succeeded` (or `.failed` / `.interrupted`) for that session.
</details>

<details>
<summary>Why did <code>?types=a,b</code> fail?</summary>

The `types` parameter is a single enum/pattern per occurrence or an array. A comma-separated string matches neither and the server returns `400 InvalidRequestError`. Repeat the parameter: `?types=a&types=b`.
</details>

## Cleanup

The script deletes its own session. If a run fails before the delete, remove the session with:

```powershell
opencode api delete /api/session/$id
```

Here `$id` is the `ses_…` value printed by the Try it block above.
