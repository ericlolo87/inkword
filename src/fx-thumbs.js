(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwThumbs=1;
var SC=.14,MAX=40,on=W.gg("thumbs",false),
dock=W.gg("thdock","right"),size=W.gg("thsize",136),box=null,T=null;
function scroller(){
var n=W.ed().parentElement;
while(n&&n!==document.body){
var s=getComputedStyle(n);
if(/(auto|scroll)/.test(s.overflowY)&&n.scrollHeight>n.clientHeight+4)return n;
n=n.parentElement;}
return document.scrollingElement||document.documentElement;}
function segs(){
var ed=W.ed(),top=ed.getBoundingClientRect().top,out=[0];
$$(".iwpagebreak",ed).forEach(function(b){
var y=Math.round(b.getBoundingClientRect().top-top);
if(y>10)out.push(y);});
out.push(Math.max(900,ed.scrollHeight));
var s=[];
for(var i=0;i<out.length-1;i++){
var h=out[i+1]-out[i];
if(h>40)s.push([out[i],h]);}
if(!s.length)s=[[0,900]];
return s.slice(0,MAX);}
function mark(){
if(!box)return;
var y=scroller().scrollTop||0,sg=segs(),best=0;
for(var i=0;i<sg.length;i++)if(y>=sg[i][0]-60)best=i;
Array.prototype.forEach.call(box.children,function(c,j){c.classList.toggle("on",j===best);});}
function build(){
if(!box||!on)return;
var ed=W.ed(),w=ed.clientWidth||760,sg=segs();
box.style.setProperty("--tw",size+"px");
box.dataset.dock=dock;
box.innerHTML="";
sg.forEach(function(s,i){
var t=document.createElement("div");
t.className="thumb";t.dataset.y=s[0];
var h=Math.max(30,Math.round(s[1]*(size/970)));
t.style.height=h+"px";
if(dock==="top"||dock==="bottom")t.style.width=Math.round(h*.72)+"px";
var inner=document.createElement("div");
inner.className="tin";
inner.style.width=w+"px";
inner.style.transform="scale("+(h/s[1])+") translateY("+(-s[0])+"px)";
inner.innerHTML=ed.innerHTML;
t.appendChild(inner);
var lb=document.createElement("span");
lb.className="tn";lb.textContent=i+1;
t.appendChild(lb);
box.appendChild(t);});
mark();}
function sync(){
var b=$('[data-c="thumbs"]');if(b)b.classList.toggle("hot",on);
var d=$("#th-dock");if(d)d.value=dock;
var r=$("#th-size");if(r)r.value=size;}
C.thumbs=function(){
on=!on;W.ss("thumbs",on);
box.classList.toggle("on",on);
sync();if(on)build();
W.toast(on?"縮圖側欄：開":"縮圖側欄：關","ok");};
box=document.createElement("div");
box.className="thumbs"+(on?" on":"");
box.id="thumbs";
document.body.appendChild(box);
box.addEventListener("click",function(e){
var t=e.target.closest(".thumb");
if(!t)return;
scroller().scrollTo({top:+t.dataset.y||0,behavior:"smooth"});});
scroller().addEventListener("scroll",function(){clearTimeout(T);T=setTimeout(mark,120);});
new MutationObserver(function(){
if(!on)return;
clearTimeout(window.__thT);window.__thT=setTimeout(build,900);
}).observe(W.ed(),{childList:true,subtree:true,characterData:true});
var p4=$("#pn-t4");
if(p4&&!$("#th-dock")){
p4.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<button class="b '+(on?"hot":"")+'" data-c="thumbs">'+ic("outline")+'縮圖側欄</button>'+
'<select class="sel" id="th-dock" style="width:88px">'+
'<option value="right">靠右</option><option value="left">靠左</option>'+
'<option value="top">靠上</option><option value="bottom">靠下</option></select>'+
'<input type="range" id="th-size" min="90" max="240" step="6" value="'+size+'">'+
'<span class="mkv" id="th-sv">'+size+'px</span>'+
'</div><span class="lb">頁面縮圖</span></div>');
$("#th-dock").onchange=function(){
dock=this.value;W.ss("thdock",dock);build();W.toast("縮圖位置："+this.selectedOptions[0].text,"ok");};
$("#th-size").oninput=function(){
size=+this.value;W.ss("thsize",size);
$("#th-sv").textContent=size+"px";build();};}
sync();
if(on)setTimeout(build,700);
W.KY.push(["縮圖側欄（左右上下＋大小）","檢視 → 頁面縮圖"]);
})();
