// Shared lesson definitions for the web app (Node) and the desktop app (Tauri).
// Browser-safe on purpose: the host passes in everything platform-specific
// through `platform` (call, ok, createLabSession, deleteSession, getLabDir,
// cleanupLabState, getCatalog, getChangelogs, subscribeEvents).

const tag = (...tags) => tags;

function count(data) {
  return Array.isArray(data) ? data.length : 0;
}
function keys(data) {
  return data && typeof data === 'object' ? Object.keys(data).join(', ') : '';
}
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function normalizePath(value) {
  return String(value ?? '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
}

async function sessionLesson(p) {
  const session = await p.createLabSession('lab-session-lesson');
  try {
    const queued = await p.ok('POST', `/api/session/${session.id}/prompt`, { text: 'Lab context: disposable.', resume: false });
    const messages = await p.ok('GET', `/api/session/${session.id}/message`);
    const inbox = await p.ok('GET', `/api/session/${session.id}/inbox`);
    assert(inbox.data.length === 1, 'Expected one inbox item');
    assert(messages.data.length === 0, 'Expected no messages before a model run');
    return [
      `session ${session.id}`,
      `inbox item ${queued.data.id} (${queued.data.delivery})`,
      'resume:false queues context without a model call',
      'messages still empty; noReply is not a V2 field',
    ];
  } finally {
    await p.deleteSession(session.id);
  }
}

async function eventLesson(p, { withModel }) {
  if (!withModel) return { skipped: true, evidence: ['Skipped: this lesson calls the model. Enable "allow model call" to run it.'] };
  const session = await p.createLabSession('lab-event-lesson');
  let stop = null;
  let readyResolve;
  let finishResolve;
  const seen = [];
  let readyTimer;
  let finishTimer;
  try {
    const ready = new Promise((resolve) => { readyResolve = resolve; });
    const finish = new Promise((resolve) => { finishResolve = resolve; });
    stop = await p.subscribeEvents((event) => {
      if (event.type === 'server.connected') { readyResolve(); return; }
      if (event.data?.sessionID !== session.id) return;
      seen.push(event.type);
      if (event.type === 'permission.asked') finishResolve({ error: 'run paused for permission' });
      if (event.type === 'form.created') finishResolve({ error: 'run paused for a form' });
      if (['session.execution.succeeded', 'session.execution.failed', 'session.execution.interrupted'].includes(event.type)) finishResolve({ completion: event.type });
    });
    await Promise.race([ready, new Promise((_, reject) => { readyTimer = setTimeout(() => reject(new Error('subscribe timeout')), 10_000); })]);
    await p.ok('POST', `/api/session/${session.id}/prompt`, { text: 'Reply with exactly: lab' });
    const outcome = await Promise.race([finish, new Promise((_, reject) => { finishTimer = setTimeout(() => reject(new Error('completion timeout after 90s')), 90_000); })]);
    if (outcome.error) throw new Error(outcome.error);
    const messages = await p.ok('GET', `/api/session/${session.id}/message?limit=20`);
    const text = messages.data.filter((m) => m.type === 'assistant').flatMap((m) => m.content.filter((part) => part.type === 'text').map((part) => part.text)).join('');
    assert(outcome.completion === 'session.execution.succeeded', `completion was ${outcome.completion}`);
    assert(text.includes('lab'), `assistant text was ${JSON.stringify(text)}`);
    return [`events: ${seen.join(' -> ')}`, `completion: ${outcome.completion}`, `assistant text: ${JSON.stringify(text)}`, 'The execution event, not the first message, is completion'];
  } finally {
    clearTimeout(readyTimer);
    clearTimeout(finishTimer);
    if (stop) await stop();
    await p.deleteSession(session.id);
  }
}

async function experimentalSessionLesson(p) {
  const session = await p.createLabSession('lab-exp-session');
  try {
    const stats = await p.ok('GET', `/api/experimental/session/stats?project=${session.projectID}`);
    const exported = await p.ok('GET', `/api/experimental/session/${session.id}/export?sanitize=true`);
    await p.ok('PUT', `/api/experimental/session/${session.id}/instructions/entries/lab`, { value: { note: 'temporary' } });
    const entries = await p.ok('GET', `/api/experimental/session/${session.id}/instructions/entries`);
    const terminals = await p.ok('GET', `/api/experimental/session/${session.id}/terminal`);
    await p.ok('DELETE', `/api/experimental/session/${session.id}/instructions/entries/lab`);
    assert(entries.data.length === 1, 'Expected one instruction entry');
    return [
      `stats range keys: ${keys(stats.data.range)}`,
      `export id matches: ${exported.data.info.id === session.id}`,
      `instruction entries: ${entries.data.length} (deleted afterwards)`,
      `terminals: ${terminals.data.length}`,
      'session/log is SSE; read it with the event parser',
    ];
  } finally {
    await p.deleteSession(session.id);
  }
}

async function generationLesson(p, { withModel }) {
  const voice = await p.ok('GET', '/api/experimental/voice/models');
  const evidence = [`voice models: ${voice.data.models.length}`, `default: ${voice.data.default ?? 'none'}`];
  if (withModel) {
    const generated = await p.ok('POST', '/api/experimental/generate/text', { prompt: 'Reply with exactly: exp' });
    assert(generated.data.text.includes('exp'), 'Generated text did not contain exp');
    evidence.push(`generated text: ${JSON.stringify(generated.data.text)}`);
  } else {
    evidence.push('Text generation skipped (model call disabled); image/video/decisions are schema-only in this lesson.');
  }
  return evidence;
}

async function automationLesson(p) {
  const session = await p.createLabSession('lab-automation-host');
  let automationID;
  try {
    const created = await p.ok('POST', '/api/experimental/automation', {
      name: 'lab-automation',
      sessionID: session.id,
      trigger: { type: 'at', at: 'in 2 hours' },
      action: { type: 'shell', command: 'echo lab' },
    });
    automationID = created.data.id;
    const paused = await p.ok('POST', `/api/experimental/automation/${automationID}/pause`);
    const resumed = await p.ok('POST', `/api/experimental/automation/${automationID}/resume`);
    const jobs = await p.ok('GET', '/api/experimental/job');
    const artifacts = await p.call('GET', '/api/experimental/artifacts/providers');
    await p.ok('DELETE', `/api/experimental/automation/${automationID}`);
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
    if (automationID) await p.call('DELETE', `/api/experimental/automation/${automationID}`);
    await p.deleteSession(session.id);
  }
}

async function blobLesson(p) {
  const created = await p.ok('POST', '/api/experimental/blob?name=lab-blob.txt');
  const id = created.data.id;
  try {
    const fetched = await p.ok('GET', `/api/experimental/blob/${id}`);
    assert(fetched.data.name === 'lab-blob.txt', 'Blob name mismatch');
    return [`blob ${id}`, `name ${fetched.data.name}`, `bytes ${fetched.data.bytes}`, 'content is a separate stream at /content'];
  } finally {
    await p.call('DELETE', `/api/experimental/blob/${id}`);
  }
}

async function platformLesson(p) {
  const machines = await p.call('GET', '/api/experimental/machine');
  const push = await p.ok('GET', '/api/experimental/push');
  const session = await p.createLabSession('lab-pty-lesson');
  try {
    const terminals = await p.ok('GET', `/api/experimental/session/${session.id}/terminal`);
    return [
      `machines: ${machines.status} (experimental.machines gate)`,
      `push settings: ${push.data.settings.paused ? 'paused' : 'active'}, devices ${push.data.devices.length}`,
      `session terminals: ${terminals.data.length}`,
      'spaces are sync/stream routes; no read-only list exists',
    ];
  } finally {
    await p.deleteSession(session.id);
  }
}

async function auditLesson(p) {
  const info = await p.ok('GET', '/api/info');
  const catalog = p.getCatalog();
  const changelogs = p.getChangelogs();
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

export function createLessons(platform) {
  const p = platform;

  const orientationLessons = [
    guideLesson('install-check', 'Check your install', 'First runs', 'Verify the CLI, the server, the desktop app, and the extension before learning commands.', tag('server', 'client'), [
      'I ran `opencode --version` and saw 2.4.6.',
      'I ran `opencode service status` and saw a running URL.',
      'I know whether the desktop app is installed and which build it is.',
      'I know whether the VS Code extension is installed and its version.',
    ], [{ label: 'Install docs', url: 'https://opencode.ai/docs/' }]),
    guideLesson('provider-setup', 'Connect a model provider', 'Working in OpenCode', 'Add a credential, choose a model, and prove it with one tiny prompt.', tag('provider', 'credential', 'model'), [
      'I ran `opencode auth list` and know whether a provider is configured.',
      'I added a provider without writing the key into the repo.',
      'I chose a model deliberately.',
      'I proved the setup with one short prompt and checked the cost.',
    ], [{ label: 'Providers', url: 'https://opencode.ai/docs/providers/' }, { label: 'Models', url: 'https://opencode.ai/docs/models/' }]),
    guideLesson('remote-access', 'Phone and browser access', 'Working in OpenCode', 'Pair another device safely, then close the door.', tag('server', 'session'), [
      'I read what `opencode pair` creates.',
      'I paired one trusted device and saw the same session there.',
      'I expired or revoked the link afterwards.',
      'I know why a public bind without TLS is unsafe.',
    ], [{ label: 'CLI web', url: 'https://opencode.ai/docs/cli/web/' }]),
    guideLesson('troubleshooting', 'Troubleshooting by state', 'Finish', 'Read the error, check the server, the gate, and the pause before reinstalling.', tag('audit'), [
      'I can tell 401, 403, 400, and 404 apart.',
      'I check pending permissions and forms when a run looks stuck.',
      'I know a 403 gate is not a broken install.',
      'I check version drift before trusting a 404 on a known route.',
    ], [{ label: 'Troubleshooting', url: 'https://opencode.ai/docs/troubleshooting/' }]),
    guideLesson('what-is-opencode', 'What OpenCode is', 'Start here', 'Understand the server and client model before touching the API.', tag('server', 'client'), [
      'I can explain that a server owns sessions and clients only display them.',
      'I can name the TUI, desktop app, VS Code sidebar, and HTTP API.',
      'I know that tools run on the server, never in the client.',
    ], [{ label: 'Docs intro', url: 'https://opencode.ai/docs/' }]),
    guideLesson('map', 'The map: one server, four clients', 'Start here', 'Place each client and each piece of state on one diagram.', tag('server', 'client', 'location'), [
      'I found the server URL and the lab folder in Settings.',
      'I can say which session belongs to which location.',
      'I know that closing a client does not delete a session.',
    ], [{ label: 'Architecture guide', url: 'https://opencode.ai/docs/' }]),
    guideLesson('terminal-basics', 'Terminal basics', 'Start here', 'Open a terminal, change folder, run a command, and stop it.', tag('terminal'), [
      'I opened a terminal and printed the current folder.',
      'I listed files and changed into a test folder.',
      'I ran `opencode --version` and saw 2.4.6.',
      'I stopped a running command with Ctrl+C.',
    ], [{ label: 'CLI intro', url: 'https://opencode.ai/docs/cli/' }]),
    guideLesson('http-json-basics', 'HTTP, JSON, and APIs', 'Start here', 'Read a request and a response without a networking background.', tag('api'), [
      'I can read `GET /api/info` out loud as a request.',
      'I found the `version` field in a JSON response.',
      'I can tell 401 from 403 from 404.',
      'I ran one GET request in the API explorer.',
    ], [{ label: 'API docs', url: 'https://opencode.ai/docs/' }]),
    guideLesson('reading-evidence', 'How to read lesson evidence', 'Start here', 'Understand what Run lesson proves and what it does not.', tag('audit'), [
      'I know Run lesson calls the live server and prints what it saw.',
      'I can read an evidence line such as `unauthenticated -> 401`.',
      'I know a skipped model lesson is not a failure.',
    ], []),
    guideLesson('lab-safety', 'The lab and the safety rule', 'Start here', 'Know exactly what this course writes and what Reset deletes.', tag('cleanup'), [
      'I found the lab directory in Settings.',
      'I know every item this course creates starts with `lab-`.',
      'I know Reset leaves my real sessions alone.',
      'I know a model lesson still costs real money.',
    ], []),
    guideLesson('prompting', 'Prompting that works', 'Working in OpenCode', 'Give the agent a goal, the evidence, and a constraint.', tag('session'), [
      'I wrote a prompt with a goal, a target file, and a constraint.',
      'I attached a file with @ and used ! for a shell command.',
      'I asked for a plan before a larger edit.',
      'I verified the result by running the test or build.',
    ], [{ label: 'TUI prompt surface', url: 'https://opencode.ai/docs/cli/tui/' }]),
    guideLesson('agents-models', 'Agents and models', 'Working in OpenCode', 'Switch the right control for the job.', tag('agent', 'model', 'provider'), [
      'I can explain what an agent controls versus a model.',
      'I switched agent with Ctrl+X then A in the TUI.',
      'I switched model with Ctrl+X then M in the TUI.',
      'I know where to see what a run cost.',
    ], [{ label: 'Agents', url: 'https://opencode.ai/docs/agents/' }, { label: 'Models', url: 'https://opencode.ai/docs/models/' }]),
    guideLesson('approval-and-diffs', 'Approvals and diffs', 'Working in OpenCode', 'Review before you allow, and know what reject does.', tag('permission'), [
      'I read the target path on a permission before choosing.',
      'I checked a diff for deletes, renames, and out-of-scope edits.',
      'I used allow once by default.',
      'I rejected a change with D or Escape and redirected the agent.',
    ], [{ label: 'Permissions', url: 'https://opencode.ai/docs/permissions/' }]),
    guideLesson('sessions-and-undo', 'Sessions, undo, and context', 'Working in OpenCode', 'Keep sessions small and know what undo really does.', tag('session'), [
      'I created a second session with Ctrl+X then N.',
      'I listed sessions with Ctrl+X then L.',
      'I used Ctrl+X then U to undo an edit.',
      'I know OpenCode undo is not a git commit.',
    ], [{ label: 'TUI', url: 'https://opencode.ai/docs/cli/tui/' }]),
    guideLesson('config-and-extend', 'Config, commands, skills, plugins', 'Working in OpenCode', 'Choose the right file and keep permissions narrow.', tag('config', 'command', 'skill', 'plugin'), [
      'I know project config overrides global config.',
      'I know cli.json is terminal-only settings.',
      'I added or inspected one command or skill.',
      'I checked which plugins are loaded.',
      'I know where an MCP server is configured and how to confirm it connected.',
    ], [{ label: 'Config', url: 'https://opencode.ai/docs/config/' }, { label: 'Plugins', url: 'https://opencode.ai/docs/plugins/' }]),
  ];

  const coreLessons = [
    { id: 'auth', title: 'Server identity and auth', group: 'Core', mode: 'auto', goal: 'Prove the server is 2.4.6 and that Basic auth is required.', covers: tag('server'), async run() {
      const unauth = await p.call('GET', '/api/info', undefined, { authenticated: false });
      const info = await p.ok('GET', '/api/info');
      assert(unauth.status === 401, `unauthenticated status ${unauth.status}`);
      assert(info.version === '2.4.6', `version ${info.version}`);
      return [`unauthenticated → 401`, `authenticated → ${info.version}`, `urls: ${info.urls.length}`];
    } },
    { id: 'location', title: 'Locations and isolation', group: 'Core', mode: 'auto', goal: 'Create a session at an explicit location and compare it with the server default.', covers: tag('location'), async run() {
      const location = await p.ok('GET', '/api/location');
      const session = await p.createLabSession('lab-location');
      try {
        assert(normalizePath(session.location.directory) === normalizePath(p.getLabDir()), 'session location mismatch');
        return [`server default ${location.directory}`, `lab ${p.getLabDir()}`, 'pass location.directory explicitly'];
      } finally { await p.deleteSession(session.id); }
    } },
    { id: 'catalog', title: 'Agents, models, providers, credentials', group: 'Core', mode: 'auto', goal: 'Read the installed agent/model/provider/credential catalogs without exposing secrets.', covers: tag('agent', 'model', 'provider', 'credential', 'integration'), async run() {
      const agents = await p.ok('GET', '/api/agent');
      const model = await p.ok('GET', '/api/model/default');
      const providers = await p.ok('GET', '/api/provider');
      const credentials = await p.ok('GET', '/api/credential');
      const integrations = await p.ok('GET', '/api/integration');
      return [`agents: ${agents.data.length}`, `default model: ${model.data.providerID}/${model.data.modelID}`, `providers: ${count(providers.data)}`, `credential entries: ${count(credentials.data)} (names only)`, `integrations: ${count(integrations.data)}`];
    } },
    { id: 'config', title: 'Config, commands, skills, plugins', group: 'Core', mode: 'auto', goal: 'Inspect effective configuration and the command/skill/plugin catalogs.', covers: tag('config', 'command', 'skill', 'plugin'), async run() {
      const config = await p.ok('GET', '/api/config');
      const commands = await p.ok('GET', '/api/command');
      const skills = await p.ok('GET', '/api/skill');
      const plugins = await p.ok('GET', '/api/plugin');
      return [`config entries: ${count(config)}`, `commands: ${count(commands.data)}`, `skills: ${count(skills.data)}`, `plugins: ${count(plugins.data)}`];
    } },
    { id: 'sessions', title: 'Sessions, messages, inbox', group: 'Core', mode: 'auto', goal: 'Create a disposable session, inject context with resume:false, and inspect the real message shape.', covers: tag('session'), run: () => sessionLesson(p) },
    { id: 'events', title: 'Events and completion', group: 'Core', mode: 'auto', requiresModel: true, goal: 'Subscribe before sending and finish on session.execution.succeeded.', covers: tag('event'), run: (options) => eventLesson(p, options) },
    { id: 'permissions', title: 'Permissions and forms', group: 'Core', mode: 'auto', goal: 'Inspect pending permission and form endpoints and learn the pause states.', covers: tag('permission', 'form'), async run() {
      const permissions = await p.ok('GET', '/api/permission/request');
      const forms = await p.ok('GET', '/api/form');
      return [`pending permissions: ${count(permissions.data)}`, `pending forms: ${count(forms.data)}`, 'permission.asked and form.created pause a run; answer them in a client'];
    } },
    { id: 'files', title: 'Filesystem, VCS, shell, references', group: 'Core', mode: 'auto', goal: 'Read workspace state without modifying files.', covers: tag('filesystem', 'vcs', 'shell', 'reference'), async run() {
      const listing = await p.ok('GET', `/api/fs/list?path=${encodeURIComponent(p.getLabDir())}`);
      const shells = await p.ok('GET', '/api/shell');
      const references = await p.ok('GET', '/api/reference');
      return [`lab entries: ${count(listing.data)}`, `running shells: ${count(shells.data)}`, `references: ${count(references.data)}`];
    } },
    { id: 'projects', title: 'Projects and worktrees', group: 'Core', mode: 'auto', goal: 'Inspect the project and worktree inventory.', covers: tag('project', 'worktree'), async run() {
      const projects = await p.ok('GET', '/api/project');
      const location = await p.ok('GET', '/api/location');
      const worktrees = await p.call('GET', `/api/worktree?projectID=${location.project.id}`);
      return [`projects: ${count(projects)}`, `current project: ${location.project.id.slice(0, 8)}…`, `worktree query: ${worktrees.status}`, 'worktree create/remove are project-scoped writes'];
    } },
    { id: 'mcp', title: 'MCP servers', group: 'Core', mode: 'auto', goal: 'Read the configured MCP servers and their status.', covers: tag('mcp'), async run() {
      const mcp = await p.ok('GET', '/api/mcp');
      const statuses = (mcp.data ?? []).map((s) => `${s.name}:${s.status?.status ?? 'unknown'}`);
      return [`servers: ${mcp.data.length}`, statuses.join(', '), 'MCP add/connect/remove are config side effects; use lab 10'];
    } },
    guideLesson('tui', 'Your first session in the terminal', 'Clients', 'Launch OpenCode, send one prompt, approve one tool, and leave without losing the session.', tag('tui'), [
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
    guideLesson('desktop', 'Your first session in the desktop app', 'Clients', 'Open a workspace, run two agents in parallel tabs, and review a diff.', tag('desktop'), [
      'Confirm the installed build: OpenCode stable 2.4.6 (OpenCode.exe).',
      'Launch OpenCode.exe and open a workspace.',
      'Confirm the endpoint with opencode service status; authenticate with the server credentials.',
      'Create a session and send a prompt; confirm a ses_ ID.',
      'Run several agents in parallel tabs and jump between them as they finish.',
      'Review a diff, comment on a line, and open the built-in browser beside the agent.',
      'Answer a permission/question; the Question UI lives under Settings → Experimental in the installed stable 2.4.6 (dock labels not driven).',
      'Confirm sessions are server-backed and cross-device by listing them through the API.',
      'Open Settings; the stable 2.4.6 Settings pages were pixel-verified (nav incl. Experimental).',
      'Check resources/app-update.yml; do not upgrade the app without separate approval.',
    ], [
      { label: 'Desktop', url: 'https://opencode.ai/desktop' },
      { label: 'v2.4.5', url: 'https://opencode.ai/changelog/v2.4.5' },
      { label: 'v2.4.4', url: 'https://opencode.ai/changelog/v2.4.4' },
    ]),
    guideLesson('vscode', 'Your first session in VS Code', 'Clients', 'Open the sidebar, create a session, approve a change, and find usage.', tag('sidebar'), [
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
    { id: 'exp-session', title: 'Experimental session utilities', group: 'Experimental', mode: 'auto', goal: 'Use stats, export, instructions, and terminal listing on a disposable session.', covers: tag('session'), run: () => experimentalSessionLesson(p) },
    { id: 'generation', title: 'Generation and voice', group: 'Experimental', mode: 'auto', requiresModel: true, goal: 'Read voice models and optionally run a direct text generation.', covers: tag('generate', 'voice'), run: (options) => generationLesson(p, options) },
    { id: 'automation', title: 'Automation, jobs, artifacts', group: 'Experimental', mode: 'auto', goal: 'Create, pause, resume, and delete a future automation; read jobs and the artifact gate.', covers: tag('experimental'), run: () => automationLesson(p) },
    { id: 'blobs', title: 'Blobs and media', group: 'Experimental', mode: 'auto', goal: 'Create, read, and delete a zero-byte blob; inspect the FS/media surface.', covers: tag('experimental', 'filesystem'), run: () => blobLesson(p) },
    { id: 'platform', title: 'Machines, push, spaces, PTY', group: 'Experimental', mode: 'auto', goal: 'Read the platform surfaces and the machine gate; list session terminals.', covers: tag('experimental', 'persistentPty'), run: () => platformLesson(p) },
    { id: 'capstone', title: 'Capstone: one session, one cleanup', group: 'Capstone', mode: 'auto', goal: 'Create, inject, find, and delete a disposable session.', covers: tag('session', 'location'), async run() {
      const session = await p.createLabSession('lab-capstone');
      try {
        await p.ok('POST', `/api/session/${session.id}/prompt`, { text: 'Capstone context: disposable.', resume: false });
        const found = await p.ok('GET', '/api/session?search=lab-capstone&limit=5');
        assert(found.data.some((s) => s.id === session.id), 'capstone session not found');
        return [`session ${session.id}`, 'found by title search', 'deleted in cleanup'];
      } finally { await p.deleteSession(session.id); }
    } },
    { id: 'audit', title: 'Feature inventory and changelog audit', group: 'Capstone', mode: 'auto', goal: 'Read the installed surface, experimental count, and changelog archive.', covers: tag('audit'), run: () => auditLesson(p) },
    { id: 'observability', title: 'Web search, debug, usage, flags, migration', group: 'Core', mode: 'auto', goal: 'Read the observability and policy-ish surfaces without changing them.', covers: tag('websearch', 'debug', 'usage', 'flag', 'migration'), async run() {
      const web = await p.ok('GET', '/api/websearch/provider');
      const locations = await p.ok('GET', '/api/debug/location');
      const usage = await p.ok('GET', '/api/experimental/usage/limits');
      const flags = await p.ok('GET', '/api/experimental/flag');
      const migration = await p.ok('GET', '/api/experimental/migration/v1');
      return [`web search providers: ${count(web.data)}`, `loaded locations: ${count(locations)}`, `usage budgets: ${(usage.data?.budgets ?? []).length}${usage.data ? '' : ' (no usage workspace on this server)'}`, `feature flags: ${Object.keys(flags.data).join(', ')}`, `V1 migration: ${migration.status}`];
    } },
    { id: 'reset', title: 'Reset lab state', group: 'Capstone', mode: 'auto', goal: 'Delete only lab-prefixed sessions, automations, and blobs.', covers: tag('cleanup'), async run() {
      await p.cleanupLabState();
      return ['lab- sessions removed', 'lab- automations removed', 'lab- blobs removed', 'other state untouched'];
    } },
  ];

  return [...orientationLessons, ...coreLessons];
}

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
