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
  const lvh = () => { const m = /^#lv-([ejs])$/.exec(location.hash); if (!m) return; const b = document.querySelector('.kb.tabs button[data-t="' + m[1] + '"]'); if (b) { b.click(); scrollTo(0, 0); } };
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
  // 投票（目前存在本機）
  $$('.vote').forEach(v => {
    const k = v.dataset.key; let saved = null; try { saved = localStorage.getItem(k); } catch (e) {}
    const show = n => { v.querySelectorAll('.vb').forEach(b => b.classList.toggle('sel', b.dataset.v === n)); v.querySelector('.vr').hidden = false; };
    if (saved !== null) show(saved);
    v.querySelectorAll('.vb').forEach(b => b.onclick = () => { try { localStorage.setItem(k, b.dataset.v); } catch (e) {} show(b.dataset.v); });
  });
})();
