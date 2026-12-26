(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwTableOps=1;
function curTable(){
var s=getSelection();
if(s&&s.rangeCount){
var n=s.anchorNode,e=n&&n.nodeType===3?n.parentElement:n;
if(e&&e.closest){var t=e.closest("table");if(t&&W.ed().contains(t))return t;}}
return W.ed().querySelector("table");}
function rows(t){return Array.prototype.slice.call(t.querySelectorAll("tr"));}
function cells(tr){return Array.prototype.slice.call(tr.querySelectorAll("th,td"));}
function head(t){var r=rows(t)[0];return r&&r.querySelector("th")?r:null;}
function fillCols(){
var sel=$("#ts-col");if(!sel)return;
var t=curTable();
if(!t){sel.innerHTML='<option value="0">沒有表格</option>';return;}
var h=head(t),r=h||rows(t)[0];
var names=cells(r).map(function(c,i){
return (c.textContent||"").trim()||("第 "+(i+1)+" 欄");});
var html=names.map(function(n,i){
return '<option value="'+i+'">'+n+"</option>";}).join("");
sel.innerHTML=html;
var f=$("#tf-col");if(f)f.innerHTML=html;}
C.tsort=function(){
var t=curTable();
if(!t){W.toast("請先點進表格","warn");return;}
var ci=+$("#ts-col").value,desc=$("#ts-dir").value==="desc";
var h=head(t),all=rows(t),body=h?all.slice(1):all;
var num=body.every(function(tr){
var c=cells(tr)[ci];
return !c||/^[-+]?[\d.,%\s]*$/.test(c.textContent||"");});
function key(tr){
var c=cells(tr)[ci],v=((c&&c.textContent)||"").trim();
return num?(parseFloat(v.replace(/[,%\s]/g,""))||0):v;}
W.snap();
body.sort(function(a,b){
var x=key(a),y=key(b);
var r=num?(x-y):String(x).localeCompare(String(y),"zh-Hant");
return desc?-r:r;});
var par=(h&&h.parentNode)||t.querySelector("tbody")||t;
body.forEach(function(tr){par.appendChild(tr);});
W.af();
var hr=head(t);
if(hr){cells(hr).forEach(function(c){c.removeAttribute("data-sort");});
var hc=cells(hr)[ci];
if(hc)hc.setAttribute("data-sort",desc?"desc":"asc");}
body.forEach(function(tr){var c=cells(tr)[ci];
if(c){c.classList.add("sortflash");
setTimeout(function(){c.classList.remove("sortflash");},900);}});
var nm=hr?((cells(hr)[ci]||{}).textContent||""):"";
W.toast("已依「"+(nm.trim()||("第 "+(ci+1)+" 欄"))+"」"+
(desc?"大到小":"小到大")+"排序 "+body.length+" 列（"+(num?"數值":"文字")+"）","ok");};
C.tfilter=function(){
var t=curTable();
if(!t){W.toast("請先點進表格","warn");return;}
var ci=+$("#tf-col").value,q=($("#tf-q").value||"").trim();
var h=head(t),body=h?rows(t).slice(1):rows(t),n=0;
body.forEach(function(tr){
var c=cells(tr)[ci],v=(c&&c.textContent)||"";
var ok=!q||v.indexOf(q)>=0;
tr.style.display=ok?"":"none";
if(ok)n++;});
W.af();W.toast("顯示 "+n+" 列／共 "+body.length+" 列","ok");};
C.tunfilter=function(){
var t=curTable();if(!t)return;
rows(t).forEach(function(tr){tr.style.display="";});
W.af();W.toast("已還原全部列","ok");};
var p5=$("#pn-t5");
if(p5&&!$("#ts-col")){
p5.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<select class="sel" id="ts-col" style="width:110px"></select>'+
'<select class="sel" id="ts-dir" style="width:78px">'+
'<option value="asc">小到大／A→Z</option><option value="desc">大到小／Z→A</option></select>'+
'<button class="b hot" data-c="tsort">'+ic("check")+'排序</button>'+
'</div><span class="lb">排序</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<select class="sel" id="tf-col" style="width:110px"></select>'+
'<input class="mkin" id="tf-q" placeholder="包含文字" style="width:110px">'+
'<button class="b" data-c="tfilter">'+ic("search")+'篩選</button>'+
'<button class="b" data-c="tunfilter">'+ic("undo")+'還原</button>'+
'</div><span class="lb">篩選</span></div>');
document.addEventListener("selectionchange",function(){
clearTimeout(window.__tsT);window.__tsT=setTimeout(fillCols,200);});
fillCols();}
W.KY.push(["表格排序／篩選","表格分頁，先點進表格"]);
})();
