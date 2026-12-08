import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog, listChangelogs, listGuides, readGuide } from '../../app/lib/catalog.mjs';
import { docsIndex } from '../../app/lib/docs-index.mjs';
import { curriculum, lessonsInModule, modules } from '../../app/lib/curriculum.mjs';
import { glossary } from '../../app/lib/glossary.mjs';
import { lessons, publicLesson } from '../../app/lib/lessons.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..');
const ui = path.resolve(here, '..', 'ui');
const data = path.join(ui, 'data');
fs.mkdirSync(data, { recursive: true });

const catalog = buildCatalog();
const changelogs = listChangelogs();
const guides = Object.fromEntries(listGuides().map((guide) => [guide.file, { file: guide.file, title: guide.title, text: readGuide(guide.file) }]));
const matrix = readGuide('FEATURE-MATRIX.md');

fs.writeFileSync(path.join(data, 'catalog.json'), JSON.stringify(catalog));
fs.writeFileSync(path.join(data, 'changelogs.json'), JSON.stringify(changelogs));
fs.writeFileSync(path.join(data, 'guides.json'), JSON.stringify(guides));
fs.writeFileSync(path.join(data, 'matrix.md'), matrix);
fs.writeFileSync(path.join(data, 'docs-index.json'), JSON.stringify(docsIndex));
fs.writeFileSync(path.join(data, 'glossary.json'), JSON.stringify(glossary));
fs.writeFileSync(path.join(data, 'lessons.json'), JSON.stringify(lessons.map(publicLesson)));
fs.writeFileSync(path.join(data, 'curriculum.json'), JSON.stringify({
  modules: modules.map((module) => ({ ...module, lessons: lessonsInModule(module.id).map((lesson) => lesson.id) })),
  lessons: curriculum,
}));

// One UI source. The web app serves /assets/x; the desktop build loads x.
const source = path.join(repo, 'app', 'public');
for (const name of ['app.js', 'app.css']) {
  fs.copyFileSync(path.join(source, name), path.join(ui, name));
}
fs.copyFileSync(path.join(repo, 'app', 'lib', 'lesson-defs.mjs'), path.join(ui, 'lesson-defs.js'));
const html = fs.readFileSync(path.join(source, 'index.html'), 'utf8')
  .replace(/\/assets\/([^"]+)/g, '$1');
fs.writeFileSync(path.join(ui, 'index.html'), html);

console.log('generated', {
  catalog: catalog.counts,
  changelogs: changelogs.length,
  guides: Object.keys(guides).length,
  docs: docsIndex.length,
  glossary: glossary.length,
  lessons: lessons.length,
  modules: modules.length,
});
