/* InkWord import · 完成代碼 #120 */
(function(){
if(!window.IW||!window.IW.N)return;
var W=window.IW,esc=W.esc,ic=W.ic,C=W.C,iv=W.iv,dg=W.dg;
window.__iwImport=1;
function b64u8(b){var s=atob(b),u=new Uint8Array(s.length);
for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
function u8str(u){try{return new TextDecoder("utf-8").decode(u);}
catch(e){return lat1(u);}}
function lat1(u){var s="";
for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return s;}
function inflateRaw(d){
var pos=0,bb=0,bc=0,out=[],oi=0;
function bits(n){while(bc<n){if(pos>=d.length)throw new Error("eof");
bb|=d[pos++]<<bc;bc+=8;}
var v=bb&((1<<n)-1);bb>>>=n;bc-=n;return v;}
function tree(ls){var mx=0,i;
for(i=0;i<ls.length;i++)if(ls[i]>mx)mx=ls[i];
var ct=new Array(mx+1).fill(0);
for(i=0;i<ls.length;i++)ct[ls[i]]++;
ct[0]=0;
var of=new Array(mx+2).fill(0);
for(i=1;i<=mx;i++)of[i+1]=of[i]+ct[i];
var sy=new Array(ls.length).fill(0);
for(i=0;i<ls.length;i++)if(ls[i])sy[of[ls[i]]++]=i;
return{ct:ct,sy:sy,mx:mx};}
function dec(t){var code=0,first=0,idx=0;
for(var len=1;len<=t.mx;len++){code|=bits(1);
var c=t.ct[len];
if(code-first<c)return t.sy[idx+(code-first)];
idx+=c;first=(first+c)<<1;code<<=1;}
throw new Error("code");}
var LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
var LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
var DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
var DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
var fl,fd;
(function(){var ls=new Array(288),i;
for(i=0;i<144;i++)ls[i]=8;
for(;i<256;i++)ls[i]=9;
for(;i<280;i++)ls[i]=7;
for(;i<288;i++)ls[i]=8;
fl=tree(ls);
var ds=new Array(30);
for(i=0;i<30;i++)ds[i]=5;
fd=tree(ds);})();
for(;;){
var last=bits(1),type=bits(2);
if(type===0){bb=0;bc=0;
if(pos+4>d.length)throw new Error("eof");
var len=d[pos]|(d[pos+1]<<8);pos+=4;
for(var k=0;k<len;k++)out[oi++]=d[pos++];}
else{var lt,dt;
if(type===1){lt=fl;dt=fd;}
else if(type===2){
var hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4;
var ord=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
var cl=new Array(19).fill(0);
for(var q=0;q<hc;q++)cl[ord[q]]=bits(3);
var ct=tree(cl),ls=new Array(hl+hd),n=0;
while(n<hl+hd){var sym=dec(ct);
if(sym<16)ls[n++]=sym;
else if(sym===16){var pv=ls[n-1],r=3+bits(2);while(r--)ls[n++]=pv;}
else if(sym===17){var r2=3+bits(3);while(r2--)ls[n++]=0;}
else{var r3=11+bits(7);while(r3--)ls[n++]=0;}}
lt=tree(ls.slice(0,hl));dt=tree(ls.slice(hl));}
else throw new Error("block");
for(;;){var s2=dec(lt);
if(s2<256)out[oi++]=s2;
else if(s2===256)break;
else{s2-=257;
if(s2>=LB.length)throw new Error("len");
var ln=LB[s2]+bits(LE[s2]),ds2=dec(dt);
var dist=DB[ds2]+bits(DE[ds2]);
for(var c2=0;c2<ln;c2++){out[oi]=out[oi-dist];oi++;}}}}
if(last)break;}
return new Uint8Array(out);}
function inflateZlib(u){
if(u.length>2&&(u[0]&15)===8)return inflateRaw(u.subarray(2));
return inflateRaw(u);}
function zipFiles(u){
var dv=new DataView(u.buffer,u.byteOffset,u.byteLength);
var i=u.length-22;
while(i>=0&&dv.getUint32(i,true)!==0x06054b50)i--;
if(i<0)throw new Error("不是有效的 docx");
var n=dv.getUint16(i+10,true),p=dv.getUint32(i+16,true),map={};
for(var k=0;k<n;k++){
if(dv.getUint32(p,true)!==0x02014b50)break;
var meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true);
var nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);
var lo=dv.getUint32(p+42,true);
var name=u8str(u.subarray(p+46,p+46+nl));
var lnl=dv.getUint16(lo+26,true),lel=dv.getUint16(lo+28,true);
var st=lo+30+lnl+lel;
map[name]={m:meth,d:u.subarray(st,st+cs)};
p+=46+nl+el+cl;}
return{get:function(nm){var f=map[nm];if(!f)return null;
return f.m===0?f.d:inflateRaw(f.d);}};}
function docxToHtml(u){
var z=zipFiles(u),doc=z.get("word/document.xml");
if(!doc)throw new Error("docx 內找不到 word/document.xml");
var xml=new DOMParser().parseFromString(u8str(doc),"application/xml");
if(xml.getElementsByTagName("parsererror").length)throw new Error("XML 解析失敗");
function kids(el,name){var r=[];
for(var i=0;i<el.children.length;i++)
if(el.children[i].localName===name)r.push(el.children[i]);
return r;}
function deep(el,name){return Array.prototype.filter.call(
el.getElementsByTagName("*"),function(x){return x.localName===name;});}
function runHtml(r){var t="";
for(var i=0;i<r.childNodes.length;i++){var c=r.childNodes[i];
if(c.localName==="t")t+=c.textContent;
else if(c.localName==="tab")t+="\u2003";
else if(c.localName==="br")t+="<br>";}
if(!t)return "";
var rp=kids(r,"rPr")[0];
if(rp){
if(kids(rp,"b").length)t="<b>"+t+"</b>";
if(kids(rp,"i").length)t="<i>"+t+"</i>";
if(kids(rp,"u").length)t="<u>"+t+"</u>";
if(kids(rp,"strike").length)t="<s>"+t+"</s>";}
return t;}
function paraHtml(p){var h="",rs=deep(p,"r");
for(var i=0;i<rs.length;i++)h+=runHtml(rs[i]);
if(!h.trim())h="<br>";
var pp=kids(p,"pPr")[0],tag="p";
if(pp){var ps=kids(pp,"pStyle")[0];
var v=ps?(ps.getAttribute("w:val")||ps.getAttribute("val")||""):"";
if(/Heading1|Title/i.test(v))tag="h1";
else if(/Heading2/i.test(v))tag="h2";
else if(/Heading3/i.test(v))tag="h3";
if(kids(pp,"numPr").length)tag="li";}
return{tag:tag,html:h};}
var body=deep(xml,"body")[0];
if(!body)throw new Error("docx 沒有 body");
var out="",open=false;
for(var i2=0;i2<body.children.length;i2++){
var el=body.children[i2];
if(el.localName==="p"){var r2=paraHtml(el);
if(r2.tag==="li"){if(!open){out+="<ul>";open=true;}
out+="<li>"+r2.html+"</li>";}
else{if(open){out+="</ul>";open=false;}
out+="<"+r2.tag+">"+r2.html+"</"+r2.tag+">";}}
else if(el.localName==="tbl"){
if(open){out+="</ul>";open=false;}
out+='<table class="hd zb">';
var rows=kids(el,"tr");
for(var r3=0;r3<rows.length;r3++){
out+="<tr>";
var cells=kids(rows[r3],"tc");
for(var c3=0;c3<cells.length;c3++){
var ps2=kids(cells[c3],"p"),t2="";
for(var p2=0;p2<ps2.length;p2++)
t2+=paraHtml(ps2[p2]).html+(p2<ps2.length-1?"<br>":"");
out+="<td>"+(t2||"<br>")+"</td>";}
out+="</tr>";}
out+="</table>";}}
if(open)out+="</ul>";
return out||"<p><br></p>";}
function pdfStrings(t){
var out="",line="";
var re=/\((?:\\.|[^\\()])*\)|<[0-9A-Fa-f\s]+>|TJ|Tj|Td|TD|T\*|ET|BT/g,m;
while((m=re.exec(t))){
var tok=m[0];
if(tok==="BT"){line="";continue;}
if(tok==="ET"||tok==="Td"||tok==="TD"||tok==="T*"){
if(line.trim()){out+=line+"\n";line="";}continue;}
if(tok==="Tj"||tok==="TJ")continue;
if(tok.charAt(0)==="<"){
var hx=tok.replace(/[<>\s]/g,""),s="";
for(var i=0;i+4<=hx.length;i+=4){
var cc=parseInt(hx.substr(i,4),16);
if(!isNaN(cc)&&cc>31)s+=String.fromCharCode(cc);}
line+=s;continue;}
line+=tok.slice(1,-1)
.replace(/\\([nrtbf()\\])/g,function(_,c){
return{n:"\n",r:"\r",t:"\t",b:"",f:"","(":"(",")":")","\\":"\\"}[c]||c;})
.replace(/\\([0-7]{1,3})/g,function(_,o){
return String.fromCharCode(parseInt(o,8));});}
if(line.trim())out+=line+"\n";
return out;}
function pdfToHtml(u){
var s=lat1(u),res="",re=/stream\r?\n/g,m,count=0;
while((m=re.exec(s))){
var st=m.index+m[0].length,en=s.indexOf("endstream",st);
if(en<0)continue;
var raw=u.subarray(st,en),txt;
try{txt=lat1(inflateZlib(raw));}catch(e){txt=lat1(raw);}
if(txt.indexOf("BT")<0)continue;
var got=pdfStrings(txt);
if(got.trim()){res+=got;count++;}
if(count>400)break;}
if(!res.trim())throw new Error("找不到文字層（可能是掃描檔）");
var lines=res.split(/\n+/),html="",bad=0,tot=0;
for(var i=0;i<lines.length;i++){
var L=lines[i].replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,"").trim();
if(!L)continue;
tot++;
if(L.replace(/[\u0020-\u007e\u00a0-\uffff]/g,"").length>L.length*0.4)bad++;
html+="<p>"+esc(L)+"</p>";}
if(tot&&bad/tot>0.5)throw new Error("此 PDF 用內嵌字型編碼，擷取結果不可讀");
return html;}
function importFile(){
dg.open({multiple:false,filters:[{name:"可匯入文件",
extensions:["docx","pdf","html","htm","txt","md"]}]})
.then(function(p){
if(!p)return;
var ext=(p.split(".").pop()||"").toLowerCase();
var base=p.split("/").pop().replace(/\.[^.]+$/,"");
if(ext!=="docx"&&ext!=="pdf"){
iv("read_text",{path:p}).then(function(s){
var html;
if(/^(txt|md)$/i.test(ext))html="<p>"+esc(s).replace(/\n/g,"<br>")+"</p>";
else{var m=s.match(/<body[^>]*>([\s\S]*?)<\/body>/i);html=m?m[1]:s;}
W.loadDoc(html,base,null);W.pushRec(p);W.closeHome();
W.toast("已開啟 "+base,"ok");});
return;}
W.toast("正在解析 "+ext.toUpperCase()+"…","ok");
iv("read_b64",{path:p}).then(function(b64){
var u=b64u8(b64),html;
try{html=ext==="docx"?docxToHtml(u):pdfToHtml(u);}
catch(e){W.toast("匯入失敗："+e.message,"err");return;}
W.loadDoc(html,base,null);W.pushRec(p);W.closeHome();
W.toast("已匯入 "+ext.toUpperCase()+"："+base,"ok");})
.catch(function(e){W.toast("讀取失敗："+e,"err");});})
.catch(function(e){W.toast("開啟失敗："+e,"err");});}
C.import=importFile;
W.addTitle("import","匯入","folder");
W.addInsert('<button class="b hot" data-c="import">'+ic("folder")+"匯入 Word / PDF</button>");
var qk=document.querySelector("#hm .pane[data-p='1'] .qk");
if(qk)qk.insertAdjacentHTML("afterbegin",
'<button class="ck" data-c="import">'+ic("folder")+"匯入 Word / PDF</button>");
document.addEventListener("keydown",function(e){
if((e.ctrlKey||e.metaKey)&&e.altKey&&e.key.toLowerCase()==="i"){
e.preventDefault();e.stopPropagation();importFile();}},true);
W.KY.push(["匯入 Word / PDF","Ctrl+Alt+I"]);
})();
