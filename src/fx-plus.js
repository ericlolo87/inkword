/* InkWord plus: TOC jump / dark auto / Markdown / TTS / proof · 完成代碼 #129 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,esc=W.esc,ic=W.ic,C=W.C,ins=W.ins;
window.__iwPlus=1;
function ed(){return W.ed();}
C.toc=function(){
var hs=ed().querySelectorAll("h1,h2,h3");
if(!hs.length){W.toast("文件沒有標題，無法產目錄","warn");return;}
var s='<div class="tocbox"><b>目錄（點一行跳過去）</b>';
for(var i=0;i<hs.length;i++){
var lv=+hs[i].tagName.charAt(1);
var id="toc"+i+"_"+Date.now().toString(36);
hs[i].setAttribute("data-hid",id);
s+='<div class="tocline" data-tocjump="'+id+'" style="padding-left:'+((lv-1)*14)+'px">'+
'<span class="tl">'+esc(hs[i].textContent)+'</span><span class="tp2">H'+lv+"</span></div>";}
s+="</div>";
ins(s+"<p><br></p>");
W.toast("已插入可點擊目錄（"+hs.length+" 個標題）","ok");};
document.addEventListener("click",function(e){
var t=e.target.closest("[data-tocjump]");
if(!t)return;
var el=ed().querySelector('[data-hid="'+t.getAttribute("data-tocjump")+'"]');
if(!el){W.toast("找不到該標題，可能已被刪除","warn");return;}
el.scrollIntoView({block:"center",behavior:"smooth"});
el.classList.add("tocflash");
setTimeout(function(){el.classList.remove("tocflash");},2500);});
var mq=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
function syncDarkBtn(){
var on=document.body.classList.contains("dark");
var bs=$$("[data-c='dark']");
for(var i=0;i<bs.length;i++)bs[i].innerHTML=ic("moon")+(on?"淺色":"深色");}
function applySys(){
if(!W.gg("darkauto",false)||!mq)return;
document.body.classList.toggle("dark",mq.matches);
W.ss("dark",mq.matches);syncDarkBtn();W.lay();}
if(mq&&mq.addEventListener)mq.addEventListener("change",applySys);
C.darkauto=function(){
var on=!W.gg("darkauto",false);
W.ss("darkauto",on);
if(on)applySys();
var b=$("[data-c='darkauto']");
if(b)b.classList.toggle("hot",on);
W.toast(on?"深色跟隨系統":"改回手動切換","ok");};
function inlineMd(node){
var out="";
for(var i=0;i<node.childNodes.length;i++){
var c=node.childNodes[i];
if(c.nodeType===3){out+=c.nodeValue;continue;}
if(c.nodeType!==1)continue;
var tag=c.tagName.toLowerCase(),inner=inlineMd(c);
if(tag==="b"||tag==="strong")out+="**"+inner+"**";
else if(tag==="i"||tag==="em")out+="*"+inner+"*";
else if(tag==="code")out+="`"+inner+"`";
else if(tag==="a")out+="["+inner+"]("+(c.getAttribute("href")||"")+")";
else if(tag==="br")out+="  \n";
else if(tag==="img")out+="![圖片]("+(/^data:/.test(c.src)?"embedded":c.src)+")";
else if(tag==="mark"||(c.style&&c.style.backgroundColor))out+="=="+inner+"==";
else if(tag==="sup")out+="^"+inner;
else if(tag==="sub")out+="~"+inner;
else out+=inner;}
return out;}
function tableMd(t){
var rows=[],i,j;
for(i=0;i<t.rows.length;i++){
var cs=[];
for(j=0;j<t.rows[i].cells.length;j++)
cs.push(inlineMd(t.rows[i].cells[j]).replace(/\n/g," ").trim()||" ");
rows.push(cs);}
if(!rows.length)return "";
var n=rows[0].length,s="| "+rows[0].join(" | ")+" |\n|";
for(i=0;i<n;i++)s+=" --- |";
s+="\n";
for(i=1;i<rows.length;i++)s+="| "+rows[i].join(" | ")+" |\n";
return s+"\n";}
function blockMd(el){
var tag=el.tagName?el.tagName.toLowerCase():"";
if(/^h[1-3]$/.test(tag))return "#".repeat(+tag.charAt(1))+" "+inlineMd(el).trim()+"\n\n";
if(tag==="p")return inlineMd(el).trim()+"\n\n";
if(tag==="ul"||tag==="ol"){
var s="",li=el.children;
for(var i=0;i<li.length;i++)
s+=(tag==="ol"?(i+1)+". ":"- ")+inlineMd(li[i]).trim()+"\n";
return s+"\n";}
if(tag==="blockquote")
return inlineMd(el).trim().split("\n").map(function(l){return "> "+l;}).join("\n")+"\n\n";
if(tag==="pre")return "```\n"+el.textContent+"\n```\n\n";
if(tag==="table")return tableMd(el);
if(tag==="hr")return "---\n\n";
if(tag==="figure"){
var im=el.querySelector("img"),cap=el.querySelector("figcaption");
var s2=im?"![圖片]("+(/^data:/.test(im.src)?"embedded":im.src)+")\n":"";
if(cap)s2+="*"+cap.textContent+"*\n";
return s2+"\n";}
if(el.classList&&el.classList.contains("pb"))return "\n---\n\n";
if(el.classList&&el.classList.contains("tocbox"))return "";
var out="";
for(var k=0;k<el.children.length;k++)out+=blockMd(el.children[k]);
if(!el.children.length&&el.textContent.trim())return inlineMd(el).trim()+"\n\n";
return out;}
function toMd(){
var s="# "+($("#ti").value||"未命名文件")+"\n\n";
var kids=ed().children;
for(var i=0;i<kids.length;i++)s+=blockMd(kids[i]);
return s.replace(/\n{3,}/g,"\n\n").trim()+"\n";}
C.exmd=function(){
if(!W.N){W.toast("需要原生環境","warn");return;}
W.dg.save({defaultPath:($("#ti").value||"document")+".md",
filters:[{name:"Markdown",extensions:["md"]}]}).then(function(p){
if(!p)return;
return W.iv("write_text",{path:p,data:toMd()}).then(function(){
W.toast("已匯出 Markdown","ok");});})
.catch(function(e){W.toast("匯出失敗："+e,"err");});};
W.addInsert('<button class="b" data-c="exmd">'+ic("code")+'匯出 Markdown</button>');
var SP={rate:1,vol:1,voice:null,cur:null};
function voices(){
var list=window.speechSynthesis?speechSynthesis.getVoices():[];
var sel=$("#spk-voice");
if(!sel)return;
var h="";
for(var i=0;i<list.length;i++)
h+='<option value="'+i+'">'+esc(list[i].name)+" ("+list[i].lang+")</option>";
sel.innerHTML=h||'<option value="">系統預設</option>';
var zh=-1;
for(var j=0;j<list.length;j++)if(/zh|Chinese/i.test(list[j].lang)){zh=j;break;}
if(zh>=0)sel.value=String(zh);}
if(window.speechSynthesis){
speechSynthesis.onvoiceschanged=voices;
setTimeout(voices,300);}
function clearReading(){
var m=ed().querySelectorAll(".reading");
for(var i=0;i<m.length;i++){
var p=m[i].parentNode;
while(m[i].firstChild)p.insertBefore(m[i].firstChild,m[i]);
p.removeChild(m[i]);p.normalize();}}
C.speak=function(){
if(!window.speechSynthesis){W.toast("此環境沒有語音合成","err");return;}
speechSynthesis.cancel();clearReading();
var blocks=ed().querySelectorAll("p,h1,h2,h3,li,blockquote");
var sel=W.sel();
var targets=[];
if(sel&&sel.trim()){
var a=document.getSelection().anchorNode;
var el=a?(a.nodeType===3?a.parentElement:a):null;
var b=el?el.closest("p,h1,h2,h3,li,blockquote"):null;
targets=b?[b]:[];}
if(!targets.length)targets=Array.prototype.slice.call(blocks);
if(!targets.length){W.toast("沒有可朗讀的內容","warn");return;}
var list=window.speechSynthesis.getVoices();
var vi=$("#spk-voice")?+$("#spk-voice").value:-1;
var idx=0;
function next(){
if(idx>=targets.length){clearReading();W.toast("朗讀完畢","ok");return;}
var el=targets[idx++];
var wrap=document.createElement("span");
wrap.className="reading";
while(el.firstChild)wrap.appendChild(el.firstChild);
el.appendChild(wrap);
el.scrollIntoView({block:"center",behavior:"smooth"});
var u=new SpeechSynthesisUtterance(wrap.textContent);
u.lang="zh-TW";u.rate=SP.rate;u.volume=SP.vol;
if(vi>=0&&list[vi])u.voice=list[vi];
u.onend=function(){
var p=wrap.parentNode;
while(wrap.firstChild)p.insertBefore(wrap.firstChild,wrap);
p.removeChild(wrap);p.normalize();
next();};
u.onerror=function(){clearReading();};
speechSynthesis.speak(u);}
next();
W.toast("開始朗讀（"+targets.length+" 段）","ok");};
C.speakpause=function(){
if(!window.speechSynthesis)return;
if(speechSynthesis.paused){speechSynthesis.resume();W.toast("續播","ok");}
else{speechSynthesis.pause();W.toast("暫停","ok");}};
C.speakstop=function(){
if(window.speechSynthesis)speechSynthesis.cancel();
clearReading();W.toast("已停止朗讀","ok");};
var PF=[
{re:/([\u4e00-\u9fff])\1/g,name:"重複字",fix:function(m){return m.charAt(0);},
skip:/^(常常|剛剛|漸漸|慢慢|偷偷|悄悄|紛紛|頻頻|連連|歷歷|井井|依依|勃勃|熊熊|閃閃|面面|頭頭|生生|世世|家家|戶戶|人人|天天|年年|日日|步步|字字|句句|條條|層層|點點|滴滴|陣陣|聲聲|處處|事事|樣樣|個個|張張|片片|朵朵|顆顆|粒粒|串串|排排|行行|雙雙|對對|双双)$/},
{re:/的的|了了|是是|在在|和和|與與|就就|都都|很很|也也/g,name:"贅字",fix:function(m){return m.charAt(0);}},
{re:/[ \t]{2,}/g,name:"連續空白",fix:function(){return " ";}},
{re:/[，。！？；：]{2,}/g,name:"重複標點",fix:function(m){return m.charAt(0);}},
{re:/[\u4e00-\u9fff][,;!?]/g,name:"半形標點混用",
fix:function(m){return m.charAt(0)+{",":"，",";":"；","!":"！","?":"？"}[m.charAt(1)];}},
{re:/[a-zA-Z]+[，。]|[，。][a-zA-Z]+/g,name:"中英標點相鄰",fix:null}];
var ISSUES=[];
function proofScan(){
ISSUES=[];
var w=document.createTreeWalker(ed(),NodeFilter.SHOW_TEXT,null);
while(w.nextNode()){
var n=w.currentNode;
if(n.parentElement.closest(".tocbox,.pb"))continue;
var t=n.nodeValue;
if(!t.trim())continue;
for(var r=0;r<PF.length;r++){
var rule=PF[r];rule.re.lastIndex=0;var m;
while((m=rule.re.exec(t))){
if(rule.skip&&rule.skip.test(m[0]))continue;
ISSUES.push({node:n,idx:m.index,len:m[0].length,hit:m[0],
name:rule.name,fix:rule.fix,
ctx:t.slice(Math.max(0,m.index-14),m.index+m[0].length+14)});
if(m[0].length===0)rule.re.lastIndex++;}}}
return ISSUES;}
function renderProof(){
var b=$("#prooflist");
if(!b)return;
if(!ISSUES.length){b.innerHTML='<p class="note ok">沒發現贅字或格式問題。</p>';return;}
var h='<p class="hint">共 '+ISSUES.length+' 項。點「跳到」定位，可修正的按「修正」。</p>';
for(var i=0;i<ISSUES.length;i++){
var it=ISSUES[i];
h+='<div class="pfrow"><div class="pi2"><b>'+esc(it.name)+"："+esc(it.hit)+"</b>"+
"<small>…"+esc(it.ctx)+"…</small></div>"+
'<button class="mb" data-pfjump="'+i+'">跳到</button>'+
(it.fix?'<button class="mb pri" data-pffix="'+i+'">修正</button>':"")+"</div>";}
b.innerHTML=h;}
C.proof=function(){
proofScan();renderProof();
W.modal("mo-proof","校對：贅字／格式",'<div id="prooflist"></div>',true);
renderProof();
$("#mo-proof").classList.add("on");};
document.addEventListener("click",function(e){
var j=e.target.closest("[data-pfjump]");
if(j){
var it=ISSUES[+j.getAttribute("data-pfjump")];
if(!it||!it.node.parentNode)return;
var r=document.createRange();
r.setStart(it.node,it.idx);r.setEnd(it.node,it.idx+it.len);
W.setRange(r);
var rect=r.getBoundingClientRect();
$("#sc").scrollTop+=rect.top-$("#sc").clientHeight/2;
return;}
var f=e.target.closest("[data-pffix]");
if(f){
var k=+f.getAttribute("data-pffix"),it2=ISSUES[k];
if(!it2||!it2.fix||!it2.node.parentNode)return;
W.snap();
var t=it2.node.nodeValue;
it2.node.nodeValue=t.slice(0,it2.idx)+it2.fix(it2.hit)+t.slice(it2.idx+it2.len);
W.snap();W.af();
proofScan();renderProof();proofBadge();
W.toast("已修正","ok");}});
var p4=document.querySelector("#pn-t4");
if(p4){
var g=document.createElement("div");
g.className="g2w";
g.innerHTML='<div class="gr">'+
'<button class="b" data-c="darkauto">'+ic("moon")+'跟隨系統</button>'+
'<button class="b hot" data-c="speak">'+ic("check")+'朗讀</button>'+
'<button class="b" data-c="speakpause">暫停</button>'+
'<button class="b" data-c="speakstop">停止</button>'+
'<select id="spk-voice" style="max-width:140px"></select>'+
'<span style="font:10px var(--m);color:var(--t3)">語速</span>'+
'<input class="mksl" id="spk-rate" type="range" min="0.5" max="2" step="0.1" value="1">'+
'<span class="mkv" id="spk-ratev">1.0×</span>'+
'<button class="b amb" data-c="proof">'+ic("search")+'贅字校對</button>'+
'</div><span class="lb">校對／朗讀</span>';
p4.appendChild(g);
var rt=$("#spk-rate");
if(rt)rt.addEventListener("input",function(){
SP.rate=+this.value;$("#spk-ratev").textContent=SP.rate.toFixed(1)+"×";});
voices();}
W.addTitle("proof","校對","search");
if(W.gg("darkauto",false))applySys();
W.KY.push(["朗讀／暫停","Ctrl+Alt+R / Ctrl+Alt+P"],["贅字校對","Ctrl+Alt+K"],
["匯出 Markdown","檔案選單或插入分頁"]);
document.addEventListener("keydown",function(e){
if(!(e.ctrlKey||e.metaKey)||!e.altKey)return;
var k=e.key.toLowerCase();
if(k==="r"){e.preventDefault();e.stopPropagation();C.speak();}
else if(k==="p"){e.preventDefault();e.stopPropagation();C.speakpause();}
else if(k==="k"){e.preventDefault();e.stopPropagation();C.proof();}
},true);

function proofBadge(){
var n=ISSUES.length;
var b=$("#proofbadge");
if(b){b.style.display=n?"grid":"none";b.title=n+" 項待修正";}
var st=$("#proofstat");
if(st){st.textContent=n?("校對 "+n+" !"):"校對 ✓";st.classList.toggle("bad",n>0);}}
var _proofOpen=C.proof;
C.proof=function(){_proofOpen();proofBadge();};
function ensureBadge(){
var tb=$("#tb");
if(tb&&!$("#proofbadge")){
var btn=tb.querySelector('[data-c="proof"]');
if(btn){btn.style.position="relative";
btn.insertAdjacentHTML("beforeend",'<span id="proofbadge" class="pbadge">!</span>');}}
var st=$("#st");
if(st&&!$("#proofstat")){
var b2=document.createElement("button");
b2.className="s";b2.id="proofstat";b2.setAttribute("data-c","proof");
b2.textContent="校對 ✓";
st.insertBefore(b2,$("#eng"));}}
ensureBadge();
var _pfTimer=null;
W.ed().addEventListener("input",function(){
clearTimeout(_pfTimer);
_pfTimer=setTimeout(function(){proofScan();proofBadge();},900);});
setTimeout(function(){ensureBadge();proofScan();proofBadge();},700);
setTimeout(function(){ensureBadge();proofScan();proofBadge();},2200);
})();
