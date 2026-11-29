/* 觸控裝置：點一下就進連結，不等瀏覽器判斷「滑過」 */
(()=>{let sx=0,sy=0,st=0;
addEventListener("touchstart",e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
addEventListener("touchend",e=>{if(e.changedTouches.length!==1)return;const t=e.changedTouches[0];
if(Math.abs(t.clientX-sx)>10||Math.abs(t.clientY-sy)>10||Date.now()-st>700)return;
const el=e.target&&e.target.closest?e.target.closest("a[href],button.row"):null;if(!el)return;
if(el.tagName==="A"){const h=el.getAttribute("href");if(!h||h.charAt(0)==="#"||el.target==="_blank")return;e.preventDefault();location.assign(el.href)}
else{e.preventDefault();el.click()}},{passive:false})})();
