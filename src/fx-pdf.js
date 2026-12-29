import * as pdfjsLib from './vendor/pdf.min.mjs';
pdfjsLib.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';
const W=window.IW;
if(W){
  W.C.pdfimport=function(){
    const i=document.createElement('input');i.type='file';i.accept='.pdf';
    i.onchange=async()=>{
      const f=i.files[0];if(!f)return;
      W.toast('PDF 渲染中（無損版面）…','ok');
      const buf=await f.arrayBuffer();
      const pdf=await pdfjsLib.getDocument({data:buf}).promise;
      let html='';
      for(let p=1;p<=pdf.numPages;p++){
        const pg=await pdf.getPage(p);
        const vp=pg.getViewport({scale:2});
        const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;
        await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
        html+='<div class="pdfpage" style="page-break-after:always"><img src="'+cv.toDataURL('image/png')+'" style="width:100%"></div>';
      }
      W.loadDoc(html,f.name,'');W.closeHome();W.af();
      W.toast('已無損匯入 '+pdf.numPages+' 頁','ok');
    };
    i.click();
  };
  const ins=document.querySelector('#pn-t2');
  if(ins&&!ins.querySelector('[data-c="pdfimport"]'))
    ins.insertAdjacentHTML('beforeend','<div class="sep"></div><div class="g2w"><div class="gr"><button class="b hot" data-c="pdfimport">PDF 無損匯入</button></div><span class="lb">版面保留</span></div>');
}
