(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwSpell=1;
var DICT=new Set(),USER=new Set(W.gg("userdict",[])),IGN=new Set(),ISS=[],ready=false,mode=W.gg("spmode","auto");
var ZH={"因該":"應該","以經":"已經","的到":"得到","既使":"即使","佈署":"部署",
"再接再勵":"再接再厲","甘敗下風":"甘拜下風","一愁莫展":"一籌莫展","迫不急待":"迫不及待",
"不徑而走":"不脛而走","默守成規":"墨守成規","濫芋充數":"濫竽充數","談笑風聲":"談笑風生",
"直接了當":"直截了當","義氣用事":"意氣用事","無所是從":"無所適從","記憶尤新":"記憶猶新",
"走頭無路":"走投無路","變本加利":"變本加厲","名列前矛":"名列前茅","如法泡製":"如法炮製",
"人才倍出":"人才輩出","汗流夾背":"汗流浹背","病入膏盲":"病入膏肓","草管人命":"草菅人命",
"剛復自用":"剛愎自用","既往不究":"既往不咎","聲名狼籍":"聲名狼藉","杯盤狼籍":"杯盤狼藉",
"脈胳":"脈絡","一貫作業":"一貫作業"};
var AL="abcdefghijklmnopqrstuvwxyz";
function bases(w){
var r=[];
if(/ies$/.test(w))r.push(w.slice(0,-3)+"y");
if(/es$/.test(w))r.push(w.slice(0,-2));
if(/s$/.test(w))r.push(w.slice(0,-1));
if(/ed$/.test(w)){r.push(w.slice(0,-2));r.push(w.slice(0,-1));}
if(/ing$/.test(w)){r.push(w.slice(0,-3));r.push(w.slice(0,-3)+"e");}
if(/([bdfgklmnprstvz])\1ing$/.test(w))r.push(w.slice(0,-4));
if(/([bdfgklmnprstvz])\1ed$/.test(w))r.push(w.slice(0,-3));
if(/ly$/.test(w))r.push(w.slice(0,-2));
if(/er$/.test(w)){r.push(w.slice(0,-2));r.push(w.slice(0,-1));}
if(/est$/.test(w)){r.push(w.slice(0,-3));r.push(w.slice(0,-2));}
return r;}
function known(w){
if(DICT.has(w)||USER.has(w))return true;
var b=bases(w);
for(var i=0;i<b.length;i++)if(DICT.has(b[i])||USER.has(b[i]))return true;
return false;}
function suggest(w){
var out=[],seen=new Set(),i,k;
function add(x){if(x.length>1&&!seen.has(x)&&(DICT.has(x)||USER.has(x))){seen.add(x);out.push(x);}}
for(i=0;i<w.length;i++)add(w.slice(0,i)+w.slice(i+1));
for(i=0;i<w.length-1;i++)add(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2));
for(i=0;i<w.length;i++)for(k=0;k<26;k++)add(w.slice(0,i)+AL[k]+w.slice(i+1));
for(i=0;i<=w.length;i++)for(k=0;k<26;k++)add(w.slice(0,i)+AL[k]+w.slice(i));
out.sort(function(a,b){return Math.abs(a.length-w.length)-Math.abs(b.length-w.length)||(a<b?-1:1);});
return out.slice(0,4);}
async function load(){
var chip=$("#sp-dict");
try{
var list=await W.iv("spell_dicts",{});
var pick=list.filter(function(p){return /en_US|en_GB|en\.dic/.test(p);})[0]||list[0];
if(!pick){if(chip){chip.textContent="沒有字典";chip.className="mkv err";}return;}
var txt=await W.iv("spell_load",{path:pick});
txt.split("\n").forEach(function(w){w=w.trim().toLowerCase();if(w)DICT.add(w);});
ready=true;
if(chip){chip.textContent="字典 "+DICT.size+" 詞";chip.className="mkv";}
}catch(e){if(chip){chip.textContent="字典讀取失敗";chip.className="mkv err";}}}
function nodes(){
var out=[],w=document.createTreeWalker(W.ed(),NodeFilter.SHOW_TEXT,null),n;
while((n=w.nextNode())){
if(!n.nodeValue||!n.nodeValue.trim())continue;
var p=n.parentElement;
if(!p||p.closest(".iw-wm")||p.closest("code")||p.closest("pre")||p.closest("[contenteditable='false']"))continue;
out.push(n);}
return out;}
function scan(){
ISS=[];
var zhOn=mode!=="en",enOn=mode!=="zh"&&ready;
nodes().forEach(function(n){
var s=n.nodeValue,i;
if(zhOn){
for(var k in ZH){
var at=s.indexOf(k);
while(at>=0&&ISS.length<300){
ISS.push({n:n,i:at,len:k.length,w:k,sg:[ZH[k]],kind:"zh",ctx:s.slice(Math.max(0,at-12),at+k.length+12)});
at=s.indexOf(k,at+k.length);}}
var dup=s.match(/([的了是在和就都也很])␁/g);
if(dup)dup.forEach(function(d){
var at=s.indexOf(d);
ISS.push({n:n,i:at,len:2,w:d,sg:[d[0]],kind:"zh",ctx:s.slice(Math.max(0,at-12),at+14)});});}
if(enOn){
var re=/[A-Za-z][A-Za-z'-]{2,}/g,m;
while((m=re.exec(s))&&ISS.length<300){
var raw=m[0],low=raw.toLowerCase();
if(IGN.has(low)||known(low))continue;
if(/^[A-Z]{2,6}$/.test(raw))continue;
ISS.push({n:n,i:m.index,len:raw.length,w:raw,sg:suggest(low),kind:"en",
ctx:s.slice(Math.max(0,m.index-12),m.index+raw.length+12)});}}});
paint();}
function paint(){
var box=$("#sp-list"),chip=$("#sp-n");
if(!box)return;
if(chip)chip.textContent=ISS.length+" 項可疑";
box.innerHTML=ISS.slice(0,150).map(function(x,i){
var sg=x.sg.length?x.sg[0]:"";
return '<div class="trow2"><span class="mk '+(x.kind==="zh"?"no":"warn")+'">'+
(x.kind==="zh"?"錯字":"拼寫")+'</span><span class="tx"><b>'+esc(x.w)+"</b>"+
(sg?' → <span class="sg">'+esc(sg)+"</span>":" → 無建議")+
"<small>"+esc(x.ctx)+'</small></span><span class="gr" style="gap:4px">'+
(sg?'<button class="b hot" data-spf="'+i+'">取代</button>':"")+
'<button class="b" data-spi="'+i+'">忽略</button>'+
'<button class="b" data-spd="'+i+'">加字典</button></span></div>';}).join("")
||'<p class="hint">沒有發現可疑字詞。英文需要系統字典：sudo apt install hunspell-en-us</p>';}
function fix(i,act){
var x=ISS[i];
if(!x)return;
if(act==="ign"){IGN.add(x.w.toLowerCase());scan();return;}
if(act==="dict"){USER.add(x.w.toLowerCase());W.ss("userdict",Array.from(USER));scan();
W.toast("已加入使用者字典","ok");return;}
if(x.n.parentNode&&x.n.nodeValue.substr(x.i,x.len)===x.w){
W.snap();
var r=document.createRange();
r.setStart(x.n,x.i);r.setEnd(x.n,x.i+x.len);
r.deleteContents();
r.insertNode(document.createTextNode(x.sg[0]));
W.ed().normalize();W.af();scan();
W.toast("已取代為「"+x.sg[0]+"」","ok");
}else{scan();W.toast("內容已變動，已重新掃描","warn");}}
document.addEventListener("click",function(e){
var f=e.target.closest("[data-spf]"),g=e.target.closest("[data-spi]"),d=e.target.closest("[data-spd]");
if(f)fix(+f.getAttribute("data-spf"),"fix");
else if(g)fix(+g.getAttribute("data-spi"),"ign");
else if(d)fix(+d.getAttribute("data-spd"),"dict");});
C.spell=function(){scan();W.toast("拼寫檢查完成："+ISS.length+" 項",ISS.length?"warn":"ok");};
C.spellmode=function(){mode=this.value;W.ss("spmode",mode);scan();};
var p9=$("#pn-t9");
if(p9&&!$("#sp-list")){
p9.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<button class="b hot" data-c="spell">'+ic("search")+'拼寫檢查</button>'+
'<select class="sel" id="sp-mode" style="width:104px">'+
'<option value="auto">中英都查</option><option value="zh">只查中文</option>'+
'<option value="en">只查英文</option></select>'+
'<span class="mkv" id="sp-dict">載入字典…</span>'+
'<span class="mkv" id="sp-n">尚未檢查</span></div>'+
'<span class="lb">拼寫／錯字</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div id="sp-list"></div></div>'+
'<span class="lb">逐項取代／忽略／加字典</span></div>');
$("#sp-mode").value=mode;
$("#sp-mode").onchange=C.spellmode;
load().then(function(){scan();});}
W.KY.push(["拼寫檢查（系統字典＋中文錯字表）","校對 → 拼寫檢查"]);
})();
