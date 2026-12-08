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
function listBlocks(root){
 return Array.from(root.children).flatMap(n=>n.matches('article')?[...Array.from(n.children,block),{text:'',style:'space'}]:[block(n)]).filter(n=>n.text||n.style==='space');
}
async function material(lang,kind){
 const l=languages[lang];
 if(kind==='bio'){
  const text=decode(biographyText(await sourcePage(lang))).replace(/^Lena Izabela Maruchacz\s*/,'').trim();
  return {title:l.bio,note:'',blocks:text.split(/\n\s*\n/).flatMap(t=>[{text:t,style:'body'},{text:'',style:'space'}])};
 }
 if(kind==='ach'){
  const doc=await html('achievements-'+lang+'.html'),root=doc.querySelector('main > div');
  if(!root)throw Error('Missing achievements');
  return {title:clean(doc.querySelector('h1').textContent),note:clean(doc.querySelector('header > p:nth-of-type(2)').textContent),blocks:listBlocks(root)};
 }
 if(kind==='concert'){
  const api=window.LenaConcertArchive;if(!api)throw Error('Concert archive unavailable');
  const root=document.createElement('div');await api.buildList(root,lang);
  return {title:api.labels[lang][0],note:api.labels[lang][1],blocks:listBlocks(root)};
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
async function pdf(data){
 const {PDF,font}=await pdfDeps(),doc=new PDF({unit:'mm',format:'a4',compress:true});
 doc.addFileToVFS('NotoSans-Regular.ttf',font);doc.addFont('NotoSans-Regular.ttf','NotoSans','normal');doc.setFont('NotoSans');
 doc.setProperties({title:'Lena Maruchacz — '+data.title,author:'Lena Maruchacz'});
 const x=19,w=172,bottom=276;let y=19;
 function top(){
  doc.setFontSize(9);doc.setTextColor(128,99,68);doc.text('LENA MARUCHACZ',x,y);y+=9;
 }
 function next(){doc.addPage();y=19;top();}
 function write(value,style='body',link=null){
  if(!value){y+=3;return;}
  const st={title:[20,9,0,[8,8,8]],section:[14,6.8,5,[128,99,68]],heading:[12,5.6,1,[8,8,8]],meta:[9,4.4,0,[128,99,68]],body:[10,5.1,0,[25,24,22]]}[style]||[10,5.1,0,[25,24,22]];
  doc.setFontSize(st[0]);doc.setTextColor(...st[3]);
  const lines=doc.splitTextToSize(value,w);
  if(y+st[2]+st[1]*Math.min(lines.length,style==='section'?3:2)>bottom){next();doc.setFontSize(st[0]);doc.setTextColor(...st[3]);}
  y+=st[2];
  for(const line of lines){
   if(y>bottom){next();doc.setFontSize(st[0]);doc.setTextColor(...st[3]);}
   doc.text(line,x,y);if(link)doc.link(x,y-st[1]+1,Math.min(w,doc.getTextWidth(line)),st[1],{url:link});y+=st[1];
  }
 }
 top();write(data.title,'title');
 doc.setDrawColor(178,152,114);doc.setLineWidth(.3);doc.line(x,y-2,x+w,y-2);y+=5;
 if(data.note){write(data.note,'meta');y+=4;}
 for(const b of data.blocks){write(b.text,b.style,b.link);if(b.links?.length>1)for(const a of b.links)write(a.label,'meta',a.url);}
 const pages=doc.getNumberOfPages();for(let n=1;n<=pages;n++){doc.setPage(n);doc.setFontSize(8);doc.setTextColor(128,99,68);doc.text(n+' / '+pages,191,286,{align:'right'});}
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
