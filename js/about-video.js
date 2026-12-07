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
let dialog=null,frame=null,trigger=null,activeLang=null;
function language(){const l=(root.lang||"pl").toLowerCase().split("-")[0];return words[l]?l:"pl";}
function playerURL(lang){
 const p={autoplay:"1",playsinline:"1",hl:lang,cc_lang_pref:lang,rel:"0"};
 if(lang!=="pl")p.cc_load_policy="1";
 return "https://www.youtube-nocookie.com/embed/"+videoId+"?"+Object.entries(p).map(([k,v])=>encodeURIComponent(k)+"="+encodeURIComponent(v)).join("&");
}
function create(){
 const d=document.createElement("dialog");
 d.className="about-video-dialog";d.setAttribute("aria-labelledby","about-video-heading");
 d.innerHTML='<div class="about-video-bar"><h2 id="about-video-heading"></h2><button class="about-video-close" type="button" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="about-video-player"></div><div class="about-video-footer"><a href="https://youtu.be/_SHBarVYakY" target="_blank" rel="noopener noreferrer"></a></div>';
 d.querySelector("button").addEventListener("click",()=>d.close());
 d.addEventListener("click",e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();});
 d.addEventListener("close",()=>{if(d.open)return;if(frame){frame.remove();frame=null;}root.classList.remove("about-video-open");const previous=trigger;trigger=null;activeLang=null;if(previous&&previous.isConnected)previous.focus({preventScroll:true});});
 document.body.appendChild(d);return d;
}
function open(link){
 if(!dialog)dialog=create();
 if(dialog.open)return;
 const lang=language(),w=words[lang];trigger=link;activeLang=lang;
 dialog.querySelector("h2").textContent=w.title;
 dialog.querySelector("button").setAttribute("aria-label",w.close);
 dialog.querySelector(".about-video-footer a").textContent=w.external+" ↗";
 frame=document.createElement("iframe");frame.title=w.title;frame.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";frame.src=playerURL(lang);
 dialog.querySelector(".about-video-player").replaceChildren(frame);
 try{dialog.showModal();root.classList.add("about-video-open");}catch(e){frame.remove();frame=null;trigger=null;activeLang=null;window.location.assign(link.href);}
}
document.addEventListener("click",e=>{
 const a=e.target.closest("#about a.about-video-trigger");
 if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!window.HTMLDialogElement||typeof HTMLDialogElement.prototype.showModal!=="function")return;
 e.preventDefault();open(a);
});
window.addEventListener("lena-refresh-reveal",()=>{if(dialog&&dialog.open&&activeLang!==language())dialog.close();});
window.addEventListener("pagehide",()=>{if(dialog&&dialog.open)dialog.close();});
})();
