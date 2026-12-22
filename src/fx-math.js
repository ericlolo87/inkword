/* InkWord math rebuilt 1/3 · 完成代碼 #161 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,esc=W.esc,ic=W.ic,ins=W.ins,ex=W.ex,C=W.C;
window.__iwMath=1;
var MCSS=".mth{display:inline-flex;align-items:center;vertical-align:middle;padding:1px 4px;font-family:'Cambria Math','Times New Roman',serif;font-size:calc(1em * var(--msize,1));color:var(--mcolor,inherit)}.mth.block{display:flex;justify-content:center;margin:12px 0;font-size:calc(1.25em * var(--msize,1))}.mfrac{display:inline-flex;flex-direction:column;align-items:center;margin:0 2px}.mfrac .mn{padding:0 4px;border-bottom:var(--mbar,1.4px) solid currentColor}.mfrac .md{padding:0 4px}.mroot{display:inline-flex;align-items:stretch}.mroot .midx{font-size:calc(1em * var(--midx,.62));align-self:flex-start;margin-right:-2px}.mroot .mrad{font-size:1.15em;line-height:1}.mroot .mbody{border-top:var(--mbar,1.4px) solid currentColor;padding:1px var(--mroot,3px) 0 2px;margin-top:2px}.msup sup,.msub sub{font-size:calc(1em * var(--midx,.62));line-height:0}.mparen{display:inline-flex;align-items:center}.mparen .pl,.mparen .pr{display:inline-block;transform:scaleY(var(--mpar,1));font-size:1.1em}.mparen .mpb{padding:0 3px}";
W.exportCSS=function(){return MCSS;};
var MK={kind:"frac",a:"1",b:"2",c:"",size:1,gap:2,bar:1.4,root:3,idx:.62,
color:"auto",disp:"inline",paren:1,auto:false,sel:null,divmode:"rem",dec:2,unit:"",cur:""};
var KINDS=[["frac","分數 a/b"],["root","平方根 √a"],["nroot","n 次根"],["sup","上標"],
["sub","下標"],["paren","伸縮括號"],["div","直式除法"],["vadd","直式加法"],
["vsub","直式減法"],["vmul","直式乘法"],["rel","關係式"]];
var UNITS=["","mm","cm","m","km","g","kg","t","mL","L","坪","m²","個","秒","分","時","°C","元","次","頁"];
var CURS=["","TWD","USD","JPY","EUR","CNY","GBP","HKD","KRW","AUD","CAD","SGD"];
function num(v){var x=parseFloat(String(v).replace(/[^0-9.\-]/g,""));return isFinite(x)?x:null;}
function suffix(){return MK.cur?(" "+MK.cur):(MK.unit?(" "+MK.unit):"");}
function vars(o){return "--msize:"+o.size+";--mgap:"+o.gap+"px;--mbar:"+o.bar+
"px;--mroot:"+o.root+"px;--midx:"+o.idx+";--mcolor:"+
(o.color==="auto"?"inherit":o.color)+";--mpar:"+o.paren;}
function tpl(iw,fw,op){
var t=(op?"1ch ":"")+"1ch ".repeat(iw);
if(fw)t+="0.55ch "+"1ch ".repeat(fw);
return t.trim();}
function cells(a){var h="";for(var i=0;i<a.length;i++)h+="<i>"+(a[i]||"")+"</i>";return h;}
function rowH(a,cls){return '<span class="r '+(cls||"")+'">'+cells(a)+"</span>";}
function ruleH(n,f,t){
var h='<span class="r rule">';
for(var i=0;i<n;i++)h+='<i class="'+(i>=f&&i<=t?"on":"")+'"></i>';
return h+"</span>";}
function svgRows(widths,rows,caption,bracket){
var xs=[],x=0,i;
for(i=0;i<widths.length;i++){xs.push(x);x+=widths[i];}
var W=x,rh=16,H=rows.length*rh+(caption?15:0)+4;
var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+" "+H+
'" style="width:'+(W*0.062).toFixed(3)+"em;height:"+(H*0.062).toFixed(3)+
'em;display:block;overflow:visible" font-family="Consolas,monospace" fill="currentColor">';
for(var r=0;r<rows.length;r++){
var row=rows[r],y=r*rh;
if(row.rule){
s+='<line x1="'+xs[row.from]+'" y1="'+(y+8)+'" x2="'+(xs[row.to]+widths[row.to])+
'" y2="'+(y+8)+'" stroke="currentColor" stroke-width="'+MK.bar+'"/>';
continue;}
for(var c=0;c<widths.length;c++){
var t=row.cells[c];
if(!t)continue;
s+='<text x="'+(xs[c]+widths[c]/2)+'" y="'+(y+12)+'" text-anchor="middle" font-size="13"'+
(row.bold?' font-weight="700"':"")+">"+esc(t)+"</text>";}}
if(bracket){
var bx=xs[bracket.col]-3,y0=bracket.row*rh+1,yb=rows.length*rh;
s+='<path d="M'+bx+" "+yb+" L"+bx+" "+y0+" L"+W+" "+y0+
'" fill="none" stroke="currentColor" stroke-width="'+MK.bar+'" stroke-linejoin="round"/>';
s+='<text x="'+(bx-4)+'" y="'+(bracket.row*rh+12)+'" text-anchor="end" font-size="13">'+
esc(bracket.div)+"</text>";}
if(caption)
s+='<text x="'+W+'" y="'+(H-2)+'" text-anchor="end" font-size="10" opacity=".72">'+
esc(caption)+"</text>";
return s+"</svg>";}
function va(k,a,b){
var A=num(a),B=num(b);
if(A===null||B===null)return '<span class="ld-err">請輸入數字</span>';
var res=+(k==="vadd"?A+B:(k==="vsub"?A-B:A*B)).toFixed(10);
function parts(v){var t=String(v),p=t.split(".");
return{i:p[0].replace("-",""),f:p[1]||"",neg:v<0};}
var pa=parts(A),pb=parts(B),pr=parts(res);
var iw=Math.max(pa.i.length,pb.i.length,pr.i.length);
var fw=Math.max(pa.f.length,pb.f.length,pr.f.length);
var cols=1+iw+(fw?1+fw:0);
var widths=[12];
for(var q=0;q<iw;q++)widths.push(10);
if(fw){widths.push(5);for(var q2=0;q2<fw;q2++)widths.push(10);}
function blank(){var r=[];for(var i=0;i<cols;i++)r.push("");return r;}
function place(r,v){
var p=parts(v);
for(var i=0;i<p.i.length;i++)r[1+iw-p.i.length+i]=p.i.charAt(i);
if(fw){r[1+iw]=".";for(var j=0;j<p.f.length;j++)r[2+iw+j]=p.f.charAt(j);}
if(p.neg)r[0]="\u2212";
return r;}
var op=k==="vadd"?"+":(k==="vsub"?"\u2212":"\u00d7");
var rows=[{cells:place(blank(),A),bold:true}];
var rb=place(blank(),B);rb[0]=op;
rows.push({cells:rb,bold:true});
if(k==="vmul"&&Number.isInteger(A)&&Number.isInteger(B)&&String(Math.abs(B)).length===2){
var bb=Math.abs(B);
rows.push({cells:place(blank(),Math.abs(A)*(bb%10))});
rows.push({cells:place(blank(),Math.abs(A)*Math.floor(bb/10)*10)});}
rows.push({rule:true,from:1,to:cols-1});
rows.push({cells:place(blank(),res),bold:true});
return svgRows(widths,rows,"= "+String(res)+suffix(),null);}
function ld(a,b){
var A=num(a),B=num(b);
if(A===null||B===null)return '<span class="ld-err">請輸入數字</span>';
if(B===0)return '<span class="ld-err">除數不可為 0</span>';
var neg=(A<0)!==(B<0);A=Math.abs(A);B=Math.abs(B);
var fa=(String(A).split(".")[1]||"").length,fb=(String(B).split(".")[1]||"").length;
var f=Math.max(fa,fb),sc=Math.pow(10,f);
var Ai=Math.round(A*sc),Bi=Math.round(B*sc);
if(!Bi)return '<span class="ld-err">除數太小</span>';
var dec=MK.divmode==="dec"?Math.max(0,Math.min(8,MK.dec|0)):0;
var ds=String(Ai),n=ds.length,N=n+dec;
var rem=0,qd=[],st=[];
for(var i=0;i<N;i++){
var dg=i<n?(+ds.charAt(i)):0,cur=rem*10+dg,d=Math.floor(cur/Bi);
qd.push(d);st.push({p:d*Bi,r:cur-d*Bi});rem=cur-d*Bi;}
var qi=qd.slice(0,n).join("").replace(/^0+/,"")||"0",qf=qd.slice(n).join("");
var bc=n+(dec?1+dec:0);
var widths=[String(Bi).length*10+8];
for(var w=0;w<bc;w++)widths.push(dec&&w===n?5:10);
function colOf(i){return i<n?i:i+1;}
function blank(){var r=[];for(var i=0;i<bc;i++)r.push("");return r;}
function place(r,t,end){
t=String(t);
for(var k=0;k<t.length;k++){
var di=end-(t.length-1)+k;
if(di>=0&&di<N)r[colOf(di)]=t.charAt(k);}
return r;}
function full(r){return[""].concat(r);}
var qr=place(blank(),qi,n-1);
if(dec){qr[n]=".";for(var j=0;j<qf.length;j++)qr[n+1+j]=qf.charAt(j);}
var dr=place(blank(),ds,n-1);
if(dec){dr[n]=".";for(var j2=0;j2<dec;j2++)dr[n+1+j2]="0";}
var rows=[{cells:full(qr),bold:true},{cells:full(dr),bold:true}];
var started=false,intRem=0;
for(var s=0;s<N;s++){
var t2=st[s];
if(s===n-1)intRem=t2.r;
if(!started&&t2.p===0&&s<n-1)continue;
if(s>=n&&st[s-1].r===0)break;
started=true;
var pl=String(t2.p).length;
rows.push({cells:full(place(blank(),t2.p,s))});
rows.push({rule:true,from:1+colOf(Math.max(0,s-pl+1)),to:1+colOf(s)});
if(s+1<N)rows.push({cells:full(place(blank(),t2.r*10+((s+1<n)?(+ds.charAt(s+1)):0),s+1))});
else if(!dec)rows.push({cells:full(place(blank(),t2.r,s))});}
var note=dec?((neg?"\u2212":"")+"商 "+qi+"."+qf+"（小數 "+dec+" 位）"+suffix())
:((neg?"\u2212":"")+"商 "+qi+(intRem?("　餘 "+(+(intRem/sc).toFixed(6))):"　整除")+suffix());
if(f)note+="　同乘 "+sc;
return svgRows(widths,rows,note,{col:1,row:1,div:String(Bi)});}
function body(k,a,b,c){
if(k==="div")return ld(a,b);
if(k==="vadd"||k==="vsub"||k==="vmul")return va(k,a,b);
a=a===""?"□":a;b=b===""?"□":b;c=c===""?"□":c;
if(k==="frac")return '<span class="mfrac"><span class="mn">'+esc(a)+
'</span><span class="md">'+esc(b)+"</span></span>";
if(k==="root")return '<span class="mroot"><span class="mrad">√</span><span class="mbody">'+
esc(a)+"</span></span>";
if(k==="nroot")return '<span class="mroot"><span class="midx">'+esc(b||"3")+
'</span><span class="mrad">√</span><span class="mbody">'+esc(a)+"</span></span>";
if(k==="sup")return '<span class="msup">'+esc(a)+"<sup>"+esc(b)+"</sup></span>";
if(k==="sub")return '<span class="msub">'+esc(a)+"<sub>"+esc(b)+"</sub></span>";
if(k==="paren")return '<span class="mparen"><span class="pl">(</span><span class="mpb">'+
esc(a)+'</span><span class="pr">)</span></span>';
if(k==="rel")return "<span>"+esc(a)+" "+esc(b||"=")+" "+esc(c)+"</span>";
return esc(a);}
function html(o,mid){
return '<span class="mth'+(o.disp==="block"?" block":"")+
'" contenteditable="false"'+(mid?' data-mid="'+mid+'"':"")+
' data-kind="'+o.kind+'" data-a="'+esc(o.a)+'" data-b="'+esc(o.b)+
'" data-c="'+esc(o.c)+'" data-size="'+o.size+'" data-gap="'+o.gap+
'" data-bar="'+o.bar+'" data-root="'+o.root+'" data-idx="'+o.idx+
'" data-color="'+o.color+'" data-disp="'+o.disp+'" data-paren="'+o.paren+
'" style="'+vars(o)+'">'+body(o.kind,o.a,o.b,o.c)+"</span>";}
function read(el){return{kind:el.getAttribute("data-kind"),
a:el.getAttribute("data-a")||"",b:el.getAttribute("data-b")||"",
c:el.getAttribute("data-c")||"",size:+el.getAttribute("data-size"),
gap:+el.getAttribute("data-gap"),bar:+el.getAttribute("data-bar"),
root:+el.getAttribute("data-root"),idx:+el.getAttribute("data-idx"),
color:el.getAttribute("data-color"),disp:el.getAttribute("data-disp"),
paren:+el.getAttribute("data-paren")};}
function write(el,o){
el.setAttribute("data-kind",o.kind);el.setAttribute("data-a",o.a);
el.setAttribute("data-b",o.b);el.setAttribute("data-c",o.c);
el.setAttribute("data-size",o.size);el.setAttribute("data-gap",o.gap);
el.setAttribute("data-bar",o.bar);el.setAttribute("data-root",o.root);
el.setAttribute("data-idx",o.idx);el.setAttribute("data-color",o.color);
el.setAttribute("data-disp",o.disp);el.setAttribute("data-paren",o.paren);
el.className="mth"+(o.disp==="block"?" block":"")+(MK.sel===el?" sel":"");
el.setAttribute("style",vars(o));
el.innerHTML=body(o.kind,o.a,o.b,o.c);}
/* InkWord math rebuilt 2/3 · 完成代碼 #162 */
function grp(l,h){return '<div class="g2w"><div class="gr">'+h+
'</div><span class="lb">'+l+"</span></div>";}
function sl(id,mn,mx,stp,v){
return '<input class="mksl" id="mk-'+id+'" type="range" min="'+mn+
'" max="'+mx+'" step="'+stp+'" value="'+v+'"><span class="mkv" id="mk-'+id+'v"></span>';}
function panel(){
var kh=KINDS.map(function(k){
return '<option value="'+k[0]+'">'+k[1]+"</option>";}).join("");
var uh=UNITS.map(function(u){
return '<option value="'+u+'">'+(u||"無")+"</option>";}).join("");
var ch=CURS.map(function(u){
return '<option value="'+u+'">'+(u||"無")+"</option>";}).join("");
return '<div class="mkwrap">'+
grp("結構",'<select class="sel" id="mk-kind" style="width:130px">'+kh+"</select>")+
grp("主體 a",'<input class="mkin" id="mk-a" value="1">')+
grp("次項 b",'<input class="mkin" id="mk-b" value="2">')+
grp("第三 c",'<input class="mkin" id="mk-c">')+
'<div class="sep"></div>'+
grp("字級",sl("size",.7,2.4,.05,1))+
grp("間距",sl("gap",0,10,1,2))+
grp("線粗",sl("bar",.6,3.5,.1,1.4))+
grp("根號延伸",sl("root",0,14,1,3))+
grp("索引字級",sl("idx",.4,.95,.01,.62))+
grp("括號伸縮",sl("paren",1,3,.1,1))+
'<div class="sep"></div>'+
grp("除法／小數",'<select class="sel" id="mk-divmode" style="width:118px">'+
'<option value="rem">算到餘數</option><option value="dec">繼續算小數</option></select>'+
sl("dec",0,8,1,2))+
grp("單位／貨幣",'<select class="sel" id="mk-unit" style="width:88px">'+uh+"</select>"+
'<select class="sel" id="mk-cur" style="width:88px">'+ch+"</select>")+
'<div class="sep"></div>'+
grp("顏色",'<input class="mkcol" id="mk-color" type="color" value="#0f1728">'+
'<label class="b" style="padding:4px 7px"><input type="checkbox" class="sw" id="mk-auto" checked>跟隨文字</label>')+
grp("顯示",'<select class="sel" id="mk-disp" style="width:96px">'+
'<option value="inline">行內</option><option value="block">獨立置中</option></select>')+
grp("自動轉換",'<label class="b" style="padding:4px 7px">'+
'<input type="checkbox" class="sw" id="mk-af">1/2 sqrt(x) x^2</label>')+
'<div class="sep"></div>'+
grp("即時預覽",'<div id="mk-prev"></div>')+
grp("動作",'<button class="b hot" id="mk-ins">'+ic("plus")+'插入</button>'+
'<button class="b" id="mk-upd">'+ic("check")+'更新選取</button>'+
'<button class="b" id="mk-ref">'+ic("hash")+'符號對照</button>'+
'<button class="b" id="mk-fx">'+ic("chart")+'常用公式</button>'+
'<button class="b" id="mk-rand">'+ic("pie")+'隨機範例</button>'+
'<button class="b" id="mk-reset">'+ic("undo")+'重置</button>')+
"</div>";}
function labels(){
var m=[["size","×",2],["gap","px",0],["bar","px",1],["root","px",0],
["idx","×",2],["paren","×",1],["dec"," 位",0]];
for(var i=0;i<m.length;i++){
var e=$("#mk-"+m[i][0]+"v");
if(e)e.textContent=(+MK[m[i][0]]).toFixed(m[i][2])+m[i][1];}}
function preview(){var p=$("#mk-prev");if(p)p.innerHTML=html(MK,null);}
function apply(){
labels();preview();
if(MK.sel&&document.contains(MK.sel)){write(MK.sel,MK);W.af();}}
function load(o){
MK.kind=o.kind;MK.a=o.a;MK.b=o.b;MK.c=o.c;MK.size=o.size;MK.gap=o.gap;
MK.bar=o.bar;MK.root=o.root;MK.idx=o.idx;MK.color=o.color;
MK.disp=o.disp;MK.paren=o.paren;
var f=[["kind",MK.kind],["a",MK.a],["b",MK.b],["c",MK.c],["size",MK.size],
["gap",MK.gap],["bar",MK.bar],["root",MK.root],["idx",MK.idx],
["disp",MK.disp],["paren",MK.paren],["divmode",MK.divmode],["dec",MK.dec],
["unit",MK.unit],["cur",MK.cur]];
for(var i=0;i<f.length;i++){var e=$("#mk-"+f[i][0]);if(e)e.value=f[i][1];}
var ce=$("#mk-color");if(ce)ce.value=MK.color==="auto"?"#0f1728":MK.color;
var ae=$("#mk-auto");if(ae)ae.checked=MK.color==="auto";
labels();preview();}
function select(el){
if(MK.sel)MK.sel.classList.remove("sel");
MK.sel=el||null;
if(el){el.classList.add("sel");load(read(el));}}
function insert(k,a,b,c){
if(k)MK.kind=k;
if(a!==undefined)MK.a=a;
if(b!==undefined)MK.b=b;
if(c!==undefined)MK.c=c;
var ke=$("#mk-kind");if(ke)ke.value=MK.kind;
var mid="m"+Date.now().toString(36);
var cr=W.curRange();
var atBlock=cr&&cr.startContainer===W.ed();
var h=html(MK,mid);
ins(atBlock?("<p>"+h+"&nbsp;</p>"):(h+"&nbsp;"));
var el=W.ed().querySelector('[data-mid="'+mid+'"]');
if(el){
el.removeAttribute("data-mid");select(el);
setTimeout(function(){
if(MK.sel===el){el.classList.remove("sel");MK.sel=null;}},1500);}
W.setTab("t7");
W.toast("已插入，可在上方控制區調整","ok");}
/* InkWord math rebuilt 3/3 · 完成代碼 #163 */
var SYM={
"根號與分數":["√","∛","∜","½","⅓","⅔","¼","¾","⅕","⅖","⅗","⅘","⅙","⅚","⅛","⅜","⅝","⅞","⁄"],
"關係與恆等":["＝","≠","≈","≡","≅","∼","∝","＜","＞","≤","≥","≪","≫"],
"運算":["＋","−","×","÷","±","∓","·","∑","∏","∫","∮","∂","∇","∆"],
"集合邏輯":["∈","∉","⊂","⊃","⊆","∪","∩","∅","∀","∃","¬","∧","∨","⇒","⇔","∴","∵"],
"幾何":["∠","⊥","∥","△","□","○","⊙","°","′","″","π","∞"],
"希臘":["α","β","γ","δ","ε","θ","λ","μ","π","ρ","σ","τ","φ","χ","ψ","ω","Ω","Σ","Δ"],
"上下標":["⁰","¹","²","³","⁴","⁵","⁶","⁷","⁸","⁹","ⁿ","₀","₁","₂","₃","₄","₅","₆","₇","₈","₉"]};
var REF=[["√","平方根","根號 x","√9 = 3"],["∛","立方根","三次根號","∛27 = 3"],
["a/b","分數","b 分之 a","¾ = 0.75"],["x²","上標","x 的二次方","(a+b)²"],
["x₁","下標","第 1 項","a₁, a₂"],["≡","恆等於","永遠成立","(a+b)² ≡ a²+2ab+b²"],
["≈","約等於","近似","π ≈ 3.14"],["∼","相似","圖形相似","△ABC ∼ △DEF"],
["≅","全等","圖形全等","△ABC ≅ △DEF"],["∝","正比","成正比","y ∝ x"],
["±","正負","加或減","x = ±3"],["≤","小於等於","不大於","x ≤ 5"],
["≠","不等於","不相等","a ≠ b"],["∞","無限大","無窮","x→∞"],
["∑","總和","連加","∑ aₙ"],["∫","積分","積分","∫ f(x) dx"],
["π","圓周率","pi","C = 2πr"],["∈","屬於","是元素","3 ∈ ℕ"],
["⊂","子集","包含於","A ⊂ B"],["∪","聯集","或","A ∪ B"],
["∩","交集","且","A ∩ B"],["∅","空集","沒有元素","A ∩ B = ∅"],
["∀","任意","對所有","∀x > 0"],["∃","存在","至少一個","∃x"],
["∠","角","角度","∠ABC = 90°"],["⊥","垂直","互相垂直","AB ⊥ CD"],
["∥","平行","互相平行","AB ∥ CD"],["△","三角形","三角形","△ABC"],
["直式","豎式","上下對齊筆算","12 ⟌ 156"],["橫式","橫式","一行寫完","156 ÷ 12 = 13"]];
var FX=[["二次公式","x = (-b ± √(b²-4ac)) / 2a","frac","-b±√(b²-4ac)","2a"],
["畢氏定理","a² + b² = c²","rel","a²+b²","c²"],
["圓面積","A = πr²","rel","A","πr²"],
["圓周長","C = 2πr","rel","C","2πr"],
["等差級數和","Sₙ = n(a₁+aₙ)/2","frac","n(a₁+aₙ)","2"],
["平方差","a²-b² = (a+b)(a-b)","rel","a²-b²","(a+b)(a-b)"],
["完全平方","(a±b)² = a²±2ab+b²","rel","(a±b)²","a²±2ab+b²"],
["三角恆等式","sin²θ + cos²θ = 1","rel","sin²θ+cos²θ","1"],
["餘弦定理","c² = a²+b²-2ab·cosC","rel","c²","a²+b²-2ab·cosC"],
["根號化簡","√(a·b) = √a · √b","root","a·b",""]];
function refModal(){
W.modal("mo-mref","數學符號對照表",
'<p class="note">點任一列插入符號。橫式＝一行算式；豎式（直式）＝上下對齊筆算。</p>'+
'<table class="reftable"><thead><tr><th>符號</th><th>名稱</th><th>意義</th><th>範例</th></tr></thead><tbody>'+
REF.map(function(r){return "<tr><td>"+esc(r[0])+"</td><td>"+esc(r[1])+
"</td><td>"+esc(r[2])+"</td><td>"+esc(r[3])+"</td></tr>";}).join("")+
"</tbody></table>",true);
var d=$("#mo-mref");
if(!d.__b){d.__b=1;
d.addEventListener("click",function(e){
var tr=e.target.closest("tbody tr");if(!tr)return;
var sym=tr.children[0].textContent;
d.classList.remove("on");
if(sym==="直式")insert("div","156","12","");
else if(sym==="a/b")insert("frac","3","4","");
else if(sym==="x²")insert("sup","x","2","");
else if(sym==="x₁")insert("sub","x","1","");
else if(sym==="橫式")ex("insertText","156 ÷ 12 = 13");
else ex("insertText",sym);});}}
function fxModal(){
W.modal("mo-mfx","常用公式",'<div class="fxg">'+
FX.map(function(f,i){return '<button class="fx" data-fx="'+i+'"><b>'+esc(f[0])+
'</b><span class="fxm">'+esc(f[1])+"</span></button>";}).join("")+"</div>",true);
var d=$("#mo-mfx");
if(!d.__b){d.__b=1;
d.addEventListener("click",function(e){
var b=e.target.closest("[data-fx]");if(!b)return;
var f=FX[+b.getAttribute("data-fx")];
d.classList.remove("on");
if(f[2]==="frac")insert("frac",f[3],f[4],"");
else if(f[2]==="root")insert("root",f[3],"","");
else{MK.disp="block";insert("rel",f[3],"=",f[4]);MK.disp="inline";}
W.toast("已插入："+f[0],"ok");});}}
C.mathref=function(){refModal();$("#mo-mref").classList.add("on");};
C.mathfx=function(){fxModal();$("#mo-mfx").classList.add("on");};
C.math=function(){W.setTab("t7");};
C.frac=function(){
var v=window.prompt("分數：1/2、3/4，或中文「二分之一」","1/2");
if(v===null)return;
v=String(v).trim().replace(/\s/g,"");
var CN={"一":1,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9,"十":10};
var n=null,d=null,m=v.match(/^(-?\d+)\/(\d+)$/);
if(m){n=m[1];d=m[2];}
else{var cm=v.match(/^(.+)分之(.+)$/);
if(cm){d=CN[cm[1]]||parseInt(cm[1],10);n=CN[cm[2]]||parseInt(cm[2],10);}}
if(n===null||!d||isNaN(n)||isNaN(d)){W.toast("格式：1/2 或 二分之一","warn");return;}
var U={"1/2":"½","1/3":"⅓","2/3":"⅔","1/4":"¼","3/4":"¾","1/5":"⅕","2/5":"⅖",
"3/5":"⅗","4/5":"⅘","1/6":"⅙","5/6":"⅚","1/8":"⅛","3/8":"⅜","5/8":"⅝","7/8":"⅞"};
var key=n+"/"+d;
if(U[key]){ex("insertText",U[key]);W.toast("已插入 "+U[key],"ok");return;}
insert("frac",String(n),String(d),"");};
C.root=function(){
var v=window.prompt("根號：x 得 √x；3,x 得 ∛x","x");
if(v===null||!v.trim())return;
var p=v.split(/[,，]/);
if(p.length>1)insert("nroot",p[1].trim(),p[0].trim(),"");
else insert("root",v.trim(),"","");};
C.symbol=function(ev){
var p=$("#pp");
p.hidden=false;p.style.width="320px";
var h='<div class="pt">符號 · 點一下插入</div>'+
'<button class="pi" data-mfrac="1">'+ic("plus")+"自訂分數</button>"+
'<button class="pi" data-mroot="1">'+ic("plus")+"自訂根號</button>"+
'<button class="pi" data-mref="1">'+ic("outline")+"符號對照表</button>"+
'<button class="pi" data-mfx="1">'+ic("chart")+'常用公式</button><div class="dv"></div>';
for(var k in SYM){
h+='<div class="symsec">'+k+'</div><div class="symg">';
for(var i=0;i<SYM[k].length;i++)
h+='<button data-sy="'+esc(SYM[k][i])+'">'+esc(SYM[k][i])+"</button>";
h+="</div>";}
p.innerHTML=h;
var r=((ev&&ev.currentTarget)||$("#tb")).getBoundingClientRect();
p.style.left=Math.max(8,Math.min(r.left,innerWidth-330))+"px";
p.style.top=(r.bottom+6)+"px";
p.onclick=function(e){
var b=e.target.closest("[data-sy]");
if(b){ex("insertText",b.getAttribute("data-sy"));return;}
if(e.target.closest("[data-mfrac]")){p.hidden=true;C.frac();return;}
if(e.target.closest("[data-mroot]")){p.hidden=true;C.root();return;}
if(e.target.closest("[data-mref]")){p.hidden=true;C.mathref();return;}
if(e.target.closest("[data-mfx]")){p.hidden=true;C.mathfx();return;}};};
function autoMath(){
if(!MK.auto)return;
var s=getSelection();
if(!s.rangeCount||!s.isCollapsed)return;
var n=s.anchorNode;
if(!n||n.nodeType!==3||!W.ed().contains(n))return;
var off=s.anchorOffset;
if(off<2||n.nodeValue.charAt(off-1)!==" ")return;
var t=n.nodeValue.slice(0,off-1),m,k,a,b;
if((m=t.match(/sqrt\(([^()]{1,28})\)$/))){k="root";a=m[1];b="";}
else if((m=t.match(/root(\d)\(([^()]{1,28})\)$/))){k="nroot";a=m[2];b=m[1];}
else if((m=t.match(/([0-9]{1,4}|[a-zA-Z])\/([0-9]{1,4}|[a-zA-Z])$/))){k="frac";a=m[1];b=m[2];}
else if((m=t.match(/([a-zA-Z0-9])\^\{?([0-9a-zA-Z+\-]{1,8})\}?$/))){k="sup";a=m[1];b=m[2];}
else if((m=t.match(/([a-zA-Z0-9])_\{?([0-9a-zA-Z]{1,6})\}?$/))){k="sub";a=m[1];b=m[2];}
else return;
var o={kind:k,a:a,b:b,c:"",size:MK.size,gap:MK.gap,bar:MK.bar,root:MK.root,
idx:MK.idx,color:MK.color,disp:"inline",paren:MK.paren};
W.snap();
var r=document.createRange();
r.setStart(n,off-1-m[0].length);r.setEnd(n,off);
r.deleteContents();
var wrap=document.createElement("span");
wrap.innerHTML=html(o,null);
var node=wrap.firstChild;
r.insertNode(node);
var sp=document.createTextNode(" ");
node.parentNode.insertBefore(sp,node.nextSibling);
var nr=document.createRange();
nr.setStart(sp,1);nr.collapse(true);
W.setRange(nr);W.snap();W.af();
W.toast("已轉為書寫格式："+m[0],"ok");}
W.addTab("t7","數學");
W.addPanel("t7",panel());
W.addTitle("math","數學","hash");
["kind","a","b","c","size","gap","bar","root","idx","disp","paren","divmode","dec","unit","cur"]
.forEach(function(k){
var e=$("#mk-"+k);if(!e)return;
var h=function(){
var numeric=["size","gap","bar","root","idx","paren","dec"].indexOf(k)>=0;
MK[k]=numeric?+e.value:e.value;
if(k==="unit"&&e.value){MK.cur="";var c2=$("#mk-cur");if(c2)c2.value="";}
if(k==="cur"&&e.value){MK.unit="";var u2=$("#mk-unit");if(u2)u2.value="";}
apply();};
e.addEventListener("input",h);e.addEventListener("change",h);});
$("#mk-color").addEventListener("input",function(){
MK.color=this.value;$("#mk-auto").checked=false;apply();});
$("#mk-auto").addEventListener("change",function(){
MK.color=this.checked?"auto":$("#mk-color").value;apply();});
$("#mk-af").addEventListener("change",function(){MK.auto=this.checked;});
$("#mk-ins").onclick=function(){insert();};
$("#mk-upd").onclick=function(){
if(!MK.sel){W.toast("請先雙擊文件中的數學式","warn");return;}
write(MK.sel,MK);W.af();W.toast("已更新","ok");};
$("#mk-ref").onclick=function(){C.mathref();};
$("#mk-fx").onclick=function(){C.mathfx();};
$("#mk-reset").onclick=function(){
load({kind:"frac",a:"1",b:"2",c:"",size:1,gap:2,bar:1.4,root:3,idx:.62,
color:"auto",disp:"inline",paren:1});
if(MK.sel){write(MK.sel,MK);W.af();}
W.toast("已重置","ok");};
$("#mk-rand").onclick=function(){
var pool=[["frac","3","4",""],["root","2","",""],["nroot","27","3",""],
["sup","x","2",""],["sub","a","1",""],["paren","a+b","",""],
["div","156","12",""],["vadd","123","45",""],["vmul","24","13",""]];
var p=pool[Math.floor(Math.random()*pool.length)];
MK.kind=p[0];MK.a=p[1];MK.b=p[2];MK.c=p[3];
load(MK);
if(MK.sel){write(MK.sel,MK);W.af();}
W.toast("已載入隨機範例","ok");};
document.addEventListener("click",function(e){
var q=e.target.closest("[data-mk]");if(!q)return;
var k=q.getAttribute("data-mk");
var d={frac:["1","2",""],root:["x","",""],vadd:["123","45",""],
vsub:["123","45",""],vmul:["24","13",""],div:["156","12",""]}[k];
if(d)insert(k,d[0],d[1],d[2]);});
document.addEventListener("dblclick",function(e){
var m=e.target.closest(".mth");
if(!m||!W.ed().contains(m))return;
select(m);W.setTab("t7");W.toast("已載入，上方控制區即時調整","ok");});
document.addEventListener("mousedown",function(e){
if(MK.sel&&!e.target.closest(".mth")&&!e.target.closest("#pn-t7")){
MK.sel.classList.remove("sel");MK.sel=null;}});
W.ed().addEventListener("input",function(e){
if(e&&e.data===" ")setTimeout(autoMath,0);});
document.addEventListener("keydown",function(e){
if(!(e.ctrlKey||e.metaKey))return;
var k=e.key.toLowerCase();
if(e.shiftKey&&k==="f"){e.preventDefault();e.stopPropagation();C.frac();return;}
if(e.shiftKey&&k==="r"){e.preventDefault();e.stopPropagation();C.root();return;}
if(e.altKey&&k==="m"){e.preventDefault();e.stopPropagation();W.setTab("t7");return;}
},true);
W.KY.push(["插入分數","Ctrl+Shift+F"],["插入根號","Ctrl+Shift+R"],
["數學控制區","Ctrl+Alt+M"],["自動轉書寫（預設關）","數學分頁開關"]);
load(MK);
})();
