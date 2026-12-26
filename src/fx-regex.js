(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwRegex=1;
function nodes(){
var out=[],w=document.createTreeWalker(W.ed(),NodeFilter.SHOW_TEXT,null),n;
while((n=w.nextNode())){
if(!n.nodeValue)continue;
var p=n.parentElement;
if(!p||p.closest(".iw-wm")||p.closest("[contenteditable='false']"))continue;
out.push(n);}
return out;}
function clear(){
$$("mark.rxhit",W.ed()).forEach(function(m){
m.parentNode.replaceChild(document.createTextNode(m.textContent),m);});
W.ed().normalize();}
function build(){
var p=$("#rx-p").value;
if(!p)return null;
var f="g"+($("#rx-i").checked?"i":"")+($("#rx-m").checked?"m":"");
try{return new RegExp(p,f);}catch(e){return null;}}
function collect(re){
var hits=[];
nodes().forEach(function(n){
re.lastIndex=0;var m;
while((m=re.exec(n.nodeValue))){
if(m[0]===""){re.lastIndex++;continue;}
hits.push({n:n,i:m.index,l:m[0].length,t:m[0]});
if(hits.length>5000)return;}});
return hits;}
function group(hits){
var map=new Map();
hits.forEach(function(h){if(!map.has(h.n))map.set(h.n,[]);map.get(h.n).push(h);});
map.forEach(function(a){a.sort(function(x,y){return y.i-x.i;});});
return map;}
function preview(){
clear();
var out=$("#rx-n"),list=$("#rx-list"),re=build();
if(!re){out.textContent="正規式錯誤或空白";list.innerHTML="";return;}
var hits=collect(re);
out.textContent="命中 "+hits.length+" 處";
list.innerHTML=hits.slice(0,150).map(function(h,i){
var s=h.n.nodeValue;
return '<div class="trow2"><span class="mk ok">'+(i+1)+'</span><span class="tx"><b>'+
esc(h.t)+"</b><small>"+esc(s.slice(Math.max(0,h.i-18),h.i))+"⟨命中⟩"+
esc(s.substr(h.i+h.l,18))+"</small></span></div>";}).join("")||'<p class="hint">沒有命中</p>';
group(hits).forEach(function(arr,n){
arr.forEach(function(h){
var r=document.createRange();
r.setStart(n,h.i);r.setEnd(n,h.i+h.l);
var mk=document.createElement("mark");mk.className="rxhit";
try{r.surroundContents(mk);}catch(e){}});});}
function replaceAll(){
clear();
var re=build();
if(!re){W.toast("正規式錯誤","err");return;}
var rep=$("#rx-r").value,hits=collect(re);
if(!hits.length){W.toast("沒有命中","warn");return;}
W.snap();
var cnt=0;
group(hits).forEach(function(arr,n){
arr.forEach(function(h){
var r=document.createRange();
r.setStart(n,h.i);r.setEnd(n,h.i+h.l);
var one=new RegExp(re.source,re.flags.replace("g",""));
var txt=h.t.replace(one,rep);
r.deleteContents();
r.insertNode(document.createTextNode(txt));cnt++;});});
W.ed().normalize();W.af();
W.toast("已取代 "+cnt+" 處","ok");
preview();}
C.regex=function(){
W.modal("mo-rx","正規表示式尋找／取代",
'<div class="gr" style="flex-wrap:wrap;gap:8px">'+
'<input class="mkin" id="rx-p" style="width:230px" placeholder="例如 \\d{3}-\\d{4}">'+
'<label class="b" style="padding:4px 7px"><input type="checkbox" class="sw" id="rx-i">忽略大小寫</label>'+
'<label class="b" style="padding:4px 7px"><input type="checkbox" class="sw" id="rx-m">多行</label>'+
'<input class="mkin" id="rx-r" style="width:190px" placeholder="取代為（可用 $1）">'+
'<button class="b hot" id="rx-go">'+ic("search")+'預覽命中</button>'+
'<button class="b amb" id="rx-rep">'+ic("check")+'全部取代</button>'+
'<span class="mkv" id="rx-n">尚未搜尋</span></div>'+
'<div class="dv"></div><div id="rx-list"></div>',true);
var d=$("#mo-rx");
d.classList.add("on");
if(!d.__b){d.__b=1;
$("#rx-go").onclick=preview;
$("#rx-rep").onclick=replaceAll;
$("#rx-p").addEventListener("keydown",function(e){
if(e.key==="Enter"){e.preventDefault();preview();}});
d.addEventListener("click",function(e){
if(e.target.closest("[data-x]")||e.target===d)clear();});}};
var g=document.querySelector("#pn-t1 .g2w:last-child .gr");
if(g&&!g.querySelector('[data-c="regex"]'))
g.insertAdjacentHTML("beforeend",
'<button class="b" data-c="regex">'+ic("search")+'正規尋找</button>');
W.KY.push(["正規表示式尋找／取代","常用 → 編輯 → 正規尋找"]);
})();
