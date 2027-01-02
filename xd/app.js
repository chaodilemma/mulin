{
const G = window.GAME, CH = G.ch, STK = G.stk, VO = G.voice;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const NUM = '一二三四五六七';
const ABCD = 'ＡＢＣＤ';
const LOCKS = [{k:'match', name:'找一找'}, {k:'verb', name:'動詞配對'}, {k:'zy', name:'唸唸看'}, {k:'quiz', name:'巨人出題'}, {k:'open', name:'答一答'}];
const LKP = [[.395,.6],[.53,.6],[.655,.6],[.772,.6],[.887,.6]];
const MASCOTS = ['sheep','lamb_black','sling','harp','horn','torch'];
/* 影片不顯示「⋮」選單（下載、播放速度、子母畫面） */
const VA = ' controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback x-webkit-airplay="deny"';
/* 自己的播放列：不用瀏覽器（含 iPhone）內建的控制列，就沒有下載、速度、AirPlay、子母畫面 */
const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const VI = {play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  full: '<svg viewBox="0 0 24 24" class="ln"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>', exit: '<svg viewBox="0 0 24 24" class="ln"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'};
function player(v) {
  v.controls = false; v.removeAttribute('controls'); v.disablePictureInPicture = true; v.disableRemotePlayback = true;
  const w = document.createElement('div'); w.className = 'vp';
  v.parentNode.insertBefore(w, v); w.appendChild(v);
  w.insertAdjacentHTML('beforeend', '<button class="vbig" aria-label="播放">' + VI.play + '</button><div class="vbar"><button class="vpp" aria-label="播放／暫停"></button><div class="vtr"><b></b></div><span class="vt">0:00</span><button class="vfs" aria-label="放大">' + VI.full + '</button></div>');
  const big = w.querySelector('.vbig'), pp = w.querySelector('.vpp'), tr = w.querySelector('.vtr'), fill = tr.querySelector('b'), tt = w.querySelector('.vt'), fs = w.querySelector('.vfs');
  const sync = () => { const p = v.paused || v.ended; pp.innerHTML = p ? VI.play : VI.pause; big.hidden = !p; };
  w.dataset.msg = '載入中…';
  const toggle = () => {
    if (w.classList.contains('bad')) { w.classList.remove('bad'); w.dataset.msg = '載入中…'; v.load(); }
    if (v.paused || v.ended) { const r = v.play(); if (r && r.catch) r.catch(() => {}); } else v.pause();
  };
  big.onclick = toggle; pp.onclick = toggle; v.addEventListener('click', toggle);
  ['play', 'pause', 'ended'].forEach(t => v.addEventListener(t, sync));
  const tick = () => { const d = v.duration || 0; fill.style.width = (d ? Math.min(100, v.currentTime / d * 100) : 0) + '%'; tt.textContent = d ? fmt(v.currentTime) + ' / ' + fmt(d) : ''; };
  v.addEventListener('timeupdate', tick); v.addEventListener('loadedmetadata', tick); v.addEventListener('seeked', tick);
  v.addEventListener('waiting', () => w.classList.add('wait')); v.addEventListener('playing', () => w.classList.remove('wait', 'dl', 'bad')); v.addEventListener('pause', () => w.classList.remove('wait'));
  v.addEventListener('error', () => { if (!v.getAttribute('src')) return; vMsg(w, 'bad'); sync(); });
  const seekAt = e => { const r = tr.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); if (v.duration) v.currentTime = x * v.duration; };
  tr.addEventListener('pointerdown', e => { e.preventDefault(); seekAt(e); try { tr.setPointerCapture(e.pointerId); } catch (x) {} tr.onpointermove = seekAt; });
  ['pointerup', 'pointercancel'].forEach(t => tr.addEventListener(t, () => { tr.onpointermove = null; }));
  const real = () => document.fullscreenElement === w || document.webkitFullscreenElement === w;
  const isFs = () => real() || w.classList.contains('vfull');
  const icon = () => { fs.innerHTML = isFs() ? VI.exit : VI.full; };
  const css = on => { w.classList.toggle('vfull', on); document.body.classList.toggle('vlock', on); icon(); };
  fs.onclick = () => {
    if (isFs()) { if (real()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); css(false); return; }
    const rq = w.requestFullscreen || w.webkitRequestFullscreen;
    if (!rq) { css(true); return; }
    try { const r = rq.call(w); if (r && r.catch) r.catch(() => css(true)); } catch (x) { css(true); }
  };
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, icon));
  sync(); tick();
  return w;
}

/* 影片下載進度：解鎖小幫手會回報下載到哪裡 */
function vMsg(w, kind, d) {
  if (kind === 'bad') { w.classList.remove('wait', 'dl'); w.dataset.msg = '影片沒載到，按一下再試'; w.classList.add('bad'); return; }
  if (kind === 'done') { w.classList.remove('dl'); w.dataset.msg = '載入中…'; return; }
  w.classList.remove('bad'); w.classList.add('dl');
  w.dataset.msg = d.total ? '下載中 ' + Math.min(99, Math.floor(d.got / d.total * 100)) + '%' : '下載中 ' + (d.got / 1e6).toFixed(1) + ' MB';
}
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
  const d = e.data || {}; if (!d.dl) return;
  document.querySelectorAll('.vp > video').forEach(v => {
    const s = decodeURIComponent(String(v.currentSrc || v.src || '').split('?')[0]);
    if (!s.endsWith('/' + d.dl)) return;
    vMsg(v.parentNode, d.err ? 'bad' : d.done ? 'done' : 'dl', d);
  });
});

/* ---------- 進度（存在這台裝置） ---------- */
const KEY = window.XD && XD.me ? XD.stateKey(XD.me) : 'xd_box_v1';
let S = {done:{}, locks:{}, seen:{}, final:false, unlock:0};
try { const t = JSON.parse(localStorage.getItem(KEY)); if (t) S = Object.assign(S, t); } catch (e) {}
let GUEST = 0; // 體驗帳號：到期時間（不是體驗帳號就是 0）
try { if (window.XD && XD.me && XD.me.role === 's') GUEST = +localStorage.getItem('xd_guest_' + XD.me.sid) || 0; } catch (e) {}
const save = () => { S._ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (window.XD) XD.save(S); };
const rec = (type, n, data) => { if (window.XD && !CL.on) XD.ev(type, n, data); };
const TCH = !!(window.XD && XD.isTeacher());
/* 學生最多能玩到第幾回：老師在控制台設定（8 是收成關，也就是全部開放） */
const MAXCH = () => (window.XD && XD.maxch ? XD.maxch() : 8);
/* 超過上限的回一律鎖住（8 是收成關），已經打開過的也一樣；口袋裡那幾回的東西也先藏起來 */
const inCap = n => TCH || n <= MAXCH();
const capped = n => !TCH && !GUEST && n > MAXCH();
const got = n => !!S.done[n] && inCap(n);
const gotFinal = () => !!S.final && inCap(8);
const nGot = () => CH.filter(c => got(c.n)).length;
const tLater = n => capped(n) && !!S.done[n - 1] && !S.done[n];
const isOpen = n => TCH || n === 1 || (!GUEST && !!S.done[n - 1] && n <= MAXCH());
/* 老師帳號每道鎖可以個別開關（S.tl 用五個位元記），學生照順序開（S.locks 記開了幾道） */
const pc = m => [0, 1, 2, 3, 4].reduce((a, i) => a + (m >> i & 1), 0);
const tlm = n => S.tl && S.tl[n] != null ? S.tl[n] : (1 << Math.min(5, (S.locks || {})[n] || 0)) - 1;
const lockOn = (n, i) => TCH ? !!(tlm(n) >> i & 1) : i < ((S.locks || {})[n] || 0);
const nextLi = n => { for (let i = 0; i < 5; i++) if (!lockOn(n, i)) return i; return 5; };
const GLOCK = '正式學員才能玩這一回。想繼續玩，請爸爸媽媽聯絡子蘇老師。';
const nDone = () => CH.filter(c => S.done[c.n]).length;

/* ---------- 聲音 ---------- */
const voice = new Audio(), bgm = new Audio();
bgm.loop = true; bgm.volume = .16;
let muted = false; try { muted = localStorage.getItem('xd_mute') === '1'; } catch (e) {}
let token = 0, bgmOn = false; // 背景音樂只在封面、地圖、課堂模式設定頁
const sfx = n => { if (muted) return; const a = new Audio('sfx/' + n + '.mp3'); a.volume = .8; a.play().catch(() => {}); };
function music(n) {
  bgmOn = true;
  if (bgm.dataset.n !== n) { bgm.dataset.n = n; bgm.src = 'm/' + n + '.mp3'; }
  if (!muted) bgm.play().catch(() => {});
}
function quiet() { bgmOn = false; bgm.pause(); }
const duck = on => { bgm.volume = on ? .05 : .16; };
/* 正在播的那一句。換下一句或停下來時，先讓它結束（回 false），等它的程式才不會卡住；
   被新的一句蓋過時 token 也加一，原本排在它後面的台詞就不再接著唸。舊那句晚到的失敗訊號，不會清掉新那句的。 */
let vEnd = null;
function stopVoice() { token++; if (vEnd) vEnd(false); voice.pause(); bubble(null); duck(false); }
function playFile(src, onStart) {
  if (vEnd) { token++; vEnd(false); }
  return new Promise(res => {
    if (muted || !src) { res(false); return; }
    let done = false;
    const fin = v => { if (done) return; done = true; if (vEnd === fin) { vEnd = null; voice.onended = voice.onerror = voice.onloadedmetadata = null; } res(v); };
    vEnd = fin;
    voice.onended = () => fin(true); voice.onerror = () => fin(false);
    voice.onloadedmetadata = () => { if (onStart) onStart(voice.duration); };
    voice.src = src;
    const p = voice.play(); if (p && p.catch) p.catch(() => fin(false));
  });
}
async function say(src, text, who, o) {
  o = o || {};
  if (who) bubble(who, text);
  duck(true);
  const t0 = Date.now();
  const pf = playFile(src, o.onStart), tk = token;
  const ok = await pf;
  if (tk !== token) return false;
  if (!ok && text) { const need = Math.min(6500, 900 + text.length * 170) - (Date.now() - t0); if (need > 0) await sleep(need); }
  else await sleep(200);
  if (tk !== token) return false;
  if (!o.keep) bubble(null);
  duck(false);
  return true;
}
const gv = id => say('a/g/' + id + '.mp3', VO[id], id[0] === 'j' ? 'go' : 'xm');
const cha = (n, id) => 'a/' + n + '/' + id + '.mp3';
function sndIcons() {
  document.querySelectorAll('.snd').forEach(b => {
    b.innerHTML = muted ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.snd'); if (!b) return;
  muted = !muted; try { localStorage.setItem('xd_mute', muted ? '1' : '0'); } catch (er) {}
  if (muted) { bgm.pause(); voice.pause(); } else if (bgmOn) bgm.play().catch(() => {});
  sndIcons();
});

/* ---------- 對話泡泡 ---------- */
const gb = document.createElement('div');
gb.id = 'gb';
gb.innerHTML = '<img src="img/xm_happy.webp" alt=""><div></div>';
document.body.appendChild(gb);
const gbs = document.createElement('style');
gbs.textContent = '#gb{position:fixed;left:10px;bottom:10px;display:flex;align-items:flex-end;gap:6px;z-index:40;max-width:min(94vw,560px);opacity:0;transform:translateY(10px);transition:.25s;pointer-events:none}#gb.on{opacity:1;transform:none}#gb img{width:64px;flex:none}#gb div{background:#fff;border-radius:16px;padding:8px 14px;font-size:18px;line-height:1.45;box-shadow:0 4px 14px rgba(0,0,0,.3)}#gb.go img{content:url(img/s/goliath_roar.webp)}#gb.go div{background:#3a2a20;color:#ffe9c9}';
document.head.appendChild(gbs);
function bubble(who, text) {
  document.querySelectorAll('.bub').forEach(b => b.classList.remove('on'));
  gb.classList.remove('on', 'go');
  if (!who || !text) return;
  const st = cur === 'play' ? $('#stage') : null;
  if (st) {
    let b = st.querySelector('.bub.' + who + 'b');
    if (!b) { b = document.createElement('div'); b.className = 'bub ' + who + 'b'; st.appendChild(b); }
    b.textContent = text; requestAnimationFrame(() => b.classList.add('on'));
  } else {
    gb.querySelector('div').textContent = text;
    if (who === 'go') gb.classList.add('go');
    gb.classList.add('on');
  }
}

/* ---------- 畫面切換 ---------- */
let cur = 'title';
function show(id) {
  stopVoice();
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  cur = id; window.scrollTo(0, 0); sndIcons();
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { CL.on = false; renderTitle(); show(g.dataset.go); }
  if (e.target.closest('[data-pocket]')) openPocket(cur);
});

/* ---------- 封面 ---------- */
$('#title').style.backgroundImage = 'url(img/b/1_image11.webp)';
function renderTitle() {
  const d = nGot();
  $('#titleProg').textContent = GUEST ? '體驗帳號可以玩到 ' + mtime(GUEST) + '。第一回可以從頭玩到打開寶盒，也可以按「和朋友一起玩」。' : d ? '口袋裡已經有 ' + d + ' 枚印章' + (gotFinal() ? '，巨人也被你打倒了！' : '。') : '';
  coinRefresh();
  const w = $('#who'), m = window.XD && XD.me;
  if (w && m) {
    w.innerHTML = '<span>' + (m.role === 't' ? '老師，您好' : GUEST ? esc(m.name) + '，歡迎來玩' : esc(m.name) + '，歡迎回來') + '</span>' + (m.role === 't' ? '<button class="wb" id="goClass">課堂模式</button><button class="wb" id="wAdmin">老師後台</button>' : '<button class="wb mailb" id="wMail">✉ 信箱<i class="mdot"></i></button>') + '<button class="wb" id="wOut">換人</button>';
    w.querySelector('#wOut').onclick = () => { if (confirm('要換別人玩嗎？換人之後，要輸入另一個人的密碼。')) XD.logout(); };
    const ad = w.querySelector('#wAdmin'); if (ad) ad.onclick = () => XD.admin();
    const gc = w.querySelector('#goClass'); if (gc) gc.onclick = goClass;
  }
  document.body.classList.toggle('kid', isKid());
  document.body.classList.toggle('guest', !!GUEST);
  mailSync();
}
$('#goPlay').onclick = () => { music('M0'); openMap(); };
$('#goPocket').onclick = () => { music('M0'); openPocket('title'); };
$('#goSong').onclick = () => { music('M0'); themeSong(); };
$('#goHelp').onclick = () => helpOpen(0);
$('#coinChip').onclick = () => { music('M0'); tab = 'coin'; $('#tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.t === 'coin')); openPocket('title'); };

/* 說明卡：小沐帶路的翻頁卡；體驗帳號多兩頁（能玩什麼、給爸爸媽媽） */
const HK = () => 'xd_help_' + (window.XD && XD.me ? XD.me.sid : 0);
function helpPages() {
  const nm = window.XD && XD.me && XD.me.role === 's' ? esc(XD.me.name) + '，' : '';
  const until = GUEST ? '<p>你的體驗帳號可以玩到 <b>' + esc(mtime(GUEST)) + '</b>。</p>' : '';
  const P = [
    '<h2>' + nm + '歡迎來到文言小寶盒！</h2><div class="hpg"><p>這是《咻——咚！一顆石頭打倒巨人》的闖關遊戲。牧童大衛只帶著一根杖、一條機弦和五顆石頭，走進以拉谷，面對全身盔甲的巨人。</p><p>故事一共七回，每一回都藏著一個寶盒，要用文言文當鑰匙才打得開。</p>' + until + '</div>',
    '<h2>怎麼玩？</h2><div class="hpg"><ol><li><b>讀故事</b>：先看音樂劇，再把「讀一讀」每一段看完。</li><li><b>開五道鎖</b>：找一找、動詞配對、唸唸看、巨人出題、答一答，一道一道打開。</li><li><b>打開寶盒</b>：拿到這一回的印章、字卡、人物和故事相簿，都收在「牧童的口袋」。</li><li><b>閱讀挑戰</b>：讀一段文章回答問題，答得越好，收到的葡萄越多。</li><li><b>和朋友一起玩</b>：合作開寶盒、陪讀搶答、對戰打巨人。</li><li><b>寫信給子蘇老師</b>：說說你自己的想法，老師會回信。</li></ol></div>'];
  if (GUEST) P.push(
    '<h2>體驗帳號能玩什麼？</h2><div class="hpg"><p><b>可以玩</b></p><ul><li>第一回：從讀故事一路玩到打開寶盒，還有閱讀挑戰</li><li>唱主題曲</li><li>進邀請你的朋友開的房間，一起闖關</li><li>寫信給子蘇老師</li></ul><p><b>還不能玩</b></p><ul><li>第二回到第七回、收成關</li><li>自己開房間</li></ul><p>到了 <b>' + esc(mtime(GUEST)) + '</b>，體驗帳號就會停用，遊戲紀錄和信件會一起刪除。</p></div>',
    '<h2>給爸爸媽媽</h2><div class="hpg"><p>正式學員可以玩完整套《咻——咚！》：</p><ul><li>七回故事全部打開，最後在收成關和巨人對決</li><li>收集七回的印章、字卡和故事相簿</li><li>自己開房間，邀同學一起闖關</li><li>子蘇老師會看孩子寫來的信，也看得到孩子的闖關紀錄</li></ul><p>想讓孩子繼續玩，請加沐林的官方 LINE，跟子蘇老師聯絡報名。</p></div><div class="row"><a class="btn green" href="https://line.me/R/ti/p/@267ezyvn" target="_blank" rel="noopener">加沐林官方 LINE</a></div><p class="mn" style="text-align:center">LINE ID：@267ezyvn</p>');
  return P;
}
function helpOpen(i) {
  try { localStorage.setItem(HK(), '1'); } catch (e) {}
  const P = helpPages(), last = i >= P.length - 1;
  const d = ov((i === 0 ? '<img class="art" src="img/xm_cheer.webp" alt="小沐" style="width:min(26%,110px)">' : '') + P[i] +
    '<div class="hdots">' + P.map((x, k) => '<i' + (k === i ? ' class="on"' : '') + '></i>').join('') + '</div>' +
    '<div class="row">' + (i > 0 ? '<button class="btn ghost" id="hprev">上一頁</button>' : '') + (last ? '<button class="btn" id="hgo">開始闖關</button>' : '<button class="btn" id="hnext">下一頁</button><button class="btn ghost" id="hskip">先去玩</button>') + '</div>');
  const B = id => d.querySelector('#' + id);
  if (B('hprev')) B('hprev').onclick = () => helpOpen(i - 1);
  if (B('hnext')) B('hnext').onclick = () => helpOpen(i + 1);
  if (B('hskip')) B('hskip').onclick = ovOff;
  if (B('hgo')) B('hgo').onclick = () => { ovOff(); music('M0'); openMap(); };
}
/* 體驗帳號：每次打開遊戲都跳出說明（同一次打開只跳一次） */
let helpShown = false;
function helpAuto() {
  if (!GUEST || helpShown || cur !== 'title' || $('#ov').classList.contains('on')) return;
  helpShown = true; helpOpen(0);
}

/* ---------- 主題曲〈咻——咚〉：封面按鈕、收成關片尾、課堂模式開場 ---------- */
function themeSong(then, skip) {
  stopVoice(); bgm.pause();
  const d = ov('<h2>主題曲〈咻——咚〉</h2><video id="tsv" src="v/t.mp4" poster="img/vp/theme.webp" playsinline' + VA + '></video><div class="row"><button class="btn" id="tsx">' + (skip || '關閉') + '</button></div>');
  const v = d.querySelector('#tsv'); player(v);
  const r = v.play(); if (r && r.catch) r.catch(() => {});
  let done = false;
  const go = () => { if (done) return; done = true; v.pause(); document.body.classList.remove('vlock'); if (!muted && bgmOn) bgm.play().catch(() => {}); if (then) then(); else ovOff(); };
  d.querySelector('#tsx').onclick = go; v.addEventListener('ended', () => setTimeout(go, 800));
}
async function goClass() { if (window.XD && !(await XD.needTeacher())) return; music('M0'); classSetup(); }

/* ---------- 地圖 ---------- */
function openMap() {
  CL.on = false;
  show('map'); music('M0');
  const mi = $('#mapInner');
  mi.querySelectorAll('.mk,.mapxm').forEach(x => x.remove());
  const next = CH.find(c => isOpen(c.n) && !S.done[c.n]);
  CH.forEach(c => {
    const st = capped(c.n) ? 'lock' : S.done[c.n] ? 'done' : isOpen(c.n) ? 'open' : 'lock';
    const b = document.createElement('button');
    b.className = 'mk ' + st; b.style.left = c.pos[0] * 100 + '%'; b.style.top = c.pos[1] * 100 + '%';
    b.innerHTML = (st === 'done' ? '✓' : NUM[c.n - 1]) + '<span class="lb">' + esc(c.place) + '</span>';
    b.setAttribute('aria-label', '第' + NUM[c.n - 1] + '回 ' + c.place);
    b.onclick = () => goCamp(c.n, b);
    mi.appendChild(b);
  });
  const cards = CH.map(c => {
    const st = capped(c.n) ? 'lock' : S.done[c.n] ? 'done' : isOpen(c.n) ? 'open' : 'lock';
    const lab = st === 'done' ? '寶盒已打開' : st === 'open' ? (S.locks[c.n] ? '開了 ' + S.locks[c.n] + ' 道鎖' : '可以出發') : GUEST ? '正式學員才能玩' : capped(c.n) && S.done[c.n] ? '已完成，老師暫時關起來' : tLater(c.n) ? '老師還沒開放' : '還沒開放';
    return '<button class="cc ' + st + '" data-n="' + c.n + '"><img src="img/b/' + c.cover + '.webp" alt="" loading="lazy"><span class="t"><small>第' + NUM[c.n - 1] + '回・' + esc(c.place) + '</small><b>' + esc(c.title) + '</b><span class="st">' + lab + '</span></span></button>';
  });
  const fCap = capped(8), fin = TCH || (nDone() === 7 && !fCap);
  cards.push('<button class="cc final ' + (fin ? (S.final ? 'done' : 'open') : 'lock') + '" data-n="8"><img src="img/b/6_b02_image63.webp" alt="" loading="lazy"><span class="t"><small>收成關</small><b>咻——咚！打倒巨人</b><span class="st">' + (fin ? (S.final ? '巨人倒下了' : TCH && nDone() < 7 ? '可以出發' : '七枚印章到齊，出發！') : GUEST ? '正式學員才能玩' : fCap && S.final ? '已完成，老師暫時關起來' : fCap && nDone() === 7 ? '老師還沒開放' : '集滿七枚印章才會開放') + '</span></span></button>');
  $('#camps').innerHTML = cards.join('');
  $('#camps').querySelectorAll('.cc').forEach(b => b.onclick = () => +b.dataset.n === 8 ? (fin ? startFinal() : nope(b, GUEST ? GLOCK : fCap && S.final ? '收成關你已經完成了，老師暫時關起來，上課時再打開。' : fCap && nDone() === 7 ? '收成關老師還沒開放，上課時再一起打開。' : '七枚印章集滿了，才能和巨人對決。')) : goCamp(+b.dataset.n, b));
  coinLogin();
  if (TCH && !$('#tcBtn')) {
    $('#map .bar').insertAdjacentHTML('afterend', '<button class="tcbar" id="tcBtn"><span class="tci">🎛</span><span>老師控制台<small>哪一回、哪一道鎖先關起來示範・學生能玩到第幾回</small></span></button>');
    $('#tcBtn').onclick = teacherPanel;
  }
  mailSync();
  setTimeout(() => {
    if (!S.seen.map) { S.seen.map = 1; save(); gv('g01'); }
    else if (S.unlock) { const u = S.unlock; S.unlock = 0; save(); if (inCap(u)) gv(u === 8 ? 'g22' : 'g21'); }
  }, 500);
}
/* ---------- 過場：在地圖上從這一回的營地走到下一回 ---------- */
async function journey(n, o) {
  const a = CH[n - 1] && CH[n - 1].pos, b = CH[n] && CH[n].pos;
  if (S.unlock === n + 1) { S.unlock = 0; save(); }
  openMap();
  if (!a || !b) return;
  const mi = $('#mapInner'), sc = mi.parentElement, open = isOpen(n + 1), end = open ? 1 : .55;
  const ax = a[0] * 100, ay = a[1] * 100, bx = b[0] * 100, by = b[1] * 100, cx = (ax + bx) / 2, cy = Math.min(ay, by) - 10;
  const pt = t => [(1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx, (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by];
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'jpath mapxm'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
  /* 整條路先用淡淡的虛線畫出來，走過的地方再描成金色 */
  const all = document.createElementNS(NS, 'path'), pa = document.createElementNS(NS, 'path');
  all.setAttribute('class', 'all'); all.setAttribute('d', 'M' + ax + ' ' + ay + 'Q' + cx + ' ' + cy + ' ' + bx + ' ' + by);
  [all, pa].forEach(e => { e.setAttribute('vector-effect', 'non-scaling-stroke'); svg.appendChild(e); });
  mi.appendChild(svg);
  const me = document.createElement('div'); me.className = 'jme mapxm'; me.innerHTML = '<img src="' + o.me + '" alt="">'; mi.appendChild(me);
  const card = document.createElement('div'); card.className = 'jcard'; card.innerHTML = '<b>' + esc(o.card) + '</b><button class="btn ghost" type="button">跳過 ›</button>';
  $('#map').appendChild(card);
  let skip = false, t = 0;
  const finish = () => { skip = true; stopVoice(); };
  card.querySelector('button').onclick = finish; mi.addEventListener('click', finish, {once: true});
  const put = tt => {
    const [x, y] = pt(tt); me.style.left = x + '%'; me.style.top = y + '%';
    let d = 'M' + ax + ' ' + ay; for (let i = 1; i <= 40; i++) { const q = pt(tt * i / 40); d += 'L' + q[0].toFixed(2) + ' ' + q[1].toFixed(2); } pa.setAttribute('d', d);
    const w = mi.clientWidth; if (sc.scrollWidth > sc.clientWidth) sc.scrollLeft = x / 100 * w - sc.clientWidth / 2;
  };
  put(0);
  requestAnimationFrame(() => card.classList.add('on'));
  const voice = say(o.src, o.text, 'xm');
  const T0 = Date.now(), dur = 3800 * end;
  await new Promise(res => { const go = () => { t = skip ? end : Math.min(end, (Date.now() - T0) / dur); put(t); if (t >= end) res(); else requestAnimationFrame(go); }; go(); });
  if (!skip) await voice;
  bubble(null);
  card.classList.remove('on'); setTimeout(() => card.remove(), 400);
  if (cur !== 'map') return;
  if (open) { await sleep(skip ? 100 : 500); if (cur === 'map') { svg.remove(); me.remove(); enterCamp(n + 1); } return; }
  const sg = document.createElement('div'); sg.className = 'jsign mapxm'; sg.textContent = '老師開放後再出發';
  sg.style.left = me.style.left; sg.style.top = me.style.top; mi.appendChild(sg);
}
function nope(el, t) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); sfx('whoosh'); bubble('xm', t); setTimeout(() => bubble(null), 2600); }
function goCamp(n, el) {
  if (!isOpen(n)) { nope(el, GUEST ? GLOCK : capped(n) && S.done[n] ? '這一回你已經完成了，老師暫時關起來，上課時再打開。' : tLater(n) ? '這一回老師還沒開放，上課時再一起打開。' : '先把第' + NUM[n - 2] + '回的寶盒打開，這裡的路才會亮起來。'); return; }
  enterCamp(n);
}

/* ---------- 營地 ---------- */
let N = 1;
function enterCamp(n, after) {
  if (window.XDW && XDW.on(n)) { N = n; XDW.enter(n, after); return; } // 第一回：角色情境版（walk.js）
  N = n; const c = CH[n - 1];
  show('camp'); quiet();
  $('#camp').style.backgroundImage = 'url(img/b/' + c.cover + '.webp)';
  $('#camp').style.backgroundPosition = (n === 1 ? '48%' : '60%') + ' 0';
  $('#campTitle').textContent = '第' + NUM[n - 1] + '回・' + c.place;
  const bn = $('#campBanner');
  if (c.banner) { bn.src = 'img/b/' + c.banner + '.webp'; bn.alt = c.title; bn.style.display = ''; $('#campName').textContent = ''; }
  else { bn.style.display = 'none'; $('#campName').textContent = '第' + NUM[n - 1] + '回　' + c.title; }
  renderCamp(); mailSync();
  if (CL.on) { renderClassBar(); return; }
  $('#classBar').innerHTML = '';
  if (window.XDW) XDW.campHook(n);
  if (after) { after(); return; }
  const k = S.locks[n] || 0;
  if (k >= 5 && !S.done[n]) { setTimeout(openChest, 400); return; }
  if (!S.seen['c' + n]) {
    S.seen['c' + n] = 1; save();
    (async () => { await sleep(400); for (let i = 0; i < c.intro.length; i++) if (!await say(cha(n, c.intro[i]), c.intro_t[i], 'xm')) return; if (!await gv('g02')) return; if (needStory(n)) say(null, '先點「讀故事」，每一段都看完，寶盒就會打開！', 'xm'); })();
  }
}
function lockCount() { return CL.on ? 0 : (S.locks[N] || 0); }
function renderCamp() {
  const k = lockCount(), done = !CL.on && S.done[N];
  coinRefresh();
  $('#chestImg').src = done ? 'img/chest_open.webp' : 'img/chest.webp';
  $('#chestImg').classList.toggle('glow', !!done);
  const box = $('#chestBox'); box.querySelectorAll('.lk').forEach(x => x.remove());
  if (!done) LKP.forEach((p, i) => { if (CL.on ? CL.locks[i] : lockOn(N, i)) { const d = document.createElement('span'); d.className = 'lk done'; d.style.left = p[0] * 100 + '%'; d.style.top = p[1] * 100 + '%'; box.appendChild(d); } });
  const gate = needStory(N), sr = stRead(N), sOk = stDone(N), tch = !!(window.XD && XD.isTeacher());
  $('#steps').innerHTML = '<button class="sp sty' + (CL.on ? '' : sOk ? ' done' : gate ? ' now' : '') + '" id="stBtn"><i>' + (!CL.on && sOk ? '✓' : '讀') + '</i>讀故事' + (CL.on ? '' : '<small>' + sr + '/' + STORY[N] + '</small>') + '</button>' + LOCKS.map((L, i) => {
    let st = CL.on ? (CL.locks[i] ? 'done' : '') : lockOn(N, i) ? 'done' : i === nextLi(N) && !done && !gate ? 'now' : done ? 'done' : tch ? '' : 'lock';
    return '<button class="sp ' + st + '" data-i="' + i + '"><i>' + (st === 'done' ? '✓' : i + 1) + '</i>' + L.name + '</button>';
  }).join('');
  $('#stBtn').onclick = openStory;
  $('#steps').querySelectorAll('.sp[data-i]').forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (needStory(N)) { nope(b, '先讀故事：每一段都看完，寶盒才打得開。'); return; }
    if (!CL.on && i > k && !tch) { nope(b, '一道一道來，先打開第' + NUM[k] + '道鎖。'); return; }
    startLock(i);
  });
  const c = CH[N - 1], rb = $('#readBtn'), best = (S.read || {})[N] || 0;
  rb.disabled = !c.reading;
  rb.innerHTML = c.reading ? '閱讀挑戰' + (!CL.on && best ? '・最高 ' + best + ' 顆' + (badgeOf(best) ? '・' + badgeOf(best) + '牌' : '') : '') : '閱讀挑戰（準備中）';
  $('#stones').innerHTML = [0,1,2,3,4].map(i => '<span class="' + ((CL.on ? CL.locks[i] : lockOn(N, i) || done) ? 'on' : '') + '"></span>').join('');
  mailCamp();
}
$('#chestBox').onclick = () => {
  if (CL.on) { const i = CL.locks.indexOf(false); startLock(i < 0 ? 0 : i); return; }
  if (S.done[N]) { bubble('xm', '這個寶盒已經打開了。想再玩一次，就點下面的鎖。'); setTimeout(() => bubble(null), 3000); return; }
  if (needStory(N)) { nope($('#stBtn'), '先讀故事：每一段都看完，寶盒才打得開。'); return; }
  startLock(Math.min(nextLi(N), 4));
};
$('#readBtn').onclick = () => startReading();
$('#campBack').onclick = () => { if (CL.on) { CL.on = false; renderTitle(); show('title'); } else openMap(); };

/* ---------- 故事屋：音樂劇＋讀一讀（第一次要先讀完，才打得開寶盒） ---------- */
const STORY = {1: 9, 2: 9, 3: 7, 4: 6, 5: 5, 6: 5, 7: 5};
const p2 = k => (k < 10 ? '0' : '') + k;
const stRead = n => Object.keys((S.story || {})[n] || {}).length;
const stDone = n => stRead(n) >= STORY[n];
const lim = (n, k) => !CL.on && !(window.XD && XD.isTeacher()) && !((S.story || {})[n] || {})[k];
function needStory(n) { return !CL.on && !(window.XD && XD.isTeacher()) && !S.done[n] && !((S.locks || {})[n] > 0) && !stDone(n); }
/* 故事屋最上面：重看前情提要（第一次進這一回時在走路版播過，這裡可以再聽） */
function recapCard(n) {
  const R = window.XDW && XDW.recap ? XDW.recap(n) : [];
  if (!R.length) return;
  const box = document.createElement('div');
  box.innerHTML = '<h2>前情提要<small>上一回講到哪裡</small></h2><div class="vc rcap"><div class="vh"><i>↺</i>上一回的最後一幕</div><img alt="上一回的最後一幕" src="' + R[0].pic + '">' +
    R.map((r, i) => '<p data-i="' + i + '">' + r.text + '</p>').join('') + '<div class="spd"><button id="rcGo">▶ 聽旁白說</button></div></div>';
  $('#sy').prepend(...box.children);
  const btn = $('#rcGo'), ps = [...$('#sy').querySelectorAll('.rcap p')];
  let on = false;
  const end = () => { on = false; btn.textContent = '▶ 再聽一次'; btn.classList.remove('on'); ps.forEach(p => p.classList.remove('on')); };
  btn.onclick = async () => {
    if (on) { stopVoice(); end(); return; }
    $('#sy').querySelectorAll('video').forEach(v => { if (!v.paused) v.pause(); });
    stopVoice(); bgm.pause(); on = true; btn.textContent = '■ 停'; btn.classList.add('on');
    for (let i = 0; i < R.length; i++) {
      ps.forEach((p, j) => p.classList.toggle('on', j === i));
      const ok = await say(R[i].src, R[i].text, null);
      if (!ok || !on) break;
    }
    if (on) end();
  };
}
function openStory() {
  const n = N, c = CH[n - 1], cnt = STORY[n], o = (S.story || {})[n] || {};
  show('story'); quiet();
  $('#storyTitle').textContent = '第' + NUM[n - 1] + '回・故事屋';
  $('#sy').innerHTML =
    '<h2>先看音樂劇<small>邊看邊唱，故事更好記</small></h2>' +
    '<div class="vc"><div class="vh"><i class="' + ((S.mv || {})[n] ? 'ok' : '') + '" id="mvi">' + ((S.mv || {})[n] ? '✓' : '♪') + '</i>第' + NUM[n - 1] + '回音樂劇</div><video playsinline preload="none"' + VA + ' poster="img/b/' + c.cover + '.webp" src="v/m/' + n + '.mp4" data-k="mv"></video></div>' +
    '<h2>讀一讀<small id="syc"></small><span class="pbar"><b id="syb"></b></span></h2>' +
    '<div class="grid">' + Array.from({length: cnt}, (_, i) => i + 1).map(k => '<div class="vc" id="syv' + k + '"><div class="vh"><i class="' + (o[k] ? 'ok' : '') + '">' + (o[k] ? '✓' : k) + '</i>第' + k + '段<small class="lim">' + (lim(n, k) ? '第一次要看完，不能跳過' : '') + '</small></div><video playsinline preload="none"' + VA + ' poster="img/vp/r' + n + '-' + p2(k) + '.webp" src="v/r/' + n + '/' + p2(k) + '.mp4" data-k="' + k + '"></video><div class="spd">' + (CL.on ? '<button class="cqb" data-cq="' + k + '">搶答題</button>' : '') + '<button data-r="1" class="on">1 倍</button><button data-r="1.25">1.25 倍</button><button data-r="1.5">1.5 倍</button></div></div>').join('') + '</div>' +
    '<div class="go"><button class="btn" id="syGo"></button></div>';
  recapCard(n);
  const prog = () => {
    const r = stRead(n), ok = r >= cnt;
    $('#syc').textContent = CL.on ? '共 ' + cnt + ' 段' : '讀了 ' + r + '／' + cnt + ' 段';
    $('#syb').style.width = (CL.on ? 0 : r / cnt * 100) + '%';
    const g = $('#syGo'); g.textContent = CL.on ? '回營地' : ok ? '故事讀完了，去開寶盒！' : '回營地（還有 ' + (cnt - r) + ' 段）';
    g.classList.toggle('green', !CL.on && ok);
  };
  prog();
  const vids = [...$('#sy').querySelectorAll('video')];
  vids.forEach(player);
  let warned = 0;
  vids.forEach(v => {
    const k = v.dataset.k, box = v.closest('.vc');
    v.addEventListener('play', () => { stopVoice(); bgm.pause(); vids.forEach(x => { if (x !== v && !x.paused) x.pause(); }); });
    watchTrack(v);
    if (k === 'mv') {
      v.addEventListener('ended', () => {
        if (CL.on) return;
        if (watchedEnough(v)) award(n, c => { c.mv = 1; }, '看完音樂劇');
        if ((S.mv || {})[n]) return;
        S.mv = S.mv || {}; S.mv[n] = 1; save(); rec('mv', n); const i = $('#mvi'); i.className = 'ok'; i.textContent = '✓';
      });
      return;
    }
    /* 第一次讀：往前拖會被拉回看到的地方，最快 1.5 倍；往回拖可以 */
    let maxT = 0, lastT = 0, jumped = false;
    const setR = r => { v.defaultPlaybackRate = r; v.playbackRate = r; };
    const mark = () => box.querySelectorAll('.spd button[data-r]').forEach(b => b.classList.toggle('on', Math.abs(+b.dataset.r - v.playbackRate) < .01));
    box.querySelectorAll('.spd button[data-r]').forEach(b => b.onclick = () => { setR(+b.dataset.r); mark(); });
    const cqb = box.querySelector('[data-cq]'); if (cqb) cqb.onclick = () => { v.pause(); classQuiz(n, +k); };
    /* 只有真的在播放、一點一點往前走的時間才算看過；拖拉（不管拖得多慢）都不算 */
    v.addEventListener('timeupdate', () => {
      const t = v.currentTime;
      if (jumped || v.seeking) { jumped = false; lastT = t; return; }
      if (!v.paused && t >= lastT && t - lastT < 1.6) maxT = Math.max(maxT, t);
      lastT = t;
    });
    v.addEventListener('seeking', () => {
      jumped = true;
      if (!lim(n, k) || v.currentTime <= maxT + .3) return;
      v.currentTime = maxT;
      if (Date.now() - warned > 3000) { warned = Date.now(); say(null, '要從頭看到尾，不能直接跳過喔！', 'xm'); }
    });
    v.addEventListener('ratechange', () => { if (lim(n, k) && v.playbackRate > 1.5) setR(1.5); mark(); });
    v.addEventListener('loadedmetadata', () => { if (v.playbackRate !== v.defaultPlaybackRate) v.playbackRate = v.defaultPlaybackRate; });
    v.addEventListener('ended', () => {
      if (CL.on) { classQuiz(n, +k); return; }
      if (lim(n, k) && maxT < (v.duration || 0) - 2.5) return;
      if (watchedEnough(v)) award(n, c => { (c.st = c.st || {})[k] = 1; }, '看完一段讀一讀');
      const s = (S.story = S.story || {}), m = (s[n] = s[n] || {}), was = stDone(n);
      if (!m[k]) { m[k] = 1; save(); rec('story', n, {p: +k}); const i = box.querySelector('.vh i'); i.className = 'ok'; i.textContent = '✓'; const l = box.querySelector('.lim'); if (l) l.textContent = ''; }
      prog();
      if (!was && stDone(n)) { sfx('chime'); say(null, '故事讀完了！去開寶盒吧！', 'xm'); setTimeout(() => $('#syGo').scrollIntoView({behavior: 'smooth', block: 'center'}), 600); }
      else { const nx = $('#syv' + (+k + 1)); if (nx) nx.scrollIntoView({behavior: 'smooth', block: 'start'}); }
    });
  });
  $('#syGo').onclick = () => { vids.forEach(v => v.pause()); document.body.classList.remove('vlock'); enterCamp(n, () => {}); };
}
$('#storyBack').onclick = () => { $('#sy').querySelectorAll('video').forEach(v => v.pause()); document.body.classList.remove('vlock'); enterCamp(N, () => {}); };

/* ---------- 課堂模式：讀一讀每一段播完，兩隊舉手搶答 ----------
   題目就是陪讀搶答那一份題庫（老師後台「搶答題庫」），老師點哪一隊搶到，再點他們說的答案。
   答對加一分，答錯換另一隊搶救；分數記在 CL.teams，和五道鎖同一個計分。 */
const CQ = {n: 0, list: null, used: {}, load: null};
function cqLoad(n) {
  if (CQ.n === n && (CQ.list || CQ.load)) return CQ.load || Promise.resolve();
  CQ.n = n; CQ.list = null;
  const key = 'xd_cq_' + n;
  const p = rcall('/t/quiz/list', {n}).then(r => {
    if (CQ.n !== n) return;
    CQ.list = r.list.filter(q => q.active); try { localStorage.setItem(key, JSON.stringify(CQ.list)); } catch (e) {}
  }, () => { /* 連不上網路：用這台電腦上次存的題目 */
    if (CQ.n !== n) return;
    try { CQ.list = JSON.parse(localStorage.getItem(key)); } catch (e) {}
  }).then(() => { if (CQ.load === p) CQ.load = null; });
  return CQ.load = p;
}
async function classQuiz(n, k) {
  const fe = document.fullscreenElement || document.webkitFullscreenElement, fv = document.querySelector('.vp.vfull');
  const big = !!fv || !!(fe && fe.classList.contains('vp'));
  if (fv) fv.querySelector('.vfs').click();
  if (big && fe) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
  stopVoice();
  const here = () => CL.on && cur === 'story' && N === n;
  const last = k >= STORY[n];
  const go = () => {
    ovOff();
    if (last) { $('#syGo').click(); return; }
    const box = $('#syv' + (k + 1)); if (!box) return;
    box.scrollIntoView({behavior: 'smooth', block: 'start'});
    const v = box.querySelector('video'), p = v.play(); if (p && p.catch) p.catch(() => {});
    if (big) box.querySelector('.vfs').click();
  };
  const nav = d => {
    d.querySelector('#cqx').onclick = ovOff;
    d.querySelector('#cqn').onclick = go;
  };
  const navHtml = '<button class="btn ghost" id="cqx">關閉</button><button class="btn" id="cqn">' + (last ? '回營地開寶盒' : '播下一段 ▶') + '</button>';
  if (CQ.n !== n || !CQ.list) {
    ov('<div class="cq"><p class="q">拿題目中……</p></div>');
    await cqLoad(n);
    if (!here()) { ovOff(); return; }
  }
  const pool = (CQ.list || []).filter(q => q.seg === k);
  if (!pool.length) {
    const d = ov('<div class="cq"><h2>第' + k + '段</h2><p>' + (CQ.list ? '這一段沒有搶答題。' : '連不上網路，拿不到搶答題。') + '</p><div class="row">' + navHtml + '</div></div>');
    if (!CQ.list) CQ.n = 0;
    nav(d); return;
  }
  /* 這堂課出過的排後面，所以再按一次就是另一題 */
  const u = CQ.used, q = shuf(pool).sort((a, b) => (u[a.id] || 0) - (u[b.id] || 0))[0];
  u[q.id] = Math.max(0, ...Object.values(u)) + 1;
  const ord = shuf(q.opts.map((o, i) => i)), all = CL.mode === 'all';
  const snap = () => ({sc: CL.teams.map(t => t.score), cls: CL.cls, miss: CL.miss});
  const s0 = snap();
  let st = {side: all ? 2 : -1, first: -1, out: [], done: false, ok: false};
  const reset = () => { CL.teams.forEach((t, i) => { t.score = s0.sc[i]; }); CL.cls = s0.cls; CL.miss = s0.miss; st = {side: all ? 2 : -1, first: -1, out: [], done: false, ok: false}; draw(); };
  const team = i => CL.teams[i];
  function draw() {
    const msg = st.done ? (st.ok ? '🎉 ' + (all ? '全班答對了！' : esc(team(st.side).name) + '答對了，加一分！') : '答案是（' + ABCD[ord.indexOf(q.ans)] + '）')
      : all ? '全班一起答' : st.side < 0 ? '舉手搶答！點搶到的那一隊' : st.out.length ? '換' + esc(team(st.side).name) + '搶救！' : esc(team(st.side).name) + '搶到了，請回答';
    const d = ov('<div class="cq"><div class="rqh"><span class="lab">第' + k + '段搶答・' + esc(q.kind || '') + '</span><small>' + (st.done ? '' : '答對加一分') + '</small></div>' +
      (q.mat.length ? '<div class="mat">' + q.mat.map(t => '<p' + (/^注：/.test(t) ? ' class="mn"' : '') + '>' + esc(t) + '</p>').join('') + '</div>' : '') +
      '<p class="q">' + esc(q.q) + '</p>' +
      '<div class="opts">' + ord.map((i, j) => '<button class="op' + (st.done && i === q.ans ? ' ok' : st.out.includes(i) ? ' used' : '') + '" data-i="' + i + '"' + (st.done || st.side < 0 ? ' disabled' : '') + '>（' + ABCD[j] + '）' + esc(q.opts[i]) + '</button>').join('') + '</div>' +
      '<p class="cqm' + (st.ok ? ' ok' : '') + '">' + msg + '</p>' +
      (all ? '<div class="cqt"><div class="cqa">全班打中巨人 <b>' + CL.cls + '</b></div></div>'
        : '<div class="cqt">' + CL.teams.map((t, i) => '<button data-t="' + i + '" class="t' + i + (st.side === i ? ' on' : st.side >= 0 ? ' dim' : '') + '"' + (st.done || st.out.length ? ' disabled' : '') + '><img src="img/s/' + t.m + '.webp" alt=""><span>' + esc(t.name) + '</span><b>' + t.score + '</b></button>').join('') + '</div>') +
      (st.done ? '<div class="exp"><b>為什麼？</b>' + esc(q.why || '') + st.out.filter(i => (q.expo || [])[i]).map(i => '<p>（' + ABCD[ord.indexOf(i)] + '）' + esc(q.expo[i]) + '</p>').join('') + '</div>' : '') +
      '<div class="row">' + (st.done || st.out.length ? '<button class="btn ghost" id="cqu">點錯了，重來</button>' : '') +
      (st.done ? navHtml : '<button class="btn ghost" id="cqs">看答案</button>') + '</div></div>');
    d.querySelectorAll('.cqt [data-t]').forEach(b => b.onclick = () => { st.side = +b.dataset.t; sfx('tap'); draw(); });
    d.querySelectorAll('.op').forEach(b => b.onclick = () => answer(+b.dataset.i));
    const undo = d.querySelector('#cqu'); if (undo) undo.onclick = reset;
    const see = d.querySelector('#cqs'); if (see) see.onclick = () => { st.done = true; draw(); };
    if (st.done) nav(d);
  }
  function answer(i) {
    if (st.done || st.side < 0 || st.out.includes(i)) return;
    if (i === q.ans) {
      st.done = st.ok = true;
      if (all) CL.cls++; else team(st.side).score++;
      sfx('chime'); draw(); return;
    }
    sfx('whoosh'); st.out.push(i);
    if (all) { CL.miss++; if (st.out.length >= 2) st.done = true; }
    else if (st.out.length >= 2) st.done = true;
    else st.side = 1 - st.side;
    draw();
  }
  sfx('chime'); draw();
}

/* ---------- 舞台 ---------- */
const SH = {goliath_hand:.66, goliath_roar:.66, goliath_charge:.62, goliath_fallen:.3, money_bag:.26, wagon:.36, lion_lamb:.34, bear:.46, armor_stand:.52, saul_seated:.52, princess:.5, officer:.56, saul:.62};
const SX = [.27, .43, .59, .75, .9];
function spr(name, x, h, cls) {
  const i = document.createElement('img');
  i.className = 'spr ' + (cls || ''); i.src = 'img/s/' + name + '.webp'; i.alt = STK[name] ? STK[name].name : '';
  i.style.left = x * 100 + '%'; i.style.height = (h || SH[name] || .52) * 100 + '%';
  $('#stage').appendChild(i); return i;
}
function stageBase(n, mode, shown) {
  const st = $('#stage'); st.innerHTML = ''; st.style.backgroundImage = 'url(img/bg/' + n + '.webp)';
  const c = CH[n - 1];
  if (mode === 'battle') {
    spr('david_sling', .2, .5).id = 'dav';
    spr('goliath_roar', .78, .72).id = 'gol';
    return;
  }
  c.sent.forEach((s, k) => { if (!shown || shown.has(k)) spr(s.stk, SX[k], null, shown ? '' : ''); });
  const x = document.createElement('img'); x.className = 'xm'; x.src = 'img/xm_happy.webp'; x.alt = '小沐'; st.appendChild(x);
}
function shot(hit) {
  const st = $('#stage'), s = document.createElement('div'); s.className = 'stone'; st.appendChild(s);
  const W = st.clientWidth, H = st.clientHeight;
  const from = [W * .25, H * .45], to = hit ? [W * .74, H * .3] : [W * 1.05, -H * .1];
  const kf = []; for (let i = 0; i <= 12; i++) { const t = i / 12; kf.push({transform: 'translate(' + (from[0] + (to[0] - from[0]) * t) + 'px,' + (from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * H * .25) + 'px)'}); }
  s.style.left = 0; s.style.top = 0;
  sfx('whoosh');
  const a = s.animate(kf, {duration: 650, easing: 'ease-in'});
  return new Promise(r => a.onfinish = () => { s.remove(); if (hit) { sfx('thud'); const g = $('#gol'); if (g) { g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake'); } } r(); });
}

/* ---------- 關卡 ---------- */
let P = null; // 目前這道鎖
function items(n, li) {
  const c = CH[n - 1];
  if (li === 0) return c.sent.map((s, k) => ({t:'match', k}));
  if (li === 1) return shuf(c.verbs.map((v, i) => ({t:'verb', i})));
  if (li === 2) return c.zy.map((z, i) => ({t:'zy', i})).concat([{t:'read'}]);
  if (li === 3) return c.quiz.map(q => Object.assign({}, q));
  return [{t:'open'}];
}
function startLock(li) {
  if (window.XDW && XDW.on(N)) { XDW.lock(li, N); return; }
  const n = N, c = CH[n - 1];
  P = {n, li, list: items(n, li), i: 0, matched: new Set(), order: shuf([0,1,2,3,4]), vorder: shuf(c.verbs.map((v, i) => i)), vdone: new Set(), oldSaid: false};
  show('play');
  $('#playTitle').textContent = '第' + NUM[n - 1] + '回・' + LOCKS[li].name;
  if (li === 3) stageBase(n, 'battle'); else stageBase(n, null, li === 0 ? P.matched : null);
  renderTeams();
  item();
}
$('#playBack').onclick = () => { stopVoice(); if (P && P.final) { openMap(); return; } enterCamp(N, () => {}); };
function pips() {
  $('#pips').innerHTML = P.list.map((x, i) => '<span class="' + (i < P.i ? 'on' : i === P.i ? 'cur' : '') + '"></span>').join('');
}
function nextBtn(label, fn) {
  const nav = document.createElement('div'); nav.className = 'nav';
  const b = document.createElement('button'); b.className = 'btn'; b.id = 'nextBtn'; b.textContent = label; b.onclick = () => { stopVoice(); fn(); };
  nav.appendChild(b); $('#panel').appendChild(nav); return b;
}
function advance() { P.i++; if (P.i >= P.list.length) lockDone(); else item(); }
function item() {
  pips();
  const it = P.list[P.i], c = CH[P.n - 1], pn = $('#panel');
  pn.scrollTop = 0;
  classTurn(it);
  ({match: rMatch, verb: rVerb, zy: rZy, read: rRead, mc: rMc, open: rOpen, fq: rFinal, rq: rRq})[it.t](it, c, pn);
}
function praise() { if (Math.random() < .55) gv(pick(['g09','g10','g11','g12'])); }
function wrongFx(el) { sfx('whoosh'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake', 'bad'); setTimeout(() => el.classList.remove('bad'), 700); }
function markOld(t, old) { return esc(t).replace(new RegExp('[' + (old || '￿') + ']', 'g'), m => '<span class="old">' + m + '</span>'); }

function rMatch(it, c, pn) {
  const s = c.sent[it.k], hasOld = c.old && new RegExp('[' + c.old + ']').test(s.wy);
  pn.innerHTML = '<span class="lab">找一找 ' + (it.k + 1) + '／5</span>' +
    (it.k === 0 && c.pre ? '<p class="tip">' + esc(c.pre) + '</p>' : '') +
    '<div class="scroll"><p class="wy">' + '①②③④⑤'[it.k] + '　' + markOld(s.wy, c.old) + '</p><button class="play" aria-label="再聽一次"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button></div>' +
    (s.note ? '<p class="ctx">（' + esc(s.note) + '）</p>' : '') +
    '<p class="q">這一句，藏在故事的哪一句？</p><div class="opts">' +
    P.order.map(j => '<button class="op' + (P.matched.has(j) ? ' used' : '') + '" data-j="' + j + '">' + (P.matched.has(j) ? '✓ ' : '') + esc(c.sent[j].bh) + '</button>').join('') + '</div><div id="after"></div>';
  const playWy = () => say(cha(c.n, s.a.wy), '', null);
  pn.querySelector('.play').onclick = () => { stopVoice(); playWy(); };
  (async () => {
    await sleep(300);
    if (hasOld && !P.oldSaid) { P.oldSaid = true; await gv('g20'); }
    else if (it.k === 0 && !CL.on) await gv('g03');
    playWy();
  })();
  let solved = false;
  pn.querySelectorAll('.op').forEach(b => b.onclick = async () => {
    if (solved) return;
    const j = +b.dataset.j;
    if (j !== it.k) { judge(false, b); wrongFx(b); if (!CL.on) gv(pick(['g13','g14','g15'])); return; }
    solved = true; judge(true, b); stopVoice();
    b.classList.add('ok'); sfx('chime'); P.matched.add(it.k);
    spr(s.stk, SX[it.k], null, 'new');
    const af = $('#after');
    af.innerHTML = '<div class="chips">' + s.gloss.map(g => '<span><b>' + esc(g[0]) + '</b>＝' + esc(g[1]) + '</span>').join('') + '</div>' + (s.extra ? '<p class="exp">' + esc(s.extra) + '</p>' : '');
    const nb = nextBtn(it.k < 4 ? '下一句' : '打開這道鎖', advance);
    const pb = say(cha(c.n, s.a.bh), s.bh, 'nar'), tk = token;
    await pb;
    if (tk === token) await say(cha(c.n, s.a.gl), s.gloss.map(g => g[0] + '，是' + g[1]).join('；') + '。', 'xm');
    nb.focus();
  });
}

function rVerb(it, c, pn) {
  const v = c.verbs[it.i], ch_ = v[0];
  const sent = c.sent.find(s => s.wy.includes(ch_));
  const ctx = sent ? esc(sent.wy).replace(new RegExp(ch_, 'g'), '<b>' + ch_ + '</b>') : '';
  pn.innerHTML = '<span class="lab">動詞配對 ' + (P.i + 1) + '／6</span><div class="big">' + esc(ch_) + '</div><p class="ctx">' + ctx + '</p><p class="q">「' + esc(ch_) + '」在句子裡，是哪一個動作？</p><div class="opts two">' +
    P.vorder.map(j => '<button class="op' + (P.vdone.has(j) ? ' used' : '') + '" data-j="' + j + '">' + esc(c.verbs[j][1]) + '</button>').join('') + '</div>' +
    '<div class="chips">' + [...P.vdone].map(j => '<span><b>' + esc(c.verbs[j][0]) + '</b>→' + esc(c.verbs[j][1]) + '</span>').join('') + '</div>';
  if (P.i === 0 && !CL.on) gv('g04');
  let solved = false;
  pn.querySelectorAll('.op').forEach(b => b.onclick = async () => {
    if (solved) return;
    const j = +b.dataset.j;
    if (j !== it.i) { judge(false, b); wrongFx(b); return; }
    solved = true; judge(true, b); b.classList.add('ok'); sfx('chime'); P.vdone.add(j);
    if (P.i === 5) {
      stopVoice();
      if (c.verb_note) pn.insertAdjacentHTML('beforeend', '<p class="exp">' + esc(c.verb_note) + '</p>');
      const nb = nextBtn('打開這道鎖', advance);
      await say(cha(c.n, c.a_verbs[0]), c.verbs_t[0], 'xm'); nb.focus();
    } else { praise(); nextBtn('下一個', advance).focus(); if (!CL.on) setTimeout(() => { if (P && P.list[P.i] === it && $('#nextBtn')) $('#nextBtn').click(); }, 1500); }
  });
}

function rZy(it, c, pn) {
  const z = c.zy[it.i];
  pn.innerHTML = '<span class="lab">唸唸看 ' + (it.i + 1) + '／' + c.zy.length + '</span><div class="big">' + esc(z.c) + '</div><p class="q" style="text-align:center">這個字怎麼唸？</p><div class="opts three">' +
    shuf(z.opts).map(o => '<button class="op zy" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div><div id="after"></div>';
  if (it.i === 0 && !CL.on) gv('g05');
  let solved = false;
  pn.querySelectorAll('.op').forEach(b => b.onclick = async () => {
    if (solved) return;
    if (b.dataset.o !== z.z) {
      judge(false, b); wrongFx(b);
      if (b.dataset.o.replace(/[ˊˇˋ˙]/g, '') === z.z.replace(/[ˊˇˋ˙]/g, '')) { bubble('xm', '注音對了，聲調不對喔！'); setTimeout(() => bubble(null), 2200); }
      return;
    }
    solved = true; judge(true, b); stopVoice(); b.classList.add('ok'); sfx('chime');
    const nb = nextBtn('下一個', advance);
    await say(cha(c.n, z.a), '「' + z.c + '」唸作 ' + z.z, 'nar');
    if (c.a_verbs[1] && '冠衣'.includes(z.c) && !P.v2) { P.v2 = 1; await say(cha(c.n, c.a_verbs[1]), c.verbs_t[1], 'xm'); }
    nb.focus();
  });
}

function rRead(it, c, pn) {
  pn.innerHTML = '<span class="lab">一起唸</span><p class="q">八個難字都會唸了！跟著一起，把五句文言大聲唸出來。</p><div class="read">' +
    c.sent.map((s, k) => '<p data-k="' + k + '"><span class="sw">' + '①②③④⑤'[k] + '　' + esc(s.wy) + '</span></p>').join('') + '</div>';
  const nb = nextBtn('打開這道鎖', advance);
  const go = document.createElement('button'); go.className = 'btn ghost'; go.textContent = '再唸一次'; nb.parentNode.insertBefore(go, nb);
  const run = async () => {
    stopVoice(); const tk = token;
    pn.querySelectorAll('.read p').forEach(p => { p.classList.remove('on'); const w = p.firstChild; w.style.transition = 'none'; w.style.backgroundSize = '0% 40%'; });
    await say(cha(c.n, c.a_readintro), '唸對了，你就能大聲讀出原文！我們一起唸一遍。', 'xm');
    for (let k = 0; k < 5 && tk === token; k++) {
      const p = pn.querySelector('.read p[data-k="' + k + '"]'), w = p.firstChild;
      p.classList.add('on');
      await say(cha(c.n, c.sent[k].a.rd), '', null, {onStart: d => { w.style.transition = 'background-size ' + (d || 3) + 's linear'; requestAnimationFrame(() => w.style.backgroundSize = '100% 40%'); }});
    }
  };
  go.onclick = run; run();
}

async function rMc(it, c, pn) {
  pn.innerHTML = '<span class="lab">' + esc(it.src) + '</span><p class="q">' + esc(it.q) + '</p><div class="opts">' +
    it.opts.map((o, i) => '<button class="op" data-i="' + i + '">（' + ABCD[i] + '）' + esc(o) + '</button>').join('') + '</div><div id="after"></div>';
  let solved = false;
  pn.querySelectorAll('.op').forEach(b => b.onclick = async () => {
    if (solved) return;
    const i = +b.dataset.i, af = $('#after');
    if (i !== it.ans) {
      judge(false, b); wrongFx(b); b.classList.add('used'); stopVoice(); shot(false);
      if (it.expo && it.expo[i]) af.innerHTML = '<p class="exp">（' + ABCD[i] + '）' + esc(it.expo[i]) + '</p>';
      gv(pick(['j03','j04','j05']));
      return;
    }
    solved = true; judge(true, b); stopVoice(); b.classList.add('ok');
    const ex = it.expo ? it.expo[it.ans] : it.exp;
    af.innerHTML = ex ? '<p class="exp"><b>為什麼？</b>' + esc(ex) + '</p>' : '';
    const nb = nextBtn(P.i < P.list.length - 1 ? '下一題' : '打開這道鎖', advance);
    await shot(true);
    await gv(pick(['j06','j07'])); nb.focus();
  });
  if (!CL.on) { if (P.i === 0) { const pg = gv('g06'), tk = token; await pg; if (tk === token && !solved) gv('j01'); } else if (!solved) gv(pick(['j02','j05'])); }
}

function optHtml(opts) { return opts.map((o, i) => '<button class="op" data-i="' + i + '">（' + ABCD[i] + '）' + esc(o) + '</button>').join(''); }
function othersHtml(expo, ans) { return [0,1,2,3].filter(i => i !== ans && expo[i]).map(i => '<p>（' + ABCD[i] + '）' + esc(expo[i]) + '</p>').join(''); }
function rOpen(it, c, pn) {
  const qa = c.qa;
  pn.innerHTML = '<span class="lab">答一答</span><p class="q">' + esc(qa.q.replace(/（\d+字以內）/, '')) + '</p><div class="opts">' + optHtml(qa.opts) + '</div><div id="after"></div>';
  let solved = false, f1 = null;
  pn.querySelectorAll('.op').forEach(b => b.onclick = () => {
    if (solved) return;
    const i = +b.dataset.i, af = $('#after');
    if (f1 == null) { f1 = i; rec('qa', N, {f: i, ok: i === qa.ans}); }
    if (i !== qa.ans) { judge(false, b); wrongFx(b); b.classList.add('used'); af.innerHTML = '<p class="exp">（' + ABCD[i] + '）' + esc(qa.expo[i]) + '</p>'; if (!CL.on) gv(pick(['g13','g14','g15'])); return; }
    solved = true; judge(true, b); stopVoice(); b.classList.add('ok'); sfx('chime');
    af.innerHTML = '<div class="exp"><b>為什麼是（' + ABCD[qa.ans] + '）？</b>' + esc(qa.why) + othersHtml(qa.expo, qa.ans) + '</div>' +
      '<div class="ref"><b>講義上的參考答案</b><br>' + esc(qa.ref) + '</div>' +
      '<p class="tip">回到講義，用自己的話寫一遍：' + esc(qa.s34) + esc(qa.s56) + '</p>' +
      (isKid() && !CL.on ? '<p class="tip mtip">✉ 打開這道鎖以後，營地裡就能「寫信給子蘇老師」，說說你自己的想法。</p>' : '');
    nextBtn('打開這道鎖', advance).focus();
    if (!CL.on) { const pg = Math.random() < .55 ? gv(pick(['g09','g10','g11','g12'])) : Promise.resolve(true), tk = token; pg.then(() => { if (tk === token) gv('g07'); }); }
  });
}

/* ---------- 閱讀挑戰 ---------- */
const DP = {'簡': 1, '中': 2, '難': 3}, DL = {'簡': '簡單', '中': '中等', '難': '困難'};
const GP = (() => { const p = []; [5,4,4,3,1].forEach((c, r) => { for (let i = 0; i < c; i++) p.push([50 + (i - (c - 1) / 2) * 17.5, 30 + r * 16]); }); return p; })();
let SVGN = 0; // 每張圖用不同的 id，避免藏起來的畫面把同名漸層「借走」
function grapeSVG(k, fresh) {
  const gid = 'gq' + (++SVGN);
  return '<svg viewBox="0 0 100 112" role="img" aria-label="' + k + ' 顆葡萄"><defs><radialGradient id="' + gid + '" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#c7a3e0"/><stop offset=".55" stop-color="#7e5499"/><stop offset="1" stop-color="#4a2c63"/></radialGradient></defs>' +
    '<path d="M50 20 Q52 10 58 4" stroke="#6b4a2b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M53 12 Q66 2 78 10 Q66 20 53 12z" fill="#6c9a4a"/>' +
    GP.map((p, i) => i < k ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8.6" fill="url(#' + gid + ')"' + (fresh && i >= fresh[0] && i < fresh[1] ? ' class="gpop" style="animation-delay:' + (i - fresh[0]) * .12 + 's"' : '') + '/>' : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8.2" fill="rgba(255,255,255,.35)" stroke="rgba(126,84,153,.55)" stroke-width="1.2" stroke-dasharray="3 2"/>').join('') + '</svg>';
}
const MEDAL = {'金': ['#e8b84a', '#9c7416'], '銀': ['#d3d6dc', '#7d838c'], '銅': ['#d39a63', '#8a5527']};
function medalSVG(k, w) {
  const [a, b] = MEDAL[k];
  return '<svg viewBox="0 0 100 120" style="width:' + (w || 110) + 'px" role="img" aria-label="' + k + '牌閱讀徽章"><path d="M30 0h16l10 40H40zM54 0h16L60 40H44z" fill="#7e5499"/><circle cx="50" cy="76" r="38" fill="' + a + '" stroke="' + b + '" stroke-width="5"/><circle cx="50" cy="76" r="28" fill="none" stroke="' + b + '" stroke-width="1.5" stroke-dasharray="4 3"/><text x="50" y="72" text-anchor="middle" font-size="24" font-weight="700" fill="' + b + '">' + k + '</text><text x="50" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="' + b + '">閱讀徽章</text></svg>';
}
const badgeOf = g => g >= 17 ? '金' : g >= 13 ? '銀' : g >= 9 ? '銅' : '';
function startReading() {
  if (window.XDW && XDW.on(N)) { XDW.reading(N); return; }
  const n = N, c = CH[n - 1];
  if (!c.reading) return;
  P = {n, li: 5, reading: true, list: c.reading.map(q => ({t: 'rq', q})), i: 0, grapes: 0, first: []};
  show('play'); quiet();
  $('#playTitle').textContent = '第' + NUM[n - 1] + '回・閱讀挑戰';
  const st = $('#stage'); st.innerHTML = ''; st.style.backgroundImage = 'url(img/bg/' + n + '.webp)';
  st.insertAdjacentHTML('beforeend', '<img class="xm" src="img/xm_cheer.webp" alt="小沐" style="width:20%;left:12%;bottom:6%"><div class="vine" id="vine"></div>');
  drawVine(); renderTeams(); item();
}
function drawVine(fresh) { const v = $('#vine'); if (v) v.innerHTML = grapeSVG(P.grapes, fresh); }
const gridHtml = g => '<div class="gm"><b class="gh">' + esc(g.h) + '</b><div class="gmc">' + g.cols.map((c, ci) => (ci && g.mid ? '<div class="gmid">' + esc(g.mid) + '</div>' : '') + '<div class="gmcol"><b>' + esc(c.t) + '</b>' + c.it.map(x => '<span' + (x[0] === '*' ? ' class="hl"' : '') + '>' + esc(x.replace(/^\*/, '')) + '</span>').join('') + (c.end ? '<i>' + esc(c.end) + '</i>' : '') + '</div>').join('') + '</div></div>';
function matHtml(q) {
  return q.mat.map(m => m[0] === 't' ? '<p>' + esc(m[1]) + '</p>' : m[0] === 'w' ? '<p class="mw">' + esc(m[1]) + '</p>' : m[0] === 'n' ? '<p class="mn">' + esc(m[1]) + '</p>' : m[0] === 'g' ? gridHtml(m[1]) : '<img src="img/b/' + m[1] + '.webp" alt="小沐的手帳筆記">').join('');
}
function rRq(it, c, pn) {
  const q = it.q, pts = DP[q.d];
  pn.innerHTML = '<div class="rqh"><span class="lab">閱讀挑戰 ' + (P.i + 1) + '／' + P.list.length + '</span><span class="lv l' + pts + '">' + DL[q.d] + '　' + '●'.repeat(pts) + '</span></div>' +
    '<div class="mat" id="mat">' + matHtml(q) + '</div><p class="q">' + esc(q.q) + '</p><div class="opts">' + optHtml(q.opts) + '</div><div id="after"></div>';
  let first = true, solved = false;
  pn.querySelectorAll('.mat img').forEach(im => im.onclick = () => { const d = ov('<img class="tease" src="' + im.getAttribute('src') + '" alt=""><div class="row"><button class="btn" id="ovb">關閉</button></div>'); d.querySelector('#ovb').onclick = ovOff; });
  pn.querySelectorAll('.op').forEach(b => b.onclick = () => {
    if (solved) return;
    const i = +b.dataset.i, af = $('#after');
    if (P.first && P.first[P.i] == null) P.first[P.i] = i;
    if (i !== q.ans) { first = false; judge(false, b, pts); wrongFx(b); b.classList.add('used'); af.innerHTML = '<p class="exp">（' + ABCD[i] + '）' + esc(q.expo[i]) + '</p>'; if (!CL.on) gv(pick(['g13','g14','g15'])); return; }
    solved = true; judge(true, b, pts); stopVoice(); b.classList.add('ok');
    if (!CL.on && first) { const a = P.grapes; P.grapes += pts; drawVine([a, P.grapes]); sfx('clink'); bubble('xm', '長出 ' + pts + ' 顆葡萄！'); setTimeout(() => bubble(null), 1800); }
    else sfx('chime');
    const src = esc(q.src);
    $('#mat').querySelectorAll('p').forEach(p => { if (p.innerHTML.includes(src)) p.innerHTML = p.innerHTML.replace(src, '<mark>' + src + '</mark>'); });
    af.innerHTML = '<div class="exp"><b>為什麼是（' + ABCD[q.ans] + '）？</b>' + esc(q.why) + '<p class="srcl">原文依據：' + src + '</p>' + othersHtml(q.expo, q.ans) + '</div>';
    nextBtn(P.i < P.list.length - 1 ? '下一題' : '看看我的葡萄', advance).focus();
  });
}
function readingDone() {
  const n = P.n, g = P.grapes;
  if (CL.on) {
    const d = ov('<h2>第' + NUM[n - 1] + '回閱讀挑戰結束！</h2>' + scoreHtml() + '<div class="row"><button class="btn" id="ovb">回到營地</button></div>');
    sfx('clink'); d.querySelector('#ovb').onclick = () => { ovOff(); enterCamp(n); };
    return;
  }
  S.read = S.read || {};
  const prev = S.read[n] || 0; if (g > prev) S.read[n] = g; save();
  rec('read', n, {g, f: P.first || []});
  { const lv = {'金': 3, '銀': 2, '銅': 1}[badgeOf(g)] || 0; award(n, c => { if (lv > (c.rd || 0)) c.rd = lv; review(c, n); }, '閱讀挑戰'); }
  const bd = badgeOf(g);
  const d = ov('<div class="vine lg">' + grapeSVG(g) + '</div><h2>' + (bd ? '得到' + bd + '牌閱讀徽章！' : '你種出了 ' + g + ' 顆葡萄') + '</h2>' + (bd ? medalSVG(bd) : '') +
    '<p>這一串有 ' + g + '／17 顆葡萄' + (prev ? '，之前最高 ' + prev + ' 顆' : '') + '。' + (bd === '金' ? '' : '第一次就選對才會長葡萄，再挑戰一次吧！') + '</p>' +
    '<div class="row"><button class="btn ghost" id="again">再挑戰一次</button><button class="btn" id="ovb">回到營地</button></div>');
  sfx(bd ? 'stamp' : 'clink'); if (bd) gv(bd === '金' ? 'g11' : 'g12');
  d.querySelector('#again').onclick = () => { ovOff(); startReading(); };
  d.querySelector('#ovb').onclick = () => { ovOff(); enterCamp(n, () => {}); };
}

/* ---------- 一道鎖打開 ---------- */
function ov(html) { $('#ovc').innerHTML = html; $('#ov').classList.add('on'); return $('#ovc'); }
function ovOff() { $('#ov').classList.remove('on'); }
async function lockDone() {
  const n = P.n, li = P.li;
  if (P.final) return;
  if (P.reading) { readingDone(); return; }
  if (CL.on) {
    CL.locks[li] = true;
    const all = CL.locks.every(x => x) && !CL.gift;
    const d = ov('<img class="art" src="img/chest.webp" alt=""><h2>「' + LOCKS[li].name + '」這道鎖開了！</h2>' + scoreHtml() + '<div class="row"><button class="btn" id="ovb">' + (all ? '五道鎖都開了，打開寶盒！' : '回到寶盒') + '</button></div>');
    sfx('clink'); d.querySelector('#ovb').onclick = () => { if (all) classChest(); else { ovOff(); enterCamp(n); } };
    return;
  }
  /* 老師不用一道一道開：開了哪一道，就記哪一道 */
  let first;
  if (TCH) { const m = tlm(n); first = !(m >> li & 1); S.tl = S.tl || {}; S.tl[n] = m | 1 << li; S.locks[n] = pc(S.tl[n]); save(); }
  else { first = (S.locks[n] || 0) === li; if (first) { S.locks[n] = li + 1; save(); } }
  award(n, c => { c.lk = c.lk || {}; c.lk[li] = 1; if (kn(c.lk) >= 5) c.bx = 1; review(c, n); }, '打開' + '①②③④⑤'[li]);
  rec('lock', n, {li, first});
  const k = S.locks[n] || 0;
  const d = ov('<img class="art" src="img/bag.webp" alt="牧羊袋" style="width:min(40%,180px)"><h2>' + (first ? '一道鎖開了！' : '這道鎖又開了一次！') + '</h2><p>牧羊袋裡有 ' + Math.min(k, 5) + ' 顆光滑的石頭。</p><div class="bagline" style="justify-content:center;color:var(--ink)"><span class="sto">' + [0,1,2,3,4].map(i => '<span class="' + (lockOn(n, i) ? 'on' : '') + (i === li && first ? ' drop' : '') + '" style="width:30px;height:24px;background:' + (lockOn(n, i) ? 'radial-gradient(circle at 35% 30%,#f5f5f5,#8f8f8f 70%)' : '#e4d3ad') + ';border-radius:50%;display:inline-block"></span>').join('') + '</span></div><div class="row"><button class="btn" id="ovb">' + (k >= 5 && !S.done[n] ? '五顆到齊，打開寶盒！' : '回到寶盒') + '</button></div>');
  sfx('clink');
  if (first) gv('g16');
  d.querySelector('#ovb').onclick = () => { ovOff(); enterCamp(n, k >= 5 && !S.done[n] ? openChest : () => {}); };
}

/* ---------- 打開寶盒 ---------- */
async function openChest() {
  const n = N, c = CH[n - 1];
  let d = ov('<img class="art shake" id="oc" src="img/chest.webp" alt="寶盒"><h2>五顆石頭到齊了！</h2><p>寶盒在搖……</p>');
  sfx('clink'); await sleep(900);
  const img = d.querySelector('#oc'); img.src = 'img/chest_open.webp'; img.classList.remove('shake'); img.classList.add('glow', 'drop');
  d.querySelector('h2').textContent = '寶盒打開囉！'; d.querySelector('p').textContent = '裡面有一枚印章，還有一段音樂劇。';
  sfx('open'); await gv('g17');
  S.done[n] = true; S.unlock = GUEST ? 0 : n < 7 ? n + 1 : 8;
  if (!CL.on) { S.coin = S.coin || {}; (S.coin[n] = S.coin[n] || {}).d0 = dkey(); }
  save();
  rec('chest', n);
  d = ov('<div class="slam" style="width:min(60%,240px);margin:0 auto">' + stampSVG(n, true) + '</div><h2>第' + NUM[n - 1] + '回的寶貝：' + esc(c.treasure) + '</h2><p>新的字卡、人物和故事相簿，也一起收進口袋了。</p><div class="row"><button class="btn" id="gf">看看寶盒裡的禮物</button></div>');
  sfx('stamp'); gv('g18');
  d.querySelector('#gf').onclick = () => {
    const d2 = ov(giftHtml(n, true) + '<div class="row"><button class="btn" id="mv">看一段音樂劇</button><button class="btn ghost" id="sk">下回分解</button></div>');
    sfx('open');
    d2.querySelector('#mv').onclick = () => movie(n, () => tease(n));
    d2.querySelector('#sk').onclick = () => tease(n);
  };
}
function movie(n, then) {
  stopVoice(); bgm.pause();
  const d = ov('<h2>第' + NUM[n - 1] + '回音樂劇</h2><video id="vid" src="v/' + n + '.mp4" playsinline' + VA + '></video><div class="row"><button class="btn" id="vn">' + (then ? '下回分解' : '關閉') + '</button></div>');
  const v = d.querySelector('#vid'); player(v); v.muted = muted; v.play().catch(() => {});
  const go = () => { v.pause(); document.body.classList.remove('vlock'); if (!muted && bgmOn) bgm.play().catch(() => {}); then ? then() : ovOff(); };
  d.querySelector('#vn').onclick = go; v.onended = () => setTimeout(go, 400);
}
async function tease(n) {
  const c = CH[n - 1];
  /* 角色情境版的回尾：接著走到下一回（取糧令、過場） */
  const tl = !GUEST && !CL.on && n < 7 && window.XDW && XDW.hasTail && XDW.hasTail(n);
  const d = ov('<h2>' + (n < 7 ? '欲知後事如何……' : '故事說完了') + '</h2><img class="tease" src="img/b/' + c.tease + '.webp" alt=""><div class="lines">' + c.next.map(l => '<p class="' + (l.v === '小沐' ? 'mu' : '') + '">' + esc(l.t) + '</p>').join('') + '</div><div class="row"><button class="btn" id="tm">' + (GUEST ? '還想繼續玩' : tl ? '接著走 ›' : '回到地圖') + '</button></div>');
  d.querySelector('#tm').onclick = () => { if (GUEST) { stopVoice(); guestEnd(); } else { stopVoice(); ovOff(); if (!(tl && XDW.tail(n))) openMap(); } };
  let tk = null;
  for (const l of c.next) { if (tk !== null && tk !== token) break; const pl = say(cha(n, l.id), '', null); if (tk === null) tk = token; await pl; }
}

/* 體驗帳號玩完第一回：請爸爸媽媽聯絡報名 */
function guestEnd() {
  const d = ov('<img class="art" src="img/xm_cheer.webp" alt="小沐" style="width:min(30%,120px)"><h2>第一回的寶盒打開了！</h2>' +
    '<p>第二回到第七回要正式報名才能玩。大衛怎麼走進軍營、怎麼打倒巨人，都在後面的寶盒裡。</p><p>請爸爸媽媽加沐林的官方 LINE，跟子蘇老師聯絡。</p>' +
    '<div class="row"><a class="btn green" href="https://line.me/R/ti/p/@267ezyvn" target="_blank" rel="noopener">加沐林官方 LINE</a><button class="btn ghost" id="gmap">回到地圖</button></div>' +
    '<p class="mn">LINE ID：@267ezyvn・體驗帳號可以玩到 ' + esc(mtime(GUEST)) + '</p>');
  rec('signup', 1);
  d.querySelector('#gmap').onclick = () => { ovOff(); openMap(); };
}

/* ---------- 印章 ---------- */
const ICON = [
  '<rect x="86" y="58" width="28" height="86" rx="3"/><path d="M86 72h12M86 86h8M86 100h12M86 114h8M86 128h12"/><path d="M128 64v74M122 72l6-8 6 8M122 130l6 8 6-8"/>',
  '<rect x="60" y="76" width="80" height="56" rx="5"/><path d="M60 80l40 30 40-30"/>',
  '<circle cx="78" cy="104" r="17"/><circle cx="122" cy="104" r="17"/><path d="M95 102q5-6 10 0M61 100l-8-8M139 100l8-8"/>',
  '<path d="M80 140q-14-20-10-40l6-14q4-6 8 0v20M84 104V62q0-7 7-7t7 7v40M98 100V56q0-7 7-7t7 7v44M112 102V64q0-7 7-7t7 7v44q2 20-12 32z"/>',
  '<path d="M62 120q0-56 38-56t38 56M62 120h16v-16M138 120h-16v-16M100 64v58M84 96h32"/>',
  '<rect x="64" y="70" width="72" height="66" rx="6"/><text x="100" y="114" text-anchor="middle" font-size="27" font-weight="700" stroke="none" fill="currentColor">我靠</text>',
  '<ellipse cx="100" cy="112" rx="26" ry="20"/><path d="M100 74v-12M70 86l-9-8M130 86l9-8M60 112H48M140 112h12"/>'];
function stampSVG(n, on) {
  const c = CH[n - 1], col = on ? '#b8322a' : '#cbbd9f', id = 'rf' + n + (on ? 'a' : 'b') + (++SVGN);
  const t = c.treasure, fs = t.length > 5 ? 19 : 22;
  return '<svg viewBox="0 0 200 200" style="color:' + col + ';' + (on ? 'transform:rotate(-6deg)' : '') + '" role="img" aria-label="第' + NUM[n - 1] + '回印章：' + esc(t) + '"><defs><filter id="' + id + '"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="' + n + '"/><feDisplacementMap in="SourceGraphic" scale="' + (on ? 5 : 0) + '"/></filter></defs><g filter="url(#' + id + ')" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"' + (on ? '' : ' stroke-dasharray="7 7"') + '><circle cx="100" cy="100" r="92" stroke-width="7"/><circle cx="100" cy="100" r="80" stroke-width="2.5"/>' + (on ? ICON[n - 1] : '<text x="100" y="118" text-anchor="middle" font-size="54" stroke="none" fill="currentColor">' + NUM[n - 1] + '</text>') + '<text x="100" y="48" text-anchor="middle" font-size="20" font-weight="700" stroke="none" fill="currentColor">第' + NUM[n - 1] + '回</text><text x="100" y="168" text-anchor="middle" font-size="' + fs + '" font-weight="700" stroke="none" fill="currentColor">' + esc(on ? t : '還沒打開') + '</text></g></svg>';
}

/* ---------- 牧童的口袋 ---------- */
let pocketFrom = 'title', tab = 'stamp';
function openPocket(from) {
  pocketFrom = from === 'pocket' ? pocketFrom : from;
  show('pocket');
  const d = nGot();
  $('#pocketSum').textContent = d ? '已經蓋了 ' + d + ' 枚印章，收了 ' + allCards().length + ' 張字卡。' : '打開第一個寶盒，口袋就會開始裝東西。';
  renderTab();
  if (!S.seen.pocket && d) { S.seen.pocket = 1; save(); gv('g19'); }
}
$('#pocketBack').onclick = () => { if (pocketFrom === 'map') openMap(); else if (pocketFrom === 'camp') enterCamp(N, () => {}); else { renderTitle(); show('title'); } };
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.t; $('#tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); renderTab(); };
function allCards() {
  const m = new Map();
  CH.forEach(c => {
    if (!got(c.n)) return;
    const add = (ch_, mean) => {
      const s = c.sent.find(x => x.wy.includes(ch_));
      if (!m.has(ch_)) m.set(ch_, {c: ch_, list: []});
      m.get(ch_).list.push({n: c.n, mean, s: s ? s.wy : ''});
    };
    c.verbs.forEach(v => add(v[0], v[1]));
    c.quiz.filter(q => q.src === '猜一猜').slice(0, 2).forEach(q => { const k = q.q.match(/的「(.+?)」/); if (k && k[1].length === 1) add(k[1], q.opts[q.ans]); });
  });
  return [...m.values()];
}
function renderTab() {
  const pk = $('#pk');
  if (tab === 'coin') { pk.innerHTML = coinPage(); return; }
  if (tab === 'stamp') {
    pk.innerHTML = '<div class="stamps">' + CH.map(c => '<div class="stampc">' + stampSVG(c.n, got(c.n)) + '</div>').join('') + '</div>' + (gotFinal() ? '<p class="exp" style="text-align:center;font-size:18px">收成關完成：巨人倒下了！</p>' : '') +
      (isKid() ? '<h3 class="ptitle">小信差郵戳</h3><p class="mn" style="text-align:center">每一回寄出第一封信給子蘇老師，就會蓋上一枚。</p><div class="stamps posts">' + CH.map(c => '<div class="stampc">' + postSVG(c.n, !!(S.post || {})[c.n] && inCap(c.n)) + '</div>').join('') + '</div>' +
        '<h3 class="ptitle">同伴印章</h3><p class="mn" style="text-align:center">和朋友一起玩，湊齊五顆石頭，就會蓋上一枚。</p><div class="stamps posts">' + CH.map(c => '<div class="stampc">' + coopSVG(c.n, !!(S.coop || {})[c.n] && inCap(c.n)) + '</div>').join('') + '</div>' +
        '<h3 class="ptitle">對戰印章</h3><p class="mn" style="text-align:center">和朋友比賽，打倒自己的巨人，就會蓋上一枚；拿過第一名，印章上多一頂皇冠。</p><div class="stamps posts">' + CH.map(c => '<div class="stampc">' + duelSVG(c.n, !!(S.duel || {})[c.n] && inCap(c.n), !!(S.duelw || {})[c.n]) + '</div>').join('') + '</div>' : '');
  } else if (tab === 'card') {
    const cs = allCards();
    pk.innerHTML = cs.length ? '<div class="cards">' + cs.map((x, i) => '<button class="card" data-i="' + i + '"><span class="c">' + esc(x.c) + '</span><span class="m">' + esc(x.list[x.list.length - 1].mean) + '</span><span class="w">第' + x.list.map(l => NUM[l.n - 1]).join('、') + '回</span>' + (x.list.length > 1 ? '<span class="of">老朋友</span>' : '') + '<span class="s">' + x.list.map(l => '第' + NUM[l.n - 1] + '回：' + esc(l.mean) + '<br>' + esc(l.s)).join('<br>') + '</span></button>').join('') + '</div>' : '<p class="empty">打開寶盒，學過的文言字就會變成字卡收在這裡。</p>';
    pk.querySelectorAll('.card').forEach(b => b.onclick = () => b.classList.toggle('flip'));
  } else if (tab === 'dex') {
    const ks = Object.keys(STK).sort((a, b) => STK[a].n - STK[b].n);
    pk.innerHTML = '<div class="dex">' + ks.map(k => { const on = got(STK[k].n); return '<button class="dx ' + (on ? '' : 'lock') + '" data-k="' + k + '"><img src="img/s/' + k + '.webp" alt="" loading="lazy"><b>' + (on ? esc(STK[k].name) : '第' + NUM[STK[k].n - 1] + '回解鎖') + '</b></button>'; }).join('') + '</div>';
    pk.querySelectorAll('.dx').forEach(b => b.onclick = () => {
      const k = b.dataset.k, s = STK[k];
      if (!got(s.n)) { nope(b, S.done[s.n] ? '老師開放第' + NUM[s.n - 1] + '回以後，他就會回來。' : '打開第' + NUM[s.n - 1] + '回的寶盒，就會認識他。'); return; }
      const d = ov('<img class="art" src="img/s/' + k + '.webp" alt="" style="max-height:44dvh;width:auto"><h2>' + esc(s.name) + '</h2><p>' + esc(s.cap) + '</p><div class="row"><button class="btn" id="ovb">收好</button></div>');
      d.querySelector('#ovb').onclick = ovOff;
    });
  } else if (tab === 'gift') {
    pk.innerHTML = '<div class="dex">' + GIFT.map((g, i) => got(i + 1) ? '<button class="dx" data-g="' + (i + 1) + '"><img src="img/gift/g' + (i + 1) + '.webp" alt=""><b>' + esc(g.name) + '</b><span>' + esc(g.item) + '</span></button>' : '<div class="dx lock"><img src="img/gift/g' + (i + 1) + '.webp" alt=""><b>第' + NUM[i] + '回的禮物</b></div>').join('') + '</div>';
    pk.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const n = +b.dataset.g, d = ov(giftHtml(n, true) + '<div class="row"><button class="btn" id="ovb">收好</button></div>'); d.querySelector('#ovb').onclick = ovOff; });
  } else if (tab === 'grape') {
    pk.innerHTML = '<div class="grapes">' + CH.map(c => { const g = (S.read || {})[c.n] || 0, bd = badgeOf(g); return '<div class="gc"><b>第' + NUM[c.n - 1] + '回</b><div class="vine sm">' + grapeSVG(g) + '</div>' + (c.reading ? (g ? '<span>' + g + '／17 顆</span>' + (bd ? medalSVG(bd, 56) : '') : '<span>還沒挑戰</span>') : '<span>準備中</span>') + '</div>'; }).join('') + '</div><p class="mn" style="text-align:center">閱讀挑戰第一次就選對才會長葡萄：簡單一顆、中等兩顆、困難三顆。9 顆銅牌、13 顆銀牌、17 顆金牌。</p>';
  } else {
    pk.innerHTML = '<div class="album">' + CH.map(c => c.album.map(a => got(c.n) ? '<button data-a="' + a + '"><img src="img/b/' + a + '.webp" alt="第' + NUM[c.n - 1] + '回插圖" loading="lazy"></button>' : '<div class="lockp">第' + NUM[c.n - 1] + '回打開後解鎖</div>').join('')).join('') + '</div>';
    pk.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const d = ov('<img class="tease" src="img/b/' + b.dataset.a + '.webp" alt=""><div class="row"><button class="btn" id="ovb">關閉</button></div>'); d.querySelector('#ovb').onclick = ovOff; });
  }
}

/* ---------- 收成關 ---------- */
function startFinal() {
  const pool = [];
  CH.forEach(c => c.verbs.forEach(v => pool.push({c: v[0], m: v[1], n: c.n})));
  P = {n: 6, li: 3, final: true, hp: 5, i: 0, list: shuf(pool).slice(0, 12).map(x => ({t:'fq', x}))};
  N = 6;
  show('play'); quiet();
  $('#playTitle').textContent = '收成關・打倒巨人';
  stageBase(6, 'battle');
  const hp = document.createElement('div'); hp.className = 'hp'; hp.id = 'hp'; $('#stage').appendChild(hp); drawHp();
  $('#teamBar').innerHTML = '';
  (async () => {
    $('#panel').innerHTML = '<p class="q">巨人走下山谷了！用你一路收集的文言字迎戰他。每答對一題，大衛就甩一次機弦。</p>';
    pips();
    nextBtn('開始對決', () => item());
    const tk = token;
    /* 開場先接第七回的結尾：以利押把奶餅分給大衛（走路版第七回的 E31、D31） */
    const bro = window.XDW && XDW.line ? ['E31', 'D31'].map(id => XDW.line(7, id)) : [];
    if (bro.length && bro[0].text) {
      const dv = $('#dav'), gl = $('#gol'); dv.style.visibility = gl.style.visibility = 'hidden';
      const bs = spr('brothers_share', .5, .62, 'new');
      await say(bro[0].src, '以利押：' + bro[0].text, 'nar'); if (tk !== token) return;
      await say(bro[1].src, '大衛：' + bro[1].text, 'nar'); if (tk !== token) return;
      bs.remove(); dv.style.visibility = gl.style.visibility = ''; dv.classList.add('new'); gl.classList.add('new');
    }
    await gv('g22'); if (tk !== token) return;
    await say('a/f/004.mp3', G.final[0].t, 'go'); if (tk !== token) return;
    await say('a/f/011.mp3', G.final[1].t, 'nar'); if (tk !== token) return;
    item();
  })();
}
function drawHp() { const h = $('#hp'); if (h) h.innerHTML = [0,1,2,3,4].map(i => '<span class="' + (i < P.hp ? '' : 'off') + '"></span>').join(''); }
function rFinal(it, c, pn) {
  const x = it.x;
  const others = shuf([...new Set(CH.flatMap(cc => cc.verbs.map(v => v[1])).filter(m => m !== x.m))]).slice(0, 2);
  const opts = shuf([x.m, ...others]);
  pn.innerHTML = '<span class="lab">老朋友第' + NUM[x.n - 1] + '回</span><div class="big">' + esc(x.c) + '</div><p class="q" style="text-align:center">「' + esc(x.c) + '」在第' + NUM[x.n - 1] + '回，是什麼動作？</p><div class="opts three">' + opts.map(o => '<button class="op" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>';
  let solved = false;
  pn.querySelectorAll('.op').forEach(b => b.onclick = async () => {
    if (solved) return;
    if (b.dataset.o !== x.m) { wrongFx(b); b.classList.add('used'); stopVoice(); shot(false); gv(pick(['j03','j04'])); return; }
    solved = true; b.classList.add('ok'); stopVoice();
    await shot(true); P.hp--; drawHp();
    if (P.hp <= 0) { finalWin(); return; }
    await gv('j09');
    P.i++; if (P.i >= P.list.length) { P.list = P.list.concat(shuf(P.list).slice(0, 6)); } item();
  });
}
async function finalWin() {
  const g = $('#gol'); g.src = 'img/s/goliath_fallen.webp'; g.style.height = '30%'; g.classList.add('new');
  sfx('thud'); await gv('j10'); await gv('g23');
  S.final = true; save();
  rec('final', 0);
  winCard(true);
  setTimeout(() => { if ($('#ov').classList.contains('on') && $('#ovc #wct')) themeSong(() => winCard(), '略過片尾'); }, 3500);
}
function winCard(first) {
  const d = ov('<img class="art glow" src="img/chest_open.webp" alt=""><h2>咻——咚！巨人倒下了！</h2><p>七個寶盒都打開了，七回的文言字，你全都帶回家了。</p>' + (first ? '<p class="tip" id="wct">片尾：主題曲〈咻——咚〉馬上開始……</p>' : '') + '<div class="row"><button class="btn" id="ts2">♪ 再唱一次主題曲</button><button class="btn ghost" id="mv">再看一段音樂劇</button><button class="btn ghost" id="pk2">打開口袋</button></div>');
  d.querySelector('#ts2').onclick = () => themeSong(() => winCard());
  d.querySelector('#mv').onclick = () => movie(6, null);
  d.querySelector('#pk2').onclick = () => { ovOff(); openPocket('map'); };
}

/* ---------- 寶盒禮物與驚喜卡 ---------- */
const GIFT = [
  {name: '壓壓驚軟糖', item: '軟糖', why: '巨人天天罵陣，全軍嚇得發抖。吃一顆軟糖，壓壓驚！'},
  {name: '耶西的糧袋', item: '小餅乾和起司條', why: '和大衛帶去給哥哥們的餅和乳酪一樣。'},
  {name: '國王的賞賜', item: '金幣巧克力', why: '王說，打倒巨人的人，要賞他一大筆錢財。'},
  {name: '打倒獅子和熊', item: '小熊軟糖', why: '大衛說：獅子和熊，僕人都打死過。'},
  {name: '溪邊的五顆石頭', item: '石頭巧克力', why: '大衛在溪床挑了五顆又圓又光滑的石頭。'},
  {name: '咻——咚！', item: '彈力球', why: '一顆石頭甩出去，咚的一聲，巨人倒下來。'},
  {name: '水裡的光石', item: '夜光石', why: '伸手到水裡，撿起一顆會發光的石頭。'}];
const CARD = [
  {k: 'c1', name: '白開水一杯', w: 12, note: '清清涼涼，一口喝完！'},
  {k: 'c2', name: '衛生紙一包', w: 12, note: '擦擦汗，下次再抽一張更好的！'},
  {k: 'c3', name: '小餅乾', w: 22, note: '香香脆脆，一口一片！'},
  {k: 'c7', name: '棒棒冰', w: 22, note: '冰冰涼涼，一人一支！'},
  {k: 'c4', name: '曼陀珠一條', w: 15, note: '一顆接一顆，涼到頭頂！'},
  {k: 'c5', name: '精美小包裹', w: 12, note: '裡面是什麼？打開才知道！'},
  {k: 'c6', name: '麻古飲料一杯', w: 5, note: '最難抽的大獎！今天老師請喝飲料！'}];
const drawCard = () => { let r = Math.random() * CARD.reduce((a, c) => a + c.w, 0); for (const c of CARD) { r -= c.w; if (r < 0) return c; } return CARD[0]; };
const giftHtml = (n, home) => { const g = GIFT[n - 1]; return '<img class="art glow" src="img/gift/g' + n + '.webp" alt="' + esc(g.item) + '" style="width:min(56%,260px)"><h2>寶盒裡的禮物：' + esc(g.name) + '</h2><p>' + esc(g.why) + '</p><p class="giftnote">' + (home ? '上課時，老師發給你了嗎？' : '請老師發給每個人：' + esc(g.item)) + '</p>'; };
const LOGK = 'xd_class_log';
let LOG = []; try { LOG = JSON.parse(localStorage.getItem(LOGK)) || []; } catch (e) {}
const saveLog = () => { try { localStorage.setItem(LOGK, JSON.stringify(LOG)); } catch (e) {} };
function today() { const d = new Date(); return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
async function classChest() {
  const n = CL.n;
  let d = ov('<img class="art shake" id="oc" src="img/chest.webp" alt="寶盒"><h2>五道鎖都開了！</h2><p>全班一起數：三、二、一……</p>');
  sfx('clink'); await sleep(1300);
  const img = d.querySelector('#oc'); img.src = 'img/chest_open.webp'; img.classList.remove('shake'); img.classList.add('glow', 'drop');
  d.querySelector('h2').textContent = '寶盒打開囉！'; d.querySelector('p').textContent = '裡面有一枚印章，還有一份禮物。';
  sfx('open'); await gv('g17');
  d = ov('<div class="slam" style="width:min(50%,200px);margin:0 auto">' + stampSVG(n, true) + '</div><h2>第' + NUM[n - 1] + '回的寶貝：' + esc(CH[n - 1].treasure) + '</h2><div class="row"><button class="btn" id="gf">看看禮物</button></div>');
  sfx('stamp');
  d.querySelector('#gf').onclick = () => {
    CL.gift = true;
    const d2 = ov(giftHtml(n, false) + '<div class="row"><button class="btn ghost" id="mv">看一段音樂劇</button><button class="btn" id="ovb">回到營地</button></div>');
    sfx('open');
    d2.querySelector('#mv').onclick = () => movie(n, () => { ovOff(); enterCamp(n); });
    d2.querySelector('#ovb').onclick = () => { ovOff(); enterCamp(n); };
  };
}
function cardBack() { return '<div class="cback"><img src="img/chest.webp" alt=""><b>驚喜卡</b></div>'; }
function drawFor(who, done) {
  const d = ov('<h2>' + esc(who) + '，選一張驚喜卡！</h2><p class="mn">抽到的獎品，全隊每人一份。</p><div class="deck">' + [0,1,2,3,4,5,6].map(i => '<button class="cd" data-i="' + i + '" aria-label="第' + (i + 1) + '張卡"><span class="in"><span class="bk">' + cardBack() + '</span><span class="fr"></span></span></button>').join('') + '</div><div id="drawRes"></div>');
  sfx('tap');
  let taken = false;
  d.querySelectorAll('.cd').forEach(b => b.onclick = () => {
    if (taken) return; taken = true;
    const c = drawCard();
    b.querySelector('.fr').innerHTML = '<img src="img/card/' + c.k + '.webp" alt=""><b>' + esc(c.name) + '</b>';
    b.classList.add('flip'); d.querySelectorAll('.cd').forEach(x => { if (x !== b) x.classList.add('dim'); });
    sfx(c.w <= 8 ? 'open' : 'chime');
    setTimeout(() => {
      d.querySelector('#drawRes').innerHTML = '<h2>' + esc(c.name) + '</h2><p>' + esc(c.note) + '</p><p class="giftnote">' + esc(who) + '每人一份</p><div class="row"><button class="btn" id="dn">好！</button></div>';
      if (c.w <= 8) gv('g11');
      d.querySelector('#dn').onclick = () => done(c);
    }, 900);
  });
}
function endClass() {
  let head, drawers = [];
  if (CL.mode === 'all') { head = '<h2>全班一起打中巨人 ' + CL.cls + ' 次！</h2>'; if (CL.cls >= 8) drawers = ['全班']; }
  else { const [a, b] = CL.teams; const w = a.score === b.score ? null : a.score > b.score ? a : b; head = '<h2>' + (w ? '恭喜' + esc(w.name) + '！' : '兩隊平手！') + '</h2>'; drawers = w ? [w.name] : [a.name, b.name]; if (w) gv('g25'); }
  const st = Object.entries(CL.stats).sort((x, y) => y[1] - x[1]);
  const rec = {t: Date.now(), date: today(), n: CL.n, mode: CL.mode, teams: CL.teams.map(t => ({name: t.name, score: t.score, mem: t.mem})), cls: CL.cls, stats: CL.stats, gift: CL.gift ? GIFT[CL.n - 1].name : '', draws: []};
  const finish = () => { LOG.unshift(rec); saveLog(); if (window.XD) XD.classlog(rec); const d = ov('<h2>這堂課的紀錄存好了</h2>' + recHtml(rec) + '<div class="row"><button class="btn ghost" id="lg">看全部紀錄</button><button class="btn" id="ovb">回到封面</button></div>'); d.querySelector('#lg').onclick = () => openLog(); d.querySelector('#ovb').onclick = () => { ovOff(); CL.on = false; renderTitle(); show('title'); }; };
  const d = ov('<img class="art" src="img/s/goliath_fallen.webp" alt="倒下的巨人" style="width:min(70%,300px)">' + head + scoreHtml() +
    (st.length ? '<div class="who">' + st.map(x => '<span>' + esc(x[0]) + ' <b>' + x[1] + '</b></span>').join('') + '</div><p class="mn">每個名字後面，是他開鎖時答對的題數。</p>' : '') +
    (CL.mode === 'all' && !drawers.length ? '<p class="mn">打中巨人 8 次以上，全班就能抽驚喜卡。</p>' : '') +
    '<div class="row">' + (drawers.length ? '<button class="btn" id="dr">' + esc(drawers[0]) + '抽驚喜卡</button>' : '<button class="btn" id="dr">存紀錄</button>') + '</div>');
  sfx('thud');
  d.querySelector('#dr').onclick = () => {
    if (!drawers.length) { finish(); return; }
    let i = 0;
    const next = () => { if (i >= drawers.length) { finish(); return; } const who = drawers[i]; drawFor(who, c => { rec.draws.push({team: who, card: c.name}); i++; next(); }); };
    next();
  };
}
function recHtml(r) {
  const st = Object.entries(r.stats || {}).sort((x, y) => y[1] - x[1]);
  return '<div class="rec"><div class="rh"><b>' + esc(r.date) + '　第' + NUM[r.n - 1] + '回</b><span>' + (r.mode === 'all' ? '全班一起' : '兩隊輪流') + '</span></div>' +
    (r.mode === 'all' ? '<p>全班打中巨人 ' + r.cls + ' 次</p>' : '<p>' + r.teams.map(t => esc(t.name) + ' <b>' + t.score + '</b>' + (t.mem && t.mem.length ? '（' + t.mem.map(esc).join('、') + '）' : '')).join('　') + '</p>') +
    (st.length ? '<p class="mn">答對：' + st.map(x => esc(x[0]) + ' ' + x[1]).join('、') + '</p>' : '') +
    (r.gift ? '<p class="mn">寶盒禮物：' + esc(r.gift) + '</p>' : '') +
    (r.draws && r.draws.length ? '<p class="mn">驚喜卡：' + r.draws.map(x => esc(x.team) + '抽到' + esc(x.card)).join('；') + '</p>' : '') + '</div>';
}
function openLog() {
  const d = ov('<h2>課堂紀錄</h2><p class="mn">紀錄存在這台電腦上，可以一筆一筆刪，也可以全部清空。</p><div id="lgl"></div><div class="row"><button class="btn ghost" id="lgc">全部清空</button><button class="btn" id="ovb">關閉</button></div>');
  const draw = () => {
    d.querySelector('#lgl').innerHTML = LOG.length ? LOG.map((r, i) => '<div class="recw">' + recHtml(r) + '<button class="btn ghost del" data-i="' + i + '">刪除這筆</button></div>').join('') : '<p class="empty">還沒有紀錄。</p>';
    d.querySelectorAll('.del').forEach(b => b.onclick = () => {
      if (b.dataset.sure) { LOG.splice(+b.dataset.i, 1); saveLog(); draw(); }
      else { b.dataset.sure = 1; b.textContent = '再按一次確定刪除'; }
    });
  };
  draw();
  const c = d.querySelector('#lgc');
  c.onclick = () => { if (c.dataset.sure) { LOG = []; saveLog(); draw(); c.textContent = '全部清空'; delete c.dataset.sure; } else { c.dataset.sure = 1; c.textContent = '再按一次清空全部紀錄'; } };
  d.querySelector('#ovb').onclick = ovOff;
}

/* ---------- 課堂模式 ---------- */
const CL = {on: false, n: 1, mode: 'team', teams: [], locks: [false, false, false, false, false], side: -1, steal: false, none: false, q: 0, ptr: [0, 0], who: '', sWho: '', stats: {}, cls: 0, miss: 0};
let ROSTER = []; try { ROSTER = JSON.parse(localStorage.getItem('xd_roster')) || []; } catch (e) {}
const saveRoster = () => { try { localStorage.setItem('xd_roster', JSON.stringify(ROSTER)); } catch (e) {} };
let ORDER = null;
function split() {
  const here = ROSTER.filter(r => r.on).map(r => r.name);
  if (!ORDER || ORDER.length !== here.length || ORDER.some(x => !here.includes(x))) ORDER = here.slice();
  return [ORDER.filter((x, i) => i % 2 === 0), ORDER.filter((x, i) => i % 2 === 1)];
}
function classSetup() {
  let n = 1, mode = 'team', m = [0, 2];
  const d = ov('<h2>課堂模式</h2><div class="row" style="margin:4px 0 10px"><button class="btn" id="csSong">♪ 全班唱主題曲</button></div><p>老師只要點孩子說的答案，答對就自動加分。</p><div id="cs"></div><div class="row"><button class="btn ghost" id="cl">課堂紀錄</button><button class="btn ghost" id="cx">取消</button><button class="btn" id="cg">開始</button></div>');
  d.querySelector('#cl').onclick = () => openLog();
  d.querySelector('#csSong').onclick = () => themeSong(classSetup);
  const draw = () => {
    const [a, b] = split();
    d.querySelector('#cs').innerHTML =
      '<div class="field"><label>上哪一回？</label><div class="chs" id="cn">' + CH.map(c => '<button data-n="' + c.n + '" class="' + (c.n === n ? 'on' : '') + '">' + NUM[c.n - 1] + '</button>').join('') + '</div></div>' +
      '<div class="field"><label>玩法</label><div class="chs" id="cm"><button data-m="team" class="' + (mode === 'team' ? 'on' : '') + '">兩隊輪流答</button><button data-m="all" class="' + (mode === 'all' ? 'on' : '') + '">全班一起打巨人</button></div></div>' +
      '<div class="field"><label>今天的名單（點名字可以標成缺席；不輸入名字也能玩）</label><div class="nms">' + ROSTER.map((r, i) => '<span class="nm' + (r.on ? '' : ' off') + '"><button data-i="' + i + '">' + esc(r.name) + '</button><button class="x" data-x="' + i + '" aria-label="刪除' + esc(r.name) + '">×</button></span>').join('') + '</div>' +
      '<div class="addn"><input id="nn" placeholder="輸入名字" maxlength="8"><button class="btn ghost" id="na">加入</button></div></div>' +
      (mode === 'team' ? [0, 1].map(i => '<div class="field"><label>' + (i ? '乙' : '甲') + '隊' + ((i ? b : a).length ? '：' + (i ? b : a).map(esc).join('、') : '') + '</label><input id="tn' + i + '" value="' + esc(CL.teams[i] ? CL.teams[i].name : (i ? '牧杖隊' : '羊群隊')) + '" maxlength="8"><div class="mas" id="ms' + i + '">' + MASCOTS.map((k, j) => '<button data-j="' + j + '" class="' + (j === m[i] ? 'on' : '') + '" aria-label="' + esc(STK[k].name) + '"><img src="img/s/' + k + '.webp" alt=""></button>').join('') + '</div></div>').join('') +
        (a.length + b.length > 1 ? '<div class="row"><button class="btn ghost" id="rs">重新分隊</button></div>' : '') : '');
    const q = s => d.querySelector(s);
    q('#cn').onclick = e => { const x = e.target.closest('button'); if (x) { n = +x.dataset.n; draw(); } };
    q('#cm').onclick = e => { const x = e.target.closest('button'); if (x) { keepNames(); mode = x.dataset.m; draw(); } };
    d.querySelectorAll('.nm [data-i]').forEach(x => x.onclick = () => { keepNames(); ROSTER[+x.dataset.i].on = !ROSTER[+x.dataset.i].on; saveRoster(); draw(); });
    d.querySelectorAll('.nm [data-x]').forEach(x => x.onclick = () => { keepNames(); ROSTER.splice(+x.dataset.x, 1); saveRoster(); draw(); });
    const add = () => { const v = q('#nn').value.trim(); if (!v || ROSTER.some(r => r.name === v)) return; keepNames(); ROSTER.push({name: v, on: true}); saveRoster(); draw(); d.querySelector('#nn').focus(); };
    q('#na').onclick = add; q('#nn').onkeydown = e => { if (e.key === 'Enter') add(); };
    [0, 1].forEach(i => { const ms = q('#ms' + i); if (ms) ms.onclick = e => { const x = e.target.closest('button'); if (x) { keepNames(); m[i] = +x.dataset.j; draw(); } }; });
    if (q('#rs')) q('#rs').onclick = () => { keepNames(); ORDER = shuf(ROSTER.filter(r => r.on).map(r => r.name)); draw(); };
  };
  const keepNames = () => { [0, 1].forEach(i => { const x = d.querySelector('#tn' + i); if (x) { CL.teams[i] = CL.teams[i] || {}; CL.teams[i].name = x.value.trim(); } }); };
  draw();
  d.querySelector('#cx').onclick = ovOff;
  d.querySelector('#cg').onclick = () => {
    keepNames();
    const [a, b] = split();
    Object.assign(CL, {on: true, n, mode, gift: false, locks: [false, false, false, false, false], side: -1, steal: false, none: false, q: 0, ptr: [0, 0], stats: {}, cls: 0, miss: 0,
      teams: [0, 1].map(i => ({name: (CL.teams[i] && CL.teams[i].name) || (i ? '乙隊' : '甲隊'), m: MASCOTS[m[i]], score: 0, mem: i ? b : a}))});
    CQ.used = {}; cqLoad(n);
    ovOff(); enterCamp(n); gv('g24');
  };
}
function classTurn(it) {
  if (!CL.on || (P && P.final)) return;
  CL.steal = false; CL.none = false; CL.sWho = '';
  if (it.t === 'zy' || it.t === 'read') CL.side = -1;
  else if (CL.mode === 'all') CL.side = 2;
  else { const t = CL.q % 2; CL.q++; CL.side = t; const mem = CL.teams[t].mem; CL.who = mem.length ? mem[CL.ptr[t]++ % mem.length] : ''; }
  renderTeams();
}
function judge(ok, el, pts) {
  if (!CL.on || CL.side < 0 || CL.none || (P && P.final)) return;
  pts = pts || 1;
  if (CL.mode === 'all') {
    if (ok) { CL.cls += pts; CL.none = true; sfx('thud'); } else CL.miss++;
    renderTeams(); return;
  }
  if (ok) {
    const t = CL.steal ? 1 - CL.side : CL.side, who = CL.steal ? CL.sWho : CL.who;
    CL.teams[t].score += pts; if (who) CL.stats[who] = (CL.stats[who] || 0) + 1;
    CL.none = true; sfx('chime'); renderTeams(); return;
  }
  if (!CL.steal) { CL.steal = true; const o = 1 - CL.side, mem = CL.teams[o].mem; CL.sWho = mem.length ? mem[CL.ptr[o]++ % mem.length] : ''; }
  else { CL.none = true; CL.steal = false; CL.side = 3; }
  renderTeams();
}
function teamHtml(t, i, act) { return '<span class="team' + (act ? ' buzz' : '') + '"><img src="img/s/' + t.m + '.webp" alt="">' + esc(t.name) + '<b>' + t.score + '</b></span>'; }
function renderTeams() {
  const tb = $('#teamBar');
  if (!CL.on || (P && P.final)) { tb.innerHTML = ''; return; }
  let msg = '';
  if (CL.side === -1) msg = '全班一起大聲唸，老師點出正確讀音';
  else if (CL.side === 3) msg = '兩隊都沒答對，老師點出正確答案';
  else if (CL.mode === 'all') msg = '全班一起答';
  else if (CL.none) msg = '答對了！';
  else if (CL.steal) msg = '換' + esc(CL.teams[1 - CL.side].name) + (CL.sWho ? '・' + esc(CL.sWho) : '') + '搶救！';
  else msg = '這題：' + esc(CL.teams[CL.side].name) + (CL.who ? '・' + esc(CL.who) : '');
  if (CL.mode === 'all') tb.innerHTML = '<span class="team buzz"><img src="img/s/sling.webp" alt="">全班打中巨人<b>' + CL.cls + '</b></span><span class="turn">' + msg + '</span>';
  else {
    const act = CL.side < 0 || CL.side > 1 || CL.none ? -1 : CL.steal ? 1 - CL.side : CL.side;
    tb.innerHTML = teamHtml(CL.teams[0], 0, act === 0) + '<span class="turn">' + msg + '</span>' + teamHtml(CL.teams[1], 1, act === 1);
  }
}
function scoreHtml() {
  if (CL.mode === 'all') return '<div class="tb"><span class="team" style="color:var(--ink);background:var(--paper2)"><img src="img/s/sling.webp" alt="">全班打中巨人<b style="color:var(--orange)">' + CL.cls + '</b></span></div>';
  return '<div class="tb">' + CL.teams.map(t => '<span class="team" style="color:var(--ink);background:var(--paper2)"><img src="img/s/' + t.m + '.webp" alt="">' + esc(t.name) + '<b style="color:var(--orange)">' + t.score + '</b></span>').join('') + '</div>';
}
function renderClassBar() {
  $('#classBar').innerHTML = scoreHtml().replace('class="tb"', 'class="tb" style="background:rgba(251,243,224,.92);border-radius:999px"') + '<div class="row" style="display:flex;justify-content:center;margin-top:10px"><button class="btn" id="endc">結束本回' + (CL.mode === 'all' ? '' : '，看誰贏') + '</button></div>';
  $('#endc').onclick = endClass;
}
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) return;
  if ((e.key === ' ' || e.key === 'Enter') && $('#nextBtn') && cur === 'play' && !$('#ov').classList.contains('on')) { e.preventDefault(); $('#nextBtn').click(); }
  else if (e.key === 'Escape' && $('#ov').classList.contains('on') && $('#ovc').querySelector('#ovb')) $('#ovc').querySelector('#ovb').click();
});

/* ---------- 寫信給子蘇老師（信箱、聊天、即時小卡） ---------- */
const MAPI = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8788' : 'https://xd-mail.chaodilemma.workers.dev';
const MAXL = 300;
const ASK = {
  1: '如果你是山坡上的以色列士兵，一連好多天聽歌利亞罵陣，你心裡會想什麼？你會怎麼做？',
  2: '大衛天一亮就替爸爸送餅去。你有沒有幫家人跑腿、送東西的經驗？那時你心裡在想什麼？',
  3: '大衛只是多問了幾句，大哥就罵他來看熱鬧。如果你是大衛，被哥哥這樣說，你會怎麼回答？',
  4: '大衛靠放羊時打過獅子和熊，說服了國王。你有沒有哪一件以前做到的事，讓你現在比較敢試新的事？',
  5: '國王的盔甲再好，大衛也穿不動，最後用自己熟悉的石頭。你有沒有哪個方法或東西，是最適合你自己的？',
  6: '一顆石頭就讓巨人倒下來。你覺得大衛能贏，最重要的是什麼？為什麼？',
  7: '如果你也在紙上寫下一個你想打贏的「巨人」，你會寫什麼？'
};
const MB = {threads: {}, unread: 0, at: 0, open: -1};
function isKid() { return !!(window.XD && XD.me && XD.me.role === 's'); }
async function mcall(path, body) {
  const tok = isKid() ? XD.me.tok : (window.XD && XD.teacherTok && XD.teacherTok());
  const r = await fetch(MAPI + path, {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify(Object.assign({tok}, body || {}))});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.err || 'http' + r.status); e.status = r.status; throw e; }
  return j;
}
const canWrite = n => !n || !!S.done[n] || (S.locks[n] || 0) >= 5;
const canOpen = n => canWrite(n) || (MB.threads[n] || []).length > 0;
const unreadIn = n => (MB.threads[n] || []).filter(m => m.who === 't' && !m.seen).length;
const sentIn = n => (MB.threads[n] || []).filter(m => m.who === 's').length;
const placeName = n => n ? '第' + NUM[n - 1] + '回　' + CH[n - 1].title : '和子蘇老師聊天';
async function mailSync(force) {
  if (window.XD && XD.isTeacher()) { teacherDot(); return; }
  if (!isKid()) return;
  if (!force && Date.now() - MB.at < 60000) { mailDots(); return; }
  MB.at = Date.now();
  try { const r = await mcall('/mail/list'); MB.threads = r.threads || {}; MB.unread = r.unread || 0; } catch (e) { return; }
  mailDots(); liveThread(); toastCheck();
}
function mailDots() {
  document.querySelectorAll('.mdot').forEach(d => d.classList.toggle('on', MB.unread > 0));
  if (cur === 'camp') mailCamp();
}
async function teacherDot() {
  const a = $('#wAdmin'); if (!a) return;
  try {
    const r = await mcall('/t/mail/count');
    a.textContent = '老師後台' + (r.pending ? '・' + r.pending + ' 封信待回' : '');
    a.classList.toggle('hasm', r.pending > 0); a.classList.toggle('flagm', r.flag > 0);
  } catch (e) {}
}
function mailCamp() {
  const b = $('#mailBtn'); if (!b) return;
  if (CL.on || !isKid()) { b.hidden = true; return; }
  b.hidden = false;
  const ok = canOpen(N), u = unreadIn(N), k = sentIn(N);
  b.classList.toggle('lockm', !ok);
  b.innerHTML = ok ? (u ? '✉ 老師回信了！<i class="mdot on"></i>' : '✉ 寫信給子蘇老師' + (k ? '<small>已寄 ' + k + ' 封</small>' : '')) : '🔒 寫信給子蘇老師';
}
$('#mailBtn').onclick = () => {
  if (!canOpen(N)) { nope($('#mailBtn'), '打開「答一答」這道鎖，就能寫信給子蘇老師。'); return; }
  openLetter(N);
};
document.addEventListener('click', e => { if (e.target.closest('.mailb')) openMailbox(); });

/* 信件自己的一層視窗：不會蓋掉、也不會被遊戲的視窗蓋掉 */
const MOV = document.createElement('div'); MOV.className = 'ov mov'; MOV.innerHTML = '<div class="ovc"></div>'; document.body.appendChild(MOV);
const MOVC = MOV.firstChild;
function mov(html) { MOVC.innerHTML = html; MOV.classList.add('on'); return MOVC; }
function movOff() { MOV.classList.remove('on'); MB.open = -1; if (cur === 'camp') mailCamp(); }

function mailIntro(then) {
  if (S.seen.mail) { then(); return; }
  const d = mov('<img class="art" src="img/xm_happy.webp" alt="小沐" style="width:min(36%,150px)"><h2>這裡可以寫信給子蘇老師！</h2><p>用說的、用打的都可以。信寄出後，電腦小幫手小沐會先回你一句話，老師也會親自回信給你。老師有時候也會寫信來，信封亮紅點就是有新信。你的信不會公開，爸爸媽媽可以陪你一起看。</p><div class="row"><button class="btn" id="mok">我知道了</button></div>');
  d.querySelector('#mok').onclick = () => { S.seen.mail = 1; save(); then(); };
}
function openMailbox() {
  if (!isKid()) return;
  mailIntro(async () => {
    MB.open = -1;
    const draw = () => {
      const row = n => {
        const ok = canOpen(n), u = unreadIn(n), k = sentIn(n), has = (MB.threads[n] || []).length;
        const st = !ok ? '🔒 還沒開放' : u ? '老師寫信來了！' : k ? '已寄 ' + k + ' 封' : has ? '有老師的信' : (n ? '還沒寫信' : '隨時都能寫');
        return '<button class="mrow' + (ok ? '' : ' lockr') + (n ? '' : ' chat') + '" data-n="' + n + '"><span><b>' + (n ? '第' + NUM[n - 1] + '回' : '💬 和子蘇老師聊天') + '</b>' + (n ? '　' + esc(CH[n - 1].title) : '') + '</span><small>' + st + (u ? '<i class="mdot on"></i>' : '') + '</small></button>';
      };
      const d = mov('<h2>我的信箱</h2><p class="mn">想跟老師說什麼都可以寫在「和子蘇老師聊天」。每一回打開「答一答」那道鎖，也能寫那一回的信。</p><div class="mlist">' + [0].concat(CH.map(c => c.n)).map(row).join('') + '</div><div class="row"><button class="btn ghost" id="mx">關閉</button></div>');
      d.querySelector('#mx').onclick = movOff;
      d.querySelectorAll('.mrow').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (!canOpen(n)) { nope(b, '先打開第' + NUM[n - 1] + '回「答一答」這道鎖，才能寫這一回的信。'); return; } openLetter(n); });
    };
    draw(); await mailSync(true); if (MOV.classList.contains('on') && MOVC.querySelector('.mlist')) draw();
  });
}
const DK = n => 'xd_mdraft_' + (XD.me ? XD.me.sid : 0) + '_' + n;
const mtime = ts => { const d = new Date(ts); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function msgHtml(m, fresh) {
  const nw = fresh ? ' new' : '';
  if (m.who === 'x') return '<div class="mm x' + nw + '"><img src="img/xm_happy.webp" alt=""><div><small>小沐　' + mtime(m.ts) + '</small>' + esc(m.text) + '</div></div>';
  if (m.who === 't') return '<div class="mm t' + nw + '"><small>子蘇老師　' + mtime(m.ts) + '</small>' + esc(m.text) + '</div>';
  return '<div class="mm s' + nw + '"><small>我　' + mtime(m.ts) + '</small>' + esc(m.text) + '</div>';
}
function markSeen(n) {
  if (!unreadIn(n)) return;
  (MB.threads[n] || []).forEach(m => { if (m.who === 't') m.seen = 1; });
  MB.unread = Object.keys(MB.threads).reduce((a, k) => a + unreadIn(+k), 0);
  mailDots();
  mcall('/mail/seen', {n}).catch(() => {});
}
let shown = new Set();
function drawThread(n, fresh) {
  const th = MOVC.querySelector('.mth'); if (!th) return;
  const list = MB.threads[n] || [];
  th.hidden = !list.length;
  th.innerHTML = list.map(m => msgHtml(m, fresh ? fresh.has(m.id) : !shown.has(m.id) && shown.size > 0)).join('');
  list.forEach(m => shown.add(m.id));
  th.scrollTop = th.scrollHeight;
}
function liveThread() {
  const n = MB.open; if (n < 0 || !MOV.classList.contains('on') || !MOVC.querySelector('.mth')) return;
  const before = shown.size; drawThread(n);
  if (shown.size > before) { sfx('chime'); markSeen(n); }
}
function openLetter(n, fresh) {
  if (!isKid()) return;
  mailIntro(() => {
    stopVoice(); hideToast(); MB.open = n; shown = new Set();
    const k = sentIn(n);
    let saved = ''; try { saved = localStorage.getItem(DK(n)) || ''; } catch (e) {}
    const d = mov('<h2>' + (n ? '寫信給子蘇老師' : '💬 和子蘇老師聊天') + '</h2>' + (n ? '<p class="mn">' + esc(placeName(n)) + '</p><div class="mq"><b>這一回，老師想問你</b>' + esc(ASK[n]) + '</div>' : '<p class="mn">想說什麼、想問什麼都可以，老師在線上的時候，很快就會回你。</p>') +
      '<div class="mth" hidden></div>' +
      '<label class="mlab" for="mtx">' + (n ? (k ? '再寫一封給老師' : '寫下你的想法，也可以問老師問題') : '寫給老師') + '</label>' +
      '<textarea id="mtx" maxlength="' + MAXL + '" rows="' + (n ? 5 : 3) + '" placeholder="可以用打的；也可以點一下這裡，再按鍵盤上的🎤，用說的。"></textarea>' +
      '<div class="mcnt"><span>手機、平板：按鍵盤上的🎤就能用說的</span><span id="mcn">0／' + MAXL + '</span></div>' +
      '<p class="gmsg mmsg" id="mmsg" role="status"></p>' +
      '<div class="row"><button class="btn ghost" id="mx">先關起來</button><button class="btn" id="msend">寄出</button></div>');
    drawThread(n, fresh || new Set());
    const tx = d.querySelector('#mtx'), cn = d.querySelector('#mcn'), sb = d.querySelector('#msend'), mm = d.querySelector('#mmsg');
    tx.value = saved;
    const cnt = () => { const L = [...tx.value].length; cn.textContent = L + '／' + MAXL; cn.classList.toggle('over', L > MAXL); try { localStorage.setItem(DK(n), tx.value); } catch (e) {} };
    tx.oninput = cnt; cnt();
    d.querySelector('#mx').onclick = movOff;
    sb.onclick = async () => {
      const t = tx.value.trim();
      if (!t) { mm.textContent = '先寫幾個字再寄出喔。'; tx.focus(); return; }
      if ([...t].length > MAXL) { mm.textContent = '超過 ' + MAXL + ' 個字了，刪掉一些再寄。'; return; }
      sb.disabled = true; tx.disabled = true; mm.textContent = n ? '寄信中……小沐正在讀你的信。' : '寄信中……';
      let r;
      try { r = await mcall('/mail/send', {n, text: t}); }
      catch (e) {
        sb.disabled = false; tx.disabled = false;
        mm.textContent = e.status === 429 ? '今天寫了好多封信，明天再寫給老師吧。' : e.status === 401 ? '登入過期了，請重新打開小寶盒。' : '信沒寄出去，請檢查網路再試一次。你寫的字還留著。';
        return;
      }
      try { localStorage.removeItem(DK(n)); } catch (e) {}
      MB.threads[n] = (MB.threads[n] || []).concat(r.msgs || []);
      sfx('chime'); rec('mail', n, {len: [...t].length});
      if (n) award(n, c => { c.pt = 1; }, '寫信給子蘇老師');
      const ids = new Set((r.msgs || []).map(m => m.id)), xm = (r.msgs || []).find(m => m.who === 'x');
      if (n && r.first && !(S.post || {})[n]) {
        S.post = S.post || {}; S.post[n] = 1; save();
        const d2 = mov('<div class="slam" style="width:min(50%,200px);margin:0 auto">' + postSVG(n, true) + '</div><h2>信寄出去了！</h2><p>第' + NUM[n - 1] + '回的「小信差郵戳」收進口袋了。</p>' +
          (xm ? '<div class="mth">' + msgHtml(xm, true) + '</div>' : '<p>子蘇老師會親自回信給你喔！</p>') +
          '<p class="mn">老師回信的時候，信封會亮紅點。</p><div class="row"><button class="btn ghost" id="mv">看我的信</button><button class="btn" id="mok">好</button></div>');
        sfx('stamp'); MB.open = -1;
        d2.querySelector('#mv').onclick = () => openLetter(n, ids);
        d2.querySelector('#mok').onclick = movOff;
      } else {
        openLetter(n, ids);
        const m2 = $('#mmsg'); if (m2) m2.textContent = n ? '信寄出去了！子蘇老師會回信給你。' : '寄出去了！';
      }
    };
    markSeen(n);
  });
}

/* 遊戲中老師傳訊息：畫面上方滑出小卡，不打斷正在作答的題目 */
const TK = () => 'xd_mtoast_' + (XD.me ? XD.me.sid : 0);
const toast = document.createElement('div'); toast.id = 'mtoast'; document.body.appendChild(toast);
function hideToast() { toast.classList.remove('on'); }
function toastCheck() {
  if (!isKid()) return;
  let last = 0; try { last = +localStorage.getItem(TK()) || 0; } catch (e) {}
  const news = [];
  Object.keys(MB.threads).forEach(k => (MB.threads[k] || []).forEach(m => { if (m.who === 't' && !m.seen && m.id > last) news.push(Object.assign({n: +k}, m)); }));
  if (!news.length) return;
  news.sort((a, b) => a.id - b.id);
  const m = news[news.length - 1];
  try { localStorage.setItem(TK(), String(m.id)); } catch (e) {}
  if (MOV.classList.contains('on') && MB.open === m.n) return;
  const t = [...m.text.replace(/\s+/g, ' ')];
  toast.innerHTML = '<div class="tt"><b>✉ 子蘇老師傳來' + (news.length > 1 ? ' ' + news.length + ' 則' : '一則') + '訊息</b><span>' + esc(t.slice(0, 34).join('') + (t.length > 34 ? '……' : '')) + '</span></div><button class="go">看信</button><button class="x" aria-label="等一下再看">等一下</button>';
  toast.querySelector('.go').onclick = () => { hideToast(); openLetter(m.n); };
  toast.querySelector('.x').onclick = hideToast;
  toast.classList.add('on'); sfx('chime');
  clearTimeout(toast._t); toast._t = setTimeout(hideToast, 15000);
}
function postSVG(n, on) {
  const col = on ? '#2f6d9a' : '#cbbd9f';
  return '<svg viewBox="0 0 200 200" style="color:' + col + ';' + (on ? 'transform:rotate(5deg)' : '') + '" role="img" aria-label="第' + NUM[n - 1] + '回小信差郵戳' + (on ? '' : '（還沒寄信）') + '"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"' + (on ? '' : ' stroke-dasharray="7 7"') + '><rect x="12" y="12" width="176" height="176" rx="28" stroke-width="7"/><rect x="26" y="26" width="148" height="148" rx="18" stroke-width="2.5"/>' +
    (on ? '<rect x="60" y="70" width="80" height="54" rx="5"/><path d="M60 74l40 30 40-30"/><path d="M36 140q12-7 24 0t24 0 24 0 24 0 24 0" stroke-width="3"/>' : '<text x="100" y="122" text-anchor="middle" font-size="50" stroke="none" fill="currentColor">' + NUM[n - 1] + '</text>') +
    '<text x="100" y="54" text-anchor="middle" font-size="20" font-weight="700" stroke="none" fill="currentColor">第' + NUM[n - 1] + '回</text><text x="100" y="170" text-anchor="middle" font-size="21" font-weight="700" stroke="none" fill="currentColor">' + (on ? '小信差' : '還沒寄信') + '</text></g></svg>';
}
/* 孩子：遊戲開著時每 20 秒看一次新訊息；信件視窗開著時每 8 秒 */
let mtick = 0;
setInterval(() => { if (!isKid() || document.visibilityState !== 'visible') return; mtick++; if ((MB.open >= 0 && mtick % 2 === 0) || mtick % 5 === 0) mailSync(true); }, 4000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') mailSync(true); });
window.XDMail = {sync: mailSync, mcall, ASK};

/* ---------- 和朋友一起玩：房間、合作開寶盒、聊天 ---------- */
const RAPI = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8789' : 'https://xd-room.chaodilemma.workers.dev';
const RQ = ['我知道！', '等我一下', '好難喔', '加油！', '換你了', '再想想看', '謝謝！'];
const REMO = ['👍', '😂', '😮', '🎉', '❤️', '🤔', '👏', '😅'];
const RM = {code: '', ver: -1, since: 0, st: null, mem: [], host: 0, n: 1, timer: 0, busy: false, loaded: false, awarded: '', fresh: '', sig: '', qi: -1, net: 0};
const meSid = () => (window.XD && XD.me ? XD.me.sid : 0);
const isPlayer = () => !!(window.XD && XD.me && XD.me.role === 's');
const RK = () => 'xd_room_' + meSid();
async function rcall(path, body) {
  const tok = window.XD && XD.me ? (XD.me.role === 't' ? XD.teacherTok() : XD.me.tok) : '';
  const r = await fetch(RAPI + path, {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify(Object.assign({tok}, body || {}))});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.err || 'http' + r.status); e.status = r.status; e.code = j.err; throw e; }
  return j;
}
/* 體驗帳號：登入後問一次伺服器，記在這台裝置，下次打開就不會先閃出完整的遊戲 */
async function guestCheck() {
  if (!isPlayer()) return;
  try {
    const r = await rcall('/room/me'), g = r.guest ? r.exp : 0;
    if (g !== GUEST) { GUEST = g; try { localStorage.setItem('xd_guest_' + meSid(), String(g)); } catch (e) {} renderTitle(); }
    helpAuto();
  } catch (e) {}
}
const hhmm = ts => { const d = new Date(ts); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
$('#goRoom').onclick = () => { music('M0'); roomHome(); };

function roomHome() {
  if (!isPlayer()) return;
  stopVoice();
  let saved = ''; try { saved = localStorage.getItem(RK()) || ''; } catch (e) {}
  const opens = CH.filter(c => isOpen(c.n)), later = laterGet().filter(v => v.code !== saved);
  const d = ov('<img class="art" src="img/xm_cheer.webp" alt="小沐" style="width:min(30%,120px)"><h2>和朋友一起玩</h2>' +
    '<p>兩到六個人一起玩：合作開寶盒、一起看讀一讀搶答，或比賽打巨人。</p>' +
    (saved ? '<div class="row"><button class="btn green" id="rback">回到房間 ' + esc(saved) + '</button></div>' : '') +
    (later.length ? '<h3 class="ptitle">朋友的邀請</h3><div class="rlater">' + later.map((v, i) => '<button class="btn green" data-i="' + i + '">進' + esc(v.fname) + '的房間<small>' + esc(invPlace(v)) + '・房號 ' + esc(v.code) + '</small></button>').join('') + '</div>' : '') +
    (GUEST ? '' : '<h3 class="ptitle">開一個房間</h3><div class="rmodes"><button class="rmodeb on" data-m="coop">🧺 合作開寶盒<small>輪流答題，湊齊五顆石頭</small></button><button class="rmodeb" data-m="read">📖 陪讀搶答<small>一起看讀一讀，每段看完搶答</small></button><button class="rmodeb" data-m="duel">⚔️ 對戰打巨人<small>各打各的巨人，先打倒的贏</small></button></div><p class="mn">再選一回，開好以後把房號告訴朋友。</p><div class="rpick">' + opens.map(c => '<button class="btn ghost" data-n="' + c.n + '">第' + NUM[c.n - 1] + '回</button>').join('') + '</div>') +
    '<h3 class="ptitle">進朋友的房間</h3><div class="gform"><input id="rcode" inputmode="numeric" maxlength="4" placeholder="房號" autocomplete="off" aria-label="房號"><button class="btn" id="rjoin">進去</button></div>' +
    '<p class="rmsg" id="rmsg" role="status"></p>' +
    (GUEST ? '' : '<p class="mn">朋友還沒有帳號？請爸爸媽媽跟子蘇老師要一個「體驗帳號」，可以玩一天。</p>') +
    '<div class="row"><button class="btn ghost" id="ovb">關閉</button></div>');
  const msg = d.querySelector('#rmsg'), inp = d.querySelector('#rcode');
  const err = e => e.code === 'noroom' ? '找不到這個房間，房號再看一次。' : e.code === 'guest' ? '體驗帳號只能進邀請你的朋友開的房間。' : e.code === 'full' ? '這個房間已經坐滿六個人了。' : e.status === 401 ? '登入過期了，請重新打開小寶盒。' : '連不上網路，請再試一次。';
  d.querySelector('#ovb').onclick = ovOff;
  let mode = 'coop';
  d.querySelectorAll('.rmodeb').forEach(b => b.onclick = () => { mode = b.dataset.m; d.querySelectorAll('.rmodeb').forEach(x => x.classList.toggle('on', x === b)); });
  d.querySelectorAll('.rpick button').forEach(b => b.onclick = async () => {
    d.querySelectorAll('.rpick button').forEach(x => { x.disabled = true; });
    msg.textContent = '開房間中……';
    try { const r = await rcall('/room/create', {n: +b.dataset.n, mode}); enterRoom(r.code); }
    catch (e) { msg.textContent = err(e); d.querySelectorAll('.rpick button').forEach(x => { x.disabled = false; }); }
  });
  const join = async code => {
    code = String(code || '').replace(/\D/g, '');
    if (code.length !== 4) { msg.textContent = '房號是四個數字。'; inp.focus(); return; }
    msg.textContent = '找房間中……';
    try { await rcall('/room/join', {code}); enterRoom(code); }
    catch (e) { msg.textContent = err(e); if (code === saved) { try { localStorage.removeItem(RK()); } catch (x) {} } }
  };
  d.querySelector('#rjoin').onclick = () => join(inp.value);
  inp.onkeydown = e => { if (e.key === 'Enter') join(inp.value); };
  const rb = d.querySelector('#rback'); if (rb) rb.onclick = () => join(saved);
  d.querySelectorAll('.rlater button').forEach(b => b.onclick = () => { b.disabled = true; msg.textContent = '找房間中……'; invAccept(later[+b.dataset.i], (t, e) => { msg.textContent = t; if (e && e.code === 'noroom') b.remove(); else b.disabled = false; }); });
}

function enterRoom(code) {
  ovOff(); quiet();
  Object.assign(RM, {code, ver: -1, since: 0, st: null, mem: [], loaded: false, sig: '', qi: -1, ticks: 0, vseg: 0, vmax: 0});
  try { localStorage.setItem(RK(), code); } catch (e) {}
  show('room');
  $('#roomTitle').textContent = '房號 ' + code;
  $('#rlog').innerHTML = '';
  $('#rpanel').innerHTML = '<p class="mn">進房間中……</p>';
  $('#rmem').innerHTML = ''; stones(0);
  $('#rinvb').hidden = !!GUEST;
  quickBar();
  roomPoll();
  clearInterval(RM.timer); RM.timer = setInterval(roomPoll, 1200);
}
function roomStop() { vReset(); clearInterval(RM.timer); RM.timer = 0; RM.code = ''; RV.pause(); }
function roomGone(t) {
  roomStop(); try { localStorage.removeItem(RK()); } catch (e) {}
  const d = ov('<h2>' + esc(t) + '</h2><p>想再一起玩，就重新開一個房間吧。</p><div class="row"><button class="btn" id="ovb">回到封面</button></div>');
  d.querySelector('#ovb').onclick = () => { ovOff(); renderTitle(); show('title'); };
}
$('#roomBack').onclick = async () => {
  if (!confirm('要離開這個房間嗎？')) return;
  const code = RM.code; roomStop();
  try { localStorage.removeItem(RK()); } catch (e) {}
  rcall('/room/leave', {code}).catch(() => {});
  renderTitle(); show('title');
};
async function roomPoll() {
  if (cur !== 'room' || !RM.code || RM.busy || document.visibilityState !== 'visible') return;
  RM.busy = true;
  const code = RM.code;
  let r;
  const t1 = Date.now();
  try { r = await rcall('/room/poll', {code, ver: RM.ver, since: RM.since}); }
  catch (e) {
    RM.busy = false; if (code !== RM.code) return;
    if (e.status === 404) roomGone('這個房間已經關了。');
    else if (e.status === 403) roomGone('你已經不在這個房間了。');
    else if (e.status === 401) roomGone('登入過期了，請重新打開小寶盒。');
    else { RM.net++; if (RM.net === 3) $('#rnet').hidden = false; }
    return;
  }
  RM.busy = false; if (code !== RM.code) return;
  if (r.now) { const o = r.now - (t1 + Date.now()) / 2; RM.off = RM.offOk ? RM.off * .7 + o * .3 : o; RM.offOk = 1; }
  RM.net = 0; $('#rnet').hidden = true;
  if (r.closed) { roomGone('這個房間已經關了。'); return; }
  RM.mem = r.mem; RM.host = r.host;
  VC.on = !!r.voice; VC.talk = r.talk || null; vRender();
  if (RM.n !== r.n || !RM.loaded) { RM.n = r.n; $('#room').style.backgroundImage = 'url(img/bg/' + r.n + '.webp)'; $('#roomTitle').textContent = '第' + NUM[r.n - 1] + '回・房號 ' + code; }
  if (r.st) { const old = RM.st; RM.st = r.st; RM.ver = r.ver; if (RM.loaded) stateFx(old, r.st); }
  if (r.msgs.length) { RM.since = r.msgs[r.msgs.length - 1].id; r.msgs.forEach(addMsg); }
  RM.loaded = true;
  renderMembers();
  const st = RM.st || {}, t = (st.order || [])[st.turn], tm = RM.mem.find(m => m.sid === t);
  const hm = RM.mem.find(m => m.sid === RM.host);
  const sig = RM.ver + '|' + (st.phase === 'lobby' || st.phase === 'done' || st.mode === 'duel' ? RM.mem.map(m => m.sid + ':' + m.on).join(',') + RM.host : st.mode === 'read' ? RM.host + ':' + (hm ? hm.on : 'x') : (tm ? tm.on : 'x'));
  if (sig !== RM.sig) { RM.sig = sig; renderRoom(); }
}
const memName = sid => { const m = RM.mem.find(x => x.sid === sid && x.role !== 't'); return m ? m.name : '朋友'; };
function renderMembers() {
  const st = RM.st || {}, turn = st.mode === 'coop' && st.phase === 'play' && !st.reveal ? (st.order || [])[st.turn] : -1, rd = st.mode === 'read' && st.score;
  const dl = st.mode === 'duel' && st.phase !== 'lobby' && st.pl;
  const el = $('#rmem');
  const html = RM.mem.filter(m => m.role !== 't').map(m => '<span class="rmc' + (m.on ? '' : ' off') + (m.sid === turn ? ' turn' : '') + (m.sid === meSid() ? ' me' : '') + '" data-sid="' + m.sid + '"><i></i>' + esc(m.name) + (m.sid === RM.host ? '<small>房主</small>' : '') + (rd ? '<b class="rsc">' + (st.score[m.sid] || 0) + '</b>' : '') + (dl && st.pl[m.sid] ? '<b class="rsc">' + st.pl[m.sid].ok + '</b>' : '') + '</span>').join('');
  if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
}
function stones(k, lab) {
  $('#rstones').innerHTML = '<span class="rsl">' + (lab || '牧羊袋') + '</span>' + [0, 1, 2, 3, 4].map(i => '<span class="rst' + (i < k ? ' on' : '') + '"></span>').join('');
}
/* 題目：每個人手上的題庫都一樣，房間裡只傳「第幾題」 */
function rqOf(ref) {
  const c = CH[RM.n - 1];
  if (ref.t === 'z') { const q = c.quiz[ref.i]; return {kind: '巨人出題', head: q.src, q: q.q, opts: q.opts, ans: q.ans, expo: q.expo, why: q.expo ? q.expo[q.ans] : q.exp}; }
  if (ref.t === 'a') { const q = c.qa; return {kind: '答一答', q: q.q.replace(/（\d+字以內）/, ''), opts: q.opts, ans: q.ans, expo: q.expo, why: q.why}; }
  const q = c.reading[ref.i]; return {kind: '閱讀挑戰', mat: matHtml(q), q: q.q, opts: q.opts, ans: q.ans, expo: q.expo, why: q.why, src: q.src};
}
function buildQs(n) {
  const c = CH[n - 1];
  const z = shuf((c.quiz || []).map((q, i) => ({t: 'z', i}))).slice(0, 4);
  const r = shuf((c.reading || []).map((q, i) => ({t: 'r', i}))).slice(0, 4);
  return shuf(z.concat(c.qa ? [{t: 'a', i: 0}] : [], r));
}
async function act(body) {
  try { const r = await rcall('/room/act', Object.assign({code: RM.code, ver: RM.ver}, body)); if (r.st) { const old = RM.st; RM.st = r.st; RM.ver = r.ver; stateFx(old, r.st); RM.sig = ''; renderMembers(); renderRoom(); } return true; }
  catch (e) { RM.sig = ''; roomPoll(); return false; }
}
function renderRoom() {
  const st = RM.st, pn = $('#rpanel');
  if (!st) return;
  const players = RM.mem.filter(m => m.role !== 't'), host = RM.host === meSid(), rdm = st.mode === 'read', dlm = st.mode === 'duel';
  if (rdm) $('#rstones').innerHTML = '<span class="rsl">全房答對</span><b class="rgot">' + (st.got || 0) + '／' + (st.asked || 0) + '</b>';
  else if (dlm) stones(st.phase === 'lobby' || !st.pl || !st.pl[meSid()] ? 0 : st.pl[meSid()].ok, '打中巨人');
  else stones(st.phase === 'lobby' ? 0 : st.stones || 0);
  $('#rquick').classList.toggle('rplay', !rdm && !dlm && st.phase === 'play' && !st.reveal);
  if (st.phase === 'lobby') {
    const rdy = (st.ready || []).map(s => esc(memName(s)));
    pn.innerHTML = '<h2 class="rh">等朋友進來</h2><p class="rmode">' + (rdm ? '📖 陪讀搶答：一起看讀一讀影片，每段看完搶答' : dlm ? '⚔️ 對戰打巨人：每人一個巨人，答對甩一顆石頭，先打倒的贏' : '🧺 合作開寶盒：輪流答題，湊齊五顆石頭') + '</p><div class="rcode">房號<b>' + esc(RM.code) + '</b></div>' +
      (rdm ? '<div class="rrow"><button class="btn' + (RM.unlocked ? ' ghost' : '') + '" id="rready">' + (RM.unlocked ? '✓ 聲音打開了' : '🔊 我準備好了') + '</button></div><p class="mn">每個人先按「我準備好了」，影片才會有聲音。' + (rdy.length ? '準備好了：' + rdy.join('、') : '') + '</p>' : '') +
      (GUEST ? '<p>朋友到齊以後，房主會按「開始」。</p>' : '<div class="rrow"><button class="btn green" id="rinvite">👋 邀請正在玩的朋友</button></div><p>點朋友的名字，他的遊戲就會跳出邀請；沒在玩的朋友，就把房號告訴他，請他按「和朋友一起玩」輸入房號。</p>') +
      '<p class="mn">現在有 ' + players.length + ' 個人：' + players.map(m => esc(m.name)).join('、') + '</p>' +
      (host ? '<div class="nav"><button class="btn" id="rgo"' + (players.length < 2 ? ' disabled' : '') + '>開始！</button></div>' + (players.length < 2 ? '<p class="mn" style="text-align:right">至少要兩個人才能開始。</p>' : '') : '<p class="rwait">等 ' + esc(memName(RM.host)) + ' 按「開始」……</p>');
    const g = pn.querySelector('#rgo'); if (g) g.onclick = () => { g.disabled = true; if (rdm && !RM.unlocked) rvUnlock(); act(rdm ? {act: 'start', segs: STORY[RM.n]} : {act: 'start', qs: buildQs(RM.n)}); };
    const iv = pn.querySelector('#rinvite'); if (iv) iv.onclick = inviteOpen;
    const rr = pn.querySelector('#rready'); if (rr) rr.onclick = () => { rvUnlock(); act({act: 'ready'}); RM.sig = ''; renderRoom(); };
    if (rdm) { RVB.classList.add('hide'); pn.appendChild(RVB); }
    RM.qi = -1; return;
  }
  if (rdm) { if (st.phase === 'done') readDone(st, pn); else renderRead(st, pn); return; }
  if (dlm) { if (st.phase === 'done') duelDone(st, pn); else renderDuel(st, pn); return; }
  if (st.phase === 'done') { roomDone(st, pn, host); RM.qi = -1; return; }
  const ref = st.qs[st.qi], q = rqOf(ref), turn = st.order[st.turn], mine = turn === meSid() && !st.reveal;
  const keep = RM.qi === st.qi ? pn.scrollTop : 0; RM.qi = st.qi;
  const tm = RM.mem.find(m => m.sid === turn);
  const hist = (st.hist || []).map(h => h.pick < 0 ? '<p class="exp">' + esc(memName(h.sid)) + '沒有作答，換下一位。</p>' : h.ok ? '' : '<p class="exp"><b>' + esc(memName(h.sid)) + '選了（' + ABCD[h.pick] + '）</b>　' + esc(q.expo && q.expo[h.pick] || '不是這一個。') + '</p>').join('');
  let head;
  if (st.reveal) head = st.res && st.res.ok ? '<p class="rturn ok">' + esc(memName(st.res.sid)) + '答對了！牧羊袋多一顆石頭。</p>' : '<p class="rturn">這一題大家都試過了，看看答案吧。</p>';
  else if (mine) head = '<p class="rturn me">' + ((st.tried || []).length ? '換你來救援！' : '輪到你了！') + '</p>';
  else head = '<p class="rturn">' + ((st.tried || []).length ? '換 ' : '輪到 ') + esc(memName(turn)) + (st.tried.length ? ' 來救援' : ' 作答') + '，你可以在旁邊出主意。</p>';
  pn.innerHTML = '<div class="rqh"><span class="lab">第 ' + (st.qi + 1) + ' 題・' + q.kind + (q.head && q.head !== q.kind ? '・' + esc(q.head) : '') + '</span><small>' + (st.qi + 1) + '／' + st.qs.length + '</small></div>' + head +
    (q.mat ? '<div class="mat">' + q.mat + '</div>' : '') +
    '<p class="q">' + esc(q.q) + '</p><div class="opts">' + q.opts.map((o, i) => {
      const bad = (st.wrong || []).includes(i), ok = st.reveal && i === q.ans;
      return '<button class="op' + (bad ? ' used rbad' : '') + (ok ? ' ok' : '') + '" data-i="' + i + '"' + (mine && !bad ? '' : ' disabled') + '>（' + ABCD[i] + '）' + esc(o) + '</button>';
    }).join('') + '</div>' + hist +
    (st.reveal ? '<div class="exp"><b>答案是（' + ABCD[q.ans] + '）</b>' + esc(q.why || '') + (q.src ? '<p class="srcl">原文依據：' + esc(q.src) + '</p>' : '') + '</div>' : '') +
    '<div class="nav" id="rnav"></div>';
  pn.scrollTop = keep;
  const nav = pn.querySelector('#rnav');
  if (st.reveal) {
    const last = st.stones >= 5 || st.qi + 1 >= st.qs.length;
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = last ? '看看結果' : '下一題';
    b.onclick = () => { b.disabled = true; act({act: 'next'}); }; nav.appendChild(b);
  } else if (!mine && tm && !tm.on || !mine && !tm) {
    const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = memName(turn) + '好像離開了，換下一位';
    b.onclick = () => { b.disabled = true; act({act: 'skip'}); }; nav.appendChild(b);
  }
  pn.querySelectorAll('.op').forEach(b => b.onclick = () => {
    if (b.disabled) return;
    const i = +b.dataset.i;
    pn.querySelectorAll('.op').forEach(x => { x.disabled = true; });
    if (i === q.ans) b.classList.add('ok'); else wrongFx(b);
    act({act: 'pick', pick: i, ok: i === q.ans});
  });
}
function roomDone(st, pn, host) {
  const n = RM.n, win = st.stones >= 5, key = RM.code + ':' + st.round;
  let fresh = false;
  if (win && RM.awarded !== key) {
    RM.awarded = key;
    if (!(S.coop || {})[n]) { S.coop = S.coop || {}; S.coop[n] = 1; save(); fresh = true; RM.fresh = key; }
    award(n, c => { c.fr = 1; }, '和朋友一起玩');
    rec('coop', n, {k: st.stones, m: RM.mem.filter(m => m.role !== 't').length});
  }
  pn.innerHTML = (win ? '<div class="' + (fresh ? 'slam ' : '') + 'rcoop">' + coopSVG(n, true) + '</div><h2 class="rh">五顆石頭到齊，寶盒打開了！</h2><p>' + (RM.fresh === key ? '第' + NUM[n - 1] + '回的「同伴印章」收進口袋了。' : '大家一起又開了一次寶盒！') + '</p>'
    : '<h2 class="rh">這一輪湊到 ' + st.stones + ' 顆石頭</h2><p>差一點點！再一起玩一輪，五顆就能開寶盒。</p>') +
    '<div class="nav">' + (host ? '<button class="btn" id="rgo">再玩一輪</button>' : '<p class="rwait">想再玩，請 ' + esc(memName(RM.host)) + ' 按「再玩一輪」。</p>') + '</div>';
  const g = pn.querySelector('#rgo'); if (g) g.onclick = () => { g.disabled = true; act({act: 'start', qs: buildQs(n)}); };
}
function stateFx(old, st) {
  if (!old) return;
  if (st.mode === 'read') { readFx(old, st); return; }
  if (st.mode === 'duel') { duelFx(old, st); return; }
  if (old.phase !== 'play' && st.phase === 'play') { sfx('chime'); return; }
  if (st.phase === 'done' && old.phase === 'play') { sfx(st.stones >= 5 ? 'stamp' : 'clink'); return; }
  if (st.phase !== 'play') return;
  if (st.qi === old.qi && st.reveal && !old.reveal) { sfx(st.res && st.res.ok ? 'clink' : 'whoosh'); return; }
  if (st.qi === old.qi && (st.hist || []).length > (old.hist || []).length) sfx('whoosh');
  const t = st.order[st.turn];
  if (!st.reveal && t === meSid() && (st.qi !== old.qi || old.order[old.turn] !== t)) sfx('chime');
}
/* ---------- 陪讀搶答：一起看讀一讀影片，每段看完搶答 ---------- */
const RV = document.createElement('video');
RV.playsInline = true; RV.setAttribute('playsinline', ''); RV.preload = 'auto'; RV.controls = false; RV.disablePictureInPicture = true;
RV.setAttribute('controlslist', 'nodownload noplaybackrate noremoteplayback'); RV.setAttribute('disableremoteplayback', '');
const RVB = document.createElement('div'); RVB.className = 'rvbox hide';
RVB.innerHTML = '<div class="rvwrap"></div><div class="rcd"></div><button class="rulk" hidden>🔊 按一下，打開聲音</button><div class="rctl"></div>';
RVB.firstChild.appendChild(RV);
const RB = document.createElement('div'); RB.className = 'rbody';
const sNow = () => Date.now() + (RM.off || 0);
const rvSrc = seg => 'v/r/' + RM.n + '/' + p2(seg) + '.mp4';
let rvAsked = '';
function rvUnlock() {
  if (!RV.dataset.src) { RV.dataset.src = rvSrc((RM.st && RM.st.seg) || 1); RV.src = RV.dataset.src; }
  RV.muted = false;
  const p = RV.play();
  if (p && p.then) p.then(() => { const st = RM.st; if (!(st && st.step === 'video' && !st.paused && sNow() >= st.t0)) RV.pause(); }).catch(() => {});
  RM.unlocked = true; RVB.querySelector('.rulk').hidden = true;
}
RVB.querySelector('.rulk').onclick = rvUnlock;
function readBoss() { const h = RM.mem.find(m => m.sid === RM.host && m.role !== 't'); return RM.host === meSid() || !h || !h.on; }
function rvTick() {
  const st = RM.st;
  if (cur !== 'room' || !st || st.mode !== 'read') { if (!RV.paused) RV.pause(); return; }
  readTimer();
  if (st.phase !== 'play' || st.step !== 'video') { if (!RV.paused) RV.pause(); return; }
  const src = rvSrc(st.seg);
  if (RV.dataset.src !== src) { RV.dataset.src = src; RV.src = src; }
  if (RM.vseg !== st.seg) { RM.vseg = st.seg; RM.vmax = 0; }
  const cd = RVB.querySelector('.rcd'), now = sNow();
  if (st.paused) { cd.textContent = ''; if (!RV.paused) RV.pause(); if (RV.readyState > 0 && Math.abs(RV.currentTime - st.pos) > 1) RV.currentTime = st.pos; return; }
  const tgt = st.pos + (now - st.t0) / 1000;
  if (tgt < 0) { cd.textContent = Math.ceil(-tgt); if (!RV.paused) RV.pause(); if (RV.readyState > 0 && RV.currentTime > .3 && !st.pos) RV.currentTime = 0; return; }
  cd.textContent = '';
  const dur = RV.duration || 0;
  if (dur && tgt >= dur - .25) { if (!RV.paused) RV.pause(); RM.vmax = Math.max(RM.vmax || 0, dur); rvEnded(); return; }
  if (RV.paused) {
    if (RV.readyState > 0 && Math.abs(RV.currentTime - tgt) > .4) RV.currentTime = tgt;
    const p = RV.play(); if (p && p.catch) p.catch(() => { RVB.querySelector('.rulk').hidden = false; RM.unlocked = false; });
  } else if (Math.abs(RV.currentTime - tgt) > 1.5) RV.currentTime = tgt;
  if (!RV.paused) RM.vmax = Math.max(RM.vmax || 0, RV.currentTime);
}
RV.addEventListener('ended', () => { RM.vmax = Math.max(RM.vmax || 0, RV.duration || 0); rvEnded(); });
function rvEnded() {
  const st = RM.st; if (!st || st.step !== 'video' || st.paused) return;
  const k = RM.code + ':' + st.round + ':' + st.seg;
  if (readBoss() && rvAsked !== k) { rvAsked = k; act({act: 'quiz'}); }
}
setInterval(rvTick, 400);
function markStory(k) {
  if (!isKid()) return;
  const n = RM.n, s = (S.story = S.story || {}), m = (s[n] = s[n] || {});
  if (m[k]) return;
  m[k] = 1; save(); rec('story', n, {p: k, room: 1}); RM.ticks = (RM.ticks || 0) + 1;
}
function readTimer() {
  const st = RM.st, q = st && st.quiz;
  if (!q || st.step !== 'quiz') return;
  const now = sNow(), el = RB.querySelector('.rqt'); if (!el) return;
  if (now < q.open) { el.textContent = '準備搶答 ' + Math.ceil((q.open - now) / 1000); return; }
  if (!RB.querySelector('.opts')) { RM.sig = ''; renderRoom(); return; }
  const left = Math.max(0, q.deadline - now);
  el.textContent = '剩 ' + Math.ceil(left / 1000) + ' 秒';
  const bar = RB.querySelector('.rqbar b'); if (bar) bar.style.width = (left / (q.deadline - q.open) * 100) + '%';
}
function readFx(old, st) {
  if (old.phase !== 'play' && st.phase === 'play') { sfx('chime'); return; }
  if (old.phase === 'play' && old.step === 'video' && st.step !== 'video' && old.seg === RM.vseg && RM.vmax >= (RV.duration || 1e9) * .8) markStory(old.seg);
  if (st.phase === 'done' && old.phase === 'play') { sfx('open'); return; }
  if (st.step === 'quiz' && old.step !== 'quiz') { sfx('chime'); return; }
  if (st.step === 'result' && old.step === 'quiz') { const w = st.quiz && st.quiz.winner; sfx(w === meSid() ? 'clink' : w ? 'tap' : 'whoosh'); }
}
function readNav(st) {
  const last = st.seg >= st.segs;
  return '<div class="nav">' + (readBoss() ? '<button class="btn" id="rnext">' + (last ? '看看結果' : '下一段 ▶') + '</button>' : '<p class="rwait">等 ' + esc(memName(RM.host)) + ' 按「' + (last ? '看看結果' : '下一段') + '」……</p>') + '</div>';
}
function renderRead(st, pn) {
  if (!pn.contains(RVB) || !pn.contains(RB)) { pn.innerHTML = ''; pn.appendChild(RVB); pn.appendChild(RB); }
  const boss = readBoss(), now = sNow(), q = st.quiz, me = meSid(), ctl = RVB.querySelector('.rctl');
  RVB.classList.toggle('hide', st.step !== 'video');
  if (st.step === 'video') {
    ctl.innerHTML = boss ? (st.paused ? '<button class="btn" data-a="play">▶ ' + (st.pos ? '繼續播放' : '開始播放') + '</button>' : '<button class="btn ghost" data-a="pause">⏸ 暫停</button>') + '<button class="btn ghost" data-a="quiz">直接搶答</button>' : '<span>' + (st.paused ? '等' + esc(memName(RM.host)) + '按播放……' : '大家一起看') + '</span>';
    ctl.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { b.disabled = true; if (b.dataset.a === 'play' && !RM.unlocked) rvUnlock(); act({act: b.dataset.a}); });
    RVB.querySelector('.rulk').hidden = !!RM.unlocked;
    RB.innerHTML = '<div class="rqh"><span class="lab">讀一讀　第 ' + st.seg + '／' + st.segs + ' 段</span><small>看完就搶答</small></div><p class="mn">房主按播放，大家的影片會一起開始。看完這一段，就跳出一題搶答，最先答對的人得一分。</p>';
    return;
  }
  if (st.step === 'quiz' && q) {
    const open = now >= q.open, mine = q.answered[me];
    const wrong = Object.keys(q.answered).filter(k => !q.answered[k].ok && +k !== me).map(k => esc(memName(+k)));
    RB.innerHTML = '<div class="rqh"><span class="lab">第 ' + st.seg + ' 段搶答・' + esc(q.kind || '') + '</span><small class="rqt"></small></div><div class="rqbar"><b></b></div>' +
      (q.mat.length ? '<div class="mat">' + q.mat.map(t => '<p' + (/^注：/.test(t) ? ' class="mn"' : '') + '>' + esc(t) + '</p>').join('') + '</div>' : '') +
      '<p class="q">' + esc(q.q) + '</p>' +
      (open ? '<div class="opts">' + q.opts.map((o, i) => '<button class="op' + (mine && mine.p === i ? ' used rbad' : '') + '" data-i="' + i + '"' + (mine ? ' disabled' : '') + '>（' + ABCD[i] + '）' + esc(o) + '</button>').join('') + '</div>' : '<div class="rbig">準備……</div>') +
      (mine && !mine.ok ? '<p class="rturn">答錯了，這一題不能再答，看看誰搶得到！</p>' : '') +
      (wrong.length ? '<p class="mn">答錯的：' + wrong.join('、') + '</p>' : '');
    readTimer();
    RB.querySelectorAll('.op').forEach(b => b.onclick = () => {
      if (b.disabled) return;
      RB.querySelectorAll('.op').forEach(x => { x.disabled = true; });
      b.classList.add('rpick');
      act({act: 'ans', pick: +b.dataset.i});
    });
    return;
  }
  if (st.step === 'result') {
    if (!q) { RB.innerHTML = '<h2 class="rh">第 ' + st.seg + ' 段看完了</h2><p>這一段還沒有搶答題，直接往下看吧！</p>' + readNav(st); }
    else {
      const mine = q.answered[me], w = q.winner;
      RB.innerHTML = '<div class="rqh"><span class="lab">第 ' + st.seg + ' 段搶答・' + esc(q.kind || '') + '</span></div>' +
        '<p class="rturn ' + (w ? 'ok' : '') + '">' + (w ? (w === me ? '🎉 你搶到了！得一分。' : '🎉 ' + esc(memName(w)) + '搶到了！') : '時間到，這一題沒有人答對。') + '</p>' +
        '<p class="q">' + esc(q.q) + '</p><div class="opts">' + q.opts.map((o, i) => '<button class="op' + (i === q.ans ? ' ok' : '') + (mine && mine.p === i && !mine.ok ? ' used rbad' : '') + '" disabled>（' + ABCD[i] + '）' + esc(o) + '</button>').join('') + '</div>' +
        '<div class="exp"><b>答案是（' + ABCD[q.ans] + '）</b>' + esc(q.why || '') + (mine && !mine.ok && q.expo && q.expo[mine.p] ? '<p>你選的（' + ABCD[mine.p] + '）：' + esc(q.expo[mine.p]) + '</p>' : '') + '</div>' + readNav(st);
    }
    const b = RB.querySelector('#rnext'); if (b) b.onclick = () => { b.disabled = true; if (!RM.unlocked) rvUnlock(); act({act: 'next'}); };
  }
}
function readDone(st, pn) {
  const ps = RM.mem.filter(m => m.role !== 't').map(m => ({sid: m.sid, name: m.name, sc: (st.score || {})[m.sid] || 0})).sort((a, b) => b.sc - a.sc);
  const tops = [...new Set(ps.map(p => p.sc))].sort((a, b) => b - a);
  const md = sc => sc > 0 ? ['🥇', '🥈', '🥉'][tops.indexOf(sc)] || '' : '';
  pn.innerHTML = '<h2 class="rh">第' + NUM[RM.n - 1] + '回陪讀完成！</h2><p>全房一起答對 <b>' + (st.got || 0) + '／' + (st.asked || 0) + '</b> 題</p>' +
    '<ol class="rrank">' + ps.map(p => '<li' + (p.sid === meSid() ? ' class="me"' : '') + '><span>' + md(p.sc) + '</span>' + esc(p.name) + '<b>' + p.sc + ' 分</b></li>').join('') + '</ol>' +
    (RM.ticks ? '<p class="mn">這次一起看完的段落，「讀故事」都幫你打勾了。</p>' : '') +
    '<div class="nav">' + (RM.host === meSid() ? '<button class="btn" id="rgo">再陪讀一次</button>' : '<p class="rwait">想再玩，請 ' + esc(memName(RM.host)) + ' 按「再陪讀一次」。題目會換成沒做過的。</p>') + '</div>';
  const g = pn.querySelector('#rgo'); if (g) g.onclick = () => { g.disabled = true; act({act: 'start', segs: STORY[RM.n]}); };
}

/* ---------- 對戰打巨人：每人一個五格血的巨人，各答各的題，答對甩一顆石頭，先打倒的贏 ---------- */
const DHP = 5, DQ = {key: '', fb: null, busy: false, foot: ''};
const DMED = ['🥇', '🥈', '🥉'];
const dsecs = ms => { const t = Math.max(0, Math.round(ms / 1000)); return t >= 60 ? Math.floor(t / 60) + ' 分 ' + (t % 60) + ' 秒' : t + ' 秒'; };
function duelQ(st, k) {
  const x = st.qs[k];
  if (x.t !== 'b') return rqOf(x);
  return {kind: x.kind || '搶答題', bank: 1, mat: (x.mat || []).map(t => '<p' + (/^注：/.test(t) ? ' class="mn"' : '') + '>' + esc(t) + '</p>').join(''), q: x.q, opts: x.opts};
}
function duelEndOk(st) {
  const now = sNow(), f = (st.fin || []).length ? st.pl[st.fin[0]].done : 0;
  return (f && now - f >= 60000) || now - st.t0 >= 6e5;
}
function duelBoard(st) {
  const now = sNow();
  return '<div class="dbd">' + Object.keys(st.pl || {}).map(Number).map(sid => {
    const p = st.pl[sid], m = RM.mem.find(x => x.sid === sid && x.role !== 't'), place = st.fin.indexOf(sid) + 1;
    return '<div class="dbr' + (sid === meSid() ? ' me' : '') + (p.done ? ' fin' : '') + (m && m.on ? '' : ' off') + '"><img src="img/s/goliath_' + (p.done ? 'fallen' : 'roar') + '.webp" alt=""><span class="dnm">' + esc(m ? m.name : '朋友') + '</span>' +
      '<span class="dhp" aria-label="巨人還剩 ' + (DHP - p.ok) + ' 格血">' + [0, 1, 2, 3, 4].map(i => '<i' + (i < DHP - p.ok ? ' class="on"' : '') + '></i>').join('') + '</span>' +
      '<span class="dst">' + (p.done ? (DMED[place - 1] || '第 ' + place + ' 名') : p.lock > now ? '😵' : !m ? '離開了' : '') + '</span></div>';
  }).join('') + '</div>';
}
function duelFoot(st) {
  if (!readBoss() || !(st.fin || []).length) return '';
  return duelEndOk(st) ? '<div class="nav"><button class="btn ghost" id="dend">結束這一場</button></div>' : '<p class="mn" style="text-align:right">第一名打倒巨人一分鐘後，房主可以按「結束這一場」。</p>';
}
function duelKey(st) {
  const me = st.pl[meSid()], now = sNow();
  if (now < st.t0) return st.round + '|cd';
  if (!me) return st.round + '|see';
  if (me.done) return st.round + '|done';
  const fb = DQ.fb && DQ.fb.round === st.round && now < DQ.fb.until ? 'f' + DQ.fb.at : '';
  return st.round + '|' + me.pos + '|' + fb;
}
function renderDuel(st, pn) {
  if (!pn.querySelector('#dbd') || !pn.querySelector('#dme')) { pn.innerHTML = '<div id="dbd"></div><div id="dfoot"></div><div id="dme"></div>'; DQ.key = ''; DQ.foot = ''; }
  pn.querySelector('#dbd').innerHTML = duelBoard(st);
  const foot = duelFoot(st);
  if (foot !== DQ.foot) {
    DQ.foot = foot; pn.querySelector('#dfoot').innerHTML = foot;
    const e = pn.querySelector('#dend'); if (e) e.onclick = () => { e.disabled = true; act({act: 'end'}); };
  }
  const key = duelKey(st);
  if (key === DQ.key) return;
  DQ.key = key;
  const box = pn.querySelector('#dme'), me = st.pl[meSid()], now = sNow();
  if (now < st.t0) { box.innerHTML = '<div class="rbig dcd">準備……' + Math.ceil((st.t0 - now) / 1000) + '</div><p class="mn" style="text-align:center">每個人有自己的巨人和題目。答對甩一顆石頭，答錯要停 3 秒。</p>'; return; }
  if (!me) { box.innerHTML = '<p class="rturn">這一場開始以後你才進來，先看大家打巨人，下一場就能一起比！</p>'; return; }
  if (me.done) {
    const place = st.fin.indexOf(meSid()) + 1, n = RM.n, ak = RM.code + ':' + st.round;
    let fresh = false;
    if (RM.dawarded !== ak) {
      RM.dawarded = ak;
      S.duel = S.duel || {}; S.duelw = S.duelw || {};
      if (!S.duel[n] || (place === 1 && !S.duelw[n])) { S.duel[n] = 1; if (place === 1) S.duelw[n] = 1; save(); fresh = true; RM.dfresh = ak; }
      award(n, c => { c.fr = 1; }, '和朋友一起玩');
      rec('duel', n, {p: place, m: Object.keys(st.pl).length, t: Math.round((me.done - st.t0) / 1000), ng: me.ng});
      sfx('stamp');
    }
    box.innerHTML = '<div class="' + (fresh ? 'slam ' : '') + 'rcoop">' + duelSVG(n, true, place === 1 || !!(S.duelw || {})[n]) + '</div><h2 class="rh">' + (DMED[place - 1] || '') + '你打倒巨人了！第 ' + place + ' 名</h2>' +
      '<p>用了 ' + dsecs(me.done - st.t0) + (me.ng ? '，答錯 ' + me.ng + ' 次' : '，一題都沒答錯') + '。' + (RM.dfresh === ak ? '第' + NUM[n - 1] + '回的「對戰印章」收進口袋了' + (place === 1 ? '，還多一頂皇冠！' : '。') : '') + '</p><p class="rwait">等大家打完……</p>';
    return;
  }
  const fb = DQ.fb && DQ.fb.round === st.round && now < DQ.fb.until ? DQ.fb : null;
  if (fb) {
    const q = fb.q;
    box.innerHTML = fb.ok ? '<div class="dhit"><img class="dsl" src="img/s/stone.webp" alt=""><img class="dgo" src="img/s/goliath_roar.webp" alt="巨人"></div><p class="rturn ok">咻——咚！打中了！巨人還剩 ' + (DHP - me.ok) + ' 格血。</p>'
      : '<p class="rturn">答錯了，停 <b class="dlk">' + Math.ceil((fb.until - now) / 1000) + '</b> 秒。這一題等一下還會再來。</p><p class="q">' + esc(q.q) + '</p><div class="opts">' + q.opts.map((o, i) => '<button class="op' + (i === fb.ans ? ' ok' : '') + (i === fb.pick ? ' used rbad' : '') + '" disabled>（' + ABCD[i] + '）' + esc(o) + '</button>').join('') + '</div>' +
        '<div class="exp"><b>答案是（' + ABCD[fb.ans] + '）</b>' + esc(fb.why || '') + (fb.expo && fb.expo[fb.pick] ? '<p>你選的（' + ABCD[fb.pick] + '）：' + esc(fb.expo[fb.pick]) + '</p>' : '') + '</div>';
    return;
  }
  const k = me.ord[me.pos], q = duelQ(st, k);
  box.innerHTML = '<div class="rqh"><span class="lab">' + esc(q.kind) + (q.head && q.head !== q.kind ? '・' + esc(q.head) : '') + '</span><small>打中 ' + me.ok + '／' + DHP + '</small></div>' +
    (q.mat ? '<div class="mat">' + q.mat + '</div>' : '') + '<p class="q">' + esc(q.q) + '</p><div class="opts">' + q.opts.map((o, i) => '<button class="op" data-i="' + i + '">（' + ABCD[i] + '）' + esc(o) + '</button>').join('') + '</div>';
  box.querySelectorAll('.op').forEach(b => b.onclick = () => {
    if (DQ.busy) return;
    box.querySelectorAll('.op').forEach(x => { x.disabled = true; });
    b.classList.add('rpick');
    duelAns(st.round, k, +b.dataset.i, q);
  });
}
async function duelAns(round, k, pick, q) {
  DQ.busy = true;
  let r;
  try { r = await rcall('/room/act', {code: RM.code, ver: RM.ver, act: 'ans', k, pick, ok: !q.bank && pick === q.ans}); }
  catch (e) { DQ.busy = false; DQ.key = ''; RM.sig = ''; roomPoll(); return; }
  DQ.busy = false;
  const fx = r.fx || {}, st = r.st, me = st && st.pl && st.pl[meSid()];
  if (me && !me.done) DQ.fb = {round, at: Date.now(), ok: !!fx.ok, q, pick, ans: q.bank ? fx.ans : q.ans, why: q.bank ? fx.why : q.why, expo: q.bank ? fx.expo : q.expo, until: fx.ok ? sNow() + 1300 : me.lock};
  sfx(fx.ok ? 'thud' : 'buzz');
  if (st) { const old = RM.st; RM.st = st; RM.ver = r.ver; stateFx(old, st); }
  RM.sig = ''; renderMembers(); renderRoom();
}
function duelFx(old, st) {
  if (old.phase !== 'play' && st.phase === 'play') { DQ.fb = null; sfx('chime'); return; }
  if (st.phase === 'done' && old.phase === 'play') { sfx('open'); return; }
  const f0 = (old.fin || []).length, f1 = (st.fin || []).length;
  if (st.phase === 'play' && f1 > f0 && st.fin[f1 - 1] !== meSid()) sfx('tap');
}
setInterval(() => {
  const st = RM.st;
  if (cur !== 'room' || !st || st.mode !== 'duel' || st.phase !== 'play') return;
  const pn = $('#rpanel'), now = sNow();
  const cd = pn.querySelector('.dcd'); if (cd && now < st.t0) cd.textContent = '準備……' + Math.ceil((st.t0 - now) / 1000);
  const lk = pn.querySelector('.dlk'); if (lk && DQ.fb) lk.textContent = Math.max(1, Math.ceil((DQ.fb.until - now) / 1000));
  if (duelKey(st) !== DQ.key || duelFoot(st) !== DQ.foot) renderDuel(st, pn);
}, 250);
function duelDone(st, pn) {
  DQ.key = ''; DQ.foot = '';
  const ids = Object.keys(st.pl || {}).map(Number), fin = st.fin || [];
  const rest = ids.filter(s => !fin.includes(s)).sort((a, b) => st.pl[b].ok - st.pl[a].ok);
  const me = st.pl[meSid()], place = fin.indexOf(meSid()) + 1, n = RM.n;
  pn.innerHTML = (place ? '<div class="rcoop">' + duelSVG(n, true, place === 1 || !!(S.duelw || {})[n]) + '</div>' : '') +
    '<h2 class="rh">這一場打完了！</h2>' +
    (me ? '<p>' + (place ? (DMED[place - 1] || '') + '你是第 ' + place + ' 名，用了 ' + dsecs(me.done - st.t0) + '。' : '你打中了 ' + me.ok + ' 顆石頭，下一場再加油！') + '</p>' : '') +
    '<ol class="rrank">' + fin.concat(rest).map((sid, i) => {
      const p = st.pl[sid], f = i < fin.length;
      return '<li' + (sid === meSid() ? ' class="me"' : '') + '><span>' + (f ? DMED[i] || '' : '') + '</span>' + esc(memName(sid)) + '<b>' + (f ? dsecs(p.done - st.t0) : '打中 ' + p.ok + '／' + DHP) + '</b></li>';
    }).join('') + '</ol>' +
    '<div class="nav">' + (RM.host === meSid() ? '<button class="btn" id="rgo">再比一場</button>' : '<p class="rwait">想再比，請 ' + esc(memName(RM.host)) + ' 按「再比一場」。</p>') + '</div>';
  const g = pn.querySelector('#rgo'); if (g) g.onclick = () => { g.disabled = true; act({act: 'start', qs: buildQs(n)}); };
}
function duelSVG(n, on, crown) {
  const col = on ? '#b5452f' : '#cbbd9f';
  return '<svg viewBox="0 0 200 200" style="color:' + col + ';' + (on ? 'transform:rotate(4deg)' : '') + '" role="img" aria-label="第' + NUM[n - 1] + '回對戰印章' + (on ? (crown ? '（有皇冠）' : '') : '（還沒拿到）') + '"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"' + (on ? '' : ' stroke-dasharray="7 7"') + '><circle cx="100" cy="104" r="84" stroke-width="7"/><circle cx="100" cy="104" r="70" stroke-width="2.5"/>' +
    (on ? '<circle cx="118" cy="104" r="14" fill="currentColor"/><path d="M48 92h40M56 104h30M48 116h40"/><path d="M140 84l8-8M144 104h11M140 124l8 8"/>' : '<text x="100" y="126" text-anchor="middle" font-size="50" stroke="none" fill="currentColor">' + NUM[n - 1] + '</text>') +
    '<text x="100" y="64" text-anchor="middle" font-size="20" font-weight="700" stroke="none" fill="currentColor">第' + NUM[n - 1] + '回</text><text x="100" y="164" text-anchor="middle" font-size="' + (on ? 21 : 17) + '" font-weight="700" stroke="none" fill="currentColor">' + (on ? '對戰' : '還沒拿到') + '</text></g>' +
    (on && crown ? '<path d="M70 30l8-22 22 16 22-16 8 22z" fill="#e7b416" stroke="#8a5a00" stroke-width="4" stroke-linejoin="round"/>' : '') + '</svg>';
}

/* ---------- 語音：對講機式。按住說話，放開或 3 秒沒聲音就送出；一個房間同時只有一個人說話 ---------- */
const VC = {on: false, talk: null, rec: null, stream: null, chunks: [], t0: 0, dur: 0, heard: false, last: 0, timer: 0, ctx: null, an: null, src: null, busy: false, held: false, q: [], playing: 0, unlocked: false};
const VAUD = new Audio(); VAUD.preload = 'auto';
const VURL = {};
const TALK = $('#rtalk'), TKS = $('#rtks');
function vMime() {
  if (!window.MediaRecorder) return null;
  for (const m of ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} }
  return '';
}
function vRender() {
  const ok = VC.on && !!window.MediaRecorder && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  TALK.hidden = !ok;
  if (!ok) { if (!VC.rec) TKS.textContent = ''; return; }
  if (VC.rec) { TALK.classList.add('on'); TALK.disabled = false; TALK.textContent = '🔴 放開就送出'; return; }
  TALK.classList.remove('on'); TALK.textContent = '🎤 按住說話';
  const other = VC.talk && VC.talk.sid !== meSid();
  TALK.disabled = !!other;
  if (other) TKS.textContent = '🎤 ' + VC.talk.name + '正在說話……';
  else if (/正在說話/.test(TKS.textContent)) TKS.textContent = '';
}
function vUnlock() {
  if (VC.unlocked) return;
  VC.unlocked = true;
  try { VAUD.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='; const p = VAUD.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
$('#room').addEventListener('pointerdown', vUnlock);
async function vStart(e) {
  if (e) e.preventDefault();
  if (VC.rec || VC.busy || TALK.disabled || !RM.code) return;
  VC.busy = true; VC.held = true;
  vUnlock(); vHush();
  try {
    if (!VC.stream || !VC.stream.active) VC.stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}});
  } catch (err) { VC.busy = false; TKS.textContent = '麥克風沒有打開。請允許這個網站使用麥克風，再按一次。'; return; }
  if (!VC.held) { VC.busy = false; TKS.textContent = '要一直按住，邊按邊說。'; return; }
  try { await rcall('/room/talk/begin', {code: RM.code}); }
  catch (err) { VC.busy = false; TKS.textContent = err.code === 'busy' ? '有人正在說話，等他說完再說。' : err.code === 'voice' ? '你的語音還沒打開。' : '連不上網路，再試一次。'; return; }
  if (!VC.held) { VC.busy = false; rcall('/room/talk/end', {code: RM.code}).catch(() => {}); TKS.textContent = '要一直按住，邊按邊說。'; return; }
  const mime = vMime();
  let rec;
  try { rec = new MediaRecorder(VC.stream, Object.assign({audioBitsPerSecond: 32000}, mime ? {mimeType: mime} : {})); }
  catch (err) { try { rec = new MediaRecorder(VC.stream); } catch (x) { VC.busy = false; TKS.textContent = '這台裝置不能錄音。'; rcall('/room/talk/end', {code: RM.code}).catch(() => {}); return; } }
  VC.chunks = [];
  rec.ondataavailable = ev => { if (ev.data && ev.data.size) VC.chunks.push(ev.data); };
  rec.onstop = vSend;
  VC.rec = rec; VC.t0 = Date.now(); VC.heard = false; VC.last = Date.now();
  rec.start(250);
  try {
    VC.ctx = VC.ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (VC.ctx.state === 'suspended') VC.ctx.resume();
    VC.src = VC.ctx.createMediaStreamSource(VC.stream); VC.an = VC.ctx.createAnalyser(); VC.an.fftSize = 2048; VC.src.connect(VC.an);
  } catch (err) { VC.an = null; }
  VC.busy = false;
  clearInterval(VC.timer); VC.timer = setInterval(vTick, 45);
  vRender(); vTick();
}
function vTick() {
  if (!VC.rec) return;
  const now = Date.now(), el = now - VC.t0;
  if (VC.an) {
    const a = new Uint8Array(VC.an.fftSize); VC.an.getByteTimeDomainData(a);
    let s = 0; for (let i = 0; i < a.length; i++) { const d = (a[i] - 128) / 128; s += d * d; }
    if (Math.sqrt(s / a.length) > .02) { VC.heard = true; VC.last = now; }
  } else { VC.heard = true; VC.last = now; }
  TKS.textContent = '🔴 錄音中 ' + Math.ceil(el / 1000) + ' 秒，放開就送出（最長 20 秒，3 秒沒聲音會自己停）';
  if (el >= 20000 || now - VC.last >= 3000) vStop();
}
function vStop() {
  VC.held = false;
  if (!VC.rec || VC.rec.state === 'inactive') return;
  clearInterval(VC.timer);
  VC.dur = Math.min(20000, Date.now() - VC.t0);
  if (VC.src) { try { VC.src.disconnect(); } catch (e) {} VC.src = null; }
  try { VC.rec.stop(); } catch (e) { vSend(); }
}
async function vSend() {
  const rec = VC.rec; VC.rec = null; vRender();
  const dur = VC.dur, heard = VC.heard, chunks = VC.chunks, code = RM.code; VC.chunks = [];
  if (!code) return;
  if (!heard || dur < 600 || !chunks.length) {
    TKS.textContent = !heard ? '沒有聽到聲音，靠近一點再說一次。' : '太短了，按住久一點再說。';
    rcall('/room/talk/end', {code}).catch(() => {}); vNext(); return;
  }
  const type = (chunks[0].type || (rec && rec.mimeType) || 'audio/mp4').split(';')[0];
  TKS.textContent = '送出中……';
  try {
    const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(new Blob(chunks, {type})); });
    await rcall('/room/talk/send', {code, mime: type, dur, data});
    TKS.textContent = ''; sfx('tap'); RM.sig = ''; roomPoll();
  } catch (e) { TKS.textContent = e.code === 'fast' ? '說得太快了，等一下再說。' : e.code === 'bad' ? '這段錄音太長了，說短一點。' : '沒有送出去，再試一次。'; rcall('/room/talk/end', {code}).catch(() => {}); }
  vNext();
}
function vReset() {
  VC.held = false; VC.q = []; vHush();
  if (VC.rec) { const r = VC.rec; r.onstop = null; VC.rec = null; try { r.stop(); } catch (e) {} clearInterval(VC.timer); if (RM.code) rcall('/room/talk/end', {code: RM.code}).catch(() => {}); }
  if (VC.stream) { VC.stream.getTracks().forEach(t => t.stop()); VC.stream = null; }
  VC.on = false; VC.talk = null; TKS.textContent = ''; vRender();
}
TALK.addEventListener('pointerdown', e => { try { TALK.setPointerCapture(e.pointerId); } catch (x) {} vStart(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => TALK.addEventListener(t, () => { if (VC.rec) vStop(); else VC.held = false; }));
TALK.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' && VC.rec) vStop(); });
/* 播放：別人的話自動播，聊天欄的 ▶ 可以重聽 */
async function vLoad(id, code) {
  if (VURL[id]) return VURL[id];
  const r = await rcall('/room/voice', {code, id});
  const bin = atob(r.data), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return (VURL[id] = URL.createObjectURL(new Blob([u8], {type: r.mime})));
}
function vMark(id, on) { $('#rlog').querySelectorAll('.vpl[data-v="' + id + '"]').forEach(b => b.classList.toggle('playing', on)); }
function vHush() { if (VC.playing) { vMark(VC.playing, false); VC.playing = 0; } try { VAUD.pause(); } catch (e) {} }
async function vPlay(id) {
  vHush();
  let u; try { u = await vLoad(id, RM.code); } catch (e) { $('#rlog').querySelectorAll('.vpl[data-v="' + id + '"]').forEach(b => { b.disabled = true; b.textContent = '🎤 錄音已刪除'; }); vNext(); return; }
  VC.playing = id; vMark(id, true);
  VAUD.onended = VAUD.onerror = () => { vMark(id, false); if (VC.playing === id) VC.playing = 0; vNext(); };
  VAUD.src = u;
  const p = VAUD.play();
  if (p && p.catch) p.catch(() => { vMark(id, false); VC.playing = 0; TKS.textContent = '有新的語音，點聊天欄的 ▶ 來聽。'; });
}
function vNext() {
  if (VC.playing || VC.rec || !VC.q.length || cur !== 'room') return;
  vPlay(VC.q.shift());
}
$('#rlog').addEventListener('click', e => { const b = e.target.closest('.vpl'); if (b && !b.disabled) { VC.q = VC.q.filter(x => x !== +b.dataset.v); vPlay(+b.dataset.v); } });

/* 聊天 */
function quickBar() {
  $('#rquick').innerHTML = RQ.map(t => '<button data-k="q">' + t + '</button>').join('') +
    '<span class="rabc">我覺得是' + [0, 1, 2, 3].map(i => '<button data-k="h" data-t="我覺得是（' + ABCD[i] + '）">' + ABCD[i] + '</button>').join('') + '</span>' +
    '<span class="remo">' + REMO.map(e => '<button data-k="e">' + e + '</button>').join('') + '</span>';
  $('#rquick').querySelectorAll('button').forEach(b => b.onclick = () => rsay(b.dataset.k, b.dataset.t || b.textContent));
}
let lastSay = 0;
async function rsay(kind, text) {
  if (!RM.code || !text) return;
  if (Date.now() - lastSay < 900) return;
  lastSay = Date.now();
  try { await rcall('/room/say', {code: RM.code, kind, text}); roomPoll(); } catch (e) {}
}
$('#rsend').onclick = () => { const i = $('#rtx'), t = i.value.trim(); if (!t) return; i.value = ''; rsay('t', t); };
$('#rtx').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#rsend').click(); } };
function addMsg(m) {
  const log = $('#rlog'), me = m.sid === meSid() && m.kind !== 'T';
  let h;
  if (m.kind === 'sys') h = '<p class="rs">' + esc(m.text) + '</p>';
  else if (m.kind === 'T') h = '<div class="rm T"><b>子蘇老師</b>' + esc(m.text) + '</div>';
  else if (m.kind === 'v') { const v = String(m.text).split('|'); h = '<div class="rm v' + (me ? ' me' : '') + '"><b>' + esc(me ? '我' : m.name) + '</b><button class="vpl" data-v="' + (+v[0]) + '">▶ 🎤 ' + (+v[1] || 1) + ' 秒</button></div>'; }
  else if (m.kind === 'e') h = '<div class="rm e' + (me ? ' me' : '') + '"><b>' + esc(m.name) + '</b><span>' + esc(m.text) + '</span></div>';
  else h = '<div class="rm' + (me ? ' me' : '') + (m.kind === 'h' ? ' h' : '') + '"><b>' + esc(me ? '我' : m.name) + '</b>' + esc(m.text) + '</div>';
  log.insertAdjacentHTML('beforeend', h);
  while (log.children.length > 120) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
  if (!RM.loaded) return;
  if (m.kind === 'T') sfx('chime');
  if (m.kind === 'v' && !me) { VC.q.push(+String(m.text).split('|')[0]); vNext(); }
  if (m.kind === 'e' || m.kind === 'h' || m.kind === 'q' || m.kind === 't' || m.kind === 'v') {
    const chip = $('#rmem').querySelector('[data-sid="' + m.sid + '"]');
    if (chip) { const f = document.createElement('span'); f.className = 'flo'; f.textContent = m.kind === 'e' ? m.text : m.kind === 'v' ? '🎤' : '💬'; chip.appendChild(f); setTimeout(() => f.remove(), 1800); }
  }
}
function coopSVG(n, on) {
  const col = on ? '#3d8a4a' : '#cbbd9f';
  return '<svg viewBox="0 0 200 200" style="color:' + col + ';' + (on ? 'transform:rotate(-4deg)' : '') + '" role="img" aria-label="第' + NUM[n - 1] + '回同伴印章' + (on ? '' : '（還沒拿到）') + '"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"' + (on ? '' : ' stroke-dasharray="7 7"') + '><path d="M100 8l82 47v90l-82 47-82-47V55z" stroke-width="7"/>' +
    (on ? '<circle cx="76" cy="86" r="13"/><circle cx="124" cy="86" r="13"/><path d="M50 138q2-28 26-28q14 0 20 10M150 138q-2-28-26-28q-14 0-20 10M92 124h16"/>' : '<text x="100" y="122" text-anchor="middle" font-size="50" stroke="none" fill="currentColor">' + NUM[n - 1] + '</text>') +
    '<text x="100" y="58" text-anchor="middle" font-size="20" font-weight="700" stroke="none" fill="currentColor">第' + NUM[n - 1] + '回</text><text x="100" y="166" text-anchor="middle" font-size="' + (on ? 21 : 17) + '" font-weight="700" stroke="none" fill="currentColor">' + (on ? '同伴' : '還沒拿到') + '</text></g></svg>';
}

/* 邀請：房間裡點朋友的名字；被邀請的人遊戲開著時每 5 秒查一次 */
let invTimer = 0;
function inviteOpen() {
  if (GUEST || !RM.code) return;
  const d = ov('<h2>邀請朋友</h2><p class="mn">點名字，他的遊戲就會跳出邀請。這裡只列出現在正開著小寶盒的人。</p><div class="rinv" id="rinv"><p class="mn">找找看誰在玩……</p></div><p class="rmsg" id="rimsg" role="status"></p><div class="row"><button class="btn ghost" id="ovb">關閉</button></div>');
  d.querySelector('#ovb').onclick = () => { clearInterval(invTimer); ovOff(); };
  const msg = t => { const m = $('#rimsg'); if (m) m.textContent = t; };
  const load = async () => {
    if (cur !== 'room' || !$('#ov').classList.contains('on') || !$('#rinv')) { clearInterval(invTimer); return; }
    let r; try { r = await rcall('/room/online', {code: RM.code}); } catch (e) { msg('連不上網路，稍後再試。'); return; }
    const box = $('#rinv'); if (!box) return;
    box.innerHTML = r.list.length ? r.list.map(p => {
      const st = p.here ? '已經在房間裡' : p.busy ? '在別的房間' : p.sent ? '已邀請' : p.wait ? '邀請過了' : '';
      return '<button class="rinvc" data-sid="' + p.sid + '"' + (p.here || p.busy || p.sent ? ' disabled' : '') + '><i></i>' + esc(p.name) + (st ? '<small>' + st + '</small>' : '') + '</button>';
    }).join('') : '<p>現在沒有其他人在玩。把房號 <b>' + esc(RM.code) + '</b> 告訴朋友吧！</p>';
    box.querySelectorAll('.rinvc').forEach(b => b.onclick = async () => {
      b.disabled = true;
      const nm = r.list.find(p => p.sid === +b.dataset.sid).name;
      try { await rcall('/room/invite', {code: RM.code, to: +b.dataset.sid}); sfx('chime'); msg('邀請送出去了，等' + nm + '回應。'); b.innerHTML = '<i></i>' + esc(nm) + '<small>已邀請</small>'; roomPoll(); }
      catch (e) { b.disabled = false; msg(e.code === 'again' ? '剛剛邀請過' + nm + '了，等一下再邀。' : e.code === 'guest' ? nm + '是體驗帳號，只能進邀請他的人開的房間。' : '邀請沒送出去，請再試一次。'); }
    });
  };
  load(); clearInterval(invTimer); invTimer = setInterval(load, 5000);
}
$('#rinvb').onclick = inviteOpen;
const IOV = document.createElement('div'); IOV.className = 'ov iov'; IOV.innerHTML = '<div class="ovc"></div>'; document.body.appendChild(IOV);
const itoast = document.createElement('div'); itoast.id = 'itoast'; document.body.appendChild(itoast);
function iovOff() { IOV.classList.remove('on'); }
function itoastOff() { itoast.classList.remove('on'); }
const INV = {card: new Set(), win: new Set(), busy: false};
/* 收過的邀請記在這台裝置 30 分鐘：按了「等一下」，之後還能從「和朋友一起玩」找回房間 */
const LK = () => 'xd_invl_' + meSid();
function laterGet() { let a = []; try { a = JSON.parse(localStorage.getItem(LK()) || '[]'); } catch (e) {} return a.filter(v => v && Date.now() - v.ts < 18e5); }
function laterSave(a) { try { localStorage.setItem(LK(), JSON.stringify(a.slice(0, 5))); } catch (e) {} laterDot(); }
function laterAdd(v) { laterSave([{id: v.id, code: v.code, fname: v.fname, n: v.n, ts: v.ts || Date.now()}].concat(laterGet().filter(x => x.code !== v.code))); }
function laterDel(code) { laterSave(laterGet().filter(x => x.code !== code)); }
function laterDot() { const b = $('#goRoom'); if (b) b.classList.toggle('hasinv', laterGet().some(x => x.code !== RM.code)); }
const invPlace = v => '第' + NUM[v.n - 1] + '回・' + (CH[v.n - 1] ? CH[v.n - 1].title : '');
async function invAccept(v, say) {
  try { await rcall('/room/join', {code: v.code}); }
  catch (e) { if (e.code === 'noroom') laterDel(v.code); say(e.code === 'noroom' ? '這個房間已經關了。' : e.code === 'full' ? '房間已經坐滿六個人了。' : e.code === 'guest' ? '體驗帳號只能進邀請你的人開的房間。' : '連不上網路，請再試一次。', e); return; }
  laterDel(v.code);
  rcall('/room/answer', {id: v.id, yes: 1}).catch(() => {});
  iovOff(); itoastOff(); ovOff(); if (MOV.classList.contains('on')) movOff();
  enterRoom(v.code);
}
function invNo(v) {
  iovOff(); itoastOff(); laterAdd(v);
  rcall('/room/answer', {id: v.id, yes: 0}).catch(() => {});
  bubble('xm', '想玩的時候，按封面的「和朋友一起玩」，就找得到' + v.fname + '的房間。'); setTimeout(() => bubble(null), 4500);
}
function invWin(v) {
  INV.win.add(v.id); itoastOff(); hideToast(); stopVoice(); laterAdd(v);
  const d = IOV.firstChild;
  d.innerHTML = '<img class="art" src="img/xm_cheer.webp" alt="小沐" style="width:min(28%,110px)"><h2>' + esc(v.fname) + '邀請你一起玩！</h2><p>' + esc(invPlace(v)) + '</p><p class="mn">房號 ' + esc(v.code) + '</p><p class="rmsg" id="ivm" role="status"></p><div class="row"><button class="btn ghost" id="ivn">等一下</button><button class="btn green" id="ivy">進去一起玩</button></div><p class="mn">按「等一下」也沒關係，半小時內在封面的「和朋友一起玩」還找得到這個邀請。</p>';
  IOV.classList.add('on'); sfx('chime');
  const y = d.querySelector('#ivy');
  y.onclick = () => { y.disabled = true; invAccept(v, t => { d.querySelector('#ivm').textContent = t; y.disabled = false; }); };
  d.querySelector('#ivn').onclick = () => invNo(v);
}
function invCard(v) {
  INV.card.add(v.id); hideToast(); laterAdd(v);
  itoast.innerHTML = '<div class="tt"><b>👫 ' + esc(v.fname) + '邀請你一起玩</b><span>' + esc(invPlace(v)) + '・房號 ' + esc(v.code) + '</span></div><button class="go">進去</button><button class="x">等一下</button>';
  itoast.classList.add('on'); sfx('chime');
  itoast.querySelector('.go').onclick = () => invAccept(v, t => { itoast.querySelector('.tt span').textContent = t; });
  itoast.querySelector('.x').onclick = () => invNo(v);
  clearTimeout(itoast._t); itoast._t = setTimeout(itoastOff, 20000);
}
async function invCheck() {
  if (!isPlayer() || document.visibilityState !== 'visible' || cur === 'room' || CL.on || INV.busy || IOV.classList.contains('on')) return;
  INV.busy = true;
  let r; try { r = await rcall('/room/inbox'); } catch (e) { INV.busy = false; return; }
  INV.busy = false; laterDot();
  const v = (r.inv || [])[0];
  if (!v || cur === 'room' || INV.win.has(v.id)) return;
  if (cur === 'play' || (cur === 'walk' && window.XDW && XDW.busy())) { if (!INV.card.has(v.id)) invCard(v); return; }
  invWin(v);
}
setInterval(invCheck, 5000);
laterDot();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && cur === 'room') roomPoll(); });
window.XDRoom = {rcall, RAPI};
guestCheck();

/* ---------- 金幣：每一回最多 1000 枚，每 300 枚可以在上課時請老師換 1 次抽獎（2026-12-18 上線，之前做過的不補發） ---------- */
const COIN = {lg: 20, lgMax: 5, st: 200, mv: 100, lk: 40, bx: 50, rd: [0, 50, 100, 150], rv: 100, pt: 50, fr: 50, price: 300};
const dkey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const kn = o => Object.keys(o || {}).length;
const coinsIn = (c, n) => !c ? 0 :
  Math.min(COIN.lgMax, kn(c.lg)) * COIN.lg + Math.round(COIN.st * Math.min(kn(c.st), STORY[n]) / STORY[n]) + (c.mv ? COIN.mv : 0) +
  Math.min(5, kn(c.lk)) * COIN.lk + (c.bx ? COIN.bx : 0) + (COIN.rd[c.rd || 0] || 0) + (c.rv ? COIN.rv : 0) + (c.pt ? COIN.pt : 0) + (c.fr ? COIN.fr : 0);
const coinCalc = st => { const per = {}; let total = 0; CH.forEach(ch => { per[ch.n] = coinsIn(((st || {}).coin || {})[ch.n], ch.n); total += per[ch.n]; }); return {per, total}; };
const coinsOf = n => coinsIn((S.coin || {})[n], n);
const coinSpent = () => window.XD && XD.spent ? XD.spent() : 0;
const coinLeft = () => Math.max(0, coinCalc(S).total - coinSpent());
const COINSVG = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f6c843" stroke="#b7791f" stroke-width="1.6"/><circle cx="12" cy="12" r="6.6" fill="#f9d96a" stroke="#c98b1c" stroke-width="1.2"/><path d="M8.6 10.2a3.8 3.8 0 0 1 3.4-2.4" stroke="#fff6cf" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>';
let popN = 0;
function coinPop(g, why) {
  const d = document.createElement('div'); d.className = 'coinpop'; d.style.top = (11 + (popN++ % 3) * 8) + '%';
  d.setAttribute('role', 'status');
  d.innerHTML = COINSVG + '<b>+' + g + '</b>' + (why ? '<span>' + esc(why) + '</span>' : '');
  document.body.appendChild(d);
  setTimeout(() => { d.remove(); popN = Math.max(0, popN - 1); }, 2300);
  coinRefresh();
}
function coinRefresh() {
  const c = $('#coinChip'); if (c) c.innerHTML = COINSVG + '<span>金幣 <b>' + coinLeft() + '</b></span>';
  const cc = $('#campCoin'); if (cc) { cc.hidden = CL.on || !N; if (!cc.hidden) cc.innerHTML = COINSVG + '這一回 <b>' + coinsOf(N) + '</b>／1000 枚・口袋裡有 ' + coinLeft() + ' 枚'; }
  if (window.XDW && XDW.chips) XDW.chips();
}
/* 拿金幣：fn 把這一回的紀錄改好，多出來的就是這次拿到的 */
function award(n, fn, why) {
  if (CL.on || !n || !CH[n - 1]) return 0;
  S.coin = S.coin || {}; const c = S.coin[n] = S.coin[n] || {};
  const before = coinsIn(c, n); fn(c); const g = coinsIn(c, n) - before;
  if (g > 0) { save(); coinPop(g, why); }
  return g;
}
/* 複習：寶盒打開那天以外的日子，再回來玩鎖或閱讀挑戰 */
const review = (c, n) => { if (S.done[n] && c.d0 !== dkey()) c.rv = 1; };
function coinLogin() {
  if (CL.on || !window.XD) return;
  let cur = 1; for (let n = 7; n >= 1; n--) if (isOpen(n)) { cur = n; break; }
  award(cur, c => { c.lg = c.lg || {}; if (!c.lg[dkey()] && kn(c.lg) < COIN.lgMax) c.lg[dkey()] = 1; }, '今天登入');
}
/* 小金幣：看影片時真的有在播的秒數（快轉、拖曳不算） */
function watchTrack(v) {
  v.addEventListener('timeupdate', () => { const t = v.currentTime, d = t - (v._lt == null ? t : v._lt); if (d > 0 && d < 1.6) v._w = (v._w || 0) + d; v._lt = t; });
  v.addEventListener('seeking', () => { v._lt = v.currentTime; });
}
const watchedEnough = v => (v._w || 0) >= (v.duration || 0) * .85;
function coinPage() {
  const tot = coinCalc(S).total, sp = coinSpent(), left = Math.max(0, tot - sp);
  const rows = CH.filter(c => isOpen(c.n) || coinsOf(c.n) > 0).map(ch => {
    const n = ch.n, c = (S.coin || {})[n] || {}, rd = c.rd || 0;
    const it = [
      ['登入', Math.min(COIN.lgMax, kn(c.lg)) * COIN.lg, COIN.lg * COIN.lgMax, '每天 20 枚，最多 5 天（' + Math.min(COIN.lgMax, kn(c.lg)) + '／5 天）'],
      ['讀一讀短片', Math.round(COIN.st * Math.min(kn(c.st), STORY[n]) / STORY[n]), COIN.st, '每段從頭看到尾（' + Math.min(kn(c.st), STORY[n]) + '／' + STORY[n] + ' 段）'],
      ['音樂劇', c.mv ? COIN.mv : 0, COIN.mv, '看到最後'],
      ['五道鎖', Math.min(5, kn(c.lk)) * COIN.lk, COIN.lk * 5, '每道 40 枚（' + Math.min(5, kn(c.lk)) + '／5 道）'],
      ['寶盒獎勵', c.bx ? COIN.bx : 0, COIN.bx, '五道鎖都拿到金幣'],
      ['閱讀挑戰', COIN.rd[rd], COIN.rd[3], rd ? '已經拿到' + ['', '銅', '銀', '金'][rd] + '牌' : '銅牌 50、銀牌 100、金牌 150'],
      ['複習', c.rv ? COIN.rv : 0, COIN.rv, '寶盒打開後，隔天以後再回來玩鎖或閱讀挑戰'],
      ['寫信給子蘇老師', c.pt ? COIN.pt : 0, COIN.pt, '寄出一封信'],
      ['和朋友一起玩', c.fr ? COIN.fr : 0, COIN.fr, '和朋友開寶盒，或對戰打倒巨人']
    ];
    return '<h3 class="ptitle">第' + NUM[n - 1] + '回・' + esc(ch.place) + '<span class="cpn">' + coinsOf(n) + '／1000</span></h3><div class="ctab">' +
      it.map(x => '<div class="' + (x[1] >= x[2] ? 'ok' : '') + '"><b>' + (x[1] >= x[2] ? '✓ ' : '') + x[0] + '</b><small>' + esc(x[3]) + '</small><span>' + x[1] + '／' + x[2] + '</span></div>').join('') + '</div>';
  }).join('');
  return '<div class="csum"><div class="big">' + COINSVG + '<b>' + left + '</b><span>現在有的金幣</span></div><div><b>' + tot + '</b><span>一共拿到</span></div><div><b>' + sp + '</b><span>已經換掉</span></div></div>' +
    '<p class="mn" style="text-align:center">' + (GUEST ? '體驗帳號也能拿金幣。成為正式學員，每 300 枚就能在上課時請老師換 1 次抽獎。' : '每 300 枚，上課時可以請老師換 1 次抽獎；換剩的會留著，繼續存。' + (left >= COIN.price ? '你現在可以換 <b>' + Math.floor(left / COIN.price) + '</b> 次！' : '再拿 ' + (COIN.price - left % COIN.price) + ' 枚，就能換 1 次。')) + '</p>' +
    '<p class="mn" style="text-align:center">每一回最多拿 1000 枚，同一件事在同一回只算一次。</p>' + rows;
}

/* ---------- 老師帳號：預設全部過關；控制台可以把某一回、某一道鎖關起來示範 ---------- */
function tSet(n, m, open) {
  const was = !!S.done[n];
  S.tl = S.tl || {}; S.tl[n] = m; S.locks[n] = pc(m);
  S.done[n] = !!open && m === 31;
  /* 第一回變回未完成：選角色、走路教學也重來 */
  if (n === 1 && was && !S.done[n]) { S.wjob = {}; S.wskin = {}; delete S.seen.w1; delete S.seen.wstep; delete S.seen.wgrab; }
}
function teacherAll(on) {
  S.story = S.story || {};
  CH.forEach(c => {
    tSet(c.n, on ? 31 : 0, on);
    if (on) { const o = S.story[c.n] = S.story[c.n] || {}; for (let k = 1; k <= STORY[c.n]; k++) o[k] = 1; }
  });
  S.final = !!on; S.unlock = 0;
  if (on) Object.assign(S.seen, {map: 1, w1: 1, wstep: 1, wgrab: 1});
}
if (TCH && !S.tinit) { teacherAll(true); S.tinit = 1; save(); }
function teacherPanel() {
  const rows = () => CH.map(c => {
    const m = tlm(c.n), dn = !!S.done[c.n];
    return '<div class="tcr"><b>第' + NUM[c.n - 1] + '回</b><span class="tcl">' +
      [0, 1, 2, 3, 4].map(i => '<button data-n="' + c.n + '" data-i="' + i + '" class="' + (m >> i & 1 ? 'on' : '') + '" aria-label="第' + NUM[c.n - 1] + '回第' + NUM[i] + '道鎖' + (m >> i & 1 ? '：開了' : '：關著') + '">' + '①②③④⑤'[i] + '</button>').join('') +
      '<button data-n="' + c.n + '" data-c="1" class="tcc' + (dn ? ' on' : '') + '">' + (dn ? '寶盒開了' : '寶盒關著') + '</button></span></div>';
  }).join('') +
    '<div class="tcr"><b>收成關</b><span class="tcl"><button data-f="1" class="tcc' + (S.final ? ' on' : '') + '">' + (S.final ? '巨人倒下了' : '還沒打倒巨人') + '</button></span></div>';
  const mc = MAXCH();
  const d = ov('<h2>老師控制台</h2>' +
    '<h3 class="ptitle">我的畫面（上課示範用）</h3>' +
    '<p class="tcnote">綠色是完成，點一下關起來，再點一下打開。關掉任何一道鎖，寶盒也會關上；只關寶盒，進營地就會播打開寶盒。第一回關起來時，會重新選角色、重看走路教學。</p>' +
    '<div id="tcRows">' + rows() + '</div>' +
    '<div class="row"><button class="btn ghost" id="tcOff">全部關起來</button><button class="btn ghost" id="tcOn">全部完成</button></div>' +
    '<h3 class="ptitle">學生能玩到哪裡</h3>' +
    '<p class="tcnote">學生還是一回一回開；這裡決定最多開到哪一回，後面的會顯示「老師還沒開放」。體驗帳號照舊只能玩第一回。</p>' +
    '<div class="row"><select id="tcMax" aria-label="學生能玩到哪裡">' + CH.map(c => '<option value="' + c.n + '"' + (mc === c.n ? ' selected' : '') + '>開到第' + NUM[c.n - 1] + '回</option>').join('') + '<option value="8"' + (mc >= 8 ? ' selected' : '') + '>全部開放（含收成關）</option></select></div>' +
    '<p class="tcnote" id="tcMsg" role="status" style="text-align:center"></p>' +
    '<div class="row"><button class="btn" id="tcOk">好了</button></div>');
  const bind = () => {
    d.querySelectorAll('#tcRows button').forEach(b => b.onclick = () => {
      const n = +b.dataset.n;
      if (b.dataset.f) S.final = !S.final;
      else if (b.dataset.c) { if (S.done[n]) tSet(n, tlm(n), false); else tSet(n, 31, true); }
      else { const m = tlm(n) ^ 1 << +b.dataset.i; tSet(n, m, S.done[n] && m === 31); }
      S.unlock = 0; save(); sfx('clink');
      d.querySelector('#tcRows').innerHTML = rows(); bind();
    });
  };
  bind();
  d.querySelector('#tcOn').onclick = () => { teacherAll(true); save(); sfx('chime'); d.querySelector('#tcRows').innerHTML = rows(); bind(); };
  d.querySelector('#tcOff').onclick = () => { teacherAll(false); save(); sfx('clink'); d.querySelector('#tcRows').innerHTML = rows(); bind(); };
  const sel = d.querySelector('#tcMax'), msg = d.querySelector('#tcMsg');
  sel.onchange = async () => {
    const v = +sel.value; msg.textContent = '存檔中……';
    try { const r = await XD.setMaxch(v); msg.textContent = '存好了：學生' + (r >= 8 ? '全部都能玩，包括收成關。' : '最多能玩到第' + NUM[r - 1] + '回。'); }
    catch (e) { msg.textContent = '沒存到：' + (e.status === 404 ? 'xd-game 還沒更新。' : '連不上網路，請再試一次。'); sel.value = String(MAXCH()); }
  };
  d.querySelector('#tcOk').onclick = () => { ovOff(); openMap(); };
}

/* ---------- 角色情境版（第一回）：walk.js 用得到的東西 ---------- */
window.XDG = {
  $, esc, sleep, shuf, pick, NUM, ABCD, CH, STK, VO, GIFT, STORY, DP, DL,
  get S() { return S; }, get token() { return token; }, get muted() { return muted; }, get cur() { return cur; }, get CLon() { return CL.on; },
  save, rec, say, playFile, stopVoice, sfx, gv, cha, show, ov, ovOff, ovOn: () => $('#ov').classList.contains('on'), quiet,
  needStory, stRead, openStory, openChest, openMap, openPocket, enterCamp, isKid, mailSync, journey,
  isTeacher: () => !!(window.XD && XD.isTeacher()),
  lockOn, nextLi, got, coinsOf, coinLeft, coinCalc, COINSVG,
  grapeSVG, matHtml, othersHtml,
  judge: () => {},
  lockDone(n, li) { N = n; P = {n, li, list: [], i: 0}; lockDone(); },
  readingDone(n, g, first) { N = n; P = {n, li: 5, reading: true, list: [], i: 0, grapes: g, first}; readingDone(); }
};
(() => { const s = document.createElement('script'); s.src = 'walk.js?v=' + (window.XD_V || 1); document.body.appendChild(s); })();

renderTitle(); show('title');
setTimeout(coinLogin, 900);
setTimeout(helpAuto, 600);
}
