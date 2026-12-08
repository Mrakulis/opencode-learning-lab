import fs from 'node:fs';
import path from 'node:path';
import { appRoot } from './opencode.mjs';

const dataDir = path.join(appRoot, '.data');
const progressFile = path.join(dataDir, 'progress.json');

function ensure() {
  fs.mkdirSync(dataDir, { recursive: true });
}
export function loadProgress() {
  ensure();
  try {
    const data = JSON.parse(fs.readFileSync(progressFile, 'utf8'));
    return { completed: [], manual: [], runs: [], ...data };
  } catch {
    return { completed: [], manual: [], runs: [] };
  }
}
export function saveProgress(progress) {
  ensure();
  progress.updatedAt = new Date().toISOString();
  fs.writeFileSync(progressFile, JSON.stringify(progress, null, 2));
}
export function markComplete(progress, id, mode = 'auto') {
  if (!progress.completed.includes(id)) progress.completed.push(id);
  if (mode === 'guided' && !progress.manual.includes(id)) progress.manual.push(id);
  saveProgress(progress);
}
export function recordRun(progress, id, result) {
  progress.runs.unshift({ id, at: new Date().toISOString(), ok: Boolean(result.ok), skipped: Boolean(result.skipped) });
  progress.runs = progress.runs.slice(0, 50);
  saveProgress(progress);
}
export function resetProgress() {
  ensure();
  if (fs.existsSync(progressFile)) fs.unlinkSync(progressFile);
  return { completed: [], manual: [], runs: [] };
}
