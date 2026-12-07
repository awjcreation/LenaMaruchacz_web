/* Localised calendar sourced from data/concerts.json. */
(function(){
"use strict";
const dict={"pl":["Koncerty","Nadchodzące wydarzenia","Archiwum koncertowe","Nowe terminy koncertów pojawią się wkrótce.","Pozostałe występy","Strona wydarzenia","Informacje i bilety","Obejrzyj nagranie","Następna sekcja","Wybrane występy i trasy koncertowe","Wydarzenie w archiwum"],"en":["Concerts","Upcoming concerts","Past performances","New concert dates will be announced soon.","Other performances","Event page","Information and tickets","Watch the recording","Next section","Selected performances and concert tours","Event in the archive"],"fr":["Concerts","À venir","Archives","De nouvelles dates de concerts seront annoncées prochainement.","Autres concerts","Page de l’événement","Informations et billetterie","Voir l’enregistrement","Section suivante","Concerts et tournées – sélection","Concert dans les archives"]};
const render=function render(events,lang,dict,today){
const d=dict[lang]||dict.pl, get=v=>typeof v==="string"?v:(v&&v[lang])||"", esc=v=>String(v||"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])), safe=u=>/^https:\/\/[^ ]+$/.test(u||"")?esc(u):"", locale={pl:"pl-PL",en:"en-GB",fr:"fr-FR"}[lang]||"pl-PL", date=e=>e.date||"", future=e=>/^\d{4}-\d{2}-\d{2}$/.test(date(e))&&(e.endDate||e.date)>=today;
function dateRail(e,up){
 const a=e.date||"",b=e.endDate||"",p=a.split("-").map(Number);
 if(!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(a))return "";
 const month=(s,withYear)=>{const q=s.split("-").map(Number);if(lang==="pl"&&s.length===10&&q[1]===5)return "maja"+(withYear?" "+q[0]:"");return new Intl.DateTimeFormat(locale,{month:"short",...(withYear?{year:"numeric"}:{}),timeZone:"UTC"}).format(new Date(Date.UTC(q[0],q[1]-1,1)));};
 const shortDay=s=>lang==="pl"&&s.slice(5,7)==="05"?Number(s.slice(8))+" maja":new Intl.DateTimeFormat(locale,{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z"));
 const range=a.length===10&&/^\d{4}-\d{2}-\d{2}$/.test(b)&&a!==b,cross=range&&a.slice(0,7)!==b.slice(0,7);
 const main=a.length===4?a:a.length===7?"":range?(cross?shortDay(a)+" – "+shortDay(b):p[2]+"–"+Number(b.slice(8))):String(p[2]);
 const sub=a.length===10?(cross?(a.slice(0,4)===b.slice(0,4)?a.slice(0,4):a.slice(0,4)+"–"+b.slice(0,4)):month(a,true)):a.length===7?month(a,true):"";
 const dateMain='<time class="lm-date-main" datetime="'+esc(a)+'">'+esc(main)+'</time>',dateSub='<time datetime="'+esc(a)+'">'+esc(sub)+'</time>';
 const body=sub?(a.length===7?'<span aria-hidden="true">&nbsp;</span>':'<span>'+esc(main)+'</span>')+dateSub:dateMain;
 return '<div class="lm-date'+(a.length===4?' lm-date-partial':'')+(range?' lm-date-range':'')+(cross?' lm-date-cross-month':'')+'">'+body+(up&&e.time?'<span class="lm-hour">'+esc(e.time)+'</span>':'')+'</div>';
}
function eventTitle(e){const title=get(e.title);if(e.id==="andorra-saxfest-2027"&&title==="Andorra Sax Fest – XIII SOLO COMPETITION 2027")return '<span>Andorra Sax Fest</span><span class="lm-title-sub">XIII Solo Competition 2027</span>';return esc(title);}
function bookingOnly(u){return /^https:\/\/(?:[^/]+\.)?(?:bilety24\.pl|tureservaonline\.es)(?:[/:?#]|$)|^https:\/\/(?:rezerwacja|bilety|tickets|booking|ticketing)\.[^/]+(?:[/:?#]|$)/i.test(u||"");}
function card(e,up){
const place=get(e.place),v=get(e.venue),raw=typeof e.credits==="string"?e.credits:e.credits?.[lang],credits=(Array.isArray(raw)?raw:typeof raw==="string"?raw.split(/\s*;\s*/):[]).filter(Boolean),u=bookingOnly(e.url)?"":safe(e.url),t=safe(e.tickets||(bookingOnly(e.url)?e.url:"")),k=e.id==="andorra-saxfest-2027"?get(e.kicker).replace(/^.*? · /,""):get(e.kicker),composer=get(e.composer);
const links=(u?'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+esc(get(e.urlLabel)||d[5])+' ↗</a>':'')+(up&&t?'<a href="'+t+'" target="_blank" rel="noopener noreferrer">'+esc(d[6])+' ↗</a>':'')+(Array.isArray(e.sources)?e.sources:[]).map(s=>{const url=!s.kind||!['ticketing','reservation'].includes(s.kind)?(bookingOnly(s.url)?"":safe(s.url)):"";return url?'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(get(s.label))+' ↗</a>':"";}).join("")+(Array.isArray(e.recordings)?e.recordings:[]).map(r=>{if(!Array.isArray(r)||typeof r[0]!=="string")return "";const dest=r[0],label=esc(d[7]),detail=get(r[1]),accessible=label+(detail?" · "+esc(detail):""),attrs=' aria-label="'+accessible+'"';const external=safe(dest);if(external)return '<a href="'+external+'" target="_blank" rel="noopener noreferrer"'+attrs+'>'+label+' ↗</a>';if(/^[a-z0-9-]+$/i.test(dest)){const internal={pl:"Obejrzyj nagranie w portfolio",en:"Watch the recording in Portfolio",fr:"Voir l’enregistrement dans le portfolio"}[lang]||d[7];return '<a href="#'+esc(dest)+'"'+attrs+'>'+esc(internal)+' →</a>';}return "";}).join("");
const repertoire=(e.repertoire||[]).map(r=>'<div>'+esc(get(r.composer))+' – <em>'+esc(get(r.work))+'</em></div>').join("");
return '<article class="lm-event'+(up?' lm-upcoming':'')+'" id="event-'+esc(e.id)+'">'+dateRail(e,up)+'<div class="lm-event-body">'+(place?'<div class="lm-meta">'+esc(place)+'</div>':'')+(!up&&k?'<div class="lm-kicker">'+esc(k)+'</div>':'')+'<h4 class="lm-title'+(e.workTitle?' lm-work-title':'')+'">'+eventTitle(e)+'</h4>'+(up&&k?'<div class="lm-kicker">'+esc(k)+'</div>':'')+(composer?'<div class="lm-composer">'+esc(composer)+'</div>':'')+(get(e.context)?'<div class="lm-context">'+esc(get(e.context))+'</div>':'')+(v?'<div class="lm-venue">'+esc(v)+'</div>':'')+(repertoire?'<div class="lm-repertoire">'+repertoire+'</div>':'')+(credits.length?'<div class="lm-credits">'+credits.map(c=>'<div>'+esc(c).replace(/\bLena Maruchacz\b/g,'<strong class="lm-artist">Lena Maruchacz</strong>')+'</div>').join("")+'</div>':'')+(links?'<div class="lm-links">'+links+'</div>':'')+'</div></article>';
}
const all=events.filter(e=>e&&/^[a-z0-9-]+$/.test(e.id||"")),up=all.filter(future).sort((a,b)=>a.date.localeCompare(b.date)),past=all.filter(e=>!future(e)).sort((a,b)=>date(b).localeCompare(date(a))),years=[...new Set(past.map(e=>date(e).slice(0,4)||"other"))];
return {upcoming:up.length?up.map(e=>card(e,true)).join(""):'<p class="lm-empty">'+esc(d[3])+'</p>',archive:years.map((y,i)=>'<details class="lm-year" data-year="'+esc(y)+'"'+(i===0?' open':'')+'><summary><span>'+esc(y==="other"?d[4]:y)+'</span></summary><div class="lm-year-events">'+past.filter(e=>(date(e).slice(0,4)||"other")===y).map(e=>card(e,false)).join("")+'</div></details>').join("")};
};
function portfolioInfo(e,lang){
 const get=v=>typeof v==="string"?v:v?.[lang]||"",locale={pl:"pl-PL",en:"en-GB",fr:"fr-FR"}[lang]||"pl-PL";
 const d=e.date||"",parts=d.split("-").map(Number),date=d.length===4?d:d.length>=7?new Intl.DateTimeFormat(locale,{year:"numeric",month:"long",...(parts[2]?{day:"numeric"}:{}),timeZone:"UTC"}).format(new Date(Date.UTC(parts[0],parts[1]-1,parts[2]||1))):"";
 const context=e.context?get(e.context):get(e.title),kicker=get(e.kicker);
 const venue=[get(e.venue),get(e.place).split(",")[0]].filter(Boolean).join(", ");
 const place=[kicker,context,venue].filter(Boolean).join(" · ");
 const raw=e.credits?.[lang],credits=Array.isArray(raw)?raw:typeof raw==="string"?raw.split(/\s*;\s*/):[];
 return {date,place,credits,context,kicker,venue,url:get(e.url),urlLabel:get(e.urlLabel)};
}
function syncPortfolio(records,lang){
 const byId=new Map(records.map(e=>[e.id,e]));
 document.querySelectorAll("#portfolio .portfolio-item[data-event-id]").forEach(card=>{
  const event=byId.get(card.dataset.eventId);if(!event)return;
  const info=portfolioInfo(event,lang),date=card.querySelector(".concert-date"),place=card.querySelector(".concert-place"),performance=card.querySelector(".performance");
  if(date)date.textContent=info.date;
  if(place){
   const url=/^https:\/\/[^\s]+$/.test(info.url)?info.url:"",link=place.querySelector("a.concert-event-title");
   const value=cls=>place.querySelector("."+cls)?.textContent||"";
   if(value("concert-kicker")!==info.kicker||value("concert-event-name")!==info.context||value("concert-venue")!==info.venue||(url&&info.context?(!link||link.getAttribute("href")!==url||link.title!==info.urlLabel):!!link)){
    const nodes=[];
    const line=(cls,text)=>{const span=document.createElement("span");span.className=cls;span.textContent=text;return span;};
    if(info.kicker)nodes.push(line("concert-kicker",info.kicker));
    if(info.context){const name=line("concert-event-name",info.context);if(url){const a=document.createElement("a");a.className="concert-event-title";a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.title=info.urlLabel;a.textContent=info.context;name.replaceChildren(a);}nodes.push(name);}
    if(info.venue)nodes.push(line("concert-venue",info.venue));
    place.replaceChildren(...nodes);
   }
  }
  if(!performance)return;
  const old=Array.from(performance.querySelectorAll(".concert-credit"));
  if(old.map(x=>x.textContent.trim()).join("\n")===info.credits.join("\n"))return;
  old.forEach(x=>x.remove());info.credits.forEach(c=>{const span=document.createElement("span");span.className="concert-credit";const split=c.indexOf(" – ");let name=c;if(split>=0){const role=document.createElement("span");role.className="concert-role";role.textContent=c.slice(0,split);span.append(role,document.createTextNode(" – "));name=c.slice(split+3);}name.split("Lena Maruchacz").forEach((s,i)=>{if(i){const strong=document.createElement("strong");strong.className="lm-artist";strong.textContent="Lena Maruchacz";span.append(strong);}span.append(document.createTextNode(s));});performance.append(span);});
 });
}

/* Same event source and expiry rule as the calendar. */
const heroWords={pl:["Najbliższy koncert","Pełne kalendarium","Rozwiń zapowiedź","Zwiń zapowiedź"],en:["Next concert","Full calendar","Expand concert announcement","Collapse concert announcement"],fr:["Prochain concert","Calendrier complet","Développer l’annonce","Réduire l’annonce"]};
function setHeroDrawer(drawer,open){
 if(!drawer)return;
 drawer.classList.toggle("is-open",open);
 const button=drawer.querySelector(".hero-concert-toggle"),panel=drawer.querySelector(".hero-concert-panel"),calendar=drawer.querySelector(".hero-concert-all");
 const w=heroWords[document.documentElement.lang]||heroWords.pl;
 if(button){button.setAttribute("aria-expanded",String(open));button.setAttribute("aria-label",w[open?3:2]);}
 if(panel)panel.inert=!open;
 // The full calendar text link is available only in the expanded caption.
 if(calendar){
  if(open){calendar.setAttribute("href","#concerts");calendar.setAttribute("aria-label",w[1]);calendar.title=w[1];calendar.removeAttribute("aria-hidden");calendar.removeAttribute("tabindex");}
  else{["href","aria-label","title"].forEach(attr=>calendar.removeAttribute(attr));calendar.setAttribute("aria-hidden","true");calendar.setAttribute("tabindex","-1");}
 }
}
function nextHeroEvent(events,today){
 return events.filter(e=>e&&/^[a-z0-9-]+$/.test(e.id||"")&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")&&(e.endDate||e.date)>=today).sort((a,b)=>a.date.localeCompare(b.date))[0]||null;
}
function heroDate(event,lang){
 const locale={pl:"pl-PL",en:"en-GB",fr:"fr-FR"}[lang]||"pl-PL",format=new Intl.DateTimeFormat(locale,{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}),start=new Date(event.date+"T12:00:00Z");
 if(!event.endDate||event.endDate===event.date)return format.format(start);
 const end=new Date(event.endDate+"T12:00:00Z");
 if(event.date.slice(0,7)===event.endDate.slice(0,7)){
  return format.formatToParts(end).map(p=>p.type==="day"?Number(event.date.slice(8))+"–"+Number(event.endDate.slice(8)):p.value).join("");
 }
 return typeof format.formatRange==="function"?format.formatRange(start,end):format.format(start)+" – "+format.format(end);
}
/* Anchor both drawer states above the motto, never move the original hero. */
function positionHeroDrawer(){
 const drawer=document.querySelector(".hero-concert-drawer"),quote=document.querySelector(".hero .motto");
 if(!drawer||drawer.hidden||!quote||!drawer.offsetParent)return;
 const parent=drawer.offsetParent.getBoundingClientRect(),label=quote.getBoundingClientRect(),details=drawer.querySelector(".hero-concert-details");
 if(details){const width=Math.ceil(details.getBoundingClientRect().width)+"px";if(drawer.style.getPropertyValue("--concert-content-width")!==width)drawer.style.setProperty("--concert-content-width",width);}
 const bottom=Math.max(0,parent.bottom-label.top+37);
 drawer.style.setProperty("--concert-drawer-bottom",bottom+"px");
}
let drawerLayoutFrame=0;
function scheduleHeroDrawer(){
 if(!drawerLayoutFrame)drawerLayoutFrame=requestAnimationFrame(()=>{drawerLayoutFrame=0;positionHeroDrawer();});
}
window.addEventListener("resize",scheduleHeroDrawer,{passive:true});
window.addEventListener("lena-layout-change",scheduleHeroDrawer);
window.addEventListener("lena-refresh-reveal",scheduleHeroDrawer);
if("ResizeObserver" in window){
 const drawerObserver=new ResizeObserver(scheduleHeroDrawer);
 const quote=document.querySelector(".hero .motto"),hero=document.querySelector(".hero"),details=document.querySelector(".hero-concert-details");
 if(quote)drawerObserver.observe(quote);if(hero)drawerObserver.observe(hero);if(details)drawerObserver.observe(details);
}
if(document.fonts)document.fonts.ready.then(scheduleHeroDrawer);
function syncHeroDrawer(events,lang,today){
 const drawer=document.querySelector(".hero-concert-drawer");if(!drawer)return;
 const event=nextHeroEvent(events,today);
 if(!event){setHeroDrawer(drawer,false);drawer.hidden=true;return;}
 const w=heroWords[lang]||heroWords.pl,get=v=>typeof v==="string"?v:v?.[lang]||"";
 const heading=drawer.querySelector(".hero-concert-heading"),details=drawer.querySelector(".hero-concert-details");
 drawer.setAttribute("aria-label",w[0]);heading.textContent=w[0];
 let name=get(event.title),subtitle="";
 if(event.id==="andorra-saxfest-2027"){name="Andorra Sax Fest";subtitle="XIII Solo Competition 2027";}
 const nodes=[],add=(cls,value,tag="span")=>{if(!value)return;const el=document.createElement(tag);el.className=cls;el.textContent=value;nodes.push(el);return el;};
 add("hero-concert-date",heroDate(event,lang),"time").dateTime=event.date;
 add("hero-concert-name",name);
 add("hero-concert-meta",[subtitle,get(event.venue),get(event.place)].filter(Boolean).join(" · "));
 details.replaceChildren(...nodes);
 const eventUrl=get(event.url);
 if(/^https:\/\/[^\s]+$/.test(eventUrl)){
  details.href=eventUrl;details.target="_blank";details.rel="noopener noreferrer";
  details.title=get(event.urlLabel)||name;
 }else{
  ["href","target","rel","title"].forEach(attr=>details.removeAttribute(attr));
 }
 setHeroDrawer(drawer,drawer.classList.contains("is-open"));drawer.hidden=false;positionHeroDrawer();scheduleHeroDrawer();
}
document.addEventListener("click",e=>{
 const drawer=document.querySelector(".hero-concert-drawer");if(!drawer||drawer.hidden)return;
 if(!drawer.classList.contains("is-open")){
  if(!e.defaultPrevented&&drawer.contains(e.target)){e.preventDefault();setHeroDrawer(drawer,true);}
  return;
 }
 if(e.target.closest(".hero-concert-toggle")){setHeroDrawer(drawer,false);return;}
 if(!drawer.contains(e.target)||e.target.closest(".hero-concert-all"))setHeroDrawer(drawer,false);
});
document.addEventListener("keydown",e=>{
 if(e.key!=="Escape")return;const drawer=document.querySelector(".hero-concert-drawer.is-open");
 if(drawer){setHeroDrawer(drawer,false);drawer.querySelector(".hero-concert-toggle")?.focus({preventScroll:true});}
});

let records=null,currentLang=null,currentDay=null;
function localDay(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function openHash(){const id=location.hash.slice(1);if(!id.startsWith("event-"))return;const el=document.getElementById(id);if(el){const group=el.closest("details");if(group&&!group.open)group.open=true;}}
function refresh(force){if(!records)return;const lang=document.documentElement.lang,day=localDay();if(!force&&lang===currentLang&&day===currentDay)return;const u=document.getElementById("concert-upcoming-list"),a=document.getElementById("concert-archive-list");if(!u||!a)return;const old=new Map(Array.from(a.querySelectorAll("details[data-year]"),x=>[x.dataset.year,x.open]));const html=render(records,lang,dict,day);if(u.innerHTML!==html.upcoming)u.innerHTML=html.upcoming;if(a.innerHTML!==html.archive){a.innerHTML=html.archive;a.querySelectorAll("details[data-year]").forEach(x=>{if(old.has(x.dataset.year))x.open=old.get(x.dataset.year);});}syncPortfolio(records,lang);syncHeroDrawer(records,lang,day);currentLang=lang;currentDay=day;openHash();}
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#event-"]');if(!a)return;const target=document.getElementById(a.hash.slice(1));const group=target&&target.closest("details");if(group)group.open=true;},true);
window.addEventListener("hashchange",openHash);window.addEventListener("lena-refresh-reveal",()=>refresh(true));
new MutationObserver(()=>refresh(false)).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh(false);});
openHash();
fetch("data/concerts.json?v=20261207-young-musician-report",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Calendar unavailable");return r.json();}).then(data=>{if(!Array.isArray(data))throw Error("Invalid calendar");records=data;refresh(false);}).catch(()=>{/* Static archive remains as fallback. */});
setInterval(()=>refresh(false),60000);
})();
