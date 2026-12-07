(function(){
'use strict';
var root=document.documentElement, main=document.querySelector('main'), header=document.querySelector('.site-header'), nav=document.getElementById('navigation'), button=document.querySelector('.menu-toggle'), footer=document.querySelector('footer');
var textAnimations=[];
var timing={menuClose:400,fadeOut:200,fadeIn:300,text:600,link:400,arrow:500};
var sections=Array.from(main.querySelectorAll(':scope > section')), frame=0, generation=0, animation=null, running=false;
var reduced=function(){return matchMedia('(prefers-reduced-motion: reduce)').matches;};
function inset(){return parseFloat(getComputedStyle(root).scrollPaddingTop)||74;}
function viewport(){return window.innerHeight;}
function visibleHeight(){var v=window.visualViewport;return v&&Math.abs(v.scale-1)<.01?v.height:viewport();}
// Only the explicitly selected section may be fitted again during navigation.
function fitTarget(target){
 if(!target||target.classList.contains('hero')||sections.indexOf(target)===-1)return;
 var h=Math.max(0,visibleHeight()-inset()-(target.classList.contains('contact')&&footer?footer.offsetHeight:0));
 var value=h+'px';if(target.style.getPropertyValue('--section-height')!==value)target.style.setProperty('--section-height',value);
}

// The document geometry stays fixed during manual scrolling. Only explicit
// navigation to Home may resize the hero independently of the other sections.
function size(heroOnly){
 var anchor=sections.find(function(s){return s.getBoundingClientRect().bottom>inset();});
 var before=anchor?anchor.getBoundingClientRect().top:0;
 var height=visibleHeight();
 var changed=false;
 function setHeight(el,name,value){
  var next=value+'px';
  if(el.style.getPropertyValue(name)!==next){el.style.setProperty(name,next);changed=true;}
 }
 setHeight(root,'--settled-viewport',height);
 if(!heroOnly){
  setHeight(root,'--layout-viewport',height);
  var h=height-inset(),footerHeight=footer?footer.offsetHeight:0;
  sections.forEach(function(s){if(!s.classList.contains('hero'))setHeight(s,'--section-height',Math.max(0,h-(s.classList.contains('contact')?footerHeight:0)));});
 }
 if(changed&&anchor&&window.scrollY>8){
  var delta=anchor.getBoundingClientRect().top-before;
  if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
 }
 if(changed)window.dispatchEvent(new Event('lena-layout-change'));
}
let menuClosing=null;
function open(value){if(!nav||!button)return;if(menuClosing){menuClosing.cancel();menuClosing=null;if(!value){nav.hidden=true;button.setAttribute('aria-expanded','false');return;}}if(value){nav.querySelectorAll('details').forEach(function(d){d.open=true;});nav.hidden=false;button.setAttribute('aria-expanded','true');return;}button.setAttribute('aria-expanded','false');if(nav.hidden||reduced()||!header.animate){nav.hidden=true;return;}var a=header.animate([{transform:getComputedStyle(header).transform},{transform:'translateY(-100%)'}],{duration:timing.menuClose,easing:'ease-in',fill:'forwards'});menuClosing=a;a.finished.then(function(){if(menuClosing!==a)return;var title=document.querySelector('.hero h1');var atTop=window.scrollY<=8||(title&&title.getBoundingClientRect().top>8);header.style.transition='none';if(atTop)root.classList.add('intro-at-top');nav.hidden=true;menuClosing=null;header.getBoundingClientRect();a.cancel();header.getBoundingClientRect();requestAnimationFrame(function(){requestAnimationFrame(function(){header.style.removeProperty('transition');});});},function(){});}
if(button&&nav){button.hidden=false;open(false);button.addEventListener('click',function(){open(nav.hidden||!!menuClosing);});}
 // An outside click dismisses the menu without activating the covered page.
 function dismissOutsideMenu(e){
  if(!nav||nav.hidden||!header)return;
  var target=e.target;
  if(header.contains(target)||(target instanceof Element&&target.closest('.hero-menu-toggle')))return;
  e.preventDefault();
  e.stopPropagation();
  if(!menuClosing)open(false);
 }
 document.addEventListener('click',dismissOutsideMenu,true);

function clearTextAnimations(){textAnimations.forEach(function(a){a.cancel();});textAnimations=[];}
function cancel(){clearTextAnimations();generation++;cancelAnimationFrame(frame);if(animation){animation.cancel();animation=null;}running=false;root.classList.remove('menu-transition');}
function destination(target){if(!target||target.id==='main')return 0;return Math.max(0,Math.min(root.scrollHeight-viewport(),window.scrollY+target.getBoundingClientRect().top-inset()-(parseFloat(getComputedStyle(target).scrollMarginTop)||0)));}
function jump(target){fitTarget(target);window.scrollTo({top:destination(target),behavior:'instant'});scheduleNextArrow();}
function inView(n){var r=n.getBoundingClientRect();return r.bottom>0&&r.top<viewport();}
function revealNow(){main.querySelectorAll('.reveal-text').forEach(function(n){n.classList.toggle('text-visible',inView(n));});}
function targetText(target){return target?Array.from(target.querySelectorAll('.reveal-text')):[];}
function animateText(nodes,delay){clearTextAnimations();if(!Element.prototype.animate)return;var frames=[{opacity:0},{opacity:1}];textAnimations=nodes.map(function(n){return n.animate(frames,{duration:timing.text,delay:delay||0,fill:'backwards'});});}
function waitForText(){return Promise.all(textAnimations.map(function(a){return a.finished.catch(function(){});}));}
async function go(target,mode,speed){
 cancel();if(!target||target.id==='main')size(true);else fitTarget(target);var token=generation;running=true;
 if(reduced()){jump(target);running=false;return;}
 if(mode==='fade'&&main.animate){
  try{animation=main.animate([{opacity:1},{opacity:0}],{duration:timing.fadeOut,fill:'forwards'});await animation.finished;if(menuClosing)await menuClosing.finished.catch(function(){});if(token!==generation)return;
   root.classList.add('menu-transition');jump(target);revealNow();animation.cancel();
   animateText(targetText(target).filter(inView),timing.fadeIn);animation=main.animate([{opacity:0},{opacity:1}],{duration:timing.fadeIn,fill:'forwards'});await animation.finished;if(token!==generation)return;jump(target);revealNow();await waitForText();if(token===generation)cancel();
  }catch(e){if(token===generation)cancel();}return;
 }
 if(speed===timing.arrow&&target&&Element.prototype.animate){textAnimations=targetText(target).map(function(n){return n.animate([{opacity:0},{opacity:0}],{duration:1,fill:'forwards'});});}
 var start=window.scrollY,end=destination(target),duration=speed,t0=null;
 if(Math.abs(end-start)<1){jump(target);revealNow();cancel();return;}
 function step(now){if(token!==generation)return;if(t0===null)t0=now;var p=Math.min(1,(now-t0)/duration),e=p*p*p*(10+p*(-15+6*p));window.scrollTo({top:start+(end-start)*e,behavior:'instant'});if(p<1)frame=requestAnimationFrame(step);else{jump(target);if(speed===timing.arrow&&target){revealNow();animateText(targetText(target).filter(inView),0);waitForText().then(function(){if(token===generation)cancel();});}else cancel();}}
 frame=requestAnimationFrame(step);
}
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;var href=a.getAttribute('href'),fromMenu=nav&&nav.contains(a);if(!href||href.charAt(0)!=='#'||href.length<2)return;var target=document.getElementById(href.slice(1));if(!target)return;e.preventDefault();if(fromMenu)open(false);history.pushState(null,'',href);var down=a.matches('.section-next,.hero-secondary');go(target,down?'scroll':'fade',down?timing.arrow:timing.link);});
var back=document.querySelector('.back-to-top');if(back)back.addEventListener('click',function(){history.replaceState(null,'',location.pathname+location.search);go(null,'fade',timing.link);});
['wheel','touchstart'].forEach(function(n){window.addEventListener(n,function(){if(running)cancel();},{passive:true});});
window.addEventListener('lena-cancel-navigation',cancel);
window.addEventListener('lena-refresh-reveal',revealNow);
// Mobile browser chrome changes visual viewport height while scrolling.
 // Ignore those height-only events: they are not document resize requests.
 var resizeTimer=0,lastWidth=window.innerWidth,lastHeight=window.innerHeight;
 var touchLayout=matchMedia('(pointer: coarse)');
 function realResize(){
  var width=window.innerWidth,height=window.innerHeight;
  var widthChanged=Math.abs(width-lastWidth)>2;
  var desktopHeightChanged=!touchLayout.matches&&Math.abs(height-lastHeight)>2;
  if(!widthChanged&&!desktopHeightChanged)return;
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(function(){
   if(running){realResize();return;}
   lastWidth=window.innerWidth;lastHeight=window.innerHeight;
   size(false);
  },300);
 }
 window.addEventListener('resize',realResize);
 // Browser chrome may change after navigation. Adjust only the arrow's paint
 // position, never the section height or scroll position, during manual scroll.
 var arrowFrame=0,shiftedArrow=null;
 function scheduleNextArrow(){if(!arrowFrame)arrowFrame=requestAnimationFrame(updateNextArrow);}
 function updateNextArrow(){
  arrowFrame=0;
  var v=window.visualViewport, zoomed=v&&Math.abs(v.scale-1)>=.01;
  var bottom=v&&!zoomed?v.offsetTop+v.height:viewport();
  var edge=inset()+(v&&!zoomed?v.offsetTop:0);
  var active=zoomed?null:sections.find(function(s){var r=s.getBoundingClientRect();return r.top<=edge+3&&r.bottom>edge;});
  var arrow=active&&active.querySelector(':scope > .section-next'),inner=active&&active.querySelector(':scope > .inner');
  if(shiftedArrow&&shiftedArrow!==arrow){shiftedArrow.style.removeProperty('--next-arrow-shift');shiftedArrow=null;}
  if(!arrow||!inner)return;
  var oldShift=parseFloat(arrow.style.getPropertyValue('--next-arrow-shift'))||0;
  var r=arrow.getBoundingClientRect(),naturalTop=r.top-oldShift,naturalBottom=r.bottom-oldShift;
  // Do not cover the text of a section that is longer than one screen.
  var needed=Math.min(0,bottom-12-naturalBottom);
  var allowed=Math.min(0,inner.getBoundingClientRect().bottom+12-naturalTop);
  var shift=Math.max(needed,allowed);
  if(Math.abs(shift)<.5)shift=0;
  if(shift!==oldShift){if(shift)arrow.style.setProperty('--next-arrow-shift',shift+'px');else arrow.style.removeProperty('--next-arrow-shift');}
  shiftedArrow=shift?arrow:null;
 }
 window.addEventListener('scroll',scheduleNextArrow,{passive:true});
 window.addEventListener('resize',scheduleNextArrow,{passive:true});
 window.addEventListener('pageshow',scheduleNextArrow);
 window.addEventListener('lena-layout-change',scheduleNextArrow);
 window.addEventListener('lena-refresh-reveal',scheduleNextArrow);
 if(window.visualViewport){window.visualViewport.addEventListener('resize',scheduleNextArrow,{passive:true});window.visualViewport.addEventListener('scroll',scheduleNextArrow,{passive:true});}
 if('ResizeObserver'in window){var nextObserver=new ResizeObserver(scheduleNextArrow);sections.forEach(function(s){if(s.querySelector(':scope > .section-next'))nextObserver.observe(s);});}
 // No manual scroll, touchend or visualViewport resize handler resizes sections.
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav&&!nav.hidden){open(false);var hb=document.querySelector('.hero-menu-toggle');if(hb&&root.classList.contains('intro-at-top'))hb.focus({preventScroll:true});else button.focus({preventScroll:true});}else if(running&&['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))cancel();});
size(false);
scheduleNextArrow();
})();
(function(){var b=document.querySelector('.back-to-top');if(!b)return;function update(){b.hidden=window.scrollY<window.innerHeight*.65;if(b.hidden)return;var r=b.getBoundingClientRect(),under=document.elementsFromPoint(r.left+r.width/2,r.top+r.height/2).map(function(n){return n.closest("main > section");}).find(Boolean);b.classList.toggle("on-light",!!(under&&under.matches(".about,.biography,.masterclasses,.scholarships,.downloads")));}window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();})();

(function(){
 var root=document.documentElement,header=document.querySelector('.site-header'),button=document.querySelector('.menu-toggle'),nav=document.getElementById('navigation'),language=document.querySelector('.site-header .language'),brand=document.querySelector('.site-header .brand');
 if(!header||!button||!nav||!brand)return;
 
 root.classList.add('intro-enabled');brand.inert=false;
 function update(){
 var title=document.querySelector('.hero h1');
 var wasTop=root.classList.contains('intro-at-top');
 var top=window.scrollY<=8 || (title ? title.getBoundingClientRect().top>(wasTop?-8:8) : window.scrollY<=16);
 if(!nav.hidden){top=false;header.style.setProperty('--nav-panel-height',nav.offsetHeight+'px');}
 root.classList.toggle('intro-at-top',top);
 brand.inert=top;button.inert=top;if(language)language.inert=top;
 }
 var heroButton=document.querySelector('.hero-menu-toggle'); if(heroButton)heroButton.addEventListener('click',function(){button.click();update();button.focus({preventScroll:true});}); new MutationObserver(update).observe(nav,{attributes:true,attributeFilter:['hidden']}); window.addEventListener('scroll',update,{passive:true});function ready(){update();requestAnimationFrame(function(){update();header.removeAttribute('data-initializing');root.classList.add('header-ready');});} window.addEventListener('pageshow',ready);update();if(document.readyState==='complete')ready();
 // Keyboard users can reveal navigation directly without needing to scroll.
 document.addEventListener('keydown',function(e){if(e.key==='Tab'&&root.classList.contains('intro-at-top')){root.classList.remove('intro-at-top');brand.inert=false;button.inert=false;if(language)language.inert=false;}});
})();



(function(){
 var blocks=Array.from(document.querySelectorAll('main > section.section h2,main > section.section h3,main > section.section p,main > section.section .rule,main > section.section .recording-caption,main > section.section .download-links .utility-action,main > section.section .contact-save')).filter(function(el){return !el.querySelector('img,picture,video,iframe');});
 if(!blocks.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 blocks.forEach(function(el){el.classList.add('reveal-text');});
 document.documentElement.classList.add('text-reveal-ready');
 var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting)entry.target.classList.add('text-visible');else if(entry.boundingClientRect.bottom<=0||entry.boundingClientRect.top>=window.innerHeight)entry.target.classList.remove('text-visible');});},{rootMargin:'0px',threshold:0});
 blocks.forEach(function(el){observer.observe(el);});
})();


/* In-place multilingual transition; keep existing interactive nodes and menu state. */
(function(){
 var busy=false,root=document.documentElement;
 var selectors=['.skip','.brand','#navigation','.site-header .language','main','footer','.back-to-top'];
 function sync(a,b){
  // Calendar content is managed by concerts.js, not static language templates.
  if(a.nodeType===1&&a.matches('.hero-concert-drawer'))return;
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
  if(busy)return;busy=true;window.dispatchEvent(new Event('lena-cancel-navigation'));
  // The scroll anchor is captured just before applying translated content.
  var targets=Array.from(document.querySelectorAll('#navigation > a,#navigation summary,#navigation .subnav a,.brand-role,main .motto,main .cta-label,main .hero-role,main .section h2,main .section h3,main .section h4,main .section p,main .recording-caption,main .performance,main .work-description,main .download-links .utility-action,main .contact-save,main .section li,footer .rights')).filter(function(n,i,all){return !all.some(function(p){return p!==n&&p.contains(n);})&&!n.querySelector('img,picture,video,iframe');});
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{
   var response=await fetch(url.href);if(!response.ok)throw Error('Language unavailable');
   var doc=new DOMParser().parseFromString(await response.text(),'text/html');if(!doc.querySelector('main'))throw Error('Invalid language page');
   var languageAnimations=[];if(!reduced&&Element.prototype.animate){languageAnimations=targets.map(function(n){return n.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});});await Promise.all(languageAnimations.map(function(a){return a.finished;}));}
   var y=window.scrollY,edge=parseFloat(getComputedStyle(root).scrollPaddingTop)||74;
   function atReadingPosition(n){var r=n.getBoundingClientRect();return r.top<=edge&&r.bottom>edge;}
   var anchor=Array.from(document.querySelectorAll('main .portfolio-item[id]')).find(atReadingPosition)||Array.from(document.querySelectorAll('main > section')).find(atReadingPosition);
   var offset=anchor?anchor.getBoundingClientRect().top:0;
   selectors.forEach(function(s){var a=document.querySelector(s),b=doc.querySelector(s);if(a&&b)sync(a,b);});document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]').forEach(function(n){var k=n.hasAttribute('name')?'name':'property',b=doc.querySelector('meta['+k+'="'+n.getAttribute(k)+'"]');if(b)n.content=b.content;});document.querySelectorAll('link[rel="alternate"]').forEach(function(n){n.remove();});doc.querySelectorAll('link[rel="alternate"]').forEach(function(n){document.head.appendChild(document.importNode(n,true));});
   // Reconcile the hero explicitly even when dynamic sections differ in structure.
   ['.hero-language','.hero-identity','.hero-copy'].forEach(function(s){var a=document.querySelector(s),b=doc.querySelector(s);if(a&&b)sync(a,b);});
   root.lang=doc.documentElement.lang;document.title=doc.title;
   if(push)history.pushState(null,'',url.pathname+url.search+location.hash);
   if(y>8&&anchor&&anchor.isConnected){var bounds=anchor.getBoundingClientRect();var preserved=Math.max(edge-bounds.height+1,offset);var delta=bounds.top-preserved;if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});}
   languageAnimations.forEach(function(a){a.cancel();});targets.forEach(function(n){if(!reduced&&Element.prototype.animate&&n.isConnected)n.animate([{opacity:0},{opacity:1}],{duration:300});});
   window.dispatchEvent(new Event('lena-refresh-reveal'));
  }catch(e){location.href=url.href;}finally{busy=false;}
 }
 document.addEventListener('click',function(e){var a=e.target.closest('.site-header .language a,.hero-language a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;var url=new URL(a.href,location.href);if(url.origin!==location.origin)return;e.preventDefault();if(url.pathname!==location.pathname)change(url,true);},true);
 window.addEventListener('popstate',function(){var lang=/fr\.html$/.test(location.pathname)?'fr':/en\.html$/.test(location.pathname)?'en':'pl';if(root.lang!==lang)change(new URL(location.href),false);});
})();

/* Measure the photo boundary and position the hero footer without resizing sections
   when mobile browser chrome appears or disappears. */
(function(){
 var hero=document.querySelector('.hero'),photo=document.querySelector('.hero-photo'),copy=document.querySelector('.hero-copy');
 if(!hero||!photo||!copy)return;
 var pending=0;
 // 100svh is the viewport with browser controls visible, even if the page opens
 // while they are hidden. The probe never participates in document layout.
 var reference=document.createElement('span');
 reference.setAttribute('aria-hidden','true');
 reference.style.cssText='position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none;overflow:hidden;';
 document.body.appendChild(reference);
 function schedule(){if(!pending)pending=requestAnimationFrame(function(){pending=0;layout();});}
 function visibleHeight(){
  var v=window.visualViewport;
  if(v&&Math.abs(v.scale-1)>=.01)return null;
  return v?v.height:window.innerHeight;
 }
 function proportionalShift(relativeBottom,stageOffset,ratio){
  // Normal bottom distance = normal viewport - relativeBottom.
  // Multiply that distance by ratio; compensate for any stage centering.
  return relativeBottom*(ratio-1)-stageOffset;
 }
 function layout(){
  var currentHeight=visibleHeight();if(!currentHeight)return;
  var stage=hero.querySelector('.hero-stage'),staged=stage&&getComputedStyle(stage).display!=='contents';
  var h=(staged?stage:hero).getBoundingClientRect(),hr=hero.getBoundingClientRect(),p=photo.getBoundingClientRect();
  var m=copy.querySelector('.motto'),c=copy.querySelector('.cta'),arrow=copy.querySelector('.hero-secondary');
  var minimum=Math.max(m?m.offsetHeight:0,c?c.offsetHeight:0)+56;
  var available=Math.max(0,h.bottom-p.bottom);
  hero.style.setProperty('--hero-footer-height',Math.max(minimum,available,Math.min(160,h.height*.23))+'px');
  // Measure unshifted reference geometry before applying proportional offsets.
  hero.style.setProperty('--hero-quote-shift','0px');
  hero.style.setProperty('--hero-cta-shift','0px');
  var normalHeight=reference.getBoundingClientRect().height||currentHeight;
  var ratio=staged?currentHeight/normalHeight:1;
  var stageOffset=staged?h.top-hr.top:0;
  hero.style.setProperty('--hero-viewport-ratio',String(ratio));
  if(m&&c){
   c.style.marginTop=Math.max(0,m.offsetHeight-c.offsetHeight)+'px';
   c.style.setProperty('--cta-mid-offset','0px');c.style.setProperty('--cta-x-offset','0px');
   if(arrow){
    var q=m.getBoundingClientRect(),a=arrow.getBoundingClientRect(),b=c.getBoundingClientRect();
    var line=parseFloat(getComputedStyle(m,'::after').left)||0;
    var play=c.querySelector('.audio-play'),ring=play&&getComputedStyle(play,'::after'),pr=play&&play.getBoundingClientRect();
    var edge=pr&&ring?Math.max(b.right,pr.right-(parseFloat(ring.right)||0)*1.1-pr.width*.0666667):b.right;
    var inset=q.left+line*1.1-h.left;
    c.style.setProperty('--cta-x-offset',(h.right-inset-edge)+'px');
    var lift=parseFloat(getComputedStyle(hero).getPropertyValue('--hero-content-lift'))||0;
    var extra=staged?Math.max(0,hr.height-h.height)/2:0;
    c.style.setProperty('--cta-mid-offset',((q.bottom+a.top-extra)/2-(b.top+b.bottom)/2-lift/2)+'px');
   }
   var quoteBottom=m.getBoundingClientRect().bottom-h.top,ctaBottom=c.getBoundingClientRect().bottom-h.top;
   hero.style.setProperty('--hero-quote-shift',proportionalShift(quoteBottom,stageOffset,ratio)+'px');
   hero.style.setProperty('--hero-cta-shift',proportionalShift(ctaBottom,stageOffset,ratio)+'px');
  }
  window.dispatchEvent(new Event('lena-hero-position-change'));
 }
 if('ResizeObserver'in window){var ro=new ResizeObserver(schedule);ro.observe(hero);var stage=hero.querySelector('.hero-stage');if(stage)ro.observe(stage);ro.observe(photo);var motto=copy.querySelector('.motto');if(motto)ro.observe(motto);ro.observe(reference);}
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('pageshow',schedule);
 window.addEventListener('lena-layout-change',schedule);
 window.addEventListener('lena-refresh-reveal',schedule);
 if(window.visualViewport)window.visualViewport.addEventListener('resize',schedule,{passive:true});
 if(document.fonts)document.fonts.ready.then(schedule);
 layout();
})();
