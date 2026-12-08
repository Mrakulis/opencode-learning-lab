// Desktop platform adapter. The lesson list itself is generated from
// ../../app/lib/lesson-defs.mjs into lesson-defs.js by scripts/build-data.mjs.
import * as backend from './backend.js';
import { createLessons } from './lesson-defs.js';

const platform = {
  call: backend.ocCall,
  ok: backend.ok,
  createLabSession: backend.createLabSession,
  deleteSession: backend.deleteSession,
  getLabDir: backend.getLabDir,
  cleanupLabState: backend.cleanupLabState,
  getCatalog: backend.getCatalog,
  getChangelogs: backend.getChangelogs,
  subscribeEvents: backend.subscribeEvents,
};

export const lessons = createLessons(platform);

export async function runLesson(lesson, options) {
  return lesson.run(options);
}
