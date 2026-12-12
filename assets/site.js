/* 斷行不切詞（子蘇 2026/12/4 要求）：標題、副標、提問、三格、這篇在說、今日一句，先在標點處分段，段內以詞為單位換行 */
var nobr = (function () {
  var SEL = '.hook,.head h2,.head h3,.head .sub,.tile b,.tile>span,.core,.quote p,.ic-quote,p.pq';
  var CLOSE = /^[，。、；：？！…」』）》,.;:?!]+$/, OPEN = /^[「『（《]+$/, END = /[，。、；：？！…」』）》]$/;
  var seg = null;
  try { seg = new Intl.Segmenter('zh-Hant', { granularity: 'word' }); } catch (e) {}
  function words(t) {
    var raw = [], out = [];
    for (var s of seg.segment(t)) raw.push(s.segment);
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i];
      if (CLOSE.test(w) && out.length && !/^\s+$/.test(out[out.length - 1])) { out[out.length - 1] += w; continue; }
      if (OPEN.test(w) && i + 1 < raw.length) { raw[i + 1] = w + raw[i + 1]; continue; }
      out.push(w);
    }
    return out;
  }
  function mk(tag, t) { var e = document.createElement(tag); if (t) e.textContent = t; return e; }
  function inner(n) {
    [].slice.call(n.childNodes).forEach(function (c) {
      if (c.nodeType === 3) {
        var f = document.createDocumentFragment();
        words(c.data).forEach(function (w) { f.appendChild(/^\s+$/.test(w) || w.length > 4 ? document.createTextNode(w) : mk('n-w', w)); });
        n.replaceChild(f, c);
      } else if (c.nodeType === 1) inner(c);
    });
  }
  function group(el) {
    var kids = [].slice.call(el.childNodes), frag = document.createDocumentFragment(), cl = null, last = null;
    function open() { if (!cl) { cl = mk('n-c'); frag.appendChild(cl); } }
    function flush() { cl = null; last = null; }
    kids.forEach(function (n) {
      if (n.nodeType === 3) {
        words(n.data).forEach(function (w) {
          open();
          if (/^\s+$/.test(w)) { cl.appendChild(document.createTextNode(w)); return; }
          if (CLOSE.test(w) && last && last.nodeType === 1 && last.tagName !== 'N-W' && last.textContent.length <= 8) {
            var g = mk('n-w'); cl.replaceChild(g, last); g.appendChild(last); g.appendChild(document.createTextNode(w)); last = g;
          } else { last = w.length > 4 ? document.createTextNode(w) : mk('n-w', w); cl.appendChild(last); }
          if (END.test(w)) flush();
        });
      } else if (n.nodeType === 1 && (n.classList.contains('sub') || n.tagName === 'SMALL' || n.tagName === 'BR')) {
        flush(); frag.appendChild(n);
      } else if (n.nodeType === 1) {
        inner(n); open(); cl.appendChild(n); last = n;
        if (END.test(n.textContent)) flush();
      } else frag.appendChild(n);
    });
    el.textContent = ''; el.appendChild(frag);
  }
  return function (root) {
    if (!seg) return;
    (root || document).querySelectorAll(SEL).forEach(function (el) {
      if (el.hasAttribute('data-nb')) return;
      el.setAttribute('data-nb', '');
      try { group(el); } catch (e) {}
    });
  };
})();
nobr(document);
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .8 }) : null;
  const watch = r => (r || document).querySelectorAll('.ln:not(.on)').forEach(m => io ? io.observe(m) : m.classList.add('on'));
  watch();
  const back = $('#back'), totop = $('#totop'); let lastY = null;
  const mark = () => { lastY = window.scrollY; if (back) back.hidden = false; };
  if (back) back.onclick = () => { if (lastY !== null) window.scrollTo({ top: lastY, behavior: 'smooth' }); back.hidden = true; lastY = null; };
  if (totop) totop.onclick = () => { mark(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  addEventListener('scroll', () => { if (totop) totop.hidden = window.scrollY < 600; }, { passive: true });

  function openCard(i) {
    const f = $('#f' + i); if (!f || !f.hidden) return;
    if (f.classList.contains('locked')) return;
    f.hidden = false; const m = document.querySelector('.more[data-i="' + i + '"]'); if (m) m.hidden = true; watch(f);
  }
  function unlock(i) { const f = $('#f' + i); if (f) { f.classList.remove('locked'); f.hidden = false; watch(f); } const q = $('#q' + i); if (q) q.hidden = false; }
  $$('.more').forEach(b => b.onclick = () => openCard(b.dataset.i));
  function jump(i, to) {
    mark(); openCard(i); const p = $('#c' + i + 'p' + to); if (!p || p.offsetParent === null) return;
    setTimeout(() => { p.scrollIntoView({ behavior: 'smooth', block: 'center' }); $$('.hit').forEach(x => x.classList.remove('hit')); p.classList.add('hit');
      p.querySelectorAll('.ln').forEach(m => { m.classList.remove('on'); setTimeout(() => m.classList.add('on'), 400); }); }, 60);
  }
  $$('.tile, .xm a').forEach(t => t.addEventListener('click', e => { e.preventDefault(); jump(t.dataset.i, t.dataset.to); }));
  $$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); mark(); $('#c' + a.dataset.go).scrollIntoView({ behavior: 'smooth' }); }));

  // 學生：年段切換
  $$('.kb.tabs button').forEach(b => b.onclick = () => {
    $$('.kb.tabs button').forEach(x => x.classList.toggle('on', x === b));
    $$('.lvl').forEach(x => x.hidden = x.dataset.lv !== b.dataset.t);
  });
  // 從每週選題首頁點「國小／國中／高中」進來（網址帶 #lv-e、#lv-j、#lv-s）時，直接打開那一個年段
  /* #lv-e：切到該級；#lv-e-go：從文章館看完影片回來，直接打開文章與後面的題目（子蘇 2026/12/6） */
  const lvh = () => { const m = /^#lv-([ejs])(-go)?$/.exec(location.hash); if (!m) return; const b = document.querySelector('.kb.tabs button[data-t="' + m[1] + '"]'); if (!b) return; b.click(); scrollTo(0, 0);
    if (m[2]) { const c = document.querySelector('#lv-' + m[1] + ' .card'); if (c) { const i = c.id.slice(1); unlock(i); const q = $('#q' + i); if (q) setTimeout(() => q.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120); } } };
  lvh(); addEventListener('hashchange', lvh);
  // 題目
  const IMG = (document.querySelector('.xm img') || {}).src || '';
  // 答案與解析是加密的（見 site.py enc），點選後才解開
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function dec(s) {
    const b = b64(s), k = await crypto.subtle.importKey('raw', b64(window.MK), 'AES-GCM', false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12))));
  }
  async function judge(q) {
    const d = q.dataset.enc ? await dec(q.dataset.enc) : JSON.parse(q.dataset.ans), fb = q.querySelector('.fb'); fb.hidden = false;
    if (!d.a) { fb.innerHTML = d.w.map(x => '<p>・' + x.replace(/</g, '&lt;') + '</p>').join(''); return; }
    const sel = [...q.querySelectorAll('.op.sel')].map(b => b.dataset.k).sort().join(''); const ok = sel === d.a;
    q.querySelectorAll('.op').forEach(b => { b.classList.remove('ok', 'no'); if (d.a.includes(b.dataset.k)) b.classList.add('ok'); else if (b.classList.contains('sel')) b.classList.add('no'); });
    const img = q.querySelector('.xm img'); if (img && IMG) img.src = IMG.replace('xm_whisper', ok ? 'xm_cheer' : 'xm_shock');
    const L = 'ABCDE';
    fb.innerHTML = '<p><b>' + (ok ? '√ 答對了！' : '再想想：正確答案是（' + d.a.split('').join('）（') + '）') + '</b></p>' + d.w.map((x, j) => '<p>（' + L[j] + '）' + x.replace(/</g, '&lt;') + '</p>').join('');
    if (q.classList.contains('first')) { const card = q.closest('.card'); unlock(card.id.slice(1)); fb.insertAdjacentHTML('beforeend', '<p class="go">↓ 文章打開了，往下讀，答案就在裡面。</p>'); }
  }
  $$('.qc').forEach(q => {
    const multi = q.dataset.multi === '1';
    q.querySelectorAll('.op').forEach(b => b.onclick = () => { if (!multi) q.querySelectorAll('.op').forEach(x => x.classList.remove('sel')); b.classList.toggle('sel'); if (!multi) judge(q); });
    const c = q.querySelector('.chk'); if (c) c.onclick = () => judge(q);
  });
  // 投票（2026/12/12 子蘇要求：投下去就看到目前全站統計）
  // 後端：mulin-stats Worker 的 POST /vote {k:"期號-級別", v:0|1|null}，回傳 {ok:true, c:[第一項票數, 第二項票數]}；v 為 null 只讀不投。
  // 連不上時退回本機記錄，選擇不會遺失，下次開頁會補送。
  const VEP = 'https://mulin-stats.chaodilemma.workers.dev/vote';
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  $$('.vote').forEach(v => {
    const key = v.dataset.key, k = key.replace(/^vote-/, ''), bs = [...v.querySelectorAll('.vb')], r = v.querySelector('.vr');
    const ask = (val) => fetch(VEP, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k, v: val }) }).then(x => x.ok ? x.json() : Promise.reject()).then(d => { if (!d || !d.ok || !Array.isArray(d.c)) throw 0; return d.c; });
    const bars = (mine, c) => {
      const tot = c.reduce((a, b) => a + (b || 0), 0);
      v.classList.add('done');
      bs.forEach((b, i) => {
        const n = c[i] || 0, pc = tot ? Math.round(n * 100 / tot) : 0;
        b.disabled = true; b.classList.toggle('sel', String(i) === mine);
        if (!b.dataset.t) b.dataset.t = b.textContent;
        b.innerHTML = '<span class="vf" style="width:' + pc + '%"></span><span class="vt">' + b.dataset.t.replace(/</g, '&lt;') + (String(i) === mine ? '<em>你的選擇</em>' : '') + '</span><span class="vp">' + pc + '%<small>' + n + ' 票</small></span>';
      });
      r.textContent = '目前共 ' + tot + ' 人投票。'; r.hidden = false;
    };
    const wait = (mine, msg) => { v.classList.add('done'); bs.forEach(b => { b.disabled = true; b.classList.toggle('sel', b.dataset.v === mine); }); r.textContent = msg; r.hidden = false; };
    const go = (mine, send) => {
      wait(mine, '統計中……');
      ask(send ? Number(mine) : null).then(c => { if (send) ls.set(key + '-sent', '1'); bars(mine, c); })
        .catch(() => wait(mine, '已記下你的選擇。統計暫時連不上，晚一點再打開這頁，就能看到大家怎麼選。'));
    };
    const saved = ls.get(key);
    if (saved !== null) go(saved, ls.get(key + '-sent') !== '1');
    else { r.textContent = '投下去，就能看到大家怎麼選。'; r.hidden = false; }
    bs.forEach(b => b.onclick = () => { if (ls.get(key) !== null) return; ls.set(key, b.dataset.v); go(b.dataset.v, true); });
  });
})();
