/* InkWord INK1 container (.inkw) · 完成代碼 #233 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwInk=1;
var MAGIC="INK1";
function b64(u){var s="";for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);}
function unb64(t){var s=atob(t),u=new Uint8Array(s.length);
for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
async function pack(kind,obj){
var bytes=new TextEncoder().encode(JSON.stringify(obj));
var flags=0;
if(window.CompressionStream){
try{
var st=new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"));
bytes=new Uint8Array(await new Response(st).arrayBuffer());flags=1;
}catch(e){}}
return MAGIC+":"+kind+":"+flags+":"+b64(bytes);}
async function unpack(text){
var m=String(text).trim().match(/^INK1:(doc|slides):(\d):([A-Za-z0-9+/=]+)$/);
if(!m)return null;
var u=unb64(m[3]);
if(m[2]==="1"){
if(!window.DecompressionStream)throw new Error("此環境無法解壓縮");
var st=new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"));
u=new Uint8Array(await new Response(st).arrayBuffer());}
return{kind:m[1],data:JSON.parse(new TextDecoder().decode(u))};}
function payload(){
var k=W.S.curK;
return{app:"InkWord",fmt:1,ver:W.S.ver,
title:($("#ti").value||"未命名文件"),
html:W.ed().innerHTML,
comments:W.gg("cmts",[]).filter(function(c){return c.k===k;}),
saved:new Date().toISOString()};}
C.inksave=function(){
if(!W.N){W.toast("需要原生環境","warn");return;}
pack("doc",payload()).then(function(txt){
return W.dg.save({defaultPath:($("#ti").value||"document")+".inkw",
filters:[{name:"InkWord 文件",extensions:["inkw"]}]}).then(function(p){
if(!p)return;
return W.iv("write_text",{path:p,data:txt}).then(function(){
W.pushRec(p);W.toast("已存 .inkw（"+Math.round(txt.length/1024)+" KB）","ok");});});})
.catch(function(e){W.toast("存檔失敗："+e,"err");});};
function applyInk(r,path){
if(r.kind!=="doc"){
W.toast("這是 InkSlide 簡報檔（.inks），請用 InkSlide 開啟","warn");return;}
var d=r.data||{};
W.loadDoc(d.html||"<p><br></p>",d.title||"未命名文件",path);
if(d.comments&&d.comments.length){
var all=W.gg("cmts",[]).filter(function(c){return c.k!==W.S.curK;});
d.comments.forEach(function(c){c.k=W.S.curK;all.push(c);});
W.ss("cmts",all);}
W.pushRec(path);W.closeHome();
W.toast("已開啟 .inkw："+(d.title||"未命名"),"ok");}
C.inkopen=function(){
if(!W.N){W.toast("需要原生環境","warn");return;}
W.dg.open({multiple:false,filters:[
{name:"Ink 格式",extensions:["inkw","inks"]},
{name:"所有支援格式",extensions:["inkw","inks","html","htm","txt","md"]}]}).then(function(p){
if(!p)return;
return W.iv("read_text",{path:p}).then(function(s){
if(s.slice(0,5)===MAGIC+":"){
return unpack(s).then(function(r){
if(!r){W.toast("檔案格式無法辨識","err");return;}
applyInk(r,p);});}
var html;
if(/\.(txt|md)$/i.test(p))html="<p>"+esc(s).replace(/\n/g,"<br>")+"</p>";
else{var m=s.match(/<body[^>]*>([\s\S]*?)<\/body>/i);html=m?m[1]:s;}
W.loadDoc(html,p.split("/").pop().replace(/\.[^.]+$/,""),p);
W.pushRec(p);W.closeHome();W.toast("已開啟 "+p.split("/").pop(),"ok");});})
.catch(function(e){W.toast("開啟失敗："+e,"err");});};
C.open=C.inkopen;
var g=document.querySelector("#pn-t2 .g2w:last-child .gr");
if(g&&!g.querySelector('[data-c="inksave"]')){
g.insertAdjacentHTML("beforeend",
'<button class="b hot" data-c="inksave">'+ic("save")+'存 .inkw</button>'+
'<button class="b" data-c="inkopen">'+ic("folder")+'開 .inkw</button>');}
W.addTitle("inksave","存 .inkw","save");
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk&&!qk.querySelector('[data-c="inksave"]'))
qk.insertAdjacentHTML("beforeend",
'<button class="ck" data-c="inksave">'+ic("save")+'存 .inkw（專屬格式）</button>');
document.addEventListener("keydown",function(e){
if(!(e.ctrlKey||e.metaKey))return;
if(e.shiftKey&&e.key.toLowerCase()==="i"){
e.preventDefault();e.stopPropagation();C.inksave();}},true);
W.KY.push(["存 .inkw 專屬格式","Ctrl+Shift+I"],["開 .inkw／.inks","Ctrl+O"]);
W.INK={pack:pack,unpack:unpack};
})();
