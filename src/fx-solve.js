/* InkWord equation solver · 完成代碼 #240 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwSolve=1;
function prep(s){
s=String(s).toLowerCase().replace(/\s+/g,"")
.replace(/＝/g,"=").replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-");
if(!/^[0-9x+\-*/^().]*$/.test(s))throw new Error("只支援 數字、x、+ - * / ^ ( )");
s=s.replace(/\^/g,"**");
s=s.replace(/(\d)(x)/g,"$1*$2");
s=s.replace(/(\d)\(/g,"$1*(");
s=s.replace(/\)([0-9x(])/g,")*$1");
s=s.replace(/(x)\(/g,"$1*(");
return s;}
function fmt(v){
if(!isFinite(v))return "—";
var r=Math.round(v*1e6)/1e6;
if(Math.abs(r)<1e-9)r=0;
return String(r);}
function solve(text){
var eq=String(text).replace(/＝/g,"=");
var ps=eq.split("=");
if(ps.length!==2)throw new Error("請寫成 左式＝右式，例如 2x+5=13");
var L=prep(ps[0]),R=prep(ps[1]);
var f=new Function("x","return ("+L+")-("+R+");");
var f0=f(0),f1=f(1),f2=f(2),f3=f(3),fm=f(-1);
[f0,f1,f2,f3,fm].forEach(function(v){
if(typeof v!=="number"||!isFinite(v))throw new Error("式子無法計算");});
var c=f0,a=(f2-2*f1+c)/2,b=f1-c-a;
function poly(x){return a*x*x+b*x+c;}
var isPoly=Math.abs(poly(3)-f3)<1e-6&&Math.abs(poly(-1)-fm)<1e-6;
var steps=[],roots=[];
if(isPoly){
steps.push("移項整理："+fmt(a)+"x² + "+fmt(b)+"x + "+fmt(c)+" = 0");
if(Math.abs(a)<1e-9){
if(Math.abs(b)<1e-9){
steps.push(Math.abs(c)<1e-9?"恆等式：任意 x 都成立":"矛盾式：無解");
return{roots:[],steps:steps,note:Math.abs(c)<1e-9?"任意解":"無解"};}
roots=[-c/b];
steps.push("一元一次：x = "+fmt(-c)+" / "+fmt(b)+" = "+fmt(roots[0]));
}else{
var D=b*b-4*a*c;
steps.push("判別式 D = b² − 4ac = "+fmt(D));
if(D>1e-9){
var s=Math.sqrt(D);
roots=[(-b-s)/(2*a),(-b+s)/(2*a)];
steps.push("兩實根：x = ("+fmt(-b)+" ± √"+fmt(D)+") / "+fmt(2*a));
}else if(Math.abs(D)<=1e-9){
roots=[-b/(2*a)];
steps.push("重根：x = "+fmt(roots[0]));
}else{
steps.push("D < 0：無實數解（兩共軛複根）");
var re=-b/(2*a),im=Math.sqrt(-D)/(2*a);
steps.push("x = "+fmt(re)+" ± "+fmt(Math.abs(im))+"i");
return{roots:[],steps:steps,note:"無實數解"};}}}
else{
steps.push("非一次／二次式，改用數值掃描求實根");
var prev=null,px=null;
for(var x=-200;x<=200;x+=0.25){
var v=f(x);
if(!isFinite(v)){prev=null;continue;}
if(prev!==null&&prev*v<0){
var lo=px,hi=x;
for(var i=0;i<80;i++){
var mid=(lo+hi)/2,fm2=f(mid);
if(prev*fm2<=0)hi=mid;else lo=mid;}
roots.push((lo+hi)/2);}
prev=v;px=x;}
roots=roots.filter(function(v,i,arr){
return arr.findIndex(function(u){return Math.abs(u-v)<1e-6;})===i;});
if(roots.length)steps.push("掃描區間 −200 ~ 200 找到 "+roots.length+" 個實根");
else steps.push("掃描區間內找不到實根");}
return{roots:roots,steps:steps,note:""};}
function render(){
var out=$("#eq-out"),st=$("#eq-steps");
if(!out)return;
try{
var r=solve($("#eq-in").value);
if(r.roots.length){
out.className="cvout";
out.textContent="x = "+r.roots.map(fmt).join(" 或 ");
}else{
out.className="cvout err";
out.textContent=r.note||"無解";}
st.textContent=r.steps.join("\n");
}catch(e){
out.className="cvout err";out.textContent=e.message;
st.textContent="";}}
C.solve=function(){render();};
C.solveins=function(){
var out=$("#eq-out");
if(!out||out.classList.contains("err")){W.toast("目前沒有可插入的解","warn");return;}
W.ins('<span class="framed" style="border-color:#3d5ef0">'+esc(out.textContent)+"</span>&nbsp;");
W.toast("已插入解","ok");};
var p8=$("#pn-t8");
if(p8&&!$("#eq-in")){
p8.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<input class="mkin" id="eq-in" style="width:190px" value="2x+5=13">'+
'<button class="b hot" data-c="solve">'+ic("check")+'解 x</button>'+
'<button class="b" data-c="solveins">'+ic("plus")+'插入解</button>'+
'<span class="cvout" id="eq-out">—</span>'+
'</div><span class="lb">解方程式（一次／二次／數值）</span></div>'+
'<div class="g2w"><div class="gr"><div class="shipcmd" id="eq-steps" '+
'style="min-width:300px;max-width:360px"></div></div>'+
'<span class="lb">步驟</span></div>');
$("#eq-in").addEventListener("input",render);
$("#eq-in").addEventListener("keydown",function(e){
if(e.key==="Enter"){e.preventDefault();render();}});
render();}
W.addTitle("solve","解方程式","hash");
W.KY.push(["解方程式（含負數解）","計算分頁，例：2x+5=13、x^2-5x+6=0、-x+5=3"]);
})();
