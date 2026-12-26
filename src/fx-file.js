/* InkWord file tab + export watermark · 完成代碼 #238 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwFile=1;
var WM="以 InkWord 製作 · github.com/ericlolo87/inkword";
function wmOn(){return W.gg("wm",false);}
function applyWM(){
var ed=W.ed();if(!ed)return;
var ex=ed.querySelector(".iw-wm");
if(wmOn()){
if(!ex){ex=document.createElement("p");ex.className="iw-wm";
ex.setAttribute("contenteditable","false");
ex.innerHTML='以 <a href="https://github.com/ericlolo87/inkword">InkWord</a> 製作 · 離線原生文書處理器';
ed.appendChild(ex);}}
else if(ex)ex.remove();}
C.wmtoggle=function(){
W.ss("wm",!wmOn());applyWM();
var b=$('[data-c="wmtoggle"]');
if(b)b.classList.toggle("hot",wmOn());
W.toast(wmOn()?"浮水印：開（匯出會附上）":"浮水印：關","ok");};
function grp(l,items){
var h='<div class="g2w"><div class="gr">';
items.forEach(function(it){
h+='<button class="b '+(it[3]||"")+'" data-c="'+it[0]+'">'+ic(it[2])+it[1]+"</button>";});
h+='</div><span class="lb">'+l+"</span></div>";
return h;}
W.addTab("tfile","檔案");
var html='<div class="mkwrap">'+
grp("開啟與儲存",[["open","開啟","folder"],["save","儲存","save"],
["saveas","另存新檔","save"],["savetpl","存為範本","save"]])+'<div class="sep"></div>'+
grp("匯入",[["inkimport","匯入 .inkw","folder","hot"],["import","Word／PDF","folder"],
["inkopen","開啟舊檔","folder"]])+'<div class="sep"></div>'+
grp("匯出",[["exhtml","HTML","code"],["extxt","TXT","outline"],
["exmd","Markdown","code"],["inksave",".inkw（無損）","save","hot"],
["print","列印／PDF","print"]])+
'<div class="g2w"><div class="gr"><div class="wmrow">'+
'<button class="b '+(wmOn()?"hot":"")+'" data-c="wmtoggle">'+ic("check")+'浮水印</button>'+
'<span>匯出時附上「以 InkWord 製作」</span></div></div>'+
'<span class="lb">浮水印</span></div></div>';
W.addPanel("tfile",html);
var ins=$('#tabs [data-tab="t2"]'),ft=$('#tabs [data-tab="tfile"]');
if(ins&&ft&&ins.nextSibling!==ft)ins.parentNode.insertBefore(ft,ins.nextSibling);
var FILE={import:1,inkimport:1,inkopen:1,inksave:1,exhtml:1,extxt:1,exmd:1,
savetpl:1,saveas:1,open:1,save:1,print:1};
var p2=$("#pn-t2");
if(p2){
$$('[data-c]',p2).forEach(function(b){
if(FILE[b.getAttribute("data-c")])b.remove();});
$$(".gr",p2).forEach(function(gr){
if(!gr.children.length){var w=gr.closest(".g2w");if(w)w.remove();}});
$$(".sep",p2).forEach(function(s){
if(!s.previousElementSibling||!s.nextElementSibling)s.remove();});}
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk&&!qk.querySelector('[data-c="wmtoggle"]'))
qk.insertAdjacentHTML("beforeend",
'<button class="ck" data-c="wmtoggle">'+ic("check")+'切換匯出浮水印</button>');
W.KY.push(["檔案操作（開啟／儲存／匯入／匯出）","檔案分頁"],
["匯出浮水印開關","檔案分頁，預設開"]);
setTimeout(applyWM,300);
new MutationObserver(function(){
var ed=W.ed();
if(ed&&wmOn()&&!ed.querySelector(".iw-wm"))applyWM();
}).observe(W.ed(),{childList:true});
})();
