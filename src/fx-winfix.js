(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,C=W.C,ic=W.ic;
window.__iwWinfix=1;
function pick(accept,cb){
  var i=document.createElement('input');i.type='file';i.accept=accept;
  i.onchange=function(){if(i.files[0])cb(i.files[0]);};i.click();
}
function readText(f){return f.text();}
function readBuf(f){return f.arrayBuffer();}
function loadHTML(html,title){W.loadDoc(html,title||fName||'匯入文件','');W.closeHome();W.af();}
var fName='';
async function unzipDocx(buf){
  var u=new Uint8Array(buf),i=0,out={};
  while(i<u.length-4){
    if(u[i]===0x50&&u[i+1]===0x4b&&u[i+2]===3&&u[i+3]===4){
      var method=u[i+8]|u[i+9]<<8;
      var csize=u[i+18]|u[i+19]<<8|u[i+20]<<16|u[i+21]<<24;
      var nlen=u[i+26]|u[i+27]<<8,elen=u[i+28]|u[i+29]<<8;
      var name=new TextDecoder().decode(u.subarray(i+30,i+30+nlen));
      var data=u.subarray(i+30+nlen+elen,i+30+nlen+elen+csize);
      if(method===8){
        var ds=new DecompressionStream('deflate-raw');
        var stream=new Blob([data]).stream().pipeThrough(ds);
        out[name]=await new Response(stream).text();
      }else out[name]=new TextDecoder().decode(data);
      i+=30+nlen+elen+csize;
    }else i++;
  }
  return out;
}
function docxToHtml(xml){
  var paras=xml.split(/<\/w:p>/).map(function(p){
    var t=p.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
    return t.trim();
  }).filter(Boolean);
  return paras.map(function(t){return '<p>'+W.esc(t)+'</p>';}).join('')||'<p><br></p>';
}
C.winimport=function(){
  pick('.txt,.md,.html,.htm,.docx,.pdf',async function(f){
    fName=f.name;var ext=(f.name.split('.').pop()||'').toLowerCase();
    try{
      if(ext==='txt'||ext==='md'){loadHTML('<p>'+W.esc(await readText(f)).replace(/\n/g,'<br>')+'</p>',f.name);W.toast('已匯入 '+f.name,'ok');}
      else if(ext==='html'||ext==='htm'){var s=await readText(f);var m=s.match(/<body[^>]*>([\s\S]*?)<\/body>/i);loadHTML(m?m[1]:s,f.name);W.toast('已匯入 '+f.name,'ok');}
      else if(ext==='docx'){var z=await unzipDocx(await readBuf(f));loadHTML(docxToHtml(z['word/document.xml']||''),f.name);W.toast('已匯入 Word '+f.name,'ok');}
      else if(ext==='pdf'){
        if(window.pdfjsLib){var buf=await readBuf(f);var pdf=await pdfjsLib.getDocument({data:buf}).promise;var txt='';
          for(var p=1;p<=pdf.numPages;p++){var pg=await pdf.getPage(p);var tc=await pg.getTextContent();txt+=tc.items.map(function(x){return x.str;}).join(' ')+'\n';}
          loadHTML('<p>'+W.esc(txt).replace(/\n/g,'<br>')+'</p>',f.name);W.toast('已匯入 PDF 文字層','ok');}
        else W.toast('此環境無 PDF 解析，請用 Linux 原生匯入或稍候更新','warn');
      }
    }catch(e){W.toast('匯入失敗：'+e.message,'err');}
  });
};
C.winmodule=function(){
  pick('.js',async function(f){
    try{
      var src=await readText(f);
      var url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
      await import(url);
      var store=W.gg('winmods',[]);store.push({name:f.name,src:src});W.ss('winmods',store);
      W.toast('已安裝模組 '+f.name,'ok');
    }catch(e){W.toast('模組安裝失敗：'+e.message,'err');}
  });
};
(W.gg('winmods',[])).forEach(function(m){
  try{var url=URL.createObjectURL(new Blob([m.src],{type:'text/javascript'}));import(url);}catch(e){}
});
var ins=document.querySelector('#pn-t2 .mkwrap')||document.querySelector('#pn-t2');
if(ins&&!ins.querySelector('[data-c="winimport"]'))
  ins.insertAdjacentHTML('beforeend','<div class="sep"></div><div class="g2w"><div class="gr"><button class="b hot" data-c="winimport">'+ic('folder')+'匯入（選檔・免路徑）</button></div><span class="lb">Windows 備援匯入</span></div>');
var shop=document.querySelector('#pn-t3 .mkwrap')||document.querySelector('#pn-t3');
if(shop&&!shop.querySelector('[data-c="winmodule"]'))
  shop.insertAdjacentHTML('beforeend','<div class="sep"></div><div class="g2w"><div class="gr"><button class="b" data-c="winmodule">'+ic('save')+'安裝模組（選檔）</button></div><span class="lb">免路徑安裝</span></div>');
W.KY.push(['Windows 備援匯入（選檔免路徑）','插入 → 匯入（選檔）'],['免路徑安裝模組','商店 → 安裝模組（選檔）']);
})();
