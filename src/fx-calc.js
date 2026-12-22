/* InkWord calc · 完成代碼 #119 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,esc=W.esc,ic=W.ic,ins=W.ins,C=W.C;
window.__iwCalc=1;
var CALC={prec:4,hist:W.gg("calchist",[]),last:null};
function evalExpr(src){
var t=String(src).replace(/\s+/g,"").replace(/×/g,"*").replace(/÷/g,"/")
.replace(/（/g,"(").replace(/）/g,")").replace(/，/g,",");
var p=0;
function peek(){return t.charAt(p);}
function eat(c){if(t.charAt(p)===c){p++;return true;}return false;}
function num(){var st=p;
while(p<t.length&&/[0-9.]/.test(t.charAt(p)))p++;
if(st===p)throw new Error("需要數字");
var v=parseFloat(t.slice(st,p));
if(isNaN(v))throw new Error("數字格式錯");
if(eat("%"))v=v/100;
return v;}
function prim(){
if(eat("(")){var v=expr();if(!eat(")"))throw new Error("缺少 )");return v;}
if(/[0-9.]/.test(peek()))return num();
var st=p;
while(p<t.length&&/[a-zA-Z]/.test(t.charAt(p)))p++;
var name=t.slice(st,p).toLowerCase();
if(!name)throw new Error("無法解析");
if(name==="pi")return Math.PI;
if(name==="e")return Math.E;
if(!eat("("))throw new Error("函數需要 (");
var args=[expr()];
while(eat(","))args.push(expr());
if(!eat(")"))throw new Error("缺少 )");
var F={sqrt:Math.sqrt,abs:Math.abs,round:Math.round,floor:Math.floor,
ceil:Math.ceil,sin:Math.sin,cos:Math.cos,tan:Math.tan,ln:Math.log,
log:function(x){return Math.log(x)/Math.LN10;},exp:Math.exp,
min:Math.min,max:Math.max,pow:Math.pow,
sum:function(){var s=0;for(var i=0;i<arguments.length;i++)s+=arguments[i];return s;},
avg:function(){var s=0;for(var i=0;i<arguments.length;i++)s+=arguments[i];
return s/arguments.length;}};
if(!F[name])throw new Error("未知函數 "+name);
return F[name].apply(null,args);}
function unary(){if(eat("-"))return -unary();if(eat("+"))return unary();return prim();}
function power(){var b=unary();if(eat("^"))return Math.pow(b,power());return b;}
function term(){var v=power();
for(;;){
if(eat("*"))v*=power();
else if(eat("/")){var d=power();if(d===0)throw new Error("除以 0");v/=d;}
else return v;}}
function expr(){var v=term();
for(;;){if(eat("+"))v+=term();else if(eat("-"))v-=term();else return v;}}
var r=expr();
if(p<t.length)throw new Error("多餘字元："+t.slice(p));
if(!isFinite(r))throw new Error("結果無限大");
return r;}
function fmt(v){return (+v.toFixed(CALC.prec)).toString();}
function nums(t){var m=String(t).match(/-?[0-9]+(?:\.[0-9]+)?/g);
return m?m.map(parseFloat):[];}
function panel(){
var keys=["7","8","9","/","(","⌫","4","5","6","*",")","C",
"1","2","3","-","^","%","0",".","+","sqrt(","=","插入"];
var kh=keys.map(function(k){
var cls=(k==="="||k==="插入")?"eq":(/[+\-*/^%()]/.test(k)?"op":"");
return '<button class="'+cls+'" data-k="'+esc(k)+'">'+esc(k)+"</button>";}).join("");
var st=[["sum","加總"],["avg","平均"],["max","最大"],["min","最小"],
["count","個數"],["prod","乘積"]].map(function(x){
return '<button class="b" data-cs="'+x[0]+'">'+ic("hash")+x[1]+"</button>";}).join("");
var tb=[["colsum","本欄加總"],["colavg","本欄平均"],["rowsum","本列加總"],
["rowavg","本列平均"]].map(function(x){
return '<button class="b" data-ct="'+x[0]+'">'+ic("grid")+x[1]+"</button>";}).join("");
return '<div class="calcw"><div class="calcmain">'+
'<input id="calc-in" placeholder="例如 (12+8)*3/4 、 sqrt(2) 、 2^10 、 avg(3,7,11)">'+
'<div id="calc-out">0</div><div class="keys">'+kh+"</div></div>"+
'<div class="mkgrp"><span>選取範圍統計</span><div class="mkq">'+st+"</div>"+
'<span style="margin-top:6px">表格（游標在表格內）</span><div class="mkq">'+tb+"</div></div>"+
'<div class="mkgrp"><span>小數位數</span><div class="mkrow">'+
'<input class="mksl" id="calc-prec" type="range" min="0" max="10" step="1" value="4">'+
'<span class="mkv" id="calc-precv">4 位</span></div>'+
'<span style="margin-top:6px">歷史</span><div id="calc-hist"></div>'+
'<div class="mkq" style="margin-top:6px">'+
'<button class="b" id="calc-clear">'+ic("trash")+'清除歷史</button>'+
'<button class="b" id="calc-copy">'+ic("copy")+'複製結果</button></div></div></div>';}
function renderHist(){var b=$("#calc-hist");if(!b)return;
if(!CALC.hist.length){b.innerHTML='<span class="hint">尚無計算紀錄</span>';return;}
var h="";
for(var i=CALC.hist.length-1;i>=0;i--){var r=CALC.hist[i];
h+='<div class="chist"><b>'+esc(r.r)+"</b><span>"+esc(r.e)+"</span>"+
'<button class="mb" data-hi="'+i+'">插入</button></div>';}
b.innerHTML=h;}
function run(push){
var inp=$("#calc-in"),out=$("#calc-out");
if(!inp||!out)return;
var src=inp.value.trim();
if(!src){out.className="";out.textContent="0";CALC.last=null;return;}
try{var v=evalExpr(src);
out.className="";out.textContent=fmt(v);
CALC.last={e:src,r:fmt(v)};
if(push){CALC.hist.push(CALC.last);
if(CALC.hist.length>40)CALC.hist.shift();
W.ss("calchist",CALC.hist);renderHist();}}
catch(e){out.className="err";out.textContent=e.message;CALC.last=null;}}
function statSel(kind){
var t=W.sel();
if(!t.trim()){W.toast("請先選取含有數字的文字","warn");return;}
var ns=nums(t);
if(!ns.length){W.toast("選取範圍內沒有數字","warn");return;}
var v,label;
if(kind==="sum"){v=ns.reduce(function(a,b){return a+b;},0);label="加總";}
else if(kind==="avg"){v=ns.reduce(function(a,b){return a+b;},0)/ns.length;label="平均";}
else if(kind==="max"){v=Math.max.apply(null,ns);label="最大";}
else if(kind==="min"){v=Math.min.apply(null,ns);label="最小";}
else if(kind==="count"){v=ns.length;label="個數";}
else{v=ns.reduce(function(a,b){return a*b;},1);label="乘積";}
var r=fmt(v);
CALC.hist.push({e:label+"("+ns.join(",")+")",r:r});
W.ss("calchist",CALC.hist);renderHist();
var o=$("#calc-out");if(o){o.className="";o.textContent=r;}
var i3=$("#calc-in");if(i3)i3.value=kind+"("+ns.join(",")+")";
CALC.last={e:label,r:r};
ins('<span class="framed" style="border-color:#00c27a">'+esc(label)+" "+esc(r)+
"</span>&nbsp;");
W.toast(label+"＝"+r+"（"+ns.length+" 個數字）","ok");}
function statTable(kind){
var t=W.tableAt();
if(!t){W.toast("游標不在表格內","warn");return;}
var s=getSelection(),n=s.anchorNode;
var el=n?(n.nodeType===3?n.parentElement:n):null;
var td=el?el.closest("td,th"):null,tr=el?el.closest("tr"):null;
if(!td||!tr){W.toast("游標不在儲存格","warn");return;}
var idx=td.cellIndex,ns=[];
if(kind.indexOf("col")===0){
for(var r=1;r<t.rows.length;r++){
var c=t.rows[r].cells[idx];if(!c)continue;
var v=nums(c.textContent);if(v.length)ns.push(v[0]);}}
else{for(var c2=0;c2<tr.cells.length;c2++){
var v2=nums(tr.cells[c2].textContent);if(v2.length)ns.push(v2[0]);}}
if(!ns.length){W.toast("這個欄／列沒有數字（第一列視為標題）","warn");return;}
var isAvg=kind.indexOf("avg")>0;
var v3=isAvg?ns.reduce(function(x,y){return x+y;},0)/ns.length
:ns.reduce(function(x,y){return x+y;},0);
var label=(kind.indexOf("col")===0?"本欄":"本列")+(isAvg?"平均":"加總");
var r2=fmt(v3),row=t.insertRow(-1);
for(var k=0;k<t.rows[0].cells.length;k++)row.insertCell().innerHTML="<br>";
row.cells[0].innerHTML="<b>"+esc(label)+"</b>";
if(kind.indexOf("col")===0)row.cells[idx].innerHTML="<b>"+esc(r2)+"</b>";
else row.cells[1].innerHTML="<b>"+esc(r2)+"</b>";
W.snap();W.af();
CALC.hist.push({e:label+"("+ns.join(",")+")",r:r2});
W.ss("calchist",CALC.hist);renderHist();
W.toast(label+"＝"+r2+"，已新增結果列","ok");}
W.addTab("t8","計算");
W.addPanel("t8",panel());
W.addTitle("calc","計算","hash");
C.calc=function(){W.setTab("t8");var i=$("#calc-in");if(i)i.focus();};
$("#calc-in").addEventListener("input",function(){run(false);});
$("#calc-in").addEventListener("keydown",function(e){
if(e.key==="Enter"){e.preventDefault();run(true);}});
$("#calc-prec").addEventListener("input",function(){
CALC.prec=+this.value;$("#calc-precv").textContent=this.value+" 位";run(false);});
$("#calc-clear").onclick=function(){CALC.hist=[];W.ss("calchist",[]);
renderHist();W.toast("已清除歷史","ok");};
$("#calc-copy").onclick=function(){
if(!CALC.last){W.toast("目前沒有結果","warn");return;}
if(navigator.clipboard)navigator.clipboard.writeText(CALC.last.r)
.then(function(){W.toast("已複製結果","ok");});};
document.addEventListener("click",function(e){
var k=e.target.closest("[data-k]");
if(k){var v=k.getAttribute("data-k"),i2=$("#calc-in");
if(v==="C")i2.value="";
else if(v==="⌫")i2.value=i2.value.slice(0,-1);
else if(v==="="){run(true);return;}
else if(v==="插入"){run(true);if(CALC.last)ins(esc(CALC.last.r));return;}
else i2.value+=v;
i2.focus();run(false);return;}
var hi=e.target.closest("[data-hi]");
if(hi){var r=CALC.hist[+hi.getAttribute("data-hi")];if(r)ins(esc(r.r));return;}
var cs=e.target.closest("[data-cs]");
if(cs){statSel(cs.getAttribute("data-cs"));return;}
var ct=e.target.closest("[data-ct]");
if(ct){statTable(ct.getAttribute("data-ct"));return;}});
W.ed().addEventListener("input",function(e){
if(!e||e.data!=="=")return;
var s=getSelection();
if(!s.rangeCount||!s.isCollapsed)return;
var n=s.anchorNode;
if(!n||n.nodeType!==3)return;
var off=s.anchorOffset,txt=n.nodeValue.slice(0,off-1);
var m=txt.match(/([0-9][0-9+\-*/().^\s]{1,60})$/);
if(!m)return;
var src=m[1].trim();
if(!/[+\-*/^]/.test(src))return;
try{var v=evalExpr(src);}catch(err){return;}
var res=fmt(v),r=document.createRange();
r.setStart(n,off);r.collapse(true);
r.insertNode(document.createTextNode(res));
var nr=document.createRange();
nr.setStart(n,off+res.length);nr.collapse(true);
W.setRange(nr);W.snap();W.af();
W.toast(src+" = "+res,"ok");});
document.addEventListener("keydown",function(e){
if((e.ctrlKey||e.metaKey)&&e.altKey&&e.key.toLowerCase()==="c"){
e.preventDefault();e.stopPropagation();C.calc();}},true);
W.KY.push(["計算分頁","Ctrl+Alt+C"],["行內即時算 12*3=","自動"]);
renderHist();
})();
