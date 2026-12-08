import { cleanupLabState, createLabSession, deleteSession, getCatalog, getChangelogs, getLabDir, ocCall as call, ok, subscribeEvents } from './backend.js';

const tag = (...tags) => tags;
const normalizePath = (value) => String(value ?? '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();

function count(data) {
  return Array.isArray(data) ? data.length : 0;
}
function keys(data) {
  return data && typeof data === 'object' ? Object.keys(data).join(', ') : '';
}
function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function sessionLesson() {
  const session = await createLabSession('lab-session-lesson');
  try {
    const queued = await ok('POST', `/api/session/${session.id}/prompt`, { text: 'Lab context: disposable.', resume: false });
    const messages = await ok('GET', `/api/session/${session.id}/message`);
    const inbox = await ok('GET', `/api/session/${session.id}/inbox`);
    assert(inbox.data.length === 1, 'Expected one inbox item');
    assert(messages.data.length === 0, 'Expected no messages before a model run');
    return [
      `session ${session.id}`,
      `inbox item ${queued.data.id} (${queued.data.delivery})`,
      'resume:false queues context without a model call',
      'messages still empty; noReply is not a V2 field',
    ];
  } finally {
    await deleteSession(session.id);
  }
}

async function eventLesson({ withModel }) {
  if (!withModel) return { skipped: true, evidence: ['Skipped: this lesson calls the model. Enable "allow model call" to run it.'] };
  const session = await createLabSession('lab-event-lesson');
  let stop = null;
  let readyResolve;
  let finishResolve;
  const seen = [];
  try {
    const readyPromise = new Promise((resolve) => { readyResolve = resolve; });
    const finishPromise = new Promise((resolve) => { finishResolve = resolve; });
    stop = await subscribeEvents((event) => {
      if (event.type === 'server.connected') { readyResolve(); return; }
      if (event.data?.sessionID !== session.id) return;
      seen.push(event.type);
      if (event.type === 'permission.asked') finishResolve({ error: 'run paused for permission' });
      if (event.type === 'form.created') finishResolve({ error: 'run paused for a form' });
      if (['session.execution.succeeded', 'session.execution.failed', 'session.execution.interrupted'].includes(event.type)) finishResolve({ completion: event.type });
    });
    await Promise.race([readyPromise, new Promise((_, reject) => setTimeout(() => reject(new Error('subscribe timeout')), 10_000))]);
    await ok('POST', `/api/session/${session.id}/prompt`, { text: 'Reply with exactly: lab' });
    const outcome = await Promise.race([finishPromise, new Promise((_, reject) => setTimeout(() => reject(new Error('completion timeout after 90s')), 90_000))]);
    if (outcome.error) throw new Error(outcome.error);
    const messages = await ok('GET', `/api/session/${session.id}/message?limit=20`);
    const text = messages.data.filter((m) => m.type === 'assistant').flatMap((m) => m.content.filter((part) => part.type === 'text').map((part) => part.text)).join('');
    assert(outcome.completion === 'session.execution.succeeded', `completion was ${outcome.completion}`);
    assert(text.includes('lab'), `assistant text was ${JSON.stringify(text)}`);
    return [`events: ${seen.join(' -> ')}`, `completion: ${outcome.completion}`, `assistant text: ${JSON.stringify(text)}`, 'The execution event, not the first message, is completion'];
  } finally {
    if (stop) await stop();
    await deleteSession(session.id);
  }
}

async function experimentalSessionLesson() {
  const session = await createLabSession('lab-exp-session');
  try {
    const stats = await ok('GET', `/api/experimental/session/stats?project=${session.projectID}`);
    const exported = await ok('GET', `/api/experimental/session/${session.id}/export?sanitize=true`);
    await ok('PUT', `/api/experimental/session/${session.id}/instructions/entries/lab`, { value: { note: 'temporary' } });
    const entries = await ok('GET', `/api/experimental/session/${session.id}/instructions/entries`);
    const terminals = await ok('GET', `/api/experimental/session/${session.id}/terminal`);
    await ok('DELETE', `/api/experimental/session/${session.id}/instructions/entries/lab`);
    assert(entries.data.length === 1, 'Expected one instruction entry');
    return [
      `stats range keys: ${keys(stats.data.range)}`,
      `export id matches: ${exported.data.info.id === session.id}`,
      `instruction entries: ${entries.data.length} (deleted afterwards)`,
      `terminals: ${terminals.data.length}`,
      'session/log is SSE; read it with the event parser',
    ];
  } finally {
    await deleteSession(session.id);
  }
}

async function generationLesson({ withModel }) {
  const voice = await ok('GET', '/api/experimental/voice/models');
  const evidence = [`voice models: ${voice.data.models.length}`, `default: ${voice.data.default ?? 'none'}`];
  if (withModel) {
    const generated = await ok('POST', '/api/experimental/generate/text', { prompt: 'Reply with exactly: exp' });
    assert(generated.data.text.includes('exp'), 'Generated text did not contain exp');
    evidence.push(`generated text: ${JSON.stringify(generated.data.text)}`);
  } else {
    evidence.push('Text generation skipped (model call disabled); image/video/decisions are schema-only in this lesson.');
  }
  return evidence;
}

async function automationLesson() {
  const session = await createLabSession('lab-automation-host');
  let automationID;
  try {
    const created = await ok('POST', '/api/experimental/automation', {
      name: 'lab-automation',
      sessionID: session.id,
      trigger: { type: 'at', at: 'in 2 hours' },
      action: { type: 'shell', command: 'echo lab' },
    });
    automationID = created.data.id;
    const paused = await ok('POST', `/api/experimental/automation/${automationID}/pause`);
    const resumed = await ok('POST', `/api/experimental/automation/${automationID}/resume`);
    const jobs = await ok('GET', '/api/experimental/job');
    const artifacts = await call('GET', '/api/experimental/artifacts/providers');
    await ok('DELETE', `/api/experimental/automation/${automationID}`);
    automationID = undefined;
    assert(created.data.status === 'active', 'Automation was not active');
    assert(paused.data.status === 'paused', 'Automation did not pause');
    assert(resumed.data.status === 'active', 'Automation did not resume');
    assert(artifacts.status === 403, 'Artifacts should be gated (403)');
    return [
      'automation: active → paused → active → deleted',
      `jobs: ${count(jobs.data)} current background jobs`,
      'artifacts: 403 (experimental.artifacts gate)',
    ];
  } finally {
    if (automationID) await call('DELETE', `/api/experimental/automation/${automationID}`);
    await deleteSession(session.id);
  }
}

async function blobLesson() {
  const created = await ok('POST', '/api/experimental/blob?name=lab-blob.txt');
  const id = created.data.id;
  try {
    const fetched = await ok('GET', `/api/experimental/blob/${id}`);
    assert(fetched.data.name === 'lab-blob.txt', 'Blob name mismatch');
    return [`blob ${id}`, `name ${fetched.data.name}`, `bytes ${fetched.data.bytes}`, 'content is a separate stream at /content'];
  } finally {
    await call('DELETE', `/api/experimental/blob/${id}`);
  }
}

async function platformLesson() {
  const machines = await call('GET', '/api/experimental/machine');
  const push = await ok('GET', '/api/experimental/push');
  const session = await createLabSession('lab-pty-lesson');
  try {
    const terminals = await ok('GET', `/api/experimental/session/${session.id}/terminal`);
    return [
      `machines: ${machines.status} (experimental.machines gate)`,
      `push settings: ${push.data.settings.paused ? 'paused' : 'active'}, devices ${push.data.devices.length}`,
      `session terminals: ${terminals.data.length}`,
      'spaces are sync/stream routes; no read-only list exists',
    ];
  } finally {
    await deleteSession(session.id);
  }
}

async function auditLesson() {
  const info = await ok('GET', '/api/info');
  const catalog = getCatalog();
  const changelogs = getChangelogs();
  return [
    `server ${info.version}`,
    `catalog: ${catalog.counts.operations} operations, ${catalog.counts.experimental} experimental, ${catalog.counts.tags} tags`,
    `changelog archive: ${changelogs.length} public V2 entries`,
    `OpenAPI schema: ${catalog.counts.paths} paths`,
    'Use FEATURE-MATRIX.md for first-captured/upstream status and changelogs for release claims',
  ];
}

function guideLesson(id, title, group, goal, covers, checklist, sources = []) {
  return {
    id, title, group, goal, covers, mode: 'guided', sources,
    async run() { return { guided: true, evidence: ['This is a guided client lesson. Tick each step when you have observed it.'], checklist }; },
  };
}

export const lessons = [
  { id: 'auth', title: 'Server identity and auth', group: 'Core', mode: 'auto', goal: 'Prove the server is 2.4.5 and that Basic auth is required.', covers: tag('server'), async run() {
    const unauth = await call('GET', '/api/info', undefined, { authenticated: false });
    const info = await ok('GET', '/api/info');
    assert(unauth.status === 401, `unauthenticated status ${unauth.status}`);
    assert(info.version === '2.4.5', `version ${info.version}`);
    return [`unauthenticated → 401`, `authenticated → ${info.version}`, `urls: ${info.urls.length}`];
  } },
  { id: 'location', title: 'Locations and isolation', group: 'Core', mode: 'auto', goal: 'Create a session at an explicit location and compare it with the server default.', covers: tag('location'), async run() {
    const location = await ok('GET', '/api/location');
    const session = await createLabSession('lab-location');
    try {
      assert(normalizePath(session.location.directory) === normalizePath(getLabDir()), 'session location mismatch');
      return [`server default ${location.directory}`, `lab ${getLabDir()}`, 'pass location.directory explicitly'];
    } finally { await deleteSession(session.id); }
  } },
  { id: 'catalog', title: 'Agents, models, providers, credentials', group: 'Core', mode: 'auto', goal: 'Read the installed agent/model/provider/credential catalogs without exposing secrets.', covers: tag('agent', 'model', 'provider', 'credential', 'integration'), async run() {
    const agents = await ok('GET', '/api/agent');
    const model = await ok('GET', '/api/model/default');
    const providers = await ok('GET', '/api/provider');
    const credentials = await ok('GET', '/api/credential');
    const integrations = await ok('GET', '/api/integration');
    return [`agents: ${agents.data.length}`, `default model: ${model.data.providerID}/${model.data.modelID}`, `providers: ${count(providers.data)}`, `credential entries: ${count(credentials.data)} (names only)`, `integrations: ${count(integrations.data)}`];
  } },
  { id: 'config', title: 'Config, commands, skills, plugins', group: 'Core', mode: 'auto', goal: 'Inspect effective configuration and the command/skill/plugin catalogs.', covers: tag('config', 'command', 'skill', 'plugin'), async run() {
    const config = await ok('GET', '/api/config');
    const commands = await ok('GET', '/api/command');
    const skills = await ok('GET', '/api/skill');
    const plugins = await ok('GET', '/api/plugin');
    return [`config entries: ${count(config)}`, `commands: ${count(commands.data)}`, `skills: ${count(skills.data)}`, `plugins: ${count(plugins.data)}`];
  } },
  { id: 'sessions', title: 'Sessions, messages, inbox', group: 'Core', mode: 'auto', goal: 'Create a disposable session, inject context with resume:false, and inspect the real message shape.', covers: tag('session'), run: sessionLesson },
  { id: 'events', title: 'Events and completion', group: 'Core', mode: 'auto', requiresModel: true, goal: 'Subscribe before sending and finish on session.execution.succeeded.', covers: tag('event'), run: eventLesson },
  { id: 'permissions', title: 'Permissions and forms', group: 'Core', mode: 'auto', goal: 'Inspect pending permission and form endpoints and learn the pause states.', covers: tag('permission', 'form'), async run() {
    const permissions = await ok('GET', '/api/permission/request');
    const forms = await ok('GET', '/api/form');
    return [`pending permissions: ${count(permissions.data)}`, `pending forms: ${count(forms.data)}`, 'permission.asked and form.created pause a run; answer them in a client'];
  } },
  { id: 'files', title: 'Filesystem, VCS, shell, references', group: 'Core', mode: 'auto', goal: 'Read workspace state without modifying files.', covers: tag('filesystem', 'vcs', 'shell', 'reference'), async run() {
    const listing = await ok('GET', `/api/fs/list?path=${encodeURIComponent(getLabDir())}`);
    const shells = await ok('GET', '/api/shell');
    const references = await ok('GET', '/api/reference');
    return [`lab entries: ${count(listing.data)}`, `running shells: ${count(shells.data)}`, `references: ${count(references.data)}`];
  } },
  { id: 'projects', title: 'Projects and worktrees', group: 'Core', mode: 'auto', goal: 'Inspect the project and worktree inventory.', covers: tag('project', 'worktree'), async run() {
    const projects = await ok('GET', '/api/project');
    const location = await ok('GET', '/api/location');
    const worktrees = await call('GET', `/api/worktree?projectID=${location.project.id}`);
    return [`projects: ${count(projects)}`, `current project: ${location.project.id.slice(0, 8)}…`, `worktree query: ${worktrees.status}`, 'worktree create/remove are project-scoped writes'];
  } },
  { id: 'mcp', title: 'MCP servers', group: 'Core', mode: 'auto', goal: 'Read the configured MCP servers and their status.', covers: tag('mcp'), async run() {
    const mcp = await ok('GET', '/api/mcp');
    const statuses = (mcp.data ?? []).map((s) => `${s.name}:${s.status?.status ?? 'unknown'}`);
    return [`servers: ${mcp.data.length}`, statuses.join(', '), 'MCP add/connect/remove are config side effects; use lab 10'];
  } },
  guideLesson('tui', 'Terminal UI workflow', 'Clients', 'Use the official TUI docs: launch, prompt features, sessions, models/agents, diffs, tabs, and settings.', tag('tui'), [
    'Run `opencode` in the project; confirm the launch directory is the session location.',
    'Type @ to attach a file; use @path#20-45 for a line range.',
    'Start a line with ! to enter shell mode; Esc leaves it without running.',
    'Type / for slash commands; try /models, /agents, /sessions, /new, /undo, /redo, and /editor.',
    'Run /btw <question> for a side question that stays out of the transcript.',
    'Press Ctrl+X then N for a new session; Ctrl+X then L for sessions; Ctrl+O for recent projects.',
    'Press Ctrl+X then M for models (F2 cycles recent) and Ctrl+X then A for agents (Shift+Tab cycles).',
    'Press Escape to interrupt; Ctrl+X then U/R for undo/redo.',
    'Use tabs: Ctrl+Tab / Ctrl+Shift+Tab; Ctrl+X then W closes; Ctrl+Shift+T reopens.',
    'Open /diff; d changes scope; n/p moves files; m marks reviewed; v toggles split/unified; q closes.',
    'Ctrl+P opens the command palette; Settings edits ~/.config/opencode/cli.json.',
    'Exit with Ctrl+C or Ctrl+X then Q; sessions remain server-backed.',
  ], [
    { label: 'CLI intro', url: 'https://opencode.ai/docs/cli/' },
    { label: 'TUI', url: 'https://opencode.ai/docs/cli/tui/' },
    { label: 'Keybinds', url: 'https://opencode.ai/docs/cli/keybinds/' },
    { label: 'Settings', url: 'https://opencode.ai/docs/cli/config/' },
    { label: 'Commands', url: 'https://opencode.ai/docs/cli/commands/' },
  ]),
  guideLesson('desktop', 'Desktop app workflow', 'Clients', 'Use the official desktop page and changelog: parallel agents/tabs, diffs, browser, shared sessions, settings, and updates.', tag('desktop'), [
    'Confirm the installed build: OpenCode Beta 0.0.0-beta-19723. Official 2.4.5 is a different line.',
    'Launch OpenCode Beta.exe and open a workspace.',
    'Confirm the endpoint with opencode service status; authenticate with the server credentials.',
    'Create a session and send a prompt; confirm a ses_ ID.',
    'Run several agents in parallel tabs and jump between them as they finish.',
    'Review a diff, comment on a line, and open the built-in browser beside the agent.',
    'Answer a permission/question; the 2.4.5 Question UI is upstream, not installed beta.',
    'Confirm sessions are server-backed and cross-device by listing them through the API.',
    'Open Settings; 2.4.5 names Settings > Experimental, but installed-beta labels are UNVERIFIED.',
    'Check resources/app-update.yml; do not upgrade the app without separate approval.',
  ], [
    { label: 'Desktop', url: 'https://opencode.ai/desktop' },
    { label: 'v2.4.5', url: 'https://opencode.ai/changelog/v2.4.5' },
    { label: 'v2.4.4', url: 'https://opencode.ai/changelog/v2.4.4' },
  ]),
  guideLesson('vscode', 'VS Code sidebar workflow', 'Clients', 'Tour the source-verified sidebar layout: header, ? menu, sessions drawer, composer, approvals, and status strip.', tag('sidebar'), [
    'Open a workspace folder and click the OpenCode activity-bar icon (or Ctrl+Shift+Alt+O).',
    'Read the header: editable title, Ready/Working/Offline state, follow-up badge, +, Mobile & Companion, and ?.',
    'Open Sessions (Ctrl+K): compare Recent, Projects, and Activity; switch this folder/all projects; open archived.',
    'Create a session with + or OpenCode: New Session (Ctrl+Shift+Alt+N).',
    'Use / for commands/skills and @ for files, agents, skills, and references; open the model chip tabs.',
    'Walk the ? menu groups: session, review, workspace, configure, appearance, and the service rows.',
    'Open a tool card and a diff; use Review on a permission with file changes before allowing it.',
    'Answer a permission: Enter allows once, A allows always, D/Esc rejects; confirm the outlined active card.',
    'Open the Usage drawer from the status strip or ? -> Usage; check cost, tokens, cache share, and context.',
    'Compare the header session ID with GET /api/session?search=... and GET /api/session/{id}/message.',
    'Remember: installed 1.24.9 has 18 commands; cycleAgent and focusComposer are source-only Unreleased additions.',
  ], [
    { label: 'Marketplace', url: 'https://marketplace.visualstudio.com/items?itemName=mrakulis.opencode2-vscode-gui' },
  ]),
  { id: 'exp-session', title: 'Experimental session utilities', group: 'Experimental', mode: 'auto', goal: 'Use stats, export, instructions, and terminal listing on a disposable session.', covers: tag('session'), run: experimentalSessionLesson },
  { id: 'generation', title: 'Generation and voice', group: 'Experimental', mode: 'auto', requiresModel: true, goal: 'Read voice models and optionally run a direct text generation.', covers: tag('generate', 'voice'), run: generationLesson },
  { id: 'automation', title: 'Automation, jobs, artifacts', group: 'Experimental', mode: 'auto', goal: 'Create, pause, resume, and delete a future automation; read jobs and the artifact gate.', covers: tag('experimental'), run: automationLesson },
  { id: 'blobs', title: 'Blobs and media', group: 'Experimental', mode: 'auto', goal: 'Create, read, and delete a zero-byte blob; inspect the FS/media surface.', covers: tag('experimental', 'filesystem'), run: blobLesson },
  { id: 'platform', title: 'Machines, push, spaces, PTY', group: 'Experimental', mode: 'auto', goal: 'Read the platform surfaces and the machine gate; list session terminals.', covers: tag('experimental', 'persistentPty'), run: platformLesson },
  { id: 'capstone', title: 'Capstone: one session, one cleanup', group: 'Capstone', mode: 'auto', goal: 'Create, inject, find, and delete a disposable session.', covers: tag('session', 'location'), async run() {
    const session = await createLabSession('lab-capstone');
    try {
      await ok('POST', `/api/session/${session.id}/prompt`, { text: 'Capstone context: disposable.', resume: false });
      const found = await ok('GET', '/api/session?search=lab-capstone&limit=5');
      assert(found.data.some((s) => s.id === session.id), 'capstone session not found');
      return [`session ${session.id}`, 'found by title search', 'deleted in cleanup'];
    } finally { await deleteSession(session.id); }
  } },
  { id: 'audit', title: 'Feature inventory and changelog audit', group: 'Capstone', mode: 'auto', goal: 'Read the installed surface, experimental count, and changelog archive.', covers: tag('audit'), run: auditLesson },
  { id: 'observability', title: 'Web search, debug, usage, flags, migration', group: 'Core', mode: 'auto', goal: 'Read the observability and policy-ish surfaces without changing them.', covers: tag('websearch', 'debug', 'usage', 'flag', 'migration'), async run() {
    const web = await ok('GET', '/api/websearch/provider');
    const locations = await ok('GET', '/api/debug/location');
    const usage = await ok('GET', '/api/experimental/usage/limits');
    const flags = await ok('GET', '/api/experimental/flag');
    const migration = await ok('GET', '/api/experimental/migration/v1');
    return [`web search providers: ${count(web.data)}`, `loaded locations: ${count(locations)}`, `usage budgets: ${count(usage.data.budgets)}`, `feature flags: ${Object.keys(flags.data).join(', ')}`, `V1 migration: ${migration.status}`];
  } },
  { id: 'reset', title: 'Reset lab state', group: 'Capstone', mode: 'auto', goal: 'Delete only lab-prefixed sessions, automations, and blobs.', covers: tag('cleanup'), async run() {
    await cleanupLabState();
    return ['lab- sessions removed', 'lab- automations removed', 'lab- blobs removed', 'other state untouched'];
  } },
];

export function publicLesson(lesson) {
  return {
    id: lesson.id,
    title: lesson.title,
    group: lesson.group,
    goal: lesson.goal,
    mode: lesson.mode ?? 'auto',
    requiresModel: Boolean(lesson.requiresModel),
    covers: lesson.covers ?? [],
    sources: lesson.sources ?? [],
  };
}

export function findLesson(id) {
  return lessons.find((lesson) => lesson.id === id);
}

export async function runLesson(lesson, options) {
  const result = await lesson.run(options);
  return result;
}

export function publicLessons() { return lessons.map(publicLesson); }
