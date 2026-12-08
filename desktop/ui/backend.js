const tauri = window.__TAURI__;
const invoke = tauri?.core?.invoke;
const listen = tauri?.event?.listen;

if (!invoke) {
  document.body.innerHTML = '<main style="padding:40px;font-family:system-ui;color:#e6edf3;background:#0b0f14;height:100vh"><h1>OpenCode Learning Lab needs Tauri</h1><p>This build is the desktop app. Run <code>npm run tauri dev</code> or install the packaged app.</p></main>';
  throw new Error('Tauri API unavailable');
}

let data = null;
let progress = { completed: [], manual: [], runs: [] };
let labDir = '';
let initialized = null;

async function loadData() {
  const read = async (name) => {
    const response = await fetch(`./data/${name}`);
    if (!response.ok) throw new Error(`Missing ${name}`);
    return response.text();
  };
  const [catalog, changelogs, guides, matrix, docsIndex, glossary, lessons, curriculum] = await Promise.all([
    read('catalog.json').then(JSON.parse),
    read('changelogs.json').then(JSON.parse),
    read('guides.json').then(JSON.parse),
    read('matrix.md'),
    read('docs-index.json').then(JSON.parse),
    read('glossary.json').then(JSON.parse),
    read('lessons.json').then(JSON.parse),
    read('curriculum.json').then(JSON.parse),
  ]);
  return { catalog, changelogs, guides, matrix, docsIndex, glossary, lessons, curriculum };
}

export async function initBackend() {
  if (initialized) return initialized;
  initialized = (async () => {
    data = await loadData();
    labDir = await invoke('lab_dir');
    progress = { completed: [], manual: [], runs: [], steps: {}, ...(await invoke('progress_read')) };
    return { labDir, progress };
  })();
  return initialized;
}

export function getLabDir() { return labDir; }
export function getCatalog() { return data.catalog; }
export function getChangelogs() { return data.changelogs; }
export function getDocsIndex() { return data.docsIndex; }
function parseText(text) {
  try { return JSON.parse(text); } catch { return text; }
}

export async function ocCall(method, path, body, options = {}) {
  const result = await invoke('oc_request', {
    method,
    path,
    body: body === undefined ? null : body,
    authenticated: options.authenticated !== false,
  });
  return { ...result, data: parseText(result.text ?? '') };
}

export async function ok(method, path, body, options) {
  const result = await ocCall(method, path, body, options);
  if (result.status < 200 || result.status >= 300) {
    throw new Error(`${method} ${path} -> ${result.status} ${String(result.text ?? '').slice(0, 240)}`);
  }
  return result.data;
}

export async function createLabSession(title) {
  const result = await ok('POST', '/api/session', { title, location: { directory: labDir } });
  return result.data;
}
export async function deleteSession(id) {
  await ocCall('DELETE', `/api/session/${id}`);
}
export async function listAll(pathname) {
  const result = await ocCall('GET', pathname);
  return result.status === 200 ? (result.data?.data ?? []) : [];
}
export async function cleanupLabState() {
  const sessions = await listAll('/api/session?search=lab-&limit=100');
  for (const session of sessions) {
    if (typeof session.title === 'string' && session.title.startsWith('lab-')) await ocCall('DELETE', `/api/session/${session.id}`);
  }
  const automations = await listAll('/api/experimental/automation');
  for (const automation of automations) {
    if (typeof automation.name === 'string' && automation.name.startsWith('lab-')) await ocCall('DELETE', `/api/experimental/automation/${automation.id}`);
  }
  const blobs = await listAll('/api/experimental/blob?limit=100');
  for (const blob of blobs) {
    if (typeof blob.name === 'string' && blob.name.startsWith('lab-')) await ocCall('DELETE', `/api/experimental/blob/${blob.id}`);
  }
}

export function loadProgress() { return progress; }
export async function saveProgress(next) {
  progress = { ...next, updatedAt: new Date().toISOString() };
  await invoke('progress_write', { value: progress });
}
export async function markComplete(id, mode = 'auto') {
  if (!progress.completed.includes(id)) progress.completed.push(id);
  if (mode === 'guided' && !progress.manual.includes(id)) progress.manual.push(id);
  await saveProgress(progress);
}
export async function recordRun(id, result) {
  progress.runs = [{ id, at: new Date().toISOString(), ok: Boolean(result.ok), skipped: Boolean(result.skipped) }, ...(progress.runs ?? [])].slice(0, 50);
  await saveProgress(progress);
}
export async function resetProgress() {
  progress = { completed: [], manual: [], runs: [], steps: {} };
  await invoke('progress_write', { value: progress });
  return progress;
}

export async function saveSteps(id, steps) {
  progress.steps = progress.steps ?? {};
  progress.steps[id] = Array.isArray(steps) ? steps : [];
  await saveProgress(progress);
  return { ok: true, progress };
}

export async function proxyGet(path) {
  const result = await ocCall('GET', path);
  return { status: result.status, text: result.text ?? '' };
}

export async function checkUpdate() {
  const current = await invoke('app_version');
  return invoke('check_update', { current });
}

let eventStop = null;
export async function subscribeEvents(onEvent) {
  if (eventStop) await eventStop();
  const unlisten = await listen('oc-event', (event) => onEvent(event.payload));
  try {
    await invoke('start_events', { types: [] });
  } catch (error) {
    await unlisten();
    throw error;
  }
  eventStop = async () => {
    await unlisten();
    await invoke('stop_events');
    eventStop = null;
  };
  return eventStop;
}

export async function api(path, options = {}) {
  await initBackend();
  const method = (options.method ?? 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : undefined;

  if (path === '/app-api/health') return invoke('service_info');
  if (path === '/app-api/catalog') return data.catalog;
  if (path === '/app-api/lessons') return data.lessons;
  if (path === '/app-api/curriculum') return data.curriculum;
  if (path === '/app-api/glossary') return data.glossary;
  if (path === '/app-api/progress') return progress;
  if (path === '/app-api/changelogs') return data.changelogs;
  if (path === '/app-api/guides') return Object.values(data.guides).map(({ file, title }) => ({ file, title }));
  if (path === '/app-api/docs-index') return data.docsIndex;
  if (path === '/app-api/progress/steps' && method === 'POST') {
    progress.steps = progress.steps ?? {};
    progress.steps[body?.id] = Array.isArray(body?.steps) ? body.steps : [];
    await invoke('progress_write', { value: progress });
    return { ok: true, progress };
  }
  if (path.startsWith('/app-api/guides/')) {
    const file = decodeURIComponent(path.slice('/app-api/guides/'.length));
    const guide = data.guides[file];
    if (!guide) throw new Error('Guide not found');
    return guide.text;
  }
  if (path === '/app-api/matrix') return data.matrix;
  if (path === '/app-api/progress/reset' && method === 'POST') {
    await cleanupLabState();
    return { ok: true, progress: await resetProgress() };
  }
  if (path.startsWith('/app-api/lessons/') && path.endsWith('/run') && method === 'POST') {
    const id = path.split('/')[3];
    const module = await import('./lessons.js');
    const lesson = module.lessons.find((item) => item.id === id);
    if (!lesson) throw new Error(`Lesson ${id} has no automatic check in the desktop build`);
    const result = await module.runLesson(lesson, { withModel: Boolean(body?.withModel) });
    if (result?.guided) { await recordRun(id, { ok: true }); return { ok: true, guided: true, evidence: result.evidence ?? [], checklist: result.checklist ?? [] }; }
    if (result?.skipped) { await recordRun(id, { ok: false, skipped: true }); return { ok: false, skipped: true, evidence: result.evidence ?? [] }; }
    await markComplete(id, 'auto');
    await recordRun(id, { ok: true });
    return { ok: true, evidence: result?.evidence ?? result ?? [] };
  }
  if (path.startsWith('/app-api/lessons/') && path.endsWith('/complete') && method === 'POST') {
    const id = path.split('/')[3];
    const lesson = data.lessons.find((item) => item.id === id);
    if (!lesson) throw new Error('Unknown lesson');
    await markComplete(id, lesson.mode ?? 'auto');
    return { ok: true, progress };
  }
  if (path === '/app-api/integrations' && method === 'GET') {
    const result = await ocCall('GET', '/api/integration');
    const list = result.data?.data ?? result.data ?? [];
    return {
      ok: true,
      integrations: (Array.isArray(list) ? list : [])
        .map((item) => ({
          id: String(item.id ?? ''),
          name: String(item.name ?? item.id ?? ''),
          methods: [...new Set((Array.isArray(item.methods) ? item.methods : []).map((m) => (typeof m === 'string' ? m : String(m.type ?? m.id ?? ''))).filter(Boolean))],
        }))
        .filter((item) => item.id)
        .sort((a, b) => a.name.localeCompare(b.name)),
    };
  }
  if (path === '/app-api/provider-key' && method === 'POST') {
    const integrationID = String(body?.integrationID ?? '');
    const key = typeof body?.key === 'string' ? body.key.trim() : '';
    const label = typeof body?.label === 'string' ? body.label.trim().slice(0, 80) : '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(integrationID)) return { ok: false, status: 400, message: 'Invalid provider selection.' };
    if (!key || key.length < 8 || key.length > 1024 || /\s/.test(key)) return { ok: false, status: 400, message: 'Enter a valid API key (8-1024 characters, no spaces).' };
    const scrub = (text) => String(text ?? '').split(key).join('[redacted]').slice(0, 240);
    try {
      const result = await ocCall('POST', `/api/integration/${integrationID}/connect/key`, { key, ...(label ? { label } : {}) });
      const ok = result.status >= 200 && result.status < 300;
      const upstream = result.data?.message ?? result.data?.error ?? (typeof result.data === 'string' ? result.data : '') ?? result.text ?? '';
      return { ok, status: result.status, message: ok ? 'Key saved by your OpenCode server.' : scrub(upstream) || `The provider rejected the key (HTTP ${result.status}).` };
    } catch (error) {
      return { ok: false, status: 0, message: scrub(error.message) || 'Could not reach the OpenCode server.' };
    }
  }
  throw new Error(`Unknown app endpoint: ${method} ${path}`);
}

export async function apiText(path) {
  await initBackend();
  if (path === '/app-api/matrix') return data.matrix;
  if (path.startsWith('/app-api/guides/')) {
    const file = decodeURIComponent(path.slice('/app-api/guides/'.length));
    return data.guides[file]?.text ?? '';
  }
  throw new Error(`Unknown text endpoint: ${path}`);
}
