/* InkWord i18n v2 · 完成代碼 #132 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwI18n=2;
var PAIRS="們们個个這这來来說说時时會会對对過过還还樣样後后裡里為为與与點点線线體体號号碼码圖图錶表顏颜開开關关選选擇择設设備备檔档讀读寫写輸输計计數数學學減减歷历記记錄录尋寻註注連连結结欄栏標标題题馬马紋纹長长條条圓圓餅饼縮缩曆历範范匯汇專专屬属儲储閒閒組组掛挂議议診诊斷断頁页檢检視视語语簡简繁繁極极寬宽螢萤幕幕鏡镜動动執执行確确認认裝装啟启權权說说環环近近儲储內内類类聯联絡络複复製制貼貼刪删隨随預预覽览構构項項間間延延索索括括號号伸伸縮缩顯显獨独轉转換换機機設设統统計計總总個个積积小小位位結结援援掃扫描描編编擷撷讀读校校對对";
var map={};
for(var i=0;i+1<PAIRS.length;i+=2){
var a=PAIRS.charAt(i),b=PAIRS.charAt(i+1);
if(a!==b)map[a]=b;}
function simp(s){var o="";
for(var i=0;i<s.length;i++){var c=s.charAt(i);o+=map[c]||c;}
return o;}
var EN={
"開啟":"Open","儲存":"Save","檔案":"File","列印":"Print","商店":"Store",
"助手":"Assistant","建議":"Feedback","診斷":"Diagnostics","首頁":"Home",
"深色":"Dark","淺色":"Light","匯入":"Import","計算":"Calc","數學":"Math",
"快捷鍵":"Shortcuts","常用":"Home","插入":"Insert","表格":"Table","圖片":"Image",
"模組":"Modules","檢視":"View","新分頁":"New tab","字型":"Font","標記":"Mark",
"段落":"Paragraph","編輯":"Edit","縮放":"Zoom","顯示":"Display","其他":"More",
"字色":"Font colour","清格式":"Clear format","清除重點":"Clear highlight",
"清單":"Bullets","編號":"Numbering","縮排":"Indent","減縮排":"Outdent",
"靠左":"Left","置中":"Centre","靠右":"Right","對齊":"Justify","復原":"Undo",
"重做":"Redo","歷史":"History","尋找":"Find","字數":"Words","大綱":"Outline",
"註解":"Comment","註解列表":"Comments","連結":"Link","引言":"Quote","程式碼":"Code",
"分隔線":"Divider","分頁":"Page break","符號":"Symbols","日期":"Date","目錄":"TOC",
"存為範本":"Save as template","匯出 HTML":"Export HTML","匯出 TXT":"Export TXT",
"匯出 Markdown":"Export Markdown","快速表格":"Quick table","加列":"Add row",
"刪列":"Delete row","加欄":"Add column","刪欄":"Delete column","標題列":"Header row",
"斑馬紋":"Zebra","刪整表":"Delete table","框線":"Borders","長條圖":"Bar chart",
"折線圖":"Line chart","圓餅圖":"Pie chart","取代":"Replace","邊框":"Border",
"圓角":"Rounded","圖說":"Caption","刪除":"Delete","符合頁寬":"Fit width",
"放大鏡":"Magnifier","專注":"Focus","極簡":"Minimal","寬頁":"Wide page",
"定時儲存":"Autosave","外掛商店":"Plugin store","建議中心":"Feedback",
"分數":"Fraction","根號":"Root","直式加":"Vertical +","直式減":"Vertical −",
"直式乘":"Vertical ×","直式除":"Vertical ÷","常用公式":"Formulas","符號對照":"Symbols",
"結構":"Structure","主體 a":"Base a","次項 b":"Second b","第三 c":"Third c",
"字級":"Size","間距":"Gap","線粗":"Bar","根號延伸":"Root extend","索引字級":"Index size",
"括號伸縮":"Paren scale","顏色":"Colour","跟隨文字":"Inherit","行內":"Inline",
"獨立置中":"Block centred","自動轉換":"Auto convert","即時預覽":"Live preview",
"動作":"Actions","更新選取":"Update selection","隨機範例":"Random","重置":"Reset",
"選取範圍統計":"Selection stats","加總":"Sum","平均":"Average","最大":"Max",
"最小":"Min","個數":"Count","乘積":"Product","本欄加總":"Column sum",
"本欄平均":"Column avg","本列加總":"Row sum","本列平均":"Row avg","小數位數":"Decimals",
"清除歷史":"Clear history","複製結果":"Copy result","已安裝模組":"Installed modules",
"選資料夾":"Choose folder","最近檔案":"Recent files","說明／環境":"About",
"回到編輯器":"Back to editor","進入編輯器":"Enter editor","頁面縮放":"Page zoom",
"側車輸出":"Sidecar output","列出執行中":"List running","全部停止":"Stop all",
"安裝":"Install","移除":"Remove","即將上架":"Coming soon","已安裝":"Installed",
"確認安裝":"Confirm install","取消":"Cancel","確定":"OK","插入":"Insert",
"剪下":"Cut","複製":"Copy","貼上":"Paste","全選":"Select all","移除外框":"Remove frame",
"語言":"Language","執行自檢":"Run self-test","開啟安裝資料夾":"Open install folder",
"校對":"Proofread","朗讀":"Read aloud","暫停":"Pause","停止":"Stop","語速":"Rate",
"跟隨系統":"Follow system","贅字校對":"Redundancy check","校對／朗讀":"Proof / Read",
"內文":"Body","標題1":"Heading 1","標題2":"Heading 2","標題3":"Heading 3",
"字型":"Font","插入 Word / PDF":"Import Word / PDF","新分頁（選範本）":"New tab (template)",
"開啟檔案":"Open file","列印 / PDF":"Print / PDF","範本 · 點了就開新分頁":"Templates",
"模組管理":"Modules","尚未安裝 JS 模組 → 按「外掛商店」":"No JS modules yet"};
var LANGS=[["zh-TW","正體中文"],["zh-CN","简体中文"],["en","English"]];
var LANG=W.gg("lang","zh-TW");
if(LANG==="ja")LANG="zh-TW";
function tr(s){
if(LANG==="zh-TW")return s;
if(LANG==="zh-CN")return simp(s);
return EN[s]||s;}
var SKIP="#ed,.mth,.log,#calc-hist,#hist,#cmtlist,#rc,#ml,#storelist,#th,#tplg,#ev,#kl,#kb,#ob,#cg,#diagres,#storedest,[data-lang],.langm";
function translate(){
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),ns=[];
while(w.nextNode()){
var n=w.currentNode,p=n.parentElement;
if(!p||p.closest(SKIP))continue;
if(p.tagName==="SCRIPT"||p.tagName==="STYLE")continue;
ns.push(n);}
for(var i=0;i<ns.length;i++){
var n2=ns[i];
if(n2.__src===undefined)n2.__src=n2.nodeValue;
var src=n2.__src,key=src.trim();
if(!key){continue;}
var out=tr(key);
var lead=src.match(/^\s*/)[0],tail=src.match(/\s*$/)[0];
var want=lead+out+tail;
if(n2.nodeValue!==want)n2.nodeValue=want;}
var els=document.querySelectorAll("[placeholder],[title]");
for(var j=0;j<els.length;j++){
var e=els[j];
if(e.closest("#ed")||e.closest("[data-lang]"))continue;
["placeholder","title"].forEach(function(at){
var v=e.getAttribute(at);if(!v)return;
if(e["__s_"+at]===undefined)e["__s_"+at]=v;
var t=tr(e["__s_"+at]);
if(e.getAttribute(at)!==t)e.setAttribute(at,t);});}}
function setLang(code){
LANG=code;W.ss("lang",code);
document.documentElement.lang=code==="zh-CN"?"zh-Hans":(code==="zh-TW"?"zh-Hant":"en");
translate();
var b=$$("[data-lang]");
for(var i=0;i<b.length;i++)
b[i].classList.toggle("on",b[i].getAttribute("data-lang")===code);
W.toast(code==="zh-TW"?"已切換為正體中文":
(code==="zh-CN"?"已切换为简体中文":"Language: English"),"ok");}
C.lang=function(ev){
var p=$("#pp");
p.hidden=false;p.style.width="210px";
var h='<div class="pt">Language</div><div class="langm">';
for(var i=0;i<LANGS.length;i++)
h+='<button data-lang="'+LANGS[i][0]+'" class="'+
(LANG===LANGS[i][0]?"on":"")+'">'+(LANG===LANGS[i][0]?ic("check"):'<span class="ic"></span>')+LANGS[i][1]+"</button>";
p.innerHTML=h+"</div>";
var r=((ev&&ev.currentTarget)||$("#tb")).getBoundingClientRect();
p.style.left=Math.max(8,Math.min(r.left,innerWidth-220))+"px";
p.style.top=(r.bottom+6)+"px";
p.onclick=function(e){
var b=e.target.closest("[data-lang]");if(!b)return;
setLang(b.getAttribute("data-lang"));p.hidden=true;};};
W.addTitle("lang","語言","outline");
var p4=document.querySelector("#pn-t4");
if(p4&&!p4.querySelector("[data-lang]")){
var g=document.createElement("div");
g.className="g2w";
var inner="";
for(var k=0;k<LANGS.length;k++)
inner+='<button class="zc'+(LANG===LANGS[k][0]?" on":"")+
'" data-lang="'+LANGS[k][0]+'">'+LANGS[k][1]+"</button>";
g.innerHTML='<div class="gr">'+inner+'</div><span class="lb">Language</span>';
p4.appendChild(g);}
document.addEventListener("click",function(e){
var b=e.target.closest("[data-lang]");
if(b&&!e.target.closest("#pp"))setLang(b.getAttribute("data-lang"));});
var mo=new MutationObserver(function(){
clearTimeout(window.__i18nT);
window.__i18nT=setTimeout(translate,150);});
mo.observe(document.body,{childList:true,subtree:true,characterData:false});
setTimeout(function(){setLang(LANG);},60);
})();
