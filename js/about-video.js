/* Portrait film: language-aware, on-demand YouTube dialog. */
(function(){
"use strict";
const root=document.documentElement;
const videoId="_SHBarVYakY";
const words={
 pl:{title:"Filmowy portret – Lena Maruchacz",close:"Zamknij film",external:"Otwórz w YouTube"},
 en:{title:"Film portrait – Lena Maruchacz",close:"Close video",external:"Open on YouTube"},
 fr:{title:"Portrait filmé – Lena Maruchacz",close:"Fermer la vidéo",external:"Ouvrir sur YouTube"}
};
let dialog=null,frame=null,trigger=null,activeLang=null,player=null,apiPromise=null,session=0,orientationLocked=false,orientationPending=false;
function language(){const l=(root.lang||"pl").toLowerCase().split("-")[0];return words[l]?l:"pl";}
function playerURL(lang){
 const p={autoplay:"1",playsinline:"1",hl:lang,rel:"0",fs:"1",enablejsapi:"1",origin:location.origin,cc_load_policy:lang==="pl"?"3":"1"};
 if(lang!=="pl")p.cc_lang_pref=lang;
 return "https://www.youtube-nocookie.com/embed/"+videoId+"?"+Object.entries(p).map(([k,v])=>encodeURIComponent(k)+"="+encodeURIComponent(v)).join("&");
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
function configureCaptions(lang,token){
 // Best effort: YouTube does not document a force-off policy.
 if(lang!=="pl")return;
 getAPI().then(YT=>{
  if(token!==session||!dialog.open||!frame)return;
  let applied=false,started=false;
  function off(e,initial){
   if(applied||token!==session||!dialog.open)return;
   try{const p=e.target;if(typeof p.unloadModule!=="function")return;
    if(!initial&&typeof p.getOptions==="function"&&!p.getOptions().includes("captions"))return;
    applied=true;p.unloadModule("captions");
   }catch(_){applied=false;}
  }
  player=new YT.Player(frame,{events:{onReady:e=>off(e,false),onApiChange:e=>{if(!started)off(e,false);},onStateChange:e=>{if(e.data===1&&!started){off(e,true);started=true;}}}});
 }).catch(()=>{});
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
 const full=fullInside(),w=fullWords[activeLang||language()],b=dialog.querySelector(".about-video-full");
 b.setAttribute("aria-label",w[full?1:0]);b.title=w[full?1:0];b.setAttribute("aria-pressed",String(full));
 if(full)tryLandscape();else unlockOrientation();
}
async function toggleFullscreen(){
 const w=fullWords[activeLang||language()],status=dialog.querySelector(".about-video-status");
 status.textContent="";
 try{
  if(fullInside()){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);return;}
  const s=dialog.querySelector(".about-video-shell"),request=s.requestFullscreen||s.webkitRequestFullscreen;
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
 d.className="about-video-dialog";d.setAttribute("aria-labelledby","about-video-heading");
 d.innerHTML='<div class="about-video-shell"><div class="about-video-bar"><h2 id="about-video-heading"></h2><button class="about-video-full" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg></button><button class="about-video-close" type="button" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="about-video-player"></div><div class="about-video-footer"><span class="about-video-status" role="status"></span><a href="https://youtu.be/_SHBarVYakY" target="_blank" rel="noopener noreferrer"></a></div></div>';
 d.querySelector(".about-video-close").addEventListener("click",()=>d.close());
 d.querySelector(".about-video-full").addEventListener("click",toggleFullscreen);
 d.addEventListener("click",e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});
 d.addEventListener("close",()=>{if(d.open)return;endPlayback();root.classList.remove("about-video-open");const previous=trigger;trigger=null;activeLang=null;if(previous&&previous.isConnected)previous.focus({preventScroll:true});});
 document.body.appendChild(d);return d;
}
function open(link){
 if(!dialog)dialog=create();
 if(dialog.open)return;
 const lang=language(),w=words[lang];trigger=link;activeLang=lang;const token=++session;
 dialog.querySelector("h2").textContent=w.title;
 dialog.querySelector(".about-video-close").setAttribute("aria-label",w.close);
 dialog.querySelector(".about-video-status").textContent="";
 dialog.querySelector(".about-video-footer a").textContent=w.external+" ↗";
 frame=document.createElement("iframe");frame.title=w.title;frame.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";frame.src=playerURL(lang);
 dialog.querySelector(".about-video-player").replaceChildren(frame);
 try{dialog.showModal();root.classList.add("about-video-open");syncFullscreen();configureCaptions(lang,token);}catch(e){frame.remove();frame=null;trigger=null;activeLang=null;window.location.assign(link.href);}
}
document.addEventListener("click",e=>{
 const a=e.target.closest("#about a.about-video-trigger");
 if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!window.HTMLDialogElement||typeof HTMLDialogElement.prototype.showModal!=="function")return;
 e.preventDefault();open(a);
});
document.addEventListener("fullscreenchange",syncFullscreen);
document.addEventListener("webkitfullscreenchange",syncFullscreen);
window.addEventListener("lena-refresh-reveal",()=>{if(dialog&&dialog.open&&activeLang!==language())dialog.close();});
window.addEventListener("pagehide",()=>{if(dialog&&dialog.open)dialog.close();});
})();
