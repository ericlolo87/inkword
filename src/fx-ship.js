/* InkWord ship readiness 1/2 · 完成代碼 #173 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic,esc=W.esc;
window.__iwShip=1;
var D={proj:"",repo:"https://github.com/yourname/inkword",app:"io.github.aro.inkword",
ver:"1.0.0",lic:"MIT",dev:"阿羅 Aro",sum:"離線原生的中文文書處理器",
cats:"Office;WordProcessor;",install:false};
var SH=W.gg("ship",D);
for(var k in D)if(SH[k]===undefined)SH[k]=D[k];
var GATES=[],BUSY=false,HTML="";
function save(){W.ss("ship",SH);}
function today(){return new Date().toISOString().slice(0,10);}
function licName(){return SH.lic==="MIT"?"MIT":(SH.lic==="GPL-3.0"?"GPL-3.0-or-later":"Apache-2.0");}
function exists(p){return W.iv("file_exists",{path:p}).catch(function(){return false;});}
function metainfo(){
var L=['<?xml version="1.0" encoding="UTF-8"?>',
'<component type="desktop-application">',
'  <id>'+SH.app+'</id>',
'  <metadata_license>CC0-1.0</metadata_license>',
'  <project_license>'+licName()+'</project_license>',
'  <name>InkWord</name>',
'  <name xml:lang="zh-Hant">InkWord — 阿羅印記</name>',
'  <summary>'+esc(SH.sum)+'</summary>',
'  <summary xml:lang="en">Offline native word processor for Chinese writing</summary>',
'  <developer_name>'+esc(SH.dev)+'</developer_name>',
'  <launchable type="desktop-id">'+SH.app+'.desktop</launchable>',
'  <description>',
'    <p>InkWord 在你自己的電腦上執行，不連線、不訂閱、不追蹤。原生視窗與原生檔案對話框，Ctrl+S 直接存回你的檔案。</p>',
'    <p>整段劃重點與取消、文字加框、18 色重點盤；表格一鍵轉長條／折線／圓餅圖並可加總平均；數學照書寫排版，含分數、根號、上下標與直式加減乘除，可選餘數或繼續算小數。</p>',
'    <p>內建單位與貨幣換算（匯率可自訂）、贅字校對、朗讀校對、復原歷史、多文件分頁、深色與 4:3 精簡模式，並支援 JS 外掛與原生側車模組。</p>',
'    <p xml:lang="en">A fully offline native word processor with Chinese-first typography, textbook-style math, tables with charts, unit and currency conversion, proofreading, read-aloud, undo history and a plugin system.</p>',
'  </description>',
'  <screenshots>'];
for(var i=1;i<=3;i++){
L.push('    <screenshot'+(i===1?' type="default"':'')+'>');
L.push('      <caption>InkWord 畫面 '+i+'</caption>');
L.push('      <image>'+SH.repo+'/raw/main/packaging/shot-'+i+'.png</image>');
L.push('    </screenshot>');}
L=L.concat(['  </screenshots>',
'  <url type="homepage">'+SH.repo+'</url>',
'  <url type="bugtracker">'+SH.repo+'/issues</url>',
'  <content_rating type="oars-1.1"/>',
'  <releases>',
'    <release version="'+SH.ver+'" date="'+today()+'">',
'      <description><p>首個穩定版：功能凍結，完成分類重組、數學直式四則、換算與驗收自檢。</p></description>',
'    </release>',
'  </releases>',
'  <provides><binary>inkword</binary></provides>',
'</component>','']);
return L.join("\n");}
function desktop(){
return ['[Desktop Entry]','Type=Application','Name=InkWord',
'Name[zh_TW]=InkWord — 阿羅印記','GenericName=Word Processor',
'GenericName[zh_TW]=文書處理器','Comment='+SH.sum,'Exec=inkword %U',
'Icon='+SH.app,'Terminal=false','Categories='+SH.cats,
'StartupWMClass=InkWord','MimeType=text/html;text/plain;text/markdown;',
'Keywords=word;editor;math;ink;',''].join("\n");}
function flathub(){
return JSON.stringify({"app-id":SH.app,runtime:"org.gnome.Platform",
"runtime-version":"47",sdk:"org.gnome.Sdk",
"sdk-extensions":["org.freedesktop.Sdk.Extension.rust-stable","org.freedesktop.Sdk.Extension.node20"],
command:"inkword","finish-args":["--share=ipc","--socket=fallback-x11","--socket=wayland",
"--device=dri","--filesystem=home","--talk-name=org.freedesktop.portal.Desktop"],
"build-options":{"append-path":"/usr/lib/sdk/rust-stable/bin:/usr/lib/sdk/node20/bin",
env:{CARGO_HOME:"/run/build/inkword/cargo"}},
modules:[{name:"inkword",buildsystem:"simple","build-commands":[
"npm ci --offline","npm run build:linux",
"install -Dm755 src-tauri/target/release/inkword /app/bin/inkword",
"install -Dm644 packaging/"+SH.app+".metainfo.xml /app/share/metainfo/"+SH.app+".metainfo.xml",
"install -Dm644 packaging/"+SH.app+".desktop /app/share/applications/"+SH.app+".desktop",
"install -Dm644 src-tauri/icons/128x128.png /app/share/icons/hicolor/128x128/apps/"+SH.app+".png",
"install -Dm644 src-tauri/icons/32x32.png /app/share/icons/hicolor/32x32/apps/"+SH.app+".png"],
sources:[{type:"dir",path:"."},"generated-sources.json"]}]},null,2);}
function readme(){
return ['# InkWord — 阿羅印記','',SH.sum+'。原生視窗、原生檔案、完全離線。','',
'## 功能','',
'- 編輯：字型／字級、粗斜底刪除線、整段劃重點（同色再按＝清除）、文字加框、18 色重點盤',
'- 表格：快速表格、加刪列欄、標題列、斑馬紋、框線、長條／折線／圓餅圖、欄列加總平均',
'- 數學：分數、根號、n 次根、上下標、伸縮括號、直式加減乘除（餘數或繼續算小數）、單位與貨幣後綴',
'- 換算：長度／重量／體積／面積（含坪、甲）／時間／資料／速度／溫度；貨幣匯率可自訂',
'- 校對：贅字與格式掃描、紅色警示、逐項修正；朗讀校對（語速／聲音／暫停）',
'- 檔案：匯入 Word／PDF、匯出 HTML／TXT／Markdown、多文件分頁、復原歷史、定時儲存',
'- 檢視：縮放 100–200%、深色跟隨系統、4:3 精簡、寬頁、極簡、放大鏡',
'- 擴充：JS 外掛（A 型）與原生側車（B 型），外掛商店可選清單安裝','',
'## 安裝','','```bash',
'sudo apt install ./inkword_'+SH.ver+'_amd64.deb',
'chmod +x InkWord_'+SH.ver+'_amd64.AppImage && ./InkWord_'+SH.ver+'_amd64.AppImage',
'```','','## 建置','','```bash','npm install','npm run dev','npm run build:linux','```','',
'Windows 需 Rust + Node + WebView2；Android 需 SDK/NDK。','',
'## 模組規格','',
'安裝於 `{app_data_dir}/modules/{id}/`。`manifest.json` 必填 `id`、`name`、`type`（`js` 或 `sidecar`）；',
'A 型必填 `entry`，B 型必填 `bin`（平台鍵 `linux-x86_64` / `windows-x86_64`）。','',
'```json','{','  "id": "hello",','  "name": "範例模組",','  "type": "js",',
'  "entry": "index.js",','  "version": "1.0.0"','}','',
'## 授權','',licName()+' © '+new Date().getFullYear()+' '+SH.dev,''].join("\n");}
function license(){
var y=new Date().getFullYear();
if(SH.lic==="MIT")return ['MIT License','','Copyright (c) '+y+' '+SH.dev,'',
'Permission is hereby granted, free of charge, to any person obtaining a copy',
'of this software and associated documentation files (the "Software"), to deal',
'in the Software without restriction, including without limitation the rights',
'to use, copy, modify, merge, publish, distribute, sublicense, and/or sell',
'copies of the Software, and to permit persons to whom the Software is',
'furnished to do so, subject to the following conditions:','',
'The above copyright notice and this permission notice shall be included in all',
'copies or substantial portions of the Software.','',
'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR',
'IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,',
'FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE',
'AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER',
'LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,',
'OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE',
'SOFTWARE.',''].join("\n");
if(SH.lic==="Apache-2.0")return ['Apache License 2.0','','Copyright '+y+' '+SH.dev,'',
'Licensed under the Apache License, Version 2.0 (the "License");',
'you may not use this file except in compliance with the License.',
'You may obtain a copy of the License at','',
'    http://www.apache.org/licenses/LICENSE-2.0','',
'Unless required by applicable law or agreed to in writing, software',
'distributed under the License is distributed on an "AS IS" BASIS,',
'WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.',''].join("\n");
return ['GNU GENERAL PUBLIC LICENSE Version 3','','Copyright (C) '+y+' '+SH.dev,'',
'This program is free software: you can redistribute it and/or modify',
'it under the terms of the GNU General Public License as published by',
'the Free Software Foundation, either version 3 of the License, or',
'(at your option) any later version.','','See <https://www.gnu.org/licenses/>.',''].join("\n");}
function buildCmd(){
return ["cd "+(SH.proj||"~/inkword"),"npm install","npx tauri icon icon.png",
"npm run build:linux",
"sudo apt install ./src-tauri/target/release/bundle/deb/*.deb",
"chmod +x src-tauri/target/release/bundle/appimage/*.AppImage",
"./src-tauri/target/release/bundle/appimage/*.AppImage"].join("\n");}
function gitCmd(){
return ["cd "+(SH.proj||"~/inkword"),
"printf 'node_modules/\\ntarget/\\ndist/\\n*.log\\n' > .gitignore",
"git init","git add .",'git commit -m "InkWord '+SH.ver+'"',
"git branch -M main","git remote add origin "+SH.repo+".git","git push -u origin main",
"git tag v"+SH.ver,"git push origin v"+SH.ver].join("\n");}
function preview(){var p=$("#ship-prev");if(p)p.textContent=metainfo();
var c=$("#ship-cmd");if(c)c.textContent=buildCmd();
var g=$("#ship-git");if(g)g.textContent=gitCmd();}
async function detect(){
if(!W.N){W.toast("需要原生環境","warn");return;}
var mp=await W.iv("modules_path",{}).catch(function(){return "";});
var m=mp.match(/^(\/home\/[^\/]+|\/Users\/[^\/]+)/);
var home=m?m[1]:"",cands=SH.proj?[SH.proj]:[];
if(home)cands=cands.concat([home+"/inkword",home+"/下載/inkword",home+"/Documents/inkword"]);
for(var i=0;i<cands.length;i++){
if(await exists(cands[i]+"/package.json")){
SH.proj=cands[i];save();
var e=$('[data-sh="proj"]');if(e)e.value=SH.proj;
W.toast("偵測到專案："+SH.proj,"ok");preview();return;}}
W.toast("找不到專案，請手動填路徑","warn");}
async function write(rel,data){
if(!W.N){W.toast("需要原生環境","warn");return;}
if(!SH.proj){W.toast("請先填專案路徑","warn");return;}
try{await W.iv("write_text",{path:SH.proj+"/"+rel,data:data});W.toast("已寫入 "+rel,"ok");}
catch(e){W.toast("寫入失敗 "+rel,"err");}}
/* InkWord ship readiness 2/2 · 完成代碼 #174 */
function render(){
var box=$("#ship-gate");if(!box)return;
if(!GATES.length){box.innerHTML='<p class="hint">按「檢查上架就緒」開始。</p>';return;}
box.innerHTML=GATES.map(function(g){
var cls=g.ok?"ok":(g.manual?"man":"no");
return '<div class="grow'+(!g.ok&&!g.manual?" block":"")+'">'+
'<span class="gm '+cls+'">'+(g.ok?"✓":(g.manual?"!":"✗"))+"</span>"+
'<span class="gt"><b>'+esc(g.n)+"</b><small>"+esc(g.d)+"</small></span></div>";}).join("");
var all=GATES.filter(function(g){return !g.ok;}).length;
var gh=GATES.filter(function(g){return g.gh&&!g.ok;}).length;
var v=$("#ship-verdict");
if(v)v.innerHTML='<div class="vh '+(gh?"wait":"go")+'">'+ic(gh?"clock":"check")+
"GitHub："+(gh?"尚缺 "+gh+" 項":"可立即發布")+"</div>"+
'<div class="vh '+(all?"wait":"go")+'">'+ic(all?"clock":"check")+
"Flathub："+(all?"尚缺 "+all+" 項":"可送審")+"</div>"+
'<div class="vl">GitHub 只要 LICENSE／README／真圖示<br>Flathub 另需打包實測＋截圖＋Cargo 離線來源<br>審核 1–2 週不計工時</div>';}
async function check(){
if(BUSY)return;BUSY=true;
var b=$("#sh-check");if(b){b.disabled=true;b.textContent="檢查中…";}
GATES=[];
function add(n,d,ok,manual,gh){GATES.push({n:n,d:d,ok:!!ok,manual:!!manual,gh:!!gh});render();}
add("原生橋接","Tauri invoke 可用",W.N,false,true);
add("版本已凍結","目前 "+(W.S.ver||"?"),!/beta/i.test(W.S.ver||""),false,true);
var flags=["__iwMath","__iwCalc","__iwImport","__iwI18n","__iwPlus","__iwIA","__iwConv","__iwTest","__iwShip"];
var miss=flags.filter(function(x){return !window[x];});
add("擴充全數載入",miss.length?("缺："+miss.join(", ")):"9/9 就緒",!miss.length,false,true);
var emptyPanels=[];
$$(".pn").forEach(function(p){if(!p.querySelector("button,input,select"))emptyPanels.push(p.id);});
add("所有面板有內容",emptyPanels.length?("空面板："+emptyPanels.join(", ")):"全部面板有控制項",!emptyPanels.length,false,true);
var blob=false,bmsg="";
try{var u=URL.createObjectURL(new Blob(["export default 1"],{type:"text/javascript"}));
await import(u);URL.revokeObjectURL(u);blob=true;bmsg="blob import 正常，外掛可生效";}
catch(e){bmsg="被 CSP 擋："+e.message;}
add("外掛可載入（CSP blob:）",bmsg,blob,false,true);
if(SH.proj&&W.N){
var ic32=await exists(SH.proj+"/src-tauri/icons/32x32.png");
var ic128=await exists(SH.proj+"/src-tauri/icons/128x128.png");
add("圖示檔存在","32x32="+ic32+"　128x128="+ic128,ic32&&ic128,false,true);
var bytes=0;
try{var ib=await W.iv("read_b64",{path:SH.proj+"/icon.png"});bytes=Math.floor(ib.length*3/4);}catch(e){}
add("圖示為真實圖像","icon.png "+bytes+" bytes（純色方塊僅 1–2KB）",bytes>6000,false,true);
add("LICENSE",licName(),await exists(SH.proj+"/LICENSE"),false,true);
add("README","含安裝、建置、模組規格",await exists(SH.proj+"/README.md"),false,true);
add("AppStream metainfo","packaging/"+SH.app+".metainfo.xml",
await exists(SH.proj+"/packaging/"+SH.app+".metainfo.xml"),false,false);
add("Desktop 檔","packaging/"+SH.app+".desktop",
await exists(SH.proj+"/packaging/"+SH.app+".desktop"),false,false);
add("Flathub manifest","packaging/flathub.json",
await exists(SH.proj+"/packaging/flathub.json"),false,false);
var deb=await exists(SH.proj+"/src-tauri/target/release/bundle/deb/inkword_"+SH.ver+"_amd64.deb");
var app=await exists(SH.proj+"/src-tauri/target/release/bundle/appimage/InkWord_"+SH.ver+"_amd64.AppImage");
add("安裝檔已產出","deb="+deb+"　AppImage="+app,deb||app,false,false);
var s1=await exists(SH.proj+"/packaging/shot-1.png");
var s2=await exists(SH.proj+"/packaging/shot-2.png");
var s3=await exists(SH.proj+"/packaging/shot-3.png");
add("三張截圖已就位","shot-1/2/3："+s1+"／"+s2+"／"+s3,s1&&s2&&s3,false,false);
add("Cargo 離線來源","packaging/generated-sources.json",
await exists(SH.proj+"/packaging/generated-sources.json"),false,false);
}else{add("專案路徑","尚未設定，按「偵測專案」",false,false,true);}
add("deb／AppImage 已實機安裝測試","兩種各裝一次，hello 模組在打包版自檢 7 項通過",SH.install,true,false);
if(b){b.disabled=false;b.textContent="檢查上架就緒";}
BUSY=false;
var bad=GATES.filter(function(g){return !g.ok;}).length;
W.toast(bad?("檢查完成：尚缺 "+bad+" 項"):"全部就緒",bad?"warn":"ok");}
C.ship=function(){W.setTab("t12");};
C.shipdetect=function(){detect();};
C.shipcheck=function(){check();};
C.shipgen=async function(){
await write("packaging/"+SH.app+".metainfo.xml",metainfo());
await write("packaging/"+SH.app+".desktop",desktop());
await write("packaging/flathub.json",flathub());
await write("README.md",readme());
await write("LICENSE",license());
await write("packaging/提交清單.txt",
["Flathub 提交步驟","","1. npm run build:linux，deb 與 AppImage 各實機安裝一次",
"2. 打包版開外掛商店安裝 hello，模組自檢需 7 項通過",
"3. 截三張 1280×720 以上，存 packaging/shot-1~3.png 並 push",
"4. flatpak-cargo-generator.py src-tauri/Cargo.lock -o packaging/generated-sources.json",
"5. fork flathub/flathub，新增 "+SH.app+".json（本檔 flathub.json 改名）",
"6. flatpak-builder build-dir "+SH.app+".json --force-clean",
"7. 開 PR，審核 1–2 週","","GitHub 發布（可先做）","",gitCmd()].join("\n"));
check();};
C.shipcmd=function(){
if(navigator.clipboard)navigator.clipboard.writeText(buildCmd()).then(function(){W.toast("打包指令已複製","ok");});};
C.shipgit=function(){
if(navigator.clipboard)navigator.clipboard.writeText(gitCmd()).then(function(){W.toast("GitHub 發布指令已複製","ok");});};
var FORM=[["proj","專案路徑","wide"],["repo","GitHub repo URL","wide"],
["app","App ID",""],["ver","版本",""],["dev","開發者",""],["lic","授權",""],
["cats","Categories",""],["sum","一句話摘要","wide"]];
var fh=FORM.map(function(f){
if(f[0]==="lic")
return '<label>授權<select data-sh="lic">'+["MIT","GPL-3.0","Apache-2.0"].map(function(o){
return '<option'+(SH.lic===o?" selected":"")+">"+o+"</option>";}).join("")+"</select></label>";
return '<label class="'+(f[2]||"")+'">'+f[1]+
'<input data-sh="'+f[0]+'" type="text" value="'+esc(String(SH[f[0]]))+'"></label>';}).join("");
HTML='<div class="mkwrap">'+
'<div class="g2w"><div class="gr"><div class="shipform">'+fh+"</div></div>"+
'<span class="lb">上架資訊（即時影響預覽）</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div class="shipman">'+
'<label><input type="checkbox" class="sw" data-shm="install"'+(SH.install?" checked":"")+
'>deb／AppImage 已實機測試</label></div></div><span class="lb">人工確認項</span></div>'+
'<div class="sep"></div>'+
'<div class="g2w"><div class="gr">'+
'<button class="b" data-c="shipdetect">'+ic("folder")+'偵測專案</button>'+
'<button class="b hot" id="sh-check" data-c="shipcheck">'+ic("check")+'檢查上架就緒</button>'+
'<button class="b amb" data-c="shipgen">'+ic("save")+'一鍵產生上架檔案</button>'+
'<button class="b" data-c="shipcmd">'+ic("copy")+'複製打包指令</button>'+
'<button class="b" data-c="shipgit">'+ic("copy")+'複製 GitHub 指令</button>'+
'</div><span class="lb">動作</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div class="verdict" id="ship-verdict">'+
'<div class="vh wait">'+ic("clock")+'尚未檢查</div>'+
'<div class="vl">按「檢查上架就緒」<br>GitHub 與 Flathub 分別判定</div></div></div>'+
'<span class="lb">判定</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div class="gate" id="ship-gate"></div></div>'+
'<span class="lb">逐項：現況與缺什麼</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div class="shipprev" id="ship-prev"></div></div>'+
'<span class="lb">metainfo 即時預覽</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div class="shipcmd" id="ship-cmd"></div></div>'+
'<span class="lb">打包指令</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div class="shipcmd" id="ship-git"></div></div>'+
'<span class="lb">GitHub 發布指令</span></div></div>';
function mount(){
var p=$("#pn-t12");
if(!p){p=document.createElement("div");p.className="pn";p.id="pn-t12";$("#rb").appendChild(p);}
if(!p.querySelector("button,input,select"))p.innerHTML=HTML;}
W.addTab("t12","上架");
mount();
new MutationObserver(mount).observe($("#rb"),{childList:true,subtree:true});
setTimeout(mount,500);setTimeout(mount,1500);
document.addEventListener("input",function(e){
var f=e.target.closest("[data-sh]");
if(f){SH[f.getAttribute("data-sh")]=f.value;save();preview();}});
document.addEventListener("change",function(e){
var f=e.target.closest("[data-sh]");
if(f){SH[f.getAttribute("data-sh")]=f.value;save();preview();}
var m=e.target.closest("[data-shm]");
if(m){SH[m.getAttribute("data-shm")]=m.checked;save();if(GATES.length)check();}});
var set=$("#ia-set");
if(set&&!set.querySelector('[data-c="ship"]'))
set.insertAdjacentHTML("beforeend",'<div class="sep"></div>'+
'<div class="g2w"><div class="gr"><button class="b hot" data-c="ship">'+ic("save")+
'上架就緒</button></div><span class="lb">發布</span></div>');
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk&&!qk.querySelector('[data-c="ship"]'))
qk.insertAdjacentHTML("beforeend",'<button class="ck" data-c="ship">'+ic("save")+'上架就緒</button>');
W.KY.push(["上架就緒檢查與檔案產生","上架分頁"]);
preview();render();
if(W.N&&!SH.proj)detect();
})();
