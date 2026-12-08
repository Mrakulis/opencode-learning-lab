import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const repoRoot = path.resolve(appRoot, '..');
export const docsRoot = path.join(repoRoot, 'docs', 'opencode-api');
export const servicePath = path.join(os.homedir(), '.config', 'opencode', 'service.json');
export const labDir = path.join(os.tmpdir(), 'opencode-api-lab');
export const baseUrl = process.env.OPENCODE_URL ?? 'http://127.0.0.1:28894';

export function getPassword() {
  if (process.env.OPENCODE_PASSWORD) return process.env.OPENCODE_PASSWORD;
  if (!fs.existsSync(servicePath)) {
    throw new Error(`No OpenCode service registration at ${servicePath}. Start OpenCode first.`);
  }
  return JSON.parse(fs.readFileSync(servicePath, 'utf8')).password;
}

export function authHeader() {
  return 'Basic ' + Buffer.from(`opencode:${getPassword()}`).toString('base64');
}

export function ensureLab() {
  fs.mkdirSync(labDir, { recursive: true });
  return labDir;
}

export async function call(method, route, body, options = {}) {
  const headers = {};
  if (options.authenticated !== false) headers.authorization = authHeader();
  if (body !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(baseUrl + route, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: options.signal ?? AbortSignal.timeout(options.timeout ?? 25_000),
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: response.status, data, text, contentType: response.headers.get('content-type') };
}

export async function ok(method, route, body, options) {
  const result = await call(method, route, body, options);
  if (result.status < 200 || result.status >= 300) {
    throw new Error(`${method} ${route} -> ${result.status} ${result.text.slice(0, 240)}`);
  }
  return result.data;
}

export async function createLabSession(title) {
  ensureLab();
  const result = await ok('POST', '/api/session', { title, location: { directory: labDir } });
  return result.data;
}

export async function deleteSession(id) {
  await call('DELETE', `/api/session/${id}`);
}

export async function listAll(pathname) {
  const result = await call('GET', pathname);
  if (result.status !== 200) return [];
  return result.data?.data ?? [];
}

export async function cleanupLabState() {
  const sessions = await listAll('/api/session?search=lab-&limit=100');
  for (const session of sessions) {
    if (typeof session.title === 'string' && session.title.startsWith('lab-')) {
      await call('DELETE', `/api/session/${session.id}`);
    }
  }
  const automations = await listAll('/api/experimental/automation');
  for (const automation of automations) {
    if (typeof automation.name === 'string' && automation.name.startsWith('lab-')) {
      await call('DELETE', `/api/experimental/automation/${automation.id}`);
    }
  }
  const blobs = await listAll('/api/experimental/blob?limit=100');
  for (const blob of blobs) {
    if (typeof blob.name === 'string' && blob.name.startsWith('lab-')) {
      await call('DELETE', `/api/experimental/blob/${blob.id}`);
    }
  }
}
