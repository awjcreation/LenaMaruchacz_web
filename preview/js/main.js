(function () {
'use strict';
var button=document.querySelector('.menu-toggle'), nav=document.getElementById('navigation'), header=document.querySelector('.site-header'), footer=document.querySelector('footer');
var sections=Array.from(document.querySelectorAll('main > section')), active=null, frame=0, navigating=false, timer;
function height(s){return Math.max(0,window.innerHeight-74-(s.classList.contains('contact')&&footer?footer.offsetHeight:0));}
function size(s){if(s)s.style.setProperty('--section-height',height(s)+'px');}
function choose(){var y=74+(window.innerHeight-74)/2;return sections.find(function(s){var r=s.getBoundingClientRect();return r.top<=y&&r.bottom>y;})||sections[0];}
function refresh(){if(navigating)return;active=choose();size(active);}
function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(refresh);}
sections.forEach(size);
function setOpen(open){if(!nav||!button)return;if(open)nav.querySelectorAll('details').forEach(function(d){d.open=true;});nav.hidden=!open;button.setAttribute('aria-expanded',String(open));}
if(button&&nav){button.hidden=false;setOpen(false);button.addEventListener('click',function(){setOpen(nav.hidden);});}
var scrollFrame=0;
function finish(){cancelAnimationFrame(scrollFrame);clearTimeout(timer);navigating=false;schedule();}
function scrollListen(target){var start=window.scrollY, offset=target?parseFloat(getComputedStyle(target).scrollMarginTop)||0:0, end=target?Math.max(0,Math.min(document.documentElement.scrollHeight-window.innerHeight,start+target.getBoundingClientRect().top-offset)):0, distance=end-start, duration=Math.max(1,Math.abs(distance)/Math.max(1,window.innerHeight)*300), t0=performance.now(); function step(now){if(!navigating)return;var p=Math.min(1,(now-t0)/duration), eased=p<.15?p*p/.3:p>.85?1-(1-p)*(1-p)/.3:p-.075; if(p>=.15&&p<=.85)eased=(p-.075)/.85;else if(p<.15)eased/= .85;else eased=1-(1-p)*(1-p)/(.3*.85);window.scrollTo({top:start+distance*eased,behavior:'instant'});if(p<1)scrollFrame=requestAnimationFrame(step);else finish();}scrollFrame=requestAnimationFrame(step);}
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;if(nav&&nav.contains(a))setOpen(false);var href=a.getAttribute('href');if(!href||href.charAt(0)!=='#'||href.length<2)return;var target=document.getElementById(href.slice(1));if(!target)return;e.preventDefault();cancelAnimationFrame(scrollFrame);clearTimeout(timer);navigating=true;active=target.closest('main > section');size(active);history.pushState(null,'',href);requestAnimationFrame(function(){if(!matchMedia('(prefers-reduced-motion: reduce)').matches){scrollListen(target);return;}target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});timer=setTimeout(finish,1100);});});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',function(){if(navigating){size(active);}else schedule();});
['touchstart','wheel'].forEach(function(n){window.addEventListener(n,function(){if(navigating)finish();},{passive:true});});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav&&!nav.hidden){setOpen(false);var hb=document.querySelector('.hero-menu-toggle');if(hb&&document.documentElement.classList.contains('intro-at-top'))hb.focus({preventScroll:true});else button.focus({preventScroll:true});}});
var back=document.querySelector('.back-to-top');if(back)back.addEventListener('click',function(){cancelAnimationFrame(scrollFrame);clearTimeout(timer);navigating=true;if(matchMedia('(prefers-reduced-motion: reduce)').matches){window.scrollTo({top:0,behavior:'instant'});finish();}else scrollListen(null);});
schedule();
})();
(function(){var b=document.querySelector('.back-to-top');if(!b)return;function update(){b.hidden=window.scrollY<window.innerHeight*.65;}window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();})();

(function(){
 var root=document.documentElement,header=document.querySelector('.site-header'),button=document.querySelector('.menu-toggle'),nav=document.getElementById('navigation'),language=document.querySelector('.site-header .language'),brand=document.querySelector('.site-header .brand');
 if(!header||!button||!nav||!brand)return;
 var name=document.createElement('span');name.className='intro-name';name.textContent='Lena Maruchacz';name.setAttribute('aria-hidden','true');header.appendChild(name);
 root.classList.add('intro-enabled');brand.inert=false;
 function update(){
 var title=document.querySelector('.hero h1');
 var top=title ? title.getBoundingClientRect().top>0 : window.scrollY<=8;
 if(!nav.hidden){top=false;header.style.setProperty('--nav-panel-height',nav.offsetHeight+'px');}
 root.classList.toggle('intro-at-top',top);
 brand.inert=top;button.inert=top;if(language)language.inert=top;
 }
 var heroButton=document.querySelector('.hero-menu-toggle'); if(heroButton)heroButton.addEventListener('click',function(){button.click();update();button.focus({preventScroll:true});}); new MutationObserver(update).observe(nav,{attributes:true,attributeFilter:['hidden']}); window.addEventListener('scroll',update,{passive:true});window.addEventListener('pageshow',update);update();
 // Keyboard users can reveal navigation directly without needing to scroll.
 document.addEventListener('keydown',function(e){if(e.key==='Tab'&&root.classList.contains('intro-at-top')){root.classList.remove('intro-at-top');brand.inert=false;button.inert=false;if(language)language.inert=false;}});
})();



(function(){
 var blocks=Array.from(document.querySelectorAll('main > section.section h2,main > section.section h3,main > section.section p,main > section.section .rule,main > section.section .recording-caption,main > section.section .download-links button,main > section.section .contact-save')).filter(function(el){return !el.querySelector('img,picture,video,iframe');});
 if(!blocks.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 blocks.forEach(function(el){el.classList.add('reveal-text');});
 document.documentElement.classList.add('text-reveal-ready');
 var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('text-visible');observer.unobserve(entry.target);}});},{rootMargin:'-74px 0px -8% 0px',threshold:0});
 blocks.forEach(function(el){observer.observe(el);});
})();

/* Preserve reading position and menu state across language navigation. */
(function(){
 var key='lena-language-state',nav=document.getElementById('navigation'),button=document.querySelector('.menu-toggle');
 var saved;try{saved=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key);}catch(e){}
 if(saved&&saved.path===location.pathname&&Date.now()-saved.time<60000){
  if(saved.open&&nav&&button){nav.hidden=false;button.setAttribute('aria-expanded','true');nav.querySelectorAll('details').forEach(function(d,i){d.open=!!saved.details[i];});}
  function restore(){var section=saved.id&&document.getElementById(saved.id);var y=section?window.scrollY+section.getBoundingClientRect().top+saved.offset:saved.y;window.scrollTo({top:Math.max(0,y),behavior:'instant'});}
  restore();requestAnimationFrame(function(){restore();requestAnimationFrame(restore);});
 }
 document.addEventListener('click',function(e){var a=e.target.closest('.site-header .language a, .hero-language a');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;var url=new URL(a.href,location.href);if(url.origin!==location.origin||url.pathname===location.pathname)return;var y=window.scrollY,sections=Array.from(document.querySelectorAll('main > section')),section=sections.find(function(s){var r=s.getBoundingClientRect();return r.top<=74&&r.bottom>74;});try{sessionStorage.setItem(key,JSON.stringify({path:url.pathname,time:Date.now(),y:y,id:section&&section.id,offset:section?-section.getBoundingClientRect().top:0,open:!!nav&&!nav.hidden,details:nav?Array.from(nav.querySelectorAll('details'),function(d){return d.open;}):[]}));}catch(err){}},true);
})();
