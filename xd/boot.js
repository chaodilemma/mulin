/* 文言小寶盒：密碼門、解鎖、遊玩紀錄 */
(() => {
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const API = LOCAL ? 'http://localhost:8787' : 'https://xd-game.chaodilemma.workers.dev';
const AK = 'xd_auth';
const $ = s => document.querySelector(s);
const now = () => Date.now();
let me = null;
try { me = JSON.parse(localStorage.getItem(AK)); } catch (e) {}

const api = async (path, body) => {
  const r = await fetch(API + path, {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify(body || {})});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.err || 'http' + r.status); e.status = r.status; throw e; }
  return j;
};

/* ---------- 解鎖小幫手（Service Worker） ---------- */
const swOK = 'serviceWorker' in navigator && window.isSecureContext && !!window.crypto && !!crypto.subtle;
async function swReady() {
  await navigator.serviceWorker.register('sw.js', {scope: './'});
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) await new Promise(r => { navigator.serviceWorker.addEventListener('controllerchange', r, {once: true}); setTimeout(r, 4000); });
}
const swAsk = (msg, tr) => navigator.serviceWorker.ready.then(reg => new Promise(res => {
  const ch = new MessageChannel(); ch.port1.onmessage = e => res(e.data || {});
  (navigator.serviceWorker.controller || reg.active).postMessage(msg, [ch.port2].concat(tr || []));
  setTimeout(() => res({}), 5000);
}));
const giveKey = b64 => { KB = b64 || KB; return swAsk({k: Uint8Array.from(atob(b64), c => c.charCodeAt(0))}); };
/* 解鎖小幫手偶爾會把鑰匙弄丟（手機切到背景再回來），這頁記得鑰匙就交給它 */
let KB = null;
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
  const d = e.data || {};
  if (d.need === 'key' && KB && e.ports && e.ports[0]) e.ports[0].postMessage({k: Uint8Array.from(atob(KB), c => c.charCodeAt(0))});
});
try { navigator.serviceWorker.startMessages(); } catch (e) {}
const hasKey = () => swAsk({q: 'has'}).then(r => !!r.has);

/* ---------- 進度：雲端和這台裝置合起來（同一個帳號可以在好幾台裝置玩） ----------
   印章、開過的鎖、讀過的段落……只要有一台拿到就算有；數字取大的。
   unlock（等著播的開鎖動畫）和 _ts 用這台自己的。 */
const stateKey = m => 'xd_box_v1_' + m.role + (m.sid || '');
function mergeObj(a, b, top) {
  if (a == null) return b;
  if (b == null) return a;
  if (typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const o = Object.assign({}, a);
    for (const k in b) if (!(top && (k === 'unlock' || k === '_ts'))) o[k] = mergeObj(a[k], b[k]);
    return o;
  }
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (typeof a === 'boolean' || typeof b === 'boolean') return a || b;
  return a;
}
function mergeState(st) {
  if (!me || !st || !st.s) return;
  let loc = null; try { loc = JSON.parse(localStorage.getItem(stateKey(me))); } catch (e) {}
  /* 老師帳號：哪一份比較新就用哪一份（老師會把某一回關起來示範，不能被另一份合回去） */
  if (me.role === 't' && loc && (loc._ts || 0) >= (st.ts || 0)) return;
  const s = me.role === 't' || !loc ? st.s : mergeObj(loc, st.s, true);
  s._ts = Math.max(st.ts || 0, (loc && loc._ts) || 0);
  try { localStorage.setItem(stateKey(me), JSON.stringify(s)); } catch (e) {}
}

/* ---------- 密碼門 ---------- */
const GN = {
  base: '這是《咻——咚！一顆石頭打倒巨人》學員專用的遊戲。<br>請輸入老師給你的密碼。',
  teacher: '老師，請輸入老師密碼。',
  expired: '這組密碼已經停用了，請問問老師。',
  nosw: '這個瀏覽器打不開寶盒。<br>請改用 Chrome 或 Safari 打開這個網址。',
  line: '請點右上角的「⋯」，選「用預設瀏覽器開啟」，再輸入密碼。'
};
function gate(kind) {
  const g = $('#gate'); if (!g) return;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s === g));
  $('#gNote').innerHTML = GN[kind] || GN.base;
  $('#gForm').hidden = kind === 'nosw';
  if (kind !== 'nosw') setTimeout(() => { try { $('#gPw').focus({preventScroll: true}); } catch (e) {} }, 200);
}
function gateMsg(t) { $('#gMsg').textContent = t || ''; }
async function doLogin(pw) {
  gateMsg('開寶盒中……');
  let r;
  try { r = await api('/login', {pw}); }
  catch (e) { gateMsg(e.status === 401 ? '密碼不對，再試一次。' : e.status === 429 ? '試太多次了，請過 15 分鐘再試。' : '連不上網路，請檢查網路後再試。'); return; }
  me = {role: r.role, sid: r.sid || 0, name: r.name || '', tok: r.tok, maxch: r.maxch || 8, spent: r.spent || 0};
  try { localStorage.setItem(AK, JSON.stringify(me)); } catch (e) {}
  mergeState(r.state);
  if (r.role === 't') await teacherRoster();
  await giveKey(r.key);
  location.replace(location.pathname);
}

/* ---------- 開始 ---------- */
async function start() {
  const f = $('#gForm');
  if (f) f.onsubmit = e => { e.preventDefault(); const v = $('#gPw').value.trim(); if (v) doLogin(v); };
  const tb = $('#gTeach'); if (tb) tb.onclick = () => { gate('teacher'); gateMsg(''); };
  if (!swOK) { gate('nosw'); return; }
  try { await swReady(); } catch (e) { gate('nosw'); return; }
  const qs = new URLSearchParams(location.search), k = qs.get('k');
  if (k) { history.replaceState(null, '', location.pathname); gate(); $('#gPw').value = k; doLogin(k); return; }
  if (!me) { gate(/ Line\//i.test(navigator.userAgent) && /iPhone|iPad/i.test(navigator.userAgent) ? 'line' : ''); return; }
  let has = await hasKey(), info = null;
  try { info = await api('/me', {tok: me.tok}); }
  catch (e) { if (e.status === 401) { try { localStorage.removeItem(AK); } catch (x) {} me = null; gate('expired'); return; } }
  if (info) {
    const mc = info.maxch || 8, sp = info.spent || 0;
    if ((info.name && info.name !== me.name) || mc !== me.maxch || sp !== me.spent) { if (info.name) me.name = info.name; me.maxch = mc; me.spent = sp; try { localStorage.setItem(AK, JSON.stringify(me)); } catch (e) {} }
    mergeState(info.state);
    if (info.key) KB = info.key;
    if (me.role === 't') await teacherRoster();
    if (!has) { await giveKey(info.key); location.reload(); return; }
  }
  if (!has) { gate(); gateMsg('連不上網路，請檢查網路後再試。'); return; }
  launch();
}
function launch() {
  const add = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.body.appendChild(s); });
  add('data.js').then(() => add('app.js?v=' + (window.XD_V || 1))).then(() => { beat(); setInterval(beat, 60000); flush(); flushLogs(); started = true; a2hs(); })
    .catch(() => { gate(); gateMsg('寶盒打不開，請重新整理一次。'); });
}

/* ---------- 不讓圖片和影片被另存、下載 ---------- */
const NOSAVE = 'img,video,picture,svg image';
addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest(NOSAVE)) e.preventDefault(); });
addEventListener('dragstart', e => { if (e.target.closest && e.target.closest(NOSAVE)) e.preventDefault(); });
addEventListener('loadstart', e => {
  const v = e.target; if (!v || v.tagName !== 'VIDEO') return;
  v.setAttribute('controlslist', 'nodownload noplaybackrate noremoteplayback'); v.disablePictureInPicture = true; v.disableRemotePlayback = true;
}, true);

/* ---------- 圖片沒載到：自己再載，最多三次 ---------- */
addEventListener('error', e => {
  const im = e.target; if (!im || im.tagName !== 'IMG') return;
  const s = (im.getAttribute('src') || '').replace(/^\.\//, ''); if (!/^img\//.test(s)) return;
  const n = +(im.dataset.rt || 0); if (n >= 3) return;
  im.dataset.rt = n + 1;
  setTimeout(() => { if (im.isConnected) im.src = s.split('?')[0] + '?r=' + (n + 1); }, 1200 * (n + 1));
}, true);

/* ---------- 放到主畫面（手機、電腦） ---------- */
let BIP = null, started = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); BIP = e; a2hs(); });
addEventListener('appinstalled', () => { try { localStorage.setItem('xd_a2hs', '1'); } catch (e) {} const d = $('#xda2'); if (d) d.remove(); });
const SHARE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function a2hs() {
  if (!started || $('#xda2')) return;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  try { if (localStorage.getItem('xd_a2hs')) return; } catch (e) {}
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (/\bLine\//i.test(ua) || (!BIP && !ios)) return;
  const box = $('#title .in'); if (!box) return;
  const mob = ios || /Android|Mobi/i.test(ua);
  const d = document.createElement('div'); d.id = 'xda2';
  d.innerHTML = '<img src="pub/icon-180.png" alt="">' + (ios
    ? '<p>放到主畫面：點瀏覽器的「分享」' + SHARE + '，再選「加入主畫面」。</p>'
    : '<p>' + (mob ? '放到主畫面，以後點「咻——咚」圖示就能玩。' : '裝到電腦，以後點桌面的「咻——咚」圖示就能玩。') + '</p><button type="button" class="go">' + (mob ? '加入主畫面' : '安裝') + '</button>') +
    '<button type="button" class="x" aria-label="關閉">×</button>';
  d.querySelector('.x').onclick = () => { try { localStorage.setItem('xd_a2hs', '1'); } catch (e) {} d.remove(); };
  const g = d.querySelector('.go');
  if (g) g.onclick = async () => {
    const e = BIP; BIP = null; if (!e) { d.remove(); return; }
    e.prompt();
    try { const r = await e.userChoice; if (r && r.outcome === 'accepted') { try { localStorage.setItem('xd_a2hs', '1'); } catch (x) {} } } catch (x) {}
    d.remove();
  };
  box.appendChild(d);
}

/* ---------- 遊玩時間：有在動才算 ---------- */
let lastAct = now();
['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, () => { lastAct = now(); }, {passive: true}));
const SES = Math.random().toString(36).slice(2, 10) + now().toString(36);
function beat() {
  if (!me || me.role !== 's' || document.visibilityState !== 'visible') return;
  const playing = [...document.querySelectorAll('video')].some(v => !v.paused);
  if (now() - lastAct > 120000 && !playing) return;
  api('/beat', {tok: me.tok, ses: SES}).catch(() => {});
}

/* ---------- 闖關紀錄：先存在裝置，連得上就送出 ---------- */
const QK = () => 'xd_q_' + (me ? me.sid : 0);
let Q = []; try { Q = JSON.parse(localStorage.getItem(QK())) || []; } catch (e) {}
let ft = 0, busy = false;
async function flush() {
  if (busy || !Q.length || !me || me.role !== 's') return;
  busy = true;
  const batch = Q.slice(0, 50);
  try { await api('/ev', {tok: me.tok, evs: batch}); Q = Q.slice(batch.length); try { localStorage.setItem(QK(), JSON.stringify(Q)); } catch (e) {} busy = false; if (Q.length) flush(); }
  catch (e) { busy = false; }
}
let st = 0, lastS = null;
/* 存到雲端前，先把雲端那份合進來，別的裝置拿到的東西才不會被蓋掉 */
let pushing = false, again = false;
async function pushState() {
  if (!lastS || !me || (me.role !== 's' && me.role !== 't')) return;
  if (pushing) { again = true; return; }
  pushing = true; again = false;
  try {
    let s = lastS;
    const info = await api('/me', {tok: me.tok});
    /* 老師帳號只有一份，直接用這台的（老師可以重設進度，不能被雲端合回去） */
    if (me.role === 's' && info && info.state && info.state.s) s = mergeObj(s, info.state.s, true);
    const ts = Math.max(now(), ((info && info.state && info.state.ts) || 0) + 1);
    await api('/save', {tok: me.tok, ts, state: s});
  } catch (e) { if (e.status !== 401) { clearTimeout(st); st = setTimeout(pushState, 15000); } }
  finally { pushing = false; if (again) pushState(); }
}

/* ---------- 課堂紀錄（老師） ---------- */
const LQ = 'xd_logq';
async function flushLogs() {
  const tt = teacherTok(); if (!tt) return;
  let q = []; try { q = JSON.parse(localStorage.getItem(LQ)) || []; } catch (e) {}
  while (q.length) {
    try { await api('/t/logadd', {tok: tt, data: q[0]}); q.shift(); try { localStorage.setItem(LQ, JSON.stringify(q)); } catch (e) {} }
    catch (e) { break; }
  }
}
function teacherTok() { if (me && me.role === 't') return me.tok; try { return sessionStorage.getItem('xd_tt'); } catch (e) { return null; } }
async function teacherRoster() {
  try {
    const r = await api('/t/students', {tok: me.tok});
    let ro = []; try { ro = JSON.parse(localStorage.getItem('xd_roster')) || []; } catch (e) {}
    const have = new Set(ro.map(x => x.name));
    (r.students || []).forEach(s => { if (!have.has(s.name)) ro.push({name: s.name, on: true}); });
    localStorage.setItem('xd_roster', JSON.stringify(ro));
  } catch (e) {}
}

/* ---------- 老師密碼小視窗 ---------- */
function askTeacher() {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'xdm';
    w.innerHTML = '<form class="xdmc"><h2>課堂模式</h2><p>這裡要由老師打開，請輸入老師密碼。</p><input type="password" inputmode="numeric" autocomplete="off" aria-label="老師密碼"><p class="gmsg" role="status"></p><div class="row"><button type="button" class="btn ghost" data-x>取消</button><button class="btn">打開</button></div></form>';
    document.body.appendChild(w);
    const f = w.querySelector('form'), inp = w.querySelector('input'), m = w.querySelector('.gmsg');
    const done = v => { w.remove(); res(v); };
    w.querySelector('[data-x]').onclick = () => done(false);
    f.onsubmit = async e => {
      e.preventDefault(); const v = inp.value.trim(); if (!v) return;
      m.textContent = '核對中……';
      try { const r = await api('/login', {pw: v}); if (r.role === 't') { try { sessionStorage.setItem('xd_tt', r.tok); } catch (x) {} flushLogs(); done(true); } else m.textContent = '這不是老師密碼。'; }
      catch (x) { m.textContent = x.status === 429 ? '試太多次了，請過 15 分鐘再試。' : x.status === 401 ? '密碼不對。' : '連不上網路。'; }
    };
    setTimeout(() => inp.focus(), 100);
  });
}

window.XD = {
  get me() { return me; },
  api, stateKey,
  isTeacher: () => !!(me && me.role === 't'),
  /* 學生最多能玩到第幾回（8 是收成關，也就是全部開放） */
  maxch: () => (me && me.maxch) || 8,
  /* 已經換掉的金幣（老師在後台兌換抽獎時記在 xd-game） */
  spent: () => (me && me.spent) || 0,
  async setMaxch(v) {
    const r = await api('/t/cfg', {tok: me.tok, maxch: v});
    me.maxch = r.maxch; try { localStorage.setItem(AK, JSON.stringify(me)); } catch (e) {}
    return r.maxch;
  },
  ev(type, n, data) {
    if (!me || me.role !== 's') return;
    Q.push({ts: now(), type, n: n || 0, data: data || {}});
    try { localStorage.setItem(QK(), JSON.stringify(Q)); } catch (e) {}
    clearTimeout(ft); ft = setTimeout(flush, 1500);
  },
  save(S) { lastS = JSON.parse(JSON.stringify(S)); clearTimeout(st); st = setTimeout(pushState, 2500); },
  async needTeacher() { if (teacherTok()) return true; return askTeacher(); },
  teacherTok,
  classlog(rec) {
    let q = []; try { q = JSON.parse(localStorage.getItem(LQ)) || []; } catch (e) {}
    q.push(rec); try { localStorage.setItem(LQ, JSON.stringify(q)); } catch (e) {}
    flushLogs();
  },
  logout() { try { localStorage.removeItem(AK); sessionStorage.removeItem('xd_tt'); } catch (e) {} location.replace(location.pathname); },
  admin() {
    const go = () => window.XDAdmin && window.XDAdmin.open();
    if (window.XDAdmin) { go(); return; }
    const s = document.createElement('script'); s.src = 'admin.js?v=' + (window.XD_V || 1); s.onload = go; document.body.appendChild(s);
  }
};
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { flush(); if (lastS) { clearTimeout(st); pushState(); } } });
start();
})();
