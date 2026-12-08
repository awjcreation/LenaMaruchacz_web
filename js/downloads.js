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
async function bio(path){
 const r=await fetch(path);if(!r.ok)throw Error(path);
 return biographyText(new DOMParser().parseFromString(await r.text(),'text/html'));
}
function save(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-bio-txt]');if(!b)return;
 const lang=document.documentElement.lang;
 const names={pl:'Lena-Maruchacz-biografia-PL.txt',fr:'Lena-Maruchacz-biographie-FR.txt',en:'Lena-Maruchacz-biography-EN.txt'};
 try{save(new Blob([biographyText(document)],{type:'text/plain;charset=utf-8'}),names[lang]||names.en);}
 catch(err){alert(({pl:'Nie udało się pobrać biografii.',fr:'Impossible de télécharger la biographie.',en:'Unable to download the biography.'})[lang]||'Unable to download the biography.');}
});
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-zip]');if(!b||b.disabled)return;b.disabled=true;try{const photos=b.dataset.zip==='photos';const entries=photos?[
 ['Lena-Maruchacz-01.jpg','assets/hero.jpg'],
 ['Lena-Maruchacz-02.jpg','assets/concert.jpg']
 ]:[
 ['Lena-Maruchacz-biografia-PL.txt','index.html'],
 ['Lena-Maruchacz-biography-EN.txt','en.html'],
 ['Lena-Maruchacz-biographie-FR.txt','fr.html']
 ];
 const load=photos?get:bio;
 const files=await Promise.all(entries.map(async ([name,path])=>[name,await load(path)]));files.push(['LICENSE.txt',enc.encode("WARUNKI WYKORZYSTANIA / TERMS OF USE\n\nPL\nMateriały udostępniane są nieodpłatnie do celów prasowych i promocji wydarzeń z udziałem artystki, z zachowaniem oznaczenia autorstwa. Wykorzystanie w innych celach wymaga uprzedniej zgody właścicieli praw autorskich.\nAutorzy zdjęć: informacje o autorstwie należy uzyskać przed publikacją pod adresem kontakt@lenamaruchacz.com.\n\nEN\nMaterials are provided free of charge for press coverage and the promotion of events featuring the artist, with appropriate credit. Any other use requires prior permission from the copyright holders.\nPhoto credits: please obtain the photographers’ names before publication from contact@lenamaruchacz.com.\n")]);save(zip(files),photos?'Lena-Maruchacz-photos.zip':'Lena-Maruchacz-biography.zip');}catch(e){alert(({pl:'Nie udało się pobrać pakietu. Spróbuj ponownie.',fr:'Impossible de télécharger le dossier. Veuillez réessayer.',en:'Unable to download the package. Please try again.'})[document.documentElement.lang]||'Unable to download the package. Please try again.');}finally{b.disabled=false;}});
})();