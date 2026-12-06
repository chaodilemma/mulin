/* 沐林 分享鈕（2026/12/6）：頁面上放 <div class="shr" data-url="絕對網址" data-text="帶出去的文字"></div>
   完整版：傳 LINE、複製連結、更多（手機內建分享，支援才出現）。加 data-mini 是小顆的「分享」。 */
(() => {
  if (window.__shr) return; window.__shr = 1;
  const st = document.createElement("style");
  st.textContent = `.shr{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:26px 0 8px;font-family:inherit}
.shr>em{font-style:normal;font-weight:700;font-size:15px;color:var(--g,#2f5233);margin-right:4px}
.shr a,.shr button{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 16px;border-radius:99px;border:1.5px solid var(--g,#2f5233);background:#fff;color:var(--g,#2f5233);font:700 14.5px/1 inherit;font-family:inherit;text-decoration:none;cursor:pointer;white-space:nowrap}
.shr a.ln{background:#06c755;border-color:#06c755;color:#fff}
.shr a:focus-visible,.shr button:focus-visible{outline:3px solid var(--o,#d9822b);outline-offset:2px}
.shr[data-mini]{display:inline-flex;margin:0;gap:6px}.shr[data-mini] a,.shr[data-mini] button{min-height:34px;padding:0 12px;font-size:13px}
.sitem>.shr[data-mini]{float:right;margin:2px 0 0 10px}.sitem::after{content:"";display:block;clear:both}
.shr[data-mini]>button.sm{border-color:#0000;background:none;text-decoration:underline;text-underline-offset:3px;font-weight:500}`;
  document.head.appendChild(st);
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; if (tag === "button") e.type = "button"; return e; };
  const copy = async (u, b) => {
    let ok = false;
    try { await navigator.clipboard.writeText(u); ok = true; } catch (e) {
      try { const t = document.createElement("textarea"); t.value = u; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); ok = document.execCommand("copy"); t.remove(); } catch (e2) {}
    }
    const o = b.textContent; b.textContent = ok ? "已複製" : "複製失敗"; setTimeout(() => b.textContent = o, 1600);
  };
  function build(el) {
    if (el.dataset.on) return; el.dataset.on = 1;
    const u = new URL(el.dataset.url || location.href, location.href).href, t = el.dataset.text || document.title, can = !!navigator.share;
    const line = mk("a", "ln", "傳 LINE"); line.href = "https://social-plugins.line.me/lineit/share?url=" + encodeURIComponent(u) + "&text=" + encodeURIComponent(t); line.target = "_blank"; line.rel = "noopener";
    const cp = mk("button", "", "複製連結"); cp.onclick = () => copy(u, cp);
    const native = () => navigator.share({ title: t, text: t, url: u }).catch(() => {});
    if (el.dataset.mini != null) {
      const b = mk("button", "sm", "分享"); b.setAttribute("aria-label", "分享：" + t); el.appendChild(b);
      b.onclick = () => { if (can) return native(); if (!el.dataset.open) { el.dataset.open = 1; el.append(line, cp); } };
      return;
    }
    el.append(mk("em", "", el.dataset.label || "分享"), line, cp);
    if (can) { const m = mk("button", "", "更多"); m.onclick = native; el.appendChild(m); }
  }
  const run = () => document.querySelectorAll(".shr").forEach(build);
  window.shrInit = run; run();
})();
