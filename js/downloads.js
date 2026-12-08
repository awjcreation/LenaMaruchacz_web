(() => {
const enc = new TextEncoder();
// Precompute the CRC-32 lookup table once for all files.
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);return n>>>0;});
function crc(a){let c=0xffffffff;for(const b of a)c=(c>>>8)^crcTable[(c^b)&255];return (c^0xffffffff)>>>0;}
function zip(files){const chunks=[],central=[];let offset=0,size=0;for(const [name,data] of files){const n=enc.encode(name), h=new Uint8Array(30+n.length),v=new DataView(h.buffer),sum=crc(data);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);h.set(n,30);const d=new Uint8Array(46+n.length),w=new DataView(d.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,33,true);w.setUint32(16,sum,true);w.setUint32(20,data.length,true);w.setUint32(24,data.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);d.set(n,46);chunks.push(h,data);central.push(d);offset+=h.length+data.length;size+=d.length;}const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);return new Blob([...chunks,...central,end],{type:'application/zip'});}
async function get(path){const r=await fetch(path);if(!r.ok)throw Error(path);return new Uint8Array(await r.arrayBuffer());}
function biographyText(doc){
 const copy=doc.querySelector('#biography .biography-copy');
 if(!copy)throw Error('Biography missing');
 const paragraphs=Array.from(copy.querySelectorAll('p')).filter(n=>!n.closest('figure,.biography-related')&&!n.querySelector('a[href="#concerts"]')).flatMap(n=>{
  const parts=n.matches('.biography-education')?Array.from(n.children):[n];
  return parts.map(part=>{
   const clone=part.cloneNode(true);
   clone.querySelectorAll('a[href="#recording-lrKtxJTXiU8"]').forEach(a=>a.remove());
   clone.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));
   return clone.textContent.trim();
  });
 }).filter(Boolean);
 return enc.encode('Lena Izabela Maruchacz\n\n'+paragraphs.join('\n\n')+'\n');
}
function save(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}

const languages={
 pl:{page:'index.html',bio:'Biografia',ach:'Lista osiągnięć',concert:'Lista występów',contact:'Kontakt',terms:'Warunki wykorzystania',credits:'Autorzy zdjęć: przed publikacją prosimy o uzyskanie informacji o autorstwie pod adresem ',error:'Nie udało się przygotować materiałów. Spróbuj ponownie.',names:['biografia','osiagniecia','wystepy','kontakt','warunki-wykorzystania','zdjecia']},
 fr:{page:'fr.html',bio:'Biographie',ach:'Liste des distinctions',concert:'Liste des prestations',contact:'Contact',terms:'Conditions d’utilisation',credits:'Crédits photos : avant publication, veuillez demander les noms des photographes à ',error:'Impossible de préparer les documents. Veuillez réessayer.',names:['biographie','distinctions','prestations','contact','conditions-utilisation','photos']},
 en:{page:'en.html',bio:'Biography',ach:'List of achievements',concert:'List of performances',contact:'Contact',terms:'Terms of use',credits:'Photo credits: before publication, please obtain the photographers’ names from ',error:'Unable to prepare the materials. Please try again.',names:['biography','achievements','performances','contact','terms-of-use','photos']}
};
const normalize=lang=>Object.hasOwn(languages,lang)?lang:'pl';
const clean=s=>s.replace(/\s+/g,' ').trim();
const decode=a=>new TextDecoder().decode(a);
const filename=(lang,kind)=>'Lena-Maruchacz-'+languages[lang].names[['bio','ach','concert'].indexOf(kind)]+'-'+lang.toUpperCase();
async function html(path){
 const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error(path);
 return new DOMParser().parseFromString(await r.text(),'text/html');
}
function sourcePage(lang){return document.documentElement.lang===lang?Promise.resolve(document):html(languages[lang].page);}
function block(n){
 const value=clean(n.textContent);
 const links=Array.from(n.querySelectorAll('a[href]'),a=>({label:clean(a.textContent),url:a.getAttribute('href')})).filter(a=>/^https?:\/\//i.test(a.url));
 return {text:value,links,link:links.length===1?links[0].url:null,style:n.matches('h2')?'section':n.matches('h3')?'heading':n.matches('.meta')?'meta':'body'};
}
function listBlocks(root,kind){
 return Array.from(root.children).flatMap((n,index)=>n.matches('article')?[...Array.from(n.children,(child,i)=>{
  const b=block(child);
  return {...b,entry:index,pdfStyle:kind==='ach'&&i===0&&b.style==='meta'?'kicker':child.matches('p')&&child.children.length===1&&child.firstElementChild.matches('a[href]')&&b.links.length===1?'source':b.style};
 }),{text:'',style:'space'}]:[block(n)]).filter(n=>n.text||n.style==='space');
}
function biographyLayout(doc){
 const section=doc.querySelector('#biography'),copy=section.querySelector('.biography-copy');
 const caption=copy.querySelector('.biography-concert figcaption')?.cloneNode(true);
 caption?.querySelectorAll('br').forEach(n=>n.replaceWith(' · '));
 const text=selector=>clean(copy.querySelector(selector)?.textContent||'');
 return {
  portrait:section.querySelector('.biography-portrait')?.getAttribute('src'),
  concert:copy.querySelector('.biography-concert img')?.getAttribute('src'),
  caption:clean(caption?.textContent||''),
  educationCount:copy.querySelector('.biography-education')?.children.length||0,
  personal:text('.biography-personal'),
  premiere:[text('.biography-kicker'),text('.biography-work-title'),text('.biography-composer'),text('.biography-premiere-meta')],
  email:doc.querySelector('#contact a[href^="mailto:"]')?.textContent.trim()||''
 };
}
async function material(lang,kind){
 const l=languages[lang];
 if(kind==='bio'){
  const source=await sourcePage(lang),text=decode(biographyText(source)).replace(/^Lena Izabela Maruchacz\s*/,'').trim();
  return {kind,lang,title:l.bio,note:'',layout:biographyLayout(source),blocks:text.split(/\n\s*\n/).flatMap(t=>[{text:t,style:'body'},{text:'',style:'space'}])};
 }
 if(kind==='ach'){
  const doc=await html('achievements-'+lang+'.html'),root=doc.querySelector('main > div');
  if(!root)throw Error('Missing achievements');
  return {kind,lang,title:clean(doc.querySelector('h1').textContent),note:clean(doc.querySelector('header > p:nth-of-type(2)').textContent),blocks:listBlocks(root,kind)};
 }
 if(kind==='concert'){
  const api=window.LenaConcertArchive;if(!api)throw Error('Concert archive unavailable');
  const root=document.createElement('div');await api.buildList(root,lang);
  return {kind,lang,title:api.labels[lang][0],note:api.labels[lang][1],blocks:listBlocks(root,kind)};
 }
 throw Error('Unknown material');
}
function txt(data){
 return enc.encode(['LENA MARUCHACZ',data.title,data.note,'',...data.blocks.map(b=>b.links?.length?b.text+' — '+b.links.map(a=>a.url).join(' | '):b.text)].filter((v,i)=>i!==2||v).join('\n').trim()+'\n');
}
let pdfResources;
function loadScript(url){
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=url;s.async=true;s.onload=resolve;s.onerror=()=>{s.remove();reject(Error(url));};document.head.append(s);
 });
}
async function pdfDeps(){
 if(!pdfResources)pdfResources=(async()=>{
  if(!window.jspdf?.jsPDF)await loadScript('vendor/jspdf-4.2.1.umd.min.js');
  const font=await get('vendor/NotoSans-Regular.ttf');
  let binary='';for(let i=0;i<font.length;i+=8192)binary+=String.fromCharCode(...font.subarray(i,i+8192));
  if(!window.jspdf?.jsPDF)throw Error('PDF library unavailable');
  return {PDF:window.jspdf.jsPDF,font:btoa(binary)};
 })().catch(err=>{pdfResources=null;throw err;});
 return pdfResources;
}
/* Shared A4 editorial system for standalone PDFs and language-specific EPKs.
 * All translated content stays in the source HTML/data. Unicode text remains
 * selectable; only the photographs are raster images. */
async function pdf(data){
 const {PDF,font}=await pdfDeps(),doc=new PDF({unit:'mm',format:'a4',compress:true});
 doc.addFileToVFS('NotoSans-Regular.ttf',font);
 doc.addFont('NotoSans-Regular.ttf','NotoSans','normal');
 doc.setProperties({title:'Lena Maruchacz — '+data.title,author:'Lena Maruchacz',subject:data.title,creator:'lenamaruchacz.com'});
 const W=210,H=297,x=19,w=W-2*x,bottom=276,top=29;
 const C={ink:[23,22,20],gold:[128,99,68],line:[178,152,114],pale:[224,215,201],paper:[245,242,237],white:[255,255,255],champagne:[216,185,142]};
 const styles={
  title:{size:20,line:9,color:C.ink},section:{size:14,line:7,color:C.gold},
  heading:{size:12,line:5.7,color:C.ink},kicker:{size:10,line:4.7,color:C.gold},
  meta:{size:9.2,line:4.5,color:C.gold},body:{size:10.4,line:5.15,color:C.ink},
  source:{size:8.7,line:4.3,color:C.gold},caption:{size:8.5,line:4.2,color:C.gold},
  quote:{size:11.2,line:5.6,color:C.gold},note:{size:9.2,line:4.7,color:C.gold},
  panelKicker:{size:9.5,line:4.7,color:C.champagne},panelTitle:{size:18,line:8,color:C.paper,font:'times',face:'italic'},
  panelComposer:{size:10,line:5,color:C.champagne},panelBody:{size:10.2,line:5.15,color:C.paper}
 };
 let y=top;
 function rule(a,b,yy,color=C.line,width=.25){
  doc.setDrawColor(...color);doc.setLineWidth(width);doc.line(a,yy,b,yy);
 }
 function use(st){
  doc.setFont(st.font||'NotoSans',st.face||'normal');doc.setFontSize(st.size);doc.setTextColor(...st.color);
 }
 function prep(value,style='body',width=w,link=null){
  const st=styles[style]||styles.body;
  use(st);
  const lines=doc.splitTextToSize(value,width);
  return {st,lines,height:lines.length*st.line,link,width};
 }
 function header(first){
  if(first){
   doc.setFont('times','normal');doc.setFontSize(31);doc.setTextColor(...C.ink);
   doc.text('Lena Maruchacz',x,27);
   rule(x,x+w,33,C.line,.45);
   y=39;
   write(data.title,'title',{after:3});
   if(data.note)write(data.note,'note',{after:5});
  }else{
   doc.setFont('times','normal');doc.setFontSize(15);doc.setTextColor(...C.ink);
   doc.text('Lena Maruchacz',x,16);
   use(styles.caption);doc.text(data.title,W-x,16,{align:'right'});
   rule(x,x+w,21,C.line,.3);y=top;
  }
 }
 function next(){doc.addPage();header(false);}
 function ensure(h){if(y+h>bottom&&y>top+.1)next();}
 function paint(b,left=x,after=0,allowBreak=true){
  for(const line of b.lines){
   if(allowBreak&&y+b.st.line>bottom)next();
   use(b.st);
   const baseline=y+b.st.line*.79;
   doc.text(line,left,baseline);
   if(b.link)doc.link(left,y,Math.min(b.width,doc.getTextWidth(line)),b.st.line,{url:b.link});
   y+=b.st.line;
  }
  y+=after;
 }
 function write(value,style='body',{left=x,width=w,after=0,link=null,keep=true}={}){
  if(!value)return;
  const b=prep(value,style,width,link);
  if(keep)ensure(Math.min(b.height,b.st.line*2));
  paint(b,left,after);
 }
 function blockPlans(b){
  const list=[prep(b.text,b.pdfStyle||b.style,w,b.link)];
  if(b.links?.length>1)for(const a of b.links)list.push(prep(a.label,'source',w,a.url));
  return list;
 }
 function renderList(){
  const groups=[];
  for(const b of data.blocks){
   if(b.style==='space'||!b.text)continue;
   if(b.entry!==undefined&&groups.at(-1)?.entry===b.entry)groups.at(-1).blocks.push(b);
   else groups.push({entry:b.entry,section:b.style==='section',blocks:[b]});
  }
  for(const g of groups)g.plans=g.blocks.flatMap(blockPlans);
  const entryHeight=g=>g.plans.reduce((sum,b)=>sum+b.height+1,0)+3;
  for(let i=0;i<groups.length;i++){
   const g=groups[i],h=entryHeight(g);
   if(g.section){
    const following=groups[i+1];
    ensure(h+5+(following?Math.min(entryHeight(following),bottom-top-h-5):0));
    if(i>0&&y>top+.1)y+=3;
    for(const b of g.plans)paint(b,x,1);
    rule(x,x+w,y,C.line,.3);y+=4;
    continue;
   }
   if(h<=bottom-top)ensure(h);
   for(const b of g.plans)paint(b,x,1);
   if(i+1<groups.length&&!groups[i+1].section&&y+3<=bottom){rule(x,x+w,y+.5,C.pale,.18);y+=3;}
  }
 }
 async function picture(path){
  if(!path)return null;
  try{
   const bytes=await jpegPhoto(path),info=doc.getImageProperties(bytes);
   if(!(info.width>0&&info.height>0))throw Error('Invalid photograph size');
   return {bytes,width:info.width,height:info.height};
  }catch(err){console.warn('PDF photograph unavailable',path,err);return null;}
 }
 function fitImage(im,maxW,maxH){
  const scale=Math.min(maxW/im.width,maxH/im.height);
  return {width:im.width*scale,height:im.height*scale};
 }
 function image(im,left,yy,size){
  doc.addImage(im.bytes,'JPEG',left,yy,size.width,size.height,undefined,'FAST');
 }
 function premiere(values){
  const inner=9,pw=w-inner*2;
  const panelStyles=['panelKicker','panelTitle','panelComposer','panelComposer','panelBody','panelBody'];
  const spaces=[1.5,1.5,5,4,3,0];
  const plans=values.map((value,i)=>prep(value,panelStyles[i],pw));
  const boxH=inner*2+plans.reduce((sum,b,i)=>sum+b.height+spaces[i],0);
  if(boxH>bottom-top){
   values.forEach((value,i)=>write(value,['kicker','section','meta','meta','body','body'][i],{after:2}));return;
  }
  ensure(boxH+5);
  doc.setFillColor(...C.ink);doc.rect(x,y,w,boxH,'F');
  doc.setFillColor(...C.champagne);doc.rect(x,y,1,boxH,'F');
  y+=inner;
  plans.forEach((b,i)=>paint(b,x+inner,spaces[i],false));
  y+=inner+5;
 }
 async function renderBio(){
  const l=data.layout||{},items=data.blocks.filter(b=>b.text).map(b=>clean(b.text));
  const [portrait,concert]=await Promise.all([picture(l.portrait),picture(l.concert)]);
  let i=0;
  if(portrait&&l.educationCount>0){
   const ps=fitImage(portrait,52,68),startY=y;
   image(portrait,W-x-ps.width,startY,ps);
   const textWidth=w-ps.width-9;
   for(;i<Math.min(l.educationCount,items.length);i++)write(items[i],'body',{width:textWidth,after:3});
   y=Math.max(y,startY+ps.height)+4;
  }
  for(;i<items.length;i++){
   const value=items[i];
   if(l.premiere?.length===4&&l.premiere.every((part,j)=>part&&items[i+j]===part)&&items[i+4]&&items[i+5]){
    premiere(items.slice(i,i+6));i+=5;continue;
   }
   if(value===l.personal){
    const q=prep(value,'quote',w-14);
    ensure(q.height+5);
    doc.setDrawColor(...C.line);doc.setLineWidth(.65);doc.line(x+3,y,x+3,y+q.height);
    paint(q,x+9,4);
    if(concert){
     const size=fitImage(concert,w,73),caption=l.caption?prep(l.caption,'caption',size.width):null;
     ensure(size.height+(caption?caption.height+3:0)+5);
     const left=x+(w-size.width)/2;
     image(concert,left,y,size);y+=size.height+2;
     if(caption)paint(caption,left,3);
     y+=3;
    }
    continue;
   }
   write(value,'body',{after:3});
  }
  if((portrait||concert)&&l.email){
   y+=3;write(languages[data.lang].credits+l.email+'.','caption',{after:0});
  }
 }
 header(true);
 if(data.kind==='bio')await renderBio();else renderList();
 const pages=doc.getNumberOfPages();
 for(let n=1;n<=pages;n++){
  doc.setPage(n);rule(x,x+w,282,C.line,.25);
  use(styles.caption);doc.text('lenamaruchacz.com',x,288);
  doc.link(x,284,doc.getTextWidth('lenamaruchacz.com'),5,{url:'https://lenamaruchacz.com'});
  doc.text(n+' / '+pages,W-x,288,{align:'right'});
 }
 return new Uint8Array(doc.output('arraybuffer'));
}
const photoEntries=[['Lena-Maruchacz-01.jpg','assets/hero.jpg'],['Lena-Maruchacz-02.jpg','assets/concert.jpg']];

const isJpeg=a=>a.length>3&&a[0]===255&&a[1]===216&&a[2]===255;
async function jpegPhoto(path){
 const data=await get(path);
 if(isJpeg(data))return data;
 // The current website assets have .jpg names but contain WebP bytes.
 // Preserve the images and their dimensions; export genuine JPEG for press use.
 const webp=data.length>12&&String.fromCharCode(...data.slice(0,4))==='RIFF'&&String.fromCharCode(...data.slice(8,12))==='WEBP';
 const blob=new Blob([data],{type:webp?'image/webp':'application/octet-stream'});
 let bitmap,url;
 try{
  if(typeof createImageBitmap==='function'){
   try{bitmap=await createImageBitmap(blob);}catch(err){}
  }
  if(!bitmap){
   url=URL.createObjectURL(blob);
   bitmap=await new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Photo decode failed: '+path));image.src=url;
   });
  }
  const canvas=document.createElement('canvas');
  canvas.width=bitmap.naturalWidth||bitmap.width;canvas.height=bitmap.naturalHeight||bitmap.height;
  const ctx=canvas.getContext('2d');if(!ctx||!canvas.width||!canvas.height)throw Error('Photo canvas unavailable');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0);
  const output=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('JPEG export failed')),'image/jpeg',.95));
  const result=new Uint8Array(await output.arrayBuffer());
  if(!isJpeg(result))throw Error('Invalid JPEG export');
  return result;
 }finally{if(bitmap?.close)bitmap.close();if(url)URL.revokeObjectURL(url);}
}

async function details(lang){
 const l=languages[lang],d=await sourcePage(lang);
 const email=d.querySelector('#contact a[href^="mailto:"]')?.textContent.trim();
 const phone=d.querySelector('#contact a[href^="tel:"]')?.textContent.trim();
 const terms=d.querySelector('#downloads .usage-terms')?.textContent.replace(/^\*\s*/,'').trim();
 if(!email||!terms)throw Error('Missing contact or usage terms');
 return {contact:enc.encode(['LENA MARUCHACZ',l.contact,email,phone,'https://lenamaruchacz.com'].filter(Boolean).join('\n')+'\n'),terms:enc.encode(l.terms+'\n\n'+terms+'\n\n'+l.credits+email+'.\n')};
}
async function photos(){
 const [docs,p]=await Promise.all([Promise.all(['pl','fr','en'].map(details)),Promise.all(photoEntries.map(async ([name,path])=>[name,await jpegPhoto(path)]))]);
 return [...p,['LICENSE.txt',enc.encode(docs.map(d=>decode(d.terms)).join('\n\n---\n\n'))]];
}
async function packageFiles(lang){
 const l=languages[lang];
 const [materials,d,pictures]=await Promise.all([Promise.all(['bio','ach','concert'].map(k=>material(lang,k))),details(lang),Promise.all(photoEntries.map(async ([name,path])=>[name,await jpegPhoto(path)]))]);
 const files=[];
 for(const [i,kind] of ['bio','ach','concert'].entries()){
  const data=materials[i],name=l.names[i]+'/'+filename(lang,kind);
  files.push([name+'.txt',txt(data)],[name+'.pdf',await pdf(data)]);
 }
 for(const [name,data] of pictures)files.push([l.names[5]+'/'+name,data]);
 files.push([l.names[3]+'.txt',d.contact],[l.names[4]+'.txt',d.terms]);
 return files;
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-epk],button[data-material],button[data-zip="photos"]');
 if(!b||b.disabled)return;
 const lang=normalize(b.dataset.epk||document.documentElement.lang);
 b.disabled=true;b.setAttribute('aria-busy','true');
 try{
  if(b.dataset.epk){save(zip(await packageFiles(lang)),'Lena-Maruchacz-EPK-'+lang.toUpperCase()+'.zip');}
  else if(b.dataset.zip==='photos'){save(zip(await photos()),'Lena-Maruchacz-photos.zip');}
  else{
   const kind=b.dataset.material,format=b.dataset.format,data=await material(lang,kind);
   const payload=format==='pdf'?await pdf(data):txt(data);
   save(new Blob([payload],{type:format==='pdf'?'application/pdf':'text/plain;charset=utf-8'}),filename(lang,kind)+'.'+format);
  }
 }catch(err){console.error(err);alert(languages[lang].error);}
 finally{b.disabled=false;b.removeAttribute('aria-busy');}
});
})();
