// Service worker: keeps a copy of the whole site on the device so it works offline.
// Generated from tools/sw-template.js by `npm run prepare-site`. Do not edit sw.js by hand.
//
// Online, the site's own files come from the network first (so updates show at once)
// and the saved copy is refreshed; offline, or if the network is very slow, the saved
// copy is used. Translation (MyMemory) and accounts (Supabase) are never cached.

const VERSION = '__VERSION__';
const SITE_CACHE = `hablemos-site-${VERSION}`;
const RUNTIME_CACHE = 'hablemos-runtime';
const DONE = './__offline-ready__';
const NETWORK_TIMEOUT = 4000;

const FILES = __FILES__;

// Libraries and fonts from other sites that are safe to keep a copy of.
const RUNTIME_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'esm.sh'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SITE_CACHE);
    await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
    await cache.put(DONE, new Response(new Date().toISOString()));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('hablemos-site-') && key !== SITE_CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'status') {
    event.waitUntil((async () => {
      const ready = Boolean(await (await caches.open(SITE_CACHE)).match(DONE));
      event.source?.postMessage({ type: 'offline-status', ready, version: VERSION, files: FILES.length - 1 }); // './' and './index.html' are the same page
    })());
  }
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}

// Network first; keep the saved copy up to date; fall back to it when offline or slow.
async function siteFile(request, event) {
  const cache = await caches.open(SITE_CACHE);
  // Opening the site (with or without ?code=… after signing in) always means index.html.
  const scope = new URL(self.registration.scope).pathname;
  const path = new URL(request.url).pathname;
  const isApp = request.mode === 'navigate' && (path === scope || path === scope + 'index.html');
  const key = isApp ? './index.html' : request;
  const network = fetch(request).then(res => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      event.waitUntil(cache.put(key, copy));
    }
    return res;
  });
  try {
    return await withTimeout(network, NETWORK_TIMEOUT);
  } catch {
    const saved = await cache.match(key, { ignoreSearch: true });
    if (saved) {
      event.waitUntil(network.catch(() => {})); // let a slow download finish and refresh the copy
      return saved;
    }
    return network; // nothing saved: wait for the network (or its error)
  }
}

// Saved copy first, refreshed in the background.
async function runtimeFile(request, event) {
  const cache = await caches.open(RUNTIME_CACHE);
  const saved = await cache.match(request);
  const network = fetch(request).then(res => {
    if (res.ok || res.type === 'opaque') event.waitUntil(cache.put(request, res.clone()));
    return res;
  });
  if (saved) {
    event.waitUntil(network.catch(() => {}));
    return saved;
  }
  return network;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (url.pathname.endsWith('/sw.js') || url.pathname.startsWith('/_vercel/')) return; // analytics: always live
    event.respondWith(siteFile(request, event));
  } else if (RUNTIME_HOSTS.includes(url.hostname)) {
    event.respondWith(runtimeFile(request, event));
  }
  // Anything else (translation service, accounts) goes straight to the network.
});

// ---- Phone notifications (sent by supabase/functions/send-push) --------------------

self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.title || 'Hablemos', {
    body: d.body || '',
    icon: 'images/icons/icon-192.png',
    badge: 'images/icons/icon-192.png',
    tag: d.tag || undefined,
    data: { url: typeof d.url === 'string' && d.url.startsWith('#/') ? d.url : '#/' },
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '#/', self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = windows.find(w => w.url.startsWith(self.registration.scope));
    if (open) {
      await open.focus();
      if ('navigate' in open) return open.navigate(url).catch(() => open.postMessage({ type: 'open', url }));
      return open.postMessage({ type: 'open', url });
    }
    return self.clients.openWindow(url);
  })());
});
