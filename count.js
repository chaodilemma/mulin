/* 沐林瀏覽計數（2026/12/8）：每個頁面開啟時回報一次「路徑＋標題」，不記 IP、不用 cookie。
   同一個分頁裡同一頁只算一次；只在正式網站（chaodilemma.github.io）送出。
   這台裝置不想計入：localStorage 設 mulin-nocount=1（統計頁有按鈕）。
   播放也算：MulinCount.ev("play=影片代號", "歌名") 會記成「目前路徑#play=影片代號」。 */
(() => {
  if (window.MulinCount) return;
  const EP = "https://mulin-stats.chaodilemma.workers.dev/hit";
  const live = location.hostname === "chaodilemma.github.io" && location.pathname.startsWith("/mulin/");
  /* 404 頁（網址不存在）另外記成「網址#404」，不要把「找不到這一頁」當成那一頁的標題 */
  const nf = /^找不到這一頁/.test(document.title || "");
  const path = location.pathname.replace(/index\.html$/, "") + (nf ? "#404" : "");
  const title = nf ? "找不到的網址" : (document.title || "").replace(/｜沐林√?國語文(・子蘇老師)?$/, "").slice(0, 120);
  const off = () => { try { return localStorage.getItem("mulin-nocount") === "1"; } catch (e) { return false; } };
  const first = k => { try { const s = JSON.parse(sessionStorage.getItem("mulin-seen") || "[]"); if (s.includes(k)) return false; s.push(k); sessionStorage.setItem("mulin-seen", JSON.stringify(s.slice(-300))); } catch (e) {} return true; };
  const send = (p, t, k) => {
    if (!live || off() || !first(p)) return;
    const d = JSON.stringify({ p, t, k });
    try { if (navigator.sendBeacon && navigator.sendBeacon(EP, d)) return; } catch (e) {}
    try { fetch(EP, { method: "POST", body: d, keepalive: true }).catch(() => {}); } catch (e) {}
  };
  window.MulinCount = { ev: (what, t) => send(path.split("#")[0] + "#" + String(what).replace(/[^A-Za-z0-9_=\-]/g, "").slice(0, 40), String(t || title).slice(0, 120), "play") };
  const go = () => send(path, title, "page");
  if (document.prerendering) document.addEventListener("prerenderingchange", go, { once: true }); else go();
})();
