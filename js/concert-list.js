(() => {
"use strict";
const labels={
 pl:["Lista udokumentowanych występów","Zestawienie na podstawie aktualnego archiwum; nie jest pełną listą wszystkich występów.","Drukuj / zapisz jako PDF","Pozostałe występy","Źródło","Nie udało się wczytać listy.","Pobierz plik TXT"],
 en:["List of documented performances","Based on the current archive; not an exhaustive performance history.","Print / save as PDF","Other performances","Source","Unable to load the list.","Download TXT"],
 fr:["Liste des prestations documentées","D’après les archives actuelles ; liste non exhaustive.","Imprimer / enregistrer en PDF","Autres prestations","Source","Impossible de charger la liste.","Télécharger le fichier TXT"]
};
const locale={pl:"pl-PL",en:"en-GB",fr:"fr-FR"};
const normalize=lang=>Object.hasOwn(labels,lang)?lang:"pl";
function add(parent,tag,value,cls){
 const n=document.createElement(tag);n.textContent=value;if(cls)n.className=cls;parent.append(n);return n;
}
function fmt(s,lang){
 if(!s||s.length===4)return s||"";
 const [y,m,d]=s.split("-").map(Number);
 return new Intl.DateTimeFormat(locale[lang],{year:"numeric",month:"long",...(d?{day:"numeric"}:{}),timeZone:"UTC"}).format(new Date(Date.UTC(y,m-1,d||1)));
}
async function buildList(root,lang){
 const l=labels[lang],get=v=>typeof v==="string"?v:v?.[lang]||"";
 const response=await fetch("data/concerts.json?v=20261207-event-link-audit",{cache:"no-cache"});
 if(!response.ok)throw Error("Concert archive unavailable");
 const data=await response.json(),now=new Date();
 const today=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
 let last=null;
 for(const e of data.filter(e=>!e.date||e.date.length<10||(e.endDate||e.date)<today).sort((a,b)=>(b.date||"").localeCompare(a.date||""))){
  const year=e.date?.slice(0,4)||l[3];
  if(year!==last){add(root,"h2",year);last=year;}
  const card=add(root,"article","");
  add(card,"p",[fmt(e.date,lang),get(e.place)].filter(Boolean).join(" · "),"meta");
  add(card,"h3",get(e.title));
  if(e.kicker)add(card,"p",get(e.kicker));
  if(e.context)add(card,"p",get(e.context));
  if(e.venue)add(card,"p",get(e.venue));
  for(const r of e.repertoire||[])add(card,"p",get(r.composer)+" – "+get(r.work));
  for(const c of e.credits?.[lang]||[])add(card,"p",c);
  for(const s of [{url:e.url,label:e.urlLabel||l[4]},...(e.sources||[])]){
   if(!/^https:\/\//.test(s.url||"")||/^https:\/\/(?:[^/]+\.)?(?:bilety24\.pl|tureservaonline\.es)(?:[/:?#]|$)|^https:\/\/(?:rezerwacja|bilety|tickets|booking|ticketing)\.[^/]+(?:[/:?#]|$)/i.test(s.url||"")||["ticketing","reservation"].includes(s.kind))continue;
   const p=add(card,"p",""),a=add(p,"a",get(s.label));a.href=s.url;
  }
 }
}
function downloadText(root,lang){
 const l=labels[lang];
 const entries=Array.from(root.children,n=>{
  if(n.tagName!=="ARTICLE")return n.textContent;
  return Array.from(n.children,p=>{
   const a=p.querySelector("a[href]");return a?p.textContent+" — "+a.href:p.textContent;
  }).filter(Boolean).join("\n");
 });
 const blob=new Blob([["LENA MARUCHACZ",l[0],l[1]].join("\n")+"\n\n"+entries.join("\n\n")+"\n"],{type:"text/plain;charset=utf-8"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="Lena-Maruchacz-performances-"+lang.toUpperCase()+".txt";
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
window.LenaConcertArchive={buildList,labels};
const root=document.getElementById("list");
if(root){
 const lang=normalize(new URLSearchParams(location.search).get("lang")),l=labels[lang];
 document.documentElement.lang=lang;document.title="Lena Maruchacz – "+l[0];
 document.getElementById("list-title").textContent=l[0];
 document.getElementById("list-note").textContent=l[1];
 const print=document.getElementById("print"),txt=document.getElementById("concert-txt");
 print.textContent=l[2];print.addEventListener("click",()=>window.print());
 if(txt){txt.textContent=l[6];txt.addEventListener("click",()=>downloadText(root,lang));}
 buildList(root,lang).then(()=>{print.hidden=false;if(txt)txt.hidden=false;}).catch(()=>add(root,"p",l[5]));
}else{
 document.addEventListener("click",async e=>{
  const b=e.target.closest("button[data-concert-txt]");if(!b||b.disabled)return;
  const lang=normalize(document.documentElement.lang);b.disabled=true;
  try{const copy=document.createElement("div");await buildList(copy,lang);downloadText(copy,lang);}
  catch(err){alert(labels[lang][5]);}finally{b.disabled=false;}
 });
}
})();
