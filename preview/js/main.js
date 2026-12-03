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
function anchorY(target){if(!target||target.id==='main')return 0;var inset=Math.max(header?header.offsetHeight:0,parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||74);return Math.max(0,Math.min(document.documentElement.scrollHeight-window.innerHeight,window.scrollY+target.getBoundingClientRect().top-inset-(parseFloat(getComputedStyle(target).scrollMarginTop)||0)));}
function scrollListen(target,msPerScreen){var start=window.scrollY, end=anchorY(target), distance=end-start, duration=Math.max(1,Math.abs(distance)/Math.max(1,window.innerHeight)*(msPerScreen||300)), t0=performance.now(); function step(now){if(!navigating)return;var p=Math.min(1,(now-t0)/duration), eased=p<.15?p*p/.3:p>.85?1-(1-p)*(1-p)/.3:p-.075; if(p>=.15&&p<=.85)eased=(p-.075)/.85;else if(p<.15)eased/= .85;else eased=1-(1-p)*(1-p)/(.3*.85);window.scrollTo({top:start+distance*eased,behavior:'instant'});if(p<1)scrollFrame=requestAnimationFrame(step);else {window.scrollTo({top:anchorY(target),behavior:'instant'});finish();}}scrollFrame=requestAnimationFrame(step);}
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var fromMenu=!!nav&&nav.contains(a);if(fromMenu)setOpen(false);var href=a.getAttribute('href');if(!href||href.charAt(0)!=='#'||href.length<2)return;var target=document.getElementById(href.slice(1));if(!target)return;e.preventDefault();cancelAnimationFrame(scrollFrame);clearTimeout(timer);navigating=true;active=target.closest('main > section');size(active);history.pushState(null,'',href);requestAnimationFrame(function(){if(fromMenu&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var main=document.querySelector('main');if(main&&main.animate){var fade=main.animate([{opacity:1},{opacity:0}],{duration:150,fill:'forwards'});fade.finished.then(function(){if(!navigating){fade.cancel();return;}window.scrollTo({top:anchorY(target),behavior:'instant'});fade.cancel();main.animate([{opacity:0},{opacity:1}],{duration:250});finish();},function(){finish();});return;}}if(!fromMenu&&!matchMedia('(prefers-reduced-motion: reduce)').matches){scrollListen(target,a.classList.contains('cta')?250:300);return;}window.scrollTo({top:anchorY(target),behavior:'instant'});finish();});});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',function(){if(navigating){size(active);}else schedule();});
['touchstart','wheel'].forEach(function(n){window.addEventListener(n,function(){if(navigating)finish();},{passive:true});});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav&&!nav.hidden){setOpen(false);var hb=document.querySelector('.hero-menu-toggle');if(hb&&document.documentElement.classList.contains('intro-at-top'))hb.focus({preventScroll:true});else button.focus({preventScroll:true});}});
var back=document.querySelector('.back-to-top');if(back)back.addEventListener('click',function(){cancelAnimationFrame(scrollFrame);clearTimeout(timer);navigating=true;if(matchMedia('(prefers-reduced-motion: reduce)').matches){window.scrollTo({top:0,behavior:'instant'});finish();}else scrollListen(null,150);});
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


/* In-place bilingual transition; keep existing interactive nodes and menu state. */
(function(){
 var busy=false,root=document.documentElement;
 var selectors=['.skip','.brand','#navigation','.site-header .language','main','footer','.back-to-top'];
 function sync(a,b){
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(document.importNode(b,true));return;}
  if(a.nodeType===3){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return;}
  if(a.nodeType!==1)return;
  ['href','lang','hreflang','aria-current','aria-label','alt','title','download'].forEach(function(k){if(b.hasAttribute(k))a.setAttribute(k,b.getAttribute(k));else a.removeAttribute(k);});
  var ac=Array.from(a.childNodes),bc=Array.from(b.childNodes);
  if(ac.length===bc.length){ac.forEach(function(n,i){sync(n,bc[i]);});}
  else if(!a.querySelector('button,details,section,iframe,video')){a.replaceChildren.apply(a,bc.map(function(n){return document.importNode(n,true);}));}
  else {var ae=Array.from(a.children),be=Array.from(b.children);if(ae.length===be.length)ae.forEach(function(n,i){sync(n,be[i]);});}
 }
 async function change(url,push){
  if(busy)return;busy=true;
  var nav=document.getElementById('navigation'),header=document.querySelector('.site-header');
  var y=window.scrollY,section=Array.from(document.querySelectorAll('main > section')).find(function(s){var r=s.getBoundingClientRect();return r.top<=74&&r.bottom>74;}),offset=section?section.getBoundingClientRect().top:0;
  var targets=Array.from(document.querySelectorAll('#navigation > a,#navigation summary,#navigation .subnav a,.brand-role,main .motto,main .cta-label,main .hero-role,main .section h2,main .section h3,main .section h4,main .section p,main .recording-caption,main .performance,main .work-description,main .download-links button,main .contact-save,main .section li,footer .rights')).filter(function(n,i,all){return !all.some(function(p){return p!==n&&p.contains(n);})&&!n.querySelector('img,picture,video,iframe');});
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{
   var response=await fetch(url.href);if(!response.ok)throw Error('Language unavailable');
   var doc=new DOMParser().parseFromString(await response.text(),'text/html');if(!doc.querySelector('main'))throw Error('Invalid language page');
   if(!reduced)await Promise.all(targets.map(function(n){return n.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}).finished;}));
   selectors.forEach(function(s){var a=document.querySelector(s),b=doc.querySelector(s);if(a&&b)sync(a,b);});
   root.lang=doc.documentElement.lang;document.title=doc.title;
   if(push)history.pushState(null,'',url.pathname+url.search+location.hash);
   window.scrollTo({top:section&&section.isConnected?window.scrollY+section.getBoundingClientRect().top-offset:y,behavior:'instant'});
   targets.forEach(function(n){n.getAnimations().forEach(function(a){a.cancel();});if(!reduced&&n.isConnected)n.animate([{opacity:0},{opacity:1}],{duration:260});});
   window.dispatchEvent(new Event('resize'));
  }catch(e){location.href=url.href;}finally{busy=false;}
 }
 document.addEventListener('click',function(e){var a=e.target.closest('.site-header .language a,.hero-language a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;var url=new URL(a.href,location.href);if(url.origin!==location.origin)return;e.preventDefault();if(url.pathname!==location.pathname)change(url,true);},true);
 window.addEventListener('popstate',function(){var lang=/en\.html$/.test(location.pathname)?'en':'pl';if(root.lang!==lang)change(new URL(location.href),false);});
})();
