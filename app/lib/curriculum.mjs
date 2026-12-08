// Beginner-first course model. Pure data so the web app, the desktop bundle,
// and the docs generator can all read the same source.

export const modules = [
  {
    id: 'start',
    title: 'Start here',
    level: 0,
    summary: 'No OpenCode knowledge assumed. Learn the words, the pieces, and how to read a lesson.',
    color: 'neutral',
  },
  {
    id: 'first',
    title: 'First runs',
    level: 1,
    summary: 'Send a real prompt in the terminal, the desktop app, and VS Code.',
    color: 'accent',
  },
  {
    id: 'core',
    title: 'How OpenCode works',
    level: 2,
    summary: 'Prove each fact about your install with a read-only check, then one safe action.',
    color: 'interactive',
  },
  {
    id: 'skills',
    title: 'Working in OpenCode',
    level: 2,
    summary: 'The daily habits: prompting, agents, approvals, diffs, sessions, and config.',
    color: 'success',
  },
  {
    id: 'power',
    title: 'Experimental surfaces',
    level: 3,
    summary: 'The 89 operations behind `/api/experimental`, and the gates that can close them.',
    color: 'warning',
  },
  {
    id: 'finish',
    title: 'Capstone and care',
    level: 4,
    summary: 'One session across every client, a troubleshooting table, and a clean lab.',
    color: 'critical',
  },
];

const l = (id, module, level, minutes, extra) => ({
  id,
  module,
  level,
  minutes,
  prereqs: [],
  skin: null,
  outcomes: [],
  concepts: [],
  steps: [],
  watchFor: [],
  selfCheck: [],
  next: null,
  ...extra,
});

export const curriculum = [
  // ---------------------------------------------------------------- start
  l('what-is-opencode', 'start', 0, 6, {
    why: 'OpenCode is easier to learn once you stop thinking of it as a chat window. It is a small server on your computer that holds your work, plus several clients that talk to it. Everything else in this course follows from that one picture.',
    outcomes: [
      'Say what OpenCode does and where it runs.',
      'Name the four clients and what each is for.',
      'Explain why closing a client does not delete your sessions.',
    ],
    concepts: ['opencode', 'server', 'client', 'session', 'tool', 'model'],
    steps: [
      { title: 'Read the picture', detail: 'Your code stays on disk. OpenCode reads and edits it. The model only sees what OpenCode sends.' },
      { title: 'Separate state from screen', detail: 'Sessions and settings live in the server. The terminal, the desktop window, and the VS Code panel are views of that state.' },
      { title: 'Notice what leaves the machine', detail: 'Model prompts and the context OpenCode selects go to your provider. Nothing else needs to leave.' },
    ],
    watchFor: [
      'The desktop app and the CLI are separate installs. Having one does not give you the other.',
      'The VS Code extension is a client, not the whole product.',
    ],
    selfCheck: [
      { q: 'Where does a session live?', a: 'On the OpenCode server. Clients only display and change it through the API.' },
      { q: 'Which part executes tools?', a: 'The server. A client never runs a tool loop.' },
    ],
    next: 'map',
  }),
  l('map', 'start', 0, 8, {
    why: 'People get lost because they do not know which piece they are looking at. This page is the map: one server in the middle, clients around it, your files and the model at the edges.',
    outcomes: [
      'Place the TUI, desktop app, sidebar, and API on the map.',
      'Explain what a location is and why a session is bound to one.',
      'Know which pane in this app corresponds to which part of the system.',
    ],
    concepts: ['server', 'location', 'client', 'api', 'project', 'worktree'],
    steps: [
      { title: 'Start at the centre', detail: 'One shared server owns config, credentials, sessions, and tools.' },
      { title: 'Follow each client in', detail: 'Every client sends requests and receives events. None of them keeps its own copy of the truth.' },
      { title: 'Follow a prompt out', detail: 'A client sends text. The server adds context, calls the model, runs any tools, and writes messages back.' },
      { title: 'Find the boundary', detail: 'The server can see several locations at once, but each session belongs to exactly one.' },
    ],
    watchFor: [
      'A second server on another port is a different world with different sessions.',
      'A worktree is a real folder. It is not a branch switch inside one folder.',
    ],
    selfCheck: [
      { q: 'You open the same session in two clients. Why do both show it?', a: 'Because neither client owns the session. Both read it from the server.' },
      { q: 'What happens to a session when you close the TUI?', a: 'Nothing. It stays on the server until deleted or the server data is removed.' },
    ],
    next: 'terminal-basics',
  }),
  l('terminal-basics', 'start', 0, 8, {
    why: 'The TUI runs in a terminal, and most first-run problems are really terminal problems: wrong folder, wrong shell, or a command typed into the wrong window.',
    outcomes: [
      'Open a terminal and know which folder you are in.',
      'Run one command and read its output without panic.',
      'Stop a running program and get your prompt back.',
    ],
    concepts: ['terminal', 'shell', 'command'],
    steps: [
      { title: 'Open a terminal', detail: 'Windows: Windows Terminal or PowerShell. macOS: Terminal. Linux: your usual terminal.' },
      { title: 'Check the folder', detail: 'Run `pwd` on macOS or Linux, `Get-Location` in PowerShell. This folder becomes the session location when you launch OpenCode there.' },
      { title: 'List the files', detail: 'Run `ls` or `dir`. If your project is not here, `cd` into it first.' },
      { title: 'Run something harmless', detail: 'Run `opencode --version`. You should see v2.4.6. That is a program printing text, nothing more.' },
      { title: 'Stop a program', detail: 'Press Ctrl+C. This cancels the current command and returns you to the prompt.' },
    ],
    watchFor: [
      'A command run in the wrong folder can still work, but OpenCode will look at the wrong files.',
      'Do not paste a command you do not understand into an admin shell.',
    ],
    selfCheck: [
      { q: 'Which command shows the current folder on Windows PowerShell?', a: '`Get-Location`, or `pwd` in newer PowerShell versions.' },
      { q: 'What does Ctrl+C do to a running command?', a: 'It interrupts it and usually returns you to the prompt.' },
    ],
    next: 'http-json-basics',
  }),
  l('http-json-basics', 'start', 0, 10, {
    why: 'You can use OpenCode without ever calling the API, but the API is the clearest way to see what is really happening. This one lesson gives you the vocabulary, not a networking course.',
    outcomes: [
      'Read a request line such as `GET /api/info` and say what it asks for.',
      'Recognise a JSON object and find a field inside it.',
      'Explain what 401, 403, and 404 mean before reading the message.',
    ],
    concepts: ['http', 'request', 'response', 'json', 'status-code', 'basic-auth', 'header'],
    steps: [
      { title: 'Read a request', detail: '`GET /api/info` means "read the info resource". `POST /api/session` means "create a session".' },
      { title: 'Read a response', detail: 'The server answers with a number such as 200, then a body. The body is often JSON.' },
      { title: 'Find a field', detail: 'In `{ "version": "2.4.6" }`, the field `version` holds the text `2.4.6`.' },
      { title: 'Send one yourself', detail: 'Open the API explorer page in this app and run `GET /api/info`. You do not need curl.' },
    ],
    watchFor: [
      '401 is about identity. 403 is about permission or a disabled feature. They are not the same.',
      'A 200 response can still contain an error field. Read the body.',
    ],
    selfCheck: [
      { q: 'What does 401 usually mean?', a: 'The request was not authenticated, or the password was wrong.' },
      { q: 'What does 403 mean here?', a: 'The server knows you, but the action or feature is not allowed or is disabled.' },
    ],
    next: 'reading-evidence',
  }),
  l('reading-evidence', 'start', 0, 7, {
    why: 'Every lesson in this course shows evidence instead of asking you to believe it. Learning to read that evidence is the difference between following steps and understanding your install.',
    outcomes: [
      'Explain what the "Run lesson" button actually does.',
      'Read evidence lines such as `unauthenticated -> 401`.',
      'Tell a skipped model call from a failed check.',
    ],
    concepts: ['session', 'api', 'version'],
    steps: [
      { title: 'Run is a check, not a quiz', detail: 'The app calls the live server, compares a few values, and prints what it saw.' },
      { title: 'Read the arrow', detail: '`unauthenticated -> 401` means the app made a call without auth and the server refused it with 401.' },
      { title: 'Skips are honest', detail: 'A model lesson you did not allow reports skipped, not passed. Nothing was spent.' },
      { title: 'Failures are information', detail: 'A mismatch usually means a different version, a stopped server, or a changed setting.' },
    ],
    watchFor: [
      'Green ticks record that you completed the lesson, not that the whole API is correct.',
      'The version banner at the top is the fastest way to notice a server change.',
    ],
    selfCheck: [
      { q: 'A lesson says skipped. Did it fail?', a: 'No. It did not run, usually because it needed a model call you did not allow.' },
      { q: 'The evidence says 404 on every call. First thing to check?', a: 'That the OpenCode server is running and the URL in service.json is reachable.' },
    ],
    next: 'lab-safety',
  }),
  l('lab-safety', 'start', 0, 6, {
    why: 'This course writes to a real OpenCode server, so it uses a disposable lab folder and a naming rule. Knowing the rule lets you experiment without risking your actual project.',
    outcomes: [
      'Locate the lab directory used by the course.',
      'Explain what the `lab-` prefix protects.',
      'Know exactly what Reset deletes and what it leaves alone.',
    ],
    concepts: ['lab', 'session', 'gate'],
    steps: [
      { title: 'Find the lab', detail: 'Settings shows the lab path. It is a temp folder, not your repository.' },
      { title: 'Name everything lab-', detail: 'Sessions, automations, and blobs created by lessons start with `lab-`.' },
      { title: 'Clean up the same way', detail: 'Reset deletes only items with that prefix. Your other sessions are not touched.' },
      { title: 'Never point a lab at real work', detail: 'If a lesson asks for a location, use the lab path it shows.' },
    ],
    watchFor: [
      'Deleting a session cannot be undone. The lab makes that safe by keeping experiments separate.',
      'A model lesson still costs real money, even in the lab.',
    ],
    selfCheck: [
      { q: 'What does Reset delete?', a: 'Only sessions, automations, and blobs whose names start with `lab-`.' },
      { q: 'Does the lab protect your project from a model mistake?', a: 'It keeps test sessions pointed at a temp folder, but you should still review diffs before approving.' },
    ],
    next: 'install-check',
  }),

  // ---------------------------------------------------------------- first
  l('install-check', 'first', 1, 8, {
    prereqs: ['what-is-opencode'],
    why: 'OpenCode is two things on your machine: the CLI that starts the terminal app and the background server, plus separate clients. Guides quietly assume all of it is installed. Check what you actually have before learning commands, so a missing piece does not look like a bug.',
    outcomes: [
      'Confirm the CLI version and whether the server is running.',
      'Find the desktop app and the VS Code extension, if installed.',
      'Know which official page to use when a piece is missing.',
    ],
    concepts: ['opencode', 'server', 'tui', 'desktop-app', 'sidebar'],
    steps: [
      { title: 'Check the CLI', detail: 'Run `opencode --version`. This capture expects `opencode v2.4.6`.' },
      { title: 'Check the service', detail: 'Run `opencode service status`. You want a URL and a running state, usually `http://127.0.0.1:28894`.' },
      { title: 'Find the desktop app', detail: 'Look for OpenCode in your applications. This machine has the stable 2.4.6 desktop (updated from beta).' },
      { title: 'Check the extension', detail: 'Open VS Code, open Extensions, and search for the OpenCode sidebar. This machine has `mrakulis.opencode2-vscode-gui` 1.24.9.' },
      { title: 'Do not upgrade mid-course', detail: 'If something is missing, install only that piece from its official page, then refresh this course so the catalog matches.' },
    ],
    watchFor: [
      'The extension version and the CLI version are separate numbers. A gap is normal.',
      'Deep desktop flows (browser pane, diff commenting) were not driven; labels there remain unverified.',
    ],
    selfCheck: [
      { q: 'The CLI works but the desktop app is missing. Is the install broken?', a: 'No. The desktop app is a separate download. The CLI and server are enough for the TUI and API.' },
      { q: 'What does `opencode service status` prove?', a: 'That the background server is running and where it listens.' },
    ],
    next: 'tui',
  }),
  l('tui', 'first', 1, 15, {
    skin: 'tui',
    prereqs: ['what-is-opencode', 'terminal-basics', 'lab-safety', 'install-check'],
    why: 'The TUI is the fastest way to use OpenCode and the one most tutorials assume. This lesson walks the first five minutes: launch, prompt, approve, read the result, and leave safely.',
    outcomes: [
      'Launch OpenCode in the folder you mean to work in.',
      'Send a prompt and approve one tool call.',
      'Exit without losing the session.',
    ],
    concepts: ['tui', 'session', 'permission', 'tool', 'diff'],
    steps: [
      { title: 'Open a terminal in a scratch folder', detail: 'Use a test project, not anything important. Run `opencode`.' },
      { title: 'Read the screen', detail: 'The prompt box is at the bottom. The session name and model are near it. The transcript fills the middle.' },
      { title: 'Ask something harmless', detail: 'Type: `List the files here and explain what this project is.` Press Enter.' },
      { title: 'Watch the agent work', detail: 'It will request reads or a directory listing. Approve with Enter if the action is read-only.' },
      { title: 'Open a diff', detail: 'Ask it to change one line in a small file. Read the diff before you approve. Reject with Escape if it is wrong.' },
      { title: 'Use the full diff view', detail: 'Run /diff. Press d to change scope, n and p to move between files, m to mark reviewed, v for split or unified, and q to close.' },
      { title: 'Switch tabs', detail: 'Ctrl+Tab and Ctrl+Shift+Tab move between tabs. Ctrl+Shift+T reopens one. Ctrl+P opens the command palette.' },
      { title: 'Ask off to the side', detail: 'Type /btw followed by a question. The answer stays out of the main transcript.' },
      { title: 'Switch model or agent', detail: 'Press Ctrl+X then M for models, Ctrl+X then A for agents.' },
      { title: 'Start a second session', detail: 'Press Ctrl+X then N. Press Ctrl+X then L to list sessions and switch back.' },
      { title: 'Leave cleanly', detail: 'Press Ctrl+C, or Ctrl+X then Q. The session stays on the server and can be reopened.' },
    ],
    watchFor: [
      'Escape interrupts the agent. It does not undo an edit that already happened.',
      'A startup crash in the wrong folder is usually a permissions or config problem, not a broken install.',
    ],
    selfCheck: [
      { q: 'Which key sequence opens the model picker?', a: 'Ctrl+X then M. F2 cycles recent models.' },
      { q: 'You closed the TUI. Where is the session?', a: 'On the server. Reopen it from the session list in any client.' },
    ],
    next: 'desktop',
  }),
  l('desktop', 'first', 1, 15, {
    skin: 'desktop',
    prereqs: ['what-is-opencode', 'lab-safety'],
    why: 'The desktop app is the easiest client to show someone who does not live in a terminal. It adds tabs, a file tree, and a built-in browser, and it shares sessions with everything else.',
    outcomes: [
      'Open a workspace and start a session in the desktop app.',
      'Run two agents in parallel tabs without mixing up their work.',
      'Find settings, updates, and the permission prompt.',
    ],
    concepts: ['desktop-app', 'session', 'permission', 'diff', 'project'],
    steps: [
      { title: 'Confirm which build you have', detail: 'This machine has the stable OpenCode desktop 2.4.6 (updated from beta `0.0.0-beta-19723`).' },
      { title: 'Open a workspace', detail: 'Choose a test folder. The workspace is the location for sessions you create here.' },
      { title: 'Create a session', detail: 'Send a small prompt. Watch the tool cards and the diff preview as the agent works.' },
      { title: 'Open a second tab', detail: 'Start another session and give it a different task. Switch tabs while both run.' },
      { title: 'Review a change', detail: 'Open the diff, read it, and approve or reject. The session shows who changed what.' },
      { title: 'Use the browser', detail: 'Open the built-in browser beside the agent when a task needs a page.' },
      { title: 'Check settings and updates', detail: 'Find Settings and the app update source. Do not upgrade during this course.' },
    ],
    watchFor: [
      'Two agents editing the same file will conflict. Use separate folders or worktrees.',
      'Labels in flows not driven (browser pane, diff commenting) remain unverified.',
    ],
    selfCheck: [
      { q: 'Why can the desktop app see a session created in the TUI?', a: 'Both are clients of the same server, and sessions are server-side.' },
      { q: 'What is the safest way to run two agents at once?', a: 'Give each one its own location, such as a separate worktree or folder.' },
    ],
    next: 'vscode',
  }),
  l('vscode', 'first', 1, 15, {
    skin: 'vscode',
    prereqs: ['what-is-opencode', 'lab-safety'],
    why: 'The VS Code extension keeps the agent next to the code you are reading. This lesson uses the UI labels verified from the installed extension source, so the steps match what you will actually see.',
    outcomes: [
      'Open the OpenCode sidebar and create a session.',
      'Use the composer with / and @.',
      'Approve a permission and read a diff without leaving the editor.',
    ],
    concepts: ['sidebar', 'vs-code', 'session', 'permission', 'diff'],
    steps: [
      { title: 'Open the panel', detail: 'Click the OpenCode icon in the activity bar, or press Ctrl+Shift+Alt+O.' },
      { title: 'Read the header', detail: 'You should see the session title, a Ready or Working state, and the + button.' },
      { title: 'Open the sessions drawer', detail: 'Press Ctrl+K to compare Recent, Projects, and Activity, and to switch between this folder and all projects.' },
      { title: 'Walk the ? menu', detail: 'Open ? and read the groups: session, review, workspace, configure, appearance, and the service rows.' },
      { title: 'Create a session', detail: 'Press + or run OpenCode: New Session (Ctrl+Shift+Alt+N).' },
      { title: 'Write a prompt', detail: 'Type in the composer. Use / for commands and @ for files, agents, skills, and references.' },
      { title: 'Approve a tool', detail: 'Enter allows once, A allows always, D or Escape rejects. Read the card before you choose.' },
      { title: 'Open a diff', detail: 'Use Review on a permission that changes files. Check every hunk before allowing.' },
      { title: 'Check usage', detail: 'Open the Usage drawer from the status strip to see tokens, cost, and cache share.' },
      { title: 'Verify the session is shared', detail: 'Open the same session in the TUI or desktop app. It is the same server-side conversation.' },
    ],
    watchFor: [
      'The extension version (1.24.9) is not the CLI version (2.4.6). Do not use one to judge the other.',
      'A rejected permission does not undo earlier approved edits.',
    ],
    selfCheck: [
      { q: 'Which key opens the sidebar?', a: 'Ctrl+Shift+Alt+O, or the OpenCode activity-bar icon.' },
      { q: 'Which key allows always for this pattern?', a: 'A, after you have read the permission card.' },
    ],
    next: 'auth',
  }),

  // ---------------------------------------------------------------- core
  l('auth', 'core', 2, 5, {
    why: 'Before trusting any result, prove you are talking to the right server and that it actually requires a password. This is also the first place you meet Basic auth.',
    outcomes: [
      'Show that an unauthenticated call is refused.',
      'Show that the same call works with the service password.',
      'Read the server version from the response.',
    ],
    concepts: ['basic-auth', 'service-json', 'version', 'status-code'],
    steps: [
      { title: 'Call without credentials', detail: 'The check sends `GET /api/info` with no authorization and expects 401.' },
      { title: 'Call with credentials', detail: 'The app attaches Basic auth from service.json and expects 200.' },
      { title: 'Compare versions', detail: 'The authenticated body must report 2.4.6.' },
    ],
    watchFor: ['A 200 without auth would mean the server is exposed or auth is disabled. Stop and investigate.'],
    selfCheck: [
      { q: 'Where does the password come from?', a: '`~/.config/opencode/service.json`, read server-side and never sent to the page.' },
      { q: 'What would a 401 on the authenticated call suggest?', a: 'The password changed or the server was restarted with new credentials.' },
    ],
    next: 'location',
  }),
  l('location', 'core', 2, 6, {
    why: 'Sessions are bound to a folder. If you do not know which folder a session uses, diffs and file reads look random. This lesson makes the location explicit.',
    outcomes: [
      'Read the server default location.',
      'Create a session with an explicit location.',
      'Explain why two sessions can see different files.',
    ],
    concepts: ['location', 'session', 'project'],
    steps: [
      { title: 'Read the default', detail: '`GET /api/location` reports where the server would start a session by default.' },
      { title: 'Pass a location', detail: 'Create a session with `location.directory` set to the lab path.' },
      { title: 'Compare', detail: 'The session location must match the lab, not the server default.' },
    ],
    watchFor: ['A path typo silently creates a session somewhere else. Compare the resolved path rather than the last folder name.'],
    selfCheck: [
      { q: 'Can one server hold sessions from two folders?', a: 'Yes. Each session still belongs to one location.' },
      { q: 'Why does the lab pass a location explicitly?', a: 'To avoid depending on whatever folder the server chose at startup.' },
    ],
    next: 'catalog',
  }),
  l('catalog', 'core', 2, 7, {
    why: 'OpenCode can have several agents, models, providers, and credentials configured. Reading the catalogs shows what your install can actually do, without guessing from a screenshot.',
    outcomes: [
      'List installed agents, models, and providers.',
      'Explain the difference between a provider and a model.',
      'Confirm that credentials are listed without exposing secrets.',
    ],
    concepts: ['agent', 'model', 'provider', 'credential'],
    steps: [
      { title: 'Read agents', detail: '`GET /api/agent` returns the configured agents and their modes.' },
      { title: 'Read models', detail: '`GET /api/model` returns the models the server can use.' },
      { title: 'Read providers and credentials', detail: 'The response shows which providers have credentials, never the secret values themselves.' },
    ],
    watchFor: ['A model in the list is not proof it is paid for or reachable. The first real call is the proof.'],
    selfCheck: [
      { q: 'What is the difference between a provider and a model?', a: 'A provider serves models. A model is one specific model offered by that provider.' },
      { q: 'Why do credential values not appear in the API?', a: 'The server only reports that a credential exists, so secrets cannot leak into a client.' },
    ],
    next: 'config',
  }),
  l('config', 'core', 2, 7, {
    why: 'Most surprising behavior comes from configuration: an agent you forgot, a permission rule, a plugin, or a command. This lesson reads the effective config and the catalogs it feeds.',
    outcomes: [
      'See the effective configuration the server is using.',
      'List commands, skills, and plugins.',
      'Know which config file wins between project and global.',
    ],
    concepts: ['config', 'command', 'skill', 'plugin'],
    steps: [
      { title: 'Read config', detail: '`GET /api/config` returns the effective settings for this server.' },
      { title: 'List commands and skills', detail: 'Check that the names you expect are present before using them.' },
      { title: 'List plugins', detail: 'Plugins run code. Know which ones are loaded on your machine.' },
    ],
    watchFor: ['Project config overrides global config, and a running server may not have reloaded a change.'],
    selfCheck: [
      { q: 'Where does project config live?', a: 'In the project tree, typically `opencode.json` or `.opencode/`. It takes precedence over global config.' },
      { q: 'Why list plugins before debugging odd behavior?', a: 'Plugins can change behavior, and an unknown plugin is a likely cause.' },
    ],
    next: 'sessions',
  }),
  l('sessions', 'core', 2, 8, {
    why: 'Sessions are the unit you create, inspect, share, and delete. This lesson creates a disposable one and looks at the real message shape, including the parts array that trips up new API users.',
    outcomes: [
      'Create a session in the lab and get its ID.',
      'Inject context without asking for a reply.',
      'Read messages as parts, not as one string.',
    ],
    concepts: ['session', 'message', 'part', 'location'],
    steps: [
      { title: 'Create', detail: '`POST /api/session` with a title and the lab location.' },
      { title: 'Add context', detail: 'Send a prompt with `resume: false` so it is stored without starting a model turn.' },
      { title: 'Read messages', detail: '`GET /api/session/{id}/message` returns messages whose `content` is an array of parts.' },
      { title: 'Delete', detail: 'Remove the disposable session. Deleting is permanent.' },
    ],
    watchFor: ['`resume: false` queues context, it does not get an answer. Waiting for a reply here will hang.'],
    selfCheck: [
      { q: 'What does a session ID look like?', a: 'It starts with `ses_`.' },
      { q: 'Where is the assistant text inside a message?', a: 'In the text parts of the `content` array.' },
    ],
    next: 'events',
  }),
  l('events', 'core', 2, 12, {
    requiresModel: true,
    why: 'Polling for an answer is how clients get stuck. OpenCode pushes events, and completion is an event, not the first message. This lesson subscribes first, sends one tiny prompt, and finishes on the execution event.',
    outcomes: [
      'Subscribe to `/api/event` before sending work.',
      'Name the event that means the turn finished.',
      'Avoid treating a queued message as a completed answer.',
    ],
    concepts: ['event', 'sse', 'session', 'permission'],
    steps: [
      { title: 'Subscribe first', detail: 'Open the event stream and wait for the connection event.' },
      { title: 'Then send', detail: 'Post a one-line prompt. If you send first, fast events can be missed.' },
      { title: 'Watch the sequence', detail: 'You should see execution start, then either succeeded, failed, or interrupted.' },
      { title: 'Treat pauses as pauses', detail: 'A permission or form event means the run is waiting, not finished.' },
      { title: 'Clean up', detail: 'Delete the lab session after the run.' },
    ],
    watchFor: [
      'This lesson calls the model and may cost a fraction of a cent. It is marked and asks first.',
      'A timeout is not proof of failure. Check the session status before retrying.',
    ],
    selfCheck: [
      { q: 'Which event means the turn completed?', a: '`session.execution.succeeded` for success. Failure and interrupt have their own events.' },
      { q: 'Why subscribe before sending?', a: 'So completion and tool events cannot happen before you are listening.' },
    ],
    next: 'permissions',
  }),
  l('permissions', 'core', 2, 7, {
    why: 'Approvals are the safety system, and they are also the most common "it froze" report. This lesson reads the pending permission and form endpoints so you can recognise a paused run.',
    outcomes: [
      'Tell a paused run from a failed run.',
      'Read pending permissions and forms.',
      'Explain allow once versus allow always.',
    ],
    concepts: ['permission', 'form', 'tool'],
    steps: [
      { title: 'List pending permissions', detail: '`GET /api/permission` returns requests waiting for a person.' },
      { title: 'List pending forms', detail: '`GET /api/form` returns structured questions.' },
      { title: 'Read the decision fields', detail: 'A permission names the tool, the target, and the choices you can return.' },
    ],
    watchFor: ['Approving without reading the target is how an agent edits the wrong file.'],
    selfCheck: [
      { q: 'The agent stopped producing output. First check?', a: 'Whether a permission or form is pending.' },
      { q: 'What is the difference between allow once and allow always?', a: 'Allow once covers this call. Allow always covers matching calls for the rest of the session or pattern.' },
    ],
    next: 'files',
  }),
  l('files', 'core', 2, 6, {
    why: 'The agent reads and searches your workspace through the server. Knowing which read surfaces exist explains what it can see, and which paths are outside its range.',
    outcomes: [
      'List a directory through the API.',
      'Read VCS state and references.',
      'Explain why a file outside the location is invisible.',
    ],
    concepts: ['location', 'tool', 'reference', 'project'],
    steps: [
      { title: 'List the lab', detail: '`GET /api/fs/list?path=...` shows the folder contents.' },
      { title: 'Read VCS state', detail: 'The VCS endpoints report branch and changes for the location.' },
      { title: 'Check references', detail: 'References are extra context sources, separate from the folder itself.' },
    ],
    watchFor: ['Path traversal outside the location is restricted. That is a feature, not a bug.'],
    selfCheck: [
      { q: 'Why can the agent read one project but not another?', a: 'Sessions are bound to a location. Only that tree is in scope.' },
      { q: 'What is a reference?', a: 'Named extra context configured for the workspace, distinct from an attached file.' },
    ],
    next: 'projects',
  }),
  l('projects', 'core', 2, 5, {
    why: 'OpenCode tracks projects and can create git worktrees. This matters the moment you run two agents in parallel and they both try to edit the same file.',
    outcomes: [
      'List projects and worktrees.',
      'Explain when a worktree beats two sessions in one folder.',
      'Know that worktrees are real directories on disk.',
    ],
    concepts: ['project', 'worktree', 'location'],
    steps: [
      { title: 'List projects', detail: '`GET /api/project` returns the tracked workspaces.' },
      { title: 'List worktrees', detail: 'The worktree endpoint reports extra checkouts and their paths.' },
      { title: 'Connect the idea', detail: 'A worktree is a location. A session in it is isolated from the main checkout.' },
    ],
    watchFor: ['A worktree shares the git history of the repository. Deleting the folder does not delete the branch.'],
    selfCheck: [
      { q: 'Two agents need to edit the same file at once. Best setup?', a: 'Give each agent its own worktree or copy so their edits cannot collide.' },
      { q: 'Is a worktree a git branch?', a: 'No. It is a folder checked out to a branch. The branch can be shared.' },
    ],
    next: 'mcp',
  }),
  l('mcp', 'core', 2, 5, {
    why: 'MCP is how OpenCode reaches tools outside the workspace. Even if you do not configure one today, you need to recognise the status and the failure modes.',
    outcomes: [
      'List configured MCP servers and their status.',
      'Explain the difference between a local and a remote server.',
      'Recognise a failed connection as a config problem.',
    ],
    concepts: ['mcp', 'tool', 'config'],
    steps: [
      { title: 'List servers', detail: '`GET /api/mcp` returns configured servers and whether they connected.' },
      { title: 'Read the status', detail: 'A server can be configured but disconnected. The tools it offers are then unavailable.' },
      { title: 'Separate concerns', detail: 'MCP failures do not break the API or the session. They only remove those tools.' },
    ],
    watchFor: ['Never paste MCP environment variables or tokens into a lesson result or a screenshot.'],
    selfCheck: [
      { q: 'An MCP tool is missing. First check?', a: 'Whether its server is connected in `GET /api/mcp`.' },
      { q: 'Does an MCP failure stop the whole session?', a: 'No. The rest of OpenCode keeps working without those tools.' },
    ],
    next: 'observability',
  }),
  l('observability', 'core', 2, 6, {
    why: 'Debug, usage, flags, migration, and web search answer the questions you will ask when something feels off: what model ran, what it cost, what is enabled, and what changed.',
    outcomes: [
      'Read usage and limits.',
      'Read feature flags and debug state.',
      'Know where migration information lives.',
    ],
    concepts: ['usage', 'cost', 'gate', 'config'],
    steps: [
      { title: 'Read usage', detail: 'Usage endpoints report tokens and budgets for the account or session.' },
      { title: 'Read flags', detail: 'Flags show which optional behaviors are on for this server.' },
      { title: 'Read web search', detail: 'The endpoint lists configured search providers.' },
    ],
    watchFor: ['A budget limit can make a model call fail even when the provider is healthy.'],
    selfCheck: [
      { q: 'A call failed with a budget error. Where do you look?', a: 'Usage and limits for the account, not the model catalog.' },
      { q: 'What do feature flags tell you?', a: 'Which optional behaviors the server currently has enabled.' },
    ],
    next: 'prompting',
  }),

  // ---------------------------------------------------------------- skills
  l('prompting', 'skills', 2, 10, {
    skin: 'tui',
    prereqs: ['tui'],
    why: 'Most disappointing agent runs are vague prompts, missing context, or an unstated constraint. This lesson is about giving the model enough to succeed, without pasting the whole repository.',
    outcomes: [
      'Write a prompt with a goal, a location, and a constraint.',
      'Attach files with @ and run a shell command with !.',
      'Know when to start a fresh session instead of adding more.',
    ],
    concepts: ['session', 'reference', 'attachment', 'context-window'],
    steps: [
      { title: 'State the goal', detail: 'Say what should be true when the task is done, not only what to do first.' },
      { title: 'Point at the evidence', detail: 'Use @ to attach the file or folder the task concerns. Attach the test alongside the source.' },
      { title: 'Name the constraint', detail: 'Say what must not change: public API, schema, formatting, dependencies.' },
      { title: 'Ask for a plan first', detail: 'For a larger task, ask the plan agent to outline steps before editing anything.' },
      { title: 'Verify the result', detail: 'Ask it to run the test or the build. Read the output instead of trusting the summary.' },
      { title: 'Use ! for a command', detail: 'A line starting with ! runs a shell command directly. Escape leaves shell mode without running.' },
    ],
    watchFor: [
      'A prompt that says "fix it" without naming the failure leaves the model guessing.',
      'Very long sessions lose early detail. Start fresh when the topic changes.',
    ],
    selfCheck: [
      { q: 'What key attaches a file in the TUI?', a: 'Type @ and pick the path.' },
      { q: 'What is the risk of a huge prompt?', a: 'It can exceed the context window or bury the important detail. Attach the relevant file instead.' },
    ],
    next: 'provider-setup',
  }),
  l('provider-setup', 'skills', 2, 10, {
    why: 'A model call needs a provider credential. Without one, every client opens and then fails at the first prompt. This lesson checks what is configured and adds a key without putting it in your project.',
    outcomes: [
      'List configured providers and credentials.',
      'Add a provider credential safely.',
      'Choose a model and prove it with one tiny prompt.',
    ],
    concepts: ['provider', 'credential', 'model', 'cost'],
    steps: [
      { title: 'Check what exists', detail: 'Run `opencode auth list`. An empty list is the most common reason a first prompt fails.' },
      { title: 'Add a provider', detail: 'Run `opencode auth login`, pick a provider, and paste the key into the prompt.' },
      { title: 'Or use the Lab BYOK page', detail: 'Open **BYOK keys** in the sidebar, choose the provider, and paste the key there. The Lab forwards it to your server vault and never stores it; the field clears after submit.' },
      { title: 'Keep the key out of the repo', detail: 'Never write a key into `opencode.json`, a `.env` file, or a commit. Use the auth store or an environment variable.' },
      { title: 'Pick a model', detail: 'List models and choose one you can afford. A smaller model is fine for the first prompt.' },
      { title: 'Prove it', detail: 'Send one short prompt in the TUI. A reply proves the credential, model, and network path together.' },
      { title: 'Check what it cost', detail: 'Open usage data or the sidebar Usage drawer. Know the price before running long loops.' },
    ],
    watchFor: [
      'A provider can appear in the list while every call still fails on quota or a bad key.',
      'A key pasted into a chat becomes part of that session transcript. Revoke it if that happens.',
    ],
    selfCheck: [
      { q: 'Where should a provider key live?', a: 'In the auth store or an environment variable, never in project files or chat.' },
      { q: 'A prompt fails immediately on a model you just added. First check?', a: 'The credential and the account quota, not the code.' },
    ],
    next: 'agents-models',
  }),
  l('agents-models', 'skills', 2, 9, {
    skin: 'tui',
    why: 'Model selection is the knob people reach for first, but the agent usually matters more. This lesson explains what changes when you switch each one, and how to do it in every client.',
    outcomes: [
      'Explain what an agent controls versus a model.',
      'Switch agents and models in the TUI, desktop, and sidebar.',
      'Choose a cheaper model deliberately for a mechanical task.',
    ],
    concepts: ['agent', 'subagent', 'model', 'provider', 'cost'],
    steps: [
      { title: 'Switch agent in the TUI', detail: 'Ctrl+X then A. Shift+Tab cycles agents.' },
      { title: 'Switch model in the TUI', detail: 'Ctrl+X then M. F2 cycles recent models.' },
      { title: 'Read the difference', detail: 'The agent sets instructions and tools. The model sets reasoning and cost.' },
      { title: 'Use subagents', detail: 'A parent agent can start subagents for scoped work. They do not share the main transcript.' },
      { title: 'Check the cost of a run', detail: 'Usage data shows what the session spent.' },
    ],
    watchFor: [
      'A model that is listed can still fail on a missing credential or budget limit.',
      'Subagents can use a different model, which can change the quality of their part of the task.',
    ],
    selfCheck: [
      { q: 'You need a different set of tools, not a smarter model. What do you change?', a: 'The agent.' },
      { q: 'Where do you see what a run cost?', a: 'Usage data or the client Usage drawer.' },
    ],
    next: 'approval-and-diffs',
  }),
  l('approval-and-diffs', 'skills', 2, 10, {
    prereqs: ['permissions'],
    why: 'Approvals are where you stay in control. This lesson is the review habit: read the target, read the diff, and know what each answer means before you press a key.',
    outcomes: [
      'Read a permission card and identify the target file.',
      'Review a diff hunk by hunk.',
      'Know what allow once, allow always, and reject actually do.',
    ],
    concepts: ['permission', 'diff', 'tool', 'snapshot'],
    steps: [
      { title: 'Identify the target', detail: 'A permission names the tool and the path. Read the path before the prompt text.' },
      { title: 'Read the diff', detail: 'Look for deletes, renames, generated files, and changes outside the requested scope.' },
      { title: 'Decide once or always', detail: 'Allow once is the default habit. Allow always widens the pattern for this session.' },
      { title: 'Reject and redirect', detail: 'Reject with D or Escape, then say what to do differently.' },
      { title: 'Undo if needed', detail: 'In the TUI, Ctrl+X then U undoes. A snapshot is not a git commit.' },
    ],
    watchFor: [
      'A rejected permission does not revert edits that were already approved.',
      'An approval for a shell command is not limited to the file you had in mind.',
    ],
    selfCheck: [
      { q: 'Which key rejects in the VS Code sidebar?', a: 'D, or Escape.' },
      { q: 'What should you check before approving a delete?', a: 'The exact path and whether the content is recoverable from version control.' },
    ],
    next: 'sessions-and-undo',
  }),
  l('sessions-and-undo', 'skills', 2, 8, {
    skin: 'tui',
    why: 'Sessions are cheap. Creating a new one for a new topic keeps context clean, and knowing undo versus git prevents real loss.',
    outcomes: [
      'Create, list, and switch sessions in the TUI.',
      'Use undo and redo without confusing them for git.',
      'Export or inspect a session through the API.',
    ],
    concepts: ['session', 'snapshot', 'compaction', 'token'],
    steps: [
      { title: 'Create and switch', detail: 'Ctrl+X then N creates. Ctrl+X then L lists. Ctrl+O shows recent projects.' },
      { title: 'Undo and redo', detail: 'Ctrl+X then U and R. This is OpenCode undo, not a git operation.' },
      { title: 'Export', detail: 'The experimental session endpoints can export a session for review.' },
      { title: 'Know when to restart', detail: 'A long session that keeps forgetting early decisions should be replaced, not extended.' },
    ],
    watchFor: [
      'Undo restores file snapshots. It does not rewrite git history or remote state.',
      'Opening the same session in two clients is fine. Editing the same files from two sessions is not.',
    ],
    selfCheck: [
      { q: 'Does OpenCode undo create a git commit?', a: 'No. It restores a file snapshot.' },
      { q: 'When is a fresh session better?', a: 'When the topic changes or the context has grown noisy.' },
    ],
    next: 'remote-access',
  }),
  l('remote-access', 'skills', 2, 8, {
    why: 'OpenCode can pair a phone or a browser with your local server. It is genuinely useful and it is the easiest way to expose your workspace by accident. Learn the paired path and the rule that keeps it local.',
    outcomes: [
      'Explain what a pair link grants.',
      'Open a session from another device on your own network.',
      'Know when not to expose the server.',
    ],
    concepts: ['server', 'session', 'service-json', 'security'],
    steps: [
      { title: 'Read the pairing docs', detail: 'Open the official CLI Web page and read what `opencode pair` creates.' },
      { title: 'Pair one device', detail: 'Generate a link and open it on a phone or tablet on the same trusted network.' },
      { title: 'Confirm shared state', detail: 'The session should appear in both places because the server holds it.' },
      { title: 'Close the door', detail: 'Expire or revoke the pair link when you are done.' },
      { title: 'Know the exposure rule', detail: 'Do not bind the server to a public interface without authentication and TLS. A pair link is a credential.' },
    ],
    watchFor: [
      'A link that works for you may grant file access to anyone who has it.',
      'Public Wi-Fi is not a trusted network for a local server.',
    ],
    selfCheck: [
      { q: 'What does a pair link give the holder?', a: 'Access to your server and therefore your sessions and workspace, within the permissions you configured.' },
      { q: 'What makes a public bind unsafe?', a: 'No authentication or TLS means anyone who can reach the port may read or change your work.' },
    ],
    next: 'config-and-extend',
  }),
  l('config-and-extend', 'skills', 2, 10, {
    why: 'Once the basics work, configuration is how OpenCode becomes yours: default model, permissions, commands, skills, plugins, and MCP servers.',
    outcomes: [
      'Pick the right file for a setting: project, global, or cli.json.',
      'Add a command or skill and confirm it appears.',
      'Know the risk of a plugin or a broad permission rule.',
    ],
    concepts: ['config', 'cli-json', 'command', 'skill', 'plugin', 'mcp'],
    steps: [
      { title: 'Choose the scope', detail: 'Project config for the repo, global config for you, cli.json for terminal appearance.' },
      { title: 'Add a command', detail: 'Define it, restart if needed, then confirm it appears in completion.' },
      { title: 'Add a skill', detail: 'Place it in a configured skills directory and reference it explicitly.' },
      { title: 'Review permissions', detail: 'Broad allow rules remove the pause that protects you. Keep them narrow.' },
      { title: 'Connect an MCP server', detail: 'Add a server under the MCP section of config, restart if needed, then confirm it appears in `GET /api/mcp`.' },
      { title: 'Treat plugins as code', detail: 'A plugin runs with your access. Read it before installing.' },
    ],
    watchFor: [
      'A change to project config may need a new session or a server restart to take effect.',
      'A global allow rule follows you into every project.',
    ],
    selfCheck: [
      { q: 'Where does a terminal theme setting go?', a: '`~/.config/opencode/cli.json`, not project config.' },
      { q: 'Why are broad allow rules risky?', a: 'They approve matching tools without showing you the target, so a mistake can run unattended.' },
    ],
    next: 'exp-session',
  }),

  // ---------------------------------------------------------------- power
  l('exp-session', 'power', 3, 8, {
    why: 'The experimental session endpoints add stats, export, instructions, and terminal listing. They are useful, and they can change without notice.',
    outcomes: [
      'Use stats and export on a disposable session.',
      'Read session instructions and terminals.',
      'Treat the whole surface as unstable.',
    ],
    concepts: ['experimental', 'session', 'pty'],
    steps: [
      { title: 'Create a lab session', detail: 'Use the lab location, never a real project.' },
      { title: 'Read stats and export', detail: 'Inspect what the server records about the session.' },
      { title: 'List terminals', detail: 'The session terminal list is empty until a PTY is opened.' },
      { title: 'Delete', detail: 'Experimental writes still create real state. Clean up.' },
    ],
    watchFor: ['Experimental endpoints have no compatibility promise across versions.'],
    selfCheck: [
      { q: 'What makes an operation experimental here?', a: 'Its path starts with `/api/experimental/`, or its tag is `experimental` or `voice`.' },
      { q: 'Should production code depend on these routes?', a: 'Only with a version pin and a fallback. They can change.' },
    ],
    next: 'generation',
  }),
  l('generation', 'power', 3, 10, {
    requiresModel: true,
    why: 'OpenCode can generate text directly and expose voice models, outside a normal coding session. This lesson reads the model list and, if you allow it, runs one tiny generation.',
    outcomes: [
      'Read available generation and voice models.',
      'Run one small direct generation intentionally.',
      'Know the difference between this and a session prompt.',
    ],
    concepts: ['model', 'provider', 'cost', 'experimental'],
    steps: [
      { title: 'Read the models', detail: 'List generation models and voice models. Availability depends on credentials.' },
      { title: 'Decide about cost', detail: 'The model call is optional and marked. Skip it and the lesson records skipped.' },
      { title: 'Run once', detail: 'A short generation proves the path without spending real money.' },
    ],
    watchFor: ['A direct generation has no session transcript and no tools. It is not a coding agent run.'],
    selfCheck: [
      { q: 'How is direct generation different from a session prompt?', a: 'It returns text without tools or a persistent conversation.' },
      { q: 'What happens if you do not allow the model call?', a: 'The lesson is skipped, not failed, and nothing is spent.' },
    ],
    next: 'automation',
  }),
  l('automation', 'power', 3, 10, {
    why: 'Automations run work later, on a schedule or trigger. They are powerful and easy to leave behind, so this lesson creates one, pauses it, and deletes it.',
    outcomes: [
      'Create a future automation with a shell action.',
      'Pause, resume, and delete it.',
      'Read jobs and the artifact gate.',
    ],
    concepts: ['experimental', 'session', 'gate'],
    steps: [
      { title: 'Create with a session', detail: 'A shell action requires a sessionID. Without one, create returns 400.' },
      { title: 'Use a far-future trigger', detail: 'An `at` trigger of `in 2 hours` prevents it running during the lesson.' },
      { title: 'Pause and resume', detail: 'Confirm the state changes before you delete.' },
      { title: 'Delete', detail: 'Never leave a lab automation behind. It can run later.' },
    ],
    watchFor: [
      'Never create a repeating automation just to watch it. Delete it before it fires.',
      'Artifacts are gated off here and return 403 until enabled in config.',
    ],
    selfCheck: [
      { q: 'Why use a far-future trigger?', a: 'So the automation cannot execute while you are still learning.' },
      { q: 'What does a 403 on artifacts mean?', a: 'The feature is disabled by a gate in config, not broken.' },
    ],
    next: 'blobs',
  }),
  l('blobs', 'power', 3, 8, {
    why: 'Blobs store small binary or text objects for the server. The media and filesystem surfaces build on the same idea. This lesson creates a zero-byte blob and removes it.',
    outcomes: [
      'Create, read, and delete a blob.',
      'List the media and filesystem surfaces.',
      'Recognise when a write actually persists.',
    ],
    concepts: ['experimental', 'tool'],
    steps: [
      { title: 'Create', detail: 'Use the lab prefix in the name so cleanup can find it.' },
      { title: 'Read back', detail: 'Confirm the content and metadata match what you sent.' },
      { title: 'Delete', detail: 'A blob that is not deleted stays on the server.' },
    ],
    watchFor: ['Blob names are how cleanup identifies lab state. Do not reuse real names.'],
    selfCheck: [
      { q: 'Why is the blob zero-byte?', a: 'To prove the lifecycle without storing anything meaningful.' },
      { q: 'What proves the delete worked?', a: 'A follow-up read returns 404 or the blob is absent from the list.' },
    ],
    next: 'platform',
  }),
  l('platform', 'power', 3, 9, {
    why: 'Machines, push, spaces, and PTYs are the most platform-shaped parts of the API. Most are gated, so the lesson is as much about reading the gate as using the feature.',
    outcomes: [
      'Read the platform surfaces and their gates.',
      'Explain why a 403 is useful evidence.',
      'List session terminals and understand the empty result.',
    ],
    concepts: ['experimental', 'gate', 'pty', 'terminal'],
    steps: [
      { title: 'Read machines', detail: 'Expect 403 if machines are disabled. That is the gate working.' },
      { title: 'Read push and spaces', detail: 'Push usually returns empty device and session lists. Spaces expose revisions.' },
      { title: 'List terminals', detail: 'A session with no PTY returns an empty list.' },
    ],
    watchFor: ['Do not enable a gate just to make a lesson pass. Record the 403 instead.'],
    selfCheck: [
      { q: 'What does a 403 with a message about config mean?', a: 'The feature exists but is disabled. Enable it only if you actually need it.' },
      { q: 'Why is a PTY different from a normal shell tool call?', a: 'It keeps an interactive terminal alive between calls.' },
    ],
    next: 'capstone',
  }),

  // ---------------------------------------------------------------- finish
  l('capstone', 'finish', 4, 15, {
    why: 'This is the whole system in one exercise: create a session through the API, find it in the clients, add context, and delete it. If this works, you understand the architecture.',
    outcomes: [
      'Create one session and see it from more than one client.',
      'Add context without triggering a model turn.',
      'Clean up completely.',
    ],
    concepts: ['session', 'client', 'location', 'message'],
    steps: [
      { title: 'Create through the API', detail: 'Use the lab location and a lab- title.' },
      { title: 'Find it in each client', detail: 'Open the session list in the TUI or desktop app. The same ID should appear.' },
      { title: 'Add context', detail: 'Send a message with `resume: false` and confirm it is stored.' },
      { title: 'Read the messages', detail: 'Check the parts array and the role of each message.' },
      { title: 'Delete', detail: 'Remove the session. Confirm it is gone from the list.' },
    ],
    watchFor: ['A client that needs a refresh to see a new session is not broken. It may cache the list.'],
    selfCheck: [
      { q: 'What proves the clients share state?', a: 'The same session ID and content appear in each client.' },
      { q: 'What proves cleanup worked?', a: 'The session is absent from a follow-up list request.' },
    ],
    next: 'audit',
  }),
  l('audit', 'finish', 4, 6, {
    why: 'Versions change. This lesson checks your install against the catalog and changelog so you know whether the course still matches your machine.',
    outcomes: [
      'Compare your server version with the course baseline.',
      'Read the operation and experimental counts.',
      'Know where to look after an upgrade.',
    ],
    concepts: ['version', 'experimental', 'config'],
    steps: [
      { title: 'Read the version', detail: 'The server reports 2.4.6 in this capture. A different number means the course may be stale.' },
      { title: 'Compare counts', detail: '207 operations, 91 experimental, 33 tags.' },
      { title: 'Check the matrix', detail: 'The feature matrix records where each feature was first seen and where to re-check it.' },
    ],
    watchFor: ['Do not upgrade OpenCode to match the course. Refresh the course instead.'],
    selfCheck: [
      { q: 'Your server reports 2.5.0. What now?', a: 'Refresh the catalog and matrix before trusting lesson results.' },
      { q: 'Where is the changelog archive?', a: 'The Changelogs page and `docs/opencode-api/changelogs/`.' },
    ],
    next: 'troubleshooting',
  }),
  l('troubleshooting', 'finish', 4, 12, {
    why: 'Nearly every OpenCode failure is one of a few states: the server is down, auth failed, a gate is closed, the run is waiting for you, the port is taken, or the version moved. Learn the order to check and you will not reinstall over a typo.',
    outcomes: [
      'Diagnose 400, 401, 403, and 404 without guessing.',
      'Tell a paused run from a failed run.',
      'Recognise version drift and port conflicts.',
    ],
    concepts: ['server', 'status-code', 'basic-auth', 'gate', 'permission', 'form', 'version'],
    steps: [
      { title: 'Check the server first', detail: '`GET /api/info` should answer. If it does not, nothing else matters. Start or restart the service.' },
      { title: 'Read the status code', detail: '401 means auth. 403 means the feature or action is closed. 400 means the body or query is wrong. 404 means the path or item is missing.' },
      { title: 'Check for a pause', detail: 'If a run is silent, list pending permissions and forms before assuming a crash.' },
      { title: 'Check the version', detail: 'A 404 on an endpoint that should exist usually means the course and the server disagree. Refresh the catalog.' },
      { title: 'Check the port', detail: 'If the app cannot connect, confirm the URL in `service.json` and whether another process owns the port.' },
      { title: 'Do not reinstall yet', detail: 'Reinstalling replaces evidence. Read the error, check the gate, then decide.' },
    ],
    watchFor: [
      'A 403 with a config message is a closed gate, not a broken install.',
      '`POST /api/experimental/session/{id}/wait` returned 404 for idle sessions in this capture despite its description.',
      'An approval prompt that nobody answers looks exactly like a hang.',
    ],
    selfCheck: [
      { q: 'The TUI is silent and the spinner does not stop. First two checks?', a: 'Server health, then pending permissions or forms.' },
      { q: 'You get 403 on machines. What does it mean?', a: 'The machines feature is disabled by a gate in config. Enable it only if you need it.' },
      { q: 'Every call returns 401. What do you check?', a: 'The service password in `service.json` and whether the server restarted with new credentials.' },
    ],
    next: 'reset',
  }),
  l('reset', 'finish', 4, 3, {
    why: 'Good experiments end with a clean lab. This check removes only the state the course created and leaves your real sessions alone.',
    outcomes: [
      'Delete lab-prefixed state.',
      'Verify that other sessions remain.',
      'Reset course progress if you want a fresh start.',
    ],
    concepts: ['lab', 'session'],
    steps: [
      { title: 'Remove lab sessions', detail: 'Only titles starting with `lab-` are deleted.' },
      { title: 'Remove lab automations and blobs', detail: 'Same prefix rule.' },
      { title: 'Keep your work', detail: 'Anything without the prefix is untouched.' },
    ],
    watchFor: ['Deletion is permanent. The prefix is the only thing separating an experiment from real work.'],
    selfCheck: [
      { q: 'A session is named "my real work". Will Reset delete it?', a: 'No. It does not start with `lab-`.' },
      { q: 'Does Reset delete course progress?', a: 'The Reset lab button deletes lab state and clears progress. Use Export first if you want a copy.' },
    ],
    next: null,
  }),
];

export const lessonById = Object.fromEntries(curriculum.map((lesson) => [lesson.id, lesson]));
export const moduleById = Object.fromEntries(modules.map((module) => [module.id, module]));

export function lessonsInModule(id) {
  return curriculum.filter((lesson) => lesson.module === id);
}
