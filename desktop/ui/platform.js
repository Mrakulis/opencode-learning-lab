import * as backend from './backend.js';

window.LabPlatform = {
  name: 'desktop',
  api: backend.api,
  apiText: backend.apiText,
  proxyGet: backend.proxyGet,
  subscribeEvents: backend.subscribeEvents,
  checkUpdate: backend.checkUpdate,
  saveSteps: backend.saveSteps,
};
