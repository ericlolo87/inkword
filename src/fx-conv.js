/* InkWord unit & currency conversion · 完成代碼 #150 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwConv=1;
var U={
"長度":{base:"m",u:{"mm":0.001,"cm":0.01,"m":1,"km":1000,"in":0.0254,"ft":0.3048,"yd":0.9144,"mi":1609.344}},
"重量":{base:"kg",u:{"mg":1e-6,"g":0.001,"kg":1,"t":1000,"oz":0.0283495,"lb":0.453592}},
"體積":{base:"L",u:{"mL":0.001,"L":1,"m³":1000,"茶匙":0.00492892,"湯匙":0.0147868,"杯":0.24,"gal":3.78541}},
"面積":{base:"m²",u:{"cm²":1e-4,"m²":1,"km²":1e6,"坪":3.305785,"甲":9699.17,"ha":10000,"acre":4046.86}},
"時間":{base:"s",u:{"ms":0.001,"s":1,"分":60,"時":3600,"天":86400}},
"資料":{base:"B",u:{"B":1,"KB":1024,"MB":1048576,"GB":1073741824,"TB":1099511627776}},
"速度":{base:"m/s",u:{"m/s":1,"km/h":0.2777778,"mph":0.44704,"節":0.514444}},
"溫度":{base:"°C",u:{"°C":1,"°F":1,"K":1}}};
var RDEF={USD:1,TWD:32.5,JPY:155,EUR:0.92,CNY:7.25,GBP:0.79,HKD:7.8,KRW:1380,AUD:1.52,CAD:1.37,SGD:1.35};
var R=W.gg("fxrates",RDEF);
var CV={cat:"長度",from:"cm",to:"m",dec:4,amt:100,cf:"TWD",ct:"USD",cdec:2};
function unitKeys(){return Object.keys(U[CV.cat].u);}
function toBase(v,u){
if(CV.cat!=="溫度")return v*U[CV.cat].u[u];
if(u==="°C")return v;
if(u==="°F")return (v-32)*5/9;
return v-273.15;}
function fromBase(v,u){
if(CV.cat!=="溫度")return v/U[CV.cat].u[u];
if(u==="°C")return v;
if(u==="°F")return v*9/5+32;
return v+273.15;}
function fmt(v,d){
if(!isFinite(v))return "—";
return (+v.toFixed(d)).toLocaleString("en-US",{maximumFractionDigits:d});}
function opts(list,sel){
return list.map(function(k){
return '<option value="'+k+'"'+(k===sel?" selected":"")+">"+k+"</option>";}).join("");}
function build(){
var p8=$("#pn-t8");
if(!p8||$("#cv-cat"))return;
var cats=Object.keys(U);
var uk=unitKeys();
var ck=Object.keys(R);
var h='<div class="sep"></div>'+
'<div class="g2w"><div class="gr conv">'+
'<select id="cv-cat">'+opts(cats,CV.cat)+"</select>"+
'<input class="cv" id="cv-in" type="text" inputmode="decimal" value="1">'+
'<select id="cv-from">'+opts(uk,CV.from)+"</select>"+
'<button class="swap" id="cv-swap" title="對調">'+ic("undo")+"</button>"+
'<select id="cv-to">'+opts(uk,CV.to)+"</select>"+
'<span class="cvout" id="cv-out">—</span>'+
'<input class="mksl" id="cv-dec" type="range" min="0" max="8" step="1" value="4">'+
'<span class="mkv" id="cv-decv">4 位</span>'+
'<button class="b hot" id="cv-ins">'+ic("plus")+'插入</button>'+
'</div><span class="lb">單位換算</span></div>'+
'<div class="sep"></div>'+
'<div class="g2w"><div class="gr conv">'+
'<input class="cv" id="cc-in" type="text" inputmode="decimal" value="100">'+
'<select id="cc-from">'+opts(ck,CV.cf)+"</select>"+
'<button class="swap" id="cc-swap" title="對調">'+ic("undo")+"</button>"+
'<select id="cc-to">'+opts(ck,CV.ct)+"</select>"+
'<span class="cvout" id="cc-out">—</span>'+
'<input class="mksl" id="cc-dec" type="range" min="0" max="6" step="1" value="2">'+
'<span class="mkv" id="cc-decv">2 位</span>'+
'<button class="b hot" id="cc-ins">'+ic("plus")+'插入</button>'+
'<span class="rateline" id="cc-rate"></span>'+
'</div><span class="lb">貨幣換算</span></div>'+
'<div class="sep"></div>'+
'<div class="g2w"><div class="gr rates" id="cc-rates"></div>'+
'<span class="lb">離線匯率（1 USD = ?）可自訂</span></div>';
p8.insertAdjacentHTML("beforeend",h);
var rl=$("#cc-rates");
rl.innerHTML=ck.filter(function(k){return k!=="USD";}).map(function(k){
return '<label>'+k+'<input type="text" inputmode="decimal" data-rate="'+k+
'" value="'+R[k]+'"></label>';}).join("");
rl.addEventListener("input",function(e){
var t=e.target.closest("[data-rate]");
if(!t)return;
var v=parseFloat(t.value);
if(isFinite(v)&&v>0){R[t.getAttribute("data-rate")]=v;W.ss("fxrates",R);cc();}});
$("#cv-cat").addEventListener("change",function(){
CV.cat=this.value;
var k=unitKeys();
CV.from=k[0];CV.to=k[1]||k[0];
$("#cv-from").innerHTML=opts(k,CV.from);
$("#cv-to").innerHTML=opts(k,CV.to);
cv();});
["cv-in","cv-from","cv-to"].forEach(function(id){
$("#"+id).addEventListener("input",cv);
$("#"+id).addEventListener("change",cv);});
$("#cv-dec").addEventListener("input",function(){
CV.dec=+this.value;$("#cv-decv").textContent=CV.dec+" 位";cv();});
$("#cv-swap").addEventListener("click",function(){
var a=$("#cv-from").value,b=$("#cv-to").value;
$("#cv-from").value=b;$("#cv-to").value=a;cv();});
$("#cv-ins").addEventListener("click",function(){
var o=$("#cv-out");
if(o.classList.contains("err")){W.toast("目前沒有可插入的結果","warn");return;}
W.ins('<span class="framed" style="border-color:#3d5ef0">'+W.esc(o.textContent)+"</span>&nbsp;");
W.toast("已插入換算結果","ok");});
["cc-in","cc-from","cc-to"].forEach(function(id){
$("#"+id).addEventListener("input",cc);
$("#"+id).addEventListener("change",cc);});
$("#cc-dec").addEventListener("input",function(){
CV.cdec=+this.value;$("#cc-decv").textContent=CV.cdec+" 位";cc();});
$("#cc-swap").addEventListener("click",function(){
var a=$("#cc-from").value,b=$("#cc-to").value;
$("#cc-from").value=b;$("#cc-to").value=a;cc();});
$("#cc-ins").addEventListener("click",function(){
var o=$("#cc-out");
if(o.classList.contains("err")){W.toast("目前沒有可插入的結果","warn");return;}
W.ins('<span class="framed" style="border-color:#00c27a">'+W.esc(o.textContent)+"</span>&nbsp;");
W.toast("已插入換算結果","ok");});
cv();cc();}
function cv(){
var out=$("#cv-out");
if(!out)return;
var v=parseFloat($("#cv-in").value);
var f=$("#cv-from").value,t=$("#cv-to").value;
if(!isFinite(v)){out.className="cvout err";out.textContent="請輸入數字";return;}
var r=fromBase(toBase(v,f),t);
out.className="cvout";
out.textContent=fmt(r,CV.dec)+" "+t;}
function cc(){
var out=$("#cc-out");
if(!out)return;
var v=parseFloat($("#cc-in").value);
var f=$("#cc-from").value,t=$("#cc-to").value;
if(!isFinite(v)){out.className="cvout err";out.textContent="請輸入金額";return;}
if(!R[f]||!R[t]){out.className="cvout err";out.textContent="匯率缺漏";return;}
var r=v*R[t]/R[f];
out.className="cvout";
out.textContent=fmt(r,CV.cdec)+" "+t;
$("#cc-rate").textContent="1 "+f+" = "+fmt(R[t]/R[f],6)+" "+t+
"　（離線參考匯率，可在右側自訂；不是即時牌告）";}
C.conv=function(){W.setTab("t8");var e=$("#cv-in");if(e)e.focus();};
build();
W.addTitle("conv","換算","ratio");
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk&&!qk.querySelector("[data-c='conv']"))
qk.insertAdjacentHTML("beforeend",
'<button class="ck" data-c="conv">'+ic("ratio")+'單位／貨幣換算</button>');
W.KY.push(["單位換算／貨幣換算","計算分頁或標題列「換算」"]);
function modalState(){
var on=!!document.querySelector(".mo.on");
document.body.classList.toggle("modal-open",on);
if(on&&document.activeElement&&document.activeElement.id==="ed")
document.activeElement.blur();}
new MutationObserver(function(){
clearTimeout(window.__moT);
window.__moT=setTimeout(modalState,40);
}).observe(document.body,{attributes:true,subtree:true,attributeFilter:["class"]});
document.addEventListener("mousedown",function(e){
if(e.target.closest(".mo")&&!e.target.closest("input,textarea,select,button"))
setTimeout(modalState,0);});
modalState();
})();
