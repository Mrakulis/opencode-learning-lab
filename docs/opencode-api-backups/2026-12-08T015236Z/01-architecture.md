# 01 — Architecture: one server, many clients, no client-side tool loop

**Decision:** In OpenCode 2.4.5 the server owns configuration, credentials, sessions, workspace search, model calls, and tool execution. The TUI, desktop app, VS Code sidebar, and web UI are clients that call the same HTTP API. Do not build a client that executes tools or maintains its own session store.

**Verified:** 2026-12-08 against the live server at `http://127.0.0.1:28894` (OpenCode 2.4.5). Schema: `docs/opencode-api/openapi.json`, SHA-256 `D0FC5C624F8726EF67D3CAF047DC704F2F99BD8621D406C52D5B21F442CDCE96`.

## Learning outcomes

1. Name the responsibilities the server owns and the ones the client owns.
2. Trace a prompt from a client to a server-side tool result without inventing a client tool-call loop.
3. Find any installed capability in the guide map instead of assuming a sessions-only API.

## The ownership rule

| Responsibility | Owner | Proof |
| --- | --- | --- |
| Session list, messages, status | Server | `GET /api/session`, `GET /api/session/{sessionID}/message` in `openapi.json` |
| Model/provider credentials | Server | `GET /api/credential`, `GET /api/provider`; Basic auth on every `/api/*` request |
| Agent and model selection | Server | `POST /api/session/{sessionID}/agent`, `POST /api/session/{sessionID}/model` |
| Workspace files, VCS, worktrees | Server | `GET /api/fs/*`, `GET /api/vcs/*`, `POST /api/worktree` |
| Tool execution | Server | `Session.Message.Assistant.Tool` with `state: "completed"` and `content[]` |
| Rendering, keyboard input, approvals UI | Client | No server endpoint for “draw a diff” or “handle a keypress” |

There is **no client tool-call loop** in the installed API. The client sends text or attachments; the server calls the model, runs any tools, and emits events. A client that receives a tool call does not execute it and does not send a tool result back.

## Data flow

```text
┌──────────────────────┐   HTTP + SSE    ┌────────────────────────────────────┐
│ TUI / desktop /      │ ──────────────▶ │ Shared background server (2.4.5)   │
│ VS Code / web client │ ◀────────────── │ 127.0.0.1:28894                    │
└──────────────────────┘  /api/event     │                                    │
                                          │  Location A ─ sessions ─ messages  │
                                          │  Location B ─ sessions ─ messages  │
                                          │                                    │
                                          │  model calls ─ tools ─ files/VCS    │
                                          └────────────────────────────────────┘
```

The server can serve several locations (projects) at once. Each session is bound to one location; there is no process per project unless you start a private server with `--standalone` or `opencode serve`.

## Current-capability index

The installed schema has **205 operations** across **33 tags**, including **89 experimental operations**. Nothing is dropped from this index; “not covered” is a scope decision, not a claim that the feature is unsupported. The complete feature/version/update map is [`FEATURE-MATRIX.md`](FEATURE-MATRIX.md).

| Tag / capability | Operations | Where covered |
| --- | ---: | --- |
| `server`, `location` | 5 | 01, 02 |
| `session`, `permission`, `form`, `event` | 54 | 03, 04, 05, 10 (experimental session utilities) |
| `agent`, `model`, `provider`, `credential`, `integration` | 23 | 02, 03, 10 (experimental integration route) |
| `config`, `command`, `skill`, `plugin` | 9 | 01, 07, 10 (experimental config route) |
| `filesystem`, `vcs`, `worktree`, `reference`, `shell`, `pty`, `persistentPty` | 40 | 01 overview; 10 for experimental FS and persistent PTY |
| `experimental` (automation, artifacts, blobs, jobs, machines, push, space, media) | 47 | 10 |
| `generate`, `websearch`, `usage`, `flag`, `debug`, `migration`, `rpc`, `mcp`, `project`, `voice` | 27 | 01 overview; 10 for generation, voice, usage, flag, migration, and experimental MCP |

Verify the count yourself:

```powershell
node -e "const j=require('./docs/opencode-api/openapi.json'); const ops=Object.values(j.paths).flatMap(p=>Object.keys(p).filter(m=>['get','post','put','patch','delete'].includes(m))); console.log('paths',Object.keys(j.paths).length,'operations',ops.length)"
```

Expected: `paths 166 operations 205`. The schema contains several routes with the same leading path but different methods, so count operations rather than path strings.

## Client matrix (only verified cells)

| Capability | TUI | Desktop | VS Code sidebar | API |
| --- | --- | --- | --- | --- |
| Creates server-backed sessions | official docs say yes; UI not driven | unknown (UI not inspected) | README says yes; UI not inspected | verified |
| Shows tool calls/diffs | official docs | official desktop page | README and manifest | n/a |
| Approves permissions | official docs | README/changelog mention question UI; not inspected | README and manifest | `permission.asked` + reply endpoint verified |
| Feature parity with other clients | **not verified** | **not verified** | **not verified** | n/a |

Do not copy a feature from one client to another without a client-specific source.

## Try it (read-only, no cleanup)

Ask the server what it is and where its default location is:

```powershell
opencode api get /api/info
opencode api get /api/location
```

Expected, from this machine:

- `/api/info` returns `version: "2.4.5"`, `pid`, `urls` with `http://127.0.0.1:28894`, and `capabilities.persistentPty: true`.
- `/api/location` returns the **server's** working directory (`C:\Users\<user>` here), not necessarily your shell's current directory.

That second result is the architecture in one line: the server, not the terminal, decides the default location.

## Why the common traps happen

- **A client that executes tools duplicates work and diverges.** The server already owns the session and tool state; two executions produce two different sessions.
- **The schema's `security` field is misleading.** Every operation in `openapi.json` declares `security: []`, yet an unauthenticated `GET /api/info` returns HTTP 401. The generated schema does not describe the live Basic-auth requirement; trust the status code, not the field.
- **`opencode api` is not the same location as your shell.** `opencode api get /api/location` returned `C:\Users\<user>` while the shell ran in `D:\_Code\Opencode`. Pass `location.directory` on create when the target matters.

## Self-check

<details>
<summary>Does a client have to send tool results back to the server?</summary>

No. The server executes tools and records their results in the assistant message content (`type: "tool"`, `state.status: "completed"`). A client only renders and approves. There is no client tool-call loop in the 2.4.5 API.
</details>

<details>
<summary>Why did two different directories show up in the same server?</summary>

The server keeps multiple locations and projects. `GET /api/location` reports the server's default; sessions may be created at another `location.directory`. Isolation is by location and project metadata, not by one process per folder. Use `--standalone` or `opencode serve` when you want a separate process.
</details>

## Cleanup

None. Both commands are read-only.
