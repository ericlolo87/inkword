(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$;
window.__iwFix3=1;
function icon(){
var box=$("#pn-t1 button[aria-label='加框']");
if(!box)$$("#pn-t1 button").forEach(function(b){
var t=(b.textContent||"").trim();
if(t==="A"||t==="B"||t==="F")box=b;});
if(!box)return;
box.innerHTML='<svg class="ic" viewBox="0 0 24 24" style="fill:none">'+
'<rect x="2.8" y="4.3" width="18.4" height="15.4" rx="3" style="fill:none;stroke:currentColor" stroke-width="1.8"/>'+
'<path d="M9.5 16.3V8.2h5.3M9.5 12.1h4.1" style="fill:none;stroke:currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>';
box.title="把選取的字框起來（Frame）";
box.setAttribute("aria-label","加框");}
/* icon handled by fx-fix4 */
var pp=$("#pp");
if(pp&&!pp.__guard){
pp.__guard=1;
var busy=false;
function vis(){return getComputedStyle(pp).display!=="none";}
function force(){
if(busy)return;
busy=true;
pp.removeAttribute("hidden");
pp.style.display="block";
busy=false;}
function close(){
pp.dataset.keep="0";
pp.style.display="none";
pp.setAttribute("hidden","");}
new MutationObserver(function(){
if(pp.dataset.keep==="1"&&!vis())force();
else if(vis())pp.dataset.keep="1";
}).observe(pp,{attributes:true,attributeFilter:["hidden","style","class"]});
document.addEventListener("mousedown",function(e){
if(!vis())return;
var t=e.target;
if(t.closest&&t.closest("#pp"))return;
if(t.closest&&t.closest("[data-c='hl'],[data-c='frame'],[data-c='fr'],[data-c='frc'],[data-c='fc']"))return;
close();},true);
document.addEventListener("click",function(e){
if(e.target.closest&&e.target.closest("#pp"))setTimeout(close,30);},true);
document.addEventListener("keydown",function(e){
if(e.key==="Escape"&&vis())close();},true);}
})();
