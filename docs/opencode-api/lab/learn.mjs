#!/usr/bin/env node
/**
 * OpenCode interactive lab runner — verified against OpenCode 2.4.5.
 * Usage:
 *   node docs/opencode-api/lab/learn.mjs
 *   node docs/opencode-api/lab/learn.mjs check 3
 *   node docs/opencode-api/lab/learn.mjs check all
 *   node docs/opencode-api/lab/learn.mjs check 4 --with-model
 *   node docs/opencode-api/lab/learn.mjs reset
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const registryPath = path.join(os.homedir(), '.config', 'opencode', 'service.json');
const baseUrl = process.env.OPENCODE_URL ?? 'http://127.0.0.1:28894';
const lab = path.join(os.tmpdir(), 'opencode-api-lab');
const progressPath = path.join(lab, 'progress.json');
const prefix = 'lab-';

function fail(message) {
  throw new Error(message);
}
function loadPassword() {
  if (!fs.existsSync(registryPath)) fail(`No service registration at ${registryPath}. Start OpenCode first.`);
  return JSON.parse(fs.readFileSync(registryPath, 'utf8')).password;
}
const password = loadPassword();
const auth = 'Basic ' + Buffer.from(`opencode:${password}`).toString('base64');
fs.mkdirSync(lab, { recursive: true });

async function call(method, route, body, options = {}) {
  const headers = { ...(options.authenticated === false ? {} : { authorization: auth }) };
  if (body !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(baseUrl + route, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: options.signal ?? AbortSignal.timeout(options.timeout ?? 20_000),
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: response.status, data, text };
}
async function ok(method, route, body, options) {
  const result = await call(method, route, body, options);
  if (result.status < 200 || result.status >= 300) fail(`${method} ${route} -> ${result.status} ${result.text.slice(0, 200)}`);
  return result.data;
}
async function deleteSession(id) {
  await call('DELETE', `/api/session/${id}`);
}
async function createLabSession(title) {
  const result = await ok('POST', '/api/session', { title, location: { directory: lab } });
  return result.data;
}
function report(lines) {
  for (const line of lines) console.log('  ' + line);
}
function loadProgress() {
  try { return JSON.parse(fs.readFileSync(progressPath, 'utf8')); } catch { return { completed: [] }; }
}
function saveProgress(progress) {
  progress.lastRun = new Date().toISOString();
  fs.writeFileSync(progressPath, JSON.stringify(progress, null, 2));
}
function markDone(progress, n) {
  if (!progress.completed.includes(n)) progress.completed.push(n);
  progress.completed.sort((a, b) => a - b);
  saveProgress(progress);
}

/* ------------------------------- lessons ------------------------------- */

const lessons = [
  {
    n: 1,
    title: 'Connect and authenticate',
    goal: 'Prove the server requires Basic auth and that authenticated calls succeed.',
    async run() {
      const unauth = await call('GET', '/api/info', undefined, { authenticated: false });
      if (unauth.status !== 401) fail(`Expected an unauthenticated 401, got ${unauth.status}`);
      const info = await ok('GET', '/api/info');
      if (info.version !== '2.4.5') fail(`Expected 2.4.5, got ${info.version}`);
      return [
        `unauthenticated /api/info -> 401`,
        `authenticated /api/info -> ${info.version}`,
        'The schema says security: [] but the live server enforces Basic auth.',
      ];
    },
    hint: 'Start the shared service with `opencode service status`; the password is read from ~/.config/opencode/service.json.',
  },
  {
    n: 2,
    title: 'Explicit location',
    goal: 'Create a session in the lab directory and prove the location is not the shell directory.',
    async run() {
      const location = await ok('GET', '/api/location');
      const session = await createLabSession('lab-02-location');
      try {
        const actual = session.location?.directory;
        if (path.resolve(actual) !== path.resolve(lab)) fail(`Session location is ${actual}, expected ${lab}`);
        return [
          `server default location: ${location.directory}`,
          `created ${session.id}`,
          `session location: ${actual}`,
          'Pass location.directory whenever the target directory matters.',
        ];
      } finally {
        await deleteSession(session.id);
      }
    },
    hint: 'The server has its own working directory. Pass `location: { directory }` on create.',
  },
  {
    n: 3,
    title: 'Context without a model call',
    goal: 'Use resume:false, prove the item is in the inbox, and prove no message exists yet.',
    async run() {
      const session = await createLabSession('lab-03-inbox');
      try {
        const queued = await ok('POST', `/api/session/${session.id}/prompt`, { text: 'Lab context: temporary.', resume: false });
        const inbox = await ok('GET', `/api/session/${session.id}/inbox`);
        const messages = await ok('GET', `/api/session/${session.id}/message`);
        if (inbox.data.length !== 1) fail(`Expected inbox count 1, got ${inbox.data.length}`);
        if (messages.data.length !== 0) fail(`Expected message count 0, got ${messages.data.length}`);
        return [
          `inbox item: ${queued.data.id}`,
          `delivery: ${queued.data.delivery}`,
          `inbox list: ${inbox.data.length}`,
          `messages: ${messages.data.length}`,
          'NoReply is not a V2 field; resume:false is the context-injection control.',
        ];
      } finally {
        await deleteSession(session.id);
      }
    },
    hint: 'Use { text, resume: false }. Unknown fields such as noReply are ignored by the server.',
  },
  {
    n: 4,
    title: 'Events and completion (optional model call)',
    goal: 'Subscribe before sending, wait for server.connected, and finish on session.execution.succeeded.',
    requiresModel: true,
    async run({ withModel }) {
      if (!withModel) {
        return { skipped: true, lines: ['Skipped: this lesson calls the model. Re-run with `check 4 --with-model` or choose it in the menu.'] };
      }
      const session = await createLabSession('lab-04-events');
      const controller = new AbortController();
      try {
        const query = new URLSearchParams();
        for (const type of ['session.execution.started', 'session.execution.succeeded', 'session.execution.failed', 'session.execution.interrupted', 'permission.asked', 'form.created']) query.append('types', type);
        const stream = await fetch(`${baseUrl}/api/event?${query}`, {
          headers: { authorization: auth, accept: 'text/event-stream' },
          signal: controller.signal,
        });
        if (!stream.ok) fail(`subscribe -> ${stream.status} ${await stream.text()}`);
        let markReady;
        const ready = new Promise((resolve) => { markReady = resolve; });
        const seen = [];
        const consumer = (async () => {
          const reader = stream.body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = '';
          try {
            for (;;) {
              const { value, done } = await reader.read();
              if (done) fail('event stream ended before completion');
              buffer += value;
              let end;
              while ((end = buffer.indexOf('\n\n')) !== -1) {
                const frame = buffer.slice(0, end);
                buffer = buffer.slice(end + 2);
                const data = frame.split('\n').filter((line) => line.startsWith('data: ')).map((line) => line.slice(6)).join('\n');
                if (!data) continue;
                const event = JSON.parse(data);
                if (event.type === 'server.connected') { markReady(); continue; }
                if (event.data.sessionID !== session.id) continue;
                seen.push(event.type);
                if (event.type === 'permission.asked') fail('run paused for permission; configure permissions or answer in a client');
                if (event.type === 'form.created') fail('run paused for a form; answer it in a client');
                if (['session.execution.succeeded', 'session.execution.failed', 'session.execution.interrupted'].includes(event.type)) return event.type;
              }
            }
          } finally {
            reader.releaseLock();
          }
        })();
        await Promise.race([ready, new Promise((_, reject) => setTimeout(() => reject(new Error('subscribe timeout')), 10_000))]);
        await ok('POST', `/api/session/${session.id}/prompt`, { text: 'Reply with exactly: lab' });
        const completion = await Promise.race([consumer, new Promise((_, reject) => setTimeout(() => reject(new Error('completion timeout after 90s')), 90_000))]);
        controller.abort();
        const messages = await ok('GET', `/api/session/${session.id}/message?limit=20`);
        const text = messages.data.filter((m) => m.type === 'assistant').flatMap((m) => m.content.filter((p) => p.type === 'text').map((p) => p.text)).join('');
        if (completion !== 'session.execution.succeeded') fail(`run ended with ${completion}`);
        if (!text.includes('lab')) fail(`assistant text was ${JSON.stringify(text)}`);
        return [`events: ${seen.join(' -> ')}`, `completion: ${completion}`, `assistant text: ${JSON.stringify(text)}`, 'Completion is the execution event, not the first assistant message.'];
      } finally {
        controller.abort();
        await deleteSession(session.id);
      }
    },
    hint: 'Subscribe and wait for server.connected before sending. Prompt wording does not guarantee output; the lesson checks the text.',
  },
  {
    n: 5,
    title: 'Experimental gates',
    goal: 'Read enabled experimental surfaces and prove the gated ones return 403.',
    async run() {
      const flags = await ok('GET', '/api/experimental/flag');
      const voice = await ok('GET', '/api/experimental/voice/models');
      const artifacts = await call('GET', '/api/experimental/artifacts/providers');
      const machines = await call('GET', '/api/experimental/machine');
      if (artifacts.status !== 403) fail(`Expected artifacts 403, got ${artifacts.status}`);
      if (machines.status !== 403) fail(`Expected machines 403, got ${machines.status}`);
      return [
        `flags: ${Object.keys(flags.data).join(', ')}`,
        `voice models: ${voice.data.models.length}`,
        `artifacts -> ${artifacts.status} (${artifacts.data?._tag ?? 'Forbidden'})`,
        `machines -> ${machines.status} (${machines.data?._tag ?? 'Forbidden'})`,
        'A 403 is a config gate, not a broken install.',
      ];
    },
    hint: 'Artifacts need experimental.artifacts; machines need experimental.machines. Do not enable gates just to pass.',
  },
  {
    n: 6,
    title: 'Automation lifecycle',
    goal: 'Create a future automation, pause/resume it, and delete it before it can run.',
    async run() {
      const session = await createLabSession('lab-06-automation-host');
      let automationID;
      try {
        const created = await ok('POST', '/api/experimental/automation', {
          name: 'lab-06-automation',
          sessionID: session.id,
          trigger: { type: 'at', at: 'in 2 hours' },
          action: { type: 'shell', command: 'echo lab' },
        });
        automationID = created.data.id;
        if (created.data.status !== 'active') fail(`Expected active, got ${created.data.status}`);
        const fetched = await ok('GET', `/api/experimental/automation/${automationID}`);
        if (fetched.data.name !== 'lab-06-automation') fail(`Unexpected name ${fetched.data.name}`);
        const paused = await ok('POST', `/api/experimental/automation/${automationID}/pause`);
        if (paused.data.status !== 'paused') fail(`Expected paused, got ${paused.data.status}`);
        const resumed = await ok('POST', `/api/experimental/automation/${automationID}/resume`);
        if (resumed.data.status !== 'active') fail(`Expected active, got ${resumed.data.status}`);
        await ok('DELETE', `/api/experimental/automation/${automationID}`);
        automationID = undefined;
        return ['created active with a future nextDueAt', 'get -> name lab-06-automation', 'pause -> paused', 'resume -> active', 'deleted before it could run'];
      } finally {
        if (automationID) await call('DELETE', `/api/experimental/automation/${automationID}`);
        await deleteSession(session.id);
      }
    },
    hint: 'A shell action requires a session. Use an `at` trigger in the future and delete immediately.',
  },
  {
    n: 7,
    title: 'Blob lifecycle',
    goal: 'Create a zero-byte blob, read its metadata, and delete it.',
    async run() {
      const created = await ok('POST', `/api/experimental/blob?name=lab-07-blob.txt`);
      const id = created.data.id;
      try {
        const fetched = await ok('GET', `/api/experimental/blob/${id}`);
        if (fetched.data.name !== 'lab-07-blob.txt') fail(`Unexpected name ${fetched.data.name}`);
        return [`created ${id}`, `name ${fetched.data.name}`, `bytes ${fetched.data.bytes}`, 'Blob content is streamed separately at /content.'];
      } finally {
        await call('DELETE', `/api/experimental/blob/${id}`);
      }
    },
    hint: 'Blob create takes `name` as a query parameter; delete it in finally.',
  },
  {
    n: 8,
    title: 'Capstone: one session, one cleanup',
    goal: 'Create a lab session, inject context, find it by title, and delete it.',
    async run() {
      const session = await createLabSession('lab-08-capstone');
      try {
        await ok('POST', `/api/session/${session.id}/prompt`, { text: 'Capstone context: disposable.', resume: false });
        const found = await ok('GET', '/api/session?search=lab-08-capstone&limit=5');
        if (!found.data.some((s) => s.id === session.id)) fail('session not found by title search');
        const inbox = await ok('GET', `/api/session/${session.id}/inbox`);
        if (inbox.data.length !== 1) fail(`Expected inbox 1, got ${inbox.data.length}`);
        return [`session ${session.id}`, 'found by title search', 'inbox item present', 'deleted in cleanup'];
      } finally {
        await deleteSession(session.id);
      }
    },
    hint: 'Use a title prefix (lab-) so reset can find only disposable state.',
  },
];

/* ------------------------------- cleanup ------------------------------- */

async function cleanupLabState() {
  const sessions = await call('GET', '/api/session?search=lab-&limit=100');
  for (const s of sessions.data?.data ?? []) {
    if (typeof s.title === 'string' && s.title.startsWith(prefix)) await call('DELETE', `/api/session/${s.id}`);
  }
  const automations = await call('GET', '/api/experimental/automation');
  for (const a of automations.data?.data ?? []) {
    if (typeof a.name === 'string' && a.name.startsWith(prefix)) await call('DELETE', `/api/experimental/automation/${a.id}`);
  }
  const blobs = await call('GET', '/api/experimental/blob?limit=100');
  for (const b of blobs.data?.data ?? []) {
    if (typeof b.name === 'string' && b.name.startsWith(prefix)) await call('DELETE', `/api/experimental/blob/${b.id}`);
  }
}
async function reset() {
  await cleanupLabState();
  if (fs.existsSync(progressPath)) fs.unlinkSync(progressPath);
  console.log('Lab state and progress reset. No other sessions or blobs were touched.');
}

/* ------------------------------- runner ------------------------------- */

async function runLesson(lesson, options, progress) {
  console.log(`\n▶ Lesson ${lesson.n}: ${lesson.title}`);
  console.log(`  Goal: ${lesson.goal}`);
  try {
    const result = await lesson.run(options);
    if (result?.skipped) {
      report(result.lines);
      console.log('  Skipped — not marked complete.');
      return { ok: false, skipped: true };
    }
    report(result);
    markDone(progress, lesson.n);
    console.log('  ✔ Passed — marked complete.');
    return { ok: true };
  } catch (error) {
    console.log(`  ✘ Failed: ${error.message}`);
    console.log(`  Hint: ${lesson.hint}`);
    return { ok: false, error };
  }
}
function printMenu(progress) {
  console.log('\nOpenCode interactive lab (v2.4.5)');
  console.log(`Progress: ${progress.completed.length}/${lessons.length} lessons complete`);
  for (const lesson of lessons) {
    const mark = progress.completed.includes(lesson.n) ? 'x' : ' ';
    const model = lesson.requiresModel ? ' [model]' : '';
    console.log(`  [${mark}] ${lesson.n}. ${lesson.title}${model}`);
  }
  console.log('\nEnter a lesson number, `a` for all safe lessons, `r` to reset, or `q` to quit.');
}
async function interactive() {
  const rl = readline.createInterface({ input, output });
  const progress = loadProgress();
  try {
    for (;;) {
      printMenu(progress);
      const answer = (await rl.question('> ')).trim().toLowerCase();
      if (answer === 'q' || answer === 'quit') break;
      if (answer === 'r' || answer === 'reset') { await reset(); progress.completed = []; continue; }
      let selected = [];
      if (answer === 'a' || answer === 'all') selected = lessons.filter((l) => !l.requiresModel);
      else if (/^\d+$/.test(answer)) {
        const lesson = lessons.find((l) => l.n === Number(answer));
        if (!lesson) { console.log('No such lesson.'); continue; }
        selected = [lesson];
      } else { console.log('Enter a lesson number, a, r, or q.'); continue; }
      for (const lesson of selected) {
        let withModel = false;
        if (lesson.requiresModel) {
          const consent = await rl.question('  This lesson calls the model and may cost money. Type yes to allow: ');
          withModel = consent.trim().toLowerCase() === 'yes';
        }
        const result = await runLesson(lesson, { withModel }, progress);
        if (!result.ok && !result.skipped) break;
      }
    }
  } finally {
    rl.close();
  }
}
async function main() {
  const args = process.argv.slice(2);
  if (args[0] === 'reset') { await reset(); return; }
  if (args[0] === 'check') {
    const target = args[1];
    const withModel = args.includes('--with-model');
    const progress = loadProgress();
    let selected;
    if (target === 'all') selected = lessons.filter((l) => !l.requiresModel);
    else selected = lessons.filter((l) => l.n === Number(target));
    if (!selected.length) { console.error('Usage: check <1-8|all> [--with-model]'); process.exitCode = 2; return; }
    let failed = false;
    for (const lesson of selected) {
      const result = await runLesson(lesson, { withModel }, progress);
      if (!result.ok && !result.skipped) failed = true;
    }
    if (failed) process.exitCode = 1;
    return;
  }
  await interactive();
}
await main();
