// Parse every JS/MJS source in the web app + desktop UI so a syntax error
// fails CI before it ships. Uses the VM module parser (no execution).
// Run: node --experimental-vm-modules app/test/syntax-check.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const files = [
  'app/server.mjs',
  ...fs.readdirSync(path.join(REPO, 'app', 'lib')).filter((f) => f.endsWith('.mjs')).map((f) => `app/lib/${f}`),
  'app/public/app.js',
  'app/public/platform.js',
  'desktop/ui/backend.js',
  'desktop/ui/platform.js',
  'desktop/ui/app.js',
  'desktop/scripts/build-data.mjs',
];
let failed = 0;
for (const rel of files) {
  const file = path.join(REPO, rel);
  try {
    new vm.SourceTextModule(fs.readFileSync(file, 'utf8'));
    console.log(`PASS  ${rel}`);
  } catch (e) {
    failed++;
    console.log(`FAIL  ${rel}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
