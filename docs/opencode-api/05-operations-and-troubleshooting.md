# 05. Unattended operation and troubleshooting

**Decision:** For CI or any unattended run, preconfigure permissions, subscribe before sending, enforce an idle watchdog that distinguishes approval pauses from transport failure, validate structured output yourself, and pin the schema hash. Never rely on prompt wording to guarantee valid JSON.

**Verified:** 2026-12-08 against OpenCode 2.4.6 (checklist behaviors re-run; originally verified on 2.4.5).

## Learning outcomes

1. Build an unattended checklist in which every item maps to a verified field or command.
2. Diagnose the eight common failures from a signal instead of guessing.
3. Reproduce two server behaviors that contradict the generated schema.

## Unattended/CI checklist

- [ ] **Permissions are preconfigured.** Add ordered `permissions` rules in project or global config; the last match wins. Default when no rule matches is `ask`, which stalls the run. Use `allow` only for the exact actions the job needs. Verified action/resource/effect shape: `{ "action": "shell", "resource": "git status *", "effect": "allow" }`.
- [ ] **The event stream is open before work starts.** Wait for `server.connected`; the stream is live-only.
- [ ] **A watchdog exists.** Track the time since the last `data:` frame (including `: heartbeat`) and separately the time since the last event for your session. On timeout, fail the job rather than hanging.
- [ ] **Approval pauses are distinguishable.** `permission.asked` and `form.created` are pauses, not transport death. Reply with `POST /api/session/{sessionID}/permission/{requestID}/reply` (`once`, `always`, `reject`) or `POST /api/session/{sessionID}/form/{formID}/reply`.
- [ ] **Completion is the execution event.** Stop on `session.execution.succeeded`, `.failed`, or `.interrupted`; do not stop on the first assistant message.
- [ ] **Structured output is validated.** Parse the final assistant text with a JSON Schema/validator. The server returns text; it does not enforce your output schema unless you build that check.
- [ ] **Retries are bounded.** A retry is safe for session creation and for prompts that reuse a stable message `id` (the schema documents idempotent behavior for both). Re-subscribing is required after a stream failure because missed events are not replayed.
- [ ] **Cleanup runs in `finally`.** Abort the stream and delete disposable sessions. For a private server, terminate the child process.
- [ ] **The schema is pinned.** Record `docs/opencode-api/openapi.json` SHA-256 `3A77FEEFCF158F87FD43973E29622A060057BB5052C133E10E4F2561FD0A6490` and the server version `2.4.6`. Re-capture after any upgrade.

## Symptom → cause → fix

| Symptom | Cause (mechanism) | Fix |
| --- | --- | --- |
| No events after sending | The subscription was opened after the send, and the stream has no replay | Subscribe first, wait for `server.connected`, then send |
| Run never finishes; no error event | A permission or form is pending and the client never answered | Watch `permission.asked` / `form.created`; answer or reject; add a watchdog |
| Client tool definition or schema has no effect | Tools execute on the server, and unknown prompt body fields are ignored, so a client-side change cannot alter server tools | Change the agent/server tool configuration; validate prompt fields against `openapi.json` |
| Port already in use after a failed run | A private `--standalone`/`serve` child was orphaned and still holds 28894 or 4096 | `opencode service status`; stop the owned child; use the shared service or a fixed port per job |
| Every request returns 401 | Missing or wrong Basic auth; the schema wrongly declares no security | Send `Basic base64("opencode:<password>")`; read the password from the service registration or `OPENCODE_PASSWORD` |
| A client cannot reach a non-loopback bind | The server is bound to loopback, or a firewall blocks the port | `opencode service set hostname 0.0.0.0` deliberately, or keep loopback and connect locally/tunnel |
| Session appears in the wrong project | No `location.directory` was supplied, so the server used its own working directory | Always pass `location: { directory }`; filter lists by `?directory=` or `?project=` |
| Code expecting `parts[]` gets undefined or missing content | V1 message shape (`info` + `parts[]`) was used against V2 (`content[]`) | Read `type`, `content[]`, and `tool.state`; do not copy V1 snippets |
| Types or imports fail after an upgrade | V1 `@opencode-ai/sdk` mixed with V2 `@opencode/client`, or a stale generated schema | Keep the V1/V2 boundary; reinstall the matching client only with approval; re-capture the schema |

### Schema-versus-server discrepancies found on this machine

| Endpoint | Documented | Observed |
| --- | --- | --- |
| Every `/api/*` exercised here | `security: []` | 401 without Basic auth |
| `POST /api/experimental/session/{sessionID}/wait` | "Returns at once when idle" | Returned **204** for an idle lab session on recheck 2026-12-08; an earlier capture observed 404 (unexplained, not reproduced) |
| `POST /api/session/{id}/prompt` | `additionalProperties: false` | Unknown fields (`noReply`, `parts`) returned 200 and were ignored |

Execution events remain the authoritative completion signal; `/wait` matched its documented idle behavior on the 2026-12-08 recheck but contradicted it during the first capture, so do not rely on it alone.

## Try it (safe failure reproduction)

```powershell
# 1. Unauthenticated call: schema says no auth, server says no.
curl.exe -s -o NUL -w "%{http_code}`n" http://127.0.0.1:28894/api/info

# 2. Comma-separated event filter: rejected.
opencode api get "/api/event?types=session.execution.started,session.idle"

# 3. Authenticated call: succeeds through service discovery.
opencode api get /api/info
```

Expected: `401`, then a `400` body beginning `{"_tag":"InvalidRequestError"…}`, then JSON with `"version":"2.4.6"`. Command 2 exits non-zero; that is the point.

## Self-check

<details>
<summary>Why can a run hang with no error event when permissions are misconfigured?</summary>

An `ask` permission pauses the agent and emits `permission.asked`; it does not fail the run. A client that only waits for execution events sees silence. The watchdog must treat the pause as a state that needs a reply.
</details>

<details>
<summary>Why is prompt wording not enough for structured output?</summary>

The model returns text. Nothing in the prompt contract validates JSON. Parse and validate the final text against a schema, and fail the job when parsing fails.
</details>

<details>
<summary>Why is a retry after a stream reconnect unsafe without resubscribing?</summary>

The event endpoint is volatile and has no replay. Events emitted while disconnected are lost. Re-open the stream and wait for `server.connected`, then re-read session state/messages to resynchronize.
</details>

## Cleanup

No state is created by these commands. If you created the disposable `docs-03-tryit` session in guide 03, find it by its title and delete it:

```powershell
$id = (opencode api get "/api/session?search=docs-03-tryit" | ConvertFrom-Json).data[0].id
opencode api delete /api/session/$id
```
