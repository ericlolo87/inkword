(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,C=W.C,ic=W.ic;
window.__iwProbe=1;
var LIST=[["app_version",{}],["platform_tag",{}],["modules_path",{}],["sidecar_list",{}],
["file_exists",{path:"/etc/hostname"}],["read_text",{path:"/etc/hostname"}],
["read_b64",{path:"/etc/hostname"}],
["write_text",{path:"/tmp/inkword-probe.txt",data:"ok"}],
["write_b64",{path:"/tmp/inkword-probe.bin",data:"b2s="}],
["tts_probe",{}],["tts_stop",{}],["spell_dicts",{}],["piper_probe",{}],["piper_stop",{}]];
function gone(e){
var s=String((e&&e.message)||e||"").toLowerCase();
return s.indexOf("not found")>=0||s.indexOf("unknown command")>=0;}
C.nprobe=async function(){
var box=$("#np-out"),chip=$("#np-n"),res=[];
if(box)box.innerHTML='<p class="hint">探測中…</p>';
for(var i=0;i<LIST.length;i++){
var n=LIST[i][0],ok=true,note="";
try{await W.iv(n,LIST[i][1]);note="呼叫成功";}
catch(e){
if(gone(e)){ok=false;note="命令不存在";}
else note="存在（回應："+String((e&&e.message)||e).slice(0,44)+"）";}
res.push({n:n,ok:ok,note:note});
if(box)box.innerHTML=res.map(function(r){
return '<div class="trow2"><span class="mk '+(r.ok?"ok":"no")+'">'+(r.ok?"✓":"✗")+
'</span><span class="tx"><b>'+r.n+"</b><small>"+r.note+"</small></span></div>";}).join("");}
var bad=res.filter(function(r){return !r.ok;}).length;
if(chip)chip.textContent=(res.length-bad)+"/"+res.length+" 可用";
if(bad)W.toast("有 "+bad+" 個原生命令不存在，看驗收分頁結果","warn");};
var p=$("#pn-t11");
if(p&&!$("#np-out")){
p.insertAdjacentHTML("beforeend",'<div class="sep"></div><div class="g2w"><div class="gr">'+
'<button class="b hot" data-c="nprobe">'+ic("check")+'原生命令探測</button>'+
'<span class="mkv" id="np-n">尚未探測</span></div>'+
'<span class="lb">真實呼叫 14 個命令</span></div><div class="sep"></div>'+
'<div class="g2w"><div class="gr"><div id="np-out" style="min-width:340px;max-height:240px;overflow-y:auto"></div></div>'+
'<span class="lb">結果</span></div>');}
setTimeout(function(){try{C.nprobe();}catch(e){}},1600);
W.KY.push(["原生命令探測（啟動後自動跑一次）","驗收 → 原生命令探測"]);
})();
