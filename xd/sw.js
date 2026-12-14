/* 文言小寶盒：把上鎖的檔案在瀏覽器裡解開。沒有鑰匙就打不開。 */
const V = 'xd-sw-1';
const ENC = /^(img|a|m|v|sfx)\/|^data\.js$/;
const MIME = {webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', mp4: 'video/mp4', js: 'application/javascript; charset=utf-8', json: 'application/json'};
let KEY = null;
const MEM = new Map(); let MEMSIZE = 0;

const idb = () => new Promise((res, rej) => { const r = indexedDB.open('xd-key', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idbGet = async k => { const db = await idb(); return new Promise(res => { const t = db.transaction('k').objectStore('k').get(k); t.onsuccess = () => res(t.result); t.onerror = () => res(null); }); };
const idbSet = async (k, v) => { const db = await idb(); return new Promise(res => { const t = db.transaction('k', 'readwrite'); t.objectStore('k').put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); }); };

async function getKey() {
  if (KEY) return KEY;
  const raw = await idbGet('k').catch(() => null);
  if (!raw) return null;
  KEY = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return KEY;
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  const d = e.data || {}, port = e.ports && e.ports[0];
  if (d.k) e.waitUntil((async () => { await idbSet('k', new Uint8Array(d.k)); KEY = null; MEM.clear(); MEMSIZE = 0; port && port.postMessage({ok: true}); })());
  else if (d.q === 'has') e.waitUntil((async () => { port && port.postMessage({has: !!(await getKey())}); })());
});

self.addEventListener('fetch', e => {
  const base = new URL(self.registration.scope), u = new URL(e.request.url);
  if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const rel = decodeURIComponent(u.pathname.slice(base.pathname.length));
  if (!ENC.test(rel)) return;
  if (e.request.mode === 'navigate') return; // 直接打網址開檔案，不解鎖
  e.respondWith(serve(rel, e.request, base));
});

async function plain(rel, base) {
  if (MEM.has(rel)) { const v = MEM.get(rel); MEM.delete(rel); MEM.set(rel, v); return v; }
  const k = await getKey();
  if (!k) return null;
  const r = await fetch(new URL(rel + '.x', base).href);
  if (!r.ok) return null;
  const b = new Uint8Array(await r.arrayBuffer());
  const p = new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(0, 12)}, k, b.slice(12)));
  MEM.set(rel, p); MEMSIZE += p.length;
  while (MEMSIZE > 40e6 && MEM.size > 1) { const [k0, v0] = MEM.entries().next().value; MEM.delete(k0); MEMSIZE -= v0.length; }
  return p;
}

async function serve(rel, req, base) {
  let p;
  try { p = await plain(rel, base); } catch (e) { p = null; }
  if (!p) return new Response('', {status: 403});
  const type = MIME[rel.split('.').pop().toLowerCase()] || 'application/octet-stream';
  const range = req.headers.get('range');
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
    let s = m[1] ? +m[1] : 0, en = m[2] ? +m[2] : p.length - 1;
    if (!m[1] && m[2]) { s = Math.max(0, p.length - +m[2]); en = p.length - 1; }
    en = Math.min(en, p.length - 1);
    if (s > en) return new Response('', {status: 416, headers: {'Content-Range': 'bytes */' + p.length}});
    return new Response(p.slice(s, en + 1), {status: 206, headers: {'Content-Type': type, 'Content-Range': 'bytes ' + s + '-' + en + '/' + p.length, 'Content-Length': String(en - s + 1), 'Accept-Ranges': 'bytes'}});
  }
  return new Response(p, {headers: {'Content-Type': type, 'Content-Length': String(p.length), 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store'}});
}
