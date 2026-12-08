// Web platform adapter for the shared lesson definitions.
import { authHeader, baseUrl, call, ok, createLabSession, deleteSession, labDir, cleanupLabState } from './opencode.mjs';
import { buildCatalog, listChangelogs } from './catalog.mjs';
import { createLessons, publicLesson } from './lesson-defs.mjs';

const catalog = buildCatalog();
const changelogs = listChangelogs();

// Server-sent events over the authenticated API, parsed here because this
// runs in Node (no EventSource).
async function subscribeEvents(onEvent) {
  const controller = new AbortController();
  const query = new URLSearchParams();
  for (const type of ['session.execution.started', 'session.execution.succeeded', 'session.execution.failed', 'session.execution.interrupted', 'permission.asked', 'form.created']) query.append('types', type);
  const stream = await fetch(`${baseUrl}/api/event?${query}`, {
    headers: { authorization: authHeader(), accept: 'text/event-stream' },
    signal: controller.signal,
  });
  if (!stream.ok) throw new Error(`subscribe -> ${stream.status} ${await stream.text()}`);
  const consumer = (async () => {
    const reader = stream.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) return;
        buffer += value;
        let end;
        while ((end = buffer.indexOf('\n\n')) !== -1) {
          const frame = buffer.slice(0, end);
          buffer = buffer.slice(end + 2);
          const data = frame.split('\n').filter((line) => line.startsWith('data: ')).map((line) => line.slice(6)).join('\n');
          if (!data) continue;
          onEvent(JSON.parse(data));
        }
      }
    } finally {
      reader.releaseLock();
    }
  })();
  consumer.catch(() => {});
  return async () => {
    controller.abort();
    await consumer.catch(() => {});
  };
}

const platform = {
  call,
  ok,
  createLabSession,
  deleteSession,
  getLabDir: () => labDir,
  cleanupLabState,
  getCatalog: () => catalog,
  getChangelogs: () => changelogs,
  subscribeEvents,
};

export const lessons = createLessons(platform);

export { publicLesson };

export function findLesson(id) {
  return lessons.find((lesson) => lesson.id === id);
}
