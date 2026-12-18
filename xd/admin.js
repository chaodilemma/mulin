/* 文言小寶盒・老師後台 */
(() => {
const G = window.GAME || {ch: []}, CH = G.ch;
const NUM = '一二三四五六七', ABC = 'ABCD', WK = '日一二三四五六';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const call = (p, b) => XD.api(p, Object.assign({tok: XD.teacherTok()}, b || {}));
const pad = n => String(n).padStart(2, '0');
const dt = ts => { if (!ts) return '—'; const d = new Date(ts); return (d.getMonth() + 1) + '/' + d.getDate() + '（' + WK[d.getDay()] + '）' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const hm = ts => { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const medal = g => g >= 17 ? '金' : g >= 13 ? '銀' : g >= 9 ? '銅' : '';
const monday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
const link = pw => location.origin + location.pathname + '?k=' + encodeURIComponent(pw) + '&openExternalBrowser=1';
const lineMsg = (name, pw) => name + '的家長您好：這是《咻——咚！》文言小寶盒的專屬連結，點開就能玩：\n' + link(pw) + '\n密碼：' + pw + '\n換手機或平板時，打開連結或輸入這組密碼就可以繼續玩，進度會接著上次。\n用 Chrome 或 Safari 打開，可以把遊戲加入主畫面，以後點「咻——咚」圖示就能玩。';

let root, tab = 'all', cache = {};
const css = `
#xda{position:fixed;inset:0;z-index:90;background:var(--paper,#fbf3e0);color:var(--ink,#2b2118);overflow:auto;font-size:16px}
#xda .xh{position:sticky;top:0;background:#3b2a4f;color:#fff;display:flex;align-items:center;gap:10px;padding:10px 14px;z-index:2;flex-wrap:wrap}
#xda .xh h2{margin:0;font-size:1.15rem;flex:1}
#xda .xt{display:flex;gap:6px;flex-wrap:wrap}
#xda .xt button,#xda .xx{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:6px 14px;font-size:.95rem;cursor:pointer}
#xda .xt button.xon{background:#e8b84a;color:#3b2a4f;border-color:#e8b84a;font-weight:700}
#xda .xbd{max-width:1080px;margin:0 auto;padding:16px 14px 60px}
#xda table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;margin:8px 0 18px}
#xda th,#xda td{padding:8px 10px;border-bottom:1px solid #eadfc6;text-align:left;vertical-align:top}
#xda th{background:#f2e4c4;font-size:.9rem;white-space:nowrap}
#xda tr.xoff td{color:#aaa}
#xda .xnm{font-weight:700;color:#3b2a4f;cursor:pointer;text-decoration:underline;text-underline-offset:3px;background:none;border:0;font-size:1rem;padding:0}
#xda .xcs{display:flex;gap:4px;flex-wrap:wrap}
#xda .xcp{display:inline-block;border-radius:8px;padding:1px 6px;font-size:.82rem;background:#efe6d2;white-space:nowrap}
#xda .xcp.金{background:#f6dd8f}#xda .xcp.銀{background:#e3e6ea}#xda .xcp.銅{background:#f0c9a2}
#xda .xcp.xok{background:#cfe6c8}
#xda .xb{background:#c77f22;color:#fff;border:0;border-radius:999px;padding:6px 14px;font-size:.92rem;cursor:pointer;margin:2px}
#xda .xb.xg{background:#fff;color:#3b2a4f;border:1.5px solid #c9b48a}
#xda .xb.xr{background:#fff;color:#b0412e;border:1.5px solid #e0b3a8}
#xda .xb.xwarn{background:#b0412e;color:#fff}
#xda .xcard{background:#fff;border-radius:14px;padding:12px 14px;margin:10px 0;border:1px solid #eadfc6}
#xda .xmut{color:#7a6a58;font-size:.9rem}
#xda .xbar{height:10px;background:#eee;border-radius:6px;overflow:hidden;margin-top:4px}
#xda .xbar i{display:block;height:100%;background:#3d8a4a}
#xda .xbar.xlo i{background:#b0412e}#xda .xbar.xmid i{background:#e0a030}
#xda .xadd{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#xda input{font-size:1rem;padding:8px 10px;border-radius:10px;border:1.5px solid #c9b48a;font-family:inherit}
#xda .xpw{font-family:ui-monospace,Consolas,monospace;font-size:1.05rem;letter-spacing:.08em}
#xda td b,#xda .xnm{white-space:nowrap}
#xda .xtoast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#3b2a4f;color:#fff;padding:10px 18px;border-radius:999px;z-index:95}
#xda .xflag{border:2px solid #b0412e}
#xda .xbad{display:inline-block;border-radius:8px;padding:1px 8px;font-size:.82rem;background:#efe6d2;margin-left:4px;white-space:nowrap}
#xda .xbad.r{background:#b0412e;color:#fff}#xda .xbad.o{background:#f6dd8f}#xda .xbad.g{background:#cfe6c8}
#xda .xmsg{border-radius:10px;padding:8px 10px;margin:6px 0;white-space:pre-wrap;line-height:1.7;overflow-wrap:anywhere}
#xda .xmsg .xmut{display:flex;justify-content:space-between;gap:8px;white-space:normal}
#xda .xw-s{background:#f7f1e3}#xda .xw-x{background:#efe3f7}#xda .xw-t{background:#fff6dc;border-left:4px solid #c77f22}
#xda .xw-s.xfl{background:#f8dcd6}
#xda textarea{width:100%;font:inherit;font-size:1rem;line-height:1.7;padding:8px 10px;border-radius:10px;border:1.5px solid #c9b48a;margin-top:6px;background:#fffdf7}
#xda select{font-size:1rem;padding:6px 8px;border-radius:10px;border:1.5px solid #c9b48a;font-family:inherit;background:#fff}
#xda .xtn{background:#b0412e;color:#fff;border-radius:999px;padding:0 7px;margin-left:4px;font-size:.8rem}
#xda .xdel{background:none;border:0;color:#b0412e;font-size:.85rem;cursor:pointer;padding:0}
#xda .xflt{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:6px}
#xda .xmod{position:fixed;inset:0;background:rgba(20,12,30,.55);z-index:5;display:flex;align-items:center;justify-content:center;padding:12px}
#xda .xmodc{background:#fbf3e0;border-radius:16px;max-width:660px;width:100%;max-height:92vh;overflow:auto;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
#xda .xchat{max-height:46vh;overflow:auto;margin:8px 0;background:#fff;border-radius:12px;padding:4px 8px}
#xda .xq{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
#xda .xq button{background:#fff;border:1.5px solid #c9b48a;border-radius:999px;padding:4px 10px;font-size:.9rem;cursor:pointer;font-family:inherit}
#xda .xq button:hover{background:#f6dd8f}
#xda .xonl{display:inline-flex;align-items:center;gap:6px;background:#e8f3e4;border:1.5px solid #3d8a4a;border-radius:999px;padding:4px 12px;cursor:pointer;font-size:.95rem;margin:2px;font-family:inherit}
#xda .xonl i{width:9px;height:9px;border-radius:50%;background:#3d8a4a;display:inline-block}
#xda .xkids{display:flex;flex-wrap:wrap;gap:6px 16px;margin:6px 0 10px}
@media (max-width:700px){#xda .xhs{display:none}#xda th,#xda td{padding:7px 6px}}
`;

function toast(t) { const d = document.createElement('div'); d.className = 'xtoast'; d.textContent = t; root.appendChild(d); setTimeout(() => d.remove(), 1800); }
async function copy(t, ok) {
  try { await navigator.clipboard.writeText(t); toast(ok || '複製好了'); }
  catch (e) { window.prompt('請長按或按 Ctrl+C 複製：', t); }
}
function twice(btn, label, fn) {
  btn.onclick = () => {
    if (btn.dataset.arm) { fn(); return; }
    btn.dataset.arm = 1; const old = btn.textContent; btn.textContent = label; btn.classList.add('xwarn');
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.arm; btn.textContent = old; btn.classList.remove('xwarn'); } }, 3500);
  };
}
const body = () => root.querySelector('.xbd');
const loading = () => { body().innerHTML = '<p class="xmut">讀取中……</p>'; };
const fail = e => { body().innerHTML = '<div class="xcard">讀不到資料（' + esc(e.message) + '）。請檢查網路，或重新整理後再登入一次。</div>'; };

function open() {
  if (!document.getElementById('xdacss')) { const s = document.createElement('style'); s.id = 'xdacss'; s.textContent = css; document.head.appendChild(s); }
  root = document.getElementById('xda');
  if (!root) { root = document.createElement('div'); root.id = 'xda'; document.body.appendChild(root); }
  root.hidden = false;
  root.innerHTML = '<div class="xh"><h2>老師後台</h2><div class="xt">' + [['all', '總表'], ['coin', '金幣'], ['mail', '信箱'], ['room', '房間'], ['qz', '搶答題庫'], ['q', '題目分析'], ['ro', '名單與密碼'], ['log', '課堂紀錄']].map(t => '<button data-t="' + t[0] + '">' + t[1] + '</button>').join('') + '</div><button class="xx" id="xdaX">回遊戲</button></div><div class="xbd"></div>';
  root.querySelector('#xdaX').onclick = () => { closeModal(); clearInterval(mailTimer); clearInterval(roomTimer); root.hidden = true; if (window.XDMail) XDMail.sync(true); };
  root.querySelectorAll('.xt button').forEach(b => b.onclick = () => go(b.dataset.t));
  cache = {};
  mailBadge();
  go(tab);
}
async function mailBadge() {
  if (!window.XDMail) return;
  try {
    const r = await XDMail.mcall('/t/mail/count'), b = root.querySelector('.xt button[data-t="mail"]');
    if (b) b.innerHTML = '信箱' + (r.pending ? '<span class="xtn">' + (r.flag ? '！' : '') + r.pending + '</span>' : '');
  } catch (e) {}
}
function go(t) { tab = t; root.querySelectorAll('.xt button').forEach(b => b.classList.toggle('xon', b.dataset.t === t)); root.scrollTop = 0; clearInterval(roomTimer); ({all: overview, coin: coins, mail, room: rooms, qz: quizTab, q: questions, ro: roster, log: logs})[t](); }

/* ---------- 總表 ---------- */
const STORY = {1: 9, 2: 9, 3: 7, 4: 6, 5: 5, 6: 5, 7: 5};
const stN = (p, n) => Object.keys(((p || {}).story || {})[n] || {}).length;
const mvChips = p => [1, 2, 3, 4, 5, 6, 7].filter(n => ((p || {}).mv || {})[n]).map(n => '<span class="xcp">' + NUM[n - 1] + '</span>').join('');
const stChips = p => [1, 2, 3, 4, 5, 6, 7].filter(n => stN(p, n)).map(n => { const r = stN(p, n), ok = r >= STORY[n]; return '<span class="xcp' + (ok ? ' xok' : '') + '">' + NUM[n - 1] + '・' + (ok ? '讀完' : r + '/' + STORY[n]) + '</span>'; }).join('');
async function overview() {
  loading();
  let r; try { r = await call('/t/overview', {since: monday()}); } catch (e) { fail(e); return; }
  const ses = {}, pro = {}, rd = {};
  r.sessions.forEach(x => ses[x.sid] = x);
  r.progress.forEach(x => { try { pro[x.sid] = JSON.parse(x.state); } catch (e) {} });
  r.reads.forEach(x => { (rd[x.sid] = rd[x.sid] || {})[x.n] = x; });
  const list = r.students.slice().sort((a, b) => b.active - a.active || a.id - b.id);
  if (!list.length) { body().innerHTML = '<div class="xcard">名單裡還沒有孩子。到「名單與密碼」新增，系統會給每個孩子一組密碼。</div>'; return; }
  body().innerHTML = '<p class="xmut">遊玩時間只算畫面開著、而且兩分鐘內有在操作的時間。點名字可以看每一次的紀錄。</p>' +
    '<table><thead><tr><th>名字</th><th>最近一次</th><th>本週</th><th class="xhs">累計</th><th>音樂劇</th><th>讀故事</th><th>寶盒</th><th>閱讀挑戰</th></tr></thead><tbody>' +
    list.map(s => {
      const x = ses[s.id] || {}, p = pro[s.id] || {}, done = Object.keys(p.done || {}).filter(k => p.done[k]).length, rr = rd[s.id] || {};
      const chips = [1, 2, 3, 4, 5, 6, 7].filter(n => rr[n]).map(n => { const g = rr[n].g || 0, m = medal(g); return '<span class="xcp ' + m + '">' + NUM[n - 1] + '・' + g + '顆' + (m ? m : '') + '</span>'; }).join('');
      return '<tr class="' + (s.active ? '' : 'xoff') + '"><td><button class="xnm" data-id="' + s.id + '">' + esc(s.name) + '</button>' + (s.active ? '' : '<br><span class="xmut">已停用</span>') + '</td><td>' + dt(x.last) + '</td><td>' + (x.week || 0) + ' 分</td><td class="xhs">' + (x.total || 0) + ' 分</td><td><div class="xcs">' + (mvChips(p) || '<span class="xmut">—</span>') + '</div></td><td><div class="xcs">' + (stChips(p) || '<span class="xmut">—</span>') + '</div></td><td>' + done + '／7' + (p.final ? '・收成' : '') + '</td><td><div class="xcs">' + (chips || '<span class="xmut">還沒挑戰</span>') + '</div></td></tr>';
    }).join('') + '</tbody></table>';
  body().querySelectorAll('.xnm').forEach(b => b.onclick = () => person(+b.dataset.id, list.find(s => s.id === +b.dataset.id)));
  guestTags();
}
/* ---------- 金幣：每 300 枚換 1 次抽獎（老師幫學生換，剩下的留著） ---------- */
const PRICE = 300;
async function coins() {
  loading();
  let r, rd;
  try { r = await call('/t/overview', {since: monday()}); } catch (e) { fail(e); return; }
  try { rd = (await call('/t/redeems')).redeems || []; }
  catch (e) { body().innerHTML = '<div class="xcard">' + (e.status === 404 ? 'xd-game 還沒更新，金幣兌換暫時不能用。' : '讀不到兌換紀錄（' + esc(e.message) + '）。') + '</div>'; return; }
  let gs = new Set(); try { gs = new Set((await rcall('/t/room/guest/list')).guests.map(x => x.sid)); } catch (e) {}
  const pro = {}, sp = {};
  r.progress.forEach(x => { try { pro[x.sid] = JSON.parse(x.state); } catch (e) {} });
  rd.forEach(x => sp[x.sid] = (sp[x.sid] || 0) + x.coins);
  const calc = st => window.XDG && XDG.coinCalc ? XDG.coinCalc(st) : {per: {}, total: 0};
  const list = r.students.filter(s => s.active).sort((a, b) => a.id - b.id);
  const nm = id => { const s = r.students.find(x => x.id === id); return s ? s.name : '（已刪除）'; };
  const info = {};
  body().innerHTML = '<p class="xmut">每 300 枚換 1 次抽獎，換剩的金幣留著繼續存。學生在遊戲裡看到的數字，要重新打開遊戲才會更新。體驗帳號看得到金幣，但不能換。</p>' +
    (list.length ? '<table><thead><tr><th>名字</th><th>一共拿到</th><th>已換</th><th>剩下</th><th>兌換</th></tr></thead><tbody>' + list.map(s => {
      const c = calc(pro[s.id] || {}), used = sp[s.id] || 0, left = Math.max(0, c.total - used), can = Math.floor(left / PRICE), g = gs.has(s.id);
      info[s.id] = {left, g};
      const per = [1, 2, 3, 4, 5, 6, 7].filter(n => c.per[n]).map(n => '<span class="xcp">' + NUM[n - 1] + '・' + c.per[n] + '</span>').join('');
      return '<tr><td><b>' + esc(s.name) + '</b>' + (g ? '<br><span class="xmut">體驗帳號</span>' : '') + (per ? '<div>' + per + '</div>' : '') + '</td><td>' + c.total + '</td><td>' + used + '</td><td><b>' + left + '</b></td><td>' +
        (g ? '<span class="xmut">不能換</span>' : can ? [1, 2, 3].filter(d => d <= can).map(d => '<button class="xb" data-sid="' + s.id + '" data-d="' + d + '">換 ' + d + ' 次</button>').join('') + (can > 3 ? '<button class="xb xg" data-sid="' + s.id + '" data-d="' + can + '">全部換（' + can + ' 次）</button>' : '') : '<span class="xmut">還差 ' + (PRICE - left % PRICE) + ' 枚</span>') + '</td></tr>';
    }).join('') + '</tbody></table>' : '<div class="xcard">名單裡還沒有孩子。</div>') +
    '<h3>兌換紀錄</h3>' + (rd.length ? '<table><thead><tr><th>時間</th><th>名字</th><th>換了</th><th></th></tr></thead><tbody>' + rd.slice(0, 200).map(x => '<tr><td>' + dt(x.ts) + '</td><td>' + esc(nm(x.sid)) + '</td><td>' + x.draws + ' 次抽獎（' + x.coins + ' 枚）</td><td><button class="xb xr" data-u="' + x.id + '">撤銷</button></td></tr>').join('') + '</tbody></table>' : '<p class="xmut">還沒有兌換紀錄。</p>');
  body().querySelectorAll('button[data-d]').forEach(b => b.onclick = async () => {
    const sid = +b.dataset.sid, d = +b.dataset.d;
    if (info[sid].g || info[sid].left < d * PRICE) return;
    b.disabled = true;
    try { await call('/t/redeem', {sid, draws: d}); toast(nm(sid) + '換了 ' + d + ' 次抽獎，扣 ' + d * PRICE + ' 枚'); coins(); }
    catch (e) { b.disabled = false; toast('沒換成功：' + (e.status === 404 ? 'xd-game 還沒更新' : e.message)); }
  });
  body().querySelectorAll('button[data-u]').forEach(b => twice(b, '再按一次撤銷', async () => {
    try { await call('/t/unredeem', {id: +b.dataset.u}); toast('撤銷了，金幣還給學生'); coins(); } catch (e) { toast('沒撤銷成功：' + e.message); }
  }));
}
const EVT = {
  lock: e => '第' + NUM[e.n - 1] + '回打開「' + ['找一找', '動詞配對', '唸唸看', '巨人出題', '答一答'][e.d.li] + '」' + (e.d.first ? '' : '（再玩一次）'),
  chest: e => '第' + NUM[e.n - 1] + '回打開寶盒',
  read: e => '第' + NUM[e.n - 1] + '回閱讀挑戰：' + e.d.g + ' 顆葡萄' + (medal(e.d.g) ? '・' + medal(e.d.g) + '牌' : ''),
  qa: e => '第' + NUM[e.n - 1] + '回答一答：第一次就' + (e.d.ok ? '選對' : '選錯（選了 ' + ABC[e.d.f] + '）'),
  final: () => '收成關：打倒巨人',
  mv: e => '第' + NUM[e.n - 1] + '回看完音樂劇',
  story: e => '第' + NUM[e.n - 1] + '回讀完第 ' + e.d.p + ' 段' + (e.d.room ? '（陪讀）' : ''),
  coop: e => '第' + NUM[e.n - 1] + '回和朋友一起開寶盒（' + (e.d.m || 2) + ' 個人）',
  signup: e => '體驗帳號玩完第一回，看到報名卡',
  job: e => '選了身分：' + ({shepherd_m: '小牧童', shepherd_f: '牧羊女', runner_m: '傳令兵（男）', runner_f: '傳令兵（女）', scribe_m: '書記官（男）', scribe_f: '書記官（女）', guard_m: '小兵（男）', guard_f: '小兵（女）'}[e.d.j] || e.d.j),
  duel: e => '第' + NUM[e.n - 1] + '回和朋友對戰打巨人：第 ' + (e.d.p || '?') + ' 名（' + (e.d.m || 2) + ' 個人・' + (e.d.t || 0) + ' 秒・答錯 ' + (e.d.ng || 0) + ' 次）'
};
async function person(id, s) {
  loading();
  let r; try { r = await call('/t/student', {sid: id}); } catch (e) { fail(e); return; }
  const ev = r.events.map(e => { let d = {}; try { d = JSON.parse(e.data); } catch (x) {} return Object.assign({}, e, {d}); });
  const p = (r.progress && r.progress.s) || {};
  const tot = r.sessions.reduce((a, x) => a + x.minutes, 0);
  const rows = [1, 2, 3, 4, 5, 6, 7].map(n => {
    const reads = ev.filter(e => e.type === 'read' && e.n === n), best = reads.reduce((a, e) => Math.max(a, e.d.g || 0), 0);
    const qa = ev.filter(e => e.type === 'qa' && e.n === n).sort((a, b) => a.ts - b.ts)[0];
    const sr = stN(p, n);
    return '<tr><td>第' + NUM[n - 1] + '回</td><td>' + ((p.mv || {})[n] ? '✓' : '') + '</td><td>' + (sr ? (sr >= STORY[n] ? '✓ 讀完' : sr + '／' + STORY[n] + ' 段') : '') + '</td><td>' + Math.min((p.locks || {})[n] || 0, 5) + '／5</td><td>' + ((p.done || {})[n] ? '✓' : '') + '</td><td>' + (reads.length ? best + ' 顆' + (medal(best) ? '・' + medal(best) : '') + '<span class="xmut">（' + reads.length + ' 次）</span>' : '') + '</td><td>' + (qa ? (qa.d.ok ? '✓ 一次就對' : '✗ 先選了 ' + ABC[qa.d.f]) : '') + '</td></tr>';
  }).join('');
  body().innerHTML = '<p><button class="xb xg" id="back">← 回總表</button></p><h3>' + esc(s ? s.name : '') + '</h3>' +
    '<div class="xcard">一共玩了 ' + r.sessions.length + ' 次，合計 ' + tot + ' 分鐘。</div>' +
    '<h4>各回進度</h4><table><thead><tr><th>回</th><th>音樂劇</th><th>讀故事</th><th>鎖</th><th>寶盒</th><th>閱讀挑戰最高</th><th>答一答</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<h4>每一次玩的時間</h4>' + (r.sessions.length ? '<table><thead><tr><th>日期</th><th>時間</th><th>分鐘</th></tr></thead><tbody>' + r.sessions.map(x => '<tr><td>' + dt(x.start).replace(/ ?\d\d:\d\d$/, '') + '</td><td>' + hm(x.start) + '～' + hm(x.last) + '</td><td>' + x.minutes + '</td></tr>').join('') + '</tbody></table>' : '<p class="xmut">還沒有紀錄。</p>') +
    '<h4>最近做了什麼</h4>' + (ev.length ? '<table><tbody>' + ev.slice(0, 120).map(e => '<tr><td class="xmut" style="white-space:nowrap">' + dt(e.ts) + '</td><td>' + esc((EVT[e.type] || (() => e.type))(e)) + '</td></tr>').join('') + '</tbody></table>' : '<p class="xmut">還沒有紀錄。</p>');
  body().querySelector('#back').onclick = overview;
}

/* ---------- 題目分析 ---------- */
let qn = 1;
async function questions() {
  loading();
  try {
    if (!cache.read) cache.read = (await call('/t/events', {type: 'read'})).events;
    if (!cache.qa) cache.qa = (await call('/t/events', {type: 'qa'})).events;
    if (!cache.names) cache.names = (await call('/t/students')).students;
  } catch (e) { fail(e); return; }
  const parse = a => a.map(e => { let d = {}; try { d = JSON.parse(e.data); } catch (x) {} return Object.assign({}, e, {d}); });
  const R = parse(cache.read), QA = parse(cache.qa);
  const firstOf = (arr, n) => { const m = {}; arr.filter(e => e.n === n).sort((a, b) => a.ts - b.ts).forEach(e => { if (!m[e.sid]) m[e.sid] = e; }); return Object.values(m); };
  const c = CH[qn - 1] || {}, rq = c.reading || [], fr = firstOf(R, qn), fq = firstOf(QA, qn);
  const stat = rq.map((q, i) => {
    const ans = fr.filter(e => e.d.f && e.d.f[i] != null), ok = ans.filter(e => e.d.f[i] === q.ans).length;
    const wrong = {}; ans.forEach(e => { if (e.d.f[i] !== q.ans) wrong[e.d.f[i]] = (wrong[e.d.f[i]] || 0) + 1; });
    const top = Object.entries(wrong).sort((a, b) => b[1] - a[1])[0];
    return {i, q, n: ans.length, ok, rate: ans.length ? ok / ans.length : null, top};
  });
  const sorted = stat.slice().sort((a, b) => (a.rate == null) - (b.rate == null) || (a.rate || 0) - (b.rate || 0));
  const qaOk = fq.filter(e => e.d.ok).length;
  body().innerHTML = '<div class="xcs" style="margin-bottom:10px">' + [1, 2, 3, 4, 5, 6, 7].map(n => '<button class="xb ' + (n === qn ? '' : 'xg') + '" data-n="' + n + '">第' + NUM[n - 1] + '回</button>').join('') + '</div>' +
    '<p class="xmut">只算每個孩子第一次挑戰時，每一題第一次選的答案。答對比例最低的排在最上面，上課可以挑來講。</p>' +
    '<div class="xcard"><b>答一答</b>：' + (fq.length ? fq.length + ' 人作答，第一次就選對 ' + qaOk + ' 人（' + Math.round(qaOk / fq.length * 100) + '%）' : '還沒有人作答') + '</div>' +
    '<h4>閱讀挑戰（' + fr.length + ' 人挑戰過）</h4>' +
    sorted.map(x => {
      const pct = x.rate == null ? null : Math.round(x.rate * 100), cls = pct == null ? '' : pct < 50 ? 'xlo' : pct < 80 ? 'xmid' : '';
      return '<div class="xcard"><div class="xmut">第 ' + (x.i + 1) + ' 題・' + esc(x.q.d) + '・' + esc(x.q.m) + '</div><div>' + esc(x.q.q) + '</div>' +
        (x.n ? '<div class="xbar ' + cls + '"><i style="width:' + pct + '%"></i></div><div class="xmut">第一次就答對 ' + x.ok + '／' + x.n + ' 人（' + pct + '%）' + (x.top ? '；最多人選錯的是（' + ABC[x.top[0]] + '）' + esc(x.q.opts[x.top[0]]) + '，' + x.top[1] + ' 人' : '') + '</div>' : '<div class="xmut">還沒有人作答</div>') +
        '<div class="xmut">正確答案（' + ABC[x.q.ans] + '）' + esc(x.q.opts[x.q.ans]) + '</div></div>';
    }).join('');
  body().querySelectorAll('[data-n]').forEach(b => b.onclick = () => { qn = +b.dataset.n; questions(); });
}

/* ---------- 名單與密碼 ---------- */
async function roster() {
  loading();
  let r; try { r = await call('/t/overview', {since: monday()}); } catch (e) { fail(e); return; }
  const list = r.students.slice().sort((a, b) => b.active - a.active || a.id - b.id);
  body().innerHTML = '<div class="xcard"><div class="xadd"><input id="nn" maxlength="20" placeholder="孩子的名字（不用全名）"><button class="xb" id="addb">新增</button></div><p class="xmut">新增後系統會給一組 6 位數字密碼。按「複製 LINE 訊息」貼給家長，裡面有專屬連結和密碼。</p></div>' +
    (list.length ? '<table><thead><tr><th>名字</th><th>密碼</th><th>傳給家長</th><th>語音</th><th>管理</th></tr></thead><tbody>' + list.map(s =>
      '<tr class="' + (s.active ? '' : 'xoff') + '" data-id="' + s.id + '"><td><b>' + esc(s.name) + '</b>' + (s.active ? '' : '<br><span class="xmut">已停用</span>') + '</td><td class="xpw">' + esc(s.pw) + '</td><td>' +
      (s.active ? '<button class="xb" data-a="msg">複製 LINE 訊息</button><button class="xb xg" data-a="link">複製連結</button>' : '') + '</td><td class="xv" data-sid="' + s.id + '"><span class="xmut">…</span></td><td>' +
      '<button class="xb xg" data-a="ren">改名</button><button class="xb xg" data-a="pw">換密碼</button><button class="xb xg" data-a="act">' + (s.active ? '停用' : '啟用') + '</button><button class="xb xr" data-a="del">刪除</button></td></tr>').join('') + '</tbody></table>' : '') +
    '<p class="xmut">語音：「和朋友一起玩」房間裡的「按住說話」。正式學員預設開，體驗帳號預設關，按一下就切換。</p><p class="xmut">停用：孩子暫時進不去，紀錄留著。刪除：連同所有紀錄一起刪掉，不能復原。換密碼：舊密碼和舊連結立刻失效，要把新的傳給家長。</p>';
  const add = async () => {
    const v = body().querySelector('#nn').value.trim(); if (!v) return;
    try { const x = await call('/t/add', {name: v}); toast(x.name + ' 的密碼：' + x.pw); roster(); } catch (e) { toast('新增失敗：' + e.message); }
  };
  body().querySelector('#addb').onclick = add;
  body().querySelector('#nn').onkeydown = e => { if (e.key === 'Enter') add(); };
  body().querySelectorAll('tr[data-id]').forEach(tr => {
    const s = list.find(x => x.id === +tr.dataset.id), B = a => tr.querySelector('[data-a="' + a + '"]');
    if (B('msg')) B('msg').onclick = () => copy(lineMsg(s.name, s.pw), '複製好了，貼到 LINE 就可以');
    if (B('link')) B('link').onclick = () => copy(link(s.pw), '連結複製好了');
    B('ren').onclick = async () => { const v = prompt('新的名字：', s.name); if (!v || !v.trim()) return; try { await call('/t/upd', {sid: s.id, name: v.trim()}); roster(); } catch (e) { toast('改名失敗'); } };
    twice(B('pw'), '確定換？', async () => { try { const x = await call('/t/upd', {sid: s.id, pw: 'new'}); toast('新密碼：' + x.pw); roster(); } catch (e) { toast('換密碼失敗'); } });
    B('act').onclick = async () => { try { await call('/t/upd', {sid: s.id, active: !s.active}); roster(); } catch (e) { toast('失敗'); } };
    twice(B('del'), '確定刪除？', async () => { try { await call('/t/del', {sid: s.id}); toast('刪除了'); roster(); } catch (e) { toast('刪除失敗'); } });
  });
  guestTags(); voiceCol();
}
/* 語音開關：正式學員預設開、體驗帳號預設關；老師按一下切換 */
async function voiceCol() {
  if (!window.XDRoom) return;
  let c, g; try { [c, g] = await Promise.all([rcall('/t/voice/list'), rcall('/t/room/guest/list')]); } catch (e) { body().querySelectorAll('td.xv').forEach(td => { td.innerHTML = '<span class="xmut">讀不到</span>'; }); return; }
  const cfg = {}; c.cfg.forEach(x => { cfg[x.sid] = !!x.ok; });
  const gs = new Set(g.guests.map(x => x.sid));
  body().querySelectorAll('td.xv').forEach(td => {
    const sid = +td.dataset.sid, on = sid in cfg ? cfg[sid] : !gs.has(sid);
    td.innerHTML = '<button class="xb' + (on ? '' : ' xg') + '">' + (on ? '🎤 開' : '🔇 關') + '</button>';
    td.firstChild.onclick = async () => { td.firstChild.disabled = true; try { await rcall('/t/voice/set', {sid, ok: !on}); toast((on ? '關掉' : '打開') + '語音了'); voiceCol(); } catch (e) { toast('切換失敗'); td.firstChild.disabled = false; } };
  });
}
/* 房間裡的語音：老師在「看房間」點來聽；房間關了就刪掉 */
const vHtml = x => { const v = String(x.text).split('|'); return '<button class="xb xg xvp" data-v="' + (+v[0]) + '">▶ 🎤 ' + (+v[1] || 1) + ' 秒</button>'; };
let xAud = null;
async function xvPlay(code, b) {
  try {
    const r = await rcall('/room/voice', {code, id: +b.dataset.v});
    if (xAud) xAud.pause();
    xAud = new Audio('data:' + r.mime + ';base64,' + r.data); xAud.play().catch(() => toast('這台電腦播不了這段錄音'));
  } catch (e) { b.disabled = true; b.textContent = '🎤 錄音已刪除'; }
}

/* ---------- 課堂紀錄 ---------- */
async function logs() {
  loading();
  let r; try { r = await call('/t/logs'); } catch (e) { fail(e); return; }
  const L = r.logs.map(x => { let d = {}; try { d = JSON.parse(x.data); } catch (e) {} return Object.assign({id: x.id, ts: x.ts}, {d}); });
  if (!L.length) { body().innerHTML = '<div class="xcard">還沒有課堂紀錄。上課用「課堂模式」，按「結束本回」後就會存到這裡。</div>'; return; }
  body().innerHTML = L.map(x => {
    const d = x.d, teams = (d.teams || []).map(t => esc(t.name) + ' ' + t.score + ' 分（' + (t.mem || []).map(esc).join('、') + '）').join('；');
    const st = Object.entries(d.stats || {}).sort((a, b) => b[1] - a[1]).map(e => esc(e[0]) + ' ' + e[1]).join('、');
    return '<div class="xcard"><b>' + esc(d.date || dt(x.ts)) + '　第' + NUM[(d.n || 1) - 1] + '回</b>　<span class="xmut">' + (d.mode === 'all' ? '全班一起' : '兩隊輪流') + '</span>' +
      '<div>' + (d.mode === 'all' ? '全班打中巨人 ' + (d.cls || 0) + ' 次' : teams) + '</div>' +
      (st ? '<div class="xmut">答對：' + st + '</div>' : '') +
      (d.gift ? '<div class="xmut">寶盒禮物：' + esc(d.gift) + '</div>' : '') +
      ((d.draws || []).length ? '<div class="xmut">驚喜卡：' + d.draws.map(w => esc(w.team) + '抽到' + esc(w.card)).join('、') + '</div>' : '') +
      '<div style="text-align:right"><button class="xb xr" data-id="' + x.id + '">刪除這筆</button></div></div>';
  }).join('') + '<p style="text-align:right"><button class="xb xr" id="clr">全部清空</button></p>';
  body().querySelectorAll('[data-id]').forEach(b => twice(b, '確定刪除？', async () => { try { await call('/t/logdel', {id: +b.dataset.id}); logs(); } catch (e) { toast('刪除失敗'); } }));
  twice(body().querySelector('#clr'), '確定全部清空？', async () => { try { await call('/t/logdel', {id: 'all'}); logs(); } catch (e) { toast('清空失敗'); } });
}

/* ---------- 信箱：孩子的信、寫信給孩子、聊天視窗 ---------- */
const MF = {sid: 0, n: -1, pend: false};
const PLACE = n => n ? '第' + NUM[n - 1] + '回' : '和子蘇老師聊天';
let QUICK = [], STU = {}, mailTimer = 0, chatTimer = 0, modalOpen = false, lastSig = '';
function modal(html) {
  closeModal();
  const m = document.createElement('div'); m.className = 'xmod'; m.innerHTML = '<div class="xmodc">' + html + '</div>';
  root.appendChild(m); modalOpen = true;
  m.addEventListener('click', e => { if (e.target === m) closeModal(); });
  return m.firstChild;
}
function closeModal() { if (root) root.querySelectorAll('.xmod').forEach(x => x.remove()); modalOpen = false; clearInterval(chatTimer); }
const dirty = () => !!body().querySelector('textarea[data-dirty]');
async function mail(silent) {
  if (!silent) loading();
  if (!window.XDMail) { body().innerHTML = '<div class="xcard">信箱還沒載入，請重新整理一次。</div>'; return; }
  let r; try { r = await XDMail.mcall('/t/mail'); } catch (e) { if (!silent) fail(e); return; }
  mailBadge();
  QUICK = r.quick || []; STU = {}; r.students.forEach(s => { STU[s.id] = s; });
  clearInterval(mailTimer);
  mailTimer = setInterval(() => { if (root.hidden || tab !== 'mail') { clearInterval(mailTimer); return; } mail(true); }, 15000);
  const sig = JSON.stringify([r.letters.map(m => m.id + ':' + m.done + ':' + m.seen + ':' + (m.draft ? 1 : 0)), r.online, r.cfg]);
  if (silent && (sig === lastSig || modalOpen || dirty())) return;
  lastSig = sig;
  const off = new Set(r.cfg.filter(c => !c.xm).map(c => c.sid));
  const th = {};
  r.letters.forEach(m => { const k = m.sid + '-' + m.n; (th[k] = th[k] || {sid: m.sid, n: m.n, msgs: []}).msgs.push(m); });
  let list = Object.values(th).filter(t => STU[t.sid]).map(t => {
    const ss = t.msgs.filter(m => m.who === 's');
    t.pend = ss.some(m => !m.done); t.flag = ss.some(m => m.flag && !m.done); t.everFlag = ss.some(m => m.flag);
    t.last = t.msgs[t.msgs.length - 1].ts; t.lastS = ss[ss.length - 1];
    return t;
  });
  const all = list.length;
  if (MF.sid) list = list.filter(t => t.sid === MF.sid);
  if (MF.n >= 0) list = list.filter(t => t.n === MF.n);
  if (MF.pend) list = list.filter(t => t.pend);
  list.sort((a, b) => b.flag - a.flag || b.pend - a.pend || b.last - a.last);
  const online = (r.online || []).filter(o => STU[o.sid] && STU[o.sid].active);
  const kids = r.students.filter(s => s.active || list.some(t => t.sid === s.id));
  body().innerHTML = '<div class="xcard"><div class="xflt"><button class="xb" id="cmp">✉ 寫信給孩子</button><button class="xb xg" id="qed">編輯快速鼓勵句</button></div>' +
    '<div style="margin-top:4px"><b>現在在玩：</b>' + (online.length ? online.map(o => '<button class="xonl" data-sid="' + o.sid + '"><i></i>' + esc(STU[o.sid].name) + '</button>').join('') : '<span class="xmut">目前沒有孩子在玩</span>') + '</div>' +
    '<p class="xmut" style="margin:6px 0 0">點「現在在玩」的名字，就能打開聊天視窗。這一頁和聊天視窗開著時，孩子的回覆不另外寄 Email（標示「請優先看」的信例外）。</p></div>' +
    '<div class="xcard"><div class="xflt">' +
    '<select id="fs"><option value="0">全部孩子</option>' + kids.map(s => '<option value="' + s.id + '"' + (MF.sid === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select>' +
    '<select id="fn"><option value="-1">全部</option><option value="0"' + (MF.n === 0 ? ' selected' : '') + '>和子蘇老師聊天</option>' + [1, 2, 3, 4, 5, 6, 7].map(n => '<option value="' + n + '"' + (MF.n === n ? ' selected' : '') + '>第' + NUM[n - 1] + '回</option>').join('') + '</select>' +
    '<label><input type="checkbox" id="fp"' + (MF.pend ? ' checked' : '') + '> 只看還沒回的</label>' +
    '<button class="xb xg" id="frf">重新整理</button></div>' +
    '<p class="xmut" style="margin:4px 0 0">孩子寄出每一回的第一封信，小沐會先回一句；孩子的信會先擬好回信草稿放在下面，改好再按「送出回信」，孩子才看得到。' + (r.ai ? '' : '<br><b>Claude 金鑰還沒設定：目前沒有小沐回應，也沒有草稿。</b>') + '</p></div>' +
    (list.length ? list.map(t => threadHtml(t, STU[t.sid], off.has(t.sid), r.ai, r.ask)).join('') : '<div class="xcard">' + (all ? '沒有符合條件的信。' : '還沒有信件。可以按「寫信給孩子」先寫給他們。') + '</div>');
  const B = body();
  B.querySelector('#cmp').onclick = () => compose(r.students);
  B.querySelector('#qed').onclick = quickEdit;
  B.querySelectorAll('.xonl').forEach(b => b.onclick = () => chat(+b.dataset.sid, 0));
  B.querySelector('#fs').onchange = e => { MF.sid = +e.target.value; mail(); };
  B.querySelector('#fn').onchange = e => { MF.n = +e.target.value; mail(); };
  B.querySelector('#fp').onchange = e => { MF.pend = e.target.checked; mail(); };
  B.querySelector('#frf').onclick = () => mail();
  B.querySelectorAll('textarea').forEach(t => t.oninput = () => { t.dataset.dirty = 1; });
  B.querySelectorAll('.xth').forEach(card => {
    const sid = +card.dataset.sid, n = +card.dataset.n, tx = card.querySelector('textarea'), Q = a => card.querySelector('[data-a="' + a + '"]');
    Q('chat').onclick = () => chat(sid, n);
    Q('xm').onclick = async () => { const on = off.has(sid); try { await XDMail.mcall('/t/mail/xm', {sid, on}); toast(on ? '小沐回應打開了' : '小沐回應關掉了'); mail(); } catch (e) { toast('切換失敗'); } };
    Q('send').onclick = async () => {
      const v = tx.value.trim(); if (!v) { toast('回信是空的'); return; }
      const b = Q('send'); b.disabled = true; b.textContent = '寄出中……';
      try { await XDMail.mcall('/t/mail/send', {sids: [sid], n, text: v}); toast('回信送出了，孩子打開信箱就會看到'); delete tx.dataset.dirty; mail(); }
      catch (e) { b.disabled = false; b.textContent = '送出回信'; toast('送出失敗：' + e.message); }
    };
    if (Q('re')) Q('re').onclick = async () => {
      const b = Q('re'); b.disabled = true; b.textContent = '重擬中……';
      try { const x = await XDMail.mcall('/t/mail/redraft', {sid, n}); tx.value = x.draft || ''; tx.dataset.dirty = 1; toast('草稿重擬好了'); }
      catch (e) { toast('重擬失敗：' + e.message); }
      b.disabled = false; b.textContent = '重擬草稿';
    };
    if (Q('done')) twice(Q('done'), '確定不回？', async () => { try { await XDMail.mcall('/t/mail/done', {sid, n}); toast('標記為已處理'); mail(); } catch (e) { toast('失敗'); } });
    card.querySelectorAll('[data-del]').forEach(b => twice(b, '確定刪？', async () => { try { await XDMail.mcall('/t/mail/del', {id: +b.dataset.del}); toast('刪掉了'); mail(); } catch (e) { toast('刪除失敗'); } }));
  });
}
function threadHtml(t, s, xmOff, ai, ask) {
  const c = t.n ? CH[t.n - 1] || {} : {}, W = {s: s.name + '寫的', x: '小沐回的', t: '我寫的'};
  const draft = t.pend && t.lastS ? (t.lastS.draft || '') : '';
  const badge = t.flag ? '<span class="xbad r">！請優先看</span>' : t.pend ? '<span class="xbad o">待回</span>' : '<span class="xbad g">已回</span>';
  return '<div class="xcard xth' + (t.flag ? ' xflag' : '') + '" data-sid="' + t.sid + '" data-n="' + t.n + '">' +
    '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><div><b>' + esc(s.name) + '</b>・' + PLACE(t.n) + (c.title ? '　<span class="xmut">' + esc(c.title) + '</span>' : '') + badge + (t.everFlag && !t.flag ? '<span class="xbad">曾標示關心</span>' : '') + '</div>' +
    '<div><button class="xb xg" data-a="chat">聊天視窗</button><button class="xb xg" data-a="xm">小沐回應：' + (xmOff ? '關' : '開') + '</button></div></div>' +
    (t.n ? '<div class="xmut" style="margin-top:4px">這一回的問題：' + esc((ask || {})[t.n] || '') + '</div>' : '') +
    t.msgs.map(m => '<div class="xmsg xw-' + m.who + (m.flag ? ' xfl' : '') + '"><div class="xmut"><span>' + W[m.who] + '　' + dt(m.ts) + (m.who === 't' ? (m.seen ? '　孩子看過了' : '　孩子還沒看') : '') + (m.flag ? '　<b style="color:#b0412e">需要關心</b>' : '') + '</span><button class="xdel" data-del="' + m.id + '">刪</button></div>' + esc(m.text) + '</div>').join('') +
    '<textarea rows="6" placeholder="' + (xmOff || !ai ? '在這裡寫回信。' : t.pend ? '草稿還在擬，過一下按「重新整理」或「重擬草稿」。' : '想再寫給孩子，可以在這裡寫。') + '">' + esc(draft) + '</textarea>' +
    '<div style="margin-top:6px"><button class="xb" data-a="send">送出回信</button>' + (ai && !xmOff && t.lastS ? '<button class="xb xg" data-a="re">重擬草稿</button>' : '') + (t.pend ? '<button class="xb xg" data-a="done">不用回，標記已處理</button>' : '') + '</div>' +
    (xmOff ? '<p class="xmut">這個孩子的小沐回應關著：他的信不交給 Claude，沒有小沐回應和草稿，請親自回信。</p>' : '') +
    '</div>';
}
const quickHtml = () => QUICK.map((q, i) => '<button type="button" data-q="' + i + '">' + esc(q) + '</button>').join('');
function chat(sid, n) {
  const s = STU[sid] || {name: ''};
  const m = modal('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">' + esc(s.name) + '・' + PLACE(n) + '</h3><button class="xb xg" id="cx">關閉</button></div>' +
    '<div class="xmut" id="cst"></div><div class="xchat" id="cl"><p class="xmut">讀取中……</p></div>' +
    '<div class="xmut">快速鼓勵：按一下就直接送出</div><div class="xq" id="cq">' + quickHtml() + '</div>' +
    '<textarea id="ct" rows="3" placeholder="打字回孩子，按 Ctrl＋Enter 也能送出"></textarea>' +
    '<div style="text-align:right;margin-top:6px"><button class="xb xg" id="cdr" hidden>放入草稿</button><button class="xb" id="cs">送出</button></div>');
  const cl = m.querySelector('#cl'), ct = m.querySelector('#ct'), cst = m.querySelector('#cst'), cdr = m.querySelector('#cdr');
  let sig = '', draft = '';
  const W = {s: s.name, x: '小沐', t: '我'};
  const load = async () => {
    let r; try { r = await XDMail.mcall('/t/mail/thread', {sid, n}); } catch (e) { cst.textContent = '連不上網路，稍後會再試。'; return; }
    const on = r.last && r.last > Date.now() - 150000;
    cst.innerHTML = on ? '<b style="color:#3d8a4a">● 正在玩</b>' : r.last ? '最後在玩：' + dt(r.last) : '還沒玩過';
    const k = r.msgs.map(x => x.id + ':' + x.seen + ':' + (x.draft ? 1 : 0)).join(',');
    if (k === sig) return; sig = k;
    cl.innerHTML = r.msgs.length ? r.msgs.map(x => '<div class="xmsg xw-' + x.who + (x.flag ? ' xfl' : '') + '"><div class="xmut"><span>' + W[x.who] + '　' + dt(x.ts) + (x.who === 't' ? (x.seen ? '　看過了' : '　還沒看') : '') + (x.flag ? '　<b style="color:#b0412e">需要關心</b>' : '') + '</span></div>' + esc(x.text) + '</div>').join('') : '<p class="xmut">還沒有信。寫第一句給' + esc(s.name) + '吧。</p>';
    cl.scrollTop = cl.scrollHeight;
    const ss = r.msgs.filter(x => x.who === 's'), last = ss[ss.length - 1];
    draft = last && !last.done && last.draft ? last.draft : '';
    cdr.hidden = !draft;
  };
  const send = async text => {
    text = String(text || '').trim(); if (!text) return;
    try { await XDMail.mcall('/t/mail/send', {sids: [sid], n, text}); ct.value = ''; await load(); }
    catch (e) { toast('送出失敗：' + e.message); }
  };
  m.querySelector('#cx').onclick = () => { closeModal(); mail(); };
  m.querySelector('#cs').onclick = () => send(ct.value);
  ct.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(ct.value); } };
  cdr.onclick = () => { ct.value = draft; ct.focus(); };
  m.querySelectorAll('#cq [data-q]').forEach(b => b.onclick = () => send(QUICK[+b.dataset.q]));
  load(); chatTimer = setInterval(load, 10000);
  setTimeout(() => ct.focus(), 100);
}
function compose(students) {
  const act = students.filter(s => s.active);
  const m = modal('<h3 style="margin:0 0 6px">寫信給孩子</h3>' +
    '<div><label><input type="checkbox" id="ca"> <b>全班</b>（' + act.length + ' 位）</label></div>' +
    '<div class="xkids">' + act.map(s => '<label><input type="checkbox" class="ck" value="' + s.id + '"> ' + esc(s.name) + '</label>').join('') + '</div>' +
    '<div style="margin:6px 0">放在：<select id="cn"><option value="0">和子蘇老師聊天</option>' + [1, 2, 3, 4, 5, 6, 7].map(n => '<option value="' + n + '">第' + NUM[n - 1] + '回</option>').join('') + '</select></div>' +
    '<div class="xmut">快速鼓勵：按一下加進信裡</div><div class="xq" id="cq">' + quickHtml() + '</div>' +
    '<textarea id="ct" rows="6" placeholder="寫給孩子的話。寄給好幾位時，每個孩子各收到一封，回信也各自分開。"></textarea>' +
    '<p class="xmut" id="cmsg"></p><div style="text-align:right"><button class="xb xg" id="cx">取消</button><button class="xb" id="cs">寄出</button></div>');
  const ca = m.querySelector('#ca'), cks = [...m.querySelectorAll('.ck')], ct = m.querySelector('#ct'), msg = m.querySelector('#cmsg');
  ca.onchange = () => cks.forEach(c => { c.checked = ca.checked; });
  cks.forEach(c => c.onchange = () => { ca.checked = cks.every(x => x.checked); });
  m.querySelectorAll('#cq [data-q]').forEach(b => b.onclick = () => { ct.value = (ct.value ? ct.value.replace(/\s*$/, '') + '\n' : '') + QUICK[+b.dataset.q]; ct.focus(); });
  m.querySelector('#cx').onclick = closeModal;
  m.querySelector('#cs').onclick = async () => {
    const sids = cks.filter(c => c.checked).map(c => +c.value), text = ct.value.trim(), n = +m.querySelector('#cn').value;
    if (!sids.length) { msg.textContent = '先勾選要寄給哪些孩子。'; return; }
    if (!text) { msg.textContent = '信還是空的。'; return; }
    const b = m.querySelector('#cs'); b.disabled = true; b.textContent = '寄出中……';
    try { const x = await XDMail.mcall('/t/mail/send', ca.checked ? {all: 1, n, text} : {sids, n, text}); closeModal(); toast('寄給 ' + x.count + ' 位孩子了'); mail(); }
    catch (e) { b.disabled = false; b.textContent = '寄出'; msg.textContent = '寄出失敗：' + e.message; }
  };
}
function quickEdit() {
  const m = modal('<h3 style="margin:0 0 6px">快速鼓勵句</h3><p class="xmut">一行一句，最多 12 句。聊天視窗裡按一下就直接送出；寫信時按一下會加進信裡。</p>' +
    '<textarea id="qt" rows="10">' + esc(QUICK.join('\n')) + '</textarea>' +
    '<div style="text-align:right;margin-top:6px"><button class="xb xg" id="cx">取消</button><button class="xb" id="cs">儲存</button></div>');
  m.querySelector('#cx').onclick = closeModal;
  m.querySelector('#cs').onclick = async () => {
    const list = m.querySelector('#qt').value.split('\n').map(x => x.trim()).filter(Boolean);
    try { const x = await XDMail.mcall('/t/mail/quick', {list}); QUICK = x.quick; closeModal(); toast('快速鼓勵句存好了'); }
    catch (e) { toast('儲存失敗：' + e.message); }
  };
}

/* ---------- 房間：和朋友一起玩、體驗帳號 ---------- */
let roomTimer = 0, roomCache = null;
const rcall = (p, b) => window.XDRoom ? XDRoom.rcall(p, b) : Promise.reject(new Error('房間功能還沒載入'));
const PH = {lobby: '等人進來', play: '答題中', done: '這一輪結束'};
const guestMsg = (g, iname) => g.name + '的家長您好：' + iname + '邀請' + g.name + '一起玩《咻——咚！》文言小寶盒。這是一天的體驗帳號，可以玩到 ' + dt(g.exp) + '：\n' + link(g.pw) + '\n密碼：' + g.pw + '\n打開後可以從頭玩第一回，也可以按「和朋友一起玩」，輸入' + iname + '給的房號，和' + iname + '一起闖關。體驗帳號到期後，紀錄會自動刪除。';
const left = exp => { const h = (exp - Date.now()) / 36e5; return h <= 0 ? '已到期' : h < 1 ? '不到 1 小時' : '剩 ' + Math.floor(h) + ' 小時'; };
async function guestTags() {
  if (!window.XDRoom) return;
  let r; try { r = await rcall('/t/room/guest/list'); } catch (e) { return; }
  r.guests.forEach(g => {
    const t = '<span class="xbad o">體驗帳號・' + esc(left(g.exp)) + '</span>';
    body().querySelectorAll('tr[data-id="' + g.sid + '"] td:first-child, .xnm[data-id="' + g.sid + '"]').forEach(el => { if (!el.parentNode.querySelector('.xbad.o')) el.insertAdjacentHTML(el.tagName === 'TD' ? 'beforeend' : 'afterend', t); });
  });
}
async function rooms(silent) {
  if (!silent) loading();
  let r, g, o;
  try { [r, g, o] = await Promise.all([rcall('/t/room/list'), rcall('/t/room/guest/list'), roomCache && silent ? Promise.resolve(roomCache) : call('/t/overview', {since: monday()})]); }
  catch (e) { if (!silent) fail(e); return; }
  roomCache = o;
  if (tab !== 'room') return;
  if (silent && (modalOpen || body().querySelector('input:focus,select:focus'))) return;
  const gs = new Set(g.guests.map(x => x.sid));
  const kids = o.students.filter(s => s.active && !gs.has(s.id));
  const open = r.rooms.filter(x => !x.closed), shut = r.rooms.filter(x => x.closed);
  const memHtml = x => x.mem.filter(m => m.role !== 't').map(m => '<span class="xonl"' + (m.on ? '' : ' style="opacity:.5;border-color:#c9b48a;background:#fff"') + '><i' + (m.on ? '' : ' style="background:#bbb"') + '></i>' + esc(m.name) + (gs.has(m.sid) ? '<small>（體驗）</small>' : '') + '</span>').join('') || '<span class="xmut">沒有人</span>';
  const keep = body().querySelector('#gname') ? {n: body().querySelector('#gname').value, i: body().querySelector('#ginv').value} : null;
  body().innerHTML =
    '<div class="xcard"><h3 style="margin:0 0 6px">正在開的房間</h3>' + (open.length ? open.map(x => '<div class="xcard" data-code="' + x.code + '"><b>房號 ' + x.code + '</b>　第' + NUM[x.n - 1] + '回・' + (x.mode === 'read' ? '陪讀搶答' : x.mode === 'duel' ? '對戰打巨人' : '合作開寶盒') + '　<span class="xbad' + (x.phase === 'play' ? ' g' : '') + '">' + (PH[x.phase] || '') + (x.phase === 'play' ? (x.mode === 'read' ? '・第 ' + x.seg + '／' + x.segs + ' 段・答對 ' + x.got + '／' + x.asked : x.mode === 'duel' ? '・第 ' + x.round + ' 場・打倒巨人 ' + (x.dn || 0) + '／' + (x.dp || 0) + ' 人' : '・第 ' + x.round + ' 輪・石頭 ' + x.stones + '／5') : '') + '</span><span class="xmut">　開房 ' + dt(x.created) + '・' + x.msgs + ' 則訊息</span><div style="margin:6px 0">' + memHtml(x) + '</div><button class="xb" data-a="see">看房間、說話</button><button class="xb xr" data-a="close">關閉房間</button></div>').join('') : '<p class="xmut">現在沒有房間開著。孩子在封面按「和朋友一起玩」就能開房間。</p>') + '</div>' +
    '<div class="xcard"><h3 style="margin:0 0 6px">體驗帳號（給還沒報名的朋友）</h3><p class="xmut">開好後把 LINE 訊息傳給朋友的家長。體驗帳號可以玩 24 小時，只能進邀請人開的房間，到期後帳號和紀錄自動刪除。</p>' +
    '<div class="xadd"><input id="gname" maxlength="20" placeholder="朋友的名字"><select id="ginv"><option value="">誰邀請的？</option>' + kids.map(s => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select><button class="xb" id="gadd">開體驗帳號</button></div><div id="gres"></div>' +
    (g.guests.length ? '<table><thead><tr><th>名字</th><th>邀請人</th><th>密碼</th><th>時間</th><th>管理</th></tr></thead><tbody>' + g.guests.map(x => '<tr data-g="' + x.sid + '"><td><b>' + esc(x.name) + '</b></td><td>' + esc(x.iname || '') + '</td><td class="xpw">' + esc(x.pw) + '</td><td>' + esc(left(x.exp)) + '<br><span class="xmut">到 ' + dt(x.exp) + '</span></td><td><button class="xb" data-a="msg">複製 LINE 訊息</button><button class="xb xr" data-a="del">刪除</button></td></tr>').join('') + '</tbody></table>' : '') + '</div>' +
    (shut.length ? '<div class="xcard"><h3 style="margin:0 0 6px">最近關掉的房間</h3><table><thead><tr><th>房號</th><th>回</th><th>最後有人</th><th>訊息</th><th></th></tr></thead><tbody>' + shut.map(x => '<tr data-code="' + x.code + '"><td>' + x.code + '</td><td>第' + NUM[x.n - 1] + '回</td><td>' + dt(x.last) + '</td><td>' + x.msgs + ' 則</td><td>' + (x.msgs ? '<button class="xb xg" data-a="log">看聊天紀錄</button>' : '') + '</td></tr>').join('') + '</tbody></table><p class="xmut">聊天紀錄留 30 天。</p></div>' : '');
  if (keep) { body().querySelector('#gname').value = keep.n; body().querySelector('#ginv').value = keep.i; }
  body().querySelectorAll('[data-code]').forEach(el => {
    const code = el.dataset.code, B = a => el.querySelector('[data-a="' + a + '"]');
    if (B('see')) B('see').onclick = () => roomView(code);
    if (B('close')) twice(B('close'), '確定關閉？', async () => { try { await rcall('/t/room/close', {code}); toast('房間關了'); rooms(); } catch (e) { toast('關閉失敗'); } });
    if (B('log')) B('log').onclick = () => roomLog(code);
  });
  body().querySelectorAll('tr[data-g]').forEach(tr => {
    const x = g.guests.find(y => y.sid === +tr.dataset.g), B = a => tr.querySelector('[data-a="' + a + '"]');
    B('msg').onclick = () => copy(guestMsg(x, x.iname || '朋友'), '複製好了，貼到 LINE 就可以');
    twice(B('del'), '確定刪除？', async () => { try { await rcall('/t/room/guest/del', {sid: x.sid}); toast('刪除了'); rooms(); } catch (e) { toast('刪除失敗'); } });
  });
  body().querySelector('#gadd').onclick = async () => {
    const name = body().querySelector('#gname').value.trim(), inv = +body().querySelector('#ginv').value, res = body().querySelector('#gres');
    if (!name) { res.innerHTML = '<p class="xmut">先填朋友的名字。</p>'; return; }
    if (!inv) { res.innerHTML = '<p class="xmut">選一下是誰邀請的。體驗帳號只能進這個孩子開的房間。</p>'; return; }
    let x; try { x = await rcall('/t/room/guest/add', {name, inviter: inv}); } catch (e) { res.innerHTML = '<p class="xmut">開帳號失敗：' + esc(e.message) + '</p>'; return; }
    const iname = (kids.find(s => s.id === inv) || {}).name || '朋友';
    body().querySelector('#gname').value = '';
    await rooms(true);
    const r2 = body().querySelector('#gres');
    if (r2) { r2.innerHTML = '<div class="xcard" style="border:2px solid #3d8a4a"><b>' + esc(x.name) + '</b> 的體驗帳號開好了：密碼 <span class="xpw">' + esc(x.pw) + '</span>，可以玩到 ' + dt(x.exp) + '。<br><button class="xb" id="gcp">複製 LINE 訊息</button><button class="xb xg" id="gln">複製連結</button></div>'; r2.querySelector('#gcp').onclick = () => copy(guestMsg(x, iname), '複製好了，貼到 LINE 就可以'); r2.querySelector('#gln').onclick = () => copy(link(x.pw), '連結複製好了'); }
  };
  clearInterval(roomTimer); roomTimer = setInterval(() => { if (tab === 'room' && !root.hidden) rooms(true); else clearInterval(roomTimer); }, 10000);
}
async function roomView(code) {
  if (!QUICK.length && window.XDMail) { try { QUICK = (await XDMail.mcall('/t/mail')).quick || []; } catch (e) {} }
  const m = modal('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">房號 ' + code + '</h3><button class="xb xg" id="cx">關閉視窗</button></div>' +
    '<div id="rvs" class="xmut">讀取中……</div><div class="xchat" id="rvl"></div>' +
    (QUICK.length ? '<div class="xmut">快速鼓勵：按一下就送進房間</div><div class="xq" id="cq">' + quickHtml() + '</div>' : '') +
    '<textarea id="ct" rows="2" maxlength="80" placeholder="說一句話給房間裡的孩子（80 字內），按 Ctrl＋Enter 也能送出"></textarea>' +
    '<div style="text-align:right;margin-top:6px"><button class="xb xr" id="rcl">關閉這個房間</button><button class="xb" id="cs">送出</button></div>');
  const rvs = m.querySelector('#rvs'), rvl = m.querySelector('#rvl'), ct = m.querySelector('#ct');
  let since = 0;
  const W = {sys: '', T: '我', q: '', t: '', e: '', h: ''};
  const load = async () => {
    let r; try { r = await rcall('/room/poll', {code, ver: -1, since}); } catch (e) { rvs.textContent = e.status === 404 ? '這個房間已經關了。' : '連不上網路，稍後會再試。'; return; }
    const st = r.st || {}, nm = sid => (r.mem.find(x => x.sid === sid) || {}).name || '';
    rvs.innerHTML = (r.closed ? '<b>房間已關閉</b>　' : '') + '第' + NUM[r.n - 1] + '回・' + (st.mode === 'duel' ? '對戰打巨人・' + (PH[st.phase] || '') + (st.phase !== 'lobby' && st.pl ? '・第 ' + st.round + ' 場・' + Object.keys(st.pl).map(s => esc(nm(+s)) + ' ' + st.pl[s].ok + '／5' + (st.pl[s].done ? '（第 ' + ((st.fin || []).indexOf(+s) + 1) + ' 名）' : '')).join('、') : '') : st.mode === 'read' ? '陪讀搶答・' + (PH[st.phase] || '') + (st.phase === 'play' ? '・第 ' + st.seg + '／' + st.segs + ' 段・' + ({video: '看影片', quiz: '搶答中', result: '看答案'}[st.step] || '') + '・答對 ' + st.got + '／' + st.asked : '') : (PH[st.phase] || '') + (st.phase === 'play' ? '・第 ' + (st.qi + 1) + '／' + st.qs.length + ' 題・石頭 ' + st.stones + '／5' + (st.reveal ? '・看答案中' : '・輪到 ' + esc(nm(st.order[st.turn]))) : st.phase === 'done' ? '・湊到 ' + st.stones + ' 顆石頭' : '')) + '<br>' + r.mem.filter(x => x.role !== 't').map(x => (x.on ? '● ' : '○ ') + esc(x.name)).join('　');
    if (r.msgs.length) {
      since = r.msgs[r.msgs.length - 1].id;
      if (rvl.querySelector('.xmut.ph')) rvl.innerHTML = '';
      rvl.insertAdjacentHTML('beforeend', r.msgs.map(x => x.kind === 'sys' ? '<div class="xmut" style="text-align:center">' + hm(x.ts) + '　' + esc(x.text) + '</div>' : '<div class="xmsg ' + (x.kind === 'T' ? 'xw-t' : 'xw-s') + '"><div class="xmut"><span>' + (x.kind === 'T' ? '我' : esc(x.name)) + '　' + hm(x.ts) + '</span></div>' + (x.kind === 'v' ? vHtml(x) : esc(x.text)) + '</div>').join(''));
      rvl.scrollTop = rvl.scrollHeight;
    } else if (!rvl.innerHTML) rvl.innerHTML = '<p class="xmut ph">還沒有人說話。</p>';
  };
  const send = async text => {
    text = String(text || '').trim(); if (!text) return;
    try { await rcall('/room/say', {code, text: text.slice(0, 80)}); ct.value = ''; load(); } catch (e) { toast('送出失敗：' + e.message); }
  };
  rvl.onclick = e => { const b = e.target.closest('.xvp'); if (b && !b.disabled) xvPlay(code, b); };
  m.querySelector('#cx').onclick = () => { if (xAud) xAud.pause(); closeModal(); rooms(true); };
  m.querySelector('#cs').onclick = () => send(ct.value);
  ct.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(ct.value); } };
  m.querySelectorAll('#cq [data-q]').forEach(b => b.onclick = () => send(QUICK[+b.dataset.q]));
  twice(m.querySelector('#rcl'), '確定關閉？', async () => { try { await rcall('/t/room/close', {code}); toast('房間關了'); closeModal(); rooms(); } catch (e) { toast('關閉失敗'); } });
  load(); chatTimer = setInterval(load, 2500);
}
async function roomLog(code) {
  let r; try { r = await rcall('/t/room/msgs', {code}); } catch (e) { toast('讀不到紀錄'); return; }
  const m = modal('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">房號 ' + code + ' 的聊天紀錄</h3><button class="xb xg" id="cx">關閉</button></div><div class="xchat">' +
    r.msgs.map(x => x.kind === 'sys' ? '<div class="xmut" style="text-align:center">' + dt(x.ts) + '　' + esc(x.text) + '</div>' : '<div class="xmsg ' + (x.kind === 'T' ? 'xw-t' : 'xw-s') + '"><div class="xmut"><span>' + (x.kind === 'T' ? '我' : esc(x.name)) + '　' + hm(x.ts) + '</span></div>' + (x.kind === 'v' ? '🎤 說了 ' + (+String(x.text).split('|')[1] || 1) + ' 秒的話<span class="xmut">（房間關了，錄音已刪除）</span>' : esc(x.text)) + '</div>').join('') + '</div>');
  m.querySelector('#cx').onclick = closeModal;
}

/* ---------- 搶答題庫（陪讀搶答用） ---------- */
let qzN = 1, qzList = [];
const QZ_MOD = {M01: '字音辨識', M02: '字形辨正', M03: '詞語運用', M04: '標點符號', M05: '語句填空', M06: '白話文意', M07: '文言文意', M08: '涵義詮釋', M09: '寫作手法', M10: '韻文分析', M11: '圖表判讀', M12: '跨文本比較', M13: '造字原則', M14: '觀點立場', M15: '情境應用'};
const QZ_SEGS = {1: 9, 2: 9, 3: 7, 4: 6, 5: 5, 6: 5, 7: 5};
async function quizTab() {
  loading();
  let r; try { r = await rcall('/t/quiz/list', {n: qzN}); } catch (e) { fail(e); return; }
  qzList = r.list;
  const bySeg = {};
  qzList.forEach(q => { (bySeg[q.seg] = bySeg[q.seg] || []).push(q); });
  const segs = Math.max(QZ_SEGS[qzN] || 9, ...Object.keys(bySeg).map(Number));
  body().innerHTML = '<div class="xflt">' + [1, 2, 3, 4, 5, 6, 7].map(n => '<button class="xb' + (n === qzN ? '' : ' xg') + '" data-n="' + n + '">第' + NUM[n - 1] + '回</button>').join('') + '<button class="xb" id="qadd">＋ 新增題目</button></div>' +
    '<p class="xmut">陪讀搶答時，每一段影片看完，從這一段的題目裡挑房間裡的孩子最近沒做過的那一題，選項順序每次打亂。停用的題目不會出現。</p>' +
    Array.from({length: segs}, (_, i) => i + 1).map(k => '<h4 style="margin:16px 0 4px">讀一讀第 ' + k + ' 段 <span class="xmut">（' + (bySeg[k] || []).filter(q => q.active).length + ' 題）</span></h4>' +
      ((bySeg[k] || []).map(q => '<div class="xcard" data-id="' + q.id + '"' + (q.active ? '' : ' style="opacity:.55"') + '><div class="xmut">' + esc(q.mod + ' ' + (QZ_MOD[q.mod] || '')) + '・' + esc(q.diff || '') + '・' + esc(q.kind || '') + (q.active ? '' : '・<b>已停用</b>') + '・出過 ' + q.seen + ' 人次</div>' +
        (q.mat.length ? '<div style="background:#f7f1e3;border-radius:8px;padding:4px 10px;margin:4px 0">' + q.mat.map(esc).join('<br>') + '</div>' : '') +
        '<div><b>' + esc(q.q) + '</b></div><div>' + q.opts.map((o, i) => '<div' + (i === q.ans ? ' style="color:#3d8a4a;font-weight:700"' : '') + '>（' + ABC[i] + '）' + esc(o) + (i === q.ans ? '　✓' : '') + '</div>').join('') + '</div>' +
        (q.why ? '<div class="xmut">說明：' + esc(q.why) + '</div>' : '') +
        '<div style="text-align:right"><button class="xb xg" data-a="edit">修改</button><button class="xb xg" data-a="act">' + (q.active ? '停用' : '啟用') + '</button><button class="xb xr" data-a="del">刪除</button></div></div>').join('') || '<p class="xmut">這一段還沒有題目。</p>')).join('');
  body().querySelectorAll('.xflt [data-n]').forEach(b => b.onclick = () => { qzN = +b.dataset.n; quizTab(); });
  body().querySelector('#qadd').onclick = () => quizEdit(null);
  body().querySelectorAll('.xcard[data-id]').forEach(c => {
    const q = qzList.find(x => x.id === +c.dataset.id), B = a => c.querySelector('[data-a="' + a + '"]');
    B('edit').onclick = () => quizEdit(q);
    B('act').onclick = async () => { try { await rcall('/t/quiz/save', Object.assign({}, q, {active: q.active ? 0 : 1})); quizTab(); } catch (e) { toast('儲存失敗'); } };
    twice(B('del'), '確定刪除？', async () => { try { await rcall('/t/quiz/del', {id: q.id}); toast('刪除了'); quizTab(); } catch (e) { toast('刪除失敗'); } });
  });
}
function quizEdit(q) {
  q = q || {n: qzN, seg: 1, mod: 'M08', diff: '中等', kind: '涵義', mat: [], q: '', opts: ['', '', '', ''], ans: 0, why: '', expo: ['', '', '', ''], active: 1};
  const opt = (v, list) => list.map(x => '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>').join('');
  const m = modal('<h3 style="margin:0 0 6px">' + (q.id ? '修改搶答題' : '新增搶答題') + '</h3>' +
    '<div class="xflt">第<select id="qn">' + [1, 2, 3, 4, 5, 6, 7].map(n => '<option value="' + n + '"' + (n === q.n ? ' selected' : '') + '>' + NUM[n - 1] + '</option>').join('') + '</select>回　讀一讀第<input id="qs" type="number" min="1" max="12" value="' + q.seg + '" style="width:70px">段</div>' +
    '<div class="xflt"><select id="qm">' + Object.keys(QZ_MOD).map(k => '<option value="' + k + '"' + (k === q.mod ? ' selected' : '') + '>' + k + ' ' + QZ_MOD[k] + '</option>').join('') + '</select><select id="qd">' + opt(q.diff, ['簡單', '中等', '困難']) + '</select><select id="qk">' + opt(q.kind, ['字音', '字形', '詞語', '文言', '涵義', '造字', '其他']) + '</select></div>' +
    '<div class="xmut">閱讀材料（一行一段，可空白；注釋請用「注：」開頭）</div><textarea id="qmat" rows="3">' + esc(q.mat.join('\n')) + '</textarea>' +
    '<div class="xmut">題目</div><textarea id="qq" rows="2">' + esc(q.q) + '</textarea>' +
    '<div class="xmut">選項：點圓圈標出正確答案；每個錯的選項，下面寫一句為什麼錯（孩子答錯時會看到）</div>' +
    [0, 1, 2, 3].map(i => '<div style="margin:6px 0"><label><input type="radio" name="qa" value="' + i + '"' + (i === q.ans ? ' checked' : '') + '> （' + ABC[i] + '）</label><input class="qo" style="width:80%" value="' + esc(q.opts[i] || '') + '"><input class="qe" style="width:94%;margin-top:4px;font-size:.9rem" placeholder="這個選項為什麼錯" value="' + esc((q.expo || [])[i] || '') + '"></div>').join('') +
    '<div class="xmut">答案說明（公布答案時顯示）</div><textarea id="qw" rows="2">' + esc(q.why || '') + '</textarea>' +
    '<p class="xmut" id="qmsg"></p><div style="text-align:right"><button class="xb xg" id="cx">取消</button><button class="xb" id="cs">儲存</button></div>');
  m.querySelector('#cx').onclick = closeModal;
  m.querySelector('#cs').onclick = async () => {
    const ans = +(m.querySelector('input[name="qa"]:checked') || {}).value;
    const body = {id: q.id || 0, n: +m.querySelector('#qn').value, seg: +m.querySelector('#qs').value, mod: m.querySelector('#qm').value, diff: m.querySelector('#qd').value, kind: m.querySelector('#qk').value,
      mat: m.querySelector('#qmat').value.split('\n').map(x => x.trim()).filter(Boolean), q: m.querySelector('#qq').value.trim(),
      opts: [...m.querySelectorAll('.qo')].map(x => x.value.trim()), expo: [...m.querySelectorAll('.qe')].map(x => x.value.trim()), ans, why: m.querySelector('#qw').value.trim(), active: q.active};
    if (!body.q || body.opts.some(x => !x)) { m.querySelector('#qmsg').textContent = '題目和四個選項都要填。'; return; }
    try { await rcall('/t/quiz/save', body); closeModal(); qzN = body.n; toast('存好了'); quizTab(); } catch (e) { m.querySelector('#qmsg').textContent = '儲存失敗：' + e.message; }
  };
}

window.XDAdmin = {open};
})();
