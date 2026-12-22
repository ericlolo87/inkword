/* InkWord reset defaults · 完成代碼 #142 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwReset=1;
var DEF={hl:"#ffe07a",fc:"#0f1728",frc:"#3d5ef0",zoom:1,
as:{on:true,sec:30},mag:{on:false,z:2.2,size:230}};
function applyView(){
document.body.classList.toggle("dark",!!W.gg("dark",false));
var c=W.gg("c43",null);
if(c===null)c=innerWidth/innerHeight<1.45;
document.body.classList.toggle("c43",!!c);
document.body.classList.remove("wide","minimal");
W.S.z=W.gg("zoom",1);
W.S.hl=W.gg("hl",DEF.hl);
W.S.fc=W.gg("fc",DEF.fc);
W.S.frc=W.gg("frc",DEF.frc);
W.S.as=W.gg("as",{on:true,sec:30});
W.S.left=W.S.as.sec;
W.S.mag=W.gg("mag",DEF.mag);
W.lay();W.paintLetters();
var on=document.body.classList.contains("dark");
var bs=$$("[data-c='dark']");
for(var i=0;i<bs.length;i++)bs[i].innerHTML=ic("moon")+(on?"淺色":"深色");}
C.resetpart=function(){
var t=W.S.tab;
if(t==="t7"){var m=$("#mk-reset");if(m)m.click();
W.toast("數學參數已還原預設","ok");return;}
if(t==="t8"){var p=$("#calc-prec");
if(p){p.value="4";p.dispatchEvent(new Event("input"));}
W.toast("計算小數位已還原 4 位","ok");return;}
if(t==="t1"){
W.ss("hl",DEF.hl);W.ss("fc",DEF.fc);W.ss("frc",DEF.frc);
W.S.hl=DEF.hl;W.S.fc=DEF.fc;W.S.frc=DEF.frc;
var f=$("#fsz");if(f)f.value="11";
W.paintLetters();
W.toast("字型與標記顏色已還原","ok");return;}
if(t==="t4"){
W.ss("zoom",1);W.ss("dark",false);W.ss("c43",null);
W.ss("darkauto",false);W.ss("mag",DEF.mag);
applyView();
W.toast("檢視設定已還原","ok");return;}
W.toast("這個分頁沒有可還原的設定","warn");};
C.resetall=function(){
W.modal("mo-reset","還原全部預設",
'<p class="note warn">會還原：重點色／字色／框色、縮放、深色、精簡、寬頁、極簡、'+
'放大鏡、定時儲存、語言、數學參數、計算小數位。</p>'+
'<p class="note ok">不會刪除：文件分頁、自訂範本、註解、已安裝模組、最近檔案。</p>'+
'<div class="df"><button class="mb" data-close="mo-reset">取消</button>'+
'<button class="mb dg" id="resetgo">確定還原全部</button></div>');
$("#mo-reset").classList.add("on");
var g=$("#resetgo");
if(g&&!g.__b){g.__b=1;
g.onclick=function(){
W.ss("hl",DEF.hl);W.ss("fc",DEF.fc);W.ss("frc",DEF.frc);
W.ss("zoom",1);W.ss("as",{on:true,sec:30});W.ss("mag",DEF.mag);
W.ss("dark",false);W.ss("c43",null);W.ss("darkauto",false);
applyView();
var m=$("#mk-reset");if(m)m.click();
var p=$("#calc-prec");if(p){p.value="4";p.dispatchEvent(new Event("input"));}
var lb=document.querySelector('[data-lang="zh-TW"]');
if(lb)lb.click();
$("#mo-reset").classList.remove("on");
W.toast("已還原全部預設（文件保留）","ok");};}};
var p4=document.querySelector("#pn-t4");
if(p4&&!p4.querySelector("[data-c='resetall']")){
var g2=document.createElement("div");
g2.className="g2w";
g2.innerHTML='<div class="gr">'+
'<button class="b" data-c="resetpart">'+ic("undo")+'還原此區</button>'+
'<button class="b amb" data-c="resetall">'+ic("trash")+'還原全部</button>'+
'</div><span class="lb">還原預設</span>';
p4.appendChild(g2);}
W.KY.push(["還原此區預設","檢視分頁"],["還原全部預設","檢視分頁"]);
})();
