(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwFix5=1;
var COL=["#3d5ef0","#ff2d9b","#00c2d1","#7ed321","#f5a623","#8b5cf6","#ef4444","#0f1728","#94a3b8"];
var st={c:COL[0],w:2,r:4},saved=null,pal=null;
function inEd(n){try{return W.ed().contains(n);}catch(e){return false;}}
function grab(){
var s=getSelection();
if(s&&s.rangeCount&&inEd(s.getRangeAt(0).commonAncestorContainer))
saved=s.getRangeAt(0).cloneRange();}
document.addEventListener("selectionchange",grab);
function restore(){
if(!saved)return false;
try{
var s=getSelection();
s.removeAllRanges();s.addRange(saved);
if(W.setRange)W.setRange(saved);
return true;
}catch(e){return false;}}
function live(){
if(!saved)return;
var n=saved.commonAncestorContainer,el=n.nodeType===3?n.parentElement:n;
var sp=el&&el.closest?el.closest(".iwframed"):null;
if(sp){
sp.style.borderWidth=st.w+"px";
sp.style.borderRadius=st.r+"px";
sp.style.borderColor=st.c;
W.af();}}
function apply(){
if(!restore()||!saved||saved.collapsed){W.toast("請先選取要加框的文字","warn");return;}
W.snap();
var r=saved.cloneRange(),frag=r.extractContents();
var sp=document.createElement("span");
sp.className="iwframed";
sp.style.borderWidth=st.w+"px";
sp.style.borderColor=st.c;
sp.style.borderRadius=st.r+"px";
sp.appendChild(frag);
r.insertNode(sp);
var s=getSelection(),nr=document.createRange();
nr.selectNodeContents(sp);
s.removeAllRanges();s.addRange(nr);
saved=nr.cloneRange();
if(W.setRange)W.setRange(saved);
W.af();W.toast("已加框","ok");}
function clearFrame(){
var n=0;
$$(".iwframed",W.ed()).forEach(function(sp){
var p=sp.parentNode;
while(sp.firstChild)p.insertBefore(sp.firstChild,sp);
p.removeChild(sp);n++;});
W.ed().normalize();W.af();
W.toast(n?("已清除 "+n+" 個框"):"沒有框可清除",n?"ok":"warn");}
function build(){
pal=document.createElement("div");
pal.id="frpal";
pal.innerHTML='<div class="sw">'+COL.map(function(c){
return '<button data-c2="'+c+'" style="background:'+c+'" title="'+c+'"></button>';}).join("")+"</div>"+
'<div class="row"><span>框線粗細</span><input type="range" id="fr-w" min="1" max="6" step="1" value="'+st.w+'"><b id="fr-wv">'+st.w+'px</b></div>'+
'<div class="row"><span>圓角</span><input type="range" id="fr-r" min="0" max="14" step="1" value="'+st.r+'"><b id="fr-rv">'+st.r+'px</b></div>'+
'<div class="acts"><button class="b hot" id="fr-ok">'+ic("check")+'套用</button>'+
'<button class="b" id="fr-cl">'+ic("undo")+'清除全部框</button></div>';
document.body.appendChild(pal);
pal.addEventListener("mousedown",function(e){e.preventDefault();});
pal.addEventListener("click",function(e){
var b=e.target.closest("[data-c2]");
if(b){
st.c=b.getAttribute("data-c2");
$$("[data-c2]",pal).forEach(function(x){x.classList.toggle("on",x===b);});
apply();return;}
if(e.target.closest("#fr-ok")){apply();return;}
if(e.target.closest("#fr-cl"))clearFrame();});
pal.querySelector("#fr-w").addEventListener("input",function(){
st.w=+this.value;pal.querySelector("#fr-wv").textContent=st.w+"px";live();});
pal.querySelector("#fr-r").addEventListener("input",function(){
st.r=+this.value;pal.querySelector("#fr-rv").textContent=st.r+"px";live();});}
function open(btn){
if(!pal)build();
var r=(btn||$("#pn-t1")).getBoundingClientRect();
pal.style.left=Math.max(8,Math.min(r.left,innerWidth-274))+"px";
pal.style.top=Math.min(r.bottom+8,innerHeight-190)+"px";
pal.classList.add("on");
$$("[data-c2]",pal).forEach(function(x){
x.classList.toggle("on",x.getAttribute("data-c2")===st.c);});}
C.iwframe=function(ev){
grab();
if(pal&&pal.classList.contains("on")){pal.classList.remove("on");return;}
open((ev&&ev.currentTarget)||$("#pn-t1 button[aria-label='加框']"));};
C.iwpagebreak=function(){
W.snap();
var ed=W.ed();
var el=document.createElement("div");
el.className="iwpagebreak";
el.setAttribute("contenteditable","false");
el.innerHTML="<span>分頁</span>";
var p=document.createElement("p");
p.innerHTML="<br>";
var s=getSelection(),r=s&&s.rangeCount?s.getRangeAt(0):null,blk=null;
if(r&&ed.contains(r.commonAncestorContainer)){
blk=r.commonAncestorContainer;
blk=blk.nodeType===3?blk.parentElement:blk;
while(blk&&blk.parentNode!==ed)blk=blk.parentElement;}
if(blk&&blk.parentNode===ed){
blk.parentNode.insertBefore(el,blk.nextSibling);
blk.parentNode.insertBefore(p,el.nextSibling);}
else{
var wm=ed.querySelector(".iw-wm");
if(wm){ed.insertBefore(el,wm);ed.insertBefore(p,wm);}
else{ed.appendChild(el);ed.appendChild(p);}}
var nr=document.createRange();
nr.setStart(p,0);nr.collapse(true);
s.removeAllRanges();s.addRange(nr);
if(W.setRange)W.setRange(nr);
W.af();
el.scrollIntoView({block:"center",behavior:"smooth"});
W.toast("已插入分頁符（第一次就生效）","ok");};
document.addEventListener("mousedown",function(e){
if(!pal||!pal.classList.contains("on"))return;
if(e.target.closest("#frpal")||e.target.closest("[data-c='iwframe']"))return;
pal.classList.remove("on");},true);
document.addEventListener("keydown",function(e){
if(e.key==="Escape"&&pal)pal.classList.remove("on");},true);
function rebind(){
var fb=$("#pn-t1 button[aria-label='加框']");
if(!fb)$$("#pn-t1 button").forEach(function(b){
if((b.textContent||"").indexOf("加框")>=0)fb=b;});
if(fb){
fb.setAttribute("data-c","iwframe");
fb.setAttribute("aria-label","加框");
fb.title="把選取的字框起來（可選色／粗細／圓角）";
fb.innerHTML='<svg class="ic" viewBox="0 0 24 24" style="fill:none;width:19px;height:19px">'+
'<rect x="2.6" y="4.2" width="18.8" height="15.6" rx="3" style="fill:none;stroke:currentColor" stroke-width="1.5"/>'+
'<path d="M9 16.6V7.4h6.2M9 11.9h4.6" style="fill:none;stroke:currentColor" stroke-width="2.4"/></svg>';}
$$("#pn-t2 button").forEach(function(b){
if((b.textContent||"").trim()==="分頁")b.setAttribute("data-c","iwpagebreak");});}
rebind();setTimeout(rebind,600);setTimeout(rebind,1600);
W.KY.push(["加框（自訂色／粗細／圓角）","常用 → 加框"],
["真正的分頁符","插入 → 分頁"]);
})();
