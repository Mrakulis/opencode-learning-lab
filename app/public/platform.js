// Web platform adapter. The desktop build provides the same surface over Tauri.
(function () {
  async function api(path, options = {}) {
    const res = await fetch(path, { headers: { 'content-type': 'application/json' }, ...options });
    const text = await res.text();
    if (!text) return null;
    try { return JSON.parse(text); } catch {
      if (!res.ok) throw new Error(`${res.status} ${text}`);
      return text;
    }
  }

  window.LabPlatform = {
    name: 'web',
    api,
    async apiText(path) {
      const res = await fetch(path);
      if (!res.ok) throw new Error(await res.text());
      return res.text();
    },
    async proxyGet(path) {
      const res = await fetch('/oc' + path);
      return { status: res.status, text: await res.text() };
    },
    async subscribeEvents(onEvent) {
      const es = new EventSource('/app-api/events');
      es.onmessage = (event) => {
        try { onEvent(JSON.parse(event.data)); } catch {}
      };
      return async () => es.close();
    },
    async checkUpdate() { return null; },
    async saveSteps(id, steps) {
      return api('/app-api/progress/steps', { method: 'POST', body: JSON.stringify({ id, steps }) });
    },
  };
})();
