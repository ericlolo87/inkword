(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$;
window.__iwFix2=1;
["mouseout","mouseleave","pointerout","pointerleave"].forEach(function(t){
document.addEventListener(t,function(e){
var p=$("#pp");if(!p||p.hidden)return;
var f=e.target,r=e.relatedTarget;
if((f&&f.closest&&f.closest("#pp"))||(r&&r.closest&&r.closest("#pp")))
e.stopImmediatePropagation();
},true);});
document.addEventListener("mousedown",function(e){
var b=e.target.closest&&e.target.closest("button");if(!b)return;
if(b.id==="mk-ins"||b.hasAttribute("data-mk")){
var s=getSelection();
if(s&&s.rangeCount&&W.ed().contains(s.anchorNode))e.preventDefault();}
},true);
function icon(){
var box=$("#pn-t1 button[aria-label='加框']");
if(!box)$$("#pn-t1 button").forEach(function(b){
var t=(b.textContent||"").trim();if(t==="A"||t==="B")box=b;});
if(!box)return;
box.innerHTML='<svg class="ic" viewBox="0 0 24 24" fill="none">'+
'<rect x="2.6" y="4.2" width="18.8" height="15.6" rx="3.4" stroke="currentColor" stroke-width="1.9"/>'+
'<text x="12" y="16.6" text-anchor="middle" font-size="12.5" font-weight="700" font-family="DejaVu Sans,Arial,sans-serif" fill="currentColor">B</text></svg>';
box.title="把選取的字框起來";box.setAttribute("aria-label","加框");}
icon();setTimeout(icon,500);setTimeout(icon,1500);
})();
