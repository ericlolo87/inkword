/* InkWord titlebar overflow + ink import · 完成代碼 #236 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwUIFix=1;
var tb=$("#tb");
if(tb&&!tb.querySelector(".tbmid")){
var brand=tb.querySelector(".brand")||tb.firstElementChild;
var mid=document.createElement("div");mid.className="tbmid";
var end=document.createElement("div");end.className="tbend";
var kids=Array.prototype.slice.call(tb.children);
kids.forEach(function(n){
if(n===brand)return;
var c=n.getAttribute?n.getAttribute("data-c"):"";
var t=(n.textContent||"").trim();
if(c==="home"||c==="c43"||c==="dark"||c==="minimal"||
t==="首頁"||t.indexOf("4:3")===0||t==="深色"||t==="淺色"){
end.appendChild(n);return;}
if(n.classList&&n.classList.contains("sp")){n.remove();return;}
mid.appendChild(n);});
tb.appendChild(mid);tb.appendChild(end);}
W.addTitle=function(c,label,icon){
var m=$("#tb .tbmid")||$("#tb");
if(!m||m.querySelector('[data-c="'+c+'"]'))return;
var b=document.createElement("button");
b.className="tb";b.setAttribute("data-c",c);
b.innerHTML=ic(icon||"hash")+(label||c);
m.appendChild(b);};
$$('[data-c="import"]').forEach(function(b){
b.innerHTML=ic("folder")+"Word／PDF";});
var g=document.querySelector("#pn-t2 .g2w:last-child .gr");
if(g&&!g.querySelector('[data-c="inkimport"]')){
var b=document.createElement("button");
b.className="b hot";b.setAttribute("data-c","inkimport");
b.innerHTML=ic("folder")+"匯入 .inkw";
g.insertBefore(b,g.firstChild);}
C.inkimport=function(){C.inkopen();};
W.addTitle("inkimport","匯入 .inkw","folder");
function applyDoc(d,path){
W.loadDoc(d.html||"<p><br></p>",d.title||"未命名文件",path);
if(d.comments&&d.comments.length){
var all=W.gg("cmts",[]).filter(function(c){return c.k!==W.S.curK;});
d.comments.forEach(function(c){c.k=W.S.curK;all.push(c);});
W.ss("cmts",all);}
W.pushRec(path);W.closeHome();}
function loadPath(p){
if(/\.(docx|pdf)$/i.test(p)){
W.toast("Word／PDF 請按「Word／PDF」匯入","warn");return;}
W.iv("read_text",{path:p}).then(function(s){
if(s.slice(0,5)==="INK1:"){
return W.INK.unpack(s).then(function(r){
if(!r){W.toast("檔案格式無法辨識","err");return;}
if(r.kind!=="doc"){W.toast("這是 InkSlide 簡報（.inks），請用 InkSlide 開啟","warn");return;}
applyDoc(r.data||{},p);
W.toast("已匯入 .inkw："+(r.data.title||"未命名"),"ok");});}
var html;
if(/\.(txt|md)$/i.test(p))html="<p>"+esc(s).replace(/\n/g,"<br>")+"</p>";
else{var m=s.match(/<body[^>]*>([\s\S]*?)<\/body>/i);html=m?m[1]:s;}
applyDoc({html:html,title:p.split("/").pop().replace(/\.[^.]+$/,"")},p);
W.toast("已開啟 "+p.split("/").pop(),"ok");})
.catch(function(e){W.toast("讀取失敗："+e,"err");});}
var ov=document.createElement("div");
ov.className="dropink";
ov.innerHTML="<div>放開以匯入 .inkw／.inks／.html／.txt／.md</div>";
document.body.appendChild(ov);
var T=window.__TAURI__;
if(T&&T.event&&T.event.listen){
T.event.listen("tauri://drag-enter",function(){ov.classList.add("on");});
T.event.listen("tauri://drag-leave",function(){ov.classList.remove("on");});
T.event.listen("tauri://drag-drop",function(e){
ov.classList.remove("on");
var ps=(e.payload&&e.payload.paths)||[];
if(ps.length)loadPath(ps[0]);});}
document.addEventListener("dragover",function(e){
if(e.dataTransfer&&e.dataTransfer.types&&
Array.prototype.indexOf.call(e.dataTransfer.types,"Files")>=0){
e.preventDefault();ov.classList.add("on");}});
document.addEventListener("dragleave",function(e){
if(!e.relatedTarget)ov.classList.remove("on");});
document.addEventListener("drop",function(e){
ov.classList.remove("on");
var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
if(!f)return;
e.preventDefault();
if(/\.(docx|pdf)$/i.test(f.name)){W.toast("Word／PDF 請按「Word／PDF」匯入","warn");return;}
var r=new FileReader();
r.onload=function(){
var s=String(r.result);
if(s.slice(0,5)==="INK1:"){
W.INK.unpack(s).then(function(x){
if(!x||x.kind!=="doc"){W.toast("不是 InkWord 文件","err");return;}
applyDoc(x.data||{},null);W.toast("已匯入 "+f.name,"ok");});
return;}
var html=/\.(txt|md)$/i.test(f.name)?"<p>"+esc(s).replace(/\n/g,"<br>")+"</p>":
(s.match(/<body[^>]*>([\s\S]*?)<\/body>/i)||[null,s])[1];
applyDoc({html:html,title:f.name.replace(/\.[^.]+$/,"")},null);
W.toast("已匯入 "+f.name,"ok");};
r.readAsText(f);});
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk&&!qk.querySelector('[data-c="inkimport"]'))
qk.insertAdjacentHTML("beforeend",
'<button class="ck" data-c="inkimport">'+ic("folder")+'匯入 .inkw</button>');
W.KY.push(["匯入 .inkw","插入→檔案 或 標題列"],["拖放匯入","把 .inkw 拖進視窗"]);
})();
