(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwSys=1;
var ACC=[["靛","#3d5ef0","#6d4bff"],["青","#00b8d4","#0091ea"],
["綠","#12a150","#00c853"],["橘","#f57c00","#ff6d00"],
["紅","#e53935","#d500f9"],["墨","#37474f","#546e7a"]];
var theme=W.gg("theme","auto"),acc=W.gg("acc",0);
var mq=window.matchMedia("(prefers-color-scheme: dark)");
function dark(){return theme==="dark"||(theme==="auto"&&mq.matches);}
function applyTheme(){
var d=dark();
document.body.classList.toggle("dark",d);
document.documentElement.dataset.theme=d?"dark":"light";
W.ss("dark",d);W.ss("theme",theme);
var a=ACC[acc]||ACC[0];
document.documentElement.style.setProperty("--p",a[1]);
document.documentElement.style.setProperty("--vi",a[2]);
var s=$("#th-mode");if(s)s.value=theme;
$$(".swrow button").forEach(function(b,i){b.classList.toggle("on",i===acc);});
var t=$("[data-c='iwdark']");
if(t)t.innerHTML=ic("moon")+(d?"深色":(theme==="auto"?"跟隨系統":"淺色"));}
mq.addEventListener("change",function(){if(theme==="auto")applyTheme();});
C.iwtheme=function(){applyTheme();};
C.iwdark=function(){
theme=theme==="auto"?"light":(theme==="light"?"dark":"auto");
applyTheme();W.toast("外觀："+(theme==="auto"?"跟隨系統":(theme==="dark"?"深色":"淺色")),"ok");};
C.iwacc=function(ev){
var b=ev&&ev.target&&ev.target.closest("[data-acc]");
if(!b)return;
acc=+b.getAttribute("data-acc");W.ss("acc",acc);applyTheme();
W.toast("主色："+ACC[acc][0],"ok");};
var p4=$("#pn-t4");
if(p4&&!$("#th-mode")){
p4.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<select class="sel" id="th-mode" style="width:112px">'+
'<option value="light">淺色</option><option value="dark">深色</option>'+
'<option value="auto">跟隨系統</option></select>'+
'<div class="swrow">'+ACC.map(function(a,i){
return '<button data-acc="'+i+'" style="background:linear-gradient(135deg,'+a[1]+','+a[2]+')" title="'+a[0]+'"></button>';}).join("")+
'</div></div><span class="lb">外觀與主色</span></div>');
$("#th-mode").value=theme;
$("#th-mode").onchange=function(){theme=this.value;applyTheme();
W.toast("外觀："+(theme==="auto"?"跟隨系統":(theme==="dark"?"深色":"淺色")),"ok");};
p4.addEventListener("click",function(e){
var b=e.target.closest("[data-acc]");
if(b)C.iwacc({target:b});});}
$$("#pn-t9 button").forEach(function(b){
if((b.textContent||"").trim()==="跟隨系統")b.remove();});
var tb=$$("#tb button");
tb.forEach(function(b){
var t=(b.textContent||"").trim();
if(t==="深色"||t==="淺色")b.setAttribute("data-c","iwdark");});
applyTheme();
var ENG=[],reading=false,stopFlag=false;
function rate(){
var r=$("#pn-t9 input[type=range]");
var x=r?parseFloat(r.value):1;
if(!isFinite(x))x=1;
return Math.round((x-1)*100);}
function chunks(){
var s=getSelection(),t=s&&!s.isCollapsed?s.toString():"";
var blocks=[];
if(t)blocks=[{el:null,text:t}];
else W.ed().querySelectorAll("p,h1,h2,h3,li,blockquote,pre").forEach(function(el){
if(el.closest("[contenteditable='false']"))return;
var x=(el.innerText||"").trim();
if(x)blocks.push({el:el,text:x});});
return blocks;}
function clearHi(){$$(".readnow",W.ed()).forEach(function(e){e.classList.remove("readnow");});}
async function probe(){
try{ENG=await W.iv("tts_probe",{});}catch(e){ENG=[];}
var chip=$("#vc-eng");
if(chip){
var web=(window.speechSynthesis&&speechSynthesis.getVoices().length)?["瀏覽器"]:[];
var all=web.concat(ENG);
chip.textContent=all.length?("引擎："+all.join("／")):"沒有語音引擎";
chip.className="mkv "+(all.length?"":"err");}
return ENG;}
C.iwread=async function(){
if(reading){W.toast("已经在朗讀中","warn");return;}
var list=chunks();
if(!list.length){W.toast("沒有可朗讀的內容","warn");return;}
reading=true;stopFlag=false;
var b=$("[data-c='iwread']");if(b)b.classList.add("hot");
try{
if(window.speechSynthesis&&speechSynthesis.getVoices().length){
for(var i=0;i<list.length&&!stopFlag;i++){
if(list[i].el)list[i].el.classList.add("readnow");
await new Promise(function(res){
var u=new SpeechSynthesisUtterance(list[i].text);
u.rate=Math.max(.5,Math.min(2,(rate()+100)/100));
u.onend=res;u.onerror=res;
speechSynthesis.speak(u);});
if(list[i].el)list[i].el.classList.remove("readnow");}
}else{
await probe();
if(!ENG.length){W.toast("請先安裝：sudo apt install speech-dispatcher espeak-ng","err");return;}
for(var j=0;j<list.length&&!stopFlag;j++){
if(list[j].el){list[j].el.classList.add("readnow");
list[j].el.scrollIntoView({block:"center",behavior:"smooth"});}
await W.iv("tts_say",{text:list[j].text,rate:rate(),wait:true});
if(list[j].el)list[j].el.classList.remove("readnow");}}
}catch(e){W.toast("朗讀失敗："+e,"err");}
finally{
reading=false;clearHi();
try{await W.iv("tts_stop",{});}catch(e){}
if(window.speechSynthesis)speechSynthesis.cancel();
if(b)b.classList.remove("hot");}};
C.iwreadstop=async function(){
stopFlag=true;reading=false;clearHi();
try{await W.iv("tts_stop",{});}catch(e){}
if(window.speechSynthesis)speechSynthesis.cancel();
var b=$("[data-c='iwread']");if(b)b.classList.remove("hot");
W.toast("已停止朗讀","ok");};
function rebindVoice(){
$$("#pn-t9 button").forEach(function(b){
var t=(b.textContent||"").trim();
if(t==="朗讀")b.setAttribute("data-c","iwread");
if(t==="停止"||t==="暫停")b.setAttribute("data-c","iwreadstop");});
var g=$("#pn-t9 .g2w .gr");
if(g&&!$("#vc-eng")){
g.insertAdjacentHTML("beforeend",'<span class="mkv" id="vc-eng">偵測引擎…</span>');
probe();}}
rebindVoice();setTimeout(rebindVoice,700);setTimeout(rebindVoice,1800);
W.KY.push(["朗讀（原生引擎備援）","校對 → 朗讀"],
["外觀：淺色／深色／跟隨系統＋主色","檢視 → 外觀與主色"]);
})();
