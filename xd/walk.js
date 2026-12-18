/* 文言小寶盒・角色情境版（第一回）
   孩子先選職業，帶著自己的角色走進以拉谷的夜營，走到答案旁邊踩下去或抓起來作答。
   題目、選項、答案一律用 data.js 原本的內容；開鎖、開寶盒、閱讀挑戰結算沿用 app.js。
   課堂模式、和朋友一起玩、「按鈕作答」開著時，都走原本的按鈕畫面。 */
(() => {
const X = window.XDG; if (!X) return;
const {$, esc, sleep, shuf, pick, NUM, ABCD, CH, STK, VO} = X;
const BTNK = 'xd_btnmode';
const btnMode = () => { try { return localStorage.getItem(BTNK) === '1'; } catch (e) { return false; } };
const setBtnMode = v => { try { localStorage.setItem(BTNK, v ? '1' : '0'); } catch (e) {} };
const now = () => performance.now();
const DBG = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), FAST = DBG && /fast/.test(location.hash);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* ---------- 台詞（配音檔 a/w/編號.mp3） ---------- */
const LT = {"P01":"我放過羊，也趕過狼，巨人有什麼好怕的！","P02":"羊都睡了，換我來幫忙。","P03":"要是我的羊在這裡，早就跑過去了。","P04":"咩——咩——有人聽得懂嗎？","P05":"準！跟甩機弦一樣準！","P06":"找到了，跟找迷路的小羊一樣。","P07":"哎呀，走錯路了，再找一次。","P08":"沒關係，羊也常常走錯路。","P09":"看我的機弦——咻！","P10":"你再過來一步試試看！","P11":"石頭收進袋子，下一關！","P12":"放羊要有耐心，答題也一樣。","M01":"報——！傳令兵到！哪裡需要我，我就跑去哪裡！","M02":"軍令來了，我得快一點！","M03":"站著不動，我的腳會癢。","M04":"快走啦，消息不等人的！","M05":"報告，任務完成！","M06":"又快又準，這就是傳令兵！","M07":"跑太快，跑錯地方了……","M08":"喘一口氣，重新來過！","M09":"快腿出發！","M10":"巨人來了，快、快、快！","M11":"消息送到，下一站！","M12":"我的腿快跑斷了，可是還能再跑一圈！","S01":"書記官報到。每一個字，我都要看清楚。","S02":"先把題目讀兩遍，再出發。","S03":"等一下，我還在抄……","S04":"這句文言，越唸越有味道。","S05":"和我抄本上記的一模一樣！","S06":"字讀清楚，就不會選錯。","S07":"咦，我抄錯了嗎？再對一次。","S08":"別急，回去把句子再讀一遍。","S09":"翻開抄本——這一個，劃掉！","S10":"巨人，你、你先別過來，我還沒讀完！","S11":"記下來：又開了一道鎖。","S12":"墨水快用完了，可是要抄的字還好多。","B01":"小兵報到！盾牌拿好，誰也別想過去！","B02":"我守在這裡，你們放心。","B03":"站崗站到腿都直了。","B04":"盾牌好重，可是我拿得動！","B05":"守住了！","B06":"這一下，打得漂亮！","B07":"哎呀，盾牌舉歪了。","B08":"沒事，站穩，再來！","B09":"盾牌舉起來——擋！","B10":"巨人？我才不讓開！","B11":"這一關守住了，前進！","B12":"我的膝蓋沒有抖，是地在抖。","M13":"報——！","X01":"先選一個身分吧。每個人都有一招，到了要緊的時候就用得上。","X02":"點一下地面，就會走過去。走近一點，就看得到上面寫什麼。","X03":"走到選項旁邊，按「就選這個」，就算選好了。","X04":"走到東西旁邊，按下面的大按鈕，就能拿起來或交出去。","X05":"別灰心，我們一起慢慢看。","X06":"錯兩次沒關係，第三次會看得更清楚。","X07":"連對三題！咻、咻、咻！","X08":"太厲害了，停都停不下來！","X09":"在想嗎？走過去，看看每一個選項吧。","X10":"要不要再看一次題目？點上面那一條就打開了。","X11":"記得，你還有一招沒用喔。","X12":"換新衣服啦！巨人一定認不出你。","X13":"別怕，我陪你。","X14":"哼，他就只會用喊的。","X15":"好香喔，分我一口！","X16":"哈哈，這張好可愛！","X17":"我也聽見了！","X18":"巨人要上來了！跑去踩對的盾牌，別讓他爬上坡！","X19":"今晚是以拉谷的夜，大家都睡不著。我們去營地看看。","X20":"這些軍令要送到營帳。看清楚帳篷上寫的白話，送到對的那一頂。","X21":"把字柴丟進對的火堆。火燒得越旺，大家就越不怕。","X22":"踩著踏石走到王的大帳。踩錯了，石頭會搖喔！","X23":"守夜的士兵在聊天。誰說得對，就走到他旁邊。","X24":"爬上瞭望台。這裡不計時，讀完文章，再去站對的旗子。","J11":"我又往上走一步囉！","J12":"再錯一題，我就上來了！","J13":"聽見我的腳步聲了嗎？","J14":"哼，我先退一步，等一下再來！","J15":"什麼？又被你答對了？","J16":"抓到你了！哈哈哈——回去重來！","J17":"快一點啊，我等得不耐煩了！","J18":"咦？是誰拿盾牌擋我？","J19":"哎喲，誰丟的石頭！","J20":"以色列人聽著！挑一個人，下來和我打！","J21":"天天都來罵，你們還是沒人敢下來！","J22":"哼！今天算了，明天再來！","J23":"挑一個人，下來和我打！","E01":"你們說，那槍桿到底有多粗？","E02":"對，家家戶戶都有織布機，誰沒看過那根大橫木？","E03":"我是耶西的長子，以利押。","E04":"哼，這點小事難不倒我。","E05":"我、我的膝蓋又在抖了……","E06":"伯利恆就在東邊那些山的後面……","E07":"他……他又來了！","E08":"這件事，回家一定要講給弟弟們聽。","E09":"我的膝蓋停不下來……","E10":"唉，又睡不著了。","E11":"好想回伯利恆。","E12":"你先上！不，你先！","F01":"非利士兵在此！","F02":"巨人走到哪，我的盾牌就跟到哪。","F03":"哈！再來！","F04":"嘖，盾牌敲太大聲，沒聽清楚。","F05":"咚、咚、咚……等得我都想敲盾牌了。","F06":"巨人大哥，加油！","F07":"好吧，這一關算你們贏。","F08":"咚！咚！咚！","F09":"哼，誰怕誰！","F10":"盾牌好重喔……","N01":"收到，謝謝你！","N02":"是給我的，沒錯。","N03":"這不是給我的啦，看看別頂帳篷。","N04":"我這裡不收這一封喔。","N05":"噓，小聲一點，巨人聽得見。","N06":"今晚誰睡得著啊？","N07":"聽說他比帳篷還高。","N08":"這封軍令，麻煩你送一下。"};
const JOBS = {
  shepherd: {L: 'P', m: '小牧童', f: '牧羊女', sk: '機弦', ic: '🪨', how: '每道鎖一次：站在原地甩出石頭，不用走過去，就能選遠處的答案。', snd: 'w_shepherd'},
  runner: {L: 'M', m: '傳令兵', f: '傳令兵', sk: '快腿', ic: '💨', how: '一直有效：走路比別人快，跑起來腳下揚塵。', snd: 'w_runner'},
  scribe: {L: 'S', m: '書記官', f: '書記官', sk: '抄本', ic: '📜', how: '每道鎖一次：翻開抄本，劃掉一個錯的選項。', snd: 'w_scribe'},
  guard: {L: 'B', m: '小兵', f: '小兵', sk: '盾牌', ic: '🛡️', how: '每道鎖一次：舉起盾牌，擋下一次答錯的後果。', snd: 'w_guard'}
};
const JK = ['shepherd', 'runner', 'scribe', 'guard'];
const RL = {pick: ['01'], enter: ['02'], idle: ['03', '04', '12'], ok: ['05', '06'], bad: ['07', '08'], skill: ['09'], near: ['10'], unlock: ['11']};
const SKINS = {
  eliab: {name: '以利押', n: 1, walk: 'eliab_lookeast', bad: 'eliab_scared', near: 'eliab_scared', idle: 'eliab_sleepless', v: {pick: 'E03', ok: 'E04', bad: 'E05', idle: 'E06', near: 'E07', unlock: 'E08'}},
  phil: {name: '非利士兵', n: 1, walk: 'soldier_phil', ok: 'phil_bang', v: {pick: 'F01', ok: 'F03', bad: 'F04', idle: 'F05', near: 'F06', unlock: 'F07'}},
  shield: {name: '拿盾牌的人', n: 1, walk: 'shield_bearer', v: {pick: 'F02', ok: 'F03', bad: 'F04', idle: 'F05', near: 'F06', unlock: 'F07'}}
};
/* 人物貼圖說的話 */
const STKV = {goliath_hand: ['J23', 'go'], phil_bang: ['F08'], soldier_phil: ['F09'], shield_bearer: ['F10'], eliab_scared: ['E09'], eliab_sleepless: ['E10'], eliab_lookeast: ['E11'], brothers_afraid: ['E12'], messenger: ['M13_m'], armor_stand: [null]};
const WORDS = [['出', '走出'], ['冠', '戴'], ['衣', '穿'], ['簡', '挑選'], ['迎', '迎戰'], ['聞', '聽見'], ['冑', '頭盔'], ['厥', '他的'], ['柯', '槍桿'], ['汝', '你們'], ['咸', '都'], ['懼', '害怕']];

/* ---------- 營地地圖（座標 0～1000） ---------- */
const POLY = [[290, 245], [450, 245], [480, 300], [700, 305], [690, 340], [720, 395], [770, 452], [960, 458], [975, 700], [700, 705], [520, 722], [450, 752], [100, 752], [120, 600], [170, 520], [160, 450], [230, 400], [310, 330]];
const inPoly = (x, y) => { let c = false; for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) { const [xi, yi] = POLY[i], [xj, yj] = POLY[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const SPAWN = {x: 400, y: 268};
const TENTS = [[380, 378], [282, 402], [215, 442], [190, 500], [250, 585]];
const RING = {x: 430, y: 562, rx: 115, ry: 55};
const PITS = [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return [RING.x + Math.cos(a) * RING.rx, RING.y + Math.sin(a) * RING.ry]; });
const PATH0 = {x: 465, y: 430}, PATHD = (() => { const dx = 222, dy = -40, l = Math.hypot(dx, dy); return {x: dx / l, y: dy / l}; })();
const ARMOR = {x: 712, y: 372};
const SHIELD3 = [[470, 690], [570, 694], [670, 690]], SHIELD4 = [[430, 688], [520, 694], [610, 694], [700, 688]];
const GIANT = {x: 835, top: 812, gap: 38};
const ELIAB = {x: 285, y: 652};
const GUARDS = [[190, 705], [285, 738], [385, 712], [362, 628]];
const GUARDIMG = ['soldier', 'soldier_crouch', 'soldier_rubeyes', 'soldiers_whisper'];
const FLAGS = [[665, 492], [752, 478], [668, 590], [738, 628]];
const FLAGC = ['#c0392b', '#2e86c1', '#d4ac0d', '#27855a'];
const GAN = '甲乙丙丁';
const ST = {
  story: {x: 530, y: 312, r: 48, name: '故事屋'},
  dress: {x: 632, y: 322, r: 42, name: '換裝帳篷'},
  chest: {x: 598, y: 588, r: 46, name: '寶盒'},
  L0: {x: 335, y: 470, r: 40, li: 0},
  L1: {x: 430, y: 562, r: 40, li: 1},
  L2: {x: 450, y: 434, r: 34, li: 2},
  L3: {x: 565, y: 642, r: 40, li: 3},
  L4: {x: 300, y: 690, r: 40, li: 4},
  RD: {x: 708, y: 550, r: 40, li: 5}
};
const LNAME = ['找一找', '動詞配對', '唸唸看', '巨人出題', '答一答'];
const LHOW = ['把軍令送到對的營帳', '把字柴丟進對的火堆', '踩對注音的踏石', '在巨人爬上來之前踩對盾牌', '走到說對的守夜兵旁邊'];
const NPCS = [{x: 600, y: 468, img: 'soldier_rubeyes'}, {x: 468, y: 262, img: 'soldiers_whisper'}];

/* ---------- 畫面 ---------- */
const css = document.createElement('style');
css.textContent = `
#walk{position:fixed;inset:0;overflow:hidden;background:#141024;user-select:none;-webkit-user-select:none}
#walk button{touch-action:manipulation}
#walk.on{display:grid;grid-template-columns:100%;grid-template-rows:auto auto minmax(0,1fr) auto;grid-template-areas:'top' 'q' 'scene' 'bot'}
#walk .wv{grid-area:scene;position:relative;overflow:hidden;touch-action:none;min-height:120px;background:radial-gradient(circle at 50% 40%,#2b2240,#110c1c 80%)}
#walk .ww{position:absolute;left:0;top:0;width:1000px;height:1000px;transform-origin:0 0;will-change:transform}
#walk .wmap{position:absolute;inset:0;width:1000px;height:1000px;max-width:none;pointer-events:none}
#walk .wwarm{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 46% 34% at 44% 54%,rgba(255,170,70,.55),rgba(255,140,40,0) 70%);opacity:0;transition:opacity 1.2s;mix-blend-mode:screen}
#walk .wv.shake{animation:wshake .45s}
#walk .wv.bigshake{animation:wshake .8s 2}
@keyframes wshake{0%,100%{transform:none}20%{transform:translate(-7px,4px)}40%{transform:translate(6px,-5px)}60%{transform:translate(-5px,-3px)}80%{transform:translate(4px,5px)}}
#walk .wo{position:absolute;left:0;top:0;width:0;height:0}
#walk .wo>img,#walk .wo .wbd{position:absolute;left:0;bottom:0;transform:translateX(-50%);max-width:none;pointer-events:none}
#walk .wo .wbd img{display:block;height:100%;width:auto;max-width:none}
#walk .wsh{position:absolute;left:0;top:0;width:44px;height:14px;transform:translate(-50%,-50%);border-radius:50%;background:rgba(0,0,0,.35);pointer-events:none}
#walk .me .wbd{transition:filter .2s}
#walk .me.walk .wbd{animation:wbob .32s ease-in-out infinite}
@keyframes wbob{0%,100%{transform:translateX(-50%) translateY(0) rotate(-1.5deg)}50%{transform:translateX(-50%) translateY(-6px) rotate(1.5deg)}}
#walk .flip .wbd{transform:translateX(-50%) scaleX(-1)}
#walk .flip.walk .wbd{animation-name:wbobf}
@keyframes wbobf{0%,100%{transform:translateX(-50%) translateY(0) scaleX(-1) rotate(-1.5deg)}50%{transform:translateX(-50%) translateY(-6px) scaleX(-1) rotate(1.5deg)}}
#walk .hop .wbd{animation:whop .5s}
@keyframes whop{0%,100%{margin-bottom:0}40%{margin-bottom:26px}}
#walk .wring{position:absolute;left:0;top:0;width:64px;height:30px;transform:translate(-50%,-50%);overflow:visible;pointer-events:none;opacity:0;transition:opacity .15s}
#walk .wring.on{opacity:1}
#walk .wring ellipse{fill:none;stroke-width:5;stroke-linecap:round}
#walk .wring .bg{stroke:rgba(255,255,255,.35)}
#walk .wring .fg{stroke:#ffd34d;filter:drop-shadow(0 0 3px #ffb300)}
#walk .wcar{position:absolute;left:14px;bottom:70px;width:40px;pointer-events:none}
#walk .wobj.opt>img,#walk .wobj.opt .wstone{pointer-events:auto;cursor:pointer}
#walk .wobj.dim{opacity:.38;filter:grayscale(1)}
#walk .wobj.lit>img{filter:drop-shadow(0 0 10px #ffcf5a) brightness(1.15)}
#walk .wobj.foc>img{filter:drop-shadow(0 0 7px #fff) brightness(1.12)}
#walk .wglow{position:absolute;left:0;top:0;width:160px;height:110px;transform:translate(-50%,-70%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,190,90,.75),rgba(255,150,50,0));mix-blend-mode:screen;pointer-events:none;animation:wflick 1.4s ease-in-out infinite alternate}
@keyframes wflick{from{opacity:.75;transform:translate(-50%,-70%) scale(.95)}to{opacity:1;transform:translate(-50%,-70%) scale(1.06)}}
#walk .wtent{position:absolute;left:0;top:0;width:110px;height:90px;transform:translate(-50%,-80%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,220,130,.85),rgba(255,200,90,0));mix-blend-mode:screen;opacity:0;transition:opacity .6s;pointer-events:none}
#walk .wtent.on{opacity:1}
#walk .wmark{position:absolute;left:0;top:0;width:70px;height:34px;transform:translate(-50%,-50%);border-radius:50%;border:3px dashed rgba(255,230,150,.75);pointer-events:none}
#walk .wmark.now{border-color:#ffd34d;animation:pulse 1.6s infinite}
#walk .wstone{position:absolute;left:0;top:0;width:80px;transform:translate(-50%,-50%);pointer-events:none}
#walk .wfx{position:absolute;left:0;top:0;pointer-events:none}
#walk .wsl{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#walk .wl{position:absolute;left:0;top:0;transform-origin:50% 100%;pointer-events:auto;white-space:nowrap}
#walk .wl.sign{background:linear-gradient(#a8743f,#7b4f27);color:#fff7e0;border:2px solid #5a3818;border-radius:9px;padding:1px 9px;font-weight:700;font-size:17px;box-shadow:0 2px 4px rgba(0,0,0,.45);line-height:1.35}
#walk .wl.sign.zy{font-size:22px;letter-spacing:.05em;padding:0 8px;background:linear-gradient(#f6ecd4,#d9c7a0);color:#3b2a1a;border-color:#8a6a40}
#walk .wl.sign.ok{background:linear-gradient(#4f8f55,#2f6a37);border-color:#1f4a25}
#walk .wl.sign.dim{opacity:.45;filter:grayscale(1)}
#walk .wl.sign.cut{text-decoration:line-through;text-decoration-thickness:3px;opacity:.5}
#walk .wl.sign.foc{outline:3px solid #ffd34d}
#walk .wl.tapme{pointer-events:auto;cursor:pointer;z-index:5}
#walk .wl.tapme span{display:inline-block;background:#ffd34d;color:#3b2a1a;border:2px solid #fff6d0;border-radius:999px;padding:0 10px;font-size:15px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.45);animation:wtap 1.3s ease-in-out infinite}
@keyframes wtap{0%,100%{transform:scale(1);opacity:.85}50%{transform:scale(1.12);opacity:1}}
#walk .wl.st{background:rgba(29,20,40,.82);color:#fff;border:2px solid rgba(255,255,255,.55);border-radius:999px;padding:2px 12px;font-size:16px;font-weight:700;cursor:pointer}
#walk .wl.st.now{background:#c77f22;border-color:#ffe2a8;animation:pulse 1.6s infinite}
#walk .wl.st.done{background:#2f6a37;border-color:#bfe3c1}
#walk .wl.st.lock{opacity:.7}
#walk .wl.st.mini{font-size:14px;padding:1px 10px}
#walk .wl.bub{max-width:min(70vw,320px);white-space:normal;background:#fff;color:var(--ink);border-radius:14px;padding:6px 12px;font-size:17px;line-height:1.45;box-shadow:0 3px 10px rgba(0,0,0,.35);pointer-events:none;opacity:0;transition:opacity .2s}
#walk .wl.bub.on{opacity:1}
#walk .wl.bub.go{background:#3a2a20;color:#ffe9c9}
#walk .wl.bub.say{background:#fffbe9;border:2px solid #c9a86a}
#walk .wl.pop{pointer-events:none;text-align:center;animation:wpop 2s ease forwards}
#walk .wl.pop img{height:96px;width:auto;margin:0 auto;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}
#walk .wl.pop .wc{display:inline-block;background:#fff8e6;border:3px solid #c77f22;border-radius:14px;padding:2px 14px;font-size:40px;font-weight:700;color:#3b2a1a;line-height:1.2}
#walk .wl.pop .wc small{display:block;font-size:16px;color:#6b5a48}
#walk .wl.pop span{display:inline-block;background:#fff;border-radius:12px;padding:2px 10px;font-size:16px;margin-top:2px}
@keyframes wpop{0%{opacity:0;margin-top:20px}12%{opacity:1;margin-top:0}85%{opacity:1}100%{opacity:0;margin-top:-16px}}
#walk .wtop{grid-area:top;background:#1d1428}
#walk .wqbox{grid-area:q;background:#1d1428;display:flex;flex-direction:column;align-items:center;padding:0 8px 6px}
#walk .wqbox:empty{display:none}
#walk .wtop .bar{width:100%}
#walk .wchips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:-4px 0 6px}
#walk .wchips:empty{display:none}
#walk .wchip.wdone{background:#2f6a37;border:1px solid #bfe3c1;flex-basis:100%;justify-content:center;max-width:max-content}
#walk .wchip{background:rgba(29,20,40,.75);color:#fff;border-radius:999px;padding:2px 12px;font-size:15px;display:flex;align-items:center;gap:6px}
#walk .wchip .sto span{width:14px;height:11px;border-radius:50%;display:inline-block;background:#6b5a48;margin:0 1px}
#walk .wchip .sto span.on{background:radial-gradient(circle at 35% 30%,#f5f5f5,#8f8f8f 70%)}
#walk .wq{width:min(100%,760px);background:var(--paper);border-radius:16px;box-shadow:0 6px 18px rgba(0,0,0,.45);padding:8px 14px 10px;margin-top:2px;position:relative;max-height:40dvh;overflow:auto}
#walk .wq[hidden]{display:none}
#walk .wq .lab{display:inline-block;background:var(--grape);color:#fff;border-radius:999px;padding:0 10px;font-size:14px}
#walk .wq .q{margin:4px 0 0;font-size:clamp(17px,2.4vw,20px);line-height:1.5;font-weight:700}
#walk .wq .big{width:clamp(76px,18vw,110px);font-size:clamp(50px,12vw,74px);margin:2px auto 6px;font-weight:700}
#walk .wq .bigrow{display:flex;gap:12px;align-items:center}
#walk .wq .bigrow .big{flex:none;margin:2px 0}
#walk .wq .bigrow .q{margin:0}
#walk .wq .wy{font-size:clamp(19px,3vw,24px);font-weight:700;color:#5a2d0c;margin:4px 0 0}
#walk .wq .ctx{font-size:16px;color:var(--soft);margin:2px 0 0;text-align:center}
#walk .wq .ctx b{color:var(--bad)}
#walk .wq .tip{font-size:14px;color:var(--soft);margin:4px 0 0}
#walk .wq.fold{max-height:5.2em;overflow:hidden;cursor:pointer}
#walk .wq.fold::after{content:'點一下看全文 ▾';position:absolute;right:10px;bottom:4px;background:var(--paper);font-size:13px;color:var(--grape);padding-left:8px}
#walk .wq .pl{float:right;width:38px;height:38px;border-radius:50%;background:var(--orange);display:grid;place-items:center;margin-left:8px}
#walk .wq .pl svg{width:18px;height:18px;fill:#fff}
#walk .wq .pips{display:flex;gap:4px;justify-content:center;margin-top:6px}
#walk .wq .pips span{width:22px;height:5px;border-radius:3px;background:#e4d3ad}
#walk .wq .pips span.on{background:var(--ok)}
#walk .wq .pips span.cur{background:var(--orange)}
#walk .wtime{height:9px;border-radius:5px;background:#e4d3ad;margin-top:6px;overflow:hidden}
#walk .wtime b{display:block;height:100%;width:100%;background:linear-gradient(90deg,#3d8a4a,#e8b84a);transform-origin:0 50%}
#walk .wtime.hurry b{background:#b0412e}
#walk .wmat{width:min(100%,760px);background:#fffaf0;border:2px solid #c9a86a;border-radius:14px;margin-top:6px;padding:8px 14px;max-height:32dvh;overflow:auto;box-shadow:0 6px 18px rgba(0,0,0,.4);font-size:17px;line-height:1.7}
#walk .wmat[hidden]{display:none}
#walk .wmat p{margin:.3em 0}
#walk .wmat img{max-width:100%;cursor:zoom-in}
#walk .wmatb{margin-top:6px;background:#fffaf0;border:2px solid #c9a86a;border-radius:999px;padding:2px 14px;font-size:15px;font-weight:700;color:var(--grape)}
#walk .wmatb[hidden]{display:none}
#walk .wxm{position:absolute;left:8px;top:8px;right:8px;z-index:3000;display:flex;align-items:flex-end;gap:6px;opacity:0;transform:translateY(-6px);transition:.25s;pointer-events:none}
#walk .wxm.on{opacity:1;transform:none}
#walk .wxm img{width:52px;flex:none}
#walk .wxm div{background:#fff;border-radius:14px;padding:6px 12px;font-size:17px;line-height:1.45;box-shadow:0 3px 10px rgba(0,0,0,.35)}
#walk .wxm.nar img{display:none}
#walk .wxm.nar div{background:#fffbe9;border:2px solid #c9a86a}
#walk .wvine{position:absolute;right:8px;top:8px;width:74px;z-index:3001;pointer-events:none}
#walk .wvine[hidden]{display:none}
#walk .wbot{grid-area:bot;background:#1d1428;display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px 8px calc(8px + env(safe-area-inset-bottom));min-height:0}
#walk .wbtns{width:min(100%,760px);display:flex;gap:10px;justify-content:flex-end;align-items:center}
#walk .wbtns .wsp{flex:1}
#walk .wb{width:58px;height:58px;border-radius:50%;background:rgba(29,20,40,.82);color:#fff;border:2px solid rgba(255,255,255,.5);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:14px;font-weight:700;line-height:1.1;box-shadow:0 4px 10px rgba(0,0,0,.4)}
#walk .wb i{font-style:normal;font-size:24px;line-height:1}
#walk .wb.grab{width:auto;min-width:120px;height:60px;border-radius:999px;padding:0 18px;font-size:19px;background:#7a5a3a;opacity:.6}
#walk .wb.grab.long{font-size:17px}
#walk .wb.grab.ready{opacity:1;background:var(--orange);border-color:#ffe2a8;animation:pulse 1.2s infinite}
#walk .wb.sk.fresh{border-color:#ffd34d;box-shadow:0 0 0 3px rgba(255,211,77,.55),0 4px 10px rgba(0,0,0,.4)}
#walk .wb.sk.armed{background:#c77f22}
#walk .wb.sk.used,#walk .wb.off{opacity:.4}
#walk .wb[hidden]{display:none}
#walk .wopt{width:min(100%,760px);background:var(--paper);border-radius:16px;padding:8px 12px;max-height:30dvh;overflow:auto;font-size:clamp(17px,2.4vw,20px);line-height:1.5}
#walk .wopt[hidden]{display:none}
#walk .wopt .who{display:inline-block;font-size:14px;background:var(--grape);color:#fff;border-radius:999px;padding:0 10px;margin-right:6px}
#walk .wopt .ot{font-weight:700;font-size:clamp(19px,2.8vw,23px)}
#walk .wlist{display:flex;flex-direction:column;gap:6px}
#walk .wlist.g{display:grid;grid-template-columns:repeat(3,1fr)}
#walk .wit{display:flex;gap:8px;align-items:flex-start;text-align:left;background:#fff;border:2px solid #e4d3ad;border-radius:12px;padding:5px 10px;font-size:clamp(16px,2.3vw,19px);line-height:1.45;width:100%}
#walk .wlist.g .wit{justify-content:center;text-align:center;font-weight:700;font-size:clamp(18px,2.6vw,22px)}
#walk .wit b{flex:none;min-width:1.6em;height:1.6em;border-radius:8px;background:var(--grape);color:#fff;display:grid;place-items:center;font-size:.9em}
#walk .wlist.g .wit b{display:none}
#walk .wit.foc{border-color:var(--orange);background:#fff3d6;box-shadow:0 0 0 3px rgba(232,184,74,.5)}
#walk .wit.dim{opacity:.5;background:#eee}
#walk .wit.dim span s,#walk .wit.cut span{text-decoration:line-through}
#walk .wit small{display:block;color:var(--bad);font-size:14px}
#walk .wit.cut small{color:var(--soft)}
#walk .wopt .hint{color:var(--soft);font-size:16px}
#walk .wopt .bad{color:var(--bad)}
#walk .wopt .exp{margin:6px 0;background:#fff;border-radius:12px;padding:8px 12px;font-size:17px;text-align:left}
#walk .wopt .chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0}
#walk .wopt .chips span{background:#fff;border:1px solid #e4d3ad;border-radius:999px;padding:1px 10px;font-size:16px}
#walk .wopt .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px}
#walk .wopt .read p{margin:.2em 0;font-size:clamp(18px,2.6vw,22px);font-weight:700}
#walk .wopt .read .sw{background-image:linear-gradient(transparent 60%,#ffd34d 60%);background-repeat:no-repeat;background-size:0% 40%;background-position:0 100%}
#walk .wopt .ref{background:#eef5ea;border-radius:12px;padding:6px 12px;font-size:16px;margin:6px 0}
#walk .wpanel{position:absolute;right:8px;bottom:84px;z-index:7;width:min(94vw,440px);background:var(--paper);border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.5);padding:8px 10px 10px;display:none}
#walk .wpanel.on{display:block}
#walk .wpanel .tabs{display:flex;gap:6px;margin-bottom:6px}
#walk .wpanel .tabs button{flex:1;border-radius:999px;background:#e9dcbc;padding:2px 0;font-weight:700}
#walk .wpanel .tabs button.on{background:var(--grape);color:#fff}
#walk .wpanel .grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-height:42dvh;overflow:auto}
#walk .wpanel .grid button{background:#fff;border-radius:10px;padding:4px;display:flex;flex-direction:column;align-items:center;font-size:12px;line-height:1.2}
#walk .wpanel .grid img{height:52px;width:auto}
#walk .wpanel .grid b{font-size:28px;line-height:1.1}
#walk .wpanel .empty{text-align:center;color:var(--soft);font-size:16px;margin:10px 0}
.wpick{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}
.wpick button{background:#fff;border-radius:14px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;border:3px solid transparent;font-size:14px;line-height:1.25}
.wpick button img{height:min(18dvh,130px);width:auto}
.wpick button b{font-size:16px}
.wpick button.on{border-color:var(--orange);background:#fff3d6}
.wpick button.lock{opacity:.45}
.wpick button small{color:var(--soft)}
.wsk{background:#fff;border-radius:12px;padding:8px 12px;margin:6px 0;font-size:16px;text-align:left}
.wset{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:10px;font-size:16px}
.wset input{width:22px;height:22px}
@media (max-width:520px){.wpick{grid-template-columns:repeat(4,1fr);gap:4px}.wpick button{font-size:12px;padding:4px 2px}.wpick button b{font-size:13px}}
@media (min-width:640px) and (min-aspect-ratio:5/4){
#walk.on{grid-template-columns:minmax(0,1fr) min(42vw,500px);grid-template-rows:auto auto minmax(0,1fr);grid-template-areas:'top top' 'scene q' 'scene bot'}
#walk .wqbox{padding:8px 10px 0;align-items:stretch}
#walk .wbot{justify-content:flex-start;align-items:stretch;padding:8px 10px 10px;overflow:auto}
#walk .wopt{max-height:none;flex:0 1 auto}
#walk .wbtns{margin-top:auto;width:100%}
#walk .wq{max-height:none}
#walk .wmat{max-height:38dvh}
#walk .wpanel{right:12px;bottom:80px}
}
`;
document.head.appendChild(css);

const SEC = document.createElement('section');
SEC.id = 'walk'; SEC.className = 'screen';
SEC.innerHTML =
  '<div class="wv" id="wv"><div class="ww" id="ww"><img class="wmap" src="img/w/map1.webp" alt="以拉谷的夜營"><div class="wwarm" id="wwarm"></div><div id="wobjs"></div></div><div class="wsl" id="wsl"></div><div class="wxm" id="wxm"><img src="img/xm_happy.webp" alt=""><div></div></div><div class="wvine" id="wvine" hidden></div></div>' +
  '<div class="wtop" id="wtop"><div class="bar"><button class="ib" id="wBack" aria-label="回地圖"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1 id="wTitle"></h1><button class="ib mailb" id="wMail" aria-label="我的信箱"><svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 6.6l8.4 6.4 8.4-6.4"/></svg><i class="mdot"></i></button><button class="ib" id="wPocket" aria-label="牧童的口袋"><img src="img/bag.webp" alt=""></button><button class="ib snd" aria-label="聲音開關"></button></div>' +
  '<div class="wchips" id="wchips"></div></div>' +
  '<div class="wqbox" id="wqbox"><div class="wq" id="wq" hidden></div><button class="wmatb" id="wmatb" hidden></button><div class="wmat" id="wmat" hidden></div></div>' +
  '<div class="wpanel" id="wpanel"></div>' +
  '<div class="wbot" id="wbot"><div class="wopt" id="wopt" hidden></div><div class="wbtns"><button class="wb" id="wStk" aria-label="貼圖"><i>😊</i>貼圖</button><button class="wb sk" id="wSk" aria-label="職業能力"><i></i><span></span></button><span class="wsp"></span><button class="wb grab" id="wGrab" aria-label="就選這個">就選這個</button></div></div>';
document.body.appendChild(SEC);
const wv = $('#wv'), ww = $('#ww'), objs = $('#wobjs'), sl = $('#wsl'), wq = $('#wq'), wopt = $('#wopt'), wxm = $('#wxm'), wmat = $('#wmat'), wmatb = $('#wmatb');

/* ---------- 狀態 ---------- */
const W = {n: 1, me: {x: SPAWN.x, y: SPAWN.y, face: 1}, target: null, tapObj: null, keys: new Set(), lock: null, moving: false, lastMove: 0, lastAct: now(), focus: null, ring: 0, cam: {x: SPAWN.x, y: SPAWN.y}, s: 1, run: false, raf: 0, last: 0, said: new Set(), lastTalk: 0, stkAt: 0, idleN: 0, armed: {}, busy: false, carry: null, pose: '', poseT: 0, dust: 0, stepT: 0, tut: {}, nearNpc: {}, ambient: ''};
const S = () => X.S;
const job = () => { const j = S().wjob || {}; let k = '', t = -1; for (const x in j) if (j[x] > t) { t = j[x]; k = x; } return k; };
const skin = () => { const j = S().wskin || {}; let k = '', t = -1; for (const x in j) if (j[x] > t) { t = j[x]; k = x; } return k === '-' || !SKINS[k] || !skinOpen(k) ? '' : k; };
const skinOpen = k => !!(S().done || {})[SKINS[k].n];
const jobK = () => (job() || 'shepherd_m').split('_')[0];
const jobG = () => (job() || 'shepherd_m').split('_')[1] || 'm';
const jobName = (k, g) => JOBS[k][g];
const setJob = v => { S().wjob = {}; S().wjob[v] = Date.now(); X.save(); };
const setSkin = v => { S().wskin = {}; S().wskin[v || '-'] = Date.now(); X.save(); };

/* ---------- 物件 ---------- */
let OB = [];   // 世界裡的東西：{el, x, y, h, ...}
let LB = [];   // 跟著世界移動的字牌、對話泡泡：{el, x, y, dy, obj}
function obj(o) {
  const d = document.createElement('div'); d.className = 'wo ' + (o.cls || '');
  if (o.img) { const im = document.createElement('img'); im.src = o.img; im.alt = ''; im.style.height = o.h + 'px'; if (o.op) im.style.opacity = o.op; d.appendChild(im); }
  if (o.html) d.insertAdjacentHTML('beforeend', o.html);
  objs.appendChild(d); o.el = d; place(o); OB.push(o); return o;
}
function place(o) { o.el.style.transform = 'translate(' + o.x + 'px,' + o.y + 'px)'; o.el.style.zIndex = Math.round(o.z != null ? o.z : o.y); }
function label(o) {
  const d = document.createElement('div'); d.className = 'wl ' + (o.cls || ''); d.innerHTML = o.html || '';
  sl.appendChild(d); o.el = d; LB.push(o); return o;
}
function unlabel(o) { if (!o) return; o.el.remove(); LB = LB.filter(x => x !== o); }
function unobj(o) { if (!o) return; o.el.remove(); OB = OB.filter(x => x !== o); }
const simg = k => 'img/s/' + k + '.webp';

/* 我的角色 */
let ME = null, RNG = null;
function buildMe() {
  if (ME) ME.el.remove();
  ME = {x: W.me.x, y: W.me.y, cls: 'me wobj', html: '<div class="wsh"></div><svg class="wring" viewBox="-32 -15 64 30"><ellipse class="bg" rx="28" ry="12"/><ellipse class="fg" rx="28" ry="12" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><div class="wbd" style="height:100px"><img alt=""></div><img class="wcar" alt="" hidden>'};
  obj(ME); OB = OB.filter(o => o !== ME);
  RNG = ME.el.querySelector(".wring");
  ME.bub = label({x: 0, y: 0, dy: -108, obj: ME, cls: 'bub'});
  pose('');
}
function meImg(p) {
  const sk = skin();
  if (sk) { const k = SKINS[sk]; return simg((p && k[p]) || k.walk); }
  return 'img/w/j_' + job() + (p === 'ok' ? '_cheer' : '') + '.webp';
}
function pose(p, ms) {
  W.pose = p; W.poseT = p && ms ? now() + ms : 0;
  const im = ME.el.querySelector('.wbd img'), src = meImg(p);
  if (im.getAttribute('src') !== src) im.src = src;
}
function carry(k) { W.carry = k; const c = ME.el.querySelector('.wcar'); c.hidden = !k; if (k) c.src = k; }

/* ---------- 聲音：環境聲、短音效用 Web Audio（循環沒有縫），台詞用 app 的語音 ---------- */
let AC = null, GAIN = null;
const BUF = new Map();
function ac() {
  if (AC) return AC;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); GAIN = AC.createGain(); GAIN.connect(AC.destination); } catch (e) { AC = null; }
  return AC;
}
async function buf(path) {
  if (!ac()) return null;
  if (BUF.has(path)) return BUF.get(path);
  const p = (async () => {
    try { const r = await fetch(path); if (!r.ok) return null; const a = await r.arrayBuffer(); return await new Promise((res, rej) => AC.decodeAudioData(a, res, rej)); } catch (e) { return null; }
  })();
  BUF.set(path, p); return p;
}
async function fx(n, vol, rate) {
  if (X.muted || !ac()) return;
  if (AC.state === 'suspended') AC.resume().catch(() => {});
  const b = await buf('sfx/' + n + '.mp3'); if (!b || X.muted) return;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; if (rate) s.playbackRate.value = rate; g.gain.value = vol == null ? .8 : vol;
  s.connect(g); g.connect(GAIN); s.start();
}
const LOOP = {src: null, g: null, name: ''};
/* 環境聲循環：mp3 頭尾會補一點靜音，找出真正有聲音的地方再循環，才不會有縫 */
function edges(b) {
  const d = b.getChannelData(0), n = d.length; let a = 0, z = n - 1;
  while (a < n && Math.abs(d[a]) < 1e-4) a++;
  while (z > a && Math.abs(d[z]) < 1e-4) z--;
  return [a / b.sampleRate, (z + 1) / b.sampleRate];
}
async function ambient(name, vol) {
  W.ambient = name;
  if (LOOP.name === name && LOOP.src) return;
  stopAmbient(true);
  LOOP.name = name;
  if (!name || X.muted || !ac()) return;
  if (AC.state === 'suspended') AC.resume().catch(() => {});
  const b = await buf('m/' + name + '.mp3');
  if (!b || LOOP.name !== name || LOOP.src || X.muted || X.cur !== 'walk') return;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.loop = true;
  const [a, z] = edges(b); s.loopStart = a; s.loopEnd = z;
  g.gain.value = 0; g.gain.linearRampToValueAtTime(vol || .35, AC.currentTime + 1.2);
  s.connect(g); g.connect(GAIN); s.start(0, a);
  LOOP.src = s; LOOP.g = g; LOOP.vol = vol || .35;
}
function stopAmbient(keepName) {
  if (LOOP.src) { const s = LOOP.src, g = LOOP.g; try { g.gain.cancelScheduledValues(AC.currentTime); g.gain.setValueAtTime(g.gain.value, AC.currentTime); g.gain.linearRampToValueAtTime(0, AC.currentTime + .4); s.stop(AC.currentTime + .45); } catch (e) {} }
  LOOP.src = null; LOOP.g = null; if (!keepName) LOOP.name = '';
}
const duckAmb = on => { if (LOOP.g && AC) { try { LOOP.g.gain.setTargetAtTime(on ? LOOP.vol * .35 : LOOP.vol, AC.currentTime, .15); } catch (e) {} } };
const loopRate = r => { if (LOOP.src) try { LOOP.src.playbackRate.setTargetAtTime(r, AC.currentTime, .3); } catch (e) {} };
document.addEventListener('click', e => { if (e.target.closest('.snd') && X.cur === 'walk') setTimeout(() => { if (X.muted) stopAmbient(); else if (W.ambient) { const a = W.ambient; LOOP.name = ''; ambient(a, a === 'w_tension' ? .4 : .32); } }, 0); });
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.visibilityState === 'hidden') AC.suspend().catch(() => {}); else if (X.cur === 'walk') AC.resume().catch(() => {}); });

/* ---------- 說話 ---------- */
const PRIO = {xm: 4, nar: 4, go: 3, me: 2, el: 2, npc: 1};
function lineSrc(id) { return 'a/w/' + id + '.mp3'; }
function bubbleFor(who, actor, text, on) {
  if (who === 'xm' || who === 'nar') {
    wxm.classList.toggle('nar', who === 'nar');
    wxm.querySelector('div').textContent = text || '';
    wxm.classList.toggle('on', !!on && !!text);
    return;
  }
  const b = actor && actor.bub; if (!b) return;
  b.el.textContent = text || ''; b.el.classList.toggle('go', who === 'go'); b.el.classList.toggle('on', !!on && !!text);
}
let SPK = null;
/* 說一句：src 可以是 null（只顯示文字）；prio 高的不會被低的打斷 */
async function talk(who, src, text, actor, o) {
  o = o || {};
  const p = PRIO[who] || 1;
  if (talking() && SPK.p > p && !o.force) return false;
  if (SPK) bubbleFor(SPK.who, SPK.actor, '', false);
  X.stopVoice();
  const tk = X.token;
  SPK = {who, actor, p, t0: now()};
  W.lastTalk = now();
  bubbleFor(who, actor, text, true);
  duckAmb(true);
  const t0 = Date.now();
  const ok = await X.playFile(src, o.onStart);
  if (X.token !== tk) { if (SPK && SPK.actor === actor && SPK.who === who) { bubbleFor(who, actor, '', false); SPK = null; } duckAmb(false); W.talkEnd = now(); return false; }
  if (!ok && text) { const need = FAST ? 30 : Math.min(6500, 900 + text.length * 170) - (Date.now() - t0); if (need > 0) await sleep(need); } else await sleep(150);
  if (X.token !== tk) return false;
  bubbleFor(who, actor, '', false); SPK = null; duckAmb(false); W.talkEnd = now();
  return true;
}
const talking = () => !!(SPK && now() - SPK.t0 < 12000);
const hush = () => { X.stopVoice(); if (SPK) bubbleFor(SPK.who, SPK.actor, '', false); SPK = null; };
/* 小沐、巨人原本的台詞（a/g/） */
const gline = id => talk(id[0] === 'j' ? 'go' : 'xm', 'a/g/' + id + '.mp3', VO[id], id[0] === 'j' ? W.giant : null);
const xline = (id, o) => talk('xm', lineSrc(id), LT[id], null, o);
/* 同一句一回最多一次；自己冒出來的話（停太久、走過身邊）兩句要隔 15 秒 */
function once(id) { if (W.said.has(id)) return false; W.said.add(id); return true; }
const quietNow = () => (W.lock && W.lock.k === 3 && W.lock.left != null && W.lock.left < 5) || (W.lock && W.lock.k === 5);
const cyc = ids => { let a = ids.filter(x => !W.said.has(x)); if (!a.length) { ids.forEach(x => W.said.delete(x)); a = ids.slice(); } return pick(a); };
function spont(id, fn) {
  if (W.said.has(id) || now() - (W.lastSpont || 0) < 10000 || talking() || quietNow() || X.CLon) return false;
  W.said.add(id); W.lastSpont = now(); fn(); return true;
}
/* 自己的角色：穿造型時說造型人物的話，用能力時照樣說職業的話 */
function meLineId(kind) {
  const sk = skin();
  if (sk && kind !== 'skill' && kind !== 'enter') return SKINS[sk].v[kind] || null;
  const L = JOBS[jobK()].L, g = jobG();
  const ids = RL[kind].map(nn => L + nn + '_' + g).filter(id => !W.said.has(id));
  return ids.length ? pick(ids) : null;
}
function meSay(kind, o) {
  o = o || {};
  if (quietNow() && !o.force) return Promise.resolve(false);
  const id = meLineId(kind); if (!id) return Promise.resolve(false);
  if (!o.again && !once(id)) return Promise.resolve(false);
  const t = LT[id.split('_')[0]] || LT[id];
  return talk('me', lineSrc(id), t, ME, o);
}

/* ---------- 鏡頭 ---------- */
let VW = 0, VH = 0;
const SIDEQ = matchMedia('(min-width:640px) and (min-aspect-ratio:5/4)');
function layout() {
  VW = innerWidth; VH = innerHeight;
  W.s = Math.max(.55, Math.min(2.2, SIDEQ.matches ? (VH - 60) / 600 : VW / 520));
  HUD.at = -1e9;
}
addEventListener('resize', () => { if (X.cur === 'walk') layout(); });
let HUD = {at: -1e9, w: 0, h: 0, x: 0, y: 0};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function camTick(dt, snap) {
  if (snap || now() - HUD.at > 250) { HUD.at = now(); const r = wv.getBoundingClientRect(); HUD.w = r.width; HUD.h = r.height; HUD.x = r.left; HUD.y = r.top; }
  const s = W.s, sx0 = HUD.w / 2, sy0 = HUD.h / 2, hw = sx0 / s, hh = sy0 / s;
  let fx_ = W.me.x, fy = W.me.y - 30;
  if (W.lock && W.lock.focus) {
    fx_ = (fx_ + W.lock.focus.x) / 2; fy = (fy + W.lock.focus.y) / 2;
    /* 角色一定要留在畫面裡 */
    fx_ = clamp(fx_, W.me.x - hw * .7, W.me.x + hw * .7); fy = clamp(fy, W.me.y - 30 - hh * .45, W.me.y - 30 + hh * .45);
  }
  fx_ = hw * 2 >= 1000 ? 500 : clamp(fx_, hw, 1000 - hw);
  fy = hh * 2 >= 1000 ? 500 : clamp(fy, hh, 1000 - hh);
  const k = snap ? 1 : 1 - Math.pow(.002, dt);
  W.cam.x += (fx_ - W.cam.x) * k; W.cam.y += (fy - W.cam.y) * k;
  W.sx0 = sx0; W.sy0 = sy0;
  ww.style.transform = 'translate(' + (sx0 - W.cam.x * s) + 'px,' + (sy0 - W.cam.y * s) + 'px) scale(' + s + ')';
}
const toScreen = (x, y) => [W.sx0 + (x - W.cam.x) * W.s, W.sy0 + (y - W.cam.y) * W.s];
const toWorld = (cx, cy) => [W.cam.x + (cx - HUD.x - W.sx0) / W.s, W.cam.y + (cy - HUD.y - W.sy0) / W.s];
function labelsTick() {
  for (const l of LB) {
    if (l.hide) continue;
    const ax = l.obj ? l.obj.x + (l.dx || 0) : l.x, ay = l.obj ? l.obj.y : l.y;
    const [sx, sy] = toScreen(ax, ay + (l.dyw || 0));
    const h = (l.dy || 0) * W.s;
    l.el.style.transform = 'translate(' + Math.round(sx) + 'px,' + Math.round(sy + h) + 'px) translate(-50%,-100%)';
  }
}

/* ---------- 移動 ---------- */
const SPEED = 230;
function moveTick(dt) {
  let vx = 0, vy = 0;
  const k = W.keys;
  if (k.size) {
    vx = (k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0); vy = (k.has('d') ? 1 : 0) - (k.has('u') ? 1 : 0);
    const l = Math.hypot(vx, vy); if (l) { vx /= l; vy /= l; }
    W.target = null; W.tapObj = null;
    if (!wmat.hidden && W.lock && W.lock.k === 5) setMat(false);
  } else if (W.target) {
    const dx = W.target.x - W.me.x, dy = W.target.y - W.me.y, l = Math.hypot(dx, dy);
    if (l < 4) { W.target = null; const t = W.tapObj; W.tapObj = null; if (t) arrived(t); }
    else { vx = dx / l; vy = dy / l; }
  }
  const sp = SPEED * (jobK() === 'runner' && !skin() ? 1.4 : jobK() === 'runner' ? 1.4 : 1) * (W.busy ? 0 : 1);
  let moved = false;
  if ((vx || vy) && sp) {
    let step = sp * dt;
    if (W.target) step = Math.min(step, Math.hypot(W.target.x - W.me.x, W.target.y - W.me.y));
    const nx = W.me.x + vx * step, ny = W.me.y + vy * step;
    if (inPoly(nx, ny)) { W.me.x = nx; W.me.y = ny; moved = true; }
    else if (vx && inPoly(nx, W.me.y)) { W.me.x = nx; moved = true; }
    else if (vy && inPoly(W.me.x, ny)) { W.me.y = ny; moved = true; }
    else { W.target = null; const t = W.tapObj; W.tapObj = null; if (t && dist(W.me, t) < (t.r || 40) + 30) arrived(t); }
    if (Math.abs(vx) > .15) W.me.face = vx > 0 ? 1 : -1;
  }
  if (moved) {
    W.lastMove = now(); W.lastAct = now();
    if (!W.tut.move) { W.tut.move = 1; }
    W.stepT -= dt; if (W.stepT <= 0) { W.stepT = jobK() === 'runner' ? .22 : .3; fx('w_step', .25, .9 + Math.random() * .2); }
    if (jobK() === 'runner') { W.dust -= dt; if (W.dust <= 0) { W.dust = .12; puff(W.me.x - vx * 16, W.me.y); } if (!W.said.has('runsay')) { W.said.add('runsay'); setTimeout(() => meSay('skill'), 300); } }
  }
  W.moving = moved;
  ME.x = W.me.x; ME.y = W.me.y; place(ME);
  ME.el.classList.toggle('walk', moved);
  ME.el.classList.toggle('flip', W.me.face < 0);
  if (W.poseT && now() > W.poseT) pose('');
}
function puff(x, y) {
  const d = document.createElement('div'); d.className = 'wfx';
  d.style.cssText = 'width:18px;height:10px;border-radius:50%;background:rgba(230,210,170,.7);transform:translate(' + (x - 9) + 'px,' + (y - 6) + 'px);z-index:' + Math.round(y - 1);
  objs.appendChild(d);
  d.animate([{opacity: .8, transform: d.style.transform + ' scale(1)'}, {opacity: 0, transform: d.style.transform + ' translateY(-12px) scale(2.2)'}], {duration: 600, easing: 'ease-out'}).onfinish = () => d.remove();
}
function walkTo(x, y, o) {
  if (W.busy) return;
  if (!inPoly(x, y)) { const p = nearestIn(x, y); x = p[0]; y = p[1]; }
  W.target = {x, y}; W.tapObj = o || null; W.lastAct = now();
}
function nearestIn(x, y) {
  let best = [W.me.x, W.me.y], bd = 1e9;
  for (let t = 0; t <= 1; t += .02) { const px = W.me.x + (x - W.me.x) * t, py = W.me.y + (y - W.me.y) * t; if (inPoly(px, py)) { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [px, py]; } } }
  return best;
}

/* ---------- 操作 ---------- */
wv.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
  if (W.panel) closePanel();
  if (!wmat.hidden && W.lock && W.lock.k === 5) setMat(false);
  const t = e.target.closest('[data-oid]');
  const o = t ? findOpt(t.dataset.oid) : null;
  if (o && o.station) { const st = o.station; walkTo(st.x, st.y + 6, {station: st, x: st.x, y: st.y, r: st.r}); return; }
  if (o) { tapOpt(o); return; }
  const [x, y] = toWorld(e.clientX, e.clientY);
  /* 點到選項附近也算點選項 */
  const near = (W.lock && W.lock.opts || []).filter(p => !p.gone && Math.hypot(p.x - x, p.y - y) < (p.r || 40) + 10).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (near) { tapOpt(near); return; }
  walkTo(x, y);
});
const KEYS = {ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r'};
addEventListener('keydown', e => {
  if (X.cur !== 'walk' || X.ovOn() || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
  if (KEYS[e.key]) { W.keys.add(KEYS[e.key]); e.preventDefault(); return; }
  if (e.key === ' ' || e.key === 'Enter') { if (e.target && e.target.tagName === 'BUTTON' && e.target.closest('#wopt,.wbtns,.wtop')) return; e.preventDefault(); grab(); }
});
addEventListener('keyup', e => { if (KEYS[e.key]) W.keys.delete(KEYS[e.key]); });
addEventListener('blur', () => W.keys.clear());
$('#wGrab').onclick = () => grab();
$('#wSk').onclick = () => skill();
$('#wStk').onclick = () => W.panel ? closePanel() : openStickers();
$('#wBack').onclick = () => { if (W.lock) { leaveLock(); return; } stop(); X.openMap(); };
$('#wPocket').onclick = () => { stop(); X.openPocket('camp'); };
$('#wq').addEventListener('click', e => { if (e.target.closest('button')) return; if (wq.classList.contains('fold')) { wq.classList.remove('fold'); wq.dataset.open = '1'; } });
wmatb.onclick = () => setMat(wmat.hidden);
function setMat(on) { wmat.hidden = !on; wmatb.textContent = on ? '📜 收起文章' : '📜 打開文章'; if (on) fx('w_scroll_open', .5); }

/* ---------- 每一格 ---------- */
function tick(t) {
  if (X.cur !== 'walk') { W.raf = 0; stop(true); return; }
  const dt = Math.min(.05, (t - (W.last || t)) / 1000); W.last = t;
  moveTick(dt); camTick(dt); labelsTick(); senseTick(dt);
  if (W.lock && W.lock.tick) W.lock.tick(dt);
  idleTick();
  W.raf = requestAnimationFrame(tick);
}

/* ---------- 走近：站點、選項 ---------- */
function stationList() { return Object.keys(ST).map(k => Object.assign({key: k}, ST[k])); }
function senseTick(dt) {
  if (X.ovOn() || W.busy) { setRing(0); return; }
  if (!W.lock) {
    for (const st of STN) {
      const d = dist(W.me, st);
      if (d > st.r + 25) st.armed = true;
      if (d < st.r && st.armed && !W.moving && autoSt(st)) { st.armed = false; W.target = null; W.tapObj = null; atStation(st); return; }
    }
    npcTick(); setFocus(null); return;
  }
  const L = W.lock, opts = (L.opts || []).filter(o => !o.gone);
  let f = null, fd = 1e9;
  for (const o of opts) { const d = dist(W.me, o); if (d < (o.r || 40) && d < fd) { fd = d; f = o; } }
  setFocus(f);
  /* 走到選項旁邊只會亮起來，要按大按鈕才算作答 */
  setRing(f && !f.dim && !f.cut && !f.wood && !L.after && !L.wait ? 1 : 0);
}
function setRing(v) {
  if (!RNG) return;
  RNG.classList.toggle('on', v > 0);
  RNG.querySelector(".fg").setAttribute('stroke-dashoffset', String(100 - Math.min(1, v) * 100));
}
function setFocus(f) {
  const L = W.lock;
  if (W.focus === f) { grabState(); return; }
  if (W.focus && W.focus.lab) W.focus.lab.el.classList.remove('foc');
  if (W.focus && W.focus.el) W.focus.el.classList.remove('foc');
  W.focus = f;
  if (f && f.lab) f.lab.el.classList.add('foc');
  if (f && f.el) f.el.classList.add('foc');
  if (L && !L.after) listFocus();
  grabState();
  if (f && L && !L.after) {
    if (f.kind === 'step' && !W.tut.step) { W.tut.step = 1; if (!S().seen.wstep) { S().seen.wstep = 1; X.save(); xline('X03'); } }
    if (f.kind === 'grab' && !W.tut.grab) { W.tut.grab = 1; if (!S().seen.wgrab) { S().seen.wgrab = 1; X.save(); xline('X04'); } }
  }
}
function grabState() {
  const g = $('#wGrab'), L = W.lock, f = W.focus;
  let ok = !!(L && !L.after && !L.wait && f && !f.dim && !f.cut);
  if (ok && f.needCarry && !W.carry) ok = false;
  g.classList.toggle('ready', ok);
  const t = (f && f.verb) || (L && L.verb) || '就選這個';
  if (g.textContent !== t) g.textContent = t;
  g.classList.toggle('long', t.length > 3);
  tapMe(ok && !f.wood ? f : null);
}
/* 角色走到選項旁邊：那個東西上方冒出「✓ 點我」，再點一下就作答（一次只會有一個） */
let TAPME = null;
function tapMe(o) {
  if (TAPME && TAPME.obj === o) return;
  if (TAPME) { unlabel(TAPME); TAPME = null; }
  if (!o) return;
  TAPME = label({obj: o, dy: (o.labDy || -10) - 32, cls: 'tapme', html: '<span>✓ 點我</span>'});
  TAPME.el.dataset.oid = o.id;
}
function pulseGrab() { const g = $('#wGrab'); g.animate([{transform: 'scale(1)'}, {transform: 'scale(1.12)'}, {transform: 'scale(1)'}], {duration: 360}); }
/* 選項清單：放在情境圖外面，題目一出來就看得到全部選項 */
function listHtml(L) {
  const os = (L.opts || []).filter(o => !o.wood && !o.gone && o.key != null);
  if (!os.length) return '';
  const g = os.every(o => o.key === '');
  return '<div class="wlist' + (g ? ' g' : '') + '">' + os.map(o => '<button class="wit' + (o === W.focus ? ' foc' : '') + (o.dim ? ' dim' : '') + (o.cut ? ' cut' : '') + '" data-lid="' + o.id + '">' + (o.key ? '<b>' + esc(o.key) + '</b>' : '') + '<span>' + esc(o.text) + (o.dim ? '<small>' + esc(o.why || '這個試過了，不對。') + '</small>' : o.cut ? '<small>抄本劃掉了：這個不對。</small>' : '') + '</span></button>').join('') + '</div>';
}
function hintText(L) {
  const f = W.focus;
  if (f && !f.dim && !f.cut && !f.wood) return f.needCarry && !W.carry ? '先走到中間，拿起字柴。' : '要選這一個嗎？再點一下它，或按「' + (f.verb || L.verb || '就選這個') + '」。';
  return L.hint || '點下面的選項，或點地圖上的東西，角色就會走過去。';
}
function listFocus() {
  const L = W.lock; if (!L || L.after) return;
  wopt.querySelectorAll('[data-lid]').forEach(b => b.classList.toggle('foc', !!W.focus && b.dataset.lid === W.focus.id));
  const h = wopt.querySelector('.hint'); if (h) h.textContent = hintText(L);
  const fb = W.focus && wopt.querySelector('[data-lid="' + W.focus.id + '"]');
  if (fb && fb.scrollIntoView) { const r = fb.getBoundingClientRect(), pr = wopt.getBoundingClientRect(); if (r.top < pr.top || r.bottom > pr.bottom) fb.scrollIntoView({block: 'nearest'}); }
}
function optBox(html) {
  const L = W.lock;
  if (html != null) { wopt.innerHTML = html; wopt.hidden = !html; return; }
  if (!L) { wopt.hidden = true; return; }
  const st = wopt.scrollTop;
  wopt.innerHTML = listHtml(L) + '<div class="hint">' + esc(hintText(L)) + '</div>' + (L.msg ? '<div class="bad">' + L.msg + '</div>' : '');
  wopt.hidden = false; wopt.scrollTop = st;
  wopt.querySelectorAll('[data-lid]').forEach(b => b.onclick = () => { const o = (L.opts || []).find(x => x.id === b.dataset.lid); if (!o || W.lock !== L || L.after) return; if (L.k === 5 && !wmat.hidden && !SIDEQ.matches) setMat(false); tapOpt(o); });
}
function findOpt(id) {
  if (W.lock) { const o = (W.lock.opts || []).find(x => x.id === id); if (o) return o; }
  const st = STN.find(s => 'st_' + s.key === id); if (st) return {station: st};
  return null;
}
function tapOpt(o) {
  W.lastAct = now();
  if (W.armed.sling && W.lock && !W.lock.after && !W.lock.wait && !o.dim && !o.cut && !o.wood) { sling(o); return; }
  if (dist(W.me, o) < (o.r || 40) - 4 && !W.moving && !W.target) {
    if (o.wood) { W.lock.pick(o, false); return; }
    if (W.focus === o) { grab(); return; }
    pulseGrab(); return;
  }
  const a = o.ap || o;
  walkTo(a.x, a.y + (o.ap ? 0 : 6), o);
}
/* 開過的鎖、玩過的閱讀挑戰：走過去不會自己開始，要點牌子 */
function autoSt(st) {
  if (st.li == null) return true;
  if (st.li === 5) return !((S().read || {})[W.n] > 0);
  return st.li >= locks() && !(S().done || {})[W.n];
}
function arrived(t) {
  if (t.station) { t.station.armed = false; atStation(t.station); return; }
  /* 字柴走到旁邊就自己拿起來（拿字柴不算作答） */
  const L = W.lock;
  if (t.wood && L && !L.wait && !L.after && !t.gone && dist(W.me, t) < (t.r || 40)) L.pick(t, false);
}
function grab() {
  const L = W.lock, f = W.focus;
  W.lastAct = now();
  if (!L || L.after || L.wait) return;
  if (!f) { fx('w_grab', .3, .8); return; }
  if (f.dim || f.cut) { fx('w_stone_wobble', .4); return; }
  if (f.kind === 'grab') { fx('w_grab', .55); L.pick(f, false); }
  else if (f.kind === 'step') { fx('w_ring_done', .6); L.pick(f, false); }
}

/* ---------- 停太久、走過士兵身邊 ---------- */
function idleTick() {
  if (W.moving || W.busy || X.ovOn() || talking()) return;
  /* 停 5 秒就開口：從最後一次操作、最後一句話說完開始算 */
  if (now() - Math.max(W.lastAct, W.talkEnd || 0) < 5000) return;
  if (now() - (W.lastSpont || 0) < 10000) return;
  if (W.lock && W.lock.k === 5) return;
  if (W.lock && !W.lock.after && Math.random() < .5) { const id = cyc(['X09', 'X10']); spont(id, () => xline(id)); return; }
  const sk = skin();
  const id = sk ? SKINS[sk].v.idle : cyc(RL.idle.map(nn => JOBS[jobK()].L + nn + '_' + jobG()));
  if (sk) W.said.delete(id);
  spont(id, () => { if (sk && SKINS[sk].idle) pose('idle', 4000); talk('me', lineSrc(id), LT[id.split('_')[0]] || LT[id], ME); });
}
function npcTick() {
  for (const n of NPCO) {
    const d = dist(W.me, n);
    if (d > 90) { n.near = false; continue; }
    if (n.near) continue;
    n.near = true;
    const id = cyc(['N05', 'N06', 'N07']); spont(id, () => talk('npc', lineSrc(id), LT[id], n));
  }
}

/* ---------- 造營地 ---------- */
let STN = [], NPCO = [], TENTL = [], PITO = [], CHEST = null, ARM = null;
const locks = () => X.CLon ? 0 : ((S().locks || {})[W.n] || 0);
function build() {
  objs.innerHTML = ''; sl.innerHTML = ''; OB = []; LB = [];
  buildMe();
  /* 營帳的燈（找一找送對了就亮） */
  TENTL = TENTS.map(t => { const o = obj({x: t[0], y: t[1] - 10, z: t[1] - 40, cls: '', html: '<div class="wtent"></div>'}); return o; });
  /* 火堆 */
  PITO = PITS.map(p => obj({x: p[0], y: p[1], img: 'img/w/o_firepit.webp', h: 46, cls: 'wobj'}));
  /* 盔甲架 */
  ARM = obj({x: ARMOR.x, y: ARMOR.y, img: simg('armor_stand'), h: 84, cls: 'wobj'});
  /* 寶盒 */
  CHEST = obj({x: ST.chest.x, y: ST.chest.y, img: 'img/chest.webp', h: 58, cls: 'wobj'});
  /* 營中士兵 */
  NPCO = NPCS.map(n => { const o = obj({x: n.x, y: n.y, img: simg(n.img), h: 84, cls: 'wobj'}); o.bub = label({obj: o, dy: -92, cls: 'bub'}); return o; });
  /* 站點牌子 */
  STN = stationList();
  STN.forEach(st => {
    st.armed = dist(W.me, st) > st.r + 25;
    st.mark = obj({x: st.x, y: st.y, z: 1, html: '<div class="wmark"></div>'});
    st.lab = label({x: st.x, y: st.y, dy: -10, cls: 'st', html: ''});
    st.lab.el.dataset.oid = 'st_' + st.key;
    st.lab.el.onclick = () => walkTo(st.x, st.y + 6, {station: st, x: st.x, y: st.y, r: st.r});
  });
  refresh();
}
/* 營地的樣子跟著進度變：開過的鎖，帳篷、火堆、踏石都留著 */
function refresh() {
  const k = locks(), done = !!(S().done || {})[W.n], gate = X.needStory(W.n);
  STN.forEach(st => {
    let cls = 'st', txt = '';
    if (st.key === 'story') { const r = X.stRead(W.n), all = X.STORY[W.n]; txt = '📖 故事屋 ' + (X.CLon ? '' : r + '/' + all); cls += r >= all ? ' done' : gate ? ' now' : ''; }
    else if (st.key === 'dress') { txt = '👕 換裝帳篷'; cls += ' mini'; }
    else if (st.key === 'chest') { txt = done ? '寶盒打開了' : k >= 5 ? '✨ 打開寶盒' : '寶盒'; cls += done ? ' done mini' : k >= 5 ? ' now' : ' mini lock'; }
    else if (st.key === 'RD') { const best = (S().read || {})[W.n] || 0; txt = '🍇 閱讀挑戰' + (best ? '・' + best + ' 顆' : ''); }
    else { const li = st.li, tch = X.isTeacher(); txt = (li < k ? '✓ ' : (li === k || tch) && !done && !gate ? '' : done ? '✓ ' : '🔒 ') + '①②③④⑤'[li] + ' ' + LNAME[li]; cls += li < k || done ? ' done' : li === k && !gate ? ' now' : tch ? '' : ' lock'; }
    st.lab.el.className = 'wl ' + cls; st.lab.el.textContent = txt;
    st.mark.el.firstChild.classList.toggle('now', cls.includes('now'));
  });
  TENTL.forEach(t => t.el.firstChild.classList.toggle('on', k >= 1 || done));
  const lit = k >= 2 || done;
  PITO.forEach(p => setPit(p, lit));
  $('#wwarm').style.opacity = lit ? .55 : 0;
  CHEST.el.querySelector('img').src = done ? 'img/chest_open.webp' : 'img/chest.webp';
  CHEST.el.classList.toggle('lit', k >= 5 && !done);
  pathStones(k >= 3 || done ? 8 : 0);
  chips();
  skillBtn();
}
function setPit(p, on) {
  const im = p.el.querySelector('img');
  im.src = on ? simg('campfire') : 'img/w/o_firepit.webp'; im.style.height = (on ? 70 : 46) + 'px';
  let g = p.el.querySelector('.wglow');
  if (on && !g) p.el.insertAdjacentHTML('afterbegin', '<div class="wglow"></div>');
  if (!on && g) g.remove();
  p.lit = on;
}
let PSTONES = [];
const pathPt = i => ({x: PATH0.x + PATHD.x * 29 * i, y: PATH0.y + PATHD.y * 29 * i});
function pathStones(n) {
  PSTONES.forEach(unobj); PSTONES = [];
  for (let i = 0; i < n; i++) { const p = pathPt(i + 1); PSTONES.push(obj({x: p.x, y: p.y, z: 2, html: '<img class="wstone" src="img/w/o_stone.webp" alt="" style="width:46px;filter:brightness(1.1) drop-shadow(0 0 5px #ffe08a)">'})); }
}
function chips() {
  const c = $('#wchips');
  if (W.lock) { c.innerHTML = ''; return; }
  const k = Math.min(5, locks()), done = (S().done || {})[W.n];
  c.innerHTML = (done ? '<span class="wchip wdone">🎉 第' + NUM[W.n - 1] + '回已完成・點牌子可以再玩任何一道鎖</span>' : '') + '<span class="wchip">牧羊袋<span class="sto">' + [0, 1, 2, 3, 4].map(i => '<span class="' + (i < k || done ? 'on' : '') + '"></span>').join('') + '</span></span>' +
    '<span class="wchip">' + JOBS[jobK()].ic + ' ' + esc(skin() ? SKINS[skin()].name : jobName(jobK(), jobG())) + '</span>';
}

/* ---------- 走到站點 ---------- */
function atStation(st) {
  const n = W.n, k = locks(), done = !!(S().done || {})[n];
  if (st.key === 'story') { stop(); X.openStory(); return; }
  if (st.key === 'dress') { openDress(); return; }
  if (st.key === 'chest') {
    if (done) { xsay('這個寶盒已經打開了。想再玩一次，就去任何一道鎖。'); return; }
    if (k >= 5) { X.openChest(); return; }
    xsay('五道鎖都打開，寶盒才會打開。現在開了 ' + k + ' 道。'); return;
  }
  if (st.key === 'RD') { startLock(5); return; }
  const li = st.li;
  if (X.needStory(n)) { xsay('先走到故事屋，把讀一讀每一段看完，寶盒才打得開。'); return; }
  if (li > k && !done && !X.isTeacher()) { xsay('一道一道來，先打開第' + NUM[k] + '道鎖「' + LNAME[k] + '」。'); return; }
  startLock(li);
}
const xsay = t => talk('xm', null, t, null);

/* ---------- 進營地 ---------- */
function on(n) { return n === 1 && !X.CLon && !btnMode(); }
function enter(n, after) {
  W.n = n; W.lock = null; W.busy = false; W.said = new Set(); W.lastTalk = 0; W.armed = {}; W.carry = null;
  layout();
  X.show('walk'); X.quiet();
  $('#wTitle').textContent = '第' + NUM[n - 1] + '回・' + CH[n - 1].place;
  $('#wMail').hidden = !X.isKid();
  wq.hidden = true; wopt.hidden = true; wmat.hidden = true; wmatb.hidden = true; $('#wvine').hidden = true;
  closePanel();
  if (!W.placed) { W.me.x = SPAWN.x; W.me.y = SPAWN.y; W.placed = true; }
  build();
  camTick(0, true); labelsTick();
  if (!W.raf) { W.last = 0; W.raf = requestAnimationFrame(tick); }
  ambient('w_night', .32);
  X.mailSync();
  if (after) { after(); return; }
  const k = locks();
  if (k >= 5 && !(S().done || {})[n]) { setTimeout(X.openChest, 400); return; }
  if (!job()) { pickJob(() => intro(n)); return; }
  intro(n);
}
async function intro(n) {
  if (!S().seen['w' + n]) {
    S().seen['w' + n] = 1; X.save();
    await sleep(500);
    if (!await xline('X19')) return;
    await meSay('enter');
    if (!await xline('X02')) return;
    if (X.needStory(n)) xsay('先走到上面的故事屋，把讀一讀每一段看完，寶盒就會打開！');
    return;
  }
  await sleep(500);
  meSay('enter');
}
function stop(soft) {
  if (!soft && W.lock) endLock(true);
  stopAmbient(); W.keys.clear(); W.target = null; closePanel();
  if (!soft) hush();
}

/* ---------- 一道鎖的共用部分 ---------- */
function qbar(html, fold) {
  wq.innerHTML = html; wq.hidden = !html; wq.scrollTop = 0;
  wq.classList.remove('fold');
  if (fold !== false && !SIDEQ.matches) requestAnimationFrame(() => { if (wq.scrollHeight > VH * .26) wq.classList.add('fold'); });
}
const pipsHtml = (n, i) => '<div class="pips">' + Array.from({length: n}, (_, k) => '<span class="' + (k < i ? 'on' : k === i ? 'cur' : '') + '"></span>').join('') + '</div>';
function startLock(li) {
  if (W.lock) endLock(true);
  hush(); closePanel();
  const L = W.lock = {k: li, n: W.n, i: 0, opts: [], streak: 0, bad: 0, used: false, after: null, wait: true, first: [], reminded: false};
  W.armed = {};
  $('#wTitle').textContent = li === 5 ? '閱讀挑戰' : '①②③④⑤'[li] + ' ' + LNAME[li];
  chips(); skillBtn();
  STN.forEach(st => { st.lab.hide = true; st.lab.el.style.display = 'none'; });
  ({0: lockMatch, 1: lockVerb, 2: lockZy, 3: lockQuiz, 4: lockOpen, 5: lockRead})[li](L);
}
function clearOpts(L) { tapMe(null); (L.opts || []).forEach(o => { if (o.lab) unlabel(o.lab); if (o.bubL) unlabel(o.bubL); if (o.own) unobj(o); }); L.opts = []; W.focus = null; }
function endLock(abort) {
  const L = W.lock; if (!L) return;
  if (L.end) L.end(abort);
  clearOpts(L);
  (L.extra || []).forEach(o => o.lab ? unlabel(o) : unobj(o));
  W.lock = null; W.armed = {}; carry(null); W.busy = false;
  wq.hidden = true; wopt.hidden = true; wmat.hidden = true; wmatb.hidden = true; $('#wvine').hidden = true;
  STN.forEach(st => { st.lab.hide = false; st.lab.el.style.display = ''; st.armed = false; });
  $('#wTitle').textContent = '第' + NUM[W.n - 1] + '回・' + CH[W.n - 1].place;
  ambient('w_night', .32); loopRate(1);
  refresh();
}
function leaveLock() { hush(); endLock(true); }
function addOpt(L, o) {
  o.id = 'o' + Math.random().toString(36).slice(2, 8);
  if (o.img || o.html) { obj(o); o.own = true; o.el.dataset.oid = o.id; o.el.classList.add('wobj', 'opt'); }
  if (o.labHtml != null) { o.lab = label({obj: o, dy: o.labDy || -10, cls: 'sign ' + (o.labCls || ''), html: o.labHtml}); o.lab.el.dataset.oid = o.id; }
  L.opts.push(o); return o;
}
function dimOpt(o, why) { o.dim = true; o.why = why || ''; if (o.el) o.el.classList.add('dim'); if (o.lab) o.lab.el.classList.add('dim'); if (W.lock && !W.lock.after) optBox(); grabState(); }
async function afterBox(html, btn, fn, auto) {
  const L = W.lock; if (!L) return;
  L.after = true; setFocus(null); tapMe(null); W.ring = 0; setRing(0);
  optBox(html + (btn ? '<div class="row">' + (L.again ? '<button class="btn ghost" id="wagain">再唸一次</button>' : '') + '<button class="btn" id="wnext">' + esc(btn) + '</button></div>' : ''));
  grabState();
  const b = $('#wnext');
  if (b) b.onclick = () => { hush(); fn(); };
  if (b && matchMedia('(hover:hover)').matches) setTimeout(() => { try { b.focus({preventScroll: true}); } catch (e) {} }, 50);
  if (auto) setTimeout(() => { if (W.lock === L && L.after && $('#wnext') === b && b.isConnected) b.click(); }, auto);
}
function nextItem(L, fn) { L.after = false; L.i++; L.msg = ''; fn(); }
/* 答對、答錯的共用反應 */
function okFx(L) {
  L.streak++; L.bad = 0; W.lastAct = now();
  pose('ok', 1400);
  if (L.k === 5) return;
  if (L.streak === 3 || L.streak === 6) {
    if (L.k === 3) fx('w_drums', .7);
    const id = ['X07', 'X08'].find(x => !W.said.has(x)); if (id) { W.said.add(id); xline(id); return; }
  }
  if (Math.random() < .6) meSay('ok');
}
function badFx(L, blocked) {
  L.streak = 0; L.bad++; W.lastAct = now();
  if (skin() && SKINS[skin()].bad) pose('bad', 1600);
  if (L.k === 5) return;
  if (L.bad === 2) { const id = ['X05', 'X06'].find(x => !W.said.has(x)); if (id) { W.said.add(id); xline(id); return; } }
  if (!blocked && Math.random() < .6) meSay('bad');
}
/* 盾牌：擋一次答錯的後果 */
function shieldUp() { if (!W.armed.shield) return false; W.armed.shield = false; skillBtn(); fx('w_shield_clang', .8); return true; }
async function lockOk(L) {
  hush();
  L.wait = true; W.busy = true;
  fx('w_unlock', .75);
  await sleep(400);
  const id = meLineId('unlock');
  if (id && !W.said.has(id)) { W.said.add(id); await talk('me', lineSrc(id), LT[id.split('_')[0]] || LT[id], ME, {force: true}); }
  else await sleep(1600);
  const n = L.n, li = L.k;
  endLock(false);
  X.lockDone(n, li);
}
function remind(L) {
  if (L.reminded || L.used || L.k === 5 || jobK() === 'runner') return;
  const total = L.total || 1;
  if (L.i >= Math.ceil(total / 2) || L.bad >= 2) { L.reminded = true; if (!W.said.has('X11')) { W.said.add('X11'); setTimeout(() => xline('X11'), 900); } }
}

/* ---------- 職業能力 ---------- */
function skillBtn() {
  const b = $('#wSk'), j = JOBS[jobK()], L = W.lock;
  b.querySelector('i').textContent = j.ic; b.querySelector('span').textContent = j.sk;
  const passive = jobK() === 'runner';
  b.hidden = !L || L.k === 5 || passive;
  b.classList.toggle('used', !!(L && L.used));
  b.classList.toggle('fresh', !!(L && !L.used && !L.after));
  b.classList.toggle('armed', !!(W.armed.sling || W.armed.shield));
  $('#wGrab').hidden = !L;
  $('#wStk').hidden = false;
}
function skill() {
  const L = W.lock; if (!L || L.k === 5) return;
  if (L.used) { xsay('這一招，這道鎖已經用過了。下一道鎖會補滿。'); return; }
  if (L.after || L.wait) return;
  const k = jobK();
  if (k === 'shepherd') {
    if (W.armed.sling) { W.armed.sling = false; skillBtn(); return; }
    W.armed.sling = true; skillBtn(); xsay('點一個選項，石頭就會甩過去。');
  } else if (k === 'scribe') {
    const cand = L.strike ? L.strike() : null;
    if (!cand) { xsay('這一題沒有可以劃掉的了。'); return; }
    L.used = true; skillBtn(); meSay('skill', {again: true}); fx('w_scribble', .8);
    cand.cut = true; if (cand.lab) cand.lab.el.classList.add('cut'); if (cand.el) cand.el.classList.add('dim');
    optBox(); grabState();
  } else if (k === 'guard') {
    if (W.armed.shield) return;
    L.used = true; W.armed.shield = true; skillBtn(); meSay('skill', {again: true}); fx('w_shield_clang', .6);
  }
}
/* 機弦：石頭飛過去，等於走過去選它 */
async function sling(o) {
  const L = W.lock;
  W.armed.sling = false; L.used = true; skillBtn();
  meSay('skill', {again: true});
  fx('w_throw', .7);
  await flyStone(W.me.x, W.me.y - 60, o.x, o.y - 10, 520);
  if (W.lock !== L || L.after || L.wait) return;
  L.pick(o, true);
}
function flyStone(x0, y0, x1, y1, ms, big, img) {
  const d = document.createElement('div'); d.className = 'wfx';
  const r = img ? 18 : big ? 9 : 7;
  d.style.cssText = 'width:' + r * 2 + 'px;height:' + r * 2 + 'px;border-radius:50%;z-index:2000;' + (img ? 'background:url(' + img + ') center/contain no-repeat;' : 'background:radial-gradient(circle at 35% 30%,#f5f5f5,#8f8f8f 70%);');
  objs.appendChild(d);
  const kf = []; for (let i = 0; i <= 14; i++) { const t = i / 14; kf.push({transform: 'translate(' + (x0 + (x1 - x0) * t - r) + 'px,' + (y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 120 - r) + 'px)'}); }
  return new Promise(res => { const a = d.animate(kf, {duration: ms || 520, easing: 'ease-in'}); a.onfinish = () => { d.remove(); res(); }; });
}

/* ========== 第一道鎖：找一找（把軍令送到對的營帳） ========== */
function lockMatch(L) {
  const c = CH[L.n - 1];
  L.total = 5; L.order = shuf([0, 1, 2, 3, 4]); L.done = new Set();
  L.focus = {x: 300, y: 450};
  L.verb = '交出軍令';
  L.hint = '看下面的白話句，選一頂帳篷。點它，角色就會走過去，再按「交出軍令」。';
  const giver = obj({x: ST.L0.x + 30, y: ST.L0.y + 6, img: simg('soldier'), h: 80, cls: 'wobj'});
  giver.bub = label({obj: giver, dy: -88, cls: 'bub'});
  L.extra = [giver, giver.bub];
  L.giver = giver;
  /* 五頂帳篷：門口木牌寫故事裡的白話句 */
  TENTS.forEach((t, ti) => {
    const j = L.order[ti];
    addOpt(L, {x: t[0], y: t[1], r: 36, kind: 'grab', verb: '交出軍令', j, key: '甲乙丙丁戊'[ti], tag: '帳篷' + '甲乙丙丁戊'[ti], text: c.sent[j].bh, labHtml: '帳篷' + '甲乙丙丁戊'[ti], labDy: -46, ti});
  });
  L.pick = (o, slung) => matchPick(L, o, slung);
  L.strike = () => { const w = L.opts.filter(o => !o.dim && !o.cut && !o.ok && o.j !== L.i); return w.length ? pick(w) : null; };
  L.end = () => carry(null);
  (async () => {
    if (once('X20')) await xline('X20');
    if (W.lock !== L) return;
    if (once('N08')) await talk('npc', lineSrc('N08'), LT.N08, giver);
    matchItem(L);
  })();
}
function matchItem(L) {
  const c = CH[L.n - 1], s = c.sent[L.i];
  L.opts.forEach(o => { if (!o.ok) { o.dim = false; o.cut = false; o.why = ''; if (o.lab) o.lab.el.classList.remove('dim', 'cut'); } });
  carry(simg('tax_scroll')); fx('w_paper', .5);
  qbar('<span class="lab">找一找 ' + (L.i + 1) + '／5</span><button class="pl" id="wplay" aria-label="再聽一次"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button>' +
    '<p class="wy">' + '①②③④⑤'[L.i] + '　' + esc(s.wy) + '</p>' + (s.note ? '<p class="ctx">（' + esc(s.note) + '）</p>' : '') +
    '<p class="q">這一句，藏在故事的哪一句？把軍令送到對的營帳。</p>' + (L.i === 0 && c.pre ? '<p class="tip">' + esc(c.pre) + '</p>' : '') + pipsHtml(5, L.i));
  const play = () => talk('nar', X.cha(c.n, s.a.wy), '', null);
  $('#wplay').onclick = () => play();
  L.wait = false; optBox(); skillBtn(); remind(L);
  play();
}
async function matchPick(L, o, slung) {
  if (L.after || L.wait || o.dim || o.ok) return;
  const c = CH[L.n - 1], s = c.sent[L.i];
  if (o.j !== L.i) {
    const blocked = shieldUp();
    fx('w_stone_wobble', .4);
    dimOpt(o, '這頂帳篷寫的是別的句子。');
    peek(o, 'soldier_facepalm');
    const nid = shuf(['N03', 'N04']).find(x => !W.said.has(x));
    if (nid) { W.said.add(nid); talk('npc', lineSrc(nid), LT[nid], o, {force: true}); } else bubbleText(o, '這不是給我的啦。');
    badFx(L, blocked);
    return;
  }
  hush();
  L.wait = true;
  o.ok = true; carry(null); fx('w_tent_light', .7);
  TENTL[o.ti].el.firstChild.classList.add('on');
  if (o.lab) { o.lab.el.classList.add('ok'); o.lab.el.textContent = '✓ 帳篷' + '甲乙丙丁戊'[o.ti]; }
  peek(o, 'soldier_cheer');
  okFx(L);
  const nid = ['N01', 'N02'].find(x => !W.said.has(x));
  if (nid) { W.said.add(nid); await talk('npc', lineSrc(nid), LT[nid], o); }
  if (W.lock !== L) return;
  L.wait = false;
  const last = L.i >= 4;
  afterBox('<div class="chips">' + s.gloss.map(g => '<span><b>' + esc(g[0]) + '</b>＝' + esc(g[1]) + '</span>').join('') + '</div>' + (s.extra ? '<div class="exp">' + esc(s.extra) + '</div>' : ''),
    last ? '打開這道鎖' : '下一句', () => last ? lockOk(L) : nextItem(L, () => matchItem(L)));
  const tk = X.token;
  await talk('nar', X.cha(c.n, s.a.bh), s.bh, null);
  if (X.token === tk && W.lock === L) await talk('xm', X.cha(c.n, s.a.gl), s.gloss.map(g => g[0] + '，是' + g[1]).join('；') + '。', null);
}
/* 帳篷裡的士兵探頭 */
function peek(o, img) {
  if (o.peekEl) o.peekEl.remove();
  const d = obj({x: o.x + 18, y: o.y - 4, img: simg(img), h: 66, cls: 'wobj'});
  OB = OB.filter(x => x !== d);
  o.peekEl = d.el; o.bub = o.bub || label({obj: o, dy: -80, cls: 'bub'});
  if (W.lock && W.lock.extra) W.lock.extra.push(o.bub);
  d.el.animate([{opacity: 0, transform: d.el.style.transform + ' translateY(12px)'}, {opacity: 1, transform: d.el.style.transform}], {duration: 250});
  setTimeout(() => { if (d.el.isConnected) d.el.animate([{opacity: 1}, {opacity: 0}], {duration: 300}).onfinish = () => d.el.remove(); }, 2200);
}
function bubbleText(o, t) {
  o.bub = o.bub || label({obj: o, dy: -80, cls: 'bub'});
  o.bub.el.textContent = t; o.bub.el.classList.add('on');
  clearTimeout(o.bubT); o.bubT = setTimeout(() => o.bub.el.classList.remove('on'), 2400);
}

/* ========== 第二道鎖：動詞配對（把字柴丟進對的火堆） ========== */
function lockVerb(L) {
  const c = CH[L.n - 1];
  L.total = 6; L.list = shuf(c.verbs.map((v, i) => i)); L.vorder = shuf(c.verbs.map((v, i) => i)); L.lit = new Set();
  L.focus = {x: RING.x, y: RING.y};
  PITO.forEach(p => setPit(p, false)); $('#wwarm').style.opacity = 0;
  PITO.forEach(p => p.el.style.display = 'none');
  L.pits = PITS.map((p, pi) => {
    const j = L.vorder[pi];
    return addOpt(L, {x: p[0], y: p[1], r: 40, kind: 'grab', verb: '丟進火堆', needCarry: true, j, pi, key: '', tag: '火堆', text: c.verbs[j][1], img: 'img/w/o_firepit.webp', h: 46, labHtml: esc(c.verbs[j][1]), labDy: -48});
  });
  L.wood = addOpt(L, {x: RING.x, y: RING.y, r: 34, kind: 'grab', verb: '拿起字柴', tag: '字柴', text: '', img: 'img/w/o_firewood.webp', h: 34, wood: true, labHtml: '', labDy: -36, labCls: 'zy'});
  L.verb = '丟進火堆';
  L.pick = (o, slung) => verbPick(L, o, slung);
  L.strike = () => { const v = L.list[L.i]; const w = L.pits.filter(o => !o.dim && !o.cut && !o.lit && o.j !== v); return w.length ? pick(w) : null; };
  L.end = abort => { PITO.forEach(p => p.el.style.display = ''); carry(null); };
  (async () => { if (once('X21')) await xline('X21'); if (W.lock === L) verbItem(L); })();
}
function verbItem(L) {
  const c = CH[L.n - 1], v = c.verbs[L.list[L.i]], ch_ = v[0];
  const sent = c.sent.find(s => s.wy.includes(ch_));
  const ctx = sent ? esc(sent.wy).replace(new RegExp(ch_, 'g'), '<b>' + ch_ + '</b>') : '';
  L.pits.forEach(o => { if (!o.lit) { o.dim = false; o.cut = false; o.why = ''; o.el.classList.remove('dim'); o.lab.el.classList.remove('dim', 'cut'); } });
  L.wood.gone = false; L.wood.el.style.display = ''; L.wood.x = RING.x; L.wood.y = RING.y; place(L.wood); L.wood.lab.hide = false; L.wood.lab.el.style.display = '';
  L.wood.text = '寫著「' + ch_ + '」的字柴'; L.wood.lab.el.textContent = ch_;
  carry(null);
  qbar('<span class="lab">動詞配對 ' + (L.i + 1) + '／6</span><div class="bigrow"><div class="big">' + esc(ch_) + '</div><div><p class="ctx" style="text-align:left">' + ctx + '</p><p class="q">「' + esc(ch_) + '」在句子裡，是哪一個動作？拿起字柴，丟進對的火堆。</p></div></div>' + pipsHtml(6, L.i), false);
  L.hint = '先拿起中間的字柴。';
  L.wait = false; optBox(); skillBtn(); remind(L);
  if (L.i === 0 && once('g04')) gline('g04');
}
async function verbPick(L, o, slung) {
  if (L.after || L.wait) return;
  const c = CH[L.n - 1], vi = L.list[L.i];
  if (o.wood) {
    L.wood.gone = true; L.wood.el.style.display = 'none'; L.wood.lab.hide = true; L.wood.lab.el.style.display = 'none';
    carry('img/w/o_firewood.webp'); fx('w_grab', .6);
    L.hint = '拿著字柴，走到對的火堆旁，按「丟進火堆」。'; optBox(); grabState();
    return;
  }
  if (o.dim || o.lit || o.cut) return;
  if (!W.carry && !slung) { bubbleText(ME, '先拿起中間的字柴！'); fx('w_grab', .3, .7); return; }
  carry(null); fx('w_throw', .6);
  W.busy = true;
  await flyStone(W.me.x, W.me.y - 60, o.x, o.y - 10, 420, true, 'img/w/o_firewood.webp');
  W.busy = false;
  if (W.lock !== L) return;
  if (o.j !== vi) {
    const blocked = shieldUp();
    if (!blocked) { fx('w_smoke', .7); smoke(o); }
    dimOpt(o, '火堆冒出黑煙：意思不對。');
    L.wood.gone = false; L.wood.el.style.display = ''; L.wood.lab.hide = false; L.wood.lab.el.style.display = '';
    L.hint = '字柴彈回中間了，再拿一次。'; optBox();
    badFx(L, blocked);
    return;
  }
  o.lit = true; setPit(o, true); o.el.classList.add('lit'); o.lab.el.classList.add('ok');
  fx('w_fire_up', .8);
  $('#wwarm').style.opacity = L.pits.filter(p => p.lit).length / 6 * .55;
  okFx(L);
  const last = L.i >= 5;
  if (last) {
    hush();
    await afterBox((c.verb_note ? '<div class="exp">' + esc(c.verb_note) + '</div>' : '') + '<div class="chips">' + c.verbs.map(v => '<span><b>' + esc(v[0]) + '</b>→' + esc(v[1]) + '</span>').join('') + '</div>', '打開這道鎖', () => lockOk(L));
    talk('xm', X.cha(c.n, c.a_verbs[0]), c.verbs_t[0], null);
  } else afterBox('<div class="chips"><span><b>' + esc(c.verbs[vi][0]) + '</b>→' + esc(c.verbs[vi][1]) + '</span></div>', '下一個', () => nextItem(L, () => verbItem(L)), 1500);
}
function smoke(o) {
  for (let i = 0; i < 4; i++) {
    const d = document.createElement('div'); d.className = 'wfx';
    d.style.cssText = 'width:36px;height:36px;border-radius:50%;background:rgba(40,40,40,.65);transform:translate(' + (o.x - 18 + (i - 1.5) * 8) + 'px,' + (o.y - 40) + 'px);z-index:1500';
    objs.appendChild(d);
    d.animate([{opacity: .8, transform: d.style.transform + ' scale(.6)'}, {opacity: 0, transform: d.style.transform + ' translateY(-60px) scale(1.8)'}], {duration: 900 + i * 120, easing: 'ease-out'}).onfinish = () => d.remove();
  }
}

/* ========== 第三道鎖：唸唸看（踩對的踏石） ========== */
function lockZy(L) {
  const c = CH[L.n - 1];
  L.total = c.zy.length;
  pathStones(0);
  L.stones = [];
  L.focus = {x: 580, y: 400};
  L.pick = (o, slung) => zyPick(L, o, slung);
  L.strike = () => { const z = c.zy[L.i]; const w = L.opts.filter(o => !o.dim && !o.cut && o.text !== z.z && !o.gone); return w.length ? pick(w) : null; };
  L.end = () => { (L.stones || []).forEach(unobj); };
  L.at = PATH0;
  walkTo(PATH0.x, PATH0.y);
  (async () => { if (once('X22')) await xline('X22'); if (W.lock === L) zyItem(L); })();
}
function zyItem(L) {
  const c = CH[L.n - 1], z = c.zy[L.i];
  clearOpts(L);
  const base = pathPt(L.i + 1), px = -PATHD.y, py = PATHD.x;
  const opts = shuf(z.opts);
  opts.forEach((t, k) => {
    const off = (k - 1) * 56;
    addOpt(L, {x: base.x + px * off, y: base.y + py * off, r: 26, kind: 'step', verb: '踩上去', key: '', text: t, tag: '踏石', html: '<img class="wstone" src="img/w/o_stone.webp" alt="" style="width:52px">', labHtml: esc(t), labCls: 'zy', labDy: 10});
  });
  L.opts.forEach(o => o.el.animate([{opacity: 0, transform: o.el.style.transform + ' scale(.4)'}, {opacity: 1, transform: o.el.style.transform}], {duration: 300}));
  qbar('<span class="lab">唸唸看 ' + (L.i + 1) + '／' + c.zy.length + '</span><div class="bigrow"><div class="big">' + esc(z.c) + '</div><p class="q">這個字怎麼唸？選一個注音，踩上那塊踏石。</p></div>' + pipsHtml(c.zy.length, L.i), false);
  L.verb = '踩上去';
  L.hint = '點一個注音，角色就會走到那塊踏石，再按「踩上去」。';
  L.wait = false; optBox(); skillBtn(); remind(L);
  if (L.i === 0 && once('g05')) gline('g05');
}
async function zyPick(L, o, slung) {
  if (L.after || L.wait || o.dim) return;
  const c = CH[L.n - 1], z = c.zy[L.i];
  if (o.text !== z.z) {
    const blocked = shieldUp();
    fx('w_stone_wobble', .7);
    o.el.animate([{transform: o.el.style.transform + ' rotate(0)'}, {transform: o.el.style.transform + ' rotate(-8deg)'}, {transform: o.el.style.transform + ' rotate(8deg)'}, {transform: o.el.style.transform + ' rotate(0)'}], {duration: 450});
    const tone = o.text.replace(/[ˊˇˋ˙]/g, '') === z.z.replace(/[ˊˇˋ˙]/g, '');
    dimOpt(o, tone ? '注音對了，聲調不對喔！' : '這塊石頭搖起來了：不是這個音。');
    if (tone) bubbleText(ME, '注音對了，聲調不對喔！');
    if (!blocked && !slung) { const p = L.i ? pathPt(L.i) : PATH0; W.busy = true; ME.el.classList.add('hop'); await sleep(250); W.me.x = p.x; W.me.y = p.y + 2; await sleep(260); ME.el.classList.remove('hop'); W.busy = false; }
    badFx(L, blocked);
    return;
  }
  hush();
  L.wait = true;
  fx('w_stone_step', .8);
  o.el.querySelector('img').style.filter = 'brightness(1.15) drop-shadow(0 0 8px #ffe08a)';
  o.lab.el.classList.add('ok');
  if (slung) walkTo(o.x, o.y);
  L.opts.filter(x => x !== o).forEach(x => { x.gone = true; x.el.animate([{opacity: 1}, {opacity: 0}], {duration: 300}).onfinish = () => { x.el.style.display = 'none'; x.lab.el.style.display = 'none'; x.lab.hide = true; }; });
  L.stones.push(obj({x: o.x, y: o.y, z: 2, html: '<img class="wstone" src="img/w/o_stone.webp" alt="" style="width:46px;filter:brightness(1.1) drop-shadow(0 0 5px #ffe08a)">'}));
  okFx(L);
  L.wait = false;
  const last = L.i >= c.zy.length - 1;
  afterBox('<p style="text-align:center;margin:0"><b style="font-size:1.4em">「' + esc(z.c) + '」</b>唸作 <b style="font-size:1.3em">' + esc(z.z) + '</b></p>', last ? '走到盔甲架前' : '下一個', () => last ? zyRead(L) : nextItem(L, () => zyItem(L)));
  await talk('nar', X.cha(c.n, z.a), '「' + z.c + '」唸作 ' + z.z, null);
  if (c.a_verbs[1] && '冠衣'.includes(z.c) && !L.v2 && W.lock === L) { L.v2 = 1; await talk('xm', X.cha(c.n, c.a_verbs[1]), c.verbs_t[1], null); }
}
async function zyRead(L) {
  const c = CH[L.n - 1];
  L.after = false; clearOpts(L);
  L.wait = true;
  walkTo(ARMOR.x - 40, ARMOR.y + 22);
  await sleep(900);
  if (W.lock !== L) return;
  W.me.face = 1;
  ARM.el.animate([{filter: 'brightness(1)'}, {filter: 'brightness(1.8) drop-shadow(0 0 12px #fff2b0)'}, {filter: 'brightness(1)'}], {duration: 900});
  fx('w_shield_clang', .5);
  qbar('<span class="lab">一起唸</span><p class="q">八個難字都會唸了！跟著一起，把五句文言大聲唸出來。</p>', false);
  L.again = true;
  L.wait = false;
  afterBox('<div class="read">' + c.sent.map((s, k) => '<p data-k="' + k + '"><span class="sw">' + '①②③④⑤'[k] + '　' + esc(s.wy) + '</span></p>').join('') + '</div>', '打開這道鎖', () => lockOk(L));
  const run = async () => {
    hush(); const tk = X.token;
    wopt.querySelectorAll('.read p').forEach(p => { const w = p.firstChild; w.style.transition = 'none'; w.style.backgroundSize = '0% 40%'; });
    await talk('xm', X.cha(c.n, c.a_readintro), '唸對了，你就能大聲讀出原文！我們一起唸一遍。', null);
    for (let k = 0; k < 5 && tk === X.token && W.lock === L; k++) {
      const p = wopt.querySelector('.read p[data-k="' + k + '"]'); if (!p) break; const w = p.firstChild;
      await talk('nar', X.cha(c.n, c.sent[k].a.rd), '', null, {onStart: d => { w.style.transition = 'background-size ' + (d || 3) + 's linear'; requestAnimationFrame(() => w.style.backgroundSize = '100% 40%'); }});
    }
  };
  const ag = $('#wagain'); if (ag) ag.onclick = run;
  run();
}

/* ========== 第四道鎖：巨人出題（在巨人爬上來之前踩對盾牌） ========== */
function lockQuiz(L) {
  const c = CH[L.n - 1];
  L.total = c.quiz.length; L.step = 1; L.focus = {x: 690, y: 770};
  W.giant = obj({x: GIANT.x, y: giantY(1), img: simg('goliath_roar'), h: 290, cls: 'wobj'});
  OB = OB.filter(o => o !== W.giant);
  W.giant.bub = label({obj: W.giant, dy: -300, cls: 'bub'});
  L.extra = [W.giant, W.giant.bub];
  L.pick = (o, slung) => quizPick(L, o, slung);
  L.strike = () => { const q = c.quiz[L.i]; const w = L.opts.filter(o => !o.dim && !o.cut && o.ix !== q.ans); return w.length ? pick(w) : null; };
  L.end = () => { W.giant = null; loopRate(1); };
  ambient('w_tension', .4);
  walkTo(ST.L3.x, ST.L3.y + 10);
  (async () => {
    if (once('X18')) await xline('X18');
    if (W.lock !== L) return;
    W.giant.bub.dy = -300;
    if (once('J20')) await talk('go', lineSrc('J20'), LT.J20, W.giant);
    if (W.lock === L) quizItem(L);
  })();
}
const giantY = s => GIANT.top + (5 - s) * GIANT.gap;
function giantTo(s, ms) {
  const L = W.lock; L.step = s;
  const g = W.giant; if (!g) return;
  const y0 = g.y, y1 = giantY(s), t0 = now();
  const go = () => { const t = Math.min(1, (now() - t0) / (ms || 600)); g.y = y0 + (y1 - y0) * t; place(g); if (t < 1) requestAnimationFrame(go); };
  go();
}
function quizItem(L) {
  const c = CH[L.n - 1], q = c.quiz[L.i];
  clearOpts(L);
  const pos = q.opts.length === 3 ? SHIELD3 : SHIELD4;
  q.opts.forEach((t, ix) => {
    addOpt(L, {x: pos[ix][0], y: pos[ix][1], r: 38, kind: 'step', ix, key: GAN[ix], text: t, tag: '盾牌' + GAN[ix], img: 'img/w/o_shield.webp', h: 62, labHtml: GAN[ix], labDy: -66});
  });
  L.secs = q.src === '選一選' ? 35 : 20;
  L.left = L.secs; L.running = false; L.j17 = false;
  qbar('<span class="lab">巨人出題 ' + (L.i + 1) + '／' + c.quiz.length + '・' + esc(q.src) + '</span><p class="q">' + esc(q.q) + '</p><div class="wtime" id="wtime"><b></b></div>' + pipsHtml(c.quiz.length, L.i));
  L.verb = '就選這個';
  L.hint = '點一個選項，角色就會跑到那面盾牌，再按「就選這個」。巨人在爬坡，要快！';
  L.wait = false; optBox(); skillBtn(); remind(L);
  L.running = true; L.hb = 0;
  L.tick = dt => quizTick(L, dt);
  if (L.i > 0 && Math.random() < .5) { const id = pick(['j02', 'j05'].filter(x => !W.said.has(x))); if (id) { W.said.add(id); gline(id); } }
}
function quizTick(L, dt) {
  if (!L.running || L.after || L.wait || X.ovOn()) return;
  L.left -= dt;
  const t = $('#wtime');
  if (t) { t.firstChild.style.transform = 'scaleX(' + Math.max(0, L.left / L.secs) + ')'; t.classList.toggle('hurry', L.left < 5); }
  if (L.left < 5) {
    L.hb -= dt;
    if (L.hb <= 0) { L.hb = .4 + Math.max(0, L.left) * .1; fx('w_heartbeat', .7); }
    loopRate(1.18);
    if (!L.j17 && !W.said.has('J17')) { L.j17 = true; W.said.add('J17'); talk('go', lineSrc('J17'), LT.J17, W.giant, {force: true}); }
  }
  if (L.left <= 0) { L.left = 0; quizBad(L, null, true); }
}
async function quizBad(L, o, timeout) {
  const c = CH[L.n - 1], q = c.quiz[L.i];
  L.running = false; loopRate(1);
  if (o) { dimOpt(o, q.expo && q.expo[o.ix] ? q.expo[o.ix] : '巨人哈哈大笑：不是這一個。'); }
  const blocked = shieldUp();
  if (blocked) {
    bubbleText(ME, '擋住了！');
    if (once('J18')) talk('go', lineSrc('J18'), LT.J18, W.giant, {force: true});
    badFx(L, true);
    L.left = Math.max(L.left, timeout ? L.secs : L.left); L.running = true; return;
  }
  fx('w_giant_step', .9); wv.classList.remove('shake'); void wv.offsetWidth; wv.classList.add('shake');
  if (skin() && SKINS[skin()].near) pose('near', 1600);
  const s = L.step + 1;
  giantTo(s, 500);
  if (s >= 5) {
    L.wait = true;
    await sleep(500);
    fx('w_rumble', .9); fx('w_fail', .8); wv.classList.remove('bigshake'); void wv.offsetWidth; wv.classList.add('bigshake');
    await talk('go', lineSrc('J16'), LT.J16, W.giant, {force: true});
    if (W.lock !== L) return;
    giantTo(2, 800);
    L.wait = false;
  } else {
    const ids = ['J11', 'J12', 'J13', 'j03', 'j04'].filter(x => !W.said.has(x));
    if (ids.length) { const id = pick(ids); W.said.add(id); id[0] === 'j' ? gline(id) : talk('go', lineSrc(id), LT[id], W.giant); }
    if (s >= 4 && Math.random() < .7) setTimeout(() => meSay('near'), 1200);
  }
  if (timeout) optBox(null);
  badFx(L, false);
  L.left = L.secs; L.running = true;
}
async function quizPick(L, o, slung) {
  if (L.after || L.wait || o.dim || o.cut) return;
  const c = CH[L.n - 1], q = c.quiz[L.i];
  if (o.ix !== q.ans) { fx('w_stone_wobble', .5); quizBad(L, o, false); return; }
  L.running = false; loopRate(1); hush();
  L.wait = true;
  fx('w_shield_clang', .8);
  o.lab.el.classList.add('ok'); o.el.classList.add('lit');
  okFx(L);
  fx('w_throw', .6);
  await flyStone(o.x, o.y - 40, W.giant.x, W.giant.y - 200, 600, true);
  if (W.lock !== L) return;
  fx('w_giant_step', .5, 1.3);
  if (slung && once('J19')) talk('go', lineSrc('J19'), LT.J19, W.giant, {force: true});
  else { const ids = ['J14', 'J15', 'j06', 'j07'].filter(x => !W.said.has(x)); if (ids.length) { const id = pick(ids); W.said.add(id); id[0] === 'j' ? gline(id) : talk('go', lineSrc(id), LT[id], W.giant); } }
  giantTo(Math.max(1, L.step - 1), 600);
  L.wait = false;
  const ex = q.expo ? q.expo[q.ans] : q.exp, last = L.i >= c.quiz.length - 1;
  afterBox(ex ? '<div class="exp"><b>為什麼？</b>' + esc(ex) + '</div>' : '', last ? '巨人退回去了！' : '下一題', () => last ? quizEnd(L) : nextItem(L, () => quizItem(L)));
}
async function quizEnd(L) {
  L.after = false; L.wait = true; clearOpts(L);
  qbar('');
  W.giant.el.classList.add('flip');
  W.giant.el.querySelector('img').style.transform = 'translateX(-50%) scaleX(-1)';
  const t = talk('go', lineSrc('J22'), LT.J22, W.giant, {force: true});
  const g = W.giant, y0 = g.y, t0 = now();
  const go = () => { const k = Math.min(1, (now() - t0) / 2200); g.y = y0 + 220 * k; g.el.style.opacity = String(1 - k * .9); place(g); if (k < 1) requestAnimationFrame(go); };
  go();
  await t; await sleep(400);
  if (W.lock === L) lockOk(L);
}

/* ========== 第五道鎖：答一答（走到說對的守夜兵旁邊） ========== */
function lockOpen(L) {
  const c = CH[L.n - 1], qa = c.qa;
  L.total = 1; L.f1 = null; L.focus = {x: 300, y: 690};
  const el = obj({x: ELIAB.x, y: ELIAB.y, img: simg('eliab'), h: 92, cls: 'wobj'});
  OB = OB.filter(o => o !== el);
  el.bub = label({obj: el, dy: -100, cls: 'bub'});
  L.extra = [el, el.bub]; L.eliab = el;
  GUARDS.forEach((g, i) => {
    const o = addOpt(L, {x: g[0], y: g[1], r: 40, kind: 'step', ix: i, key: String(i + 1), tag: '守夜兵' + (i + 1), text: qa.opts[i], img: simg(GUARDIMG[i]), h: 80, labHtml: String(i + 1), labDy: -88});
    o.bub = label({obj: o, dy: -92, cls: 'bub say'});
    L.extra.push(o.bub);
  });
  L.pick = (o, slung) => openPick(L, o, slung);
  L.strike = () => { const w = L.opts.filter(o => !o.dim && !o.cut && o.ix !== qa.ans); return w.length ? pick(w) : null; };
  qbar('<span class="lab">答一答</span><p class="q">' + esc(qa.q.replace(/（\d+字以內）/, '')) + '</p>');
  L.verb = '就選這個';
  L.hint = '下面是四個守夜兵說的話。誰說得對，點他，走到他旁邊，再按「就選這個」。';
  L.wait = false; optBox(); skillBtn();
  (async () => {
    if (once('X23')) await xline('X23');
    if (W.lock !== L) return;
    if (once('E01')) await talk('el', lineSrc('E01'), LT.E01, el);
  })();
}
async function openPick(L, o, slung) {
  if (L.after || L.wait || o.dim || o.cut) return;
  const c = CH[L.n - 1], qa = c.qa;
  if (L.f1 == null) { L.f1 = o.ix; X.rec('qa', L.n, {f: o.ix, ok: o.ix === qa.ans}); }
  if (o.ix !== qa.ans) {
    const blocked = shieldUp();
    o.el.querySelector('img').src = simg('soldier_facepalm');
    dimOpt(o, qa.expo[o.ix]);
    bubbleText(o, '嗯……我好像說錯了。');
    fx('w_stone_wobble', .4);
    badFx(L, blocked);
    return;
  }
  hush(); L.wait = true;
  fx('w_ring_done', .6); X.sfx('chime');
  L.eliab.el.animate([{transform: L.eliab.el.style.transform}, {transform: L.eliab.el.style.transform + ' translateY(-8px)'}, {transform: L.eliab.el.style.transform}], {duration: 500, iterations: 2});
  okFx(L);
  await talk('el', lineSrc('E02'), LT.E02, L.eliab, {force: true});
  if (W.lock !== L) return;
  L.wait = false;
  afterBox('<div class="exp"><b>為什麼守夜兵' + (qa.ans + 1) + '說得對？</b>' + esc(qa.why) + X.othersHtml(qa.expo, qa.ans).replace(/（([ＡＢＣＤ])）/g, (m, a) => '（守夜兵' + (ABCD.indexOf(a) + 1) + '）') + '</div>' +
    '<div class="ref"><b>講義上的參考答案</b><br>' + esc(qa.ref) + '</div>' +
    '<p class="hint">回到講義，用自己的話寫一遍：' + esc(qa.s34) + esc(qa.s56) + '</p>' +
    (X.isKid() && !X.CLon ? '<p class="hint">✉ 打開這道鎖以後，按上面的信封，就能寫信給子蘇老師，說說你自己的想法。</p>' : ''), '打開這道鎖', () => lockOk(L));
  const tk = X.token;
  if (await gline('g07') === false) return;
  if (tk !== X.token) return;
}

/* ========== 閱讀挑戰（站到對的旗子下面） ========== */
function lockRead(L) {
  const c = CH[L.n - 1];
  if (!c.reading) { endLock(true); return; }
  L.list = c.reading; L.total = L.list.length; L.grapes = 0; L.first = []; L.focus = {x: 700, y: 560};
  L.pick = (o) => readPick(L, o);
  $('#wvine').hidden = false; drawVine();
  walkTo(ST.RD.x, ST.RD.y + 12);
  readItem(L);
  if (once('X24')) xline('X24');
}
function drawVine(fresh) { const v = $('#wvine'); v.innerHTML = X.grapeSVG(W.lock ? W.lock.grapes : 0, fresh); }
function readItem(L) {
  const q = L.list[L.i], pts = X.DP[q.d];
  clearOpts(L);
  q.opts.forEach((t, ix) => {
    addOpt(L, {x: FLAGS[ix][0], y: FLAGS[ix][1], r: 40, kind: 'step', ix, key: GAN[ix], text: t, tag: '旗子' + GAN[ix], img: 'img/w/o_flag.webp', h: 74, labHtml: GAN[ix], labDy: -80});
  });
  L.opts.forEach((o, ix) => { const im = o.el.querySelector('img'); im.style.filter = 'drop-shadow(0 0 0 ' + FLAGC[ix] + ') sepia(1) saturate(4) hue-rotate(' + [-40, 170, 10, 80][ix] + 'deg)'; o.lab.el.style.background = FLAGC[ix]; });
  qbar('<span class="lab">閱讀挑戰 ' + (L.i + 1) + '／' + L.total + '・' + X.DL[q.d] + ' ' + '●'.repeat(pts) + '</span><p class="q">' + esc(q.q) + '</p>', false);
  wmat.innerHTML = X.matHtml(q);
  wmat.querySelectorAll('img').forEach(im => im.onclick = () => { const d = X.ov('<img class="tease" src="' + im.getAttribute('src') + '" alt=""><div class="row"><button class="btn" id="ovb">關閉</button></div>'); d.querySelector('#ovb').onclick = X.ovOff; });
  wmatb.hidden = false; setMat(true); wmat.scrollTop = 0;
  L.verb = '就選這個';
  L.hint = '讀完文章，點一個選項，走到那面旗子下面，再按「就選這個」。點地圖，文章就會收起來。';
  L.wait = false; optBox(); skillBtn();
  drawVine();
}
function readPick(L, o) {
  if (L.after || L.wait || o.dim) return;
  const q = L.list[L.i], pts = X.DP[q.d], c = CH[L.n - 1];
  if (L.first[L.i] == null) L.first[L.i] = o.ix;
  if (o.ix !== q.ans) {
    L.wrong = true;
    fx('w_flag_droop', .6);
    o.el.querySelector('img').animate([{transform: 'translateX(-50%)'}, {transform: 'translateX(-50%) scaleY(.82) skewX(-6deg)'}], {duration: 500, fill: 'forwards'});
    dimOpt(o, '（' + GAN[o.ix] + '）' + q.expo[o.ix]);
    optBox();
    L.streak = 0;
    return;
  }
  L.wait = true;
  o.lab.el.classList.add('ok'); o.el.classList.add('lit');
  const first = L.first[L.i] === o.ix;
  if (first) { const a = L.grapes; L.grapes += pts; drawVine([a, L.grapes]); fx('w_grape_pop', .8); bubbleText(ME, '長出 ' + pts + ' 顆葡萄！'); }
  else X.sfx('chime');
  pose('ok', 1400);
  const src = esc(q.src);
  wmat.querySelectorAll('p').forEach(p => { if (p.innerHTML.includes(src)) p.innerHTML = p.innerHTML.replace(src, '<mark>' + src + '</mark>'); });
  L.wait = false;
  const last = L.i >= L.total - 1;
  afterBox('<div class="exp"><b>為什麼是（' + GAN[q.ans] + '）？</b>' + esc(q.why) + '<p class="hint">原文依據：' + src + '</p>' + X.othersHtml(q.expo, q.ans).replace(/（([ＡＢＣＤ])）/g, (m, a) => '（' + GAN[ABCD.indexOf(a)] + '）') + '</div>',
    last ? '看看我的葡萄' : '下一題', () => {
      if (last) { const n = L.n, g = L.grapes, f = L.first.slice(); endLock(false); X.readingDone(n, g, f); }
      else nextItem(L, () => readItem(L));
    });
}

/* ---------- 選職業 ---------- */
function jobCards(sel) {
  return '<div class="wpick">' + JK.map(k => ['m', 'f'].map(g => '<button data-j="' + k + '_' + g + '" class="' + (sel === k + '_' + g ? 'on' : '') + '"><img src="img/w/j_' + k + '_' + g + '.webp" alt=""><b>' + esc(JOBS[k][g]) + '</b><small>' + JOBS[k].ic + JOBS[k].sk + '</small></button>').join('')).join('') + '</div>';
}
let JT = 0;
function jobTry(id) {
  const [k, g] = id.split('_');
  hush(); clearTimeout(JT); fx(JOBS[k].snd, .7);
  const lid = JOBS[k].L + '01_' + g;
  JT = setTimeout(() => X.playFile(lineSrc(lid)), 1300);
}
function pickJob(then) {
  let sel = '';
  const d = X.ov('<h2>先選一個身分</h2><p class="mn" style="margin:0">點一下，聽聽他說什麼。每個身分都有一招，到了要緊的時候就用得上。</p>' + jobCards('') + '<div class="wsk" id="wjd">還沒選。</div><div class="row"><button class="btn" id="wjok" disabled>就是他！</button></div><label class="wset"><input type="checkbox" id="wbm">改用按鈕作答（舊手機、不方便走路操作）</label>');
  xline('X01', {force: true});
  d.querySelectorAll('.wpick button').forEach(b => b.onclick = () => {
    sel = b.dataset.j; const [k, g] = sel.split('_');
    d.querySelectorAll('.wpick button').forEach(x => x.classList.toggle('on', x === b));
    d.querySelector('#wjd').innerHTML = '<b>' + esc(JOBS[k][g]) + '・' + JOBS[k].ic + esc(JOBS[k].sk) + '</b>：' + esc(JOBS[k].how);
    const ok = d.querySelector('#wjok'); ok.disabled = false; ok.textContent = g === 'f' ? '就是她！' : '就是他！';
    jobTry(sel);
  });
  d.querySelector('#wjok').onclick = () => {
    if (!sel) return;
    if (d.querySelector('#wbm').checked) { setJob(sel); setBtnMode(true); X.ovOff(); hush(); stop(); X.enterCamp(W.n); return; }
    setJob(sel); X.ovOff(); hush(); X.rec('job', W.n, {j: sel});
    pose(''); chips(); skillBtn();
    if (then) then();
  };
}
/* ---------- 換裝帳篷 ---------- */
function openDress() {
  hush();
  const sk = skin(), cur = job();
  const skins = '<div class="wpick"><button data-s="" class="' + (sk ? '' : 'on') + '"><img src="img/w/j_' + cur + '.webp" alt=""><b>不換造型</b><small>穿職業的衣服</small></button>' +
    Object.keys(SKINS).map(k => { const s = SKINS[k], open = skinOpen(k); return '<button data-s="' + k + '" class="' + (open ? '' : 'lock') + (sk === k ? ' on' : '') + '"><img src="' + simg(s.walk) + '" alt=""><b>' + esc(s.name) + '</b><small>' + (open ? '第' + NUM[s.n - 1] + '回造型' : '打開第' + NUM[s.n - 1] + '回寶盒解鎖') + '</small></button>'; }).join('') + '</div>';
  const d = X.ov('<h2>換裝帳篷</h2><h3 class="ptitle">職業（能力看職業）</h3>' + jobCards(cur) + '<div class="wsk" id="wjd"><b>' + esc(jobName(jobK(), jobG())) + '・' + JOBS[jobK()].ic + esc(JOBS[jobK()].sk) + '</b>：' + esc(JOBS[jobK()].how) + '</div><h3 class="ptitle">造型（只換外表）</h3>' + skins +
    '<label class="wset"><input type="checkbox" id="wbm"' + (btnMode() ? ' checked' : '') + '>改用按鈕作答（只記在這台裝置）</label>' +
    (X.isTeacher() ? '<div class="wsk"><b>老師專用</b>：想從頭當新生試玩，可以把第' + NUM[W.n - 1] + '回的進度清掉（開過的鎖、寶盒、閱讀挑戰、選過的身分）。其他回不受影響。<div class="row"><button class="btn ghost" id="wreset">重設第' + NUM[W.n - 1] + '回的進度</button></div></div>' : '') +
    '<div class="row"><button class="btn" id="wdok">好了</button></div>');
  fx('w_paper', .4);
  d.querySelectorAll('.wpick button[data-j]').forEach(b => b.onclick = () => {
    const id = b.dataset.j, [k, g] = id.split('_');
    d.querySelectorAll('.wpick button[data-j]').forEach(x => x.classList.toggle('on', x === b));
    d.querySelector('#wjd').innerHTML = '<b>' + esc(JOBS[k][g]) + '・' + JOBS[k].ic + esc(JOBS[k].sk) + '</b>：' + esc(JOBS[k].how);
    setJob(id); X.rec('job', W.n, {j: id}); pose(''); chips(); jobTry(id);
  });
  d.querySelectorAll('.wpick button[data-s]').forEach(b => b.onclick = () => {
    const k = b.dataset.s;
    if (k && !skinOpen(k)) { b.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-6px)'}, {transform: 'translateX(6px)'}, {transform: 'translateX(0)'}], {duration: 300}); return; }
    d.querySelectorAll('.wpick button[data-s]').forEach(x => x.classList.toggle('on', x === b));
    setSkin(k); pose(''); chips();
    if (k) { hush(); const id = SKINS[k].v.pick; X.playFile(lineSrc('X12')).then(() => X.playFile(lineSrc(id))); }
  });
  const rs = d.querySelector('#wreset');
  if (rs) rs.onclick = () => {
    if (!confirm('要把第' + NUM[W.n - 1] + '回的進度清掉，從頭當新生試玩嗎？')) return;
    const S_ = S(), n = W.n;
    ['locks', 'done', 'read', 'story'].forEach(k => { if (S_[k]) delete S_[k][n]; });
    if (S_.seen) { delete S_.seen['w' + n]; delete S_.seen['c' + n]; delete S_.seen.wstep; delete S_.seen.wgrab; }
    S_.wjob = {}; S_.wskin = {}; S_.unlock = 0;
    X.save(); X.ovOff(); hush();
    W.placed = false; enter(n);
  };
  d.querySelector('#wdok').onclick = () => {
    X.ovOff();
    if (d.querySelector('#wbm').checked) { setBtnMode(true); stop(); X.enterCamp(W.n); return; }
    const st = STN.find(s => s.key === 'dress'); if (st) st.armed = false;
  };
}

/* ---------- 貼圖 ---------- */
let PTAB = 'p';
function openStickers() {
  const p = $('#wpanel'); W.panel = true; p.classList.add('on');
  const unlocked = !!(S().done || {})[W.n];
  const tab = t => { PTAB = t; render(); };
  const render = () => {
    let body = '';
    if (!unlocked) body = '<p class="empty">打開第一回的寶盒，就能用第一回的貼圖。</p>';
    else if (PTAB === 'p') body = '<div class="grid">' + Object.keys(STKV).filter(k => STK[k] && STK[k].n === W.n).map(k => '<button data-k="' + k + '"><img src="' + simg(k) + '" alt=""><span>' + esc(STK[k].name) + '</span></button>').join('') + '</div>';
    else if (PTAB === 'w') body = '<div class="grid">' + WORDS.map((w, i) => '<button data-w="' + i + '"><b>' + esc(w[0]) + '</b><span>' + esc(w[1]) + '</span></button>').join('') + '</div>';
    else body = '<div class="grid"><button data-g="1"><img src="img/gift/g1.webp" alt=""><span>' + esc(X.GIFT[0].name) + '</span></button></div>';
    p.innerHTML = '<div class="tabs"><button data-t="p" class="' + (PTAB === 'p' ? 'on' : '') + '">人物</button><button data-t="w" class="' + (PTAB === 'w' ? 'on' : '') + '">字卡</button><button data-t="g" class="' + (PTAB === 'g' ? 'on' : '') + '">禮物</button></div>' + body;
    p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => tab(b.dataset.t));
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => sendStk({k: b.dataset.k}));
    p.querySelectorAll('[data-w]').forEach(b => b.onclick = () => sendStk({w: +b.dataset.w}));
    p.querySelectorAll('[data-g]').forEach(b => b.onclick = () => sendStk({g: 1}));
  };
  render();
}
function closePanel() { W.panel = false; $('#wpanel').classList.remove('on'); }
async function sendStk(s) {
  if (now() - W.stkAt < 3000) { const p = $('#wpanel'); p.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-5px)'}, {transform: 'translateX(5px)'}, {transform: 'translateX(0)'}], {duration: 250}); return; }
  W.stkAt = now(); closePanel(); W.lastAct = now();
  fx('w_sticker_pop', .7);
  let html = '', voice = null, who = 'me', reply = 'X16';
  if (s.k) {
    html = '<img src="' + simg(s.k) + '" alt="">';
    const v = STKV[s.k] || [];
    if (v[0]) { voice = v[0]; who = v[1] || 'me'; html += '<span>' + esc(LT[v[0].split('_')[0]] || '') + '</span>'; }
    else fx('w_shield_clang', .7);
    if (s.k === 'goliath_hand') reply = 'X14';
  } else if (s.w != null) {
    const w = WORDS[s.w]; html = '<span class="wc">' + esc(w[0]) + '<small>' + esc(w[1]) + '</small></span>';
    const z = CH[W.n - 1].zy.find(x => x.c === w[0]);
    if (z) X.playFile(X.cha(W.n, z.a));
    reply = w[0] === '懼' ? 'X13' : w[0] === '聞' ? 'X17' : 'X16';
  } else { html = '<img src="img/gift/g1.webp" alt=""><span>' + esc(X.GIFT[0].name) + '</span>'; reply = 'X15'; }
  const lb = label({obj: ME, dy: -104, cls: 'pop', html});
  setTimeout(() => unlabel(lb), 2000);
  if (voice && !quietNow()) await talk(who === 'go' ? 'go' : 'me', lineSrc(voice), null, ME);
  if (Math.random() < .3 && !W.said.has(reply) && !quietNow()) { W.said.add(reply); xline(reply); }
}

/* ---------- 給 app.js 用 ---------- */
window.XDW = {
  on, enter, _W: DBG ? W : null,
  lock: li => { if (X.cur !== 'walk') enter(1, () => startLock(li)); else startLock(li); },
  reading: () => { if (X.cur !== 'walk') enter(1, () => startLock(5)); else startLock(5); },
  busy: () => X.cur === 'walk' && !!W.lock,
  campHook(n) {
    const bar = $('#classBar'); if (!bar || n !== 1 || X.CLon || !btnMode()) return;
    const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = '🚶 換回走路作答'; b.style.marginTop = '10px';
    b.onclick = () => { setBtnMode(false); X.enterCamp(1, () => {}); };
    bar.appendChild(b);
  }
};
})();
