/* 文言小寶盒：把上鎖的檔案在瀏覽器裡解開。沒有鑰匙就打不開。
   v2：同一個檔案同時只下載一份；下載失敗自動再試；大檔回報下載進度；
       上鎖的檔案存一份在手機裡（仍然上鎖），下次不必再下載。 */
const V = 'xd-sw-2';
const ENC = /^(img|a|m|v|sfx)\/|^data\.js$/;
const MIME = {webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', mp4: 'video/mp4', js: 'application/javascript; charset=utf-8', json: 'application/json'};
const CN = 'xd-lock-1';            // 存上鎖檔案的地方
const CAP = 160e6;                 // 最多存這麼多，超過就刪最久沒更新的
const RECHECK = 3600e3;            // 存過的檔案，一小時後背景確認有沒有換新
const BIG = 1e6;                   // 超過這個大小才回報下載進度
let KEY = null;
const MEM = new Map(); let MEMSIZE = 0;
const PEND = new Map();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const later = (ev, p) => { try { ev.waitUntil(p); } catch (e) {} };

const idb = () => new Promise((res, rej) => { const r = indexedDB.open('xd-key', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idbGet = async k => { const db = await idb(); return new Promise(res => { const t = db.transaction('k').objectStore('k').get(k); t.onsuccess = () => res(t.result); t.onerror = () => res(null); }); };
const idbSet = async (k, v) => { const db = await idb(); return new Promise(res => { const t = db.transaction('k', 'readwrite'); t.objectStore('k').put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); }); };
const useKey = async raw => { KEY = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); return KEY; };

/* 向開著的遊戲頁要鑰匙（手機切回來時，資料庫偶爾會暫時讀不到） */
async function askPages() {
  const cs = await self.clients.matchAll({type: 'window'}).catch(() => []);
  for (const c of cs) {
    const got = await new Promise(res => {
      const ch = new MessageChannel(); ch.port1.onmessage = e => res(e.data && e.data.k);
      try { c.postMessage({need: 'key'}, [ch.port2]); } catch (e) { res(null); }
      setTimeout(() => res(null), 1500);
    });
    if (got) return new Uint8Array(got);
  }
  return null;
}
async function getKey() {
  if (KEY) return KEY;
  for (let i = 0; i < 3; i++) {
    const raw = await idbGet('k').catch(() => null);
    if (raw) return useKey(raw);
    const got = await askPages();
    if (got) { idbSet('k', got).catch(() => {}); return useKey(got); }
    await sleep(500 * (i + 1));
  }
  return null;
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  const d = e.data || {}, port = e.ports && e.ports[0];
  if (d.k) e.waitUntil((async () => {
    const raw = new Uint8Array(d.k);
    MEM.clear(); MEMSIZE = 0;
    await useKey(raw).catch(() => { KEY = null; });
    await idbSet('k', raw).catch(() => false);
    port && port.postMessage({ok: !!KEY});
  })());
  else if (d.q === 'has') e.waitUntil((async () => { port && port.postMessage({has: !!(await getKey())}); })());
});

self.addEventListener('fetch', e => {
  const base = new URL(self.registration.scope), u = new URL(e.request.url);
  if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const rel = decodeURIComponent(u.pathname.slice(base.pathname.length));
  if (!ENC.test(rel)) return;
  if (e.request.mode === 'navigate') return; // 直接打網址開檔案，不解鎖
  e.respondWith(serve(rel, e.request, base, e));
});

/* 告訴開著的頁面下載到哪裡了 */
async function tell(msg) {
  const cs = await self.clients.matchAll({type: 'window'}).catch(() => []);
  cs.forEach(c => { try { c.postMessage(msg); } catch (e) {} });
}

/* 從網路下載上鎖檔：失敗會再試兩次，大檔回報進度 */
async function download(rel, url) {
  let last = null;
  for (let t = 0; t < 3; t++) {
    if (t) await sleep(t * 1500);
    try {
      const r = await fetch(url);
      if (!r.ok) { last = new Error('http' + r.status); if (r.status === 404) break; continue; }
      const et = r.headers.get('ETag') || '', lm = r.headers.get('Last-Modified') || '';
      // 網站會把檔案壓縮再送，Content-Length 是壓縮後的大小；ETag 後半是原檔大小（十六進位）
      const cl = +r.headers.get('Content-Length') || 0, em = /-([0-9a-f]+)"?$/i.exec(et), es = em ? parseInt(em[1], 16) : 0;
      const total = es && (!cl || Math.abs(es - cl) < cl * .1) ? es : cl;
      const big = total > BIG || /\.mp4$/.test(rel);
      if (!r.body || !r.body.getReader) return {b: new Uint8Array(await r.arrayBuffer()), et, lm};
      const rd = r.body.getReader(), parts = []; let got = 0, at = 0;
      if (big) tell({dl: rel, got: 0, total});
      for (;;) {
        const {done, value} = await rd.read();
        if (done) break;
        parts.push(value); got += value.length;
        if (big && Date.now() - at > 250) { at = Date.now(); tell({dl: rel, got, total}); }
      }
      const b = new Uint8Array(got); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; }
      if (big) tell({dl: rel, got, total, done: 1});
      return {b, et, lm};
    } catch (e) { last = e; }
  }
  if (/\.mp4$/.test(rel)) tell({dl: rel, err: 1});
  throw last || new Error('dl');
}

/* 存一份上鎖檔在手機裡；太多就刪最久沒更新的 */
let trimming = null;
async function keep(c, url, b, et, lm) {
  try {
    await c.put(url, new Response(b, {headers: {'x-ts': String(Date.now()), 'x-len': String(b.length), 'x-et': et, 'x-lm': lm}}));
  } catch (e) { return; }
  if (!trimming) trimming = trim(c).finally(() => { trimming = null; });
  return trimming;
}
async function trim(c) {
  const ks = await c.keys(), all = [];
  let sum = 0;
  for (const k of ks) { const r = await c.match(k); if (!r) continue; const n = +r.headers.get('x-len') || 0; sum += n; all.push({k, n, ts: +r.headers.get('x-ts') || 0}); }
  all.sort((a, b) => a.ts - b.ts);
  while (sum > CAP && all.length > 1) { const x = all.shift(); await c.delete(x.k); sum -= x.n; }
}
/* 存過的檔案，背景問一下網站有沒有換新 */
async function recheck(c, url, hit, b) {
  try {
    const h = {}, et = hit.headers.get('x-et'), lm = hit.headers.get('x-lm');
    if (et) h['If-None-Match'] = et; else if (lm) h['If-Modified-Since'] = lm; else return;
    const r = await fetch(url, {headers: h, cache: 'no-store'});
    if (r.status === 304) return keep(c, url, b, et || '', lm || '');
    if (r.ok) { const nb = new Uint8Array(await r.arrayBuffer()); return keep(c, url, nb, r.headers.get('ETag') || '', r.headers.get('Last-Modified') || ''); }
  } catch (e) {}
}

async function locked(rel, base, ev) {
  const url = new URL(rel + '.x', base).href;
  const store = rel !== 'data.js'; // 遊戲資料每次都拿最新的
  let c = null;
  if (store) { try { c = await caches.open(CN); } catch (e) {} }
  if (c) {
    const hit = await c.match(url).catch(() => null);
    if (hit) {
      try {
        const b = new Uint8Array(await hit.arrayBuffer());
        if (Date.now() - (+hit.headers.get('x-ts') || 0) > RECHECK) later(ev, recheck(c, url, hit, b));
        return {b, c, url, hit: true};
      } catch (e) { c.delete(url).catch(() => {}); }
    }
  }
  const d = await download(rel, url);
  return {b: d.b, c, url, et: d.et, lm: d.lm};
}

async function plain(rel, base, ev) {
  if (MEM.has(rel)) { const v = MEM.get(rel); MEM.delete(rel); MEM.set(rel, v); return v; }
  if (PEND.has(rel)) return PEND.get(rel);
  const job = (async () => {
    const k = await getKey();
    if (!k) return null;
    let L = await locked(rel, base, ev), p;
    try { p = new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv: L.b.slice(0, 12)}, k, L.b.slice(12))); }
    catch (e) {
      // 手機裡那份壞了，或剛才沒下載完整：丟掉，重新下載一次
      if (L.hit) L.c.delete(L.url).catch(() => {});
      const d = await download(rel, L.url);
      L = {b: d.b, c: L.c, url: L.url, et: d.et, lm: d.lm};
      p = new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv: L.b.slice(0, 12)}, k, L.b.slice(12)));
    }
    if (!L.hit && L.c) later(ev, keep(L.c, L.url, L.b, L.et || '', L.lm || ''));
    MEM.set(rel, p); MEMSIZE += p.length;
    while (MEMSIZE > 40e6 && MEM.size > 1) { const [k0, v0] = MEM.entries().next().value; MEM.delete(k0); MEMSIZE -= v0.length; }
    return p;
  })();
  PEND.set(rel, job);
  try { return await job; } finally { PEND.delete(rel); }
}

async function serve(rel, req, base, ev) {
  let p;
  try { p = await plain(rel, base, ev); } catch (e) { p = null; }
  if (!p) return new Response('', {status: 503});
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
