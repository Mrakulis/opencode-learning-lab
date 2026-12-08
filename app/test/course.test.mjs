import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { readGuide } from '../lib/catalog.mjs';
import { docsRoot } from '../lib/opencode.mjs';
import { curriculum, modules } from '../lib/curriculum.mjs';
import { lessons } from '../lib/lessons.mjs';
import { glossary } from '../lib/glossary.mjs';

test('curriculum, lessons, and glossary cross-references resolve', () => {
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const glossaryIds = new Set(glossary.map((item) => item.id));
  const moduleIds = new Set(modules.map((module) => module.id));
  assert.equal(curriculum.length, lessons.length);
  for (const entry of curriculum) {
    assert.ok(lessonIds.has(entry.id), `${entry.id} has no lesson`);
    assert.ok(moduleIds.has(entry.module), `${entry.id} points at unknown module ${entry.module}`);
    if (entry.next) assert.ok(lessonIds.has(entry.next), `${entry.id} next ${entry.next} is not a lesson`);
    for (const prereq of entry.prereqs) assert.ok(lessonIds.has(prereq), `${entry.id} prereq ${prereq} is not a lesson`);
    for (const concept of entry.concepts) assert.ok(glossaryIds.has(concept), `${entry.id} concept ${concept} is not in the glossary`);
  }
  for (const item of glossary) {
    for (const see of item.see ?? []) assert.ok(glossaryIds.has(see), `${item.id} see ${see} is not in the glossary`);
  }
});

test('readGuide stays inside the docs folder', () => {
  const confined = fs.readFileSync(path.join(docsRoot, 'README.md'), 'utf8');
  assert.equal(readGuide('../../README.md'), confined);
  assert.throws(() => readGuide('../../server.mjs'));
  assert.throws(() => readGuide('..\\..\\secret.txt'));
});
