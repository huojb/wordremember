// ============================================================
// Service Worker — 离线优先策略
// 3 层缓存:
//   1) App Shell (HTML/JS/CSS) — StaleWhileRevalidate, 秒开
//   2) 单词/进度 API (同源 /api 或 Supabase) — NetworkFirst, 超时回退缓存
//   3) 静态资源 (图标/字体/图片) — CacheFirst
// 进度数据其实主要落在 IndexedDB, 这里只兜底网络断开场景
// ============================================================

const VERSION = 'lexi-v1';
const SHELL = `${VERSION}-shell`;
const RUNTIME = `${VERSION}-runtime`;
const ASSETS = `${VERSION}-assets`;

const SHELL_ASSETS = [
  '/',
  '/learn',
  '/review',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL).then((c) => c.addAll(SHELL_ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)),
      ),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // 同源导航 -> App Shell 优先
  if (url.origin === self.location.origin && request.mode === 'navigate') {
    event.respondWith(
      caches.match(request).then((cached) =>
        cached || fetch(request).catch(() => caches.match('/')),
      ),
    );
    return;
  }

  // 静态资源 -> CacheFirst
  if (/\.(?:png|jpg|jpeg|svg|webp|woff2?|css|js)$/.test(url.pathname)) {
    event.respondWith(
      caches.open(ASSETS).then(async (c) => {
        const hit = await c.match(request);
        if (hit) return hit;
        const res = await fetch(request);
        if (res.ok) c.put(request, res.clone());
        return res;
      }),
    );
    return;
  }

  // 其他 GET (含跨域 API) -> NetworkFirst, 离线回退
  event.respondWith(
    caches.open(RUNTIME).then(async (c) => {
      try {
        const res = await fetch(request);
        if (res.ok && url.origin === self.location.origin) c.put(request, res.clone());
        return res;
      } catch {
        const cached = await c.match(request);
        return cached || Response.error();
      }
    }),
  );
});
