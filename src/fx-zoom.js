(function(){
  var W=window.IW;if(!W)return;
  var sb=document.querySelector('#status')||document.querySelector('.statusbar')||document.querySelector('#sb');
  if(!sb){sb=document.createElement('div');sb.style.cssText='position:fixed;right:12px;bottom:8px;z-index:40;display:flex;gap:6px;align-items:center;background:rgba(20,30,25,.85);color:#cfe9d8;border-radius:8px;padding:4px 8px';document.body.appendChild(sb);}
  var z=1;
  function set(v){z=Math.min(2,Math.max(.5,v));
    var t=document.querySelector('#ed')||document.querySelector('.page')||document.querySelector('#paper')||document.querySelector('main');
    if(t)t.style.zoom=z;lab.textContent=Math.round(z*100)+'%';rng.value=Math.round(z*100);}
  var minus=document.createElement('button');minus.textContent='−';
  var rng=document.createElement('input');rng.type='range';rng.min=50;rng.max=200;rng.step=25;rng.value=100;rng.style.width='100px';rng.style.accentColor='#12a150';
  var plus=document.createElement('button');plus.textContent='＋';
  var lab=document.createElement('span');lab.textContent='100%';
  [minus,rng,plus,lab].forEach(function(e){e.style.cssText+=';background:none;border:none;color:#cfe9d8;cursor:pointer';sb.appendChild(e);});
  minus.onclick=function(){set(z-.25);};plus.onclick=function(){set(z+.25);};
  rng.oninput=function(){set(+rng.value/100);};
})();
