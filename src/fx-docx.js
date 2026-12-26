/* InkWord .docx export v2 · 完成代碼 #244 */
(function(){
if(!window.IW)return;
var W=window.IW,$=W.$,$$=W.$$,C=W.C,ic=W.ic;
window.__iwDocx=1;
var CRCT=(function(){var t=[],c,n,k;
for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}
return t;})();
function crc32(u){var c=0xFFFFFFFF;
for(var i=0;i<u.length;i++)c=CRCT[(c^u[i])&0xFF]^(c>>>8);
return (c^0xFFFFFFFF)>>>0;}
function cat(a){var n=0,i;for(i=0;i<a.length;i++)n+=a[i].length;
var o=new Uint8Array(n),p=0;for(i=0;i<a.length;i++){o.set(a[i],p);p+=a[i].length;}return o;}
function te(s){return new TextEncoder().encode(s);}
function b64(u){var s="",K=0x8000;
for(var i=0;i<u.length;i+=K)s+=String.fromCharCode.apply(null,u.subarray(i,i+K));
return btoa(s);}
function unb64(t){var s=atob(t),u=new Uint8Array(s.length);
for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
function xe(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")
.replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function zip(files){
var parts=[],central=[],off=0;
files.forEach(function(f){
var nm=te(f.name),d=f.data,crc=crc32(d);
var lh=new DataView(new ArrayBuffer(30));
lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);
lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);
lh.setUint16(10,0,true);lh.setUint16(12,0x21,true);
lh.setUint32(14,crc,true);lh.setUint32(18,d.length,true);
lh.setUint32(22,d.length,true);lh.setUint16(26,nm.length,true);lh.setUint16(28,0,true);
parts.push(new Uint8Array(lh.buffer),nm,d);
var ch=new DataView(new ArrayBuffer(46));
ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);
ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,0,true);
ch.setUint16(14,0x21,true);ch.setUint32(16,crc,true);
ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);
ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
central.push(new Uint8Array(ch.buffer),nm);
off+=30+nm.length+d.length;});
var cs=0;central.forEach(function(a){cs+=a.length;});
var e=new DataView(new ArrayBuffer(22));
e.setUint32(0,0x06054b50,true);
e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);
e.setUint32(12,cs,true);e.setUint32(16,off,true);
return cat(parts.concat(central,[new Uint8Array(e.buffer)]));}
function rgb2hex(s){
if(!s)return null;
s=String(s).trim();
if(s[0]==="#"){var h=s.substr(1);
if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
return h.toUpperCase();}
var m=s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
if(!m)return null;
return ((+m[1]<<16)|(+m[2]<<8)|(+m[3])).toString(16).padStart(6,"0").toUpperCase();}
function hlName(hex){
var h=rgb2hex(hex);if(!h)return null;
var r=parseInt(h.substr(0,2),16)/255,g=parseInt(h.substr(2,2),16)/255,
b=parseInt(h.substr(4,2),16)/255;
var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
if(d<0.12){
if(l>0.88)return "white";
if(l>0.66)return "lightGray";
if(l>0.34)return "darkGray";
return "black";}
var hue;
if(mx===r)hue=((g-b)/d)%6;
else if(mx===g)hue=(b-r)/d+2;
else hue=(r-g)/d+4;
hue=(hue*60+360)%360;
var dark=l<0.45;
if(hue<20||hue>=340)return dark?"darkRed":"red";
if(hue<75)return dark?"darkYellow":"yellow";
if(hue<165)return dark?"darkGreen":"green";
if(hue<205)return dark?"darkCyan":"cyan";
if(hue<265)return dark?"darkBlue":"blue";
return dark?"darkMagenta":"magenta";}
var EMU=914400,MAXW=6.0*EMU,NS="http://www.w3.org/2000/svg";
function synthSvg(el){
var k=el.getAttribute("data-kind"),a=el.getAttribute("data-a")||"",
b=el.getAttribute("data-b")||"";
var col=getComputedStyle(el).color||"#0f1728";
var F=20,P=5,ff="Cambria Math,Times New Roman,serif";
function txt(x,y,s,size,anchor){
return '<text x="'+x+'" y="'+y+'" font-size="'+(size||F)+'" fill="'+col+
'" font-family="'+ff+'" text-anchor="'+(anchor||"middle")+'">'+xe(s)+"</text>";}
var w,h,body;
if(k==="frac"){
w=Math.max(a.length,b.length,1)*F*0.62+P*2;h=F*2.6;
body=txt(w/2,F,a)+
'<line x1="'+P+'" y1="'+(F*1.2)+'" x2="'+(w-P)+'" y2="'+(F*1.2)+'" stroke="'+col+'" stroke-width="1.5"/>'+
txt(w/2,F*2.3,b);}
else if(k==="root"||k==="nroot"){
var idx=k==="nroot"?(b||"3"):"";
w=(a.length+1.6+idx.length*0.5)*F*0.62+P*2;h=F*1.7;
body=(idx?'<text x="'+P+'" y="'+(F*0.7)+'" font-size="'+(F*0.6)+'" fill="'+col+'" font-family="'+ff+'">'+xe(idx)+"</text>":"")+
'<text x="'+(P+idx.length*F*0.35)+'" y="'+(F*1.25)+'" font-size="'+(F*1.2)+'" fill="'+col+'" font-family="'+ff+'">√</text>'+
'<line x1="'+(P+idx.length*F*0.35+F*0.7)+'" y1="'+(F*0.35)+'" x2="'+(w-P)+'" y2="'+(F*0.35)+'" stroke="'+col+'" stroke-width="1.4"/>'+
txt((w+P+F*0.7)/2,F*1.25,a);}
else if(k==="sup"||k==="sub"){
w=(a.length+b.length*0.65)*F*0.62+P*2;h=F*1.8;
body=txt(P,F*1.25,a,F,"start")+
txt(P+a.length*F*0.62+2,k==="sup"?F*0.7:F*1.6,b,F*0.65,"start");}
else return null;
return{w:Math.ceil(w),h:Math.ceil(h),
s:'<svg xmlns="'+NS+'" width="'+Math.ceil(w)+'" height="'+Math.ceil(h)+'">'+body+"</svg>"};}
function raster(el){
return new Promise(function(res){
var svg=el.querySelector("svg"),s,w,h;
var col=getComputedStyle(el).color||"#0f1728";
if(svg){
var r=svg.getBoundingClientRect();
w=Math.max(8,Math.round(r.width));h=Math.max(8,Math.round(r.height));
var cl=svg.cloneNode(true);
cl.setAttribute("xmlns",NS);
cl.setAttribute("width",w);cl.setAttribute("height",h);
s=new XMLSerializer().serializeToString(cl).replace(/currentColor/g,col);
}else{
var sy=synthSvg(el);
if(!sy){res(null);return;}
s=sy.s;w=sy.w;h=sy.h;}
var url="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);
var im=new Image();
im.onload=function(){
var k=3,cv=document.createElement("canvas");
cv.width=w*k;cv.height=h*k;
var cx=cv.getContext("2d");
cx.fillStyle="#ffffff";cx.fillRect(0,0,cv.width,cv.height);
cx.drawImage(im,0,0,cv.width,cv.height);
cv.toBlob(function(bl){
if(!bl){res(null);return;}
bl.arrayBuffer().then(function(ab){
res({data:new Uint8Array(ab),w:w,h:h,ext:"png"});});},"image/png");};
im.onerror=function(){res(null);};
im.src=url;});}
function imgData(el){
return new Promise(function(res){
var src=el.getAttribute("src")||"";
if(/^data:image\//.test(src)){
var ext=(src.match(/^data:image\/(\w+)/)||[,"png"])[1].replace("jpeg","jpg");
res({data:unb64(src.split(",")[1]),
w:el.naturalWidth||el.width||300,h:el.naturalHeight||el.height||200,ext:ext});
return;}
res(null);});}
var MEDIA=[],RID=0;
function addMedia(m){
RID++;var id=MEDIA.length+1;
MEDIA.push({name:"word/media/image"+id+"."+m.ext,data:m.data});
var cx=Math.min(MAXW,Math.round(m.w*9525));
var cy=Math.round(m.h*9525*(cx/(m.w*9525)));
return{rid:"rId"+(100+RID),cx:cx,cy:cy,id:id,
file:"media/image"+id+"."+m.ext};}
function drawing(m){
return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'+
'<wp:extent cx="'+m.cx+'" cy="'+m.cy+'"/><wp:docPr id="'+m.id+'" name="Image'+m.id+'"/>'+
'<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'+
'<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'+
'<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'+
'<pic:nvPicPr><pic:cNvPr id="'+m.id+'" name="Image'+m.id+'"/><pic:cNvPicPr/></pic:nvPicPr>'+
'<pic:blipFill><a:blip r:embed="'+m.rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'+
'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+m.cx+'" cy="'+m.cy+'"/></a:xfrm>'+
'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>'+
'</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';}
function rpr(st){
var s="<w:rPr>";
if(st.font)s+='<w:rFonts w:ascii="'+xe(st.font)+'" w:hAnsi="'+xe(st.font)+'" w:eastAsia="'+xe(st.font)+'"/>';
if(st.b)s+="<w:b/>";
if(st.i)s+="<w:i/>";
if(st.s)s+="<w:strike/>";
if(st.u)s+='<w:u w:val="single"/>';
if(st.color)s+='<w:color w:val="'+st.color+'"/>';
if(st.hl)s+='<w:highlight w:val="'+st.hl+'"/>';
if(st.size)s+='<w:sz w:val="'+st.size+'"/><w:szCs w:val="'+st.size+'"/>';
if(st.sup)s+='<w:vertAlign w:val="superscript"/>';
if(st.sub)s+='<w:vertAlign w:val="subscript"/>';
if(st.frame)s+='<w:bdr w:val="single" w:sz="8" w:space="2" w:color="'+st.frame+'"/>';
if(st.shade)s+='<w:shd w:val="clear" w:fill="'+st.shade+'"/>';
return s+"</w:rPr>";}
function run(t,st){
if(!t)return "";
return "<w:r>"+rpr(st)+'<w:t xml:space="preserve">'+xe(t)+"</w:t></w:r>";}
function inline(node,st,map){
var out="";
node.childNodes.forEach(function(n){
if(n.nodeType===3){out+=run(n.nodeValue,st);return;}
if(n.nodeType!==1)return;
var tag=n.tagName,s2=Object.assign({},st);
var cs=n.getAttribute("style")||"";
var col=rgb2hex((cs.match(/(?:^|;)\s*color\s*:\s*([^;]+)/)||[])[1]);
var bg=rgb2hex((cs.match(/background(?:-color)?\s*:\s*([^;]+)/)||[])[1]);
var fs=(cs.match(/font-size\s*:\s*([\d.]+)px/)||[])[1];
var ff=(cs.match(/font-family\s*:\s*([^;]+)/)||[])[1];
if(col)s2.color=col;
if(bg)s2.hl=hlName(bg)||s2.hl;
if(fs)s2.size=Math.round(parseFloat(fs)*1.5);
if(ff)s2.font=ff.replace(/["']/g,"").split(",")[0];
if(tag==="B"||tag==="STRONG")s2.b=1;
if(tag==="I"||tag==="EM")s2.i=1;
if(tag==="U")s2.u=1;
if(tag==="S"||tag==="STRIKE"||tag==="DEL")s2.s=1;
if(tag==="INS"){s2.color="0F7A4F";s2.u=1;}
if(tag==="DEL"){s2.color="B42318";s2.s=1;}
if(tag==="SUP")s2.sup=1;
if(tag==="SUB")s2.sub=1;
if(tag==="MARK")s2.hl=s2.hl||"yellow";
if(tag==="A"){s2.color=s2.color||"1155CC";s2.u=1;}
if(tag==="CODE"){s2.font="Consolas";s2.shade="F0F2F8";}
if(n.classList.contains("hl"))
s2.hl=hlName(getComputedStyle(n).backgroundColor)||"yellow";
if(n.classList.contains("framed")||n.classList.contains("iwframed"))
s2.frame=rgb2hex(getComputedStyle(n).borderTopColor)||"3D5EF0";
if(tag==="BR"){out+="<w:r><w:br/></w:r>";return;}
if(tag==="IMG"){var m=map.get(n);if(m)out+=drawing(m);return;}
if(n.classList.contains("mth")){
var mm=map.get(n);
if(mm){out+=drawing(mm);return;}
out+=run(n.textContent||"",s2);return;}
out+=inline(n,s2,map);});
return out;}
function para(inner,o){
o=o||{};
var p="<w:p><w:pPr>";
if(o.style)p+='<w:pStyle w:val="'+o.style+'"/>';
if(o.num)p+='<w:numPr><w:ilvl w:val="'+(o.lvl||0)+'"/><w:numId w:val="'+o.num+'"/></w:numPr>';
if(o.align)p+='<w:jc w:val="'+o.align+'"/>';
if(o.indent)p+='<w:ind w:left="'+o.indent+'"/>';
if(o.border)p+='<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="C8CEDC"/></w:pBdr>';
if(o.shade)p+='<w:shd w:val="clear" w:fill="'+o.shade+'"/>';
return p+"</w:pPr>"+inner+"</w:p>";}
function table(el,map){
var x='<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>'+
["top","left","bottom","right","insideH","insideV"].map(function(k){
return '<w:'+k+' w:val="single" w:sz="6" w:color="B9C2D8"/>';}).join("")+
"</w:tblBorders></w:tblPr>";
el.querySelectorAll("tr").forEach(function(tr){
x+="<w:tr>";
tr.querySelectorAll("th,td").forEach(function(td){
x+='<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/>'+
(td.tagName==="TH"?'<w:shd w:val="clear" w:fill="EEF2FF"/>':"")+"</w:tcPr>"+
para(inline(td,td.tagName==="TH"?{b:1}:{},map),{})+"</w:tc>";});
return x+="</w:tr>";});
return x+"</w:tbl>";}
function bodyXml(map){
var x="";
W.ed().childNodes.forEach(function(n){
if(n.nodeType===3){if(n.nodeValue.trim())x+=para(run(n.nodeValue,{}),{});return;}
if(n.nodeType!==1)return;
if(n.classList.contains("iw-wm"))return;
var t=n.tagName;
if(t==="H1")x+=para(inline(n,{},map),{style:"Heading1"});
else if(t==="H2")x+=para(inline(n,{},map),{style:"Heading2"});
else if(t==="H3")x+=para(inline(n,{},map),{style:"Heading3"});
else if(t==="UL"||t==="OL")
n.querySelectorAll(":scope > li").forEach(function(li){
x+=para(inline(li,{},map),{num:t==="UL"?2:1});});
else if(t==="TABLE")x+=table(n,map);
else if(t==="BLOCKQUOTE")x+=para(inline(n,{i:1,color:"3A4668"},map),{indent:"360",border:1});
else if(t==="PRE")x+=para(inline(n,{font:"Consolas"},map),{shade:"F5F7FC"});
else if(t==="HR")x+=para("",{border:1});
else if(t==="IMG"){var m=map.get(n);x+=para(m?drawing(m):"",{});}
else x+=para(inline(n,{},map),{});});
return x||para("",{});}
function stylesXml(){
function h(id,nm,sz,col){
return '<w:style w:type="paragraph" w:styleId="'+id+'"><w:name w:val="'+nm+'"/>'+
'<w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="240" w:after="120"/></w:pPr>'+
'<w:rPr><w:b/><w:color w:val="'+col+'"/><w:sz w:val="'+sz+'"/></w:rPr></w:style>';}
return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
'<w:docDefaults><w:rPrDefault><w:rPr>'+
'<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft JhengHei"/>'+
'<w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults>'+
'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/>'+
'<w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:style>'+
h("Heading1","heading 1","40","1B2A6B")+h("Heading2","heading 2","32","24379E")+
h("Heading3","heading 3","26","3D5EF0")+"</w:styles>";}
function numberingXml(){
function lvl(i,f,t){
return '<w:lvl w:ilvl="'+i+'"><w:start w:val="1"/><w:numFmt w:val="'+f+'"/>'+
'<w:lvlText w:val="'+t+'"/><w:lvlJc w:val="left"/>'+
'<w:pPr><w:ind w:left="'+(720*(i+1))+'" w:hanging="360"/></w:pPr></w:lvl>';}
return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
'<w:abstractNum w:abstractNumId="0">'+lvl(0,"decimal","%1.")+lvl(1,"lowerLetter","%2.")+'</w:abstractNum>'+
'<w:abstractNum w:abstractNumId="1">'+lvl(0,"bullet","•")+lvl(1,"bullet","◦")+'</w:abstractNum>'+
'<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>'+
'<w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>';}
function footerXml(){
return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
'<w:p><w:pPr><w:jc w:val="center"/><w:pBdr>'+
'<w:top w:val="dashed" w:sz="4" w:space="4" w:color="C8CEDC"/></w:pBdr></w:pPr>'+
'<w:r><w:rPr><w:color w:val="8A93A8"/><w:sz w:val="16"/></w:rPr>'+
'<w:t xml:space="preserve">以 InkWord 製作 · github.com/ericlolo87/inkword</w:t></w:r>'+
"</w:p></w:ftr>";}
C.exdocx=async function(){
if(!W.N){W.toast("需要原生環境","warn");return;}
try{
W.toast("正在產生 Word 檔…","ok");
MEDIA=[];RID=0;
var map=new Map(),jobs=[];
$$("img",W.ed()).forEach(function(el){
jobs.push(imgData(el).then(function(m){if(m)map.set(el,addMedia(m));}));});
$$(".mth",W.ed()).forEach(function(el){
jobs.push(raster(el).then(function(m){if(m)map.set(el,addMedia(m));}));});
await Promise.all(jobs);
var wm=!!W.gg("wm",false);
var doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '+
'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '+
'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">'+
"<w:body>"+bodyXml(map)+'<w:sectPr>'+
(wm?'<w:footerReference w:type="default" r:id="rId3"/>':"")+
'<w:pgSz w:w="11906" w:h="16838"/>'+
'<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/>'+
"</w:sectPr></w:body></w:document>";
var rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+
'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>'+
(wm?'<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>':"")+
MEDIA.map(function(m,i){
return '<Relationship Id="rId'+(101+i)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="'+m.file+'"/>';}).join("")+
"</Relationships>";
var ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
'<Default Extension="xml" ContentType="application/xml"/>'+
'<Default Extension="png" ContentType="image/png"/>'+
'<Default Extension="jpg" ContentType="image/jpeg"/>'+
'<Default Extension="jpeg" ContentType="image/jpeg"/>'+
'<Default Extension="gif" ContentType="image/gif"/>'+
'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+
'<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'+
'<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>'+
(wm?'<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>':"")+
'<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'+
'<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'+
"</Types>";
var root='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'+
'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'+
'<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'+
"</Relationships>";
var title=($("#ti")&&$("#ti").value)||"未命名文件";
var now=new Date().toISOString().replace(/\.\d+Z$/,"Z");
var core='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '+
'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '+
'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'+
"<dc:title>"+xe(title)+"</dc:title><dc:creator>InkWord</dc:creator>"+
'<cp:lastModifiedBy>InkWord</cp:lastModifiedBy>'+
'<dcterms:created xsi:type="dcterms:W3CDTF">'+now+"</dcterms:created>"+
'<dcterms:modified xsi:type="dcterms:W3CDTF">'+now+"</dcterms:modified></cp:coreProperties>";
var app='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">'+
"<Application>InkWord</Application><AppVersion>1.0.0</AppVersion></Properties>";
var files=[{name:"[Content_Types].xml",data:te(ct)},
{name:"_rels/.rels",data:te(root)},
{name:"word/document.xml",data:te(doc)},
{name:"word/_rels/document.xml.rels",data:te(rels)},
{name:"word/styles.xml",data:te(stylesXml())},
{name:"word/numbering.xml",data:te(numberingXml())},
{name:"docProps/core.xml",data:te(core)},
{name:"docProps/app.xml",data:te(app)}];
if(wm)files.push({name:"word/footer1.xml",data:te(footerXml())});
files=files.concat(MEDIA);
var bytes=zip(files);
var p=await W.dg.save({defaultPath:title+".docx",
filters:[{name:"Word 文件",extensions:["docx"]}]});
if(!p)return;
await W.iv("write_b64",{path:p,data:b64(bytes)});
W.pushRec(p);
W.toast("已匯出 Word："+Math.round(bytes.length/1024)+" KB，"+MEDIA.length+" 張圖片","ok");
}catch(e){W.toast("Word 匯出失敗："+e.message,"err");}};
var box=null;
$$("#pn-t1 button").forEach(function(b){
var t=(b.textContent||"").trim();
if(t==="A"||t==="B")box=b;});
if(box){
box.innerHTML='<svg class="ic" viewBox="0 0 24 24" fill="none">'+
'<rect x="2.5" y="4" width="19" height="16" rx="3.5" stroke="currentColor" stroke-width="2"/>'+
'<path d="M9 8.2v7.6M9 8.2h3.4a1.9 1.9 0 0 1 0 3.8H9m0 0h3.9a1.9 1.9 0 0 1 0 3.8H9" '+
'stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
box.title="把選取的字框起來";
box.setAttribute("aria-label","加框");}
W.KY.push(["匯出 Word .docx（含页脚浮水印）","檔案分頁 → 匯出 → Word .docx"]);
})();
