/* InkWord information architecture · 完成代碼 #146 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwIA=1;
function grp(l,h){return '<div class="g2w"><div class="gr">'+h+
'</div><span class="lb">'+l+"</span></div>";}
function bt(c,l,i,cls){return '<button class="b '+(cls||"")+'" data-c="'+c+'">'+ic(i)+l+"</button>";}
var SEP='<div class="sep"></div>';
W.addTab("t9","校對");
W.addTab("t10","設定");
W.addPanel("t9",'<div class="mkwrap" id="ia-proof"></div>');
W.addPanel("t10",'<div class="mkwrap" id="ia-set"></div>');
function moveGroupOf(sel,target){
var el=$(sel);
if(!el||!target)return null;
var g=el.closest(".g2w");
if(!g)return null;
target.appendChild(g);
return g;}
var proof=$("#ia-proof"),set=$("#ia-set");
moveGroupOf("#spk-voice",proof);
if(proof&&!proof.querySelector("[data-c='proof']"))
proof.insertAdjacentHTML("afterbegin",
grp("掃描",bt("proof","贅字／格式校對","search","amb")+
bt("count","字數統計","hash")+bt("outline","文件大綱","outline"))+SEP);
moveGroupOf("#pn-t4 [data-c='resetall']",set);
moveGroupOf("#pn-t4 [data-lang]",set);
moveGroupOf("#pn-t4 [data-c='ai']",set);
if(set){
set.insertAdjacentHTML("afterbegin",
grp("偏好",bt("as","定時儲存","clock")+bt("darkauto","深色跟隨系統","moon"))+SEP);
set.insertAdjacentHTML("beforeend",SEP+
grp("說明與維護",bt("map","功能地圖","outline","hot")+bt("keys","快捷鍵","hash")+
bt("diag","診斷","bug")+bt("feedback","建議中心","save")+bt("store","外掛商店","plug")));}
var p7=$("#pn-t7");
if(p7&&!p7.querySelector("[data-mk]")){
var mg=document.createElement("div");
mg.className="g2w";
mg.innerHTML='<div class="gr"></div><span class="lb">快速插入</span>';
p7.appendChild(mg);
var mr=mg.querySelector(".gr");
$$("#pn-t2 [data-mk]").forEach(function(x){mr.appendChild(x);});
["mathfx","mathref","frac","root"].forEach(function(c){
var x=$("#pn-t2 [data-c='"+c+"']");if(x)mr.appendChild(x);});}
var p5=$("#pn-t5");
if(p5&&!p5.querySelector("[data-ct]")){
var tg=document.createElement("div");
tg.className="g2w";
tg.innerHTML='<div class="gr"></div><span class="lb">統計</span>';
p5.appendChild(tg);
var tr=tg.querySelector(".gr");
$$("[data-ct]").forEach(function(x){tr.appendChild(x);});}
var p2=$("#pn-t2");
if(p2&&!p2.querySelector("[data-c='exmd']")){
var fg=document.createElement("div");
fg.className="g2w";
fg.innerHTML='<div class="gr"></div><span class="lb">檔案</span>';
p2.appendChild(fg);
var fr=fg.querySelector(".gr");
["import","exhtml","extxt","exmd","savetpl"].forEach(function(c){
var x=$("#pn-t2 [data-c='"+c+"']");if(x)fr.appendChild(x);});}
$$(".pn .gr").forEach(function(g){
if(!g.children.length){
var w=g.closest(".g2w");
if(w&&w.parentNode)w.parentNode.removeChild(w);}});
$$(".pn .sep").forEach(function(s){
if(!s.nextElementSibling&&s.parentNode)s.parentNode.removeChild(s);});
var MAP=[
["常用","<span class='g'>字型</span>：家族、字級 −/＋、粗體、斜體、底線、刪除線、字色、清格式<br>"+
"<span class='g'>標記</span>：劃重點 H、加框 A、清除重點<br>"+
"<span class='g'>段落</span>：樣式、清單、編號、縮排、減縮排、靠左、置中、靠右、對齊<br>"+
"<span class='g'>編輯</span>：復原、重做、歷史、尋找、字數、大綱、註解、註解列表",
"Ctrl+B/I/U<br>Ctrl+Z / Ctrl+Shift+Z<br>Ctrl+F<br>Ctrl+Shift+H 重點<br>Ctrl+Shift+D 加框"],
["插入","<span class='g'>內容</span>：圖片、連結、引言、程式碼、分隔線、分頁、符號、日期、目錄<br>"+
"<span class='g'>檔案</span>：匯入 Word／PDF、匯出 HTML、匯出 TXT、匯出 Markdown、存為範本",
"Ctrl+O 開啟<br>Ctrl+S 儲存<br>Ctrl+Shift+S 另存<br>Ctrl+P 列印<br>Ctrl+Alt+I 匯入"],
["表格","<span class='g'>建立</span>：快速表格（8×8 滑選）、3×3 表格<br>"+
"<span class='g'>編輯</span>：加列、刪列、加欄、刪欄、標題列、斑馬紋、框線、刪整表<br>"+
"<span class='g'>圖表</span>：長條圖、折線圖、圓餅圖（多系列）<br>"+
"<span class='g'>統計</span>：本欄加總／平均、本列加總／平均",
"游標需在表格內<br>空表首格 Backspace<br>或末格 Delete 可刪表"],
["圖片","插入、取代、靠左、置中、靠右、邊框、圓角、縮放、圖說、刪除",
"先點一下圖片<br>再按此分頁的按鈕"],
["數學","<span class='g'>結構</span>：分數、平方根、n 次根、上標、下標、伸縮括號、直式加／減／乘／除、關係式<br>"+
"<span class='g'>即時參數</span>：a／b／c、字級、間距、線粗、根號延伸、索引字級、括號伸縮、顏色、行內／獨立、自動轉換<br>"+
"<span class='g'>動作</span>：插入、更新選取、符號對照、常用公式、隨機範例、重置<br>"+
"<span class='g'>快速插入</span>：分數、根號、直式四則",
"Ctrl+Shift+F 分數<br>Ctrl+Shift+R 根號<br>Ctrl+Alt+M 開數學<br>雙擊數學式可再編輯"],
["計算","運算式輸入與鍵盤、選取範圍統計（加總／平均／最大／最小／個數／乘積）、小數位數、計算歷史、複製結果",
"Ctrl+Alt+C<br>紙上打 12*3= 自動算<br>sqrt / avg / log 可用"],
["校對","<span class='g'>掃描</span>：贅字／格式校對（重複字、贅字、連續空白、重複標點、半形混用）、逐項跳到與修正、字數統計、文件大綱<br>"+
"<span class='g'>朗讀</span>：朗讀、暫停、停止、語速、聲音挑選（邊念邊標示段落）",
"Ctrl+Alt+K 校對<br>Ctrl+Alt+R 朗讀<br>Ctrl+Alt+P 暫停<br>標題列紅驚嘆號＝有問題"],
["模組","已安裝模組清單、啟用／停用／移除、外掛商店（可選清單安裝）、側車啟動／停止／輸出紀錄",
"商店在標題列也有<br>A 型＝JS<br>B 型＝原生側車"],
["檢視","<span class='g'>縮放</span>：100／125／150／175／200%、符合頁寬、＋／－<br>"+
"<span class='g'>顯示</span>：深色、精簡 4:3、寬頁、極簡、放大鏡",
"F11 全螢幕<br>Ctrl+Alt+4 精簡<br>Ctrl+Alt+G 放大鏡<br>Ctrl+滾輪 縮放<br>Ctrl+0 回 100%"],
["設定","<span class='g'>偏好</span>：定時儲存、深色跟隨系統<br>"+
"<span class='g'>語言</span>：正體中文／简体中文／English（選項永遠顯示自己的語言）<br>"+
"<span class='g'>還原</span>：還原此區預設、還原全部預設（保留文件）<br>"+
"<span class='g'>說明與維護</span>：功能地圖、快捷鍵、診斷、建議中心、外掛商店、助手",
"Ctrl+Alt+A 助手<br>Ctrl+Alt+H 首頁<br>Esc 關閉任何彈出層"]
];
C.map=function(){
var rows=MAP.map(function(r){
return "<tr><td>"+r[0]+"</td><td>"+r[1]+"</td><td>"+r[2]+"</td></tr>";}).join("");
W.modal("mo-map","功能地圖：每個分類放什麼",
'<p class="note">這張表就是目前的分類依據。功能已依此重新搬移：校對與朗讀獨立成「校對」分頁，'+
'語言／還原／診斷／建議移到「設定」分頁，直式與符號捷徑移到「數學」分頁，表格統計移到「表格」分頁。</p>'+
'<table class="iamap"><thead><tr><th>分類</th><th>放什麼功能</th><th>快捷鍵／前提</th></tr></thead><tbody>'+
rows+"</tbody></table>",true);
$("#mo-map").classList.add("on");};
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk&&!qk.querySelector("[data-c='map']"))
qk.insertAdjacentHTML("beforeend",
'<button class="ck" data-c="map">'+ic("outline")+'功能地圖</button>');
W.KY.push(["功能地圖（分類總表）","設定分頁或首頁"]);
})();
