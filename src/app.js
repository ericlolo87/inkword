/* InkWord core 1/3 · 完成代碼 #115 */
(function(){
"use strict";
var T=window.__TAURI__,N=!!(T&&T.core);
var iv=N?T.core.invoke:function(){return Promise.reject(new Error("非原生"));};
var dg=N?T.dialog:null;
var ls=N?T.event.listen:function(){return Promise.resolve(function(){});};
function $(s){return document.querySelector(s);}
function $$(s){return Array.prototype.slice.call(document.querySelectorAll(s));}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function pd(n){return (n<10?"0":"")+n;}
function stamp(t){var d=new Date(t);
return d.getFullYear()+"-"+pd(d.getMonth()+1)+"-"+pd(d.getDate())+" "+
pd(d.getHours())+":"+pd(d.getMinutes())+":"+pd(d.getSeconds());}
function gg(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function ss(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function toast(m,k){var e=document.createElement("div");e.className="to "+(k||"");
e.textContent=m;$("#ts").appendChild(e);
while($("#ts").children.length>3)$("#ts").firstChild.remove();
setTimeout(function(){e.className+=" out";
setTimeout(function(){if(e.parentNode)e.remove();},280);},3200);}
var IC={
home:'<path d="M3.5 11 12 4l8.5 7M5.6 10.2V20h12.8v-9.8M10 20v-5.4h4V20"/>',
folder:'<path d="M3.4 6.4a1.8 1.8 0 0 1 1.8-1.8h3.6l2 2.8h8a1.8 1.8 0 0 1 1.8 1.8v9.4a1.8 1.8 0 0 1-1.8 1.8H5.2a1.8 1.8 0 0 1-1.8-1.8z"/>',
save:'<path d="M4.4 5.6a1.8 1.8 0 0 1 1.8-1.8h9.4l4 4v11.6a1.8 1.8 0 0 1-1.8 1.8H6.2a1.8 1.8 0 0 1-1.8-1.8zM8 3.8v5h6.4v-5M8 19.4v-5.6h8v5.6"/>',
print:'<path d="M7 8.4V3.6h10v4.8M7 17.4H4.6a1.8 1.8 0 0 1-1.8-1.8v-5.4a1.8 1.8 0 0 1 1.8-1.8h14.8a1.8 1.8 0 0 1 1.8 1.8v5.4a1.8 1.8 0 0 1-1.8 1.8H17M7 14.4h10v6H7z"/>',
plug:'<path d="M9 3.4v5M15 3.4v5M6.4 8.4h11.2v3a5.6 5.6 0 0 1-11.2 0zM12 17v4"/>',
focus:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
ratio:'<rect x="3" y="4.6" width="18" height="14.8" rx="2"/><path d="M7 9h4v6H7z"/>',
moon:'<path d="M20 13.6A8.4 8.4 0 0 1 10.4 4 8.4 8.4 0 1 0 20 13.6z"/>',
undo:'<path d="M8 5.4 3.4 10 8 14.6M3.4 10h11a6 6 0 0 1 0 12h-3"/>',
redo:'<path d="M16 5.4 20.6 10 16 14.6M20.6 10h-11a6 6 0 0 0 0 12h3"/>',
clock:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7v5.2l3.2 2"/>',
search:'<circle cx="10.6" cy="10.6" r="6.4"/><path d="M15.4 15.4 20.4 20.4"/>',
hash:'<path d="M5 9.2h14M5 14.8h14M10 4.4 8.4 19.6M15.6 4.4 14 19.6"/>',
outline:'<path d="M4 6h4M4 12h4M4 18h4M11 6h9M11 12h9M11 18h9"/>',
quote:'<path d="M5 6.4h5v5H7.6c0 2 .8 3 2.4 3.6v2C6.6 17.4 5 15.2 5 12zM14 6.4h5v5h-2.4c0 2 .8 3 2.4 3.6v2c-3.4-.6-5-2.8-5-6z" fill="currentColor" stroke="none"/>',
image:'<rect x="3.2" y="4.4" width="17.6" height="15.2" rx="2"/><path d="M20.8 15.6 16.4 11 7 19.6"/>',
link:'<path d="M10 14a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 5.9M14 10a5 5 0 0 0-7.1 0l-2.4 2.4a5 5 0 0 0 7.1 7.1L13 18.1"/>',
grid:'<rect x="3.2" y="4.4" width="17.6" height="15.2" rx="2"/><path d="M3.2 9.6h17.6M3.2 14.6h17.6M9.4 4.4v15.2M15.2 4.4v15.2"/>',
code:'<path d="M8 6.4 3.4 12 8 17.6M16 6.4 20.6 12 16 17.6M13.4 4.4l-2.8 15.2"/>',
hr:'<path d="M3.4 12h17.2M6 6h12M6 18h12"/>',
pb:'<path d="M6.4 3.4h8l4 4v3.2M6.4 3.4v6.6M14.4 3.4v4h4M3.4 13.4h3M9.4 13.4h3M15.4 13.4h3M6.4 16.4v4.2h11.2v-4.2"/>',
omega:'<path d="M5 19.6h4.4M14.6 19.6H19M5 19.6c3.6-1.8 4.2-4.6 2.8-7.4C6.4 9.4 7.4 4.8 12 4.8s5.6 4.6 4.2 7.4c-1.4 2.8-.8 5.6 2.8 7.4"/>',
cal:'<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2"/><path d="M3.4 10.2h17.2M8 3.4v4M16 3.4v4"/>',
chart:'<path d="M4 20h16M7 20v-7M12 20V6M17 20v-10"/>',
line:'<path d="M4 17 9 11l4 3 7-8M4 20h16"/>',
pie:'<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6V12l6 6"/>',
plus:'<path d="M12 5.4v13.2M5.4 12h13.2"/>',
minus:'<path d="M5.4 12h13.2"/>',
trash:'<path d="M4.4 7h15.2M9.4 7V4.4h5.2V7M6.4 7l1 13.2h9.2L17.6 7"/>',
frame:'<rect x="4" y="6" width="16" height="12" rx="2"/><rect x="7.4" y="9.4" width="9.2" height="5.2" rx="1"/>',
paint:'<path d="M12 3.4a8.6 8.6 0 1 0 0 17.2c1.4 0 1.9-1 1.4-1.9-.5-1 0-2 1.4-2h1.6a3.4 3.4 0 0 0 3.4-3.4c0-5-3.9-9.9-7.8-9.9z"/>',
eraser:'<path d="M8.4 19.6 4 15.2a1.8 1.8 0 0 1 0-2.6l8-8a1.8 1.8 0 0 1 2.6 0l5 5a1.8 1.8 0 0 1 0 2.6l-7.4 7.4zM8.6 8.6l6.8 6.8M8.4 19.6H20"/>',
check:'<path d="M4.4 12.6 9.4 17.6 19.6 6.6"/>',
x:'<path d="M5.6 5.6 18.4 18.4M18.4 5.6 5.6 18.4"/>',
scissors:'<circle cx="6.5" cy="17.5" r="2.6"/><circle cx="17.5" cy="17.5" r="2.6"/><path d="M8.4 15.6 18 4M15.6 15.6 6 4"/>',
copy:'<rect x="9" y="9" width="11.4" height="11.4" rx="2"/><path d="M5.4 15H4.4a1.8 1.8 0 0 1-1.8-1.8V4.4a1.8 1.8 0 0 1 1.8-1.8h8.8a1.8 1.8 0 0 1 1.8 1.8v1"/>',
paste:'<path d="M9 4.4h6v3H9zM9 5.6H6.4a1.8 1.8 0 0 0-1.8 1.8v12a1.8 1.8 0 0 0 1.8 1.8h11.2a1.8 1.8 0 0 0 1.8-1.8v-12a1.8 1.8 0 0 0-1.8-1.8H15"/>',
selall:'<path d="M4 8.4V5.6a1.6 1.6 0 0 1 1.6-1.6h2.8M15.6 4h2.8A1.6 1.6 0 0 1 20 5.6v2.8M20 15.6v2.8a1.6 1.6 0 0 1-1.6 1.6h-2.8M8.4 20H5.6A1.6 1.6 0 0 1 4 18.4v-2.8"/><path d="M8 12h8"/>',
bug:'<rect x="7.4" y="7.4" width="9.2" height="12" rx="4.6"/><path d="M9.4 6.2 8 4M14.6 6.2 16 4M7.4 11H4M16.6 11H20M12 7.4v12"/>'
};
function ic(k){return '<svg class="ic" viewBox="0 0 24 24">'+(IC[k]||"")+"</svg>";}
var S={path:null,dirty:false,plat:"web",ver:"1.0.0",tab:"t1",
hl:gg("hl","#ffe07a"),fc:gg("fc","#0f1728"),frc:gg("frc","#3d5ef0"),
as:gg("as",{on:true,sec:30}),left:30,z:gg("zoom",1),
mag:gg("mag",{on:false,z:2.2,size:230}),mods:[],mc:{},rec:gg("rec",[]),curK:"d1"};
S.left=S.as.sec;
var HL=["#ffe07a","#ffb020","#ff8a3d","#ff5c8a","#ff2fb3","#c084fc","#8b3dff","#7aa2ff",
"#3d5ef0","#5fd8ff","#00c8e0","#7ff0c0","#00c27a","#9ef01a","#d9f99d","#e5e7eb","#cbd5e1","#a8a29e"];
var FC=["#0f1728","#4a5674","#ff3b30","#ffb020","#00c27a","#00c8e0","#3d5ef0","#8b3dff","#ff2fb3","#9ef01a"];
var FRC=["#3d5ef0","#ff2fb3","#00c8e0","#9ef01a","#ffb020","#8b3dff","#ff3b30","#0f1728","#7d89a5"];
var FSZ=[9,10,11,12,14,16,18,20,24,28,32,36,48,72];
var KY=[["粗體／斜體／底線","Ctrl+B / I / U"],["復原／重做","Ctrl+Z / Ctrl+Shift+Z"],
["劃重點（同色再按＝清除）","Ctrl+Shift+H"],["加框／取消框","Ctrl+Shift+D"],
["開啟／儲存／另存","Ctrl+O / S / Shift+S"],["列印 / PDF","Ctrl+P"],
["尋找取代（再按關閉）","Ctrl+F"],["全選（只選紙內）","Ctrl+A"],["專注全螢幕","F11"],
["精簡模式","Ctrl+Alt+4"],["放大鏡","Ctrl+Alt+G"],["首頁","Ctrl+Alt+H"],
["助手","Ctrl+Alt+A"],["縮放","Ctrl+滾輪 / Ctrl+＋ / － / 0"]];
var WELCOME='<h1>InkWord — 阿羅印記</h1>'+
'<p><b>一句話：</b>在你自己電腦上跑的真・文書處理器。不連線、不訂閱。</p>'+
'<h2>為什麼用 InkWord</h2><ul><li>原生視窗與檔案，Ctrl+S 直接存回你的檔</li>'+
'<li>劃重點整段上色、再按一次取消；加框、字色、18 色</li>'+
'<li>表格一鍵變長條／折線／圓餅圖</li>'+
'<li>數學照書寫：分數、根號、上下標、直式加減乘除</li>'+
'<li>自動計算：選數字加總平均、表格統計、打 12*3= 直接出答案</li>'+
'<li>匯入 Word / PDF；外掛商店可選可裝</li></ul>'+
'<blockquote>下面有詳細操作說明，照著點一遍就會。</blockquote>'+
'<h2>操作說明</h2><ol><li>選取文字 → 上方浮出橫排工具列</li>'+
'<li>右鍵＝橫排＋剪下複製貼上全選刪除；框上右鍵可移除外框</li>'+
'<li>拖曳選取文字＝移動</li>'+
'<li>插入分頁：圖片連結引言程式碼分頁符號日期目錄範本</li>'+
'<li>表格分頁：加刪列欄、標題列、斑馬紋、三種圖表</li>'+
'<li>數學分頁：結構＋12 項即時參數，雙擊數學式可再編輯</li>'+
'<li>計算分頁：運算式、選取統計、表格加總平均</li>'+
'<li>Ctrl+Z 復原；歷史可跳回任一步</li></ol>'+
'<p>開始寫：Ctrl+A 全選後直接打字。</p>';
var TP=[{id:"blank",n:"空白文件",d:"乾淨一頁",h:"<h1>未命名文件</h1><p><br></p>"},
{id:"welcome",n:"InkWord 介紹",d:"介紹＋操作說明",h:WELCOME},
{id:"study",n:"讀書筆記",d:"重點 · 易錯",h:"<h1>讀書筆記</h1><h2>重點</h2><ul><li>觀念一</li></ul><h2>易錯</h2><blockquote>最常錯的地方。</blockquote>"},
{id:"meet",n:"會議記錄",d:"出席 · 待辦",h:'<h1>會議記錄</h1><h2>待辦</h2><table class="hd zb"><tr><td>事項</td><td>負責人</td><td>期限</td></tr><tr><td><br></td><td><br></td><td><br></td></tr></table>'},
{id:"week",n:"週報",d:"完成 · 下週",h:"<h1>週報</h1><h2>本週完成</h2><ul><li>成果</li></ul><h2>下週</h2><ol><li><br></li></ol>"}];
function allTpl(){return TP.concat(gg("tplx",[]));}
function ed(){return $("#ed");}
var SR=null;
function anc(){var s=getSelection();if(!s.rangeCount)return null;
var n=s.anchorNode;if(!n)return null;return n.nodeType===3?n.parentElement:n;}
function inEd(){var a=anc();return !!(a&&ed().contains(a));}
function sel(){return inEd()?getSelection().toString():"";}
function curRange(){var s=getSelection();
return (s.rangeCount&&inEd())?s.getRangeAt(0).cloneRange():null;}
function setRange(r){if(!r)return;var s=getSelection();
s.removeAllRanges();s.addRange(r);SR=r.cloneRange();}
function rs(){var e=ed();if(document.activeElement!==e)e.focus();
var s=getSelection();
if(SR&&e.contains(SR.startContainer)&&e.contains(SR.endContainer)){
s.removeAllRanges();s.addRange(SR);return;}
var r=document.createRange();r.selectNodeContents(e);r.collapse(false);
s.removeAllRanges();s.addRange(r);}
function caretEnd(){var e=ed();e.focus();var r=document.createRange();
r.selectNodeContents(e);r.collapse(false);setRange(r);}
var UN={s:[],t:[],i:-1,max:150};
function snap(){var h=ed().innerHTML;if(UN.i>=0&&UN.s[UN.i]===h)return;
UN.s=UN.s.slice(0,UN.i+1);UN.t=UN.t.slice(0,UN.i+1);
UN.s.push(h);UN.t.push(Date.now());
if(UN.s.length>UN.max){UN.s.shift();UN.t.shift();}
UN.i=UN.s.length-1;tSave();histBadge();}
var snapSoon=(function(){var t;return function(){clearTimeout(t);t=setTimeout(snap,350);};})();
function histBadge(){var b=$("#un");if(b)b.textContent="歷史 "+(UN.i+1)+"/"+UN.s.length;}
function restore(i){if(i<0||i>=UN.s.length)return;UN.i=i;ed().innerHTML=UN.s[i];
caretEnd();clearMarks();stats();lay();ttl();histBadge();renderHist();}
function doUndo(){if(UN.i<=0){toast("已到最舊一步","warn");return;}
restore(UN.i-1);toast("復原 → 第 "+(UN.i+1)+" 步","ok");}
function doRedo(){if(UN.i>=UN.s.length-1){toast("沒有可重做","warn");return;}
restore(UN.i+1);toast("重做 → 第 "+(UN.i+1)+" 步","ok");}
function ex(c,v){rs();snap();
try{document.execCommand("styleWithCSS",false,true);}catch(x){}
try{document.execCommand(c,false,v===undefined?null:v);}catch(x){}
snap();af();}
function ins(h){rs();snap();document.execCommand("insertHTML",false,h);snap();af();}
function curPt(){var a=anc();if(!a)return 11;
return Math.round(parseFloat(getComputedStyle(a).fontSize)*0.75);}
function setSize(pt){rs();var r=curRange();
if((!r||r.collapsed)&&SR&&!SR.collapsed){setRange(SR);r=SR;}
if(!r||r.collapsed){var a=anc();
var b=a?(a.closest("p,h1,h2,h3,li,blockquote,pre")||a):null;
if(b&&b!==ed()&&b.nodeType===1){snap();b.style.fontSize=pt+"pt";snap();af();
toast("已套用到目前段落 "+pt+" pt","ok");return;}
toast("請先選取文字，或把游標放在段落內","warn");return;}
snap();
try{var f=r.extractContents();var sp=document.createElement("span");
sp.style.fontSize=pt+"pt";sp.appendChild(f);r.insertNode(sp);
var nr=document.createRange();nr.selectNodeContents(sp);setRange(nr);}
catch(e){rs();document.execCommand("fontSize",false,"7");
var fs=ed().querySelectorAll('font[size="7"]');
for(var i=0;i<fs.length;i++){var s2=document.createElement("span");
s2.style.fontSize=pt+"pt";
while(fs[i].firstChild)s2.appendChild(fs[i].firstChild);
fs[i].parentNode.replaceChild(s2,fs[i]);}}
snap();af();var bx=$("#fsz");if(bx)bx.value=pt;
toast("字級 "+pt+" pt","ok");}
function nc(c){if(!c)return "";var m=c.match(/\d+/g);
if(!m||m.length<3)return "";
if(m.length>3&&parseFloat(m[3])===0)return "";
var o="#";for(var i=0;i<3;i++){var h=(+m[i]).toString(16);
o+=h.length<2?"0"+h:h;}return o;}
function inR(n,r){var nr=document.createRange();nr.selectNodeContents(n);
return nr.compareBoundaryPoints(Range.END_TO_START,r)<=0&&
nr.compareBoundaryPoints(Range.START_TO_END,r)>=0;}
function hlAll(c){var s=getSelection();
if(!s.rangeCount||!inEd())return false;
var r=s.getRangeAt(0);
var w=document.createTreeWalker(ed(),NodeFilter.SHOW_TEXT,null),any=false;
while(w.nextNode()){var n=w.currentNode;
if(!n.nodeValue.trim()||!inR(n,r))continue;any=true;
var b="",q=n.parentElement;
while(q&&q!==ed()){b=nc(getComputedStyle(q).backgroundColor);if(b)break;q=q.parentElement;}
if(b!==c)return false;}
return any;}
function clearHL(){if(!sel()){toast("請先選取要清除的文字","warn");return;}
ex("hiliteColor","transparent");toast("已清除重點","ok");}
function hl(c){if(!sel()){toast("請先選取文字再劃重點","warn");return;}
if(!c){clearHL();return;}
if(hlAll(c)){ex("hiliteColor","transparent");toast("整段已是此色 → 已清除","ok");return;}
ex("hiliteColor",c);S.hl=c;ss("hl",c);paintLetters();
toast("已劃重點（整段）"+c,"ok");}
function frameToggle(){if(!sel()){toast("請先選取要加框的文字","warn");return;}
snap();var a=anc(),f=a?a.closest(".framed"):null;
if(f){var p=f.parentNode;while(f.firstChild)p.insertBefore(f.firstChild,f);
p.removeChild(f);p.normalize();toast("已取消框","ok");}
else{var r=curRange()||SR;var sp=document.createElement("span");
sp.className="framed";sp.style.borderColor=S.frc;
try{r.surroundContents(sp);}
catch(e){var fg=r.extractContents();sp.appendChild(fg);r.insertNode(sp);}
var nr=document.createRange();nr.selectNodeContents(sp);setRange(nr);
toast("已加框","ok");}
snap();af();}
function paintLetters(){
var m=[["#hbar",S.hl],["#fbar",S.fc],["#frbar",S.frc],["#bh",S.hl]];
for(var i=0;i<m.length;i++){var e=$(m[i][0]);if(e)e.style.background=m[i][1];}
var h=$("#hletter");if(h){h.style.background=S.hl;h.style.color="#1a1f2c";}
var f=$("#fletter");if(f)f.style.color=S.fc;
var r=$("#frletter");if(r)r.style.borderColor=S.frc;
var b=$("#ba");if(b)b.style.color=S.fc;
var hb=$("#hb");if(hb)hb.style.borderColor=S.hl;}
function txt(){var c=ed().cloneNode(true);var d=document.createElement("div");
d.appendChild(c);
var b=d.querySelectorAll("p,h1,h2,h3,li,blockquote,pre,tr,div");
for(var i=0;i<b.length;i++)b[i].appendChild(document.createTextNode("\n"));
return d.textContent.replace(/\n{3,}/g,"\n\n").trim();}
function wd(s){return (s.match(/[\u4e00-\u9fff]/g)||[]).length+
(s.match(/[A-Za-z]+|[0-9]+/g)||[]).length;}
function af(){S.dirty=true;clearMarks();stats();lay();ttl();snapSoon();}
function stats(){var t=txt();
var cj=(t.match(/[\u4e00-\u9fff]/g)||[]).length;
var la=(t.match(/[A-Za-z]+|[0-9]+/g)||[]).length;
var w=$("#wc");if(w){w.textContent=(cj+la)+" 字";
w.title="中文 "+cj+" 字 · 英數 "+la+" 詞";}
var s=sel(),si=$("#si");
if(si){si.hidden=!s.trim();if(s.trim())si.textContent="選取 "+wd(s);}
var mc=$("#mc");
if(mc)mc.textContent="模組 "+S.mods.filter(function(m){return m.enabled;}).length;}
function lay(){var z=S.z;
var w=parseFloat(getComputedStyle(document.body).getPropertyValue("--pw"))||820;
$("#sl").style.width=w+"px";$("#sl").style.transform="scale("+z+")";
$("#sz").style.width=(w*z)+"px";
$("#sz").style.height=($("#pg").offsetHeight*z)+"px";
var p=$("#pgi");if(p)p.textContent=Math.round(z*100)+"%";
var c=$$("[data-zoom]");
for(var i=0;i<c.length;i++)
c[i].classList.toggle("on",Math.abs(+c[i].getAttribute("data-zoom")-z)<0.001);}
function setZoom(v,q){S.z=Math.max(.4,Math.min(3,Math.round(v*100)/100));
ss("zoom",S.z);lay();if(!q)toast("縮放 "+Math.round(S.z*100)+"%","ok");}
function ttl(){var n=$("#ti").value||"未命名文件";
document.title=(S.dirty?"● ":"")+n+" — InkWord";
$("#fp").textContent=S.path?S.path.split("/").pop():"未綁定";}
var DOCCSS="body{font-family:Calibri,'Noto Sans TC',sans-serif;font-size:11pt;line-height:1.6;max-width:780px;margin:40px auto;padding:0 24px;color:#1a1f2c}h1{font-size:23pt;color:#16266e}h2{font-size:15pt;color:#22399a}blockquote{border-left:4px solid #3d5ef0;background:#f2f5ff;padding:10px 15px}pre{background:#0b1226;color:#d6e2ff;padding:12px;font-family:Consolas,monospace;white-space:pre-wrap}table{border-collapse:collapse;width:100%}td{border:1px solid #cdd5e8;padding:7px 11px}img{max-width:100%}.framed{border:1.6px solid currentColor;border-radius:4px;padding:0 3px}";
function ser(){var extra=(window.IW&&IW.exportCSS)?IW.exportCSS():"";
return '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="UTF-8"><title>'+
esc($("#ti").value)+"</title><style>"+DOCCSS+extra+"</style></head><body>"+
ed().innerHTML+"</body></html>";}
function pushRec(p){S.rec=S.rec.filter(function(x){return x!==p;});
S.rec.unshift(p);S.rec=S.rec.slice(0,12);ss("rec",S.rec);renderRec();}
function loadDoc(html,title,path){snap();ed().innerHTML=html;
$("#ti").value=title;S.path=path||null;S.dirty=false;snap();caretEnd();
clearMarks();ttl();stats();lay();}
function openPath(p){return iv("read_text",{path:p}).then(function(s){
var html;
if(/\.(txt|md)$/i.test(p))html="<p>"+esc(s).replace(/\n/g,"<br>")+"</p>";
else{var m=s.match(/<body[^>]*>([\s\S]*?)<\/body>/i);html=m?m[1]:s;}
loadDoc(html,p.split("/").pop().replace(/\.[^.]+$/,""),p);
pushRec(p);closeHome();toast("已開啟 "+p.split("/").pop(),"ok");});}
function doOpen(){if(!N){toast("需要原生環境","warn");return;}
dg.open({multiple:false,filters:[{name:"文件",extensions:["html","htm","txt","md"]}]})
.then(function(p){if(p)return openPath(p);})
.catch(function(e){toast("開啟失敗："+e,"err");});}
function doSave(as){if(!N){toast("需要原生環境","warn");return Promise.resolve();}
var q=(!S.path||as)?dg.save({defaultPath:($("#ti").value||"document")+".html",
filters:[{name:"HTML",extensions:["html"]}]}):Promise.resolve(S.path);
return q.then(function(p){if(!p)return;
return iv("write_text",{path:p,data:ser()}).then(function(){
S.path=p;S.dirty=false;S.left=S.as.sec;pushRec(p);ttl();tSave();
toast("已儲存 "+p.split("/").pop(),"ok");});})
.catch(function(e){toast("儲存失敗："+e,"err");});}
function doExport(kind){if(!N){toast("需要原生環境","warn");return;}
var ext=kind==="txt"?"txt":"html";
dg.save({defaultPath:($("#ti").value||"document")+"."+ext,
filters:[{name:ext.toUpperCase(),extensions:[ext]}]})
.then(function(p){if(!p)return;
return iv("write_text",{path:p,data:kind==="txt"?txt():ser()})
.then(function(){toast("已匯出 "+ext.toUpperCase(),"ok");});})
.catch(function(e){toast("匯出失敗："+e,"err");});}
function doPrint(){toast("開啟系統列印對話框","ok");
setTimeout(function(){window.print();},80);}
function autoBk(){iv("modules_path",{}).then(function(d){
var p=d.replace(/modules$/,"")+"autosave.html";
return iv("write_text",{path:p,data:ser()}).then(function(){
S.dirty=false;ttl();var c=$("#ac");c.classList.add("flash");
setTimeout(function(){c.classList.remove("flash");},900);
toast("已自動備份 "+stamp(Date.now()),"ok");});}).catch(function(){});}
/* InkWord core 2/3 · 完成代碼 #116 */
var DOCS=gg("docs2",null);
function tFind(k){for(var i=0;i<DOCS.length;i++)if(DOCS[i].k===k)return DOCS[i];return null;}
function tSave(){if(!DOCS)return;var d=tFind(S.curK);if(!d)return;
d.html=ed().innerHTML;d.title=$("#ti").value;d.path=S.path;ss("docs2",DOCS);}
function tRender(){var b=$("#docbar");if(!b)return;var h="";
for(var i=0;i<DOCS.length;i++){var d=DOCS[i];
h+='<button class="dtab'+(d.k===S.curK?" on":"")+'" data-tabk="'+d.k+'">'+
esc(d.title||"未命名")+'<span class="dx" data-xk="'+d.k+'">✕</span></button>';}
h+='<button class="dtab add" data-c="tnew">＋ 新分頁</button>';b.innerHTML=h;}
function tSwitch(k){if(k===S.curK)return;tSave();S.curK=k;ss("curK",k);
var d=tFind(k);if(d)loadDoc(d.html,d.title,d.path);tRender();}
function tClose(k){var i=-1;
for(var j=0;j<DOCS.length;j++)if(DOCS[j].k===k)i=j;
if(i<0)return;
if(DOCS.length===1){DOCS[0]={k:"d"+Date.now().toString(36),title:"未命名文件",
html:"<h1>未命名文件</h1><p><br></p>",path:null};
S.curK=DOCS[0].k;loadDoc(DOCS[0].html,DOCS[0].title,null);
ss("docs2",DOCS);ss("curK",S.curK);tRender();toast("已清空為新文件","ok");return;}
DOCS.splice(i,1);ss("docs2",DOCS);
if(S.curK===k){S.curK=DOCS[Math.max(0,i-1)].k;ss("curK",S.curK);
var d=tFind(S.curK);loadDoc(d.html,d.title,d.path);}
tRender();toast("分頁已關閉","ok");}
function tNewWith(t){tSave();var k="d"+Date.now().toString(36);
DOCS.push({k:k,title:t.n,html:t.h,path:null});
ss("docs2",DOCS);S.curK=k;ss("curK",k);
loadDoc(t.h,t.n,null);tRender();closeHome();
$("#mo-tpl").classList.remove("on");toast("已開新分頁："+t.n,"ok");}
function tplCard(t,attr){return '<button class="th" '+attr+'="'+esc(t.id)+'">'+
'<div class="tp"><div class="mi">'+t.h+"</div></div>"+
'<div class="tm"><b>'+esc(t.n)+"</b><small>"+esc(t.d||"自訂")+"</small></div></button>";}
function renderTh(){var b=$("#th");if(!b)return;var a=allTpl(),h="";
for(var i=0;i<a.length;i++)h+=tplCard(a[i],"data-tpl");
b.innerHTML=h;}
function renderTplPicker(){var b=$("#tplg");if(!b)return;var a=allTpl(),h="";
for(var i=0;i<a.length;i++)h+=tplCard(a[i],"data-ntpl");
b.innerHTML=h;}
function renderRec(){var b=$("#rc");if(!b)return;
if(!S.rec.length){b.innerHTML='<div class="hint" style="padding:18px">還沒有開啟過的檔案</div>';return;}
var h="";
for(var i=0;i<S.rec.length;i++){var p=S.rec[i];
h+='<div class="mr"><div class="i" data-rec="'+esc(p)+'" style="cursor:pointer"><b>'+
esc(p.split("/").pop())+"</b><small>"+esc(p)+"</small></div>"+
'<button class="mb" data-rec="'+esc(p)+'">開啟</button></div>';}
b.innerHTML=h;}
function host(m){return{id:m.manifest.id,platform:S.plat,
doc:{getHTML:function(){return ed().innerHTML;},
setHTML:function(h){snap();ed().innerHTML=h;snap();af();},
getText:txt,getSelection:sel,insert:ins,exec:ex,
getTitle:function(){return $("#ti").value;},
setTitle:function(t){$("#ti").value=t;ttl();}},
ui:{toast:toast,ribbon:function(l,i2,fn){
var k="m"+Math.random().toString(36).slice(2,7);
S.mc[k]={l:l,f:fn};renderMR();return k;}},
fs:{read:function(p){return iv("read_text",{path:p});},
write:function(p,d){return iv("write_text",{path:p,data:d});},
pickOpen:function(o){return dg?dg.open(o||{}):Promise.resolve(null);},
pickSave:function(o){return dg?dg.save(o||{}):Promise.resolve(null);}},
store:{get:function(k,d){return gg("M_"+m.manifest.id+"_"+k,d);},
set:function(k,v){ss("M_"+m.manifest.id+"_"+k,v);}},
sidecar:{start:function(b,a,c){return iv("sidecar_start",
{id:m.manifest.id,bin:b,args:a||[],cwd:c||m.dir});},
write:function(d){return iv("sidecar_write",{id:m.manifest.id,data:d});},
stop:function(){return iv("sidecar_stop",{id:m.manifest.id});},
onStdout:function(f){return ls("sidecar://stdout/"+m.manifest.id,
function(e){f(e.payload);});},
onStderr:function(f){return ls("sidecar://stderr/"+m.manifest.id,
function(e){f(e.payload);});}}};}
function renderMR(){var b=$("#mr");if(!b)return;
var ks=Object.keys(S.mc),h="";
if(!ks.length)h='<span class="hint" style="padding:0 8px">尚未安裝 JS 模組 → 按「外掛商店」</span>';
for(var i=0;i<ks.length;i++)
h+='<button class="b hot" data-mc="'+ks[i]+'">'+ic("plug")+esc(S.mc[ks[i]].l)+"</button>";
h+='<div class="sep"></div><button class="b" data-c="store">'+ic("plug")+"外掛商店</button>";
b.innerHTML=h;}
function renderML(){var b=$("#ml");if(!b)return;
if(!S.mods.length){b.innerHTML='<div class="hint" style="padding:18px">尚無已安裝模組。到「外掛商店」選一個安裝。</div>';return;}
var h="";
for(var i=0;i<S.mods.length;i++){var m=S.mods[i];
var sc=(m.manifest.kind||m.manifest.type)==="sidecar";
h+='<div class="mr"><div class="i"><b>'+esc(m.manifest.name)+
'<span class="tag '+(sc?"sc":"")+'">'+(sc?"B 側車":"A JS")+"</span>"+
(m.enabled?"":'<span class="tag off">停用</span>')+"</b><small>"+
esc(m.manifest.id)+" · v"+esc(m.manifest.version||"0")+"</small></div>";
if(sc)h+='<button class="mb" data-ss="'+esc(m.manifest.id)+'">啟動</button>'+
'<button class="mb" data-sp="'+esc(m.manifest.id)+'">停止</button>';
h+='<input type="checkbox" class="sw" data-mt="'+esc(m.manifest.id)+'"'+
(m.enabled?" checked":"")+">"+
'<button class="mb dg" data-md="'+esc(m.manifest.id)+'">移除</button></div>';}
b.innerHTML=h;}
function loadOne(m){return iv("read_text",{path:m.dir+"/"+(m.manifest.entry||"index.js")})
.then(function(code){
var bu=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
return import(bu);})
.then(function(o){if(o&&typeof o.activate==="function")return o.activate(host(m));})
.catch(function(e){toast("模組 "+m.manifest.name+" 失敗："+e.message,"err");});}
function loadMods(){if(!N){S.mods=[];renderML();renderMR();stats();return Promise.resolve();}
return iv("list_modules",{}).then(function(l){
S.mods=l;S.mc={};renderML();renderMR();stats();
var jobs=[];
for(var i=0;i<l.length;i++){var m=l[i];
if(m.enabled&&(m.manifest.kind||m.manifest.type)==="js")jobs.push(loadOne(m));}
return Promise.all(jobs);})
.catch(function(e){toast("讀取模組失敗："+e,"err");});}
function slog(s){var e=$("#lg");if(!e)return;
if(e.textContent.indexOf("尚無")>=0)e.textContent="";
e.textContent+=s+"\n";e.scrollTop=e.scrollHeight;}
function startSC(id){var m=null;
for(var i=0;i<S.mods.length;i++)if(S.mods[i].manifest.id===id)m=S.mods[i];
if(!m)return;
var b=m.manifest.bin[S.plat];
if(!b){toast("沒有 "+S.plat+" 的執行檔","err");return;}
ls("sidecar://stdout/"+id,function(e){slog("["+id+"] "+e.payload);});
ls("sidecar://stderr/"+id,function(e){slog("["+id+"!] "+e.payload);});
iv("sidecar_start",{id:id,bin:m.dir+"/"+b,args:[],cwd:m.dir})
.then(function(p){slog("["+id+"] 已啟動 pid="+p);toast("側車已啟動","ok");})
.catch(function(e){toast("啟動失敗："+e,"err");});}
var pend=null;
function showPerm(mf,src){pend=src;
var ps=mf.permissions||[],pm="";
for(var i=0;i<ps.length;i++)pm+="<li>"+esc(ps[i])+"</li>";
if(!pm)pm="<li>（未宣告權限）</li>";
$("#pb").innerHTML='<p class="note '+((mf.type||mf.kind)==="sidecar"?"warn":"")+'"><b>'+
esc(mf.name)+"</b> · "+esc(mf.id)+"<br>類型："+
((mf.type||mf.kind)==="sidecar"?"B 原生側車":"A JS（應用內執行）")+"<br>"+
esc(mf.description||"")+"<br><small>"+esc(src)+"</small></p>"+
'<b style="font-size:12.5px">宣告的權限</b>'+
'<ul style="padding-left:22px;font-size:12.5px;color:var(--t2);margin-top:6px">'+
pm+"</ul>";
$("#mo-perm").classList.add("on");}
function installFrom(src){if(!N){toast("需要原生環境","warn");return;}
src=(src||"").trim().replace(/\/+$/,"");
if(!src){toast("請先填模組資料夾路徑","warn");return;}
iv("read_text",{path:src+"/manifest.json"})
.then(function(r){showPerm(JSON.parse(r),src);})
.catch(function(){toast("讀不到 "+src+"/manifest.json","err");});}
function pickFolder(){if(!N){toast("需要原生環境","warn");return;}
dg.open({directory:true,title:"選擇模組資料夾（含 manifest.json）"})
.then(function(p){if(!p){toast("已取消；可在商店清單直接選一個安裝","warn");return;}
installFrom(p);})
.catch(function(){toast("資料夾對話框不可用，請用路徑欄","warn");});}
function installCatalog(id){
iv("modules_path",{}).then(function(mp){
var m=mp.match(/^(\/home\/[^\/]+|\/Users\/[^\/]+)/);
var home=m?m[1]:"",cands=[];
if(home){cands.push(home+"/inkword/modules/"+id);
cands.push(home+"/下載/inkword/modules/"+id);}
function tryAt(i){
if(i>=cands.length){toast("找不到本機資料夾，請選資料夾","warn");pickFolder();return;}
iv("read_text",{path:cands[i]+"/manifest.json"})
.then(function(){installFrom(cands[i]);})
.catch(function(){tryAt(i+1);});}
tryAt(0);}).catch(function(){pickFolder();});}
var F={h:[],i:-1,cs:false};
function clearMarks(){var m=ed().querySelectorAll("mark.f");
for(var i=0;i<m.length;i++){var p=m[i].parentNode;
while(m[i].firstChild)p.insertBefore(m[i].firstChild,m[i]);
p.removeChild(m[i]);p.normalize();}
F.h=[];F.i=-1;var f=$("#fc");if(f)f.textContent="0 / 0";}
function runFind(keep){clearMarks();var q=$("#fi").value;if(!q)return;
var re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),F.cs?"g":"gi");
var w=document.createTreeWalker(ed(),NodeFilter.SHOW_TEXT,null),ns=[];
while(w.nextNode())ns.push(w.currentNode);
for(var i=0;i<ns.length;i++){var n=ns[i];
if(n.parentElement.closest(".pb"))continue;
var t=n.nodeValue;re.lastIndex=0;
if(!re.test(t))continue;re.lastIndex=0;
var f=document.createDocumentFragment(),last=0,m;
while((m=re.exec(t))){
if(m.index>last)f.appendChild(document.createTextNode(t.slice(last,m.index)));
var mk=document.createElement("mark");mk.className="f";mk.textContent=m[0];
f.appendChild(mk);F.h.push(mk);last=m.index+m[0].length;
if(!m[0].length)re.lastIndex++;}
if(last<t.length)f.appendChild(document.createTextNode(t.slice(last)));
n.parentNode.replaceChild(f,n);}
F.i=F.h.length?(keep?Math.max(0,Math.min(F.i,F.h.length-1)):0):-1;
paintFind(true);}
function paintFind(sc){
for(var i=0;i<F.h.length;i++)F.h[i].classList.toggle("cur",i===F.i);
$("#fc").textContent=(F.h.length?F.i+1:0)+" / "+F.h.length;
if(sc&&F.i>=0)F.h[F.i].scrollIntoView({block:"center",behavior:"smooth"});}
function stepFind(d){if(!F.h.length)return;
F.i=(F.i+d+F.h.length)%F.h.length;paintFind(true);}
function repOne(){if(F.i<0)return;snap();
F.h[F.i].parentNode.replaceChild(
document.createTextNode($("#ri").value),F.h[F.i]);
snap();af();runFind(true);}
function openFind(){$("#fd").hidden=false;var s=sel();
if(s&&s.length<60)$("#fi").value=s;$("#fi").focus();runFind();}
function closeFind(){clearMarks();$("#fd").hidden=true;}
function pp(build,anchor,w){var p=$("#pp");
p.hidden=false;p.innerHTML="";p.style.width=w+"px";build(p);
var r=(anchor||$("#tb")).getBoundingClientRect();
p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+"px";
var t=r.bottom+6;
if(t+p.offsetHeight>innerHeight-8)t=Math.max(chromeBottom()+6,r.top-p.offsetHeight-6);
p.style.top=t+"px";}
function closePP(){var p=$("#pp");p.hidden=true;p.innerHTML="";}
var HP={timer:null};
function openPal(k,btn){var p=$("#hpal");
var cs=k==="hl"?HL:(k==="fc"?FC:FRC);
var title=k==="hl"?"劃重點顏色":(k==="fc"?"字型顏色":"框線顏色");
var h='<div class="pt">'+title+'</div><div class="sws">';
if(k==="hl")h+='<button class="swb" data-pc="" style="background:linear-gradient(45deg,#fff 44%,#ff3b30 44%,#ff3b30 56%,#fff 56%)"></button>';
for(var i=0;i<cs.length;i++)
h+='<button class="swb" data-pc="'+cs[i]+'" style="background:'+cs[i]+'"></button>';
p.innerHTML=h+"</div>";p.classList.add("on");
var r=btn.getBoundingClientRect();
p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+"px";
p.style.top=(r.bottom+6)+"px";
p.onclick=function(e){var b=e.target.closest("[data-pc]");if(!b)return;
var c=b.getAttribute("data-pc");
if(k==="hl"){if(!c)clearHL();
else{S.hl=c;ss("hl",c);paintLetters();if(sel())hl(c);}}
else if(k==="fc"){S.fc=c||"#0f1728";ss("fc",S.fc);paintLetters();
if(sel())ex("foreColor",S.fc);}
else{S.frc=c||"#3d5ef0";ss("frc",S.frc);paintLetters();
var a=anc(),f=a?a.closest(".framed"):null;
if(f)f.style.borderColor=S.frc;else if(sel())frameToggle();}
hidePal();};}
function hidePal(){var p=$("#hpal");if(p)p.classList.remove("on");}
function palHideSoon(){clearTimeout(HP.timer);HP.timer=setTimeout(hidePal,280);}
function bubHTML(){return '<button data-c="bold"><b>B</b></button>'+
'<button data-c="italic"><b style="font-style:italic">I</b></button>'+
'<button data-c="underline"><b style="text-decoration:underline">U</b></button>'+
'<span class="bsp"></span>'+
'<button data-c="hl"><span id="bh" style="padding:0 3px;border-radius:2px;font:700 13px Georgia,serif">H</span></button>'+
'<button data-c="forecolor"><span id="ba" style="font:700 13px Georgia,serif;border-bottom:2px solid currentColor">A</span></button>'+
'<button data-c="frame">'+ic("frame")+'框</button><span class="bsp"></span>'+
'<button data-c="fup">'+ic("plus")+'字</button>'+
'<button data-c="fdown">'+ic("minus")+'字</button>'+
'<button data-c="clear">'+ic("eraser")+'清</button>'+
'<button data-c="link">'+ic("link")+'連結</button>';}
function chromeBottom(){var r=$("#rb");
return r?r.getBoundingClientRect().bottom:96;}
function showBub(x,y){var b=$("#bub");b.classList.add("on");
b.style.left=Math.max(8,Math.min(x-b.offsetWidth/2,innerWidth-b.offsetWidth-8))+"px";
b.style.top=Math.max(chromeBottom()+6,y-b.offsetHeight-10)+"px";paintLetters();}
function hideBub(){var b=$("#bub");if(b)b.classList.remove("on");}
function bubFromSel(){var s=getSelection();
if(!s.rangeCount||s.isCollapsed||!inEd()){hideBub();return;}
var r=s.getRangeAt(0).getBoundingClientRect();
if(!r.width&&!r.height){hideBub();return;}
showBub(r.left+r.width/2,r.top);}
function tableAt(){var a=anc();return a?a.closest("table"):null;}
function cellEdge(td,back){var s=getSelection();
if(!s.rangeCount||!s.isCollapsed)return false;
var r=s.getRangeAt(0),cr=document.createRange();
cr.selectNodeContents(td);cr.collapse(back);
return r.compareBoundaryPoints(Range.START_TO_START,cr)===0;}
function delTable(t){var empty=!t.textContent.trim();
if(!empty&&!window.confirm("表格內有內容，確定刪除整個表格？"))return;
snap();t.parentNode.removeChild(t);snap();af();
toast(empty?"已刪除空白表格":"已刪除表格","ok");}
function tableEdgeDelete(e){var a=anc();if(!a)return false;
var td=a.closest("td,th");if(!td)return false;
var t=td.closest("table");if(!t)return false;
var fr=t.rows[0].cells[0],lr=t.rows[t.rows.length-1];
var lc=lr.cells[lr.cells.length-1],back=e.key==="Backspace";
var at=back?(td===fr&&cellEdge(fr,true)):(td===lc&&cellEdge(lc,false));
if(!at)return false;
e.preventDefault();delTable(t);return true;}
function tblOp(op){var t=tableAt();
if(!t){toast("游標不在表格內","warn");return;}
snap();
if(op==="rowadd"){var r=t.insertRow(-1);
for(var i=0;i<t.rows[0].cells.length;i++)r.insertCell().innerHTML="<br>";}
else if(op==="rowdel"){var a=anc(),tr=a?a.closest("tr"):null;
if(!tr)return;
if(t.rows.length<=1){delTable(t);return;}
tr.parentNode.removeChild(tr);}
else if(op==="coladd"){for(var j=0;j<t.rows.length;j++)
t.rows[j].insertCell().innerHTML="<br>";}
else if(op==="coldel"){var a2=anc(),td=a2?a2.closest("td,th"):null;
if(!td)return;var idx=td.cellIndex;
if(t.rows[0].cells.length<=1){delTable(t);return;}
for(var k=0;k<t.rows.length;k++)
if(t.rows[k].cells[idx])t.rows[k].deleteCell(idx);}
else if(op==="hd")t.classList.toggle("hd");
else if(op==="zb")t.classList.toggle("zb");
snap();af();toast("表格已更新","ok");}
function num(c){var t=(c||"").replace(/[^0-9.\-]/g,"");
if(!t)return null;var v=parseFloat(t);return isNaN(v)?null:v;}
function chartFromTable(kind){var t=tableAt();
if(!t){toast("游標放在表格內再做圖表","warn");return;}
var rows=[];
for(var i=0;i<t.rows.length;i++){var cs=[];
for(var j=0;j<t.rows[i].cells.length;j++)
cs.push(t.rows[i].cells[j].textContent.trim());
rows.push(cs);}
if(rows.length<2){toast("表格需要標題列＋資料列","warn");return;}
var head=rows[0];
var data=rows.slice(1).filter(function(r){
for(var j=1;j<r.length;j++)if(num(r[j])!==null)return true;return false;});
if(!data.length){toast("表格沒有數值資料","warn");return;}
var cols=[];
for(var c2=1;c2<head.length;c2++){var any=false;
for(var d2=0;d2<data.length;d2++)if(num(data[d2][c2])!==null)any=true;
if(any)cols.push(c2);}
if(!cols.length){toast("找不到數值欄","warn");return;}
var labels=data.map(function(r){return r[0]||"";});
var series=cols.map(function(ci){return{name:head[ci]||("欄"+ci),
vals:data.map(function(r){return num(r[ci])||0;})};});
var P=["#3d5ef0","#ff2fb3","#00c8e0","#9ef01a","#ffb020","#8b3dff"];
var W=560,H=300,PL=40,PB=40,PT=30,mx=1;
series.forEach(function(se){se.vals.forEach(function(v){if(v>mx)mx=v;});});
var g='<svg viewBox="0 0 '+W+" "+H+'" style="width:100%;max-width:600px;display:block;margin:10px auto;font-family:sans-serif">';
var lx=PL;
series.forEach(function(se,si){
g+='<rect x="'+lx+'" y="8" width="10" height="10" rx="2" fill="'+P[si%6]+'"/>';
g+='<text x="'+(lx+14)+'" y="17" font-size="11" fill="#4a5674">'+esc(se.name)+"</text>";
lx+=14+se.name.length*12+18;});
if(kind==="pie"){var s0=series[0],tot=0;
s0.vals.forEach(function(v){tot+=v;});if(!tot)tot=1;
var ang=-Math.PI/2,cx=W/2,cy=(H+PT)/2,r0=Math.min(W,H-PT-PB)/2-6;
for(var pi=0;pi<s0.vals.length;pi++){
var a2=ang+s0.vals[pi]/tot*2*Math.PI;
var x1=cx+r0*Math.cos(ang),y1=cy+r0*Math.sin(ang);
var x2=cx+r0*Math.cos(a2),y2=cy+r0*Math.sin(a2);
var lg=s0.vals[pi]/tot>0.5?1:0;
g+='<path d="M'+cx+","+cy+" L"+x1.toFixed(1)+","+y1.toFixed(1)+
" A"+r0+","+r0+" 0 "+lg+" 1 "+x2.toFixed(1)+","+y2.toFixed(1)+
' Z" fill="'+P[pi%6]+'"/>';
var mid=(ang+a2)/2;
g+='<text x="'+(cx+r0*0.65*Math.cos(mid)).toFixed(1)+'" y="'+
(cy+r0*0.65*Math.sin(mid)).toFixed(1)+
'" font-size="10" text-anchor="middle" fill="#fff">'+
esc(labels[pi].slice(0,5))+"</text>";
ang=a2;}}
else{var iw=W-PL-10,ih=H-PT-PB,gw=iw/labels.length;
for(var li=0;li<labels.length;li++)
g+='<text x="'+(PL+li*gw+gw/2).toFixed(1)+'" y="'+(H-PB+16)+
'" font-size="10.5" text-anchor="middle" fill="#4a5674">'+
esc(labels[li].slice(0,6))+"</text>";
g+='<line x1="'+PL+'" y1="'+(H-PB)+'" x2="'+(W-10)+'" y2="'+(H-PB)+
'" stroke="#b7c2de"/>';
if(kind==="bar"){var bw=gw/series.length*0.7;
series.forEach(function(se,si){se.vals.forEach(function(v,vi){
var hh=v/mx*ih,x=PL+vi*gw+gw*0.15+si*bw;
g+='<rect x="'+x.toFixed(1)+'" y="'+(H-PB-hh).toFixed(1)+
'" width="'+(bw*0.9).toFixed(1)+'" height="'+hh.toFixed(1)+
'" rx="3" fill="'+P[si%6]+'"/>';
g+='<text x="'+(x+bw*0.45).toFixed(1)+'" y="'+(H-PB-hh-4).toFixed(1)+
'" font-size="9.5" text-anchor="middle" fill="#4a5674">'+v+"</text>";});});}
else{series.forEach(function(se,si){
var pts=se.vals.map(function(v,vi){return[PL+vi*gw+gw/2,H-PB-v/mx*ih];});
for(var k2=1;k2<pts.length;k2++)
g+='<line x1="'+pts[k2-1][0].toFixed(1)+'" y1="'+pts[k2-1][1].toFixed(1)+
'" x2="'+pts[k2][0].toFixed(1)+'" y2="'+pts[k2][1].toFixed(1)+
'" stroke="'+P[si%6]+'" stroke-width="2.5"/>';
pts.forEach(function(pt,vi){
g+='<circle cx="'+pt[0].toFixed(1)+'" cy="'+pt[1].toFixed(1)+
'" r="4.5" fill="'+P[si%6]+'"/>';
g+='<text x="'+pt[0].toFixed(1)+'" y="'+(pt[1]-8).toFixed(1)+
'" font-size="9.5" text-anchor="middle" fill="#4a5674">'+
se.vals[vi]+"</text>";});});}}
g+="</svg>";snap();
var fig=document.createElement("figure");
fig.innerHTML=g+"<figcaption>"+esc(head[0])+" · "+
series.map(function(x){return x.name;}).join("／")+"</figcaption>";
t.parentNode.insertBefore(fig,t.nextSibling);
var nr=document.createRange();nr.setStartAfter(fig);nr.collapse(true);
setRange(nr);snap();af();
toast("圖表已插在表格後（"+series.length+" 數列）","ok");}
function curImg(){var a=anc();
if(a&&a.tagName==="IMG")return a;
var f=a?a.closest("img"):null;if(f)return f;
var s=getSelection();
if(s.rangeCount){var n=s.getRangeAt(0).commonAncestorContainer;
var el=n.nodeType===3?n.parentElement:n;
return el.closest?el.closest("img"):null;}
return null;}
function needImg(){var im=curImg();
if(!im)toast("請先點一下文件裡的圖片","warn");return im;}
function cmts(){return gg("cmts",[]);}
function renderCmts(){var b=$("#cmtlist");if(!b)return;
var list=cmts().filter(function(c){return c.k===S.curK;});
if(!list.length){b.innerHTML='<p class="hint">這份文件還沒有註解。選取文字→「註解」。</p>';return;}
var h="";
for(var i=0;i<list.length;i++){var c=list[i];
h+='<div class="crow"><div class="cq"><b>'+esc(c.text)+"</b><small>"+
esc(c.quote.slice(0,40))+" · "+esc(stamp(c.ts).slice(11))+"</small></div>"+
'<button class="mb" data-cjump="'+c.id+'">跳到</button>'+
'<button class="mb dg" data-cdel="'+c.id+'">刪除</button></div>';}
b.innerHTML=h;}
function addComment(){var a0=anc(),c0=a0?a0.closest(".cmt"):null;
var text=window.prompt("註解內容（留空＝刪除選取處註解）","");
if(text===null)return;
if(text===""){if(!c0){toast("選取處沒有註解可刪除","warn");return;}
var cid=c0.getAttribute("data-cid");
ss("cmts",cmts().filter(function(x){return x.id!==cid;}));
var p0=c0.parentNode;
while(c0.firstChild)p0.insertBefore(c0.firstChild,c0);
p0.removeChild(c0);p0.normalize();
snap();af();renderCmts();toast("註解已刪除","ok");return;}
var r=curRange();if((!r||r.collapsed)&&SR)r=SR;
if(!r||r.collapsed){toast("請先選取要註解的文字","warn");return;}
snap();var id="c"+Date.now().toString(36);
var sp=document.createElement("span");
sp.className="cmt";sp.setAttribute("data-cid",id);
try{r.surroundContents(sp);}
catch(e){var fg=r.extractContents();sp.appendChild(fg);r.insertNode(sp);}
var list=cmts();
list.push({id:id,k:S.curK,quote:r.toString(),text:text,ts:Date.now()});
ss("cmts",list);snap();af();renderCmts();toast("已新增註解","ok");}
function renderHist(){var b=$("#hist");if(!b)return;var h="";
for(var i=UN.s.length-1;i>=0;i--){
var t=UN.s[i].replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
h+='<div class="trow"><b style="font:11px var(--m);color:var(--p)">#'+(i+1)+
'</b><span class="tn">'+esc(stamp(UN.t[i]||Date.now()).slice(11))+" · "+
esc(t.slice(0,42)||"（空白）")+"</span>"+
'<button class="mb" data-snap="'+i+'">回到這步</button></div>';}
b.innerHTML=h||'<p class="hint">尚無步驟</p>';}
var MAG={box:null,inner:null,page:null,hint:null};
function magBuild(){if(MAG.box)return;
var b=document.createElement("div");b.className="mag";
var inn=document.createElement("div");inn.className="magin";
var pg=document.createElement("div");pg.className="maged";
inn.appendChild(pg);b.appendChild(inn);document.body.appendChild(b);
var hint=document.createElement("div");hint.className="maghint";
hint.textContent="放大鏡開啟中 · Ctrl+Alt+G 關閉 · 滾輪調倍率";
document.body.appendChild(hint);
MAG.box=b;MAG.inner=inn;MAG.page=pg;MAG.hint=hint;}
function magSync(){if(!S.mag.on||!MAG.box)return;
MAG.page.innerHTML=ed().innerHTML;
var pg=$("#pg"),cs=getComputedStyle(pg);
MAG.page.style.width=pg.clientWidth+"px";
MAG.page.style.padding=cs.paddingTop+" "+cs.paddingRight+" "+
cs.paddingBottom+" "+cs.paddingLeft;}
function magPaint(){if(!MAG.box)return;
MAG.box.classList.toggle("on",S.mag.on);
MAG.hint.classList.toggle("on",S.mag.on);
MAG.box.style.width=S.mag.size+"px";
MAG.box.style.height=S.mag.size+"px";
if(!S.mag.on)MAG.box.style.visibility="hidden";else magSync();}
function magMove(e){if(!S.mag.on||!MAG.box)return;
var blocked=$("#hm").classList.contains("on")||$$(".mo.on").length>0;
var r=$("#pg").getBoundingClientRect();
var inside=e.clientX>=r.left&&e.clientX<=r.right&&
e.clientY>=r.top&&e.clientY<=r.bottom;
MAG.box.style.visibility=(inside&&!blocked)?"visible":"hidden";
if(!inside||blocked)return;
var px=(e.clientX-r.left)/S.z,py=(e.clientY-r.top)/S.z,half=S.mag.size/2;
MAG.box.style.left=(e.clientX-half)+"px";
MAG.box.style.top=(e.clientY-half)+"px";
MAG.inner.style.transform="scale("+S.mag.z+")";
MAG.inner.style.left=(half-px*S.mag.z)+"px";
MAG.inner.style.top=(half-py*S.mag.z)+"px";}
function magToggle(){magBuild();S.mag.on=!S.mag.on;ss("mag",S.mag);
magPaint();toast(S.mag.on?"放大鏡開啟":"放大鏡關閉","ok");}
var PD=null;
function bindDrag(){var e=ed();
e.addEventListener("dragstart",function(ev){var r=curRange();
if(!r||r.collapsed){PD=null;return;}
PD={r:r,text:r.toString()};
ev.dataTransfer.effectAllowed="move";
try{ev.dataTransfer.setData("text/plain",PD.text);}catch(x){}});
e.addEventListener("dragover",function(ev){if(!PD)return;
ev.preventDefault();ev.dataTransfer.dropEffect="move";});
e.addEventListener("drop",function(ev){if(!PD)return;
ev.preventDefault();
var caret=document.caretRangeFromPoint?
document.caretRangeFromPoint(ev.clientX,ev.clientY):null;
var t=PD.text,orig=PD.r;PD=null;if(!caret)return;
snap();orig.deleteContents();
caret.insertNode(document.createTextNode(t));
snap();af();toast("已移動文字","ok");});
e.addEventListener("dragend",function(){PD=null;});}
/* InkWord core 3/3 · 完成代碼 #117 */
var CATALOG=[
{id:"hello",n:"範例模組（A 型）",d:"簽名／字數報告／介面自檢 7 項",soon:false},
{id:"voice",n:"語音輸入＋朗讀（B 型）",d:"離線辨識與校對朗讀",soon:true},
{id:"spell",n:"拼寫／贅字檢查（B 型）",d:"標紅錯字與重複詞",soon:true}];
function renderStore(){var b=$("#storelist");if(!b)return;var h="";
for(var i=0;i<CATALOG.length;i++){var c=CATALOG[i],inst=false;
for(var j=0;j<S.mods.length;j++)if(S.mods[j].manifest.id===c.id)inst=true;
h+='<div class="srow"><div class="si"><b>'+esc(c.n)+"</b><small>"+esc(c.d)+
"</small></div>"+
(inst?'<span class="okb">已安裝</span>':
(c.soon?'<span class="soon">即將上架</span>':""))+
(inst?'<button class="mb dg" data-md="'+c.id+'">移除</button>':
(c.soon?'<button class="mb" disabled style="opacity:.45">尚未提供</button>':
'<button class="mb pri" data-cat="'+c.id+'">安裝</button>'))+"</div>";}
b.innerHTML=h;
var d=$("#storedest");
iv("modules_path",{}).then(function(p){
d.textContent="安裝目的地："+p+"/{模組id}/";})
.catch(function(){d.textContent="安裝目的地：非原生環境無法查詢";});}
function aiSay(role,text){var b=$("#aichat");
var d=document.createElement("div");d.className="msg "+role;
d.textContent=text;b.appendChild(d);b.scrollTop=b.scrollHeight;}
var RULES=[
[/安裝|裝外掛|install|模組|外掛/,function(){C.store();
return "已開外掛商店，下面清單可直接按「安裝」。";}],
[/商店|store/,function(){C.store();return "已開外掛商店。";}],
[/診斷|問題|debug/,function(){C.diag();return "已開診斷面板。";}],
[/表格|table/,function(){C.table3();return "已插入 3×3 表格。";}],
[/長條|bar/,function(){C.chartbar();return "已嘗試長條圖（游標需在表格內）。";}],
[/折線|line/,function(){C.chartline();return "已嘗試折線圖。";}],
[/圓餅|pie/,function(){C.chartpie();return "已嘗試圓餅圖。";}],
[/重點|highlight|劃/,function(){C.hl();return "已對選取劃重點；同色再按＝清除。";}],
[/加框|框/,function(){C.frame();return "已切換加框。";}],
[/變大|大一點/,function(){C.fup();return "字級升一級。";}],
[/變小|小一點/,function(){C.fdown();return "字級降一級。";}],
[/存檔|儲存|save/,function(){C.save();return "已呼叫儲存。";}],
[/列印|pdf|print/,function(){C.print();return "已開系統列印對話框。";}],
[/目錄|toc/,function(){C.toc();return "已插入目錄。";}],
[/註解|comment/,function(){C.comment();return "已對選取新增註解。";}],
[/尋找|搜尋|find/,function(){C.find();return "已切換尋找取代。";}],
[/深色|dark/,function(){C.dark();return "已切換深／淺色。";}],
[/範本|新分頁/,function(){C.tnew();return "已開範本選擇器。";}],
[/建議|gmail|feedback/,function(){C.feedback();return "已開建議中心。";}]];
function aiRun(q){aiSay("u",q);
for(var i=0;i<RULES.length;i++)
if(RULES[i][0].test(q)){aiSay("a",RULES[i][1]());return;}
aiSay("a","我聽得懂：安裝外掛／商店／診斷／表格／長條／折線／圓餅／重點／加框／變大／變小／存檔／列印／目錄／註解／尋找／深色／範本／建議。");}
function fbText(){return "["+$("#fbtype").value+"] "+$("#fbsub").value+
"\n\n"+$("#fbbody").value+"\n\n---\nInkWord "+S.ver+" · "+S.plat+" · "+stamp(Date.now());}
var C={};
C.home=function(){openHome();};
C.closehome=function(){closeHome();};
C.tnew=function(){renderTplPicker();$("#mo-tpl").classList.add("on");};
C.new=function(){tNewWith(TP[0]);};
C.open=doOpen;
C.save=function(){doSave(false);};
C.saveas=function(){doSave(true);};
C.print=doPrint;
C.exhtml=function(){doExport("html");};
C.extxt=function(){doExport("txt");};
C.filemenu=function(ev){pp(function(el){
var it=[["open","開啟檔案","folder"],["save","儲存","save"],
["saveas","另存新檔","save"],["exhtml","匯出 HTML","code"],
["extxt","匯出 TXT","quote"],["print","列印 / PDF","print"],["new","新增空白","plus"]];
var h='<div class="pt">檔案</div>';
for(var i=0;i<it.length;i++)
h+='<button class="pi" data-c="'+it[i][0]+'">'+ic(it[i][2])+it[i][1]+"</button>";
el.innerHTML=h;el.onclick=function(){setTimeout(closePP,0);};},ev.currentTarget,200);};
C.bold=function(){ex("bold");};
C.italic=function(){ex("italic");};
C.underline=function(){ex("underline");};
C.strike=function(){ex("strikeThrough");};
C.clear=function(){ex("removeFormat");};
C.ul=function(){ex("insertUnorderedList");};
C.ol=function(){ex("insertOrderedList");};
C.indent=function(){ex("indent");};
C.outdent=function(){ex("outdent");};
C.left=function(){ex("justifyLeft");};
C.center=function(){ex("justifyCenter");};
C.right=function(){ex("justifyRight");};
C.justify=function(){ex("justifyFull");};
C.quote=function(){ex("formatBlock","blockquote");};
C.code=function(){ex("formatBlock","pre");};
C.hr=function(){ex("insertHorizontalRule");};
C.pagebreak=function(){ins('<div class="pb" contenteditable="false"><span>分頁</span></div><p><br></p>');};
C.hl=function(){hl(S.hl);};
C.hlx=clearHL;
C.frame=frameToggle;
C.forecolor=function(ev){pp(function(el){
var h='<div class="pt">字型顏色</div><div class="sws">';
for(var i=0;i<FC.length;i++)
h+='<button class="swb" data-fc="'+FC[i]+'" style="background:'+FC[i]+'"></button>';
el.innerHTML=h+"</div>";
el.onclick=function(e){var b=e.target.closest("[data-fc]");if(!b)return;
var c=b.getAttribute("data-fc");S.fc=c;ss("fc",c);paintLetters();
if(sel())ex("foreColor",c);closePP();};},ev.currentTarget,236);};
C.symbol=function(ev){pp(function(el){
var SY="© ® ™ ° ± × ÷ ≠ ≈ ≤ ≥ ∞ √ ∑ π Ω α β γ λ μ σ φ ω ← → ↑ ↓ ⇒ ✓ ✗ ★ § ¶ • … — 「 」 【 】 € £ ¥ ½ ⅓ ⅔ ¼ ¾ ² ³ ₁ ₂".split(" ");
var h='<div class="pt">符號</div><div class="syg">';
for(var i=0;i<SY.length;i++)
h+='<button class="sy" data-sy="'+esc(SY[i])+'">'+esc(SY[i])+"</button>";
el.innerHTML=h+"</div>";
el.onclick=function(e){var b=e.target.closest("[data-sy]");
if(b)ex("insertText",b.getAttribute("data-sy"));};},ev.currentTarget,286);};
C.qtable=function(ev){pp(function(el){
var h='<div class="pt">快速表格</div><div class="tg">';
for(var r=1;r<=8;r++)for(var c=1;c<=8;c++)
h+='<button class="tc" data-r="'+r+'" data-c="'+c+'"></button>';
h+='</div><div class="pt" id="tl" style="text-align:center">—</div>';
el.innerHTML=h;
var cs=el.querySelectorAll(".tc");
el.onmouseover=function(e){var q=e.target.closest(".tc");if(!q)return;
var r=+q.getAttribute("data-r"),c=+q.getAttribute("data-c");
for(var i=0;i<cs.length;i++)cs[i].classList.toggle("hot",
+cs[i].getAttribute("data-r")<=r&&+cs[i].getAttribute("data-c")<=c);
$("#tl").textContent=r+" × "+c;};
el.onclick=function(e){var q=e.target.closest(".tc");if(!q)return;
var R=+q.getAttribute("data-r"),CC=+q.getAttribute("data-c");
var s='<table class="hd zb">';
for(var i=0;i<R;i++){s+="<tr>";
for(var j=0;j<CC;j++)s+="<td><br></td>";s+="</tr>";}
ins(s+"</table><p><br></p>");closePP();};},ev.currentTarget,212);};
C.table3=function(){var s='<table class="hd zb">';
for(var i=0;i<3;i++){s+="<tr>";
for(var j=0;j<3;j++)s+="<td><br></td>";s+="</tr>";}
ins(s+"</table><p><br></p>");};
C.rowadd=function(){tblOp("rowadd");};
C.rowdel=function(){tblOp("rowdel");};
C.coladd=function(){tblOp("coladd");};
C.coldel=function(){tblOp("coldel");};
C.tblhd=function(){tblOp("hd");};
C.tblzb=function(){tblOp("zb");};
C.deltable=function(){var t=tableAt();
if(!t){toast("游標不在表格內","warn");return;}delTable(t);};
C.noborder=function(){var t=tableAt();
if(!t){toast("游標不在表格內","warn");return;}
snap();t.classList.toggle("noborder");snap();af();
toast(t.classList.contains("noborder")?"已移除表格框線":"已恢復框線","ok");};
C.unframe=function(){var a=anc(),f=a?a.closest(".framed"):null;
if(f){snap();var p=f.parentNode;
while(f.firstChild)p.insertBefore(f.firstChild,f);
p.removeChild(f);p.normalize();snap();af();toast("已移除外框","ok");return;}
var m=a?a.closest(".mth"):null;
if(m){snap();m.parentNode.replaceChild(document.createTextNode(m.textContent),m);
snap();af();toast("已轉為純文字","ok");return;}
toast("游標不在外框或數學式內","warn");};
C.chartbar=function(){chartFromTable("bar");};
C.chartline=function(){chartFromTable("line");};
C.chartpie=function(){chartFromTable("pie");};
C.image=function(){rs();$("#fimg").click();};
C.imgreplace=function(){var im=needImg();if(!im)return;
window.__rep=im;$("#fimg").click();};
C.imgleft=function(){var im=needImg();if(!im)return;
im.style.display="block";im.style.margin="10px 0";af();};
C.imgcenter=function(){var im=needImg();if(!im)return;
im.style.display="block";im.style.margin="10px auto";af();};
C.imgright=function(){var im=needImg();if(!im)return;
im.style.display="block";im.style.margin="10px 0 10px auto";af();};
C.imgborder=function(){var im=needImg();if(!im)return;
if(im.style.border){im.style.border="";im.style.padding="";}
else{im.style.border="2px solid #cdd5e8";im.style.padding="4px";}af();};
C.imgradius=function(){var im=needImg();if(!im)return;
im.style.borderRadius=im.style.borderRadius?"":"12px";af();};
C.imgscale=function(){var im=needImg();if(!im)return;
var v=window.prompt("寬度百分比（10–200）","100");if(!v)return;
var p=Math.max(10,Math.min(200,+v));
im.style.width=(im.naturalWidth||im.width)*p/100+"px";af();};
C.imgcaption=function(){var im=needImg();if(!im)return;
var t=window.prompt("圖說文字","");if(t===null)return;
var fig=im.closest("figure");
if(!fig){fig=document.createElement("figure");
im.parentNode.insertBefore(fig,im);fig.appendChild(im);}
var cap=fig.querySelector("figcaption");
if(!cap){cap=document.createElement("figcaption");fig.appendChild(cap);}
cap.textContent=t;af();};
C.imgdel=function(){var im=needImg();if(!im)return;snap();
var fig=im.closest("figure");
(fig||im).parentNode.removeChild(fig||im);snap();af();};
C.link=function(){rs();var a=anc(),l=a?a.closest("a"):null;
$("#lt").value=l?l.textContent:sel();
$("#lu").value=l?l.getAttribute("href"):"";
$("#mo-link").classList.add("on");};
C.unlink=function(){ex("unlink");};
C.date=function(){var d=new Date();
ex("insertText",d.getFullYear()+"-"+pd(d.getMonth()+1)+"-"+pd(d.getDate()));};
C.toc=function(){var hs=ed().querySelectorAll("h1,h2,h3");
if(!hs.length){toast("文件沒有標題","warn");return;}
var s='<div class="tocbox"><b>目錄</b>';
for(var i=0;i<hs.length;i++){var lv=+hs[i].tagName.charAt(1);
s+='<div style="padding-left:'+((lv-1)*14)+'px">'+esc(hs[i].textContent)+"</div>";}
ins(s+"</div><p><br></p>");toast("已插入目錄","ok");};
C.savetpl=function(){var n=window.prompt("範本名稱","我的範本");if(!n)return;
var cx=gg("tplx",[]);
cx.push({id:"x"+Date.now().toString(36),n:n,d:"自訂範本",h:ed().innerHTML});
ss("tplx",cx);renderTh();toast("已存為範本："+n,"ok");};
C.undo=doUndo;C.redo=doRedo;
C.hist=function(){renderHist();$("#mo-hist").classList.add("on");};
C.find=function(){if($("#fd").hidden)openFind();else closeFind();};
C.count=function(){var t=txt();
var cj=(t.match(/[\u4e00-\u9fff]/g)||[]).length;
var la=(t.match(/[A-Za-z]+|[0-9]+/g)||[]).length;
var rows=[[cj+la,"合計（中文以字計、英數以詞計）"],[cj,"中文字"],[la,"英數詞"],
[t.replace(/\s/g,"").length,"字元"],
[ed().querySelectorAll("p,h1,h2,h3,li").length||1,"段落"],
[ed().querySelectorAll("table").length,"表格"],
[ed().querySelectorAll("img").length,"圖片"],
[Math.max(1,Math.ceil((cj+la)/350))+" 分","閱讀時間"]];
var h="";
for(var i=0;i<rows.length;i++)
h+='<div class="stat"><b>'+rows[i][0]+"</b><span>"+rows[i][1]+"</span></div>";
$("#cg").innerHTML=h;$("#mo-count").classList.add("on");};
C.outline=function(){var hs=ed().querySelectorAll("h1,h2,h3"),h="";
for(var i=0;i<hs.length;i++){var lv=+hs[i].tagName.charAt(1);
h+='<div class="kr" data-jump="'+i+'" style="cursor:pointer;padding-left:'+
((lv-1)*14)+'px"><span>'+esc(hs[i].textContent)+"</span><kbd>H"+lv+"</kbd></div>";}
$("#ob").innerHTML=h||'<div class="hint" style="padding:18px">尚無標題</div>';
$("#mo-out").classList.add("on");};
C.keys=function(){var h="";
for(var i=0;i<KY.length;i++)
h+='<div class="kr"><span>'+KY[i][0]+"</span><kbd>"+KY[i][1]+"</kbd></div>";
$("#kb").innerHTML=h;$("#mo-keys").classList.add("on");};
C.as=function(){$("#asec").value=String(S.as.sec);
$("#aon").checked=S.as.on;$("#mo-as").classList.add("on");};
C.fup=function(){var c=curPt(),n=FSZ[FSZ.length-1];
for(var i=0;i<FSZ.length;i++)if(FSZ[i]>c){n=FSZ[i];break;}setSize(n);};
C.fdown=function(){var c=curPt(),n=FSZ[0];
for(var i=FSZ.length-1;i>=0;i--)if(FSZ[i]<c){n=FSZ[i];break;}setSize(n);};
C.fit=function(){var w=parseFloat(getComputedStyle(document.body).getPropertyValue("--pw"))||820;
setZoom(Math.round(($("#sc").clientWidth-50)/w*100)/100);};
C.zin=function(){setZoom(S.z+.25);};
C.zout=function(){setZoom(S.z-.25);};
C.mag=magToggle;
C.focus=function(){if(document.fullscreenElement)document.exitFullscreen();
else if(document.documentElement.requestFullscreen)
document.documentElement.requestFullscreen().catch(function(){});
toast("切換專注全螢幕","ok");};
C.minimal=function(){document.body.classList.toggle("minimal");
toast(document.body.classList.contains("minimal")?"極簡（Esc 離開）":"離開極簡","ok");
setTimeout(lay,30);};
C.dark=function(){document.body.classList.toggle("dark");
ss("dark",document.body.classList.contains("dark"));syncDark();setTimeout(lay,20);};
C.compact=function(){document.body.classList.toggle("c43");
ss("c43",document.body.classList.contains("c43"));
toast(document.body.classList.contains("c43")?"精簡模式":"標準模式","ok");
setTimeout(lay,30);};
C.wide=function(){document.body.classList.toggle("wide");setTimeout(lay,20);};
C.store=function(){renderStore();$("#mo-store").classList.add("on");};
C.pickfolder=pickFolder;
C.storeinstall=function(){installFrom($("#storepath").value);};
C.inst=pickFolder;
C.feedback=function(){$("#fbaddr").value=gg("fbaddr","");
$("#mo-fb").classList.add("on");};
C.fbsave=function(){ss("fbaddr",$("#fbaddr").value.trim());toast("地址已儲存","ok");};
C.fbcopy=function(){var t=fbText();
if(navigator.clipboard)navigator.clipboard.writeText(t)
.then(function(){toast("已複製","ok");});
else toast("請手動複製","warn");};
C.fbsend=function(){var a=$("#fbaddr").value.trim();
if(!a){toast("請先填 Gmail","warn");return;}
ss("fbaddr",a);
window.location.href="mailto:"+encodeURIComponent(a)+"?subject="+
encodeURIComponent("[InkWord] "+$("#fbsub").value)+"&body="+encodeURIComponent(fbText());
toast("已開啟郵件撰寫","ok");};
C.ai=function(){var b=$("#aichat");b.innerHTML="";
aiSay("a","你好，我是 InkWord 助手。說「安裝外掛」「插入表格」「劃重點」「存檔」我直接執行。");
var chips=["安裝外掛","診斷","插入表格","劃重點","加框","變大","存檔","目錄","長條圖","深色","範本","建議"];
var h="";
for(var i=0;i<chips.length;i++)
h+='<button data-aiq="'+chips[i]+'">'+chips[i]+"</button>";
$("#aichips").innerHTML=h;$("#mo-ai").classList.add("on");};
C.aisend=function(){var v=$("#aiin").value.trim();
if(!v)return;$("#aiin").value="";aiRun(v);};
C.comments=function(){renderCmts();$("#mo-cmt").classList.add("on");};
C.comment=addComment;
C.diag=function(){$("#mo-diag").classList.add("on");};
C.diaginstall=pickFolder;
C.diagrun=function(){var b=$("#diagres"),rows=[];
rows.push(["原生橋接",N,""]);
rows.push(["分頁數",DOCS.length,"皆可關閉"]);
rows.push(["助手規則",RULES.length,""]);
rows.push(["功能區圖示",$$("#rb svg.ic").length,""]);
rows.push(["空殼圖示",$$("#rb svg.ic").filter(function(s){
return !s.querySelector("path,circle,rect");}).length,"應為 0"]);
rows.push(["已安裝模組",S.mods.length,""]);
rows.push(["擴充：數學",!!window.__iwMath,""]);
rows.push(["擴充：計算",!!window.__iwCalc,""]);
rows.push(["擴充：匯入",!!window.__iwImport,""]);
rows.push(["擴充：多語",!!window.__iwI18n,""]);
var h="";
for(var i=0;i<rows.length;i++){var v=rows[i][1];
var good=(v===true)||(typeof v==="number"&&
((rows[i][0]==="空殼圖示")?v===0:v>0));
h+='<div class="trow"><span class="'+(good?"ok":"bad")+'">'+
(good?"✓":"✗")+'</span><span class="tn">'+rows[i][0]+
"</span><span>"+esc(String(v))+" "+esc(rows[i][2])+"</span></div>";}
b.innerHTML=h;
iv("modules_path",{}).then(function(p){
b.innerHTML+='<div class="trow"><span class="ok">✓</span><span class="tn">模組目錄</span><span>'+esc(p)+"</span></div>";})
.catch(function(){
b.innerHTML+='<div class="trow"><span class="bad">✗</span><span class="tn">模組目錄</span><span>非原生</span></div>';});
toast("自檢完成","ok");};
C.sls=function(){iv("sidecar_list",{}).then(function(l){
slog("執行中："+(l.join(", ")||"無"));});};
C.sstop=function(){iv("sidecar_list",{}).then(function(l){
for(var i=0;i<l.length;i++)iv("sidecar_stop",{id:l[i]});
slog("已停止 "+l.length+" 個");});};
function bt(c,l,i2,cls){return '<button class="b '+(cls||"")+'" data-c="'+c+'">'+
ic(i2)+l+"</button>";}
function gp(l,inner){return '<div class="g2w"><div class="gr">'+inner+
'</div><span class="lb">'+l+"</span></div>";}
function sp(){return '<div class="sep"></div>';}
function ribbonHTML(){
return '<div class="pn on" id="pn-t1">'+
gp("字型",'<select class="sel" id="ff" style="width:150px"><option value="">字型</option>'+
'<optgroup label="含注音"><option value="DFKai-SB">標楷體（注音）</option>'+
'<option value="KaiTi">KaiTi（注音）</option></optgroup>'+
'<optgroup label="含拼音"><option value="Microsoft YaHei">微軟雅黑（拼音）</option>'+
'<option value="Noto Sans SC">思源黑·簡（拼音）</option></optgroup>'+
'<optgroup label="常用"><option value="Microsoft JhengHei">微軟正黑體</option>'+
'<option value="Noto Sans TC">Noto Sans TC</option><option>Calibri</option>'+
'<option>Arial</option><option>Georgia</option><option>Consolas</option></optgroup></select>'+
'<input class="szbox" id="fsz" type="text" inputmode="numeric" placeholder="pt">'+
bt("fdown","−","","sz")+bt("fup","＋","","sz")+
'<button class="b" data-c="bold"><i>B</i></button>'+
'<button class="b" data-c="italic"><i style="font-style:italic">I</i></button>'+
'<button class="b" data-c="underline"><i style="text-decoration:underline">U</i></button>'+
'<button class="b" data-c="strike"><i style="text-decoration:line-through">S</i></button>'+
bt("forecolor","字色","paint")+bt("clear","清格式","eraser"))+sp()+
gp("標記",'<button class="b letter" id="hb" data-c="hl" data-pal="hl">'+
'<span id="hletter" class="lbx">H</span><i class="bar" id="hbar"></i></button>'+
'<button class="b letter" id="fcb" data-c="forecolor" data-pal="fc">'+
'<span id="fletter" class="lbx">A</span><i class="bar" id="fbar"></i></button>'+
'<button class="b letter" id="frb" data-c="frame" data-pal="frc">'+
'<span id="frletter" class="lbx">A</span><i class="bar" id="frbar"></i></button>'+
bt("hlx","清除重點","eraser"))+sp()+
gp("段落",'<select class="sel" id="bs" style="width:84px"><option value="p">內文</option>'+
'<option value="h1">標題1</option><option value="h2">標題2</option>'+
'<option value="h3">標題3</option><option value="blockquote">引言</option>'+
'<option value="pre">程式碼</option></select>'+
bt("ul","清單","outline")+bt("ol","編號","hash")+bt("indent","縮排","plus")+
bt("outdent","減縮排","minus")+bt("left","靠左","outline")+bt("center","置中","outline")+
bt("right","靠右","outline")+bt("justify","對齊","outline"))+sp()+
gp("編輯",bt("undo","復原","undo")+bt("redo","重做","redo")+
bt("hist","歷史","clock","amb")+bt("find","尋找","search")+bt("count","字數","hash")+
bt("outline","大綱","outline")+bt("comment","註解","quote")+
bt("comments","註解列表","outline"))+"</div>"+
'<div class="pn" id="pn-t2">'+gp("插入",bt("image","圖片","image")+bt("link","連結","link")+
bt("quote","引言","quote")+bt("code","程式碼","code")+bt("hr","分隔線","hr")+
bt("pagebreak","分頁","pb")+bt("symbol","符號","omega")+bt("date","日期","cal")+
bt("toc","目錄","outline")+bt("savetpl","存為範本","save")+
bt("exhtml","匯出 HTML","code")+bt("extxt","匯出 TXT","quote"))+"</div>"+
'<div class="pn" id="pn-t5">'+gp("表格",bt("qtable","快速表格","grid")+bt("table3","3×3","grid")+
bt("rowadd","加列","plus")+bt("rowdel","刪列","minus")+bt("coladd","加欄","plus")+
bt("coldel","刪欄","minus")+bt("tblhd","標題列","grid")+bt("tblzb","斑馬紋","grid")+
bt("deltable","刪整表","trash")+bt("noborder","框線","frame"))+sp()+
gp("圖表（游標在表格內）",bt("chartbar","長條圖","chart")+bt("chartline","折線圖","line")+
bt("chartpie","圓餅圖","pie"))+"</div>"+
'<div class="pn" id="pn-t6">'+gp("圖片（先點圖片）",bt("image","插入","image")+
bt("imgreplace","取代","save")+bt("imgleft","靠左","outline")+bt("imgcenter","置中","outline")+
bt("imgright","靠右","outline")+bt("imgborder","邊框","frame")+bt("imgradius","圓角","pie")+
bt("imgscale","縮放","ratio")+bt("imgcaption","圖說","quote")+bt("imgdel","刪除","trash"))+"</div>"+
'<div class="pn" id="pn-t3"><div class="gr" id="mr" style="flex-wrap:wrap"></div></div>'+
'<div class="pn" id="pn-t4">'+gp("縮放",'<button class="zc" data-zoom="1">100%</button>'+
'<button class="zc" data-zoom="1.25">125%</button><button class="zc" data-zoom="1.5">150%</button>'+
'<button class="zc" data-zoom="1.75">175%</button><button class="zc" data-zoom="2">200%</button>'+
bt("fit","符合頁寬","ratio")+bt("zin","＋","plus")+bt("zout","－","minus"))+sp()+
gp("顯示",bt("mag","放大鏡","focus","amb")+bt("focus","專注","focus")+bt("minimal","極簡","ratio")+
bt("dark","深色","moon")+bt("compact","4:3","ratio")+bt("wide","寬頁","ratio"))+sp()+
gp("其他",bt("home","首頁","home")+bt("keys","快捷鍵","hash")+bt("as","定時儲存","clock")+
bt("store","外掛商店","plug")+bt("feedback","建議中心","save")+bt("ai","助手","check")+
bt("diag","診斷","bug"))+"</div>";}
function modal(id,title,body,wide){
return '<div class="mo" id="'+id+'"><div class="dg'+(wide?" wide":"")+
'"><div class="dh"><b>'+title+'</b><button class="x" data-close="'+id+
'">✕</button></div><div class="db">'+body+"</div></div></div>";}
function buildUI(){
var tabs=[["t1","常用"],["t2","插入"],["t5","表格"],["t6","圖片"],["t3","模組"],["t4","檢視"]];
var tabH='<button class="tab home" data-c="home">'+ic("home")+"首頁</button>";
for(var i=0;i<tabs.length;i++)
tabH+='<button class="tab'+(i===0?" on":"")+'" data-tab="'+tabs[i][0]+'">'+tabs[i][1]+"</button>";
tabH+='<div class="sp"></div><button class="tab" data-c="keys">'+ic("hash")+"快捷鍵</button>";
var tbH='<div class="seal">W</div><b>InkWord</b><small>'+S.ver+'</small>'+
'<input id="ti" value="未命名文件"><span id="fp"></span><div class="sp"></div>'+
'<button class="tb" data-c="open">'+ic("folder")+'開啟</button>'+
'<button class="tb" data-c="save">'+ic("save")+'儲存</button>'+
'<button class="tb" data-c="filemenu">'+ic("folder")+'檔案</button>'+
'<button class="tb" data-c="print">'+ic("print")+'列印</button>'+
'<button class="tb q" data-c="store">'+ic("plug")+'商店</button>'+
'<button class="tb q" data-c="ai">'+ic("check")+'助手</button>'+
'<button class="tb q" data-c="feedback">'+ic("save")+'建議</button>'+
'<button class="tb q" data-c="diag">'+ic("bug")+'診斷</button>'+
'<button class="tb hot" data-c="home">'+ic("home")+'首頁</button>'+
'<button class="tb" data-c="compact">'+ic("ratio")+'4:3</button>'+
'<button class="tb" data-c="dark">'+ic("moon")+'深色</button>';
var stH='<span class="s" id="pgi">100%</span>'+
'<button class="s" data-c="count" id="wc">0 字</button><span class="s" id="si" hidden></span>'+
'<button class="s" id="ac" data-c="as">自動儲存 30s</button>'+
'<button class="s" data-c="store" id="mc">模組 0</button>'+
'<button class="s" id="un" data-c="hist">歷史 1/1</button><div class="sp"></div>'+
'<span id="eng">啟動中…</span><button class="s" data-c="minimal">'+ic("focus")+'極簡</button>'+
'<button class="s" data-c="zout">−</button><button class="s" data-c="zin">＋</button>';
var homeH='<div id="hm"><div class="rl">'+
'<div class="rb2"><div class="seal" style="width:38px;height:38px;font-size:18px">W</div>'+
'<div><b>InkWord</b><small>阿羅印記</small></div></div><div class="rn" id="rn">'+
'<button class="on" data-p="1">首頁</button><button data-p="2">模組管理</button>'+
'<button data-p="3">最近檔案</button><button data-p="4">說明／環境</button></div>'+
'<div class="sp"></div><button class="rf" data-c="closehome">回到編輯器</button></div>'+
'<div class="hb"><div class="hh"><div><h1 id="gt">開始寫點什麼吧</h1><p id="ck"></p></div>'+
'<div class="sp"></div><button class="ck" data-c="dark">'+ic("moon")+'深色</button>'+
'<button class="enter" data-c="closehome">進入編輯器</button></div>'+
'<div class="pane on" data-p="1"><div class="qk">'+
'<button class="ck" data-c="tnew">'+ic("plus")+'新分頁（選範本）</button>'+
'<button class="ck" data-c="open">'+ic("folder")+'開啟檔案</button>'+
'<button class="ck" data-c="save">'+ic("save")+'儲存</button>'+
'<button class="ck" data-c="print">'+ic("print")+'列印 / PDF</button>'+
'<button class="ck" data-c="store">'+ic("plug")+'外掛商店</button>'+
'<button class="ck" data-c="ai">'+ic("check")+'助手</button>'+
'<button class="ck" data-c="feedback">'+ic("save")+'建議中心</button>'+
'<button class="ck" data-c="diag">'+ic("bug")+'診斷</button></div>'+
'<h2 class="sh">頁面縮放</h2><div class="zrow">'+
'<button class="zc" data-zoom="1">100%</button><button class="zc" data-zoom="1.25">125%</button>'+
'<button class="zc" data-zoom="1.5">150%</button><button class="zc" data-zoom="1.75">175%</button>'+
'<button class="zc" data-zoom="2">200%</button><button class="zc" data-c="fit">符合頁寬</button></div>'+
'<h2 class="sh">範本 · 點了就開新分頁</h2><div class="ths" id="th"></div></div>'+
'<div class="pane" data-p="2"><h2 class="sh">已安裝模組'+
'<button class="mb pri" data-c="store">'+ic("plug")+'外掛商店</button>'+
'<button class="mb" data-c="pickfolder">'+ic("folder")+'選資料夾</button></h2>'+
'<div class="box"><div id="ml"></div></div>'+
'<p class="hint">A 型＝JS 模組。B 型＝原生側車（獨立行程）。</p>'+
'<h2 class="sh">側車輸出</h2><div class="log" id="lg">（尚無側車執行）</div>'+
'<div class="qk" style="margin-top:9px"><button class="mb" data-c="sls">列出執行中</button>'+
'<button class="mb dg" data-c="sstop">全部停止</button></div></div>'+
'<div class="pane" data-p="3"><h2 class="sh">最近檔案</h2><div class="box"><div id="rc"></div></div></div>'+
'<div class="pane" data-p="4"><h2 class="sh">說明</h2><div class="box pad">'+
'<p class="note ok">原生程式：自己的執行檔、視窗與檔案對話框。</p>'+
'<p class="note">PDF 不做引擎：列印 → 系統對話框 → 列印到檔案。</p>'+
'<p class="note warn">4:3 精簡模式壓縮標題列與功能區。</p></div>'+
'<h2 class="sh">快捷鍵</h2><div class="box pad"><div class="keys" id="kl"></div></div>'+
'<h2 class="sh">環境</h2><div class="box pad"><div class="g2" id="ev"></div></div></div>'+
"</div></div>";
var mods=modal("mo-tpl","選擇範本開新分頁",'<div class="tplg" id="tplg"></div>',true)+
modal("mo-store","外掛商店",'<div id="storedest"></div><div id="storelist"></div>'+
'<p class="hint">按清單「安裝」會自動找本機資料夾；找不到會開選擇器。也可貼路徑：</p>'+
'<div class="air"><input id="storepath" placeholder="/home/…/inkword/modules/hello">'+
'<button class="mb" data-c="pickfolder">選資料夾</button>'+
'<button class="mb pri" data-c="storeinstall">用路徑安裝</button></div>',true)+
modal("mo-perm","安裝模組確認",'<div id="pb"></div>'+
'<div class="df"><button class="mb" data-close="mo-perm">取消</button>'+
'<button class="mb pri" id="pok">確認安裝</button></div>')+
modal("mo-link","插入連結",'<div class="fld"><label>顯示文字</label><input id="lt"></div>'+
'<div class="fld"><label>URL</label><input id="lu" placeholder="https://"></div>'+
'<div class="df"><button class="mb" data-close="mo-link">取消</button>'+
'<button class="mb pri" id="lok">確定</button></div>')+
modal("mo-as","定時儲存",'<div class="fld"><label>間隔</label><select id="asec">'+
'<option value="10">10 秒</option><option value="30">30 秒</option>'+
'<option value="60">1 分鐘</option><option value="120">2 分鐘</option>'+
'<option value="300">5 分鐘</option></select></div>'+
'<div class="fld"><label>啟用</label><div><input type="checkbox" class="sw" id="aon"></div></div>')+
modal("mo-count","字數統計",'<div class="g2" id="cg"></div>')+
modal("mo-out","文件大綱",'<div id="ob"></div>')+
modal("mo-keys","快捷鍵",'<div class="keys" id="kb"></div>')+
modal("mo-hist","復原歷史",'<p class="hint">點「回到這步」跳回。</p><div id="hist"></div>',true)+
modal("mo-cmt","註解",'<div id="cmtlist"></div>')+
modal("mo-fb","建議中心（Gmail）",
'<div class="fld"><label>你的 Gmail</label><input id="fbaddr"></div>'+
'<div class="fld"><label>類型</label><select id="fbtype"><option>功能建議</option>'+
'<option>錯誤回報</option><option>上架問題</option></select></div>'+
'<div class="fld"><label>主旨</label><input id="fbsub"></div>'+
'<div class="fld"><label>內容</label><textarea id="fbbody"></textarea></div>'+
'<div class="df"><button class="mb" data-c="fbsave">儲存地址</button>'+
'<button class="mb" data-c="fbcopy">複製內容</button>'+
'<button class="mb pri" data-c="fbsend">開啟 Gmail 撰寫</button></div>')+
modal("mo-ai","助手（本機規則引擎）",'<div class="chat" id="aichat"></div>'+
'<div class="chips" id="aichips"></div><div class="air">'+
'<input id="aiin" placeholder="例如：安裝外掛、插入表格、劃重點、存檔…">'+
'<button class="mb pri" data-c="aisend">送出</button></div>')+
modal("mo-diag","診斷",'<div class="df" style="justify-content:flex-start">'+
'<button class="mb pri" data-c="diagrun">執行自檢</button>'+
'<button class="mb" data-c="diaginstall">開啟安裝資料夾</button></div>'+
'<div id="diagres"></div>',true);
$("#root").innerHTML='<div id="app"><header id="tb">'+tbH+'</header><nav id="tabs">'+tabH+
'</nav><div id="docbar"></div><div id="rb">'+ribbonHTML()+
'</div><div id="mn"><main id="sc"><div id="sz"><div id="sl"><div id="pg">'+
'<div id="ed" contenteditable="true" spellcheck="false">'+WELCOME+
"</div></div></div></div></main>"+
'<div id="fd" hidden><div class="row"><input id="fi" placeholder="尋找…">'+
'<span id="fc">0 / 0</span><button class="fb" id="fcs">Aa</button>'+
'<button class="fb" id="fpv">▲</button><button class="fb" id="fnx">▼</button>'+
'<button class="fb" id="fcl">✕</button></div>'+
'<div class="row"><input id="ri" placeholder="取代為…">'+
'<button class="fb" id="ro">取代</button><button class="fb" id="ra">全部</button></div></div>'+
'</div><footer id="st">'+stH+"</footer></div>"+homeH+mods+
'<div id="pp" hidden></div><div id="hpal"></div><div id="bub">'+bubHTML()+
'</div><div id="ts"></div><input type="file" id="fimg" accept="image/*" hidden>';
}
function openHome(){$("#hm").classList.add("on");closePP();hideBub();
renderRec();renderML();renderEnv();renderTh();pane(1);}
function closeHome(){$("#hm").classList.remove("on");setTimeout(lay,20);}
function pane(n){var b=$$("#rn button");
for(var i=0;i<b.length;i++)
b[i].classList.toggle("on",+b[i].getAttribute("data-p")===n);
var p=$$("#hm .pane");
for(var j=0;j<p.length;j++)
p[j].classList.toggle("on",+p[j].getAttribute("data-p")===n);}
function setTab(id){S.tab=id;
var t=$$("#tabs .tab[data-tab]");
for(var i=0;i<t.length;i++)
t[i].classList.toggle("on",t[i].getAttribute("data-tab")===id);
var p=$$("#rb .pn");
for(var j=0;j<p.length;j++)p[j].classList.toggle("on",p[j].id==="pn-"+id);}
function syncDark(){var on=document.body.classList.contains("dark");
var bs=$$("[data-c='dark']");
for(var i=0;i<bs.length;i++)bs[i].innerHTML=ic("moon")+(on?"淺色":"深色");}
function renderEnv(){
var rows=[["版本",S.ver],["平台",S.plat],["模式",N?"原生執行檔":"瀏覽器預覽"],
["綁定檔案",S.path||"未綁定"],["分頁數",String(DOCS.length)],
["模組數",String(S.mods.length)],["螢幕",screen.width+"×"+screen.height],
["縮放",Math.round(S.z*100)+"%"]];
var h="";
for(var i=0;i<rows.length;i++)
h+='<div class="stat"><b style="font-size:12px">'+esc(rows[i][0])+
'</b><span style="word-break:break-all">'+esc(rows[i][1])+"</span></div>";
$("#ev").innerHTML=h;
var k="";
for(var j=0;j<KY.length;j++)
k+='<div class="kr"><span>'+KY[j][0]+"</span><kbd>"+KY[j][1]+"</kbd></div>";
$("#kl").innerHTML=k;}
function asPaint(){var c=$("#ac");c.classList.toggle("off",!S.as.on);
c.textContent=S.as.on?("自動儲存 "+S.left+"s"):"自動儲存關閉";}
function bindEvents(){
document.addEventListener("click",function(e){
var t=e.target;
if(t.closest(".tg")||t.closest(".sws")||t.closest(".syg"))return;
var xk=t.closest("[data-xk]");
if(xk){e.preventDefault();tClose(xk.getAttribute("data-xk"));return;}
var tk=t.closest("[data-tabk]");
if(tk){tSwitch(tk.getAttribute("data-tabk"));return;}
var tb=t.closest("[data-tab]");
if(tb){setTab(tb.getAttribute("data-tab"));return;}
var nt=t.closest("[data-ntpl]")||t.closest("[data-tpl]");
if(nt){var id=nt.getAttribute("data-ntpl")||nt.getAttribute("data-tpl");
var a=allTpl();
for(var i=0;i<a.length;i++)if(a[i].id===id){tNewWith(a[i]);return;}
return;}
var aq=t.closest("[data-aiq]");if(aq){aiRun(aq.getAttribute("data-aiq"));return;}
var cat=t.closest("[data-cat]");
if(cat){installCatalog(cat.getAttribute("data-cat"));return;}
var cl=t.closest("[data-close]");
if(cl){$("#"+cl.getAttribute("data-close")).classList.remove("on");return;}
var zm=t.closest("[data-zoom]");
if(zm){setZoom(+zm.getAttribute("data-zoom"));return;}
var sn=t.closest("[data-snap]");
if(sn){restore(+sn.getAttribute("data-snap"));return;}
var rc=t.closest("[data-rec]");
if(rc){openPath(rc.getAttribute("data-rec"))
.catch(function(x){toast(""+x,"err");});return;}
var mc=t.closest("[data-mc]");
if(mc){var o=S.mc[mc.getAttribute("data-mc")];
if(o){try{o.f();}catch(x){toast(x.message,"err");}}return;}
var s1=t.closest("[data-ss]");if(s1){startSC(s1.getAttribute("data-ss"));return;}
var s2=t.closest("[data-sp]");
if(s2){iv("sidecar_stop",{id:s2.getAttribute("data-sp")})
.then(function(){slog("已停止");});return;}
var md=t.closest("[data-md]");
if(md){iv("remove_module",{id:md.getAttribute("data-md")})
.then(function(){toast("已移除","ok");loadMods();renderStore();});return;}
var cj=t.closest("[data-cjump]");
if(cj){var sp3=ed().querySelector('[data-cid="'+cj.getAttribute("data-cjump")+'"]');
$("#mo-cmt").classList.remove("on");
if(sp3){sp3.scrollIntoView({block:"center",behavior:"smooth"});
sp3.style.outline="2px solid var(--am)";
setTimeout(function(){sp3.style.outline="";},1800);}return;}
var cd=t.closest("[data-cdel]");
if(cd){var id4=cd.getAttribute("data-cdel");
ss("cmts",cmts().filter(function(x){return x.id!==id4;}));
var sp4=ed().querySelector('[data-cid="'+id4+'"]');
if(sp4){var p4=sp4.parentNode;
while(sp4.firstChild)p4.insertBefore(sp4.firstChild,sp4);
p4.removeChild(sp4);p4.normalize();snap();af();}
renderCmts();return;}
var jp=t.closest("[data-jump]");
if(jp){var hs=ed().querySelectorAll("h1,h2,h3");
var h=hs[+jp.getAttribute("data-jump")];
if(h)h.scrollIntoView({block:"center",behavior:"smooth"});
$("#mo-out").classList.remove("on");return;}
var pn=t.closest("[data-p]");if(pn){pane(+pn.getAttribute("data-p"));return;}
var cx=t.closest("[data-cx]");
if(cx){var w=cx.getAttribute("data-cx");
try{
if(w==="copy"){document.execCommand("copy");toast("已複製","ok");}
else if(w==="cut"){document.execCommand("cut");af();toast("已剪下","ok");}
else if(w==="all"){ed().focus();var rr=document.createRange();
rr.selectNodeContents(ed());setRange(rr);stats();}
else if(w==="del")ex("delete");
else if(w==="paste"){
if(navigator.clipboard&&navigator.clipboard.readText)
navigator.clipboard.readText().then(function(tx){
ins("<p>"+esc(tx).replace(/\n/g,"<br>")+"</p>");toast("已貼上","ok");});
else toast("請用 Ctrl+V","warn");}
}catch(x){toast("剪貼失敗："+x.message,"err");}
closePP();return;}
var ctd=t.closest("[data-ctdel]");
if(ctd){var tt=tableAt();if(tt)delTable(tt);closePP();return;}
var cm=t.closest(".cmt");
if(cm&&ed().contains(cm)){C.comments();return;}
var c=t.closest("[data-c]");
if(c){var f=C[c.getAttribute("data-c")];
if(f)f({currentTarget:c});
else toast("尚未實作："+c.getAttribute("data-c"),"warn");return;}
});
document.addEventListener("change",function(e){
var mt=e.target.closest("[data-mt]");
if(mt){iv("set_module_enabled",{id:mt.getAttribute("data-mt"),enabled:mt.checked})
.then(function(){toast(mt.checked?"已啟用":"已停用","ok");loadMods();});}
if(e.target.id==="fsz"){var v=+e.target.value;if(v>=6&&v<=200)setSize(v);}
if(e.target.id==="ff"&&e.target.value){
if(!sel()&&!SR){toast("請先選取文字","warn");return;}
var v2=e.target.value;if(/\s/.test(v2))v2='"'+v2+'"';
ex("fontName",v2);}
if(e.target.id==="bs")ex("formatBlock",e.target.value);
if(e.target.id==="asec"){S.as.sec=+e.target.value;S.left=S.as.sec;
ss("as",S.as);asPaint();}
if(e.target.id==="aon"){S.as.on=e.target.checked;S.left=S.as.sec;
ss("as",S.as);asPaint();}
});
document.addEventListener("contextmenu",function(e){
if(!e.target.closest("#ed"))return;
e.preventDefault();hideBub();
if(sel())showBub(e.clientX,e.clientY);
var a=anc(),td=a?a.closest("td,th"):null;
var h='<div class="pt">編輯</div>'+
'<button class="pi" data-cx="cut">'+ic("scissors")+"剪下</button>"+
'<button class="pi" data-cx="copy">'+ic("copy")+"複製</button>"+
'<button class="pi" data-cx="paste">'+ic("paste")+"貼上</button>"+
'<button class="pi" data-cx="all">'+ic("selall")+"全選</button>";
if(sel())h+='<button class="pi" data-cx="del">'+ic("trash")+"刪除</button>";
if(a&&a.closest(".framed"))
h+='<div class="dv"></div><button class="pi" data-c="unframe">'+ic("frame")+"移除外框</button>";
if(a&&a.closest(".mth"))
h+='<div class="dv"></div><button class="pi" data-c="unframe">'+ic("eraser")+"數學式轉純文字</button>";
if(td){h+='<div class="dv"></div><div class="pt">表格</div>'+
'<button class="pi" data-c="rowadd">'+ic("plus")+"加列</button>"+
'<button class="pi" data-c="rowdel">'+ic("minus")+"刪列</button>"+
'<button class="pi" data-c="coladd">'+ic("plus")+"加欄</button>"+
'<button class="pi" data-c="coldel">'+ic("minus")+"刪欄</button>"+
'<button class="pi" data-c="tblhd">'+ic("grid")+"標題列</button>"+
'<button class="pi" data-c="tblzb">'+ic("grid")+"斑馬紋</button>"+
'<button class="pi" data-c="noborder">'+ic("frame")+"切換框線</button>"+
'<button class="pi" data-c="chartbar">'+ic("chart")+"轉長條圖</button>"+
'<button class="pi" data-ctdel="1">'+ic("trash")+"刪整表</button>";}
h+='<div class="dv"></div><button class="pi" data-c="find">'+ic("search")+"尋找</button>"+
'<button class="pi" data-c="count">'+ic("hash")+"字數</button>"+
'<button class="pi" data-c="hist">'+ic("clock")+"歷史</button>";
var p=$("#pp");p.hidden=false;p.innerHTML=h;p.style.width="190px";
p.style.left=Math.min(e.clientX,innerWidth-204)+"px";
p.style.top=Math.min(e.clientY+(sel()?52:0),innerHeight-340)+"px";});
document.addEventListener("mousedown",function(e){
var p=$("#pp");if(!p.hidden&&!p.contains(e.target))closePP();
if(!e.target.closest("#hpal")&&!e.target.closest("[data-pal]"))hidePal();
if(!e.target.closest("#bub"))hideBub();
if(e.target.closest("#rb button,#st button,#pp button,.mb,.tb,.zc,.ck"))
e.preventDefault();});
document.addEventListener("mouseover",function(e){
var b=e.target.closest("[data-pal]");
if(b){clearTimeout(HP.timer);openPal(b.getAttribute("data-pal"),b);}});
document.addEventListener("mouseout",function(e){
if(e.target.closest("[data-pal]")||e.target.closest("#hpal"))palHideSoon();});
$("#hpal").addEventListener("mouseenter",function(){clearTimeout(HP.timer);});
$("#hpal").addEventListener("mouseleave",palHideSoon);
var E=ed();
E.addEventListener("input",af);
E.addEventListener("mouseup",function(e){
if(e.button===0)setTimeout(bubFromSel,10);});
E.addEventListener("keyup",function(e){
if(e.shiftKey||e.key.indexOf("Arrow")===0)setTimeout(bubFromSel,10);});
E.addEventListener("keydown",function(e){
if(e.isComposing)return;
if(e.key==="Backspace"||e.key==="Delete"){if(tableEdgeDelete(e))return;}
if(e.key==="Tab"){e.preventDefault();var a=anc();
if(a&&a.closest("li"))ex(e.shiftKey?"outdent":"indent");
else ex("insertHTML","&emsp;");}});
E.addEventListener("paste",function(e){
var h=e.clipboardData?e.clipboardData.getData("text/html"):"";
if(!h)return;
e.preventDefault();
var t=document.createElement("template");t.innerHTML=h;
var b=t.content.querySelectorAll("script,style,meta,link");
for(var i=0;i<b.length;i++)b[i].parentNode.removeChild(b[i]);
ins(t.innerHTML);});
bindDrag();
document.addEventListener("selectionchange",function(){
var s=getSelection();if(s.isCollapsed)hideBub();
if(s.rangeCount&&inEd()){SR=s.getRangeAt(0).cloneRange();stats();
var a=anc(),bx=$("#fsz");
if(a&&bx)bx.value=Math.round(parseFloat(getComputedStyle(a).fontSize)*0.75);}});
$("#pok").onclick=function(){if(!pend)return;
iv("install_module",{src:pend}).then(function(m){
pend=null;$("#mo-perm").classList.remove("on");
toast("已安裝 "+m.name,"ok");return loadMods();})
.then(function(){renderStore();})
.catch(function(e){toast("安裝失敗："+e,"err");});};
$("#lok").onclick=function(){
var u=$("#lu").value.trim(),l=$("#lt").value.trim()||u;
if(!u){toast("請輸入網址","warn");return;}
if(!/^(https?:|mailto:|#|\/)/i.test(u))u="https://"+u;
$("#mo-link").classList.remove("on");rs();snap();
document.execCommand("insertHTML",false,'<a href="'+esc(u)+'">'+esc(l)+"</a>");
snap();af();};
$("#ti").addEventListener("input",function(){S.dirty=true;ttl();tSave();tRender();});
$("#fimg").onchange=function(e){
var f=e.target.files[0];if(!f)return;
var r=new FileReader(),rep=window.__rep;window.__rep=null;
r.onload=function(){
if(rep){rep.src=r.result;af();toast("圖片已取代","ok");}
else{ins('<img src="'+r.result+'">');toast("已插入圖片","ok");}};
r.readAsDataURL(f);e.target.value="";};
$("#fi").addEventListener("input",function(){
clearTimeout(window.__ft);
window.__ft=setTimeout(function(){runFind();},170);});
$("#fi").addEventListener("keydown",function(e){
if(e.key==="Enter"){e.preventDefault();stepFind(e.shiftKey?-1:1);}
if(e.key==="Escape")closeFind();});
$("#ri").addEventListener("keydown",function(e){
if(e.key==="Enter"){e.preventDefault();repOne();}});
$("#fpv").onclick=function(){stepFind(-1);};
$("#fnx").onclick=function(){stepFind(1);};
$("#fcl").onclick=closeFind;
$("#fcs").onclick=function(){F.cs=!F.cs;
this.style.background=F.cs?"var(--p4)":"";runFind();};
$("#ro").onclick=repOne;
$("#ra").onclick=function(){var n=F.h.length;if(!n)return;snap();
for(var i=0;i<n;i++)F.h[i].parentNode.replaceChild(
document.createTextNode($("#ri").value),F.h[i]);
snap();af();runFind();toast("已取代 "+n+" 處","ok");};
$("#aiin").addEventListener("keydown",function(e){
if(e.key==="Enter"){e.preventDefault();C.aisend();}});
$("#fsz").addEventListener("keydown",function(e){
if(e.key==="Enter"){e.preventDefault();
var v=+this.value;if(v>=6&&v<=200)setSize(v);ed().focus();}});
$("#sc").addEventListener("scroll",function(){hideBub();closePP();});
$("#sc").addEventListener("wheel",function(e){
if(S.mag.on&&!e.ctrlKey){e.preventDefault();
S.mag.z=Math.max(1.2,Math.min(5,S.mag.z+(e.deltaY<0?.2:-.2)));
ss("mag",S.mag);return;}
if(!e.ctrlKey&&!e.metaKey)return;
e.preventDefault();setZoom(S.z+(e.deltaY<0?.1:-.1),true);},{passive:false});
document.addEventListener("mousemove",magMove);
window.addEventListener("resize",function(){closePP();lay();magSync();});
window.addEventListener("blur",function(){closePP();hideBub();});
document.addEventListener("keydown",function(e){
if(e.isComposing)return;
var m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
if(e.key==="Escape"){
if(S.mag.on){magToggle();return;}
var mo=$$(".mo.on");
if(mo.length){mo[mo.length-1].classList.remove("on");return;}
if(!$("#pp").hidden){closePP();return;}
if(!$("#fd").hidden){closeFind();return;}
if($("#hm").classList.contains("on")){closeHome();return;}
if(document.body.classList.contains("minimal")){C.minimal();return;}
hideBub();return;}
if(e.key==="F11"){e.preventDefault();C.focus();return;}
if(!m)return;
if(k==="a"&&!e.altKey){e.preventDefault();ed().focus();
var r=document.createRange();r.selectNodeContents(ed());setRange(r);stats();return;}
if(k==="z"){e.preventDefault();if(e.shiftKey)doRedo();else doUndo();return;}
if(k==="y"){e.preventDefault();doRedo();return;}
if(e.altKey&&k==="4"){e.preventDefault();C.compact();return;}
if(e.altKey&&k==="g"){e.preventDefault();C.mag();return;}
if(e.altKey&&k==="h"){e.preventDefault();openHome();return;}
if(e.altKey&&k==="a"){e.preventDefault();C.ai();return;}
if(e.shiftKey&&k==="h"){e.preventDefault();C.hl();return;}
if(e.shiftKey&&k==="d"){e.preventDefault();C.frame();return;}
if(e.shiftKey&&k==="s"){e.preventDefault();doSave(true);return;}
if(k==="0"){e.preventDefault();setZoom(1);return;}
if(k==="="||k==="+"){e.preventDefault();setZoom(S.z+.25);return;}
if(k==="-"){e.preventDefault();setZoom(S.z-.25);return;}
if(k==="s"){e.preventDefault();doSave(false);}
else if(k==="o"){e.preventDefault();doOpen();}
else if(k==="p"){e.preventDefault();doPrint();}
else if(k==="f"){e.preventDefault();C.find();}
else if(k==="k"){e.preventDefault();C.link();}});
window.addEventListener("beforeunload",function(e){
if(S.dirty&&N){e.preventDefault();e.returnValue="";}});
}
function tick(){var d=new Date();
$("#ck").textContent=stamp(d.getTime())+" · "+S.plat;
var h=d.getHours();
$("#gt").textContent=(h<5?"夜深了":h<12?"早安":h<18?"午安":"晚安")+"，開始寫點什麼吧";}
window.IW={$:$,$$:$$,esc:esc,ic:ic,toast:toast,gg:gg,ss:ss,stamp:stamp,pd:pd,
ed:ed,sel:sel,inEd:inEd,curRange:curRange,setRange:setRange,rs:rs,
ins:ins,ex:ex,snap:snap,af:af,txt:txt,wd:wd,nc:nc,
C:C,S:S,KY:KY,TP:TP,allTpl:allTpl,setTab:setTab,iv:iv,dg:dg,N:N,
HL:HL,FC:FC,FRC:FRC,FSZ:FSZ,curPt:curPt,setSize:setSize,
tableAt:tableAt,num:num,ser:ser,loadDoc:loadDoc,pushRec:pushRec,
closeHome:closeHome,openHome:openHome,lay:lay,stats:stats,ttl:ttl,
paintLetters:paintLetters,frameToggle:frameToggle,hl:hl,clearHL:clearHL,
magSync:magSync,exportCSS:null,
addTab:function(id,label){
var tabs=$("#tabs");
if(!tabs||tabs.querySelector('[data-tab="'+id+'"]'))return;
var b=document.createElement("button");
b.className="tab";b.setAttribute("data-tab",id);b.textContent=label;
tabs.insertBefore(b,tabs.querySelector(".sp"));},
addPanel:function(id,html){
var rb=$("#rb");if(!rb)return;
var d=$("#pn-"+id);
if(!d){d=document.createElement("div");d.className="pn";d.id="pn-"+id;
rb.appendChild(d);d.innerHTML=html;return;}
if(!d.textContent.trim()&&!d.querySelector("input,select,button"))d.innerHTML=html;},
addInsert:function(html){
var g=document.querySelector("#pn-t2 .gr");
if(g)g.insertAdjacentHTML("beforeend",html);},
addTitle:function(c,label,icon){
var tb=$("#tb");if(!tb||tb.querySelector('[data-c="'+c+'"]'))return;
var b=document.createElement("button");
b.className="tb q";b.setAttribute("data-c",c);
b.innerHTML=ic(icon)+label;
tb.insertBefore(b,tb.querySelector('.tb.hot'));},
modal:function(id,title,body,wide){
if($("#"+id))return;
document.body.insertAdjacentHTML("beforeend",modal(id,title,body,wide));}};
function init(){
buildUI();bindEvents();
if(!DOCS||!DOCS.length){
DOCS=[{k:"d1",title:"InkWord 介紹",html:WELCOME,path:null}];ss("docs2",DOCS);}
S.curK=gg("curK","d1");
if(!tFind(S.curK))S.curK=DOCS[0].k;
var d0=tFind(S.curK);
ed().innerHTML=d0.html;$("#ti").value=d0.title;S.path=d0.path||null;
if(gg("dark",false))document.body.classList.add("dark");
var c43=gg("c43",null);
if(c43===null)c43=innerWidth/innerHeight<1.45;
document.body.classList.toggle("c43",!!c43);
setTab("t1");tRender();renderTh();renderRec();paintLetters();syncDark();
magBuild();magPaint();ttl();stats();lay();asPaint();tick();snap();
setInterval(tick,1000);
var p=N?iv("platform_tag",{}):Promise.resolve("browser");
p.then(function(t){S.plat=t;return loadMods();}).then(function(){
$("#eng").className=N?"":"bad";
$("#eng").textContent=N?("✓ 原生 · "+S.plat):"⚠ 瀏覽器預覽";
renderEnv();renderML();
toast(N?"原生就緒 · Ctrl+Z 可復原":"瀏覽器預覽：請用 npm run dev",N?"ok":"warn");});
setInterval(function(){
if(!S.as.on){asPaint();return;}
S.left--;
if(S.left<=0){S.left=S.as.sec;
if(S.path&&N)doSave(false);else if(N)autoBk();}
asPaint();},1000);
if(window.ResizeObserver)new ResizeObserver(function(){lay();magSync();})
.observe($("#pg"));
}
init();
})();
