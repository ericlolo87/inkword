(function(){
var isCalc=/InkCalc/.test(document.title);
var repo=isCalc?'ericlolo87/inkcalc':'ericlolo87/inkword';
var iv=window.__TAURI__&&window.__TAURI__.core.invoke;
if(!iv)return;
function toast(m){var t=document.createElement('div');t.textContent=m;t.style.cssText='position:fixed;bottom:70px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:6px 14px;border-radius:8px;z-index:99';document.body.appendChild(t);setTimeout(function(){t.remove();},2200);}
function cmp(a,b){a=String(a).replace(/^v/,'').split('.').map(Number);b=String(b).replace(/^v/,'').split('.').map(Number);for(var i=0;i<3;i++){if((a[i]||0)!==(b[i]||0))return (a[i]||0)-(b[i]||0);}return 0;}
function b64(u){var s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);}
async function check(manual){
  try{
    var cur=await iv('app_version',{});
    var r=await fetch('https://api.github.com/repos/'+repo+'/releases/latest');
    var j=await r.json();var tag=j.tag_name;
    if(cmp(tag,cur)<=0){if(manual)toast('已是最新 '+cur);return;}
    if(!manual&&localStorage.getItem('upd-dismiss')===tag)return;
    show(tag,j,cur);
  }catch(e){if(manual)toast('檢查更新失敗（網路）');}
}
function pick(j,plat){
  var suf=plat==='windows'?'.exe':'.deb';
  return j.assets.find(function(x){return x.name.endsWith(suf);})||j.assets.find(function(x){return x.name.endsWith('.AppImage');});
}
async function show(tag,j,cur){
  var plat=await iv('platform_tag',{});
  var a=pick(j,plat);
  var d=document.createElement('div');
  d.style.cssText='position:fixed;right:16px;bottom:16px;width:300px;background:#fff;border:1px solid #d8dee6;border-radius:12px;box-shadow:0 16px 40px rgba(10,16,40,.25);padding:14px;z-index:98';
  d.innerHTML='<b>發現新版 '+tag+'</b><div style="color:#5b6675;font-size:12px;margin:6px 0">目前 '+cur+'，建議更新。</div>'+
    '<div style="display:flex;gap:6px"><button id="up-dl" style="flex:1;background:#12a150;color:#fff;border:none;border-radius:6px;padding:6px">下載新版</button>'+
    '<button id="up-rel" style="border:1px solid #d8dee6;border-radius:6px;padding:6px">Release</button>'+
    '<button id="up-no" style="border:1px solid #d8dee6;border-radius:6px;padding:6px">稍後</button></div>';
  document.body.appendChild(d);
  d.querySelector('#up-no').onclick=function(){localStorage.setItem('upd-dismiss',tag);d.remove();};
  d.querySelector('#up-rel').onclick=function(){iv('open_url',{url:'https://github.com/'+repo+'/releases/latest'});};
  d.querySelector('#up-dl').onclick=async function(){
    if(!a){toast('無此平台安裝檔');return;}
    toast('下載中…');
    try{
      var buf=await (await fetch(a.browser_download_url)).arrayBuffer();
      var p=await iv('download_path',{name:a.name});
      await iv('write_b64',{path:p,data:b64(new Uint8Array(buf))});
      toast('已下载到 Downloads，雙擊安裝');
      iv('open_url',{url:p});
    }catch(e){toast('下載失敗：'+e);}
  };
}
window.__checkUpdate=function(){check(true);};
setTimeout(function(){check(false);},4000);
setInterval(function(){check(false);},6*3600*1000);
})();
