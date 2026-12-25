// sw.js 由 build.mjs 从 sw.template.js 生成，不要直接改 sw.js。
// 整站按一个版本号整批缓存：页面和各节数据总是同一版，不会新旧混着用。
const VERSION = '71625e603e85';
const FILES = ["./","index.html","manifest.webmanifest","icons/icon.svg","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","data/index.json","data/1.json","data/2.json","data/3.json","data/4.json","data/5.json","data/6.json","data/7.json","data/8.json","data/9.json","data/10.json","data/11.json","data/12.json","data/13.json","data/14.json","data/15.json","data/16.json","data/17.json","data/18.json","data/19.json","data/20.json","data/21.json","data/22.json","data/23.json","data/24.json","data/25.json","data/26.json","data/27.json","data/28.json","data/29.json","data/30.json","data/31.json","data/32.json","data/33.json","data/34.json","data/35.json"];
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
