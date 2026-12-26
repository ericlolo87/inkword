(function(){
if(!window.IW)return;
var W=window.IW,$=W.$;
window.__iwFix4=1;
var saved=null;
function inEd(n){try{return W.ed().contains(n);}catch(e){return false;}}
document.addEventListener("selectionchange",function(){
var s=getSelection();
if(!s||!s.rangeCount)return;
var r=s.getRangeAt(0);
if(inEd(r.commonAncestorContainer))saved=r.cloneRange();});
function restore(){
if(!saved)return;
try{
var s=getSelection();
s.removeAllRanges();s.addRange(saved);
if(W.setRange)W.setRange(saved);
}catch(e){}}
document.addEventListener("mousedown",function(e){
var t=e.target;
if(!t||!t.closest)return;
if(t.closest("input,select,textarea"))return;
if(t.closest("#pp")||t.closest("#rb button")||t.closest("#tb button")){
var s=getSelection();
if((s&&s.rangeCount&&inEd(s.getRangeAt(0).commonAncestorContainer))||saved)
e.preventDefault();}},true);
document.addEventListener("click",function(e){
if(e.target.closest&&e.target.closest("#pp"))restore();},true);
function icon(){
var box=$("#pn-t1 button[aria-label='加框']");
if(!box)return;
box.innerHTML='<svg class="ic" viewBox="0 0 24 24" style="fill:none;width:20px;height:20px">'+
'<rect x="2.6" y="4.2" width="18.8" height="15.6" rx="3" style="fill:none;stroke:currentColor" stroke-width="1.5"/>'+
'<path d="M9 16.6V7.4h6.2M9 11.9h4.6" style="fill:none;stroke:currentColor" stroke-width="2.4"/></svg>'+
'<span style="margin-left:3px">加框</span>';
box.title="把選取的字框起來";
box.setAttribute("aria-label","加框");}
/* icon handled by fx-fix5 */
W.KY.push(["加框（選字後按，色盤可慢慢挑）","常用 → 標記 → 加框"]);
})();
