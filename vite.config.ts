import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import pkg from './package.json' with { type: 'json' };

/**
 * 產生離線用的 Service Worker：
 * 打包完成後，把所有輸出檔名寫進 sw.js 的預先快取清單，
 * 第一次開啟網站就能把整個網站存起來，之後沒網路也能用。
 */
function offlineServiceWorker(): Plugin {
  return {
    name: 'edumath-offline-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = ['./', ...Object.keys(bundle).map((f) => `./${f}`), './manifest.webmanifest', './icon.svg'];
      const version = Date.now().toString(36);
      const source = `// 由 vite.config.ts 自動產生，請勿手動修改
const CACHE_PREFIX = 'edumath-';
const CACHE = CACHE_PREFIX + '${version}';
const PRECACHE = ${JSON.stringify(files)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // 網頁本身：有網路就拿最新的，沒網路用快取
    e.respondWith(fetch(req).catch(() => caches.match('./')));
    return;
  }
  // 其他檔案（檔名含版本雜湊）：快取優先
  e.respondWith(
    caches.match(req).then((hit) =>
      hit ||
      fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }),
    ),
  );
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  // 版本號與打包日期，顯示在網站左上角
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' })),
  },
  plugins: [react(), tailwindcss(), offlineServiceWorker()],
  test: { environment: 'node' },
});
