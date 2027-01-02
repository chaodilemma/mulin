/* 沐林高中國文題庫・網站版：把加密的題庫檔解開給頁面用（2026/12/14）
   data.json 與 img/ 底下的檔案，實際放在 DATA（加密，.x），鑰匙由入口頁登入後存進 IndexedDB。 */
const Q = new URL(self.location).searchParams, V = Q.get("v") || "0", DATA = Q.get("d") || "/tiku-data/g/";
let KP = null;
function getKey() {
  return KP ??= new Promise(res => {
    const r = indexedDB.open("gk", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("k");
    r.onsuccess = () => { const g = r.result.transaction("k").objectStore("k").get("key"); g.onsuccess = () => { res(g.result || null); r.result.close(); }; g.onerror = () => res(null); };
    r.onerror = () => res(null);
  }).then(async k => {
    if (!k) { KP = null; return null; }
    if (k instanceof CryptoKey) return k;
    try { return await crypto.subtle.importKey("raw", k, "AES-GCM", false, ["decrypt"]); } catch (e) { KP = null; return null; }
  });
}
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("message", e => { if (e.data === "key") KP = null; });
/* 手機通知（2026/12/27）：學生來訊、老師回覆 */
self.addEventListener("push", e => {
  let o = {}; try { o = e.data.json(); } catch (x) { }
  e.waitUntil((async () => {
    await self.registration.showNotification(o.title || "高中國文題庫", { body: o.body || "", tag: o.tag || "gk", renotify: true, icon: "icon-192.png", data: { url: o.url || "#msgs" } }).catch(() => { });
    if (o.n) await self.navigator.setAppBadge?.(o.n).catch(() => { });
    for (const c of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) c.postMessage("msg");
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close(); const url = String(e.notification.data?.url || "#msgs");
  e.waitUntil((async () => {
    const c = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).find(c => c.url.startsWith(self.registration.scope));
    if (c) { c.postMessage({ go: url }); return c.focus(); }
    return self.clients.openWindow("./" + url);
  })());
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  const base = new URL(self.registration.scope).pathname;
  if (!u.pathname.startsWith(base)) return;
  const rel = decodeURIComponent(u.pathname.slice(base.length));
  if (rel !== "data.json" && rel !== "ping.json" && !/^img\/[\w.\-\/]+$/.test(rel)) return;
  e.respondWith(open(rel));
});
async function open(rel) {
  const key = await getKey();
  if (!key) return new Response("請先登入", { status: 403 });
  const r = await fetch(DATA + rel + ".x?v=" + V);
  if (!r.ok) return new Response("", { status: r.status });
  const buf = await r.arrayBuffer();
  let pt;
  try { pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(buf, 0, 12) }, key, new Uint8Array(buf, 12)); }
  catch (e) { return new Response("解不開，請重新登入", { status: 403 }); }
  const json = rel.endsWith(".json");
  if (json) pt = await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const type = json ? "application/json; charset=utf-8" : rel.endsWith(".png") ? "image/png" : /\.jpe?g$/.test(rel) ? "image/jpeg" : rel.endsWith(".gif") ? "image/gif" : "application/octet-stream";
  return new Response(pt, { headers: { "Content-Type": type, "Cache-Control": "no-store" } });
}
