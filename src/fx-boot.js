/* InkWord boot diagnostics · 完成代碼 #160 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwBoot=1;
var FILES=[
["app.js","核心（編輯器／分頁／功能區）",null],
["fx-math.js","數學分頁：分數／根號／直式四則","__iwMath"],
["fx-calc.js","計算分頁：運算式／統計","__iwCalc"],
["fx-import.js","匯入 Word／PDF","__iwImport"],
["fx-i18n.js","語言：正體／简体／English","__iwI18n"],
["fx-plus.js","目錄跳轉／朗讀／贅字校對／Markdown","__iwPlus"],
["fx-fix.js","空殼圖示清理／答案標記","__iwFix"],
["fx-reset.js","還原此區／還原全部","__iwReset"],
["fx-ia.js","分類重組／功能地圖","__iwIA"],
["fx-conv.js","單位換算／貨幣換算","__iwConv"],
["fx-test.js","驗收自檢 25 項","__iwTest"],
["fx-ship.js","上架就緒判定","__iwShip"]];
function errs(){return window.__bootErrors||[];}
function errsFor(f){
return errs().filter(function(e){
return e.src&&e.src.indexOf(f)>=0;});}
function rows(){
return FILES.map(function(f){
var ok=f[2]?!!window[f[2]]:!!document.querySelector("#app");
return{file:f[0],desc:f[1],ok:ok,errs:errsFor(f[0])};});}
function missing(){return rows().filter(function(r){return !r.ok;});}
function pill(){
var p=$("#bootpill");
if(!p)return;
var m=missing().length,e=errs().length;
if(!m&&!e){p.className="ok";p.innerHTML=ic("check")+"全部擴充載入正常";
p.classList.add("on");
setTimeout(function(){p.classList.remove("on");},4200);return;}
p.className="";p.classList.add("on");
p.innerHTML=ic("bug")+(m?("缺 "+m+" 個擴充"):(""+e+" 個錯誤"))+"　點我看原因";}
function render(){
var box=$("#bootlist");
if(!box)return;
var rs=rows();
box.innerHTML=rs.map(function(r){
var msg=r.errs.map(function(e){
return esc(e.msg)+(e.line?("　（第 "+e.line+" 行："+e.col+"）"):"");}).join("<br>");
if(!r.ok&&!msg)msg="檔案沒有執行到註冊旗標，通常是語法錯誤或貼上時被截斷";
return '<div class="brow'+(r.ok?"":" bad")+'">'+
'<span class="bm '+(r.ok?"ok":"no")+'">'+(r.ok?"✓":"✗")+"</span>"+
'<span class="bt"><b>'+esc(r.file)+"</b><small>"+esc(r.desc)+"</small>"+
(msg?'<small class="err">'+msg+"</small>":"")+
(!r.ok&&r.file!=="app.js"?'<small><button class="mb" data-retry="'+esc(r.file)+
'" style="margin-top:6px">重新載入這支</button></small>':"")+
"</span></div>";}).join("");
var g=$("#bootgen");
if(g){
var all=errs().filter(function(e){return !e.src;});
g.innerHTML=all.length?('<p class="note warn">'+all.map(function(e){
return esc(e.msg);}).join("<br>")+"</p>"):"";}}
C.boot=function(){
W.modal("mo-boot","開機診斷：哪支擴充沒載入",
'<div id="bootgen"></div><div class="bootlist" id="bootlist"></div>'+
'<div class="df" style="justify-content:flex-start">'+
'<button class="mb pri" data-c="bootretry">重新載入全部缺少的</button>'+
'<button class="mb" data-c="bootcopy">複製診斷</button></div>'+
'<div class="note ok" style="margin-top:12px"><b>接下來怎麼測</b>'+
'<div class="bootnext"><ol>'+
'<li>先讓上面<b>全綠</b>。缺的那支就是壞掉的檔案，按「重新載入這支」或重貼該檔。</li>'+
'<li>切到<b>驗收</b>分頁 → 按「執行全部自動檢查」→ 它會自己跑 25 項，逐項顯示預期與實際。</li>'+
'<li>紅色的項目才是你要修的；全綠代表功能面沒問題。</li>'+
'<li>右邊「手動情境」12 顆按鈕，點了直接做給你看（插入 156÷12、24×13、換算、語言來回、朗讀…）。</li>'+
'<li>最後切到<b>上架</b>分頁 → 按「檢查上架就緒」，它會分別判定 GitHub 與 Flathub。</li>'+
"</ol></div></div>"+
'<div class="note"><b>能不能上商店</b><div class="bootnext">'+
"<b>GitHub：現在就能放</b>，只要 LICENSE 與 README（上架分頁一鍵產生）。<br>"+
"<b>Flathub：還缺四項</b>——真圖示（目前純色方塊）、deb／AppImage 實機安裝測試、"+
"三張 1280×720 截圖、metainfo／desktop／manifest（上架分頁一鍵產生）。"+
"補齊後送 PR，審核 1–2 週不計工時。</div></div>",true);
render();
$("#mo-boot").classList.add("on");};
C.bootretry=function(){
var m=missing().filter(function(r){return r.file!=="app.js";});
if(!m.length){W.toast("沒有缺少的擴充","ok");return;}
m.forEach(function(r){retry(r.file);});};
C.bootcopy=function(){
var t=["InkWord 開機診斷　"+W.stamp(Date.now()),""];
rows().forEach(function(r){
t.push((r.ok?"[OK] ":"[FAIL] ")+r.file+" — "+r.desc);
r.errs.forEach(function(e){t.push("    "+e.msg+" @"+e.line+":"+e.col);});});
errs().filter(function(e){return !e.src;}).forEach(function(e){t.push("[GLOBAL] "+e.msg);});
var s=t.join("\n");
if(navigator.clipboard)navigator.clipboard.writeText(s).then(function(){W.toast("診斷已複製","ok");});
else W.toast("無法存取剪貼簿","warn");};
function retry(file){
var old=document.querySelector('script[src^="'+file+'"]');
if(old&&old.parentNode)old.parentNode.removeChild(old);
var s=document.createElement("script");
s.src=file+"?r="+Date.now();
s.onload=function(){W.toast(file+" 已重新載入","ok");render();pill();};
s.onerror=function(){W.toast(file+" 載入失敗（檔案不存在？）","err");};
document.body.appendChild(s);}
document.addEventListener("click",function(e){
var b=e.target.closest("[data-retry]");
if(b){retry(b.getAttribute("data-retry"));return;}
if(e.target.closest("#bootpill"))C.boot();});
var pillEl=document.createElement("button");
pillEl.id="bootpill";
document.body.appendChild(pillEl);
var set=$("#ia-set");
if(set&&!set.querySelector("[data-c='boot']"))
set.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<button class="b amb" data-c="boot">'+ic("bug")+'開機診斷</button>'+
'</div><span class="lb">疑難排解</span></div>');
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk&&!qk.querySelector("[data-c='boot']"))
qk.insertAdjacentHTML("beforeend",
'<button class="ck" data-c="boot">'+ic("bug")+'開機診斷</button>');
W.KY.push(["開機診斷（哪支擴充壞了）","設定分頁或右上角膠囊"]);
setTimeout(pill,400);
setTimeout(function(){if(missing().length)C.boot();},1200);
})();
