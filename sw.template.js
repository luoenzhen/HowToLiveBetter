// sw.js 由 build.mjs 从 sw.template.js 生成，不要直接改 sw.js。
// 整站按一个版本号整批缓存：页面和各节数据总是同一版，不会新旧混着用。
const VERSION = '__VERSION__';
const FILES = __FILES__;
const PREFIX = 'hltb-'; // luoenzhen.github.io 下的别的项目也共用缓存空间，只动自己的
const CACHE = PREFIX + VERSION;

self.addEventListener('install', e => {
  // cache: 'reload' 绕开浏览器缓存，免得把上一版的文件存进新版
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 新版下载好以后先等着，读者点了「更新」才换上
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request, { ignoreSearch: true }))
    .then(hit => hit || fetch(e.request)));
});
