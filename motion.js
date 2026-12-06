/* 沐林 品牌動態（2026/12/7）。畫面都是時間 t（秒）的函式，網頁用 requestAnimationFrame 播，片頭用同一套逐格輸出。
   MulinMotion.logo(el, base)：√ 一筆畫出，字跟著浮現（約 2.4 秒）。
   MulinMotion.mark(el, base)：書（沐於言）→ 根（活於心）→ 果（結為果）（約 8.5 秒）。 */
(() => {
  const cl = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))), ez = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, out = p => 1 - Math.pow(1 - p, 3), back = p => { const c = 2.2; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const NS = "http://www.w3.org/2000/svg", uid = () => "m" + Math.random().toString(36).slice(2, 8);
  function logo(el, base) {
    const id = uid();
    el.innerHTML = `<svg viewBox="0 0 987 429" xmlns="${NS}" role="img" aria-label="沐林√國語文　沐於言・活於心・結為果" style="display:block;width:100%;height:auto;overflow:visible">
<defs><mask id="${id}k" maskUnits="userSpaceOnUse" x="0" y="-40" width="987" height="320"><path d="M312,160 Q338,112 358,134 Q372,162 387,228 Q412,150 448,48 Q462,14 492,22 Q545,54 625,52 Q770,46 990,2" fill="none" stroke="#fff" stroke-width="96" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1"/></mask>
<clipPath id="${id}a"><rect x="0" y="60" width="318" height="182"/></clipPath><clipPath id="${id}b"><rect x="455" y="60" width="532" height="182"/></clipPath><clipPath id="${id}c"><rect x="0" y="242" width="987" height="84"/></clipPath><clipPath id="${id}d"><rect x="0" y="326" width="987" height="103"/></clipPath></defs>
<g clip-path="url(#${id}a)"><image class="a" href="${base}logo_t.png" width="987" height="429"/></g><g clip-path="url(#${id}b)"><image class="b" href="${base}logo_t.png" width="987" height="429"/></g>
<g clip-path="url(#${id}c)"><image class="c" href="${base}logo_t.png" width="987" height="429"/></g><g clip-path="url(#${id}d)"><image class="d" href="${base}logo_t.png" width="987" height="429"/></g>
<image href="${base}logo_o.png" width="987" height="429" mask="url(#${id}k)"/></svg>`;
    const p = el.querySelector("mask path"), q = s => el.querySelector("image." + s);
    const set = (n, o, dx, dy) => { n.style.opacity = o; n.setAttribute("transform", `translate(${dx} ${dy})`); };
    return { dur: 2.4, at(t) {
      p.setAttribute("stroke-dashoffset", 1 - ez(cl(t, .15, 1.25)));
      let k = out(cl(t, .9, 1.45)); set(q("a"), k, -16 * (1 - k), 0);
      k = out(cl(t, 1.05, 1.6)); set(q("b"), k, 16 * (1 - k), 0);
      k = out(cl(t, 1.5, 2.0)); set(q("c"), k, 0, 8 * (1 - k));
      k = out(cl(t, 1.8, 2.4)); set(q("d"), k, 0, 8 * (1 - k)); } };
  }
  const GR = [[315, 384], [286, 322], [358, 330], [240, 268], [339, 271], [408, 268], [304, 215], [379, 201], [253, 195]];   // 由下往上一顆顆結果
  function mark(el, base) {
    const id = uid();
    el.innerHTML = `<svg viewBox="105 85 430 475" xmlns="${NS}" role="img" aria-label="書頁、根、九顆果實" style="display:block;width:100%;height:auto">
<defs><clipPath id="${id}bk"><rect class="bk" x="318" y="372" width="0" height="92"/></clipPath><clipPath id="${id}rt"><rect class="rt" x="200" y="452" width="240" height="0"/></clipPath><clipPath id="${id}lf"><rect x="260" y="90" width="150" height="85"/></clipPath>
<mask id="${id}g" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="640">${GR.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="0" fill="#fff"/>`).join("")}</mask></defs>
<g clip-path="url(#${id}bk)"><image href="${base}mark_g.png" width="640" height="640"/></g><g clip-path="url(#${id}rt)"><image href="${base}mark_g.png" width="640" height="640"/></g>
<image href="${base}mark_p.png" width="640" height="640" mask="url(#${id}g)"/><g clip-path="url(#${id}lf)"><image class="lf" href="${base}mark_g.png" width="640" height="640"/></g></svg>`;
    const bk = el.querySelector(".bk"), rt = el.querySelector(".rt"), lf = el.querySelector(".lf"), cs = [...el.querySelectorAll("mask circle")];
    return { dur: 8.5, acts: [.3, 2.5, 4.4], at(t) {
      let k = ez(cl(t, .3, 2.0)); bk.setAttribute("x", 318 - 200 * k); bk.setAttribute("width", 400 * k);
      k = ez(cl(t, 2.5, 4.0)); rt.setAttribute("height", 100 * k);
      cs.forEach((c, i) => { const s = back(cl(t, 4.4 + i * .3, 5.0 + i * .3)); c.setAttribute("r", Math.max(0, 37 * s)); });
      k = out(cl(t, 7.3, 7.9)); lf.style.opacity = k; lf.setAttribute("transform", `translate(0 ${10 * (1 - k)})`); } };
  }
  /* 播放：reduce-motion 直接跳到最後一格 */
  function play(m, opt) {
    opt = opt || {};
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { m.at(opt.end || m.dur); return; }
    let t0 = null; const total = opt.total || m.dur;
    const step = ts => { if (t0 === null) t0 = ts; let t = (ts - t0) / 1000; if (opt.loop) t %= total; if (opt.frame) opt.frame(t); else m.at(Math.min(t, m.dur)); if (opt.loop || t < m.dur) requestAnimationFrame(step); };
    m.at(0); requestAnimationFrame(step);
  }
  window.MulinMotion = { logo, mark, play, cl, ez, out };
})();
