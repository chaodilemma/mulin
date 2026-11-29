(()=>{document.querySelectorAll("[data-vault]").forEach(box=>{const name=box.dataset.vault,K="mulin-v-"+name,base="/mulin/lab/vault/";
box.innerHTML='<h2 class="theme">'+box.dataset.title+' 🔒</h2><form class="vgate"><p>'+box.dataset.note+'</p><label>密碼<div class="lockrow"><input type="password" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit">打開</button></div></label><p class="vmsg" role="status"></p></form><div class="vgrid" hidden></div>';
const form=box.querySelector("form"),msg=box.querySelector(".vmsg"),grid=box.querySelector(".vgrid");let cur=null;
const stop=()=>{if(cur){cur.querySelector(".vthumb").innerHTML=cur._t;cur.classList.remove("on");cur=null}};
const render=list=>{form.hidden=true;grid.hidden=false;box.querySelector("h2").textContent=box.dataset.title+"（"+list.length+" 支）";
list.forEach((v,i)=>{const c=document.createElement("div");c.className="vcard";c._t='<img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg"><span>▶</span>';
c.innerHTML='<button type="button" class="vthumb">'+c._t+'</button><b>'+(v.t||"影片 "+(i+1))+'</b>';grid.appendChild(c);
c.querySelector(".vthumb").onclick=()=>{if(cur===c)return;stop();cur=c;c.classList.add("on");c.querySelector(".vthumb").innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0&playsinline=1" title="影片" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'};
if(!v.t)fetch("https://www.youtube.com/oembed?format=json&url="+encodeURIComponent("https://www.youtube.com/watch?v="+v.id)).then(r=>r.json()).then(j=>{if(j&&j.title)c.querySelector("b").textContent=j.title}).catch(()=>{})})};
const unlock=async pw=>{msg.textContent="開鎖中……";try{const meta=await(await fetch(base+name+".json")).json(),hex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
const b0=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:hex(meta.salt),iterations:meta.it,hash:"SHA-256"},b0,{name:"AES-GCM",length:256},false,["decrypt"]);
const b=new Uint8Array(await(await fetch(base+name+".bin")).arrayBuffer());let list;
try{list=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},key,b.slice(12))))}catch(e){msg.textContent="密碼不對，再試一次。";try{sessionStorage.removeItem(K)}catch(e){}return}
try{sessionStorage.setItem(K,pw)}catch(e){}msg.textContent="";render(list)}catch(e){msg.textContent="打不開，請檢查網路後再試。"}};
form.onsubmit=e=>{e.preventDefault();const v=form.querySelector("input").value.trim();if(v)unlock(v)};
try{const s=sessionStorage.getItem(K);if(s)unlock(s)}catch(e){}})})();
