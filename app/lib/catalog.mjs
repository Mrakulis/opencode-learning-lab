import fs from 'node:fs';
import path from 'node:path';
import { docsRoot } from './opencode.mjs';

const METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'];
const guideByTag = {
  server: '02-version-and-auth.md',
  location: '02-version-and-auth.md',
  agent: '03-sessions-and-events.md',
  plugin: '01-architecture.md',
  session: '03-sessions-and-events.md',
  model: '02-version-and-auth.md',
  generate: '10-experimental-features.md',
  voice: '10-experimental-features.md',
  provider: '02-version-and-auth.md',
  integration: '02-version-and-auth.md',
  mcp: '10-experimental-features.md',
  credential: '02-version-and-auth.md',
  project: '01-architecture.md',
  form: '03-sessions-and-events.md',
  permission: '03-sessions-and-events.md',
  filesystem: '10-experimental-features.md',
  command: '01-architecture.md',
  skill: '01-architecture.md',
  rpc: '01-architecture.md',
  event: '03-sessions-and-events.md',
  pty: '10-experimental-features.md',
  persistentPty: '10-experimental-features.md',
  shell: '01-architecture.md',
  reference: '01-architecture.md',
  worktree: '01-architecture.md',
  vcs: '01-architecture.md',
  debug: '01-architecture.md',
  migration: '10-experimental-features.md',
  websearch: '01-architecture.md',
  usage: '10-experimental-features.md',
  flag: '10-experimental-features.md',
  config: '10-experimental-features.md',
  experimental: '10-experimental-features.md',
};

export function buildCatalog() {
  const schema = JSON.parse(fs.readFileSync(path.join(docsRoot, 'openapi.json'), 'utf8'));
  const operations = [];
  for (const [route, item] of Object.entries(schema.paths)) {
    for (const method of METHODS) {
      const op = item[method];
      if (!op) continue;
      const tags = op.tags ?? [];
      const experimental = route.includes('/api/experimental/') || tags.some((t) => t === 'experimental' || t === 'voice');
      operations.push({
        id: op.operationId,
        method: method.toUpperCase(),
        path: route,
        summary: op.summary ?? '',
        description: op.description ?? '',
        tags,
        experimental,
        deprecated: Boolean(op.deprecated),
        parameters: (op.parameters ?? []).map((p) => ({
          name: p.name,
          in: p.in,
          required: Boolean(p.required),
          description: p.description ?? '',
          schema: p.schema ?? {},
        })),
        body: op.requestBody?.content?.['application/json']?.schema ?? null,
        responses: Object.fromEntries(Object.entries(op.responses ?? {}).map(([status, r]) => [status, r.description ?? ''])),
        guide: guideByTag[tags[0]] ?? 'README.md',
      });
    }
  }
  operations.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  const tagCounts = {};
  for (const op of operations) for (const tag of op.tags) tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
  return {
    operations,
    tags: Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
    counts: {
      operations: operations.length,
      paths: Object.keys(schema.paths).length,
      experimental: operations.filter((o) => o.experimental).length,
      tags: Object.keys(tagCounts).length,
    },
    version: schema.info?.version ?? 'unknown',
  };
}

export function listGuides() {
  return fs.readdirSync(docsRoot)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => ({ file: f, title: f.replace(/\.md$/, '') }));
}

// Normalize CRLF to LF so generated data (desktop/ui/data/*.json) is
// byte-identical on Windows and Linux checkouts.
function readTextLf(file) {
  return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}

export function readGuide(file) {
  const safe = path.basename(file);
  if (!safe.endsWith('.md')) throw new Error('Not a Markdown guide');
  return readTextLf(path.join(docsRoot, safe));
}

export function listChangelogs() {
  const dir = path.join(docsRoot, 'changelogs');
  return fs.readdirSync(dir)
    .filter((f) => /^v2\.\d+\.\d+\.md$/.test(f))
    .map((f) => {
      const text = readTextLf(path.join(dir, f));
      const title = (text.match(/^#\s+(.+)$/m) ?? [])[1] ?? f;
      const published = (text.match(/\*\*Published:\*\*\s*(\S+)/) ?? [])[1] ?? '';
      return { file: f, version: f.replace(/\.md$/, ''), title, published, text };
    })
    .sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
}
