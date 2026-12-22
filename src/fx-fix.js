/* InkWord hotfix · 完成代碼 #133 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$;
window.__iwFix=1;
function killEmpty(){
var sv=$$("svg.ic");
for(var i=0;i<sv.length;i++)
if(!sv[i].querySelector("path,circle,rect")&&sv[i].parentNode)
sv[i].parentNode.removeChild(sv[i]);}
killEmpty();
var t=null;
new MutationObserver(function(){
clearTimeout(t);t=setTimeout(killEmpty,180);
}).observe(document.body,{childList:true,subtree:true});
W.ed().addEventListener("input",function(e){
if(!e||e.data!=="=")return;
setTimeout(function(){
var s=getSelection();
if(!s.rangeCount)return;
var n=s.anchorNode;
if(!n||n.nodeType!==3)return;
var off=s.anchorOffset;
var m=n.nodeValue.slice(0,off).match(/=\s*([0-9.]+)$/);
if(!m)return;
var start=off-m[1].length;
var r=document.createRange();
r.setStart(n,start);r.setEnd(n,off);
var sp=document.createElement("span");
sp.className="calcres";
sp.title="自動計算結果（刪掉 = 不會刪掉它）";
try{r.surroundContents(sp);}catch(x){return;}
var nr=document.createRange();
nr.setStartAfter(sp);nr.collapse(true);
W.setRange(nr);},30);});
})();
