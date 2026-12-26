/* InkWord acceptance harness · 完成代碼 #153 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwTest=1;
var RES=[],BUSY=false;
setTimeout(function(){},0);
function setV(id,v){
var e=$("#"+id);if(!e)return false;
e.value=v;
e.dispatchEvent(new Event("input",{bubbles:true}));
e.dispatchEvent(new Event("change",{bubbles:true}));
return true;}
function val(id){var e=$("#"+id);return e?e.value:"";}
function tx(sel){var e=$(sel);return e?e.textContent.trim():"";}
function z(sel){var e=$(sel);if(!e)return -1;
var v=getComputedStyle(e).zIndex;return v==="auto"?0:parseInt(v,10)||0;}
function lastMth(){var m=W.ed().querySelectorAll(".mth");return m.length?m[m.length-1]:null;}
function insMath(kind,a,b,o){
W.setTab("t7");
setV("mk-kind",kind);setV("mk-a",a);setV("mk-b",b);
if(o){if(o.mode)setV("mk-divmode",o.mode);
if(o.dec!=null)setV("mk-dec",String(o.dec));}
var before=new Set($$(".mth",W.ed()));
var ed=W.ed(),wm=ed.querySelector(".iw-wm");
var np=document.createElement("p");np.innerHTML="<br>";
if(wm)ed.insertBefore(np,wm);else ed.appendChild(np);
ed.focus();
var sel=getSelection(),r=document.createRange();
r.setStart(np,0);r.collapse(true);
sel.removeAllRanges();sel.addRange(r);
if(W.setRange)W.setRange(r);
var btn=$("#mk-ins");if(btn)btn.click();
var el=null;
$$(".mth",W.ed()).forEach(function(m){if(!before.has(m))el=m;});
if(!el)el=lastMth();
return el?el.textContent.replace(/\s+/g," ").trim():"（沒有插入）";}
function closeModals(){$$(".mo.on").forEach(function(m){m.classList.remove("on");});}
var PANEL_CHECK={n:"每個分頁面板都有內容",e:"所有面板至少含一個控制項",f:function(){
var bad=[];
$$(".pn").forEach(function(p){
if(!p.querySelector("button,input,select"))bad.push(p.id);});
return{ok:!bad.length,got:bad.length?("空面板："+bad.join(", ")):"全部面板有內容"};}};
var CHECKS=[
{n:"擴充全部載入",e:"9 個擴充旗標皆為 true",f:function(){
var k=["__iwMath","__iwCalc","__iwImport","__iwI18n","__iwPlus","__iwFix","__iwReset","__iwIA","__iwConv"];
var miss=k.filter(function(x){return !window[x];});
return{ok:!miss.length,got:miss.length?("缺："+miss.join(", ")):"9/9 載入"};}},
{n:"分頁齊全",e:"常用/插入/表格/圖片/數學/計算/校對/設定 都存在",f:function(){
var ids=["t1","t2","t5","t6","t7","t8","t9","t10"];
var miss=ids.filter(function(i){return !$("#pn-"+i);});
return{ok:!miss.length,got:miss.length?("缺面板："+miss.join(", ")):"8/8 面板"};}},
{n:"沒有空殼圖示",e:"0 顆",f:function(){
var n=$$("svg.ic").filter(function(s){return !s.querySelector("path,circle,rect");}).length;
return{ok:n===0,got:n+" 顆"};}},
{n:"圖層順序正確",e:"彈出層 > 功能區；首頁 > 標題列；彈窗 > 首頁",f:function(){
var a=z("#pp")>z("#rb"),b=z("#hm")>z("#tb"),c=z(".mo")>z("#hm");
return{ok:a&&b&&c,got:"pp="+z("#pp")+" rb="+z("#rb")+" hm="+z("#hm")+" tb="+z("#tb")+" mo="+z(".mo")};}},
{n:"數學式完整包圍內容",e:"行內模式；外框高度涵蓋整個直式內容",f:function(){
W.setTab("t7");setV("mk-disp","inline");
insMath("vmul","24","13");
var m=lastMth();
if(!m)return{ok:false,got:"沒有插入數學式"};
var inner=m.querySelector("svg,.mva2,.ld2")||m.firstElementChild;
var a=m.getBoundingClientRect();
var b=inner?inner.getBoundingClientRect():a;
var d=getComputedStyle(m).display;
var ok=(d==="inline-block"||d==="inline-flex")&&b.bottom<=a.bottom+1.5&&b.top>=a.top-1.5;
return{ok:ok,got:"display="+d+"　CSS高="+getComputedStyle(m).height+
"　外框高="+Math.round(a.height)+"　內容高="+Math.round(b.height)};}},
{n:"定時儲存開關尺寸",e:"寬 38px（不是整條綠 bar）",f:function(){
C.as();var e=$("#aon");
var w=e?Math.round(e.getBoundingClientRect().width):-1;
closeModals();
return{ok:w>=34&&w<=44,got:w+"px"};}},
{n:"直式除法 · 餘數模式",e:"156 ÷ 12 → 商 13、整除",f:function(){
var t=insMath("div","156","12",{mode:"rem"});
return{ok:/商 13/.test(t)&&/整除/.test(t),got:t.slice(0,90)};}},
{n:"直式除法 · 繼續算小數",e:"1 ÷ 8 小數 3 位 → 0.125",f:function(){
var t=insMath("div","1","8",{mode:"dec",dec:3});
return{ok:/0\.125/.test(t),got:t.slice(0,90)};}},
{n:"直式除法 · 有餘數",e:"157 ÷ 12 → 商 13 餘 1",f:function(){
var t=insMath("div","157","12",{mode:"rem"});
return{ok:/商 13/.test(t)&&/餘 1/.test(t),got:t.slice(0,90)};}},
{n:"直式乘法含部分積",e:"24 × 13 → 72 / 240 / 312",f:function(){
var t=insMath("vmul","24","13");
return{ok:/312/.test(t)&&/72/.test(t)&&/240/.test(t),got:t.slice(0,90)};}},
{n:"直式加法",e:"1 + 2 → 3",f:function(){
var t=insMath("vadd","1","2");
return{ok:/3/.test(t),got:t.slice(0,60)};}},
{n:"單位換算 · 長度",e:"100 cm → 1 m",f:function(){
W.setTab("t8");setV("cv-cat","長度");setV("cv-in","100");
setV("cv-from","cm");setV("cv-to","m");setV("cv-dec","4");
var t=tx("#cv-out");
return{ok:/^1\s*m$/.test(t),got:t};}},
{n:"單位換算 · 溫度",e:"100 °C → 212 °F",f:function(){
setV("cv-cat","溫度");setV("cv-in","100");
setV("cv-from","°C");setV("cv-to","°F");
var t=tx("#cv-out");
return{ok:/212/.test(t),got:t};}},
{n:"單位換算 · 台制面積",e:"1 坪 → 3.3058 m²",f:function(){
setV("cv-cat","面積");setV("cv-in","1");
setV("cv-from","坪");setV("cv-to","m²");setV("cv-dec","4");
var t=tx("#cv-out");
return{ok:/3\.3058/.test(t),got:t};}},
{n:"貨幣換算",e:"100 TWD → 約 3.08 USD（依目前匯率）",f:function(){
setV("cc-in","100");setV("cc-from","TWD");setV("cc-to","USD");setV("cc-dec","2");
var t=tx("#cc-out"),r=tx("#cc-rate");
var ok=/USD/.test(t)&&parseFloat(t)>0;
return{ok:ok,got:t+"｜"+r.slice(0,46)};}},
{n:"自訂匯率立即生效",e:"改 TWD 匯率後結果跟著變",f:function(){
setV("cc-in","100");setV("cc-from","TWD");setV("cc-to","USD");
var before=tx("#cc-out");
var inp=document.querySelector('[data-rate="TWD"]');
if(!inp)return{ok:false,got:"找不到匯率輸入框"};
var old=inp.value;
inp.value="50";inp.dispatchEvent(new Event("input",{bubbles:true}));
var after=tx("#cc-out");
inp.value=old;inp.dispatchEvent(new Event("input",{bubbles:true}));
return{ok:before!==after,got:before+" → "+after};}},
{n:"計算引擎",e:"(12+8)*3/4 → 15",f:function(){
W.setTab("t8");setV("calc-in","(12+8)*3/4");
var t=tx("#calc-out");
return{ok:t==="15",got:t};}},
{n:"計算引擎 · 函數",e:"sqrt(2) → 1.4142",f:function(){
setV("calc-in","sqrt(2)");setV("calc-prec","4");
var t=tx("#calc-out");
return{ok:/1\.4142/.test(t),got:t};}},
{n:"語言切回正體會還原",e:"檢視 → 检视 → 檢視",f:function(){
var probe='#tabs .tab[data-tab="t4"]';
var orig=tx(probe);
var cn=document.querySelector('[data-lang="zh-CN"]');
var tw=document.querySelector('[data-lang="zh-TW"]');
if(!cn||!tw)return{ok:false,got:"找不到語言按鈕"};
cn.click();var mid=tx(probe);
tw.click();var back=tx(probe);
return{ok:mid!==back&&back===orig,got:orig+" → "+mid+" → "+back};}},
{n:"語言選單只有目前語言打勾",e:"1 個勾（不是 3 個）",f:function(){
C.lang({currentTarget:$("#tb")});
var n=$$("#pp .langm svg.ic").length;
$("#pp").hidden=true;
return{ok:n===1,got:n+" 個勾"};}},
{n:"校對紅色驚嘆號",e:"徽章存在，且狀態列有校對項",f:function(){
C.proof();
var b=$("#proofbadge"),s=$("#proofstat");
var ok=!!b&&!!s;
var got=(b?("徽章 display="+getComputedStyle(b).display):"無徽章")+"｜"+(s?s.textContent:"無狀態項");
closeModals();
return{ok:ok,got:got};}},
{n:"功能地圖 10 分類",e:"表格 10 列",f:function(){
C.map();
var n=$$("#mo-map .iamap tbody tr").length;
closeModals();
return{ok:n===10,got:n+" 列"};}},
{n:"匯出 Markdown 已接上",e:"C.exmd 存在",f:function(){
return{ok:typeof C.exmd==="function",got:typeof C.exmd};}},
{n:"還原預設（此區／全部）",e:"兩個命令都存在",f:function(){
var a=typeof C.resetpart==="function",b=typeof C.resetall==="function";
return{ok:a&&b,got:"resetpart="+a+" resetall="+b};}},
{n:"模組 blob 匯入未被 CSP 擋",e:"可 import(blob:)，否則商店裝了不會生效",f:async function(){
var u=URL.createObjectURL(new Blob(["export default 1"],{type:"text/javascript"}));
var ok=false,msg="";
try{await import(u);ok=true;msg="blob import 正常";}
catch(e){msg="被擋："+e.message+"（tauri.conf.json 的 script-src 要加 blob:）";}
URL.revokeObjectURL(u);
return{ok:ok,got:msg};}}
];
var SCEN=[
["插入 156÷12（餘數）",function(){insMath("div","156","12",{mode:"rem"});
W.toast("看紙上：商 13、每步橫線、整除","ok");}],
["插入 1÷8（小數 3 位）",function(){insMath("div","1","8",{mode:"dec",dec:3});
W.toast("看紙上：商 0.125，小數點獨立一欄","ok");}],
["插入 24×13 部分積",function(){insMath("vmul","24","13");
W.toast("看紙上：72／240／312","ok");}],
["插入 ½ 分數",function(){insMath("frac","1","2");
W.toast("看紙上：藍底提示 1.5 秒後消失","ok");}],
["示範 100 cm → m",function(){W.setTab("t8");setV("cv-cat","長度");
setV("cv-in","100");setV("cv-from","cm");setV("cv-to","m");
W.toast("計算分頁右側：1 m","ok");}],
["示範 100 TWD → USD",function(){W.setTab("t8");setV("cc-in","100");
setV("cc-from","TWD");setV("cc-to","USD");
W.toast("計算分頁：金額＋下方匯率說明","ok");}],
["簡體→正體來回",function(){
var cn=document.querySelector('[data-lang="zh-CN"]');
var tw=document.querySelector('[data-lang="zh-TW"]');
if(cn)cn.click();
setTimeout(function(){if(tw)tw.click();W.toast("看分頁列：檢視 有沒有還原","ok");},900);}],
["開校對清單",function(){C.proof();}],
["開始朗讀",function(){C.speak();}],
["開功能地圖",function(){C.map();}],
["開外掛商店",function(){C.store();}],
["開診斷自檢",function(){C.diag();C.diagrun();}]
];
function render(){
var box=$("#tlist");if(!box)return;
var pass=RES.filter(function(r){return r.ok;}).length;
var sum=$("#tsum");
if(sum){sum.textContent="通過 "+pass+" / "+RES.length;
sum.classList.toggle("bad",pass!==RES.length);}
if(!RES.length){box.innerHTML='<p class="hint">尚未執行。按「執行全部自動檢查」。</p>';return;}
box.innerHTML=RES.map(function(r){
return '<div class="trow2"><span class="mk '+(r.ok?"ok":"no")+'">'+(r.ok?"✓":"✗")+"</span>"+
'<span class="tx"><b>'+esc(r.n)+"</b><small>預期："+esc(r.e)+
"<br>實際：<em>"+esc(String(r.got))+"</em></small></span></div>";}).join("");}
async function runAll(){
if(BUSY)return;BUSY=true;
var btn=$("#t-run");if(btn){btn.textContent="檢查中…";btn.disabled=true;}
RES=[];
var backup=W.ed().innerHTML;
var keep={kind:val("mk-kind"),a:val("mk-a"),b:val("mk-b"),
mode:val("mk-divmode"),dec:val("mk-dec"),
cat:val("cv-cat"),cin:val("cv-in"),cf:val("cv-from"),ct:val("cv-to"),
ain:val("cc-in"),acf:val("cc-from"),act:val("cc-to"),calc:val("calc-in")};
CHECKS.push(PANEL_CHECK);
for(var i=0;i<CHECKS.length;i++){
var c=CHECKS[i];
try{var r=await c.f();RES.push({n:c.n,e:c.e,ok:!!r.ok,got:r.got});}
catch(e){RES.push({n:c.n,e:c.e,ok:false,got:"例外："+e.message});}
render();}
closeModals();
$("#pp").hidden=true;
W.ed().innerHTML=backup;
setV("mk-kind",keep.kind);setV("mk-a",keep.a);setV("mk-b",keep.b);
setV("mk-divmode",keep.mode);setV("mk-dec",keep.dec);
setV("cv-cat",keep.cat);setV("cv-in",keep.cin);setV("cv-from",keep.cf);setV("cv-to",keep.ct);
setV("cc-in",keep.ain);setV("cc-from",keep.acf);setV("cc-to",keep.act);
setV("calc-in",keep.calc);
W.af();
if(btn){btn.textContent="執行全部自動檢查";btn.disabled=false;}
BUSY=false;
var bad=RES.filter(function(r){return !r.ok;}).length;
W.toast(bad?("自動檢查完成：有 "+bad+" 項未過"):"自動檢查全部通過",bad?"warn":"ok");}
function report(){
var lines=["InkWord 驗收報告　"+W.stamp(Date.now()),""];
RES.forEach(function(r,i){
lines.push((i+1)+". ["+(r.ok?"PASS":"FAIL")+"] "+r.n);
lines.push("   預期："+r.e);
lines.push("   實際："+r.got);});
return lines.join("\n");}
C.test=function(){W.setTab("t11");};
C.testrun=function(){runAll();};
C.testcopy=function(){
if(!RES.length){W.toast("先執行檢查","warn");return;}
var t=report();
if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){W.toast("報告已複製","ok");});
else W.toast("此環境無法存取剪貼簿","warn");};
C.testsave=function(){
if(!RES.length){W.toast("先執行檢查","warn");return;}
if(!W.N){W.toast("需要原生環境","warn");return;}
W.dg.save({defaultPath:"inkword-驗收報告.txt",filters:[{name:"TXT",extensions:["txt"]}]})
.then(function(p){if(!p)return;
return W.iv("write_text",{path:p,data:report()}).then(function(){W.toast("報告已存檔","ok");});})
.catch(function(e){W.toast("存檔失敗："+e,"err");});};
W.addTab("t11","驗收");
var scen=SCEN.map(function(s,i){
return '<button data-scen="'+i+'">'+ic("check")+esc(s[0])+"</button>";}).join("");
W.addPanel("t11",'<div class="mkwrap">'+
'<div class="g2w"><div class="gr">'+
'<button class="b hot" id="t-run" data-c="testrun">'+ic("check")+'執行全部自動檢查</button>'+
'<button class="b" data-c="testcopy">'+ic("copy")+'複製報告</button>'+
'<button class="b" data-c="testsave">'+ic("save")+'存報告</button>'+
'</div><span class="lb">自動檢查（25 項）</span></div>'+
'<div class="sep"></div>'+
'<div class="g2w"><div class="gr"><span class="tsum" id="tsum">尚未執行</span></div>'+
'<span class="lb">結果</span></div>'+
'<div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div class="tlist" id="tlist"></div></div>'+
'<span class="lb">逐項：預期 vs 實際</span></div>'+
'<div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div class="scen">'+scen+"</div></div>"+
'<span class="lb">手動情境（點了直接做給你看）</span></div>'+
"</div>");
document.addEventListener("click",function(e){
var b=e.target.closest("[data-scen]");
if(!b)return;
var s=SCEN[+b.getAttribute("data-scen")];
if(s){try{s[1]();}catch(x){W.toast("情境失敗："+x.message,"err");}}});
var set=$("#ia-set");
if(set&&!set.querySelector("[data-c='test']"))
set.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<button class="b hot" data-c="test">'+ic("check")+'驗收自檢</button>'+
'</div><span class="lb">品質</span></div>');
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk&&!qk.querySelector("[data-c='test']"))
qk.insertAdjacentHTML("beforeend",
'<button class="ck" data-c="test">'+ic("check")+'驗收自檢</button>');
W.KY.push(["驗收自檢（25 項自動＋12 情境）","驗收分頁"]);
render();

window.__iwGuard=1;
[["t7","數學"],["t8","計算"],["t9","校對"],["t10","設定"],
["t11","驗收"],["t12","上架"]].forEach(function(t){
if(!document.querySelector('#tabs [data-tab="'+t[0]+'"]'))W.addTab(t[0],t[1]);
if(!$("#pn-"+t[0]))W.addPanel(t[0],'<div class="mkwrap"></div>');});
var FLAGS=[["math","__iwMath"],["calc","__iwCalc"],["import","__iwImport"],
["i18n","__iwI18n"],["plus","__iwPlus"],["fix","__iwFix"],["reset","__iwReset"],
["ia","__iwIA"],["conv","__iwConv"],["ship","__iwShip"],["test","__iwTest"]];
var missing=FLAGS.filter(function(f){return !window[f[1]];}).map(function(f){return f[0];});
if(missing.length)
setTimeout(function(){W.toast("擴充未載入："+missing.join(", ")+"（請跑 node --check 對應檔）","err");},900);
document.addEventListener("click",function(e){
if(e.target.closest('[data-tab="t11"]')&&!RES.length)setTimeout(runAll,120);},true);

function showErrs(){
var box=$("#errbox");
if(!box){
var p=$("#pn-t11 .mkwrap");
if(p)p.insertAdjacentHTML("afterbegin",
'<div class="g2w"><div class="gr"><div class="shipcmd" id="errbox" '+
'style="border-color:rgba(255,59,48,.45);color:#c62a24;min-width:420px"></div></div>'+
'<span class="lb">載入錯誤（把這行貼給我）</span></div><div class="sep"></div>');
box=$("#errbox");}
if(!box)return;
var e=window.__errs||[];
box.textContent=e.length?e.join("\n"):"沒有擷取到載入錯誤（代表別的問題）";}
setTimeout(showErrs,400);
setTimeout(showErrs,1500);
setTimeout(function(){
var tabs=$("#tabs");if(!tabs)return;
var sp=tabs.querySelector(".sp");
["t1","t2","t5","t6","t3","t4","t7","t8","t9","t10","t11","t12"].forEach(function(id){
var b=tabs.querySelector('[data-tab="'+id+'"]');
if(b&&sp)tabs.insertBefore(b,sp);});},600);
if((window.__errs||[]).length)
setTimeout(function(){W.toast("有載入錯誤：開「驗收」分頁看最上面紅框","err");},1300);
})();
