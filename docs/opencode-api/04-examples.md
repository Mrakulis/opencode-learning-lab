# 04. Tested examples: Node/HTTP and `opencode api`

**Decision:** On this installation, the copy-pasteable example is plain Node 22 `fetch` against the shared server. No V2 client or SDK is installed, so there is no import to resolve. The script subscribes before sending, uses `resume:false` for context, and deletes its session in `finally`.

**Verified:** 2026-12-08 against OpenCode 2.4.6 (example re-run: subscribed → started → succeeded, `pong`, inbox 1, deleted; originally run twice on 2.4.5). `opencode service status` still reported only `http://127.0.0.1:28894`.

## Learning outcomes

1. Run a complete session/event example without adding a dependency.
2. Explain why the shared server needs no per-script shutdown while the stream and session still need cleanup.
3. Invoke a raw HTTP operation with `opencode api` and read its response.

## Primary example (Node 22, no packages)

Save as `example.mjs` and run `node example.mjs`. It uses the default Windows service URL; the script reads its own `OPENCODE_URL` variable if you need another port.

```js
// Verified against OpenCode 2.4.6 on 2026-12-08 (re-run; originally 2.4.5).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const registry = path.join(os.homedir(), '.config', 'opencode', 'service.json');
const { password } = JSON.parse(fs.readFileSync(registry, 'utf8'));
const baseUrl = process.env.OPENCODE_URL ?? 'http://127.0.0.1:28894';
const auth = 'Basic ' + Buffer.from(`opencode:${password}`).toString('base64');
const lab = path.join(os.tmpdir(), 'opencode-api-lab');
fs.mkdirSync(lab, { recursive: true });

async function call(method, route, body) {
  const response = await fetch(baseUrl + route, {
    method,
    headers: { authorization: auth, ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error(`${method} ${route} -> ${response.status} ${await response.text()}`);
  return response.status === 204 ? null : response.json();
}

const controller = new AbortController();
let sessionID;

try {
  const created = await call('POST', '/api/session', { title: 'docs-example', location: { directory: lab } });
  sessionID = created.data.id;
  console.log('session', sessionID);

  const eventTypes = [
    'session.execution.started',
    'session.execution.succeeded',
    'session.execution.failed',
    'session.execution.interrupted',
    'permission.asked',
    'form.created',
  ];
  const query = new URLSearchParams();
  for (const type of eventTypes) query.append('types', type);

  const stream = await fetch(`${baseUrl}/api/event?${query}`, {
    headers: { authorization: auth, accept: 'text/event-stream' },
    signal: controller.signal,
  });
  if (!stream.ok) throw new Error(`subscribe -> ${stream.status} ${await stream.text()}`);

  let markReady;
  const ready = new Promise((resolve) => { markReady = resolve; });
  const events = (async () => {
    const reader = stream.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) throw new Error('event stream ended before completion');
        buffer += value;
        let end;
        while ((end = buffer.indexOf('\n\n')) !== -1) {
          const frame = buffer.slice(0, end);
          buffer = buffer.slice(end + 2);
          const data = frame.split('\n').filter((line) => line.startsWith('data: ')).map((line) => line.slice(6)).join('\n');
          if (!data) continue;
          const event = JSON.parse(data);
          if (event.type === 'server.connected') { console.log('subscribed'); markReady(); continue; }
          if (event.data.sessionID !== sessionID) continue;
          console.log('event', event.type);
          if (event.type === 'permission.asked') throw new Error('run paused for permission');
          if (event.type === 'form.created') throw new Error('run paused for a form');
          if (['session.execution.succeeded', 'session.execution.failed', 'session.execution.interrupted'].includes(event.type)) return event.type;
        }
      }
    } finally {
      reader.releaseLock();
    }
  })();

  // Do not send work until the stream has confirmed server.connected.
  await Promise.race([
    ready,
    new Promise((_, reject) => setTimeout(() => reject(new Error('subscribe timeout after 10s')), 10_000)),
  ]);
  await call('POST', `/api/session/${sessionID}/prompt`, { text: 'Reply with exactly: pong' });

  const completion = await Promise.race([
    events,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout after 90s')), 90_000)),
  ]);
  console.log('completion', completion);
  controller.abort();

  const messages = await call('GET', `/api/session/${sessionID}/message?limit=20`);
  const assistant = messages.data.filter((message) => message.type === 'assistant');
  const text = assistant.flatMap((message) => message.content.filter((part) => part.type === 'text').map((part) => part.text)).join('');
  console.log('assistant text', JSON.stringify(text));

  const injected = await call('POST', `/api/session/${sessionID}/prompt`, { text: 'Background note for later.', resume: false });
  console.log('inbox item', injected.data.id);
  const inbox = await call('GET', `/api/session/${sessionID}/inbox`);
  console.log('inbox count', inbox.data.length);
} finally {
  controller.abort();
  if (sessionID) {
    await call('DELETE', `/api/session/${sessionID}`);
    console.log('deleted', sessionID);
  }
}
```

### Observed output

```text
session ses_…
subscribed
event session.execution.started
event session.execution.succeeded
completion session.execution.succeeded
assistant text "pong"
inbox item msg_…
inbox count 1
deleted ses_…
```

The 2.4.6 re-run completed with `assistant text "pong"` (and no new listener appeared). The default model on this machine at recheck was `opencode/muse-ember-1.1-free` (`GET /api/model/default`); at the first capture it was `opencode-go/deepseek-v4.1-flash`. Substitute a local or free model if you prefer zero provider cost.

### Why there is no server shutdown in `finally`

The example connects to the **shared background service**, which outlives the script. The script owns two resources: the SSE response (closed by `controller.abort()`) and the session (deleted in `finally`). There is no child process to kill.

- If you start a private server with `opencode --standalone` or `opencode serve`, that process **is** yours: run it in `try`, and terminate it in `finally` (for example, keep the `ChildProcess` and call `child.kill()`).
- If `@opencode/client` is installed later, its `Service.ensure()` / `Service.stop()` or `await using` host owns the process. It is not installed here, so do not copy that code as a working example on this machine.

## Raw CLI example (verified)

Use `opencode api`, which discovers the service and adds authentication:

```powershell
opencode api get /api/info
opencode api get "/api/session?limit=1"
$id = (opencode api get "/api/session?limit=1" | ConvertFrom-Json).data[0].id
opencode api session.get --param sessionID=$id
```

Expected: `/api/info` returns `"version":"2.4.6"`; the session query returns `{ "data": [ … ], "cursor": { … } }` with one item; `session.get` returns `{ "data": Session.Info }`.

**Argument trap:** `--param` is applied when you call an **operation ID** (`session.list --param limit=1`), not when you give a raw method and path (`get /api/session --param limit=1`). In the raw form, put the query in the path: `"/api/session?limit=1"`. Verified: the operation-ID form returned one item; the raw method/path form with `--param` was not filtered.

Create and delete from the CLI if you need a scripted session:

```powershell
$lab = Join-Path $env:LOCALAPPDATA 'Temp\opencode-api-lab'
New-Item -ItemType Directory -Force $lab | Out-Null
$body = @{ title = 'cli-example'; location = @{ directory = $lab } } | ConvertTo-Json -Compress
$id = (opencode api session.create --data $body | ConvertFrom-Json).data.id
opencode api session.get --param sessionID=$id
opencode api delete /api/session/$id
```

The `location` directory must exist and be absolute. Do not point it at a real project for a test.

## Try it

1. Run the Node example twice.
2. After each run, run `opencode service status`.
3. Run the raw `opencode api get /api/info` command.

Expected evidence: both runs print `pong`, both delete their session, `service status` prints the same URL, and the raw command prints the same `version` as `opencode --version`.

## Self-check

<details>
<summary>Why does the script not call a "close server" method?</summary>

It uses the shared background service, which is not owned by the script. It closes its SSE response and deletes its session. A private `--standalone`/`serve` process is the case that needs an explicit kill.
</details>

<details>
<summary>Why is the event subscription opened before the prompt?</summary>

`/api/event` is live-only and does not replay. Subscribing first guarantees the script sees the fast `execution.started` and terminal event. The script also waits for `server.connected` before sending.
</details>

## Cleanup

The Node script deletes its session. If a run is interrupted before `finally`, find the disposable session and delete it:

```powershell
$id = (opencode api get "/api/session?search=docs-example" | ConvertFrom-Json).data[0].id
opencode api delete /api/session/$id
```
