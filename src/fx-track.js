(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwTrack=1;
var on=W.gg("track",false),AU=W.gg("author","你"),seq=0,comp=false;
function nid(){return "tk"+Date.now().toString(36)+(seq++);}
function ok(n){
var e=n&&n.nodeType===3?n.parentElement:n;
if(!e||!e.closest)return false;
if(e.closest("[contenteditable='false']"))return false;
return W.ed().contains(e);}
function blockOf(n){
var e=n&&n.nodeType===3?n.parentElement:n;
while(e&&e.parentNode!==W.ed())e=e.parentElement;
return e&&e.parentNode===W.ed()?e:null;}
function stamp(el,kind){
el.classList.add("tk");
el.setAttribute("data-tk",nid());
el.setAttribute("data-au",AU);
el.setAttribute("data-ts",new Date().toISOString());
if(kind)el.setAttribute("data-tkb",kind);
return el;}
function wrap(node,tag){
var el=document.createElement(tag);
return stamp(el,null).appendChild(node).parentNode;}
function cr(){
var s=getSelection();
if(!s||!s.rangeCount)return null;
var r=s.getRangeAt(0);
return ok(r.commonAncestorContainer)?r:null;}
function after(el){
var s=getSelection(),r=document.createRange();
try{r.setStartAfter(el);r.collapse(true);
s.removeAllRanges();s.addRange(r);
if(W.setRange)W.setRange(r);}catch(e){}}
function atStart(r,blk){
var t=document.createRange();
t.selectNodeContents(blk);t.setEnd(r.startContainer,r.startOffset);
return t.toString()==="";}
function delRange(r){
var el=document.createElement("del");
stamp(el,null);
el.appendChild(r.extractContents());
r.insertNode(el);after(el);return true;}
function insText(t){
var r=cr();
if(!r)return false;
if(!r.collapsed){delRange(r);r=cr();if(!r)return false;}
var el=document.createElement("ins");
stamp(el,null);
el.appendChild(document.createTextNode(t));
r.insertNode(el);after(el);return true;}
function back(){
var r=cr();
if(!r)return false;
if(!r.collapsed)return delRange(r);
var n=r.startContainer,o=r.startOffset;
if(n.nodeType===3&&o>0){r.setStart(n,o-1);return delRange(r);}
if(n.nodeType===3&&o===0){
var p=n.previousSibling;
if(p&&p.nodeType===3&&p.length){r.setStart(p,p.length-1);r.setEnd(n,0);return delRange(r);}}
return false;}
function fwd(){
var r=cr();
if(!r)return false;
if(!r.collapsed)return delRange(r);
var n=r.startContainer,o=r.startOffset;
if(n.nodeType===3&&o<n.length){r.setEnd(n,o+1);return delRange(r);}
return false;}
function markNewBlock(){
var r=cr();if(!r)return;
var b=blockOf(r.startContainer);
if(b&&!b.getAttribute("data-tk")&&!b.classList.contains("iw-wm")){
b.classList.add("tkb");stamp(b,"ins");list();}}
W.ed().addEventListener("beforeinput",function(e){
if(!on||comp)return;
var t=e.inputType;
if((t==="insertText"||t==="insertFromPaste"||t==="insertReplacementText")&&e.data){
if(insText(e.data)){e.preventDefault();W.af();list();}return;}
if(t==="insertParagraph"||t==="insertLineBreak"){setTimeout(markNewBlock,0);return;}
if(t==="deleteContentBackward"){
var r=cr();
if(r&&r.collapsed){
var b=blockOf(r.startContainer);
if(b&&atStart(r,b)){
var p=b.previousElementSibling;
while(p&&(p.classList.contains("iw-wm")||p.getAttribute("data-tkb")==="del"))p=p.previousElementSibling;
if(p){e.preventDefault();p.classList.add("tkb");stamp(p,"del");W.af();list();return;}}}
if(back()){e.preventDefault();W.af();list();}return;}
if(t==="deleteContentForward"){if(fwd()){e.preventDefault();W.af();list();}return;}
if(t==="deleteContent"||t==="deleteByCut"||t==="deleteByDrag"){
var r2=cr();
if(r2&&!r2.collapsed&&delRange(r2)){e.preventDefault();W.af();list();}}});
W.ed().addEventListener("compositionstart",function(){comp=true;});
W.ed().addEventListener("compositionend",function(e){
comp=false;
if(!on||!e.data)return;
var s=getSelection();
if(!s||!s.rangeCount)return;
var r=s.getRangeAt(0),n=r.startContainer;
if(n.nodeType!==3||!ok(n))return;
var len=e.data.length,end=r.startOffset;
if(end<len)return;
var wr=document.createRange();
wr.setStart(n,end-len);wr.setEnd(n,end);
var el=document.createElement("ins");
stamp(el,null);
el.appendChild(wr.extractContents());
wr.insertNode(el);after(el);W.af();list();});
function unmark(el){
el.classList.remove("tk","tkb");
["data-tk","data-tkb","data-au","data-ts"].forEach(function(a){el.removeAttribute(a);});}
function accept(el){
var b=el.getAttribute("data-tkb");
if(b==="ins"){unmark(el);return;}
if(b==="del"){el.remove();return;}
var p=el.parentNode;
if(el.tagName==="DEL")p.removeChild(el);
else{while(el.firstChild)p.insertBefore(el.firstChild,el);p.removeChild(el);}}
function reject(el){
var b=el.getAttribute("data-tkb");
if(b==="del"){unmark(el);return;}
if(b==="ins"){el.remove();return;}
var p=el.parentNode;
if(el.tagName==="INS")p.removeChild(el);
else{while(el.firstChild)p.insertBefore(el.firstChild,el);p.removeChild(el);}}
function done(){W.ed().normalize();W.af();list();}
function list(){
var box=$("#tk-list"),n=$("#tk-n");
if(!box)return;
var els=$$(".tk",W.ed());
if(n)n.textContent=els.length+" 項修訂";
box.innerHTML=els.slice(0,200).map(function(el){
var i=el.tagName==="INS"||el.getAttribute("data-tkb")==="ins";
var t=(el.textContent||"").replace(/ /g,"␣").replace(/\n/g,"⏎").trim()||"（空白）";
return '<div class="trow2"><span class="mk '+(i?"ok":"no")+'">'+(i?"新增":"刪除")+'</span>'+
'<span class="tx"><b>'+esc(t.slice(0,34))+'</b><small>'+
esc(el.getAttribute("data-au")||"")+" · "+(el.getAttribute("data-ts")||"").slice(11,19)+
'</small></span><span class="gr" style="gap:4px">'+
'<button class="b" data-tkok="'+el.getAttribute("data-tk")+'">接受</button>'+
'<button class="b" data-tkno="'+el.getAttribute("data-tk")+'">拒絕</button></span></div>';
}).join("")||'<p class="hint">目前沒有修訂。開啟追蹤後，打字、空白、換行與刪除都會被記錄。</p>';}
document.addEventListener("click",function(e){
var a=e.target.closest("[data-tkok]"),b=e.target.closest("[data-tkno]");
if(!a&&!b)return;
var id=(a||b).getAttribute(a?"data-tkok":"data-tkno");
var el=W.ed().querySelector('.tk[data-tk="'+id+'"]');
if(!el)return;
W.snap();
if(a)accept(el);else reject(el);
done();W.toast(a?"已接受該修訂":"已拒絕該修訂","ok");});
C.track=function(){
on=!on;W.ss("track",on);
var b=$('[data-c="track"]');
if(b)b.classList.toggle("hot",on);
list();W.toast(on?"追蹤修訂：開":"追蹤修訂：關","ok");};
C.tkall=function(){
var els=$$(".tk",W.ed());
if(!els.length){W.toast("沒有修訂","warn");return;}
W.snap();els.forEach(accept);done();W.toast("已接受 "+els.length+" 項","ok");};
C.tknone=function(){
var els=$$(".tk",W.ed());
if(!els.length){W.toast("沒有修訂","warn");return;}
W.snap();els.forEach(reject);done();W.toast("已拒絕 "+els.length+" 項","ok");};
var p9=$("#pn-t9");
if(p9&&!$("#tk-list")){
p9.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<button class="b '+(on?"hot":"")+'" data-c="track">'+ic("check")+'追蹤修訂</button>'+
'<button class="b" data-c="tkall">'+ic("check")+'全部接受</button>'+
'<button class="b" data-c="tknone">'+ic("undo")+'全部拒絕</button>'+
'<span class="mkv" id="tk-n">0 項修訂</span></div><span class="lb">修訂</span></div>'+
'<div class="sep"></div><div class="g2w"><div class="gr"><div id="tk-list"></div></div>'+
'<span class="lb">逐項接受／拒絕</span></div>');
list();}
W.KY.push(["追蹤修訂（含空白／換行／整行刪除）","校對 → 追蹤修訂"]);
})();
