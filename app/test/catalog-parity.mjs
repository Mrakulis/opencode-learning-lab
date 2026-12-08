// Static parity check (no server needed, safe for CI):
// catalog counts must match the pinned schema snapshot, its hash must be
// cited in FEATURE-MATRIX.md, and the snapshot must itself parse with the
// expected shape. Run: node app/test/catalog-parity.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildCatalog } from '../lib/catalog.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const METHODS = ['get', 'post', 'put', 'delete', 'patch', 'head', 'options', 'trace'];

const snapPath = path.join(REPO, 'docs', 'opencode-api', 'openapi.json');
const raw = fs.readFileSync(snapPath);
const schema = JSON.parse(raw);
const hash = crypto.createHash('sha256').update(raw).digest('hex').toUpperCase();

const ops = [];
const tagSet = new Set();
for (const [p, item] of Object.entries(schema.paths || {})) {
  for (const m of Object.keys(item)) {
    if (!METHODS.includes(m)) continue;
    const o = item[m];
    ops.push(`${m.toUpperCase()} ${p}`);
    for (const t of o.tags || []) tagSet.add(t);
  }
}
const experimental = Object.entries(schema.paths || {}).flatMap(([p, item]) =>
  Object.entries(item)
    .filter(([m]) => METHODS.includes(m))
    .filter(([, o]) => p.startsWith('/api/experimental/') || (o.tags || []).some((t) => t === 'experimental' || t === 'voice'))
    .length,
).reduce((a, b) => a + b, 0);

const catalog = buildCatalog();
const failures = [];
const assertEq = (name, actual, expected) => {
  const pass = actual === expected;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}: catalog=${actual} snapshot=${expected}`);
  if (!pass) failures.push(name);
};
assertEq('operations', catalog.counts.operations, ops.length);
assertEq('paths', catalog.counts.paths, Object.keys(schema.paths || {}).length);
assertEq('experimental', catalog.counts.experimental, experimental);
assertEq('tags', catalog.counts.tags, tagSet.size);

const matrix = fs.readFileSync(path.join(REPO, 'docs', 'opencode-api', 'FEATURE-MATRIX.md'), 'utf8');
const cited = matrix.includes(hash);
console.log(`${cited ? 'PASS' : 'FAIL'}  FEATURE-MATRIX cites snapshot SHA-256 ${hash.slice(0, 12)}…`);
if (!cited) failures.push('matrix-hash');

console.log(failures.length ? `\nFAILURES: ${failures.join(', ')}` : '\nAll parity checks passed.');
process.exit(failures.length ? 1 : 0);
