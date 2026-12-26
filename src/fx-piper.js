(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwPiper=1;
var BIN=false,MODELS=[],reading=false,stop=false;
var _read=C.iwread,_stop=C.iwreadstop;
function chip(t,err){
var e=$("#pp-eng");
if(e){e.textContent=t;e.className="mkv"+(err?" err":"");}}
function fill(){
var s=$("#pp-model");
if(!s)return;
s.innerHTML=MODELS.map(function(m){
var n=m.split("/").pop().replace(".onnx","");
return '<option value="'+m+'">'+n+"</option>";}).join("")||'<option value="">尚未安裝</option>';}
async function probe(){
try{
var r=await W.iv("piper_probe",{});
BIN=r.indexOf("BIN")>=0;
MODELS=r.filter(function(x){return x!=="BIN";});
}catch(e){BIN=false;MODELS=[];}
fill();
chip(BIN&&MODELS.length?("Piper 神經語音："+MODELS.length+" 個模型"):"Piper 未安裝",!(BIN&&MODELS.length));
return BIN&&MODELS.length>0;}
function rate(){
var r=$("#pn-t9 input[type=range]");
var x=r?parseFloat(r.value):1;
if(!isFinite(x)||x<=0)x=1;
return Math.max(.5,Math.min(2,x));}
function blocks(){
var s=getSelection();
if(s&&!s.isCollapsed&&s.toString().trim())return[{el:null,t:s.toString()}];
var out=[];
W.ed().querySelectorAll("p,h1,h2,h3,li,blockquote,pre").forEach(function(el){
if(el.closest("[contenteditable='false']"))return;
var t=(el.innerText||"").trim();
if(t)out.push({el:el,t:t});});
return out;}
function clearHi(){$$(".readnow",W.ed()).forEach(function(e){e.classList.remove("readnow");});}
C.piperfetch=async function(){
var b=$("[data-c='piperfetch']");
if(b){b.disabled=true;b.textContent="下載中…";}
chip("下載 Piper 與中文模型（約 60MB）…");
try{
var msg=await W.iv("piper_fetch",{});
W.toast(msg,"ok");
}catch(e){W.toast("安裝失敗："+e,"err");}
if(b){b.disabled=false;b.innerHTML=ic("save")+"一鍵安裝神經語音";}
await probe();};
C.pipertest=async function(){
if(!await probe()){W.toast("請先按「一鍵安裝神經語音」","warn");return;}
var m=$("#pp-model").value||null;
try{
await W.iv("piper_say",{text:"你好，這是 InkWord 的神經語音朗讀。",model:m,length:1/rate(),wait:true});
}catch(e){W.toast("試聽失敗："+e,"err");}};
C.iwread=async function(){
if(!BIN||!MODELS.length){if(_read)return _read();return;}
if(reading){W.toast("已经在朗讀中","warn");return;}
var list=blocks();
if(!list.length){W.toast("沒有可朗讀的內容","warn");return;}
reading=true;stop=false;
var b=$("[data-c='iwread']");
if(b)b.classList.add("hot");
var m=$("#pp-model").value||null;
try{
for(var i=0;i<list.length&&!stop;i++){
if(list[i].el){
list[i].el.classList.add("readnow");
list[i].el.scrollIntoView({block:"center",behavior:"smooth"});}
await W.iv("piper_say",{text:list[i].t,model:m,length:1/rate(),wait:true});
if(list[i].el)list[i].el.classList.remove("readnow");}
}catch(e){W.toast("朗讀失敗："+e,"err");}
finally{reading=false;clearHi();if(b)b.classList.remove("hot");}};
C.iwreadstop=async function(){
stop=true;reading=false;clearHi();
try{await W.iv("piper_stop",{});}catch(e){}
if(_stop)return _stop();};
var p9=$("#pn-t9");
if(p9&&!$("#pp-model")){
p9.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<button class="b hot" data-c="piperfetch">'+ic("save")+'一鍵安裝神經語音</button>'+
'<select class="sel" id="pp-model" style="width:170px"></select>'+
'<button class="b" data-c="pipertest">'+ic("check")+'試聽</button>'+
'<span class="mkv" id="pp-eng">偵測中…</span></div>'+
'<span class="lb">神經語音（Piper 離線中文）</span></div>');
probe();}
W.KY.push(["神經語音朗讀（Piper 中文模型）","校對 → 一鍵安裝神經語音 → 朗讀"]);
})();
