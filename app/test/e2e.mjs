// End-to-end check for the Learning Lab against a live OpenCode server.
//
// Prerequisites:
//   - The Lab app running (node app/server.mjs) — LAB_BASE_URL overrides the default http://127.0.0.1:4173
//   - A running OpenCode shared service reachable on this machine (used for the
//     live-schema parity check and the leftover-session audit)
//   - E2E_WITH_MODEL=0 skips model-calling lessons (default: run them; the
//     default model on a fresh install may be a free model, but yours may not be)
//
// It runs every lesson through the app's own HTTP runner, verifies catalog
// parity (app == docs snapshot == live server), reference-data integrity
// (curriculum/glossary/docs-index/changelogs/guides/matrix), the BYOK
// endpoints, and that no lab- state leaks. Progress is backed up and restored.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.LAB_BASE_URL ?? 'http://127.0.0.1:4173';
const LIVE_BASE = process.env.OPENCODE_URL ?? 'http://127.0.0.1:28894';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const WITH_MODEL = process.env.E2E_WITH_MODEL !== '0';
const progressFile = path.join(REPO, 'app', '.data', 'progress.json');
const progressBackup = path.join(os.tmpdir(), 'opencode', 'e2e-progress-backup.json');
const checks = [];
const check = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); };

async function jget(p) {
  const r = await fetch(BASE + p);
  return { status: r.status, body: await r.json().catch(() => null) };
}
async function jpost(p, body) {
  const r = await fetch(BASE + p, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: BASE },
    body: JSON.stringify(body ?? {}),
    signal: AbortSignal.timeout(180000),
  });
  return { status: r.status, body: await r.json().catch(() => null) };
}
function liveAuth() {
  if (process.env.OPENCODE_PASSWORD) return 'Basic ' + Buffer.from(`opencode:${process.env.OPENCODE_PASSWORD}`).toString('base64');
  const svc = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'opencode', 'service.json'), 'utf8'));
  return 'Basic ' + Buffer.from(`opencode:${svc.password}`).toString('base64');
}
const METHODS = ['get', 'post', 'put', 'delete', 'patch', 'head', 'options', 'trace'];
function opsOf(schema) {
  const out = [];
  for (const [p, item] of Object.entries(schema.paths || {}))
    for (const m of Object.keys(item)) if (METHODS.includes(m)) out.push(`${m.toUpperCase()} ${p}`);
  return out;
}

const hadProgress = fs.existsSync(progressFile);
if (hadProgress) fs.copyFileSync(progressFile, progressBackup);
const results = { lessons: { pass: [], guided: [], skipped: [], blockedExternal: [], fail: [] } };

try {
  const home = await fetch(BASE + '/');
  const homeText = await home.text();
  check('home serves 200 with title', home.status === 200 && homeText.includes('OpenCode Learning Lab'), `status=${home.status}`);
  for (const asset of ['/assets/app.js', '/assets/app.css']) {
    const r = await fetch(BASE + asset);
    check(`asset ${asset}`, r.status === 200, `status=${r.status}`);
  }
  const health = await jget('/app-api/health');
  check('health ok', health.body?.ok === true, `version=${health.body?.version}`);

  const cat = await jget('/app-api/catalog');
  const counts = cat.body?.counts ?? {};
  check('catalog counts populated', counts.operations > 0 && counts.paths > 0 && counts.experimental > 0 && counts.tags > 0, JSON.stringify(counts));
  const catOps = (cat.body?.operations ?? []).map((e) => `${String(e.method || e.verb || '').toUpperCase()} ${e.path || e.route || e.url || ''}`.trim());
  check('catalog operations array complete', catOps.length === counts.operations && catOps.every((o) => /^GET |^POST |^PUT |^DELETE |^PATCH /.test(o) && o.split(' ').length === 2), `n=${catOps.length}`);
  const snap = JSON.parse(fs.readFileSync(path.join(REPO, 'docs', 'opencode-api', 'openapi.json'), 'utf8'));
  const snapOps = opsOf(snap);
  const liveRes = await fetch(LIVE_BASE + '/openapi.json', { headers: { authorization: liveAuth() } });
  const live = await liveRes.json();
  const liveOps = opsOf(live);
  const eq = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  check('catalog == docs snapshot op set', eq(catOps, snapOps), `cat=${catOps.length} snap=${snapOps.length}`);
  check('catalog == live server op set', eq(catOps, liveOps), `live=${liveOps.length}`);

  const curr = await jget('/app-api/curriculum');
  const modules = curr.body?.modules ?? [];
  const currLessons = curr.body?.lessons ?? [];
  check('curriculum is 6 modules / 37 lessons', modules.length === 6 && currLessons.length === 37, `modules=${modules.length} lessons=${currLessons.length}`);
  const hasSteps = currLessons.filter((l) => Array.isArray(l.steps) && l.steps.length > 0).length;
  const hasWhy = currLessons.filter((l) => typeof l.why === 'string' && l.why.length > 0).length;
  const hasChecks = currLessons.filter((l) => (Array.isArray(l.selfChecks) && l.selfChecks.length > 0) || (Array.isArray(l.selfCheck) && l.selfCheck.length > 0) || (Array.isArray(l.checks) && l.checks.length > 0)).length;
  check('every lesson has steps/why/self-check', hasSteps === 37 && hasWhy === 37 && hasChecks === 37, `steps=${hasSteps}/37 why=${hasWhy}/37 checks=${hasChecks}/37`);
  const gloss = await jget('/app-api/glossary');
  check('glossary terms complete', Array.isArray(gloss.body) && gloss.body.length === 58 && gloss.body.every((g) => g.term && g.short), `n=${gloss.body?.length}`);
  const docsIdx = await jget('/app-api/docs-index');
  const statuses = (docsIdx.body ?? []).map((d) => d.status);
  check('docs-index covers all areas with known statuses', Array.isArray(docsIdx.body) && docsIdx.body.length === 74 && statuses.every((s) => ['taught', 'guided', 'external', 'gap'].includes(s)), `n=${docsIdx.body?.length}`);
  const cl = await jget('/app-api/changelogs');
  check('changelogs present incl. latest', Array.isArray(cl.body) && cl.body.length >= 18, `n=${cl.body?.length}`);
  const guides = await jget('/app-api/guides');
  check('guides list complete', Array.isArray(guides.body) && guides.body.length === 14, `n=${guides.body?.length}`);
  const matrixRes = await fetch(BASE + '/app-api/matrix');
  const matrixText = await matrixRes.text();
  const snapHash = (await import('node:crypto')).createHash('sha256').update(fs.readFileSync(path.join(REPO, 'docs', 'opencode-api', 'openapi.json'))).digest('hex').toUpperCase();
  check('matrix served and cites snapshot hash', matrixRes.status === 200 && matrixText.includes(snapHash), `status=${matrixRes.status}`);
  const info = await jget('/oc/api/info');
  check('read-only /oc proxy works', info.status === 200 && typeof info.body?.version === 'string', `status=${info.status} v=${info.body?.version}`);

  // BYOK endpoints (no real key is submitted; validation + 404 paths only)
  let ints = await jget('/app-api/integrations');
  // A freshly started server populates integrations only after plugins settle.
  for (let attempt = 0; !(ints.body?.integrations ?? []).length && attempt < 12; attempt++) {
    await new Promise((r) => setTimeout(r, 5000));
    ints = await jget('/app-api/integrations');
  }
  const intList = ints.body?.integrations ?? [];
  check('integrations projected (id/name/methods, no connections)', ints.body?.ok === true && intList.length > 0 && intList.every((i) => i.id && i.name && Array.isArray(i.methods)) && intList.every((i) => !('connections' in i)), `n=${intList.length}`);
  const fakeKey = 'sk-e2e-fake-key-do-not-store';
  const bogus = await jpost('/app-api/provider-key', { integrationID: 'no-such-provider-xyz', key: fakeKey });
  check('provider-key bogus provider -> 404 without echoing key', bogus.body?.ok === false && bogus.body?.status === 404 && !JSON.stringify(bogus.body).includes(fakeKey), JSON.stringify(bogus.body).slice(0, 140));
  const short = await jpost('/app-api/provider-key', { integrationID: 'anthropic', key: 'x' });
  check('provider-key short key -> validation error', short.body?.ok === false && short.status === 400, JSON.stringify(short.body).slice(0, 140));

  const lessons = (await jget('/app-api/lessons')).body ?? [];
  check('lessons endpoint complete', lessons.length === 37, `n=${lessons.length}`);
  console.log(`\n--- running ${lessons.length} lessons (withModel=${WITH_MODEL}) ---`);
  for (const lesson of lessons) {
    const id = lesson.id;
    try {
      const r = await jpost(`/app-api/lessons/${id}/run`, { withModel: WITH_MODEL });
      const b = r.body ?? {};
      if (b.ok && b.guided) { results.lessons.guided.push(id); console.log(`GUIDED  ${id}`); }
      else if (b.ok) { results.lessons.pass.push(id); console.log(`PASS    ${id}`); }
      else if (b.skipped) { results.lessons.skipped.push(id); console.log(`SKIPPED ${id}`); }
      else if (id === 'generation' && /rate_limit|Free usage limit/i.test(String(b.error || ''))) {
        results.lessons.blockedExternal.push(id);
        console.log(`BLOCKED-EXTERNAL ${id}: provider free-tier quota (not an app failure)`);
      }
      else { results.lessons.fail.push({ id, error: String(b.error || JSON.stringify(b)).slice(0, 160) }); console.log(`FAIL    ${id}: ${String(b.error || '').slice(0, 160)}`); }
    } catch (e) {
      results.lessons.fail.push({ id, error: `client: ${e.message}`.slice(0, 160) });
      console.log(`FAIL    ${id}: client ${e.message}`);
    }
  }
  check('all lessons pass, guided, or externally blocked', results.lessons.fail.length === 0, `pass=${results.lessons.pass.length} guided=${results.lessons.guided.length} skipped=${results.lessons.skipped.length} blocked=${results.lessons.blockedExternal.length} fail=${results.lessons.fail.length}`);

  const prog = await jget('/app-api/progress');
  const completed = Array.isArray(prog.body?.completed) ? prog.body.completed.length : Object.keys(prog.body?.completed ?? {}).length;
  check('progress recorded completions', completed >= results.lessons.pass.length, `completed=${completed}`);
  const auth = liveAuth();
  for (const q of ['lab-', 'capstone']) {
    const r = await fetch(`${LIVE_BASE}/api/session?search=${encodeURIComponent(q)}&limit=50`, { headers: { authorization: auth } });
    const b = await r.json().catch(() => ({}));
    const mine = (b.data ?? []).filter((s) => (s.title || '').startsWith('lab-') || (s.title || '').includes('capstone-shared'));
    check(`no leftover '${q}' sessions on server`, mine.length === 0, `found=${mine.length}`);
  }
} finally {
  if (hadProgress) { fs.copyFileSync(progressBackup, progressFile); console.log('progress file restored to pre-E2E state'); }
  else { fs.rmSync(progressFile, { force: true }); console.log('progress file removed (did not exist before E2E)'); }
}

const failed = checks.filter((c) => !c.pass);
console.log('\nSUMMARY ' + JSON.stringify({ checks: `${checks.length - failed.length}/${checks.length}`, lessons: { pass: results.lessons.pass.length, guided: results.lessons.guided.length, skipped: results.lessons.skipped, blockedExternal: results.lessons.blockedExternal, fail: results.lessons.fail } }));
process.exit(failed.length || results.lessons.fail.length ? 1 : 0);
