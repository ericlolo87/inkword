(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwDiff=1;
var H=[],T=null;
function txt(){return (W.ed().innerText||"").replace(/\u00a0/g," ");}
function pick(){
var b=H.length-1,a=b;
while(a>0&&H[a-1].t===H[b].t)a--;
if(a>0)a--;
return[a,b];}
function fill(){
var a=$("#df-a"),b=$("#df-b");
if(!a||!b)return;
var av=a.value,bv=b.value,p=pick();
var opt=H.map(function(s,i){
return '<option value="'+i+'">'+(i+1)+". "+s.label+"（"+s.n+" 字）</option>";}).join("");
a.innerHTML=opt;b.innerHTML=opt;
a.value=String(p[0]);b.value=String(p[1]);
if(av!==""&&+av<H.length)a.value=av;
if(bv!==""&&+bv<H.length)b.value=bv;}
function push(label){
var t=txt();
if(H.length&&H[H.length-1].t===t)return;
H.push({t:t,h:W.ed().innerHTML,
label:label||new Date().toLocaleTimeString("zh-TW",{hour12:false}),
n:t.replace(/\s/g,"").length});
if(H.length>60)H.shift();
fill();}
function toks(s){return s.match(/[A-Za-z0-9_]+|\s+|[\s\S]/g)||[];}
function diff(a,b){
var A=toks(a),B=toks(b),n=A.length,m=B.length;
if(n*m>4e6)return[{k:"del",v:a},{k:"ins",v:b}];
var d=[],i,j;
for(i=0;i<=n;i++)d.push(new Uint32Array(m+1));
for(i=n-1;i>=0;i--)for(j=m-1;j>=0;j--)
d[i][j]=A[i]===B[j]?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
var out=[];i=0;j=0;
function add(k,v){var l=out[out.length-1];
if(l&&l.k===k)l.v+=v;else out.push({k:k,v:v});}
while(i<n&&j<m){
if(A[i]===B[j]){add("eq",A[i]);i++;j++;}
else if(d[i+1][j]>=d[i][j+1]){add("del",A[i]);i++;}
else{add("ins",B[j]);j++;}}
while(i<n)add("del",A[i++]);
while(j<m)add("ins",B[j++]);
return out;}
function render(){
var a=$("#df-a"),b=$("#df-b"),box=$("#df-out"),st=$("#df-stat");
if(!a||!b||!box)return;
var A=H[+a.value],B=H[+b.value];
if(!A||!B){box.innerHTML='<p class="hint">版本不足，先編輯幾下再比較。</p>';return;}
if(A.t===B.t){
box.innerHTML='<p class="hint">這兩個版本的文字內容完全相同（'+A.n+' 字）。'+
'改幾個字、加一列、或排序表格，再按「比較」。</p>';
st.textContent="新增 0 字／刪除 0 字";
box.dataset.b=+b.value;return;}
var only=$("#df-only")&&$("#df-only").checked,add=0,del=0;
box.innerHTML=diff(A.t,B.t).map(function(p){
if(p.k==="eq"){
var v=p.v;
if(only&&v.replace(/\s/g,"").length>60)
v=v.slice(0,20)+" …（略過相同內容）… "+v.slice(-20);
return esc(v);}
if(p.k==="ins"){add+=p.v.replace(/\s/g,"").length;
return '<ins class="dfi">'+esc(p.v)+"</ins>";}
del+=p.v.replace(/\s/g,"").length;
return '<del class="dfd">'+esc(p.v)+"</del>";}).join("").replace(/\n/g,"<br>");
st.textContent="新增 "+add+" 字／刪除 "+del+" 字";
box.dataset.b=+b.value;}
C.diff=function(){
W.modal("mo-df","歷史步驟差異比較",
'<p class="note">比對的是<b>文件文字內容</b>（含表格儲存格），不是外部 txt 檔；'+
'格式與圖片不在比對範圍。左＝舊版，右＝新版。</p>'+
'<div class="gr" style="flex-wrap:wrap;gap:8px">'+
'<select class="sel" id="df-a" style="width:196px"></select><span class="mkv">→</span>'+
'<select class="sel" id="df-b" style="width:196px"></select>'+
'<button class="b hot" id="df-go">'+ic("search")+'比較</button>'+
'<button class="b amb" id="df-apply">'+ic("undo")+'還原到右側版本</button>'+
'<label class="b" style="padding:4px 7px"><input type="checkbox" class="sw" id="df-only" checked>只顯示變更</label>'+
'</div><div class="dflegend"><span class="dfchip add">綠底＝新增</span>'+
'<span class="dfchip del">紅底刪除線＝刪除</span><span class="mkv" id="df-stat"></span></div>'+
'<div id="df-out" class="dfbox"></div>',true);
var d=$("#mo-df");
d.classList.add("on");
fill();render();
if(!d.__b){d.__b=1;
$("#df-go").onclick=render;
$("#df-a").onchange=render;
$("#df-b").onchange=render;
$("#df-only").onchange=render;
$("#df-apply").onclick=function(){
var s=H[+$("#df-out").dataset.b];
if(!s)return;
W.snap();W.ed().innerHTML=s.h;W.af();
W.toast("已還原到該版本","ok");
d.classList.remove("on");};}};
var g=document.querySelector("#pn-t1 .g2w:last-child .gr");
if(g&&!g.querySelector('[data-c="diff"]'))
g.insertAdjacentHTML("beforeend",
'<button class="b" data-c="diff">'+ic("clock")+'差異比較</button>');
new MutationObserver(function(){
clearTimeout(T);T=setTimeout(function(){push();},700);
}).observe(W.ed(),{childList:true,subtree:true,characterData:true});
push("開啟時");
W.KY.push(["歷史步驟差異比較","常用 → 編輯 → 差異比較"]);
})();
