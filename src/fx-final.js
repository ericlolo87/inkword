(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$;
['Ctrl','Alt','Shift','InkWord','InkCalc','InkSlide','docx','xlsx','pdf','txt','md','AppData','URL','CSV'].forEach(function(w){
  var u=W.gg('userdict',[]);if(u.indexOf(w.toLowerCase())<0){u.push(w.toLowerCase());W.ss('userdict',u);}});
$$('button').forEach(function(b){
  var t=(b.textContent||'').trim();
  if(t==='上架'||t.indexOf('上架')===0){var p=b.closest('[data-tab]')||b;b.remove();}
});
var ship=$('#pn-t12')||$('#pn-ship');if(ship)ship.remove();
})();
