/* Shared, language-aware YouTube lightbox for every recording. */
(function(){
"use strict";
const root=document.documentElement;
const portraitId="_SHBarVYakY";
const words={
 pl:{title:"Saksofonowa perfekcja | Lena Maruchacz – finalistka konkursu Młody Muzyk Roku 2026",close:"Zamknij film",external:"Otwórz w YouTube"},
 en:{title:"Saxophone perfection | Lena Maruchacz – finalist of the Młody Muzyk Roku 2026 competition",close:"Close video",external:"Open on YouTube"},
 fr:{title:"La perfection au saxophone | Lena Maruchacz – finaliste du concours Młody Muzyk Roku 2026",close:"Fermer la vidéo",external:"Ouvrir sur YouTube"}
};
let dialog=null,frame=null,trigger=null,activeLang=null,player=null,apiPromise=null,session=0,orientationLocked=false,orientationPending=false;
function language(){const l=(root.lang||"pl").toLowerCase().split("-")[0];return words[l]?l:"pl";}
const presentation={
 pl:{category:"PORTRET",portfolio:"PORTFOLIO",archive:"ARCHIWUM",kicker:"Młody Muzyk Roku 2026",title:"Saksofonowa perfekcja",subtitle:"Lena Maruchacz – finalistka konkursu",source:"Centrum Edukacji Artystycznej · 2:29"},
 en:{category:"PORTRAIT",portfolio:"PORTFOLIO",archive:"ARCHIVE",kicker:"Młody Muzyk Roku 2026",title:"Saxophone perfection",subtitle:"Lena Maruchacz – finalist of the competition",source:"Centrum Edukacji Artystycznej · 2:29"},
 fr:{category:"PORTRAIT",portfolio:"PORTFOLIO",archive:"ARCHIVES",kicker:"Młody Muzyk Roku 2026",title:"La perfection au saxophone",subtitle:"Lena Maruchacz – finaliste du concours",source:"Centrum Edukacji Artystycznej · 2:29"}
};
function extractVideoId(href){
 const short=/^https:\/\/(?:www\.)?youtu\.be\/([\w-]{11})(?:[?#\/]|$)/i.exec(href);
 const long=/^https:\/\/(?:www\.|m\.)?youtube\.com\/watch\?([^#]*)/i.exec(href);
 if(short)return short[1];
 if(long){const v=/(?:^|&)v=([\w-]{11})(?:&|$)/.exec(long[1]);return v?v[1]:null;}
 return null;
}
/* Hide only videos explicitly reported by YouTube as private or removed.
 * Do not interpret embedding restrictions or temporary network errors as privacy. */
const unavailableVideos=new Set(),unavailableCards=new Set();
function pruneUnavailable(){
 if(!unavailableVideos.size)return;
 document.querySelectorAll("#about a.about-video-trigger,#portfolio a.recording,.lm-event .lm-links a[href]").forEach(a=>{
  if(!unavailableVideos.has(extractVideoId(a.href)))return;
  const card=a.closest(".portfolio-item"),portrait=a.closest(".about-film"),links=a.closest(".lm-links");
  if(card){if(card.id)unavailableCards.add(card.id);card.remove();}
  else if(portrait)portrait.remove();
  else{a.remove();if(links&&!links.querySelector("a"))links.remove();}
 });
 document.querySelectorAll('a[href^="#"]').forEach(a=>{
  if(!unavailableCards.has(a.getAttribute("href").slice(1)))return;
  const links=a.closest(".lm-links");a.remove();if(links&&!links.querySelector("a"))links.remove();
 });
}
let unavailableObserver=null;
function hideUnavailable(id){
 if(!id)return;
 unavailableVideos.add(id);pruneUnavailable();
 if(!unavailableObserver){unavailableObserver=new MutationObserver(pruneUnavailable);unavailableObserver.observe(document.body,{childList:true,subtree:true});}
}
function describe(link,lang,id){
 const p=presentation[lang],get=(node,selector)=>node?.querySelector(selector)?.textContent.trim()||"";
 if(id===portraitId)return {...p,music:false};
 const card=link.closest(".portfolio-item");
 if(card){
  const credits=Array.from(card.querySelectorAll(".concert-credit"));
  const ensemble=credits.find(n=>/^(orkiestra|orchestra|orchestre)$/i.test(get(n,".concert-role")));
  const selected=[credits[0],ensemble||credits[1]].filter(Boolean).filter((n,i,a)=>a.indexOf(n)===i);
  const names=selected.map(n=>n.textContent.trim().replace(/^.*?\s+[–—]\s+/,""));
  return {category:p.portfolio,kicker:get(card,".concert-composer"),title:get(card,".concert-work")||link.textContent.trim(),subtitle:names.join(" · "),source:[get(card,".concert-date"),get(card,".concert-kicker"),get(card,".concert-event-name"),get(card,".concert-venue")].filter(Boolean).join(" · "),music:true};
 }
 const event=link.closest(".lm-event");
 const detail=(link.getAttribute("aria-label")||"").split(" · ").slice(1).join(" · ");
 return {category:p.archive,kicker:get(event,".lm-composer"),title:detail||get(event,".lm-title")||link.textContent.trim(),subtitle:get(event,".lm-title")===detail?"":get(event,".lm-title"),source:[get(event,".lm-meta"),get(event,".lm-venue")].filter(Boolean).join(" · "),music:true};
}
function playerURL(id,lang,captions){
 const p={autoplay:"1",playsinline:"1",hl:lang,rel:"0",fs:"1",enablejsapi:"1",origin:location.origin,cc_load_policy:captions==="pl"?"3":"1"};
 if(captions!=="pl")p.cc_lang_pref=captions;
 return "https://www.youtube-nocookie.com/embed/"+id+"?"+Object.entries(p).map(([k,v])=>encodeURIComponent(k)+"="+encodeURIComponent(v)).join("&");
}
const fullWords={pl:["Pełny ekran","Wyjdź z pełnego ekranu","Użyj przycisku pełnego ekranu w odtwarzaczu YouTube."],en:["Full screen","Exit full screen","Use the fullscreen button in the YouTube player."],fr:["Plein écran","Quitter le plein écran","Utilisez le bouton plein écran du lecteur YouTube."]};
function getAPI(){
 if(window.YT&&typeof window.YT.Player==="function")return Promise.resolve(window.YT);
 if(apiPromise)return apiPromise;
 apiPromise=new Promise((resolve,reject)=>{
  const prior=window.onYouTubeIframeAPIReady;
  let timer;
  window.onYouTubeIframeAPIReady=function(){try{if(typeof prior==="function")prior();}finally{clearTimeout(timer);if(window.YT&&typeof window.YT.Player==="function")resolve(window.YT);else reject(new Error("YouTube API unavailable"));}};
  let tag=document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
  if(!tag){tag=document.createElement("script");tag.src="https://www.youtube.com/iframe_api";tag.async=true;document.head.appendChild(tag);}
  tag.addEventListener("error",()=>{clearTimeout(timer);reject(new Error("YouTube API unavailable"));},{once:true});
  timer=setTimeout(()=>reject(new Error("YouTube API timeout")),10000);
 }).catch(e=>{apiPromise=null;throw e;});
 return apiPromise;
}
/* YouTube exposes track selection on some players, but it is not a
 * guaranteed public API. Always retain native CC controls and URL preferences. */
function chooseCaption(lang,tracks,translations){
 const code=t=>String(t&&t.languageCode||"").toLowerCase().split("-")[0];
 const all=Array.isArray(tracks)?tracks.filter(t=>code(t)):[];
 const translated=Array.isArray(translations)?translations:[];
 const preferred=all.find(t=>code(t)===lang);
 if(preferred)return {languageCode:preferred.languageCode,...(preferred.kind?{kind:preferred.kind}:{})};
 const source=all.find(t=>code(t)==="pl")||all[0];
 const trans=translated.find(t=>code(t)===lang);
 if(source&&trans&&source.isTranslatable!==false)return {languageCode:source.languageCode,...(source.kind?{kind:source.kind}:{}),translationLanguage:{languageCode:trans.languageCode}};
 if(lang==="fr"){
  const en=all.find(t=>code(t)==="en");
  if(en)return {languageCode:en.languageCode,...(en.kind?{kind:en.kind}:{})};
  const enTrans=translated.find(t=>code(t)==="en");
  if(source&&enTrans&&source.isTranslatable!==false)return {languageCode:source.languageCode,...(source.kind?{kind:source.kind}:{}),translationLanguage:{languageCode:enTrans.languageCode}};
 }
 return null;
}
function configureCaptions(lang,token){
 getAPI().then(YT=>{
  if(token!==session||!dialog.open||!frame)return;
  let done=false,started=false,attempts=0,applying=false;
  const valid=()=>token===session&&dialog.open;
  const read=(p,k)=>{try{return p.getOption("captions",k);}catch(_){return null;}};
  function apply(p){
   if(!valid()||done||applying||attempts>=5)return;
   applying=true;
   try{
    const modules=typeof p.getOptions==="function"?p.getOptions():[];
    if(!Array.isArray(modules)||!modules.includes("captions"))return;
    attempts++;
    if(lang==="pl"){
     // Empty track plus a best-effort unload clears remembered captions.
     if(typeof p.setOption==="function")try{p.setOption("captions","track",{});}catch(_){}
     if(typeof p.unloadModule==="function")try{p.unloadModule("captions");}catch(_){}
     done=true;return;
    }
    const selected=chooseCaption(lang,read(p,"tracklist"),read(p,"translationLanguages"));
    if(selected&&typeof p.setOption==="function"){
     p.setOption("captions","track",selected);done=true;
    }
   }catch(_){}finally{applying=false;}
  }
  function check(e){if(!valid())return;apply(e.target);}
  player=new YT.Player(frame,{events:{
   onError:e=>{if(valid()&&e.data===100&&trigger){const id=extractVideoId(trigger.href);dialog.querySelector('.site-video-footer a').removeAttribute('href');dialog.querySelector('.site-video-footer a').textContent='';hideUnavailable(id);}},
   onReady:check,
   onApiChange:check,
   onStateChange:e=>{if(e.data===1&&!started){started=true;check(e);[300,1000,2200].forEach(ms=>setTimeout(()=>{if(valid())check(e);},ms));setTimeout(()=>{done=true;},3000);}}
  }});
 }).catch(()=>{/* Native YouTube player stays usable. */});
}
function fullscreenElement(){return document.fullscreenElement||document.webkitFullscreenElement||null;}
function fullInside(){const f=fullscreenElement();return !!(dialog&&f&&dialog.contains(f));}
function unlockOrientation(){if(orientationLocked){orientationLocked=false;try{screen.orientation.unlock();}catch(_){}}}
function tryLandscape(){
 if(orientationLocked||orientationPending||!fullInside()||!matchMedia("(pointer: coarse)").matches||!screen.orientation||typeof screen.orientation.lock!=="function")return;
 orientationPending=true;
 Promise.resolve().then(()=>screen.orientation.lock("landscape")).then(()=>{orientationLocked=true;if(!fullInside())unlockOrientation();}).catch(()=>{}).finally(()=>{orientationPending=false;});
}
function syncFullscreen(){
 if(!dialog)return;
 const full=fullInside(),w=fullWords[activeLang||language()],b=dialog.querySelector(".site-video-full");
 b.setAttribute("aria-label",w[full?1:0]);b.title=w[full?1:0];b.setAttribute("aria-pressed",String(full));
 b.querySelector("path").setAttribute("d",full?"M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5":"M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5");
 if(full)tryLandscape();else unlockOrientation();
}
async function toggleFullscreen(){
 const w=fullWords[activeLang||language()],status=dialog.querySelector(".site-video-status");
 status.textContent="";
 try{
  if(fullInside()){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);return;}
  const s=dialog.querySelector(".site-video-shell"),request=s.requestFullscreen||s.webkitRequestFullscreen;
  if(!request)throw new Error("Fullscreen unavailable");
  await request.call(s);syncFullscreen();
 }catch(_){status.textContent=w[2];}
}
function endPlayback(){
 session++;
 if(fullInside()){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)try{Promise.resolve(exit.call(document)).catch(()=>{});}catch(_){}}
 unlockOrientation();
 if(player){try{player.destroy();}catch(_){}player=null;}
 if(frame){frame.remove();frame=null;}
}
function create(){
 const d=document.createElement("dialog");
 d.className="site-video-dialog";d.setAttribute("aria-label",words[language()].title);
 d.innerHTML='<div class="site-video-shell"><div class="site-video-bar"><span class="site-video-category"></span><button class="site-video-full" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg></button><button class="site-video-close" type="button" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="site-video-player"></div><div class="site-video-meta"><div class="site-video-kicker"></div><h2 class="site-video-title"></h2><div class="site-video-subtitle"></div><div class="site-video-source"></div></div><div class="site-video-footer"><span class="site-video-status" role="status"></span><a target="_blank" rel="noopener noreferrer"></a></div></div>';
 d.querySelector(".site-video-close").addEventListener("click",()=>d.close());
 d.querySelector(".site-video-full").addEventListener("click",toggleFullscreen);
 d.addEventListener("click",e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});
 d.addEventListener("close",()=>{if(d.open)return;endPlayback();root.classList.remove("site-video-open");const previous=trigger;trigger=null;activeLang=null;if(previous&&previous.isConnected)previous.focus({preventScroll:true});});
 document.body.appendChild(d);return d;
}
function open(link,id){
 if(!dialog)dialog=create();
 if(dialog.open)return;
 const lang=language(),w=words[lang],info=describe(link,lang,id),captions=info.music?"pl":lang;trigger=link;activeLang=lang;const token=++session;
 ["category","kicker","title","subtitle","source"].forEach(k=>{dialog.querySelector(".site-video-"+k).textContent=info[k]||"";});
 dialog.querySelector(".site-video-title").classList.toggle("is-music",info.music);
 dialog.setAttribute("aria-label",[info.kicker,info.title,info.subtitle].filter(Boolean).join(" – "));
 dialog.querySelector(".site-video-close").setAttribute("aria-label",w.close);
 dialog.querySelector(".site-video-status").textContent="";
 const external=dialog.querySelector(".site-video-footer a");external.href=link.href;external.textContent=w.external+" ↗";
 frame=document.createElement("iframe");frame.title=info.title;frame.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";frame.src=playerURL(id,lang,captions);
 dialog.querySelector(".site-video-player").replaceChildren(frame);
 try{dialog.showModal();root.classList.add("site-video-open");syncFullscreen();configureCaptions(captions,token);}catch(e){frame.remove();frame=null;trigger=null;activeLang=null;window.location.assign(link.href);}
}
document.addEventListener("click",e=>{
 const a=e.target.closest("#about a.about-video-trigger,#portfolio a.recording,#concert-archive .lm-links a[aria-label],#concert-upcoming-list .lm-links a[aria-label]");
 if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!window.HTMLDialogElement||typeof HTMLDialogElement.prototype.showModal!=="function")return;
 const id=extractVideoId(a.href);if(!id)return;
 e.preventDefault();open(a,id);
});
document.addEventListener("fullscreenchange",syncFullscreen);
document.addEventListener("webkitfullscreenchange",syncFullscreen);
window.addEventListener("lena-refresh-reveal",()=>{if(dialog&&dialog.open&&activeLang!==language())dialog.close();});
window.addEventListener("pagehide",()=>{if(dialog&&dialog.open)dialog.close();});
})();
