const P = window.LabPlatform;

const state = {
  health: null,
  catalog: null,
  lessons: [],
  curriculum: { modules: [], lessons: [] },
  glossary: [],
  progress: { completed: [], manual: [], runs: [], steps: {} },
  guides: [],
  changelogs: [],
  docsIndex: [],
  skin: localStorage.getItem('oc-skin') || 'desktop',
  filter: { group: 'All', search: '', method: 'ALL', tag: 'ALL', experimental: false },
  glossaryQuery: '',
  events: null,
};

const $ = (sel) => document.querySelector(sel);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const richText = (value) => esc(value).replace(/`([^`]+)`/g, '<code>$1</code>');
const fmt = (value) => JSON.stringify(value, null, 2);

const contentById = () => Object.fromEntries((state.curriculum.lessons ?? []).map((item) => [item.id, item]));
const moduleById = () => Object.fromEntries((state.curriculum.modules ?? []).map((item) => [item.id, item]));
const lessonById = (id) => state.lessons.find((item) => item.id === id);
const opById = (id) => state.catalog?.operations.find((item) => item.id === id);

function contentOf(id) {
  return contentById()[id] ?? null;
}
function moduleOf(id) {
  const content = contentOf(id);
  return content ? moduleById()[content.module] ?? null : null;
}
function orderedModules() {
  return state.curriculum.modules ?? [];
}
function lessonNumber(id) {
  const modules = orderedModules();
  for (let m = 0; m < modules.length; m++) {
    const index = (modules[m].lessons ?? []).indexOf(id);
    if (index >= 0) return `${m + 1}.${index + 1}`;
  }
  return '';
}
function isDone(id) { return state.progress.completed.includes(id); }
function nextLesson() {
  const modules = orderedModules();
  for (const module of modules) {
    for (const id of module.lessons ?? []) {
      if (!isDone(id)) return lessonById(id);
    }
  }
  return null;
}
function progressCount() {
  const total = state.lessons.length || 1;
  return `${state.progress.completed.length} / ${total} lessons`;
}
function moduleProgress(module) {
  const ids = module.lessons ?? [];
  const done = ids.filter((id) => isDone(id)).length;
  return { done, total: ids.length, pct: ids.length ? Math.round((done / ids.length) * 100) : 0 };
}

function applySkin(name) {
  state.skin = name;
  document.documentElement.dataset.skin = name;
  localStorage.setItem('oc-skin', name);
  document.querySelectorAll('.skins button').forEach((button) => {
    button.classList.toggle('active', button.dataset.skin === name);
  });
}

function setHeader(kicker, title) {
  $('#view-kicker').textContent = kicker;
  $('#view-title').textContent = title;
}

function renderNav(active) {
  const learn = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'course', label: 'Course', count: () => state.lessons.length },
    { id: 'map', label: 'The map' },
    { id: 'glossary', label: 'Glossary', count: () => state.glossary.length },
  ];
  const reference = [
    { id: 'catalog', label: 'API catalog', count: () => state.catalog?.counts.operations },
    { id: 'coverage', label: 'Coverage map' },
    { id: 'docs-index', label: 'Docs index', count: () => state.docsIndex.length },
    { id: 'explorer', label: 'API explorer' },
  ];
  const archive = [
    { id: 'changelogs', label: 'Changelogs', count: () => state.changelogs.length },
    { id: 'matrix', label: 'Feature matrix' },
    { id: 'guides', label: 'Guides' },
  ];
  const groups = [
    ['Learn', learn],
    ['Reference', reference],
    ['Archive', archive],
    ['System', [{ id: 'settings', label: 'Settings' }, { id: 'keys', label: 'BYOK keys' }]],
  ];
  $('#nav').innerHTML = groups.map(([title, items]) => `
    <div class="nav-group">${esc(title)}</div>
    ${items.map((item) => `<a href="#/${item.id}" class="${active === item.id ? 'active' : ''}"><span>${esc(item.label)}</span><span class="count">${item.count?.() ?? ''}</span></a>`).join('')}
  `).join('');
}

function renderProgressPill() {
  $('#progress-pill').textContent = progressCount();
}
function renderServerPill() {
  const el = $('#server-pill');
  if (state.health?.ok) {
    el.className = 'pill';
    el.innerHTML = `<span class="dot"></span>${esc(state.health.version ?? 'live')}`;
  } else {
    el.className = 'pill bad';
    el.innerHTML = `<span class="dot"></span>${esc(state.health?.error ?? 'server unavailable')}`;
  }
}

function markdown(src) {
  const lines = String(src).replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let inCode = false;
  let inList = false;
  let inTable = false;
  const inline = (text) => esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  const closeList = () => { if (inList) { html += '</ul>'; inList = false; } };
  const closeTable = () => { if (inTable) { html += '</tbody></table>'; inTable = false; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      closeList(); closeTable();
      if (!inCode) { html += '<pre><code>'; inCode = true; } else { html += '</code></pre>'; inCode = false; }
      continue;
    }
    if (inCode) { html += esc(line) + '\n'; continue; }
    if (!line.trim()) { closeList(); closeTable(); continue; }
    if (/^<\/?(details|summary)(\s|>)/i.test(line.trim())) { closeList(); closeTable(); html += line.trim(); continue; }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) { closeList(); closeTable(); html += `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`; continue; }
    if (/^\|.*\|$/.test(line.trim()) && /^\|[\s:|-]+\|$/.test(lines[i + 1]?.trim() ?? '')) {
      closeList(); closeTable();
      const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => inline(cell.trim().replace(/\\\|/g, '|')));
      html += '<table><thead><tr>' + cells(line).map((cell) => `<th>${cell}</th>`).join('') + '</tr></thead><tbody>';
      inTable = true;
      i++;
      while (i + 1 < lines.length && /^\|.*\|$/.test(lines[i + 1].trim())) {
        i++;
        html += '<tr>' + cells(lines[i]).map((cell) => `<td>${cell}</td>`).join('') + '</tr>';
      }
      closeTable(); continue;
    }
    if (/^[-*]\s+/.test(line)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`; continue;
    }
    closeList(); closeTable();
    html += `<p>${inline(line)}</p>`;
  }
  closeList(); closeTable();
  if (inCode) html += '</code></pre>';
  return html;
}

// ------------------------------------------------------------- dashboard
function renderDashboard() {
  setHeader('Learn', 'Dashboard');
  const done = state.progress.completed.length;
  const total = state.lessons.length || 1;
  const pct = Math.round((done / total) * 100);
  const next = nextLesson();
  const recent = state.progress.runs?.slice(0, 5) ?? [];
  const modules = orderedModules().map((module) => {
    const p = moduleProgress(module);
    return `<div class="card" style="cursor:pointer" data-goto="#/course">
      <div class="kicker">${esc(module.title)}</div>
      <div class="stat">${p.done}/${p.total}</div>
      <div class="module-bar"><span style="width:${p.pct}%"></span></div>
      <div class="muted small">${esc(module.summary)}</div>
    </div>`;
  }).join('');

  $('#view').innerHTML = `
    <div class="hero">
      <div>
        <div class="kicker">A course, not a reference</div>
        <h2>${next ? 'You can use OpenCode. Keep going.' : 'Course complete. You can drive every client.'}</h2>
        <p>${next
          ? `Next up: <strong>${esc(next.title)}</strong>. The first module assumes no prior OpenCode, API, or agent experience.`
          : 'Run the capstone again in another client, then check the feature matrix for what changed since this capture.'}</p>
        <div class="filters">
          <button class="button primary" data-goto="${next ? `#/lesson/${encodeURIComponent(next.id)}` : '#/course'}">${next ? 'Continue the course' : 'Review the course'}</button>
          <button class="button" data-goto="#/map">See the system map</button>
          <button class="button ghost" data-goto="#/glossary">Look up a term</button>
        </div>
      </div>
      <div class="progress-ring" style="--p:${pct}%"><div><strong>${pct}%</strong><span>${done} / ${total}</span></div></div>
    </div>
    <div class="grid stats" style="margin-top:14px">
      <div class="card"><div class="stat">${state.catalog?.counts.operations ?? '-'}</div><div class="stat-label">API operations</div></div>
      <div class="card"><div class="stat">${state.catalog?.counts.experimental ?? '-'}</div><div class="stat-label">Experimental operations</div></div>
      <div class="card"><div class="stat">${state.glossary.length}</div><div class="stat-label">Glossary terms</div></div>
      <div class="card"><div class="stat">${orderedModules().length}</div><div class="stat-label">Modules</div></div>
    </div>
    <div class="grid two" style="margin-top:14px">
      <div>
        <div class="kicker" style="margin-bottom:8px">Your path</div>
        <div class="grid" style="gap:10px">${modules}</div>
      </div>
      <div class="grid" style="gap:14px">
        <div class="card">
          <div class="kicker">Live server</div>
          <h2>${state.health?.ok ? esc(state.health.version) : 'Unavailable'}</h2>
          <p>${state.health?.ok ? `${esc(state.health.baseUrl)} · lab ${esc(state.health.labDir)}` : esc(state.health?.error ?? 'Start OpenCode, then refresh.')}</p>
          <div class="filters"><button class="button small" id="events-toggle">Start live events</button><span class="pill" id="events-state">idle</span></div>
          <div id="events" class="events"></div>
        </div>
        <div class="card">
          <div class="kicker">Recent runs</div>
          ${recent.length ? recent.map((run) => `<div class="event"><strong>${esc(run.id)}</strong> · ${esc(run.at)} · ${run.skipped ? 'skipped' : run.ok ? 'passed' : 'failed'}</div>`).join('') : '<div class="empty">No runs yet. Start with lesson 1.1.</div>'}
        </div>
      </div>
    </div>`;
  $('#events-toggle')?.addEventListener('click', toggleEvents);
}

// ---------------------------------------------------------------- course
function renderCourse() {
  setHeader('Course', 'Learning path');
  const modules = orderedModules();
  const allDone = modules.every((module) => moduleProgress(module).done === module.lessons.length);
  $('#view').innerHTML = `
    <div class="card" style="margin-bottom:16px">
      <p style="margin:0"><strong>${state.lessons.length} lessons across ${modules.length} modules.</strong> Module 1 assumes you have never used OpenCode. Each later lesson lists what you need to know first. You can jump ahead, but the map and the glossary stay one click away.</p>
      ${allDone ? '<p class="muted small" style="margin-bottom:0">You have completed everything. Re-run the capstone in a client you have not used yet.</p>' : ''}
    </div>
    ${modules.map((module, index) => {
      const p = moduleProgress(module);
      return `<section class="module">
        <div class="module-head"><h2>${index + 1}. ${esc(module.title)}</h2><p>${esc(module.summary)}</p></div>
        <div class="module-bar"><span style="width:${p.pct}%"></span></div>
        <div class="module-grid">
          ${(module.lessons ?? []).map((id) => {
            const lesson = lessonById(id);
            const content = contentOf(id);
            if (!lesson) return '';
            return `<div class="lesson-card ${isDone(id) ? 'done' : ''}" data-goto="#/lesson/${encodeURIComponent(id)}">
              <div class="lesson-top"><span class="lesson-id">${lessonNumber(id)}</span>${statusFor(lesson)}</div>
              <div class="lesson-title">${esc(lesson.title)}</div>
              <div class="lesson-goal">${richText(lesson.goal)}</div>
              <div class="lesson-meta">
                <span>${content?.minutes ?? 5} min</span>
                <span class="level l${content?.level ?? 2}">level ${content?.level ?? 2}</span>
                ${content?.skin ? `<span class="skin-tag">${esc(content.skin)} skin</span>` : ''}
                ${lesson.requiresModel ? '<span class="chip exp">model</span>' : ''}
              </div>
            </div>`;
          }).join('')}
        </div>
      </section>`;
    }).join('')}`;
}

function statusFor(lesson) {
  if (isDone(lesson.id)) return '<span class="status done">complete</span>';
  const run = state.progress.runs?.find((item) => item.id === lesson.id);
  if (run?.skipped) return '<span class="status">skipped</span>';
  if (run && !run.ok) return '<span class="status fail">needs attention</span>';
  return '<span class="status">not started</span>';
}

// ---------------------------------------------------------------- lesson
function renderLesson(id) {
  const lesson = lessonById(id);
  const content = contentOf(id);
  setHeader(moduleOf(id)?.title ?? 'Lesson', lesson?.title ?? 'Unknown lesson');
  if (!lesson) {
    $('#view').innerHTML = '<div class="empty">Lesson not found. <a href="#/course">Back to the course</a>.</div>';
    return;
  }
  if (content?.skin && content.skin !== state.skin) applySkin(content.skin);

  const steps = content?.steps ?? [];
  const checked = new Set(state.progress.steps?.[id] ?? []);
  const prereqs = (content?.prereqs ?? []).map((prereq) => {
    const item = lessonById(prereq);
    return item ? `<a class="chip" href="#/lesson/${encodeURIComponent(prereq)}">${esc(item.title)}</a>` : '';
  }).join('');
  const concepts = (content?.concepts ?? []).map((concept) => `<a class="chip" href="#/glossary/${encodeURIComponent(concept)}">${esc(concept)}</a>`).join('');
  const outcomes = (content?.outcomes ?? []).map((outcome) => `<li>${richText(outcome)}</li>`).join('');
  const watch = (content?.watchFor ?? []).map((item) => `<li>${richText(item)}</li>`).join('');
  const checks = (content?.selfCheck ?? []).map((item) => `<details><summary>${richText(item.q)}</summary><p>${richText(item.a)}</p></details>`).join('');
  const sources = (lesson.sources ?? []).map((source) => `<a class="chip" href="${esc(source.url)}" target="_blank" rel="noreferrer">${esc(source.label)}</a>`).join('');
  const guided = lesson.mode === 'guided';

  $('#view').innerHTML = `<div class="lesson-page">
    <a class="back" href="#/course">← Back to the course</a>
    <div class="lesson-head">
      <div class="kicker">${esc(moduleOf(id)?.title ?? lesson.group)} · lesson ${lessonNumber(id)}</div>
      <h2>${esc(lesson.title)}</h2>
      <div class="lesson-meta">
        <span>${content?.minutes ?? 5} min</span>
        <span class="level l${content?.level ?? 2}">level ${content?.level ?? 2}</span>
        <span class="${guided ? 'skin-tag' : 'chip exp'}">${guided ? 'guided' : 'automatic check'}</span>
        ${content?.skin ? `<span class="skin-tag">${esc(content.skin)} colours</span>` : ''}
        ${lesson.requiresModel ? '<span class="chip exp">calls a model</span>' : ''}
        ${statusFor(lesson)}
      </div>
      <p class="lesson-sub">${richText(content?.why ?? lesson.goal)}</p>
    </div>

    ${prereqs ? `<div class="lesson-block"><h3>Before you start</h3><div class="chips">${prereqs}</div></div>` : ''}
    ${outcomes ? `<div class="lesson-block"><h3>What you will be able to do</h3><ul class="outcomes">${outcomes}</ul></div>` : ''}
    ${concepts ? `<div class="lesson-block"><h3>Words used here</h3><div class="chips">${concepts}</div></div>` : ''}

    <div class="lesson-block">
      <h3>${guided ? 'Do these steps' : 'What the check does'}</h3>
      <div class="steps" id="steps">${steps.map((step, index) => `
        <label class="step ${checked.has(index) ? 'done' : ''}" data-step="${index}">
          <input type="checkbox" data-step-box="${index}" ${checked.has(index) ? 'checked' : ''}>
          <span class="step-num">${String(index + 1).padStart(2, '0')}</span>
          <span><span class="step-title">${richText(step.title)}</span><span class="step-detail">${richText(step.detail)}</span></span>
        </label>`).join('') || '<div class="empty">No steps recorded for this lesson.</div>'}
      </div>
      ${guided ? `<div class="filters" style="margin-top:10px"><button class="button primary" id="complete-guided" ${checked.size < steps.length ? 'disabled' : ''}>Mark lesson complete</button><span class="muted small" id="step-count">${checked.size} / ${steps.length} steps</span></div>` : ''}
    </div>

    ${guided ? '' : `<div class="lesson-block">
      <h3>Run the check</h3>
      <div class="filters">
        <button class="button primary" id="run-lesson">Run lesson</button>
        ${lesson.requiresModel ? '<label class="check"><input type="checkbox" id="with-model"> Allow one model call (may cost a fraction of a cent)</label>' : ''}
      </div>
      <div class="evidence" id="evidence">${isDone(id) ? 'Previously passed. Run again to see fresh evidence.' : 'Ready. This calls the live server.'}</div>
      <div class="hint" id="hint"></div>
    </div>`}

    ${watch ? `<div class="lesson-block"><h3>What to watch for</h3><div class="callout"><ul>${watch}</ul></div></div>` : ''}
    ${checks ? `<div class="lesson-block"><h3>Check yourself</h3><div class="grid" style="gap:8px">${checks}</div></div>` : ''}
    ${sources ? `<div class="lesson-block"><h3>Official reading</h3><div class="chips">${sources}</div></div>` : ''}

    <div class="lesson-block">
      <h3>Next</h3>
      <div class="filters">
        ${content?.next && lessonById(content.next) ? `<button class="button primary" data-goto="#/lesson/${encodeURIComponent(content.next)}">Next: ${esc(lessonById(content.next).title)}</button>` : '<span class="muted">You reached the end of the course.</span>'}
        <button class="button ghost" data-goto="#/course">Back to the course</button>
      </div>
    </div>
  </div>`;

  if (guided) {
    $('#steps').addEventListener('change', async (event) => {
      if (!event.target.matches('[data-step-box]')) return;
      const index = Number(event.target.dataset.stepBox);
      if (event.target.checked) checked.add(index); else checked.delete(index);
      event.target.closest('.step').classList.toggle('done', event.target.checked);
      $('#step-count').textContent = `${checked.size} / ${steps.length} steps`;
      $('#complete-guided').disabled = checked.size < steps.length;
      const result = await P.saveSteps(id, [...checked]);
      if (result?.progress) state.progress = { ...state.progress, ...result.progress };
    });
    $('#complete-guided').addEventListener('click', async () => {
      const result = await P.api(`/app-api/lessons/${encodeURIComponent(id)}/complete`, { method: 'POST' });
      if (result?.progress) state.progress = result.progress;
      renderProgressPill();
      renderLesson(id);
    });
  } else {
    $('#run-lesson').addEventListener('click', async () => {
      const evidence = $('#evidence');
      const hint = $('#hint');
      evidence.textContent = 'Running against the live server…';
      hint.textContent = '';
      try {
        const result = await P.api(`/app-api/lessons/${encodeURIComponent(id)}/run`, {
          method: 'POST',
          body: JSON.stringify({ withModel: Boolean($('#with-model')?.checked) }),
        });
        if (result?.error) {
          evidence.textContent = `Failed: ${result.error}`;
          hint.textContent = result.hint ?? '';
        } else if (result?.skipped) {
          evidence.textContent = (result.evidence ?? []).join('\n') || 'Skipped.';
        } else {
          evidence.textContent = (result?.evidence ?? []).map((line) => `• ${line}`).join('\n') || 'Passed.';
          state.progress = await P.api('/app-api/progress');
          renderProgressPill();
          const status = $('.lesson-head .status');
          if (status) status.outerHTML = statusFor(lesson);
        }
      } catch (error) {
        evidence.textContent = `Failed: ${error.message ?? error}`;
      }
    });
  }
}

// ------------------------------------------------------------------- map
function renderMap() {
  setHeader('Orientation', 'The map');
  $('#view').innerHTML = `<div class="card" style="margin-bottom:16px">
    <p style="margin:0">Everything in OpenCode is one of four things: your files, the server, a client, or the model. Learn which is which and most error messages become obvious.</p>
  </div>
  <div class="map">
    <div class="map-col">
      <div class="map-node"><h4>Terminal / TUI</h4><p>Full-screen app in a terminal. Fastest for keyboard work.</p></div>
      <div class="map-node"><h4>Desktop app</h4><p>Windowed client with tabs, diffs, and a browser. Good for visual review.</p></div>
      <div class="map-node"><h4>VS Code sidebar</h4><p>Agent beside your editor. Good when you are already reading code.</p></div>
      <div class="map-node"><h4>Your scripts</h4><p>HTTP calls using the same API. Good for automation and CI.</p></div>
    </div>
    <div class="map-col">
      <div class="map-node map-server"><h4>OpenCode server</h4><p>Owns config, credentials, sessions, and tools. One server can serve several folders.</p></div>
      <div class="map-arrow">clients ↑ &nbsp; ↓ events</div>
      <div class="map-node"><h4>Session</h4><p>One conversation, one agent, one location. Shared by every client.</p></div>
      <div class="map-node"><h4>Tool run</h4><p>Read, edit, search, or shell. Always executed by the server.</p></div>
      <div class="map-node"><h4>Approval</h4><p>A permission or form pauses the run until a person answers.</p></div>
    </div>
    <div class="map-col">
      <div class="map-node"><h4>Your files</h4><p>Stay on disk. The agent sees only the session location.</p></div>
      <div class="map-node"><h4>Model provider</h4><p>Receives the prompt and context OpenCode sends. Charges by token.</p></div>
      <div class="map-node"><h4>MCP servers</h4><p>Optional external tools, connected by the server.</p></div>
      <div class="map-node"><h4>service.json</h4><p>Local URL and password. Never sent to a client UI.</p></div>
    </div>
  </div>
  <div class="grid two map-notes">
    <div class="card"><div class="kicker">The rule</div><h3>State lives in the centre</h3><p>Close a client and the session stays. Open the same session in two clients and both read the same messages. If two clients disagree, refresh before you assume data loss.</p></div>
    <div class="card"><div class="kicker">The boundary</div><h3>One session, one folder</h3><p>A session is bound to a location. Two projects mean two locations, even on the same server. Parallel agents should use separate folders or git worktrees.</p></div>
  </div>`;
}

// -------------------------------------------------------------- glossary
function renderGlossary(termId) {
  setHeader('Reference', 'Glossary');
  const query = state.glossaryQuery.toLowerCase();
  const items = state.glossary.filter((item) => {
    const text = `${item.term} ${item.aka ?? ''} ${item.short} ${item.body}`.toLowerCase();
    return !query || text.includes(query);
  });
  $('#view').innerHTML = `
    <div class="card" style="margin-bottom:14px">
      <p style="margin:0">Every term the course uses, in plain language. If a lesson throws a word at you, look it up here instead of guessing.</p>
      <div class="filters" style="margin-top:12px"><input class="input wide" id="glossary-search" placeholder="Search terms, for example: session, token, permission" value="${esc(state.glossaryQuery)}"><span class="pill">${items.length} shown</span></div>
    </div>
    <div class="glossary-grid">
      ${items.map((item) => `<div class="term ${item.id === termId ? 'highlight' : ''}" id="term-${esc(item.id)}">
        <h3>${esc(item.term)}${item.aka ? ` <span class="aka">/ ${esc(item.aka)}</span>` : ''}</h3>
        <p>${richText(item.short)}</p>
        <p>${richText(item.body)}</p>
        <div class="chips">${(item.see ?? []).map((id) => `<a class="chip" href="#/glossary/${encodeURIComponent(id)}">${esc(id)}</a>`).join('')}</div>
      </div>`).join('')}
    </div>`;
  const search = $('#glossary-search');
  search.addEventListener('input', (event) => {
    state.glossaryQuery = event.target.value;
    renderGlossary(termId);
    const next = $('#glossary-search');
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });
  if (termId) document.getElementById(`term-${termId}`)?.scrollIntoView({ block: 'center' });
}

// --------------------------------------------------------------- catalog
function renderCatalog() {
  setHeader('Reference', 'API catalog');
  const filter = state.filter;
  const ops = state.catalog.operations.filter((op) => {
    const text = `${op.id} ${op.path} ${op.summary} ${op.tags.join(' ')}`.toLowerCase();
    return (!filter.search || text.includes(filter.search.toLowerCase()))
      && (filter.method === 'ALL' || op.method === filter.method)
      && (filter.tag === 'ALL' || op.tags.includes(filter.tag))
      && (!filter.experimental || op.experimental);
  });
  const tags = state.catalog.tags.map((tag) => `<option value="${esc(tag.name)}" ${filter.tag === tag.name ? 'selected' : ''}>${esc(tag.name)} (${tag.count})</option>`).join('');
  $('#view').innerHTML = `
    <div class="filters">
      <input class="input wide" id="catalog-search" aria-label="Search operations" placeholder="Search path, operation ID, tag, summary" value="${esc(filter.search)}">
      <select class="select" id="catalog-method" aria-label="Filter by method">${['ALL', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((method) => `<option ${filter.method === method ? 'selected' : ''}>${method}</option>`).join('')}</select>
      <select class="select" id="catalog-tag" aria-label="Filter by tag"><option value="ALL">All tags</option>${tags}</select>
      <label class="check"><input type="checkbox" id="catalog-exp" ${filter.experimental ? 'checked' : ''}> experimental only</label>
      <span class="pill">${ops.length} shown</span>
    </div>
    <div class="table-wrap"><table><thead><tr><th>Method</th><th>Path</th><th>Operation</th><th>Tags</th><th>Guide</th></tr></thead><tbody>
      ${ops.map((op) => `<tr class="clickable" data-op="${esc(op.id)}"><td><span class="method ${esc(op.method)}">${esc(op.method)}</span></td><td class="path">${esc(op.path)}</td><td>${esc(op.summary)}<div class="path">${esc(op.id)}</div></td><td>${op.tags.map((tag) => `<span class="chip">${esc(tag)}</span>`).join(' ')}${op.experimental ? ' <span class="chip exp">experimental</span>' : ''}</td><td><a href="#/guides/${encodeURIComponent(op.guide)}">${esc(op.guide)}</a></td></tr>`).join('')}
    </tbody></table></div>`;
  $('#catalog-search').addEventListener('input', (event) => {
    filter.search = event.target.value; renderCatalog();
    const search = $('#catalog-search'); search.focus(); search.setSelectionRange(search.value.length, search.value.length);
  });
  $('#catalog-method').addEventListener('change', (event) => { filter.method = event.target.value; renderCatalog(); });
  $('#catalog-tag').addEventListener('change', (event) => { filter.tag = event.target.value; renderCatalog(); });
  $('#catalog-exp').addEventListener('change', (event) => { filter.experimental = event.target.checked; renderCatalog(); });
}

function commandFor(op) {
  let command = `opencode api ${op.id}`;
  for (const parameter of op.parameters) command += ` --param ${parameter.name}=<${parameter.name}>`;
  if (op.body) command += ` --data '<json>'`;
  return command;
}
function openOp(id) {
  const op = opById(id);
  if (!op) return;
  $('#drawer-body').innerHTML = `
    <div class="chips"><span class="method ${esc(op.method)}">${esc(op.method)}</span>${op.experimental ? '<span class="chip exp">experimental</span>' : ''}${op.tags.map((tag) => `<span class="chip">${esc(tag)}</span>`).join('')}</div>
    <h2>${esc(op.summary || op.id)}</h2>
    <div class="path">${esc(op.path)}</div>
    <p>${esc(op.description || 'No description in the schema.')}</p>
    <dl class="kv"><dt>Operation ID</dt><dd>${esc(op.id)}</dd><dt>Guide</dt><dd><a href="#/guides/${encodeURIComponent(op.guide)}" data-close-drawer>${esc(op.guide)}</a></dd><dt>Deprecated</dt><dd>${op.deprecated ? 'yes' : 'no'}</dd></dl>
    <h3>Parameters</h3>
    ${op.parameters.length ? `<table><thead><tr><th>Name</th><th>In</th><th>Required</th><th>Description</th></tr></thead><tbody>${op.parameters.map((parameter) => `<tr><td class="path">${esc(parameter.name)}</td><td>${esc(parameter.in)}</td><td>${parameter.required ? 'yes' : 'no'}</td><td>${esc(parameter.description)}</td></tr>`).join('')}</tbody></table>` : '<p>No parameters.</p>'}
    <h3>Request body</h3>
    ${op.body ? `<pre>${esc(fmt(op.body))}</pre>` : '<p>None.</p>'}
    <h3>Responses</h3>
    <div class="chips">${Object.entries(op.responses).map(([status, description]) => `<span class="chip">${esc(status)} ${esc(description)}</span>`).join('')}</div>
    <h3>Copy-paste</h3>
    <pre id="command">${esc(commandFor(op))}</pre>
    <div class="filters"><button class="button small" id="copy-command">Copy command</button>${op.method === 'GET' ? `<button class="button primary small" data-explore="${esc(op.id)}">Open in explorer</button>` : '<span class="pill">write operation: use a lab</span>'}</div>`;
  openDrawer();
  $('#copy-command')?.addEventListener('click', () => navigator.clipboard?.writeText(commandFor(op)));
  $('#drawer-body')?.addEventListener('click', (event) => {
    const explore = event.target.closest('[data-explore]');
    if (explore) { closeDrawer(); location.hash = `#/explorer/${encodeURIComponent(explore.dataset.explore)}`; }
  });
}

function openDrawer() { $('#drawer').classList.remove('hidden'); $('#drawer').setAttribute('aria-hidden', 'false'); }
function closeDrawer() { $('#drawer').classList.add('hidden'); $('#drawer').setAttribute('aria-hidden', 'true'); }

// -------------------------------------------------------------- coverage
function renderCoverage() {
  setHeader('Reference', 'Coverage map');
  const operations = state.catalog?.operations ?? [];
  const rows = (state.catalog?.tags ?? []).map((tag) => {
    const ops = operations.filter((op) => op.tags.includes(tag.name));
    const experimental = ops.filter((op) => op.experimental).length;
    const taught = state.lessons
      .filter((lesson) => (lesson.covers ?? []).includes(tag.name))
      .map((lesson) => lesson.title);
    return { name: tag.name, count: tag.count, experimental, taught };
  });
  $('#view').innerHTML = `<div class="card" style="margin-bottom:14px"><p style="margin:0">Every API tag, how many operations it contains, and the lesson that teaches it. "Catalog only" means the app documents it but does not drill it.</p></div>
  <div class="table-wrap"><table><thead><tr><th>Tag</th><th>Operations</th><th>Experimental</th><th>Taught in</th></tr></thead><tbody>
    ${rows.map((row) => `<tr><td class="path">${esc(row.name)}</td><td>${row.count}</td><td>${row.experimental}</td><td>${esc(row.taught.join(', ') || 'catalog only')}</td></tr>`).join('')}
  </tbody></table></div>`;
}

function renderDocsIndex() {
  setHeader('Reference', 'Docs index');
  const counts = state.docsIndex.reduce((acc, item) => { acc[item.status] = (acc[item.status] ?? 0) + 1; return acc; }, {});
  $('#view').innerHTML = `
    <div class="card" style="margin-bottom:14px"><div class="kicker">Comparison</div><h2>${state.docsIndex.length} official V2 areas</h2><p>Fetched from <a href="https://opencode.ai/docs/llms.txt" target="_blank" rel="noreferrer">llms.txt</a>. Taught means the area has a lesson. Guided means a guide or checklist covers it. External means a hosted or third-party product rather than the installed client. Gap means no dedicated lesson yet.</p><div class="chips">${Object.entries(counts).map(([status, count]) => `<span class="chip ${status === 'gap' ? 'exp' : ''}">${esc(status)} ${count}</span>`).join(' ')}</div></div>
    <div class="table-wrap"><table><thead><tr><th>Section</th><th>Area</th><th>Status</th><th>Coverage note</th><th>Official</th></tr></thead><tbody>
      ${state.docsIndex.map((item) => `<tr><td>${esc(item.section)}</td><td class="path">${esc(item.title)}</td><td><span class="chip ${item.status === 'gap' ? 'exp' : ''}">${esc(item.status)}</span></td><td>${esc(item.note)}</td><td><a href="${esc(item.url)}" target="_blank" rel="noreferrer">open</a></td></tr>`).join('')}
    </tbody></table></div>`;
}

// -------------------------------------------------------------- explorer
function renderExplorer(selectedId) {
  setHeader('Reference', 'API explorer');
  const ops = state.catalog.operations;
  const selected = selectedId ? opById(selectedId) : ops.find((op) => op.method === 'GET');
  $('#view').innerHTML = `
    <div class="card">
      <p>Read-only GET requests go through the local app with server authentication. Writes and model-cost operations belong in the labs.</p>
      <div class="filters"><select class="select" id="explorer-op">${ops.map((op) => `<option value="${esc(op.id)}" ${op.id === selected?.id ? 'selected' : ''}>${esc(op.method)} ${esc(op.path)} · ${esc(op.id)}</option>`).join('')}</select></div>
      ${selected ? explorerForm(selected) : '<div class="empty">No operations</div>'}
    </div>`;
  $('#explorer-op').addEventListener('change', (event) => { location.hash = `#/explorer/${encodeURIComponent(event.target.value)}`; });
  if (selected) renderExplorerForm(selected);
}
function explorerForm(op) {
  if (op.method !== 'GET') return `<div class="empty">${esc(op.method)} ${esc(op.path)} is a write. Open the catalog to read its request body and use the matching lab.</div>`;
  return `<h2>${esc(op.summary)}</h2><div class="path">${esc(op.path)}</div>
    <div id="explorer-fields" class="grid two" style="margin-top:12px">
      ${op.parameters.map((parameter) => `<label class="lesson-goal">${esc(parameter.name)} <span class="chip">${esc(parameter.in)}</span><input class="input" data-param="${esc(parameter.name)}" data-in="${esc(parameter.in)}" placeholder="${parameter.required ? 'required' : 'optional'}"></label>`).join('')}
    </div>
    <div class="filters" style="margin-top:12px"><button class="button primary" id="explorer-run">Run GET</button><span id="explorer-status" class="pill">ready</span></div>
    <pre id="explorer-result">No request yet.</pre>`;
}
function renderExplorerForm(op) {
  $('#explorer-run')?.addEventListener('click', async () => {
    let route = op.path;
    const query = new URLSearchParams();
    for (const input of document.querySelectorAll('#explorer-fields [data-param]')) {
      const value = input.value.trim();
      if (!value) continue;
      if (input.dataset.in === 'path') route = route.replace(`{${input.dataset.param}}`, encodeURIComponent(value));
      else if (input.dataset.in === 'query') query.set(input.dataset.param, value);
    }
    if (/\{[^}]+\}/.test(route)) { $('#explorer-status').textContent = 'missing path parameter'; return; }
    const target = route + (query.toString() ? `?${query}` : '');
    $('#explorer-status').textContent = 'running…';
    try {
      const result = await P.proxyGet(target);
      $('#explorer-status').textContent = `${result.status}`;
      try { $('#explorer-result').textContent = fmt(JSON.parse(result.text)); } catch { $('#explorer-result').textContent = result.text; }
    } catch (error) {
      $('#explorer-status').textContent = 'failed';
      $('#explorer-result').textContent = error.message;
    }
  });
}

// ------------------------------------------------------------ changelogs
function renderChangelogs() {
  setHeader('Archive', 'Changelogs');
  const [first] = state.changelogs;
  $('#view').innerHTML = `
    <div class="grid two">
      <div class="card"><div class="kicker">Archive</div><h2>${state.changelogs.length} public V2 releases</h2><p>v2.2.0 through v2.4.6 from the official feed. Beta builds before v2.2 have no feature notes.</p><div id="changelog-list" class="grid" style="margin-top:12px">${state.changelogs.map((item) => `<button class="button ghost small" data-changelog="${esc(item.file)}" style="text-align:left">${esc(item.version)} · ${esc(item.title)}</button>`).join('')}</div></div>
      <div class="card"><div id="changelog-reader" class="markdown">${first ? markdown(first.text) : 'No changelogs'}</div></div>
    </div>`;
  $('#changelog-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-changelog]');
    if (!button) return;
    const item = state.changelogs.find((entry) => entry.file === button.dataset.changelog);
    if (item) $('#changelog-reader').innerHTML = markdown(item.text);
  });
}
async function renderMatrix() {
  setHeader('Archive', 'Feature matrix');
  const text = await P.apiText('/app-api/matrix');
  $('#view').innerHTML = `<div class="markdown">${markdown(text)}</div>`;
}
function renderGuides(file) {
  setHeader('Archive', 'Guides');
  const selected = file || state.guides[0]?.file;
  $('#view').innerHTML = `<div class="grid two"><div class="card"><div class="kicker">Guide index</div><div class="grid" style="margin-top:12px">${state.guides.map((guide) => `<a class="button ghost small" style="text-align:left" href="#/guides/${encodeURIComponent(guide.file)}">${esc(guide.file)}</a>`).join('')}</div></div><div class="card"><div id="guide-reader" class="markdown">Loading…</div></div></div>`;
  if (!selected) return;
  const reader = $('#guide-reader');
  P.apiText(`/app-api/guides/${encodeURIComponent(selected)}`)
    .then((text) => { if (reader.isConnected) reader.innerHTML = markdown(text); })
    .catch((error) => { if (reader.isConnected) reader.textContent = `Could not load ${selected}: ${error.message ?? error}`; });
}

// -------------------------------------------------------------- BYOK keys
async function renderKeys() {
  setHeader('System', 'Bring your own key');
  $('#view').innerHTML = `<div class="grid two">
    <div class="card"><div class="kicker">How it works</div><h2>Your key, your server</h2>
      <p>Paste a provider API key and the Lab sends it straight to your local OpenCode server, which stores it in its own credential vault. It is the same store <code>/connect</code> in the TUI uses. The Lab never saves, logs, or displays the key after you submit, and this page only works on this machine (loopback).</p>
      <p>After saving, pick a model: <code>/models</code> in the TUI or <b>Settings → Models</b> in the OpenCode desktop app. Model lessons then use your server's default model. Alternatives: <code>opencode auth login</code> in a terminal, or an <code>{env:NAME}</code> reference in <code>opencode.json</code>.</p>
      <p class="evidence">Never commit keys, paste them into chats, or share screenshots showing them. Revoke a key at the provider if it leaks.</p></div>
    <div class="card"><div class="kicker">Add a key</div><h2>Provider API key</h2>
      <div class="filters"><input id="byok-filter" class="input wide" type="search" aria-label="Filter providers" placeholder="Filter providers…" autocomplete="off"></div>
      <div style="height:10px"></div>
      <select id="byok-provider" class="select wide" size="10" aria-label="Provider"><option value="">Loading providers…</option></select>
      <div style="height:10px"></div>
      <input id="byok-key" class="input wide" type="password" aria-label="API key" placeholder="Paste API key" autocomplete="off" autocapitalize="none" spellcheck="false">
      <div style="height:10px"></div>
      <input id="byok-label" class="input wide" type="text" aria-label="Key label (optional)" placeholder="Label (optional, e.g. Work account)" maxlength="80" autocomplete="off">
      <div style="height:12px"></div>
      <div class="filters"><button class="button primary" id="byok-submit">Save key to server</button></div>
      <div id="byok-result" class="evidence" role="status" style="margin-top:12px">Not submitted yet.</div></div>
  </div>`;
  const selectEl = $('#byok-provider');
  const filterEl = $('#byok-filter');
  const keyEl = $('#byok-key');
  const labelEl = $('#byok-label');
  const resultEl = $('#byok-result');
  const submitEl = $('#byok-submit');
  let providers = [];
  const paint = () => {
    const q = filterEl.value.trim().toLowerCase();
    const shown = providers.filter((p) => !q || p.name.toLowerCase().includes(q) || p.id.includes(q));
    selectEl.innerHTML = shown.length
      ? shown.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.id)})</option>`).join('')
      : '<option value="">No providers match</option>';
  };
  try {
    const data = await P.api('/app-api/integrations');
    providers = (data?.integrations ?? []).filter((p) => (p.methods ?? []).includes('key'));
    paint();
    if (!providers.length) resultEl.textContent = 'No key-based providers were returned by the server.';
  } catch {
    resultEl.textContent = 'Could not list providers. Is the OpenCode server running?';
  }
  filterEl.addEventListener('input', paint);
  submitEl.addEventListener('click', async () => {
    const integrationID = selectEl.value;
    const key = keyEl.value;
    resultEl.textContent = 'Saving to your OpenCode server…';
    submitEl.disabled = true;
    try {
      const r = await P.api('/app-api/provider-key', { method: 'POST', body: JSON.stringify({ integrationID, key, label: labelEl.value }) });
      resultEl.textContent = r?.ok
        ? `${r.message} Now pick a model (/models in the TUI or Settings → Models).`
        : `Not saved: ${r?.message ?? 'the provider rejected the key'}`;
    } catch {
      resultEl.textContent = 'Not saved: could not reach the Lab server.';
    } finally {
      keyEl.value = '';
      submitEl.disabled = false;
    }
  });
}

// -------------------------------------------------------------- settings
function renderSettings() {
  setHeader('System', 'Settings');
  $('#view').innerHTML = `<div class="grid two">
    <div class="card"><div class="kicker">Server</div><h2>${state.health?.ok ? esc(state.health.version) : 'Unavailable'}</h2><dl class="kv"><dt>URL</dt><dd>${esc(state.health?.baseUrl ?? '')}</dd><dt>Lab</dt><dd>${esc(state.health?.labDir ?? '')}</dd><dt>Status</dt><dd>${state.health?.ok ? 'connected' : esc(state.health?.error ?? '')}</dd></dl><p>The app reads the service password from ~/.config/opencode/service.json and never sends it to the page.</p></div>
    <div class="card"><div class="kicker">Progress</div><h2>${state.progress.completed.length} complete</h2><p>${state.progress.runs?.length ?? 0} recorded runs. Reset deletes only lab-prefixed sessions, automations, and blobs.</p><div class="filters"><button class="button primary" id="reset-progress">Reset lab + progress</button><button class="button ghost" id="export-progress">Export JSON</button></div></div>
    <div class="card"><div class="kicker">Appearance</div><h2>Client skins</h2><p>Each skin uses the colours of a real OpenCode client. Lessons about a client switch to its skin automatically.</p><div class="skins" id="skin-picker">
      <button data-skin="tui">TUI</button><button data-skin="desktop">Desktop</button><button data-skin="vscode">VS Code</button>
    </div></div>
    <div class="card"><div class="kicker">Updates</div><h2>Release check</h2><p>The desktop build can check its GitHub release feed. The web build is updated in place.</p><div class="filters"><button class="button primary" id="check-updates">Check for updates</button></div><div id="update-result" class="evidence">Not checked yet.</div></div>
  </div>`;
  $('#reset-progress').addEventListener('click', async () => {
    if (!confirm('Delete lab-prefixed state and reset progress?')) return;
    const result = await P.api('/app-api/progress/reset', { method: 'POST' });
    state.progress = result.progress;
    state.progress.steps = {};
    renderProgressPill(); renderSettings();
  });
  $('#export-progress').addEventListener('click', () => {
    const blob = new Blob([fmt(state.progress)], { type: 'application/json' });
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(blob);
    anchor.download = 'opencode-lab-progress.json';
    anchor.click();
  });
  $('#check-updates').addEventListener('click', async () => {
    const box = $('#update-result');
    box.textContent = 'Checking…';
    try {
      const update = await P.checkUpdate();
      if (!update) { box.textContent = 'No newer release, or this build has no release feed.'; return; }
      box.innerHTML = `Version ${esc(update.version)} is available.<br><code>${esc(update.url)}</code><br><button class="button ghost small" id="copy-update">Copy link</button>`;
      $('#copy-update').addEventListener('click', async () => {
        await navigator.clipboard?.writeText(update.url);
        $('#copy-update').textContent = 'Copied';
      });
    } catch (error) {
      box.textContent = `Update check failed: ${error}`;
    }
  });
  document.querySelectorAll('#skin-picker button').forEach((button) => {
    button.classList.toggle('active', button.dataset.skin === state.skin);
    button.addEventListener('click', () => {
      applySkin(button.dataset.skin);
      document.querySelectorAll('#skin-picker button').forEach((item) => item.classList.toggle('active', item === button));
    });
  });
}

// ---------------------------------------------------------------- events
async function toggleEvents() {
  if (state.events) {
    const stop = state.events;
    state.events = null;
    await stop();
    $('#events-toggle').textContent = 'Start live events';
    $('#events-state').textContent = 'idle';
    return;
  }
  const box = $('#events');
  box.innerHTML = '';
  state.events = await P.subscribeEvents((data) => {
    try {
      const div = document.createElement('div');
      div.className = 'event';
      div.innerHTML = `<strong>${esc(data.type)}</strong> <span>${esc(JSON.stringify(data.data ?? {}))}</span>`;
      box.prepend(div);
      while (box.children.length > 30) box.lastChild.remove();
    } catch {}
  });
  $('#events-toggle').textContent = 'Stop live events';
  $('#events-state').textContent = 'live';
}

// ---------------------------------------------------------------- router
function router() {
  const hash = decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'dashboard';
  const [route, arg] = hash.split('/');
  if (route === 'view') { $('#view')?.focus({ preventScroll: false }); return; }
  const nav = { dashboard: 'dashboard', course: 'course', path: 'course', lesson: 'course', map: 'map', glossary: 'glossary', catalog: 'catalog', coverage: 'coverage', 'docs-index': 'docs-index', explorer: 'explorer', changelogs: 'changelogs', matrix: 'matrix', guides: 'guides', settings: 'settings', keys: 'keys' }[route] ?? 'dashboard';
  renderNav(nav);
  if (route === 'dashboard') return renderDashboard();
  if (route === 'course' || route === 'path') return renderCourse();
  if (route === 'lesson') return renderLesson(arg);
  if (route === 'map') return renderMap();
  if (route === 'glossary') return renderGlossary(arg);
  if (route === 'catalog') return renderCatalog();
  if (route === 'coverage') return renderCoverage();
  if (route === 'docs-index') return renderDocsIndex();
  if (route === 'explorer') return renderExplorer(arg);
  if (route === 'changelogs') return renderChangelogs();
  if (route === 'matrix') return renderMatrix();
  if (route === 'guides') return renderGuides(arg);
  if (route === 'settings') return renderSettings();
  if (route === 'keys') return renderKeys();
  return renderDashboard();
}

async function loadAll() {
  const [health, catalog, lessons, curriculum, glossary, progress, guides, changelogs, docsIndex] = await Promise.allSettled([
    P.api('/app-api/health'),
    P.api('/app-api/catalog'),
    P.api('/app-api/lessons'),
    P.api('/app-api/curriculum'),
    P.api('/app-api/glossary'),
    P.api('/app-api/progress'),
    P.api('/app-api/guides'),
    P.api('/app-api/changelogs'),
    P.api('/app-api/docs-index'),
  ]);
  const value = (result, fallback) => (result.status === 'fulfilled' ? result.value : fallback);
  state.health = value(health, { ok: false, error: 'unavailable' });
  state.catalog = value(catalog, null);
  state.lessons = value(lessons, []);
  state.curriculum = value(curriculum, { modules: [], lessons: [] });
  state.glossary = value(glossary, []);
  state.progress = value(progress, { completed: [], manual: [], runs: [], steps: {} });
  state.progress.steps = state.progress.steps ?? {};
  state.guides = value(guides, []);
  state.changelogs = value(changelogs, []);
  state.docsIndex = value(docsIndex, []);
  renderServerPill();
  renderProgressPill();
}

document.addEventListener('click', (event) => {
  const goto = event.target.closest('[data-goto]');
  if (goto) { location.hash = goto.dataset.goto; return; }
  const op = event.target.closest('[data-op]');
  if (op) { openOp(op.dataset.op); return; }
  const close = event.target.closest('[data-close-drawer]');
  if (close) closeDrawer();
});

document.querySelectorAll('.skins button').forEach((button) => {
  button.classList.toggle('active', button.dataset.skin === state.skin);
  button.addEventListener('click', () => {
    applySkin(button.dataset.skin);
    document.querySelectorAll('.skins button').forEach((item) => item.classList.toggle('active', item === button));
  });
});
$('#drawer-close').addEventListener('click', closeDrawer);
$('#drawer .drawer-backdrop').addEventListener('click', closeDrawer);
$('#refresh-button').addEventListener('click', async () => { await loadAll(); router(); });
$('#reset-button').addEventListener('click', async () => {
  if (!confirm('Delete lab-prefixed state and reset progress?')) return;
  const result = await P.api('/app-api/progress/reset', { method: 'POST' });
  state.progress = result.progress;
  await loadAll();
  router();
});
window.addEventListener('hashchange', router);

applySkin(state.skin);
loadAll().then(() => {
  renderNav('dashboard');
  router();
});
