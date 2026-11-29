(()=>{const old=document.querySelector("button.totop");if(old)old.remove();
const s=document.createElement("style");s.textContent=".xmfab{position:fixed;right:14px;bottom:16px;z-index:60;display:flex;flex-direction:column;align-items:flex-end;gap:8px}.xmfab button{display:flex;align-items:center;gap:6px;border:0;border-radius:99px;background:#fff;box-shadow:0 3px 12px rgba(0,0,0,.2);padding:4px 14px 4px 4px;font:700 14px/1.2 'Noto Sans TC',sans-serif;color:#3A5A3C;cursor:pointer;-webkit-tap-highlight-color:transparent}.xmfab button[hidden]{display:none}.xmfab img{width:34px;height:42px;object-fit:contain}.xmfab .bk{background:#E0802F;color:#fff}body.hasdeck .xmfab{bottom:96px}";document.head.appendChild(s);
const f=document.createElement("div");f.className="xmfab";f.innerHTML='<button class="bk" hidden><img src="/mulin/assets/xm_whisper.png" alt="小沐">回到剛剛讀的地方</button><button class="tp" hidden><img src="/mulin/assets/xm_happy.png" alt="小沐">回到上方</button>';document.body.appendChild(f);
if(document.getElementById("deck"))document.body.classList.add("hasdeck");
const bk=f.querySelector(".bk"),tp=f.querySelector(".tp");let last=null;
tp.onclick=()=>{last=scrollY;bk.hidden=false;scrollTo({top:0,behavior:"smooth"})};
bk.onclick=()=>{if(last!==null)scrollTo({top:last,behavior:"smooth"});bk.hidden=true;last=null};
addEventListener("scroll",()=>{tp.hidden=scrollY<600;if(last!==null&&scrollY>600&&Math.abs(scrollY-last)<80){bk.hidden=true;last=null}},{passive:true})})();
