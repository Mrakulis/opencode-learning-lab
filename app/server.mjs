import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { appRoot, baseUrl, call, getPassword, labDir, cleanupLabState } from './lib/opencode.mjs';
import { buildCatalog, listChangelogs, listGuides, readGuide } from './lib/catalog.mjs';
import { lessons, publicLesson, findLesson } from './lib/lessons.mjs';
import { loadProgress, markComplete, recordRun, resetProgress, saveProgress } from './lib/progress.mjs';
import { docsIndex } from './lib/docs-index.mjs';
import { curriculum, lessonsInModule, modules } from './lib/curriculum.mjs';
import { glossary } from './lib/glossary.mjs';

const publicDir = path.join(appRoot, 'public');
const catalog = buildCatalog();
const changelogs = listChangelogs();
const port = Number(process.env.PORT ?? 4173);

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(body);
}
function sendText(res, status, text, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(text);
}
async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON body'), { status: 400 });
  }
}
const allowedHosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
function isSameOrigin(req) {
  const host = (req.headers.host ?? '').toLowerCase();
  if (!allowedHosts.has(host)) return false;
  const origin = req.headers.origin;
  return !origin || origin.toLowerCase() === `http://${host}`;
}
function staticFile(res, file) {
  const safe = path.normalize(file).replace(/^(\.\.[\\/])+/, '');
  const target = path.join(publicDir, safe);
  if (!target.startsWith(publicDir) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
    sendText(res, 404, 'Not found');
    return;
  }
  const ext = path.extname(target);
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };
  res.writeHead(200, { 'content-type': types[ext] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(target).pipe(res);
}
async function proxyGet(req, res, pathname, search) {
  const route = pathname.replace(/^\/oc/, '');
  if (!route.startsWith('/api/')) return sendJson(res, 400, { error: 'Only /api/* GET requests are proxied.' });
  const upstream = await fetch(baseUrl + route + search, {
    headers: { authorization: `Basic ${Buffer.from(`opencode:${getPassword()}`).toString('base64')}`, accept: 'application/json' },
    signal: AbortSignal.timeout(25_000),
  });
  const text = await upstream.text();
  res.writeHead(upstream.status, { 'content-type': upstream.headers.get('content-type') ?? 'application/json', 'cache-control': 'no-store' });
  res.end(text);
}
async function proxyEvents(req, res, url) {
  const query = new URLSearchParams(url.searchParams);
  const abort = new AbortController();
  res.on('close', () => abort.abort());
  let upstream;
  try {
    upstream = await fetch(`${baseUrl}/api/event?${query}`, {
      headers: { authorization: `Basic ${Buffer.from(`opencode:${getPassword()}`).toString('base64')}`, accept: 'text/event-stream' },
      signal: abort.signal,
    });
  } catch (error) {
    if (abort.signal.aborted) return;
    throw error;
  }
  if (abort.signal.aborted) return;
  res.writeHead(upstream.status, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
  const reader = upstream.body.getReader();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done || abort.signal.aborted) break;
      res.write(Buffer.from(value));
    }
  } catch {
    // client disconnected or upstream failed
  } finally {
    try { await reader.cancel(); } catch {}
    if (!res.writableEnded) res.end();
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host ?? '127.0.0.1'}`);
    const pathname = decodeURIComponent(url.pathname);
    if (req.method !== 'GET' && !isSameOrigin(req)) return sendJson(res, 403, { error: 'Cross-origin request rejected' });
    if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) return staticFile(res, 'index.html');
    if (req.method === 'GET' && pathname.startsWith('/assets/')) return staticFile(res, pathname.slice('/assets/'.length));
    if (req.method === 'GET' && pathname === '/app-api/health') {
      try {
        const info = await call('GET', '/api/info');
        return sendJson(res, 200, { ok: true, version: info.data?.version, baseUrl, labDir, docs: path.join(appRoot, '..', 'docs', 'opencode-api') });
      } catch (error) {
        return sendJson(res, 503, { ok: false, error: error.message, baseUrl, labDir });
      }
    }
    if (req.method === 'GET' && pathname === '/app-api/integrations') {
      try {
        const result = await call('GET', '/api/integration');
        const list = result.data?.data ?? result.data ?? [];
        const integrations = (Array.isArray(list) ? list : [])
          .map((item) => ({
            id: String(item.id ?? ''),
            name: String(item.name ?? item.id ?? ''),
            methods: [...new Set((Array.isArray(item.methods) ? item.methods : []).map((m) => (typeof m === 'string' ? m : String(m.type ?? m.id ?? ''))).filter(Boolean))],
          }))
          .filter((item) => item.id)
          .sort((a, b) => a.name.localeCompare(b.name));
        return sendJson(res, 200, { ok: true, integrations });
      } catch {
        return sendJson(res, 503, { ok: false, error: 'Could not list providers from the OpenCode server.' });
      }
    }
    if (req.method === 'POST' && pathname === '/app-api/provider-key') {
      const body = await readJson(req).catch(() => ({}));
      const integrationID = String(body.integrationID ?? '');
      const key = typeof body.key === 'string' ? body.key.trim() : '';
      const label = typeof body.label === 'string' ? body.label.trim().slice(0, 80) : '';
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(integrationID)) {
        return sendJson(res, 400, { ok: false, status: 400, message: 'Invalid provider selection.' });
      }
      if (!key || key.length < 8 || key.length > 1024 || /\s/.test(key)) {
        return sendJson(res, 400, { ok: false, status: 400, message: 'Enter a valid API key (8-1024 characters, no spaces).' });
      }
      const scrub = (text) => String(text ?? '').split(key).join('[redacted]').slice(0, 240);
      try {
        const result = await call('POST', `/api/integration/${integrationID}/connect/key`, { key, ...(label ? { label } : {}) });
        const ok = result.status >= 200 && result.status < 300;
        const upstream = result.data?.message ?? result.data?.error ?? result.text ?? '';
        return sendJson(res, 200, {
          ok,
          status: result.status,
          message: ok ? 'Key saved by your OpenCode server.' : scrub(upstream) || `The provider rejected the key (HTTP ${result.status}).`,
        });
      } catch (error) {
        return sendJson(res, 200, { ok: false, status: 0, message: scrub(error.message) || 'Could not reach the OpenCode server.' });
      }
    }
    if (req.method === 'GET' && pathname === '/app-api/catalog') return sendJson(res, 200, catalog);
    if (req.method === 'GET' && pathname === '/app-api/curriculum') {
      return sendJson(res, 200, {
        modules: modules.map((module) => ({ ...module, lessons: lessonsInModule(module.id).map((lesson) => lesson.id) })),
        lessons: curriculum,
      });
    }
    if (req.method === 'GET' && pathname === '/app-api/glossary') return sendJson(res, 200, glossary);
    if (req.method === 'POST' && pathname === '/app-api/progress/steps') {
      const body = await readJson(req);
      if (!body.id) return sendJson(res, 400, { error: 'id is required' });
      const progress = loadProgress();
      progress.steps = progress.steps ?? {};
      progress.steps[body.id] = Array.isArray(body.steps) ? body.steps : [];
      saveProgress(progress);
      return sendJson(res, 200, { ok: true, progress });
    }
    if (req.method === 'GET' && pathname === '/app-api/lessons') return sendJson(res, 200, lessons.map(publicLesson));
    if (req.method === 'GET' && pathname === '/app-api/docs-index') return sendJson(res, 200, docsIndex);
    if (req.method === 'POST' && pathname.startsWith('/app-api/lessons/') && pathname.endsWith('/run')) {
      const id = pathname.split('/')[3];
      const lesson = findLesson(id);
      if (!lesson) return sendJson(res, 404, { error: 'Unknown lesson' });
      const body = await readJson(req);
      const progress = loadProgress();
      try {
        const result = await lesson.run({ withModel: Boolean(body.withModel) });
        if (result?.guided) {
          recordRun(progress, id, { ok: true });
          return sendJson(res, 200, { ok: true, guided: true, evidence: result.evidence ?? [], checklist: result.checklist ?? [] });
        }
        if (result?.skipped) {
          recordRun(progress, id, { ok: false, skipped: true });
          return sendJson(res, 200, { ok: false, skipped: true, evidence: result.evidence ?? [] });
        }
        markComplete(progress, id, 'auto');
        recordRun(progress, id, { ok: true });
        return sendJson(res, 200, { ok: true, evidence: result?.evidence ?? result ?? [] });
      } catch (error) {
        recordRun(progress, id, { ok: false });
        return sendJson(res, 200, { ok: false, error: error.message, hint: lesson.hint ?? 'Check the server status and the lab directory.' });
      }
    }
    if (req.method === 'POST' && pathname.startsWith('/app-api/lessons/') && pathname.endsWith('/complete')) {
      const id = pathname.split('/')[3];
      const lesson = findLesson(id);
      if (!lesson) return sendJson(res, 404, { error: 'Unknown lesson' });
      const progress = loadProgress();
      markComplete(progress, id, lesson.mode ?? 'auto');
      return sendJson(res, 200, { ok: true, progress });
    }
    if (req.method === 'GET' && pathname === '/app-api/progress') return sendJson(res, 200, loadProgress());
    if (req.method === 'POST' && pathname === '/app-api/progress/reset') {
      await cleanupLabState();
      const progress = resetProgress();
      return sendJson(res, 200, { ok: true, progress });
    }
    if (req.method === 'GET' && pathname === '/app-api/changelogs') return sendJson(res, 200, changelogs);
    if (req.method === 'GET' && pathname === '/app-api/guides') return sendJson(res, 200, listGuides());
    if (req.method === 'GET' && pathname.startsWith('/app-api/guides/')) {
      const file = pathname.slice('/app-api/guides/'.length);
      try { return sendText(res, 200, readGuide(file), 'text/markdown; charset=utf-8'); }
      catch { return sendText(res, 404, 'Guide not found'); }
    }
    if (req.method === 'GET' && pathname === '/app-api/matrix') {
      const file = path.join(appRoot, '..', 'docs', 'opencode-api', 'FEATURE-MATRIX.md');
      if (!fs.existsSync(file)) return sendText(res, 404, 'Matrix not found');
      return sendText(res, 200, fs.readFileSync(file, 'utf8'), 'text/markdown; charset=utf-8');
    }
    if (req.method === 'GET' && pathname === '/app-api/events') return proxyEvents(req, res, url);
    if (req.method === 'GET' && pathname.startsWith('/oc/')) return proxyGet(req, res, pathname, url.search);
    return sendText(res, 404, 'Not found');
  } catch (error) {
    return sendJson(res, error.status ?? 500, { error: error.message });
  }
});

const quiet = process.env.LAB_QUIET === '1';
let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  // Best-effort: remove disposable lab- state via the OpenCode server.
  // This never stops the OpenCode service or touches non-lab sessions.
  try { await Promise.race([cleanupLabState(), new Promise((resolve) => setTimeout(resolve, 3000))]); } catch {}
  if (!quiet) console.log('Learning Lab stopped.');
  server.close(() => process.exit(0));
  server.closeAllConnections?.();
  setTimeout(() => process.exit(0), 1500).unref?.();
}
for (const signal of ['SIGINT', 'SIGTERM', 'SIGBREAK']) process.on(signal, shutdown);
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use — the Learning Lab may already be running at http://127.0.0.1:${port} (or another app took the port).`);
    process.exit(1);
  }
  throw error;
});
server.listen(port, '127.0.0.1', () => {
  if (!quiet) console.log(`OpenCode Learning Lab: http://127.0.0.1:${port} (Ctrl+C to stop)`);
  if (!quiet && process.env.LAB_NO_OPEN !== '1') {
    const url = `http://127.0.0.1:${port}`;
    const cmd = process.platform === 'darwin' ? ['open', url]
      : process.platform === 'win32' ? ['cmd', '/c', 'start', '', url]
      : ['xdg-open', url];
    try { spawn(cmd[0], cmd.slice(1), { detached: true, stdio: 'ignore' }).unref(); } catch {}
  }
});
