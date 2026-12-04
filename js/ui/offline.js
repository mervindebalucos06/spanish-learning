// Starts the service worker (sw.js) that keeps a copy of the site for offline use,
// and reports whether that copy is ready.

export const offlineSupported = () => typeof navigator !== 'undefined' && 'serviceWorker' in navigator && window.isSecureContext;

export function registerOffline() {
  if (!offlineSupported()) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(e => console.warn('Offline copy unavailable:', e));
  });
}

// Resolves { supported, ready, files } once the service worker answers (or gives up after `timeout` ms).
export async function offlineStatus(timeout = 4000) {
  if (!offlineSupported()) return { supported: false, ready: false };
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), timeout))]);
  const worker = reg?.active;
  if (!worker) return { supported: true, ready: false };
  return new Promise(resolve => {
    const done = msg => { navigator.serviceWorker.removeEventListener('message', onMsg); clearTimeout(t); resolve(msg); };
    const onMsg = e => { if (e.data?.type === 'offline-status') done({ supported: true, ready: e.data.ready, files: e.data.files }); };
    const t = setTimeout(() => done({ supported: true, ready: false }), timeout);
    navigator.serviceWorker.addEventListener('message', onMsg);
    worker.postMessage('status');
  });
}
