(()=>{const box=document.getElementById("box"),slug=box.dataset.slug,K="mulin-v-hs-"+slug,base="/mulin/vault/",V=box.dataset.v||"1",form=document.getElementById("gate"),msg=form.querySelector(".vmsg");
const hex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const L="ABCDE";
const rich=s=>esc(s).replace(/~~([^~]+)~~/g,'<u class="wv">$1</u>').replace(/__([^_]+)__/g,'<u class="db">$1</u>').replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/⏎/g,"");
const unlock=async(pw,quiet)=>{if(!quiet)msg.textContent="開鎖中……";try{const meta=await(await fetch(base+"hs-"+slug+".json?v="+V)).json();
const k0=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:hex(meta.salt),iterations:meta.it,hash:"SHA-256"},k0,{name:"AES-GCM",length:256},false,["decrypt"]);
const b=new Uint8Array(await(await fetch(base+"hs-"+slug+".bin?v="+V)).arrayBuffer());let d;
try{d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},key,b.slice(12))))}catch(e){msg.textContent=quiet?"":"密碼不對，再試一次。";return}
try{sessionStorage.setItem(K,pw)}catch(e){}render(d)}catch(e){msg.textContent="打不開，請檢查網路後再試。"}};
form.onsubmit=e=>{e.preventDefault();const v=form.querySelector("input").value.trim();if(v)unlock(v)};
try{const s=sessionStorage.getItem(K);if(s)unlock(s,true)}catch(e){}

const kind=k=>({M:"多選",N:"混合題非選",D:"默寫"}[k]||"單選");
const picks=m=>{const x=(m||"").match(/（([A-E]+)）/);return x?x[1]:""};
function exHtml(ex,ans,rev,nOpt){ans=ans||"";const isOpt=nOpt&&ex.length===nOpt;return ex.map((x,i)=>{let lab=null,t=x;if(isOpt)lab=L[i];else{const m=t.match(/^（([A-E])）/);if(m){lab=m[1];t=t.slice(3)}}
let sub="";const m2=t.match(/^([①②③④⑤])：/);if(m2){sub='<span class="lab">'+m2[1]+'</span> ';t=t.slice(2)}
const endP=s=>/[。！？]$/.test(s)?s:s+"。";let [bad,fix]=t.split("⇒");const isA=lab&&ans.includes(lab);
let h='<div class="exl">'+(lab?'<span class="lab'+(isA?" a":"")+'">（'+lab+'）</span>':"")+sub+(rev&&isA?'<span class="star">★答案　</span>':"");
if(fix===undefined)h+=(lab?'<span class="good">正確：</span>':"")+rich(bad);else h+='<span class="bad">錯在：</span>'+rich(endP(bad))+'<span class="f"><span class="fix">改成正確：</span>'+rich(endP(fix))+'</span>';return h+'</div>'}).join("")}
function table(t){return'<table class="tb"><tr>'+t.head.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr>'+t.rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</table>'}
const CAUSES=[["讀題",["時間不足","題幹誤讀","條件漏看"]],["讀文",["文意不懂","主語混淆","比喻未解","典故不熟"]],["字詞",["字音不熟","字形混淆","字義誤判","成語誤用","常識不熟","默寫不熟"]],["選項陷阱",["半真半假","偷換概念","因果錯接","層次錯位","張冠李戴","無中生有","範圍擴縮"]],["作答習慣",["憑印象答","未回原文","多選貪多","多選漏選","未照規定"]]];
function item(it){const pk=picks(it.mine),txt=it.k==="N"||it.k==="D";let h='<article class="q" id="q'+it.n+'"><div class="qh"><span class="no">第'+it.n+'題</span><span class="kd">【'+kind(it.k)+'】</span><span class="tp">考點：'+esc(it.topic)+'</span><span class="stt">〔'+esc(it.st)+'〕</span></div>';
h+='<p class="gs"><b>學測對應：</b>'+esc(it.gsat)+'</p>';
if(it.group)h+='<details class="psg" open><summary>'+esc(it.group.title.replace(/為題組.*/,"題組原文"))+'（黃色螢光是判讀依據）</summary>'+it.group.html.map(p=>'<p>'+p+'</p>').join("")+(it.group.src?'<p class="src">'+esc(it.group.src)+'</p>':"")+'</details>';
h+='<p class="stem">'+it.stemHtml+'</p>';if(it.img)h+='<img class="qimg" src="'+it.img+'" alt="題目附圖">';
h+=(it.linesHtml||[]).map(l=>'<p class="ln">'+l+'</p>').join("");if(it.table)h+=table(it.table);
if(it.opts&&!it.table)h+='<ul class="ops">'+it.optsHtml.map((o,i)=>{const a=(it.ans||"").includes(L[i])&&!txt,p=pk.includes(L[i]);return'<li class="'+(a?"ok":p?"pk":"")+'">（'+L[i]+'）'+o.replace(/⏎/g,"")+(a?'<span class="tag">正確答案</span>':"")+(p&&!a?'<span class="tag">我選的</span>':"")+(p&&a?'<span class="tag" style="background:#c0392b">我選的</span>':"")+'</li>'}).join("")+'</ul>';
if(it.subs)h+=it.subs.map(s=>'<div class="sub"><p class="ln" style="margin-left:0">'+rich(s.q)+'</p><p class="a"><b>參考答案：</b>'+esc(s.a)+'</p>'+(s.points?'<p style="margin:0;color:var(--soft)">給分點：'+s.points.map(esc).join("；")+'</p>':"")+'</div>').join("");
h+='<div class="ansbar"><span><b>我的作答：</b><span class="mine">'+esc(it.mine)+'</span></span><span><b>'+(txt?"參考答案：":"正確答案：")+'</b><span class="right">'+(txt?esc(it.ans):"（"+esc(it.ans)+"）")+'</span></span></div>';
h+='<div class="cz">'+CAUSES.flatMap(g=>g[1]).map(c=>'<span class="'+(it.c.includes(c)?"on":"")+'">'+(it.c.includes(c)?"■":"□")+c+'</span>').join("")+'</div>';
h+='<div class="sec">';if(it.marks&&it.marks.length)h+='<h4>原文重點說明</h4><ul class="mk">'+it.marks.map(m=>'<li><b data-k="'+m.k+'">'+m.c+'</b> <q>'+esc(m.q)+'</q>：'+esc(m.s)+'</li>').join("")+'</ul>';
h+='<h4 class="r">錯在哪裡</h4><p style="margin:0;line-height:1.9">'+esc(it.why)+'</p>';
if(it.ex&&it.ex.length)h+='<h4>逐項解析</h4>'+exHtml(it.ex,it.ans,it.rev,txt?0:(it.opts?it.opts.length:(it.table&&/^（[A-E]）/.test(it.table.rows[0][0])?it.table.rows.length:0)));
if(it.qnote)h+='<div class="doubt"><b>判讀說明：</b>'+esc(it.qnote)+'</div>';if(it.note)h+='<div class="doubt"><b>答案疑慮：</b>'+esc(it.note)+'</div>';
h+='<h4>要記住的方法</h4>'+it.cards.map(c=>'<p class="cardl"><b>方法卡'+String(c.n).padStart(2,"0")+'　'+esc(c.t)+'：</b><span>'+esc(c.k)+'</span></p>').join("");
h+='<h4>判讀步驟</h4><ol class="steps">'+it.steps.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ol><p class="tr"><b>同一個方法還能用在：</b>'+esc(it.tr)+'</p></div>';
return h+'<p style="text-align:right;margin:8px 0 0"><a href="#prac" style="color:var(--o)">去練這一題的類題 →</a></p></article>'}

// 練習
const isMulti=s=>s.opts&&(s.opts.length===5||(s.ans||"").length>1);
const level=s=>{if(!s.opts)return/默寫|自擬/.test(s.src)&&!(s.lines||[]).length?1:2;if(isMulti(s))return 3;const t=(s.stem||"")+(s.lines||[]).join("");if(/研判/.test(t)||s.table)return 3;return(s.lines||[]).length?2:1};
function simQ(s,i,n,pts){const lv=level(s),m=isMulti(s);let h='<div class="pq" data-i="'+i+'"><div class="ph"><b>練習 '+(i+1)+'</b><span>第'+n+'題的類題・出處：'+esc(s.src)+'</span><span class="lv lv'+lv+'">'+["","易","中","難"][lv]+'・'+pts.toFixed(1)+'分</span>'+(m?'<span>多選（答錯倒扣）</span>':s.opts?'<span>單選</span>':'<span>寫完自己評分</span>')+'</div>';
h+='<p class="stem">'+rich(s.stem)+'</p>';const ls=s.lines||[];if(ls.length){const long=ls.join("").length>120;h+=long?'<div class="psg">'+ls.map(l=>'<p>'+rich(l)+'</p>').join("")+'</div>':ls.map(l=>'<p class="ln">'+rich(l)+'</p>').join("")}
if(s.table)h+=table(s.table);
if(s.opts)h+='<div class="choice">'+s.opts.map((o,j)=>'<label><input type="'+(m?"checkbox":"radio")+'" name="p'+i+'" value="'+L[j]+'"><span>（'+L[j]+'）'+rich(o)+'</span></label>').join("")+'</div>';else h+='<textarea placeholder="把答案寫在這裡"></textarea>';
h+='<div class="res"><p class="sc"></p><p><b style="color:var(--g)">答案：</b>'+(s.opts?"（"+esc(s.ans)+"）":esc(s.ans))+'</p>'+exHtml(s.ex||[],s.opts?s.ans:"",s.rev,s.opts?s.opts.length:0)+(s.note?'<p style="color:var(--soft);font-size:14px">說明：'+esc(s.note)+'</p>':"");
if(!s.opts)h+='<p style="margin:8px 0 0"><b>對照參考答案，替自己評分：</b></p><div class="self"><button type="button" data-v="1">滿分</button><button type="button" data-v="0.5">一半</button><button type="button" data-v="0">零分</button></div>';
return h+'</div></div>'}
function render(d){document.title=d.name+"的段考錯題本｜沐林√國語文";
let h='<div class="intro"><b>'+esc(d.name)+'的錯題本</b>｜'+esc(d.exam)+'（'+esc(d.full)+'）<br>每一題先看原題和正確答案：綠底是正確答案，紅底是當時選的答案；原文裡的<mark style="cursor:default">黃色螢光</mark>是判讀依據，點一下就跳到下面的說明。看完所有錯題，最後到「練習區」做類題，交卷會算出 100 分制的分數，把成績卡截圖傳給子蘇老師。</div>';
h+='<nav class="tabs"><a href="#ov">錯題總覽</a><a href="#q'+d.items[0].n+'">從第一題開始</a><a class="go" href="#prac">練習區</a></nav>';
h+='<table class="ov" id="ov"><tr><th>題</th><th>考點</th><th>狀態</th><th>方法卡</th></tr>'+d.items.map(it=>'<tr><td><a href="#q'+it.n+'">'+it.n+'</a></td><td>'+esc(it.topic)+'</td><td class="'+(it.st==="答錯"||it.st==="記憶錯題"?"st-bad":"")+'">'+esc(it.st)+'</td><td>'+it.cards.map(c=>String(c.n).padStart(2,"0")+" "+esc(c.t)).join("、")+'</td></tr>').join("")+'</table>';
h+=d.items.map(item).join("");
const sims=d.items.map(it=>it.sim),w=sims.map(level),tw=w.reduce((a,b)=>a+b,0),pts=w.map(x=>x/tw*100);
h+='<section class="prac" id="prac"><h2>練習區：用同一個方法再做一次</h2><p>共 '+sims.length+' 題，總分 100 分，依難易度配分（易 1 份、中 2 份、難 3 份）。多選題照學測計分：錯一個選項扣該題五分之二，扣到零分為止。寫字的題目交卷後看參考答案自己評分。</p>';
h+=sims.map((s,i)=>simQ(s,i,d.items[i].n,pts[i])).join("");
h+='<p class="warn" id="warn"></p><div class="acts"><button type="button" id="sub">交卷，看分數</button><button type="button" class="ghost" id="redo" hidden>重新練習</button></div><div class="sbox" id="card"></div></section>';
box.innerHTML=h;wire(d,sims,pts);
const go=location.hash&&document.querySelector(location.hash);if(go)go.scrollIntoView()}
function wire(d,sims,pts){
box.querySelectorAll("mark[data-k]").forEach(mk=>mk.onclick=()=>{const q=mk.closest(".q"),t=q.querySelector('.mk b[data-k="'+mk.dataset.k+'"]');if(t){t.parentElement.scrollIntoView({block:"center",behavior:"smooth"})}});
box.querySelectorAll(".mk b[data-k]").forEach(b=>b.onclick=()=>{const q=b.closest(".q"),t=q.querySelector('mark[data-k="'+b.dataset.k+'"]');if(t){t.scrollIntoView({block:"center",behavior:"smooth"});t.classList.add("flash");setTimeout(()=>t.classList.remove("flash"),1500)}});
const pqs=[...box.querySelectorAll(".pq")],warn=document.getElementById("warn"),card=document.getElementById("card"),sub=document.getElementById("sub"),redo=document.getElementById("redo");let done=false,self={};
pqs.forEach(p=>{p.querySelectorAll(".choice input").forEach(x=>x.onchange=()=>{p.querySelectorAll(".choice label").forEach(l=>l.classList.toggle("sel",l.querySelector("input").checked))});
p.querySelectorAll(".self button").forEach(b=>b.onclick=()=>{p.querySelectorAll(".self button").forEach(x=>x.classList.remove("on"));b.classList.add("on");self[p.dataset.i]=+b.dataset.v;if(done)finish()})});
const key="mulin-hs-"+d.slug+"-n";
function grade(){const r=[];pqs.forEach((p,i)=>{const s=sims[i];if(!s.opts){r.push(null);return}const ch=[...p.querySelectorAll("input:checked")].map(x=>x.value).join(""),a=s.ans;let f;
if(isMulti(s)){const n=s.opts.length;let k=0;for(const c of L.slice(0,n))if(ch.includes(c)!==a.includes(c))k++;f=ch?Math.max(0,(n-2*k)/n):0}else f=ch===a?1:0;
r.push({ch,f});p.querySelectorAll(".choice label").forEach(l=>{const v=l.querySelector("input").value;l.classList.toggle("c",a.includes(v));l.classList.toggle("w",ch.includes(v)&&!a.includes(v))});
const sc=p.querySelector(".sc");sc.className="sc "+(f===1?"ok":"no");sc.textContent=(ch?"你的作答：（"+ch+"）":"沒有作答")+"　得 "+(f*pts[i]).toFixed(1)+" ／ "+pts[i].toFixed(1)+" 分"+(f===1?"，答對了！":"")});return r}
let res=null,n=0,when="";
sub.onclick=()=>{if(!done){const blank=pqs.filter((p,i)=>sims[i].opts?!p.querySelector("input:checked"):!p.querySelector("textarea").value.trim()).length;if(blank&&!sub.dataset.ok){warn.textContent="還有 "+blank+" 題沒有作答。確定要交卷，再按一次「交卷」。";sub.dataset.ok=1;return}
warn.textContent="";try{n=(+localStorage.getItem(key)||0)+1;localStorage.setItem(key,n)}catch(e){n=1}when=new Date().toLocaleString("zh-TW",{hour12:false});res=grade();done=true;pqs.forEach(p=>{p.classList.add("done");p.querySelectorAll("input,textarea").forEach(x=>x.disabled=true)});sub.textContent="看成績卡";redo.hidden=false}
finish()};
function finish(){const need=sims.map((s,i)=>!s.opts&&self[i]===undefined?i:-1).filter(i=>i>=0);if(need.length){warn.textContent="寫字的題目還沒自己評分（練習 "+need.map(i=>i+1).join("、")+"），評完分才會出現成績卡。";pqs[need[0]].scrollIntoView({block:"center",behavior:"smooth"});card.style.display="none";return}
warn.textContent="";let tot=0;const wrong=[];sims.forEach((s,i)=>{const f=s.opts?res[i].f:self[i];tot+=f*pts[i];if(f<1)wrong.push("第"+d.items[i].n+"題的類題"+(f>0?"（部分）":""))});tot=Math.round(tot);
card.innerHTML='<div class="scard"><small>沐林√國語文・練習成績卡</small><h3>'+esc(d.name)+'｜'+esc(d.exam)+'錯題練習</h3><div class="big">'+tot+'<span> ／ 100 分</span></div><p>練習時間：'+esc(when)+'　｜　第 '+n+' 次練習</p><p>'+(wrong.length?"還要再看："+wrong.join("、"):"全部答對！")+'</p><p class="hint">📸 把這張成績卡截圖，傳給子蘇老師。</p><img src="/mulin/xm2.png" alt="小沐"></div>';card.style.display="block";card.scrollIntoView({block:"center",behavior:"smooth"})}
redo.onclick=()=>{done=false;self={};res=null;delete sub.dataset.ok;sub.textContent="交卷，看分數";redo.hidden=true;card.style.display="none";warn.textContent="";pqs.forEach(p=>{p.classList.remove("done");p.querySelectorAll("input,textarea").forEach(x=>{x.disabled=false;if(x.type==="radio"||x.type==="checkbox")x.checked=false;else x.value=""});p.querySelectorAll("label").forEach(l=>l.classList.remove("sel","c","w"));p.querySelectorAll(".self button").forEach(b=>b.classList.remove("on"))});pqs[0].scrollIntoView({block:"start",behavior:"smooth"})}}
})();
