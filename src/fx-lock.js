(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,C=W.C,ic=W.ic;
window.__iwLock=1;
function b64(u){var s="",K=0x8000;
for(var i=0;i<u.length;i+=K)s+=String.fromCharCode.apply(null,u.subarray(i,i+K));
return btoa(s);}
function unb(t){var s=atob(t),u=new Uint8Array(s.length);
for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
async function key(pw,salt){
var km=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
return crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:150000,hash:"SHA-256"},
km,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
function payload(){
return{app:"InkWord",fmt:1,ver:W.S.ver,title:($("#ti").value||"未命名文件"),
html:W.ed().innerHTML,
comments:W.gg("cmts",[]).filter(function(c){return c.k===W.S.curK;}),
saved:new Date().toISOString()};}
function pw(){
var f=$("#lk-pw"),v=f&&f.value;
if(!v)v=window.prompt("請輸入文件密碼","");
return v||"";}
C.locksave=async function(){
if(!W.N){W.toast("需要原生環境","warn");return;}
var p=($("#lk-pw")&&$("#lk-pw").value)||"";
if(!p){
if(C.inksave){C.inksave();W.toast("未設密碼，已一般儲存（不加密）","ok");}
else W.toast("請輸入密碼，或用「存 .inkw」不加密","warn");
return;}
if(p.length<4){W.toast("密碼至少 4 字元，或留空＝不加密","warn");return;}
try{
W.toast("加密中…","ok");
var plain=await W.INK.pack("doc",payload());
var salt=crypto.getRandomValues(new Uint8Array(16));
var iv=crypto.getRandomValues(new Uint8Array(12));
var k=await key(p,salt);
var ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},k,
new TextEncoder().encode(plain)));
var path=await W.dg.save({defaultPath:($("#ti").value||"document")+".inkw",
filters:[{name:"InkWord 加密文件",extensions:["inkw"]}]});
if(!path)return;
await W.iv("write_text",{path:path,
data:"INK1E:doc:1:"+b64(salt)+":"+b64(iv)+":"+b64(ct)});
W.pushRec(path);
W.toast("已加密儲存（AES-256-GCM）","ok");
}catch(e){W.toast("加密失敗："+e.message,"err");}};
async function dec(t,p){
var m=t.trim().match(/^INK1E:doc:1:([^:]+):([^:]+):([A-Za-z0-9+\/=]+)$/);
if(!m)throw new Error("不是加密檔");
var k=await key(p,unb(m[1]));
var pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb(m[2])},k,unb(m[3]));
return new TextDecoder().decode(pt);}
function apply(r,path){
if(!r||r.kind!=="doc"){W.toast("不是 InkWord 文件","warn");return;}
var d=r.data||{};
W.loadDoc(d.html||"<p><br></p>",d.title||"未命名文件",path);
if(d.comments&&d.comments.length){
var all=W.gg("cmts",[]).filter(function(c){return c.k!==W.S.curK;});
d.comments.forEach(function(c){c.k=W.S.curK;all.push(c);});
W.ss("cmts",all);}
W.pushRec(path);W.closeHome();}
C.lockopen=function(){
if(!W.N){W.toast("需要原生環境","warn");return;}
W.dg.open({multiple:false,filters:[
{name:"Ink 格式",extensions:["inkw","inks"]},
{name:"所有支援格式",extensions:["inkw","inks","html","htm","txt","md"]}]}).then(async function(path){
if(!path)return;
var s=await W.iv("read_text",{path:path});
if(s.slice(0,6)==="INK1E:"){
var p=pw();
if(!p){W.toast("需要密碼","warn");return;}
try{
apply(await W.INK.unpack(await dec(s,p)),path);
W.toast("已解密開啟","ok");
}catch(e){W.toast("密碼錯誤或檔案損毀","err");}
return;}
if(s.slice(0,5)==="INK1:"){
apply(await W.INK.unpack(s),path);
W.toast("已開啟 .inkw","ok");return;}
var html;
if(/\.(txt|md)$/i.test(path))html="<p>"+W.esc(s).replace(/\n/g,"<br>")+"</p>";
else html=(s.match(/<body[^>]*>([\s\S]*?)<\/body>/i)||[null,s])[1];
apply({kind:"doc",data:{html:html,title:path.split("/").pop().replace(/\.[^.]+$/,"")}},path);
W.toast("已開啟 "+path.split("/").pop(),"ok");
}).catch(function(e){W.toast("開啟失敗："+e,"err");});};
C.inkopen=C.lockopen;
C.inkimport=C.lockopen;
var wrap=document.querySelector("#pn-tfile .mkwrap");
if(wrap&&!$("#lk-pw")){
wrap.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<input class="mkin" id="lk-pw" type="password" placeholder="留空＝不加密" style="width:130px">'+
'<button class="b hot" data-c="locksave">'+ic("save")+'加密儲存</button>'+
'<button class="b" data-c="lockopen">'+ic("folder")+'解密開啟</button>'+
'</div><span class="lb">密碼保護（留空＝不加密）</span></div>');}
W.KY.push(["加密儲存／解密開啟","檔案分頁，密碼至少 4 字元"]);
})();
