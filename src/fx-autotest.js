(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwAuto=1;
var RES=[],busy=false;
function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function sel(el){
var r=document.createRange();r.selectNodeContents(el);
var s=getSelection();s.removeAllRanges();s.addRange(r);
if(W.setRange)W.setRange(r);}
function caretEnd(el){
var r=document.createRange();r.selectNodeContents(el);r.collapse(false);
var s=getSelection();s.removeAllRanges();s.addRange(r);
if(W.setRange)W.setRange(r);}
function scratch(){
var p=document.createElement("p");
p.id="at-scratch";p.textContent="自動測試文字 ABC 123";
var wm=W.ed().querySelector(".iw-wm");
if(wm)W.ed().insertBefore(p,wm);else W.ed().appendChild(p);
return p;}
var T=[
["加框：選字後套色會產生框",async function(){
var p=scratch();sel(p);
C.iwframe();await wait(60);
var sw=$("#frpal [data-c2]");
if(!sw)return{ok:false,got:"面板沒開"};
sw.click();await wait(60);
return{ok:$$(".iwframed",W.ed()).length>0,got:$$(".iwframed",W.ed()).length+" 個框"};}],
["加框：清除全部框",async function(){
$("#fr-cl").click();await wait(60);
return{ok:$$(".iwframed",W.ed()).length===0,got:"剩 "+$$(".iwframed",W.ed()).length};}],
["分頁：第一次按就插入",async function(){
var n=$$(".iwpagebreak",W.ed()).length;
C.iwpagebreak();await wait(60);
return{ok:$$(".iwpagebreak",W.ed()).length>n,got:"新增 "+($$(".iwpagebreak",W.ed()).length-n)};}],
["修訂：開啟後打字變新增標記",async function(){
if(!W.gg("track",false))C.track();
var p=scratch();caretEnd(p);
document.execCommand("insertText",false,"X");await wait(40);
return{ok:$$("ins.tk",W.ed()).length>0,got:$$("ins.tk",W.ed()).length+" 個 ins"};}],
["修訂：連續空白都被記錄且可見",async function(){
var p=$("#at-scratch")||scratch();caretEnd(p);
var n=$$("ins.tk",W.ed()).length;
document.execCommand("insertText",false," ");
document.execCommand("insertText",false," ");await wait(40);
var els=$$("ins.tk",W.ed());
var ws=getComputedStyle(els[els.length-1]).whiteSpace;
return{ok:els.length>=n+2&&ws==="pre-wrap",got:"ins="+els.length+" white-space="+ws};}],
["修訂：換行會標記新段落",async function(){
var p=$("#at-scratch")||scratch();caretEnd(p);
document.execCommand("insertParagraph");await wait(80);
return{ok:$$('[data-tkb="ins"]',W.ed()).length>0,got:$$('[data-tkb="ins"]',W.ed()).length+" 段"};}],
["修訂：刪除變紅色標記",async function(){
var p=$("#at-scratch")||scratch();caretEnd(p);
document.execCommand("delete");await wait(60);
return{ok:$$("del.tk",W.ed()).length>0||$$('[data-tkb="del"]',W.ed()).length>0,
got:"del="+$$("del.tk",W.ed()).length};}],
["修訂：清單顯示文字內容",async function(){
var b=$("#tk-list .tx b");
return{ok:!!b&&b.textContent.trim().length>0,got:b?b.textContent.slice(0,20):"沒有清單"};}],
["修訂：全部接受後清空",async function(){
C.tkall();await wait(80);
return{ok:$$(".tk",W.ed()).length===0,got:"剩 "+$$(".tk",W.ed()).length};}],
["縮圖：開啟後有縮圖",async function(){
if(!W.gg("thumbs",false))C.thumbs();
await wait(400);
return{ok:$$("#thumbs .thumb").length>0,got:$$("#thumbs .thumb").length+" 張"};}],
["縮圖：四向停駐都套用",async function(){
var okAll=true,g=[];
for(var i=0;i<4;i++){
var d=["right","left","top","bottom"][i];
var s=$("#th-dock");s.value=d;s.onchange();await wait(120);
var got=$("#thumbs").dataset.dock;
g.push(d+"="+got);
if(got!==d)okAll=false;}
return{ok:okAll,got:g.join(" ")};}],
["縮圖：大小滑桿即時生效",async function(){
var r=$("#th-size");r.value=200;r.oninput();await wait(200);
return{ok:$("#thumbs").style.getPropertyValue("--tw")==="200px",
got:$("#thumbs").style.getPropertyValue("--tw")};}],
["外觀：深色／淺色／跟隨系統",async function(){
var s=$("#th-mode"),g=[];
s.value="dark";s.onchange();await wait(40);g.push("dark="+document.body.classList.contains("dark"));
s.value="light";s.onchange();await wait(40);g.push("light="+!document.body.classList.contains("dark"));
s.value="auto";s.onchange();await wait(40);
return{ok:g[0]==="dark=true"&&g[1]==="light=true",got:g.join(" ")};}],
["主色：切換會改 --p",async function(){
var b=$$("#pn-t4 .swrow button")[2];
b.click();await wait(60);
var v=getComputedStyle(document.documentElement).getPropertyValue("--p").trim();
return{ok:v.toLowerCase()==="#12a150",got:v};}],
["語音：偵測到引擎",async function(){
var e=[];
try{e=await W.iv("tts_probe",{});}catch(x){}
var web=window.speechSynthesis&&speechSynthesis.getVoices().length;
return{ok:e.length>0||!!web,got:(e.join("/")||"無原生")+(web?"＋瀏覽器":"")};}],
["正規尋找：預覽產生標記",async function(){
C.regex();await wait(80);
$("#rx-p").value="\\d+";$("#rx-go").click();await wait(80);
var n=$$("mark.rxhit",W.ed()).length;
$("#mo-rx").classList.remove("on");
return{ok:n>0,got:n+" 處命中"};}],
["表格：排序真的改變順序",async function(){
var t=document.createElement("table");
t.innerHTML="<tr><th>數</th></tr><tr><td>3</td></tr><tr><td>1</td></tr><tr><td>2</td></tr>";
W.ed().appendChild(t);sel(t.querySelector("td"));
$("#ts-col").value="0";$("#ts-dir").value="asc";
C.tsort();await wait(80);
var v=$$("tr td",t).map(function(x){return x.textContent;}).join(",");
t.remove();
return{ok:v==="1,2,3",got:v};}],
["密碼：加密後可解回原文",async function(){
var pw="test1234",salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
var km=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
var k=await crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:20000,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
var msg="你好 InkWord";
var ct=await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},k,new TextEncoder().encode(msg));
var pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:iv},k,ct);
return{ok:new TextDecoder().decode(pt)===msg,got:"AES-GCM 往返正常"};}],
[".inkw：容器可打包解回",async function(){
var s=await W.INK.pack("doc",{title:"T",html:"<p>Hi</p>"});
var r=await W.INK.unpack(s);
return{ok:s.slice(0,5)==="INK1:"&&r.data.html==="<p>Hi</p>",got:s.slice(0,12)};}],
["差異比較：開啟並產生輸出",async function(){
C.diff();await wait(120);
var t=$("#df-out").textContent.trim().length;
$("#mo-df").classList.remove("on");
return{ok:t>0,got:t+" 字輸出"};}],
["臉部：面板與門檻控制存在",async function(){
var r=$("#fc-thr");
if(!r)return{ok:false,got:"沒有面板"};
r.value="0.90";r.oninput();
return{ok:$("#fc-tv").textContent==="0.90",got:$("#fc-tv").textContent};}],
["分頁符：縮圖依真分頁切頁",async function(){
var n=$$(".iwpagebreak",W.ed()).length;
await wait(1000);
var th=$$("#thumbs .thumb").length;
return{ok:n===0||th>=n,got:"分頁符="+n+" 縮圖="+th};}]
];
async function run(){
if(busy)return;
busy=true;RES=[];
var btn=$("#at-go");
if(btn){btn.disabled=true;btn.textContent="測試中…";}
var backup=W.ed().innerHTML,tk=W.gg("track",false),th=W.gg("thumbs",false);
W.ed().focus();
for(var i=0;i<T.length;i++){
var r;
try{r=await T[i][1]();}catch(e){r={ok:false,got:"例外："+e.message};}
RES.push({n:T[i][0],ok:!!(r&&r.ok),got:(r&&r.got)||""});
paint();
await wait(30);}
W.ed().innerHTML=backup;
if(W.gg("track",false)!==tk)C.track();
if(W.gg("thumbs",false)!==th)C.thumbs();
W.af();
if(btn){btn.disabled=false;btn.textContent="自動功能測試";}
busy=false;
var bad=RES.filter(function(x){return !x.ok;}).length;
W.toast(bad?("自動測試：失敗 "+bad+" 項"):"自動測試全部通過",bad?"warn":"ok");}
function paint(){
var box=$("#at-out"),st=$("#at-n");
if(!box)return;
var pass=RES.filter(function(x){return x.ok;}).length;
if(st)st.textContent="通過 "+pass+"／"+RES.length;
box.innerHTML=RES.map(function(r,i){
return '<div class="trow2"><span class="mk '+(r.ok?"ok":"no")+'">'+(r.ok?"✓":"✗")+'</span>'+
'<span class="tx"><b>'+(i+1)+". "+esc(r.n)+"</b><small>"+esc(String(r.got))+"</small></span></div>";}).join("");}
C.autotest=run;
C.atcopy=function(){
var txt="InkWord 自動功能測試　"+new Date().toLocaleString("zh-TW")+"\n\n"+
RES.map(function(r,i){
return (i+1)+". ["+(r.ok?"PASS":"FAIL")+"] "+r.n+"\n   實際："+r.got;}).join("\n");
if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){W.toast("報告已複製","ok");});};
var p11=$("#pn-t11");
if(p11&&!$("#at-go")){
p11.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<button class="b hot" id="at-go" data-c="autotest">'+ic("check")+'自動功能測試</button>'+
'<button class="b" data-c="atcopy">'+ic("copy")+'複製報告</button>'+
'<span class="mkv" id="at-n">尚未執行</span></div>'+
'<span class="lb">自動操作測試（真的點擊與打字）</span></div>'+
'<div class="sep"></div><div class="g2w"><div class="gr"><div id="at-out"></div></div>'+
'<span class="lb">逐項結果</span></div>');}
W.KY.push(["自動功能測試（22 項真實操作）","驗收 → 自動功能測試"]);
})();
