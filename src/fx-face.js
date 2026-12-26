(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,C=W.C,ic=W.ic;
window.__iwFace=1;
var stream=null,tmpl=W.gg("facetmpl",null),thr=W.gg("facethr",0.86),busy=false;
function vec(cv){
var cx=cv.getContext("2d"),d=cx.getImageData(0,0,64,64).data,v=[],m=0,i;
for(i=0;i<d.length;i+=4){
var g=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;
v.push(g);m+=g;}
m/=v.length;
var n=0;
for(i=0;i<v.length;i++){v[i]-=m;n+=v[i]*v[i];}
n=Math.sqrt(n)||1;
for(i=0;i<v.length;i++)v[i]/=n;
return v;}
function cos(a,b){
if(!a||!b||a.length!==b.length)return 0;
var s=0;
for(var i=0;i<a.length;i++)s+=a[i]*b[i];
return s;}
function grab(){
var v=$("#fc-video"),cv=$("#fc-cv");
if(!v||!v.videoWidth)return null;
cv.getContext("2d").drawImage(v,0,0,64,64);
return vec(cv);}
async function cam(){
if(stream)return true;
try{
stream=await navigator.mediaDevices.getUserMedia({video:{width:320,height:240}});
$("#fc-video").srcObject=stream;
await $("#fc-video").play();
$("#fc-st").textContent="攝影機已開啟";
return true;
}catch(e){
$("#fc-st").textContent="無法開啟攝影機："+e.name;
W.toast("攝影機被拒或不可用，請用密碼解鎖","warn");
return false;}}
async function sample(n){
var acc=null,cnt=0;
for(var i=0;i<n;i++){
await new Promise(function(r){setTimeout(r,180);});
var v=grab();
if(!v)continue;
if(!acc)acc=v.map(function(){return 0;});
for(var k=0;k<v.length;k++)acc[k]+=v[k];
cnt++;}
if(!cnt)return null;
var m=0;
for(var k2=0;k2<acc.length;k2++){acc[k2]/=cnt;m+=acc[k2]*acc[k2];}
m=Math.sqrt(m)||1;
for(var k3=0;k3<acc.length;k3++)acc[k3]/=m;
return acc;}
C.faceon=async function(){await cam();};
C.faceenroll=async function(){
if(busy)return;
if(!await cam())return;
var pw=($("#lk-pw")&&$("#lk-pw").value)||"";
if(pw.length<4){W.toast("請先在密碼欄輸入要綁定的文件密碼（≥4 字元）","warn");return;}
busy=true;$("#fc-st").textContent="註冊中，請正對鏡頭…";
var v=await sample(8);
busy=false;
if(!v){$("#fc-st").textContent="取樣失敗";return;}
tmpl=v;W.ss("facetmpl",v);
W.ss("facepw",btoa(unescape(encodeURIComponent(pw))));
$("#fc-st").textContent="已註冊臉部（本機比對）";
W.toast("臉部註冊完成，之後可用臉部解鎖","ok");};
C.faceunlock=async function(){
if(busy)return;
if(!tmpl){W.toast("尚未註冊臉部","warn");return;}
if(!await cam())return;
busy=true;$("#fc-st").textContent="比對中…";
var best=0;
for(var i=0;i<5;i++){
await new Promise(function(r){setTimeout(r,180);});
var v=grab();
if(!v)continue;
var s=cos(tmpl,v);
if(s>best)best=s;
$("#fc-bar").style.width=Math.round(Math.max(0,best)*100)+"%";
$("#fc-sim").textContent=best.toFixed(3);}
busy=false;
if(best>=thr){
var enc=W.gg("facepw","");
try{$("#lk-pw").value=decodeURIComponent(escape(atob(enc)));}catch(e){}
$("#fc-st").textContent="比對通過，正在解鎖";
W.toast("臉部比對通過（相似度 "+best.toFixed(3)+"）","ok");
if(C.lockopen)C.lockopen();
}else{
$("#fc-st").textContent="比對未通過";
W.toast("相似度 "+best.toFixed(3)+" 低於門檻 "+thr.toFixed(2)+"，請改用密碼","warn");}};
C.facethr=function(){
thr=+$("#fc-thr").value;W.ss("facethr",thr);
$("#fc-tv").textContent=thr.toFixed(2);};
C.faceclear=function(){
tmpl=null;W.ss("facetmpl",null);W.ss("facepw","");
$("#fc-st").textContent="已清除臉部資料";
W.toast("已清除本機臉部資料","ok");};
var wrap=document.querySelector("#pn-tfile .mkwrap");
if(wrap&&!$("#fc-video")){
wrap.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr" style="align-items:flex-start">'+
'<video id="fc-video" muted playsinline></video>'+
'<canvas id="fc-cv" width="64" height="64" style="display:none"></canvas>'+
'<div style="display:flex;flex-direction:column;gap:6px">'+
'<button class="b" data-c="faceon">'+ic("check")+'開啟攝影機</button>'+
'<button class="b hot" data-c="faceenroll">'+ic("save")+'註冊臉部</button>'+
'<button class="b amb" data-c="faceunlock">'+ic("search")+'臉部解鎖</button>'+
'<button class="b" data-c="faceclear">'+ic("undo")+'清除臉部資料</button>'+
'<div class="gr" style="gap:6px"><span class="mkv">門檻</span>'+
'<input type="range" id="fc-thr" min="0.70" max="0.97" step="0.01" value="'+thr+'" style="width:96px;accent-color:var(--p)">'+
'<b id="fc-tv">'+thr.toFixed(2)+'</b></div>'+
'<div class="fcmeter"><i id="fc-bar"></i></div>'+
'<span class="mkv" id="fc-sim">—</span>'+
'<span class="mkv" id="fc-st">尚未開啟</span>'+
'</div></div><span class="lb">臉部快速解鎖（本機比對，非高強度生物辨識）</span></div>');
$("#fc-thr").oninput=C.facethr;}
W.KY.push(["臉部快速解鎖（先註冊再解鎖）","檔案 → 臉部快速解鎖"]);
})();
