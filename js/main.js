(function(){
'use strict';
var root=document.documentElement, main=document.querySelector('main'), header=document.querySelector('.site-header'), nav=document.getElementById('navigation'), button=document.querySelector('.menu-toggle'), footer=document.querySelector('footer');
var timing={menuClose:400,link:850,arrow:750};
var sections=Array.from(main.querySelectorAll(':scope > section')), frame=0, generation=0, running=false;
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

// A single text-reveal controller. Navigation moves the viewport; only CSS fades text.
var revealObserver=null,revealFrame=0,revealNodes=new Set();
var revealSelector='main > section.section h2,main > section.section h3,main > section.section h4,main > section.section p,main > section.section li,main > section.section .recording-caption,main > section.section .download-links .utility-action,main > section.section .contact-save,main > section.section .lm-date,main > section.section .lm-event-body,main > section.section .lm-year > summary > span';
function inView(n){
 var r=n.getBoundingClientRect(),v=window.visualViewport,normal=v&&Math.abs(v.scale-1)<.01,top=normal?v.offsetTop:0;
 var upper=top+inset(),lower=top+visibleHeight();
 return r.width>0&&r.height>0&&Math.min(r.bottom,lower)-Math.max(r.top,upper)>=1;
}
function updateReveal(n,visible){
 if(!visible){n.classList.remove('text-visible');return;}
 if(running||root.classList.contains('language-transition'))return;
 if(!n.classList.contains('text-visible')){
  getComputedStyle(n).opacity;
  n.classList.add('text-visible');
 }
}
function revealNow(){
 if(!revealObserver)return;
 var candidates=new Set(Array.from(document.querySelectorAll(revealSelector)).filter(function(n){return !n.querySelector('img,picture,video,iframe');}));
 var next=new Set(Array.from(candidates).filter(function(n){for(var p=n.parentElement;p&&p!==main;p=p.parentElement){if(candidates.has(p))return false;}return true;}));
 revealNodes.forEach(function(n){if(!next.has(n)){revealObserver.unobserve(n);n.classList.remove('reveal-text','text-visible');}});
 next.forEach(function(n){
  if(!revealNodes.has(n)){n.classList.add('reveal-text');revealObserver.observe(n);}
  updateReveal(n,inView(n));
 });
 revealNodes=next;
}
function scheduleReveal(){
 if(revealObserver&&!revealFrame)revealFrame=requestAnimationFrame(function(){revealFrame=0;revealNow();});
}
function initReveal(){
 if(!('IntersectionObserver' in window)||reduced())return;
 revealObserver=new IntersectionObserver(function(entries){
  entries.forEach(function(entry){if(revealNodes.has(entry.target))updateReveal(entry.target,entry.isIntersecting&&inView(entry.target));});
 },{rootMargin:'-'+Math.round(inset())+'px 0px 0px 0px',threshold:[0,.01,.1]});
 root.classList.add('text-reveal-ready');
 revealNow();
 new MutationObserver(scheduleReveal).observe(main,{childList:true,subtree:true});
 main.addEventListener('toggle',scheduleReveal,true);
 window.addEventListener('resize',scheduleReveal,{passive:true});
 window.addEventListener('pageshow',scheduleReveal);
 window.addEventListener('lena-layout-change',scheduleReveal);
 window.addEventListener('lena-reveal-resume',scheduleReveal);
 if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleReveal,{passive:true});
}
function cancel(sync){generation++;cancelAnimationFrame(frame);frame=0;running=false;if(sync!==false)scheduleReveal();}
function destination(target){if(!target||target.id==='main')return 0;return Math.max(0,Math.min(root.scrollHeight-viewport(),window.scrollY+target.getBoundingClientRect().top-inset()-(parseFloat(getComputedStyle(target).scrollMarginTop)||0)));}
function finishNavigation(token){
 if(token!==generation)return;
 frame=0;running=false;
 scheduleSectionNav();
 scheduleReveal();
}
async function go(target,speed){
 cancel(false);var token=generation;running=true;
 if(menuClosing)await menuClosing.finished.catch(function(){});
 if(root.classList.contains('language-transition'))await new Promise(function(resolve){window.addEventListener('lena-reveal-resume',resolve,{once:true});});
 if(token!==generation)return;
 if(!target||target.id==='main')size(true);else fitTarget(target);
 var start=window.scrollY,end=destination(target),duration=speed,t0=null;
 if(reduced()||Math.abs(end-start)<1){
  window.scrollTo({top:end,behavior:'instant'});finishNavigation(token);return;
 }
 function step(now){
  if(token!==generation)return;
  if(t0===null)t0=now;
  var p=Math.min(1,(now-t0)/duration),e=p*p*p*(10+p*(-15+6*p));
  window.scrollTo({top:start+(end-start)*e,behavior:'instant'});
  if(p<1)frame=requestAnimationFrame(step);
  else finishNavigation(token);
 }
 frame=requestAnimationFrame(step);
}
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;var href=a.getAttribute('href'),fromMenu=nav&&nav.contains(a);if(!href||href.charAt(0)!=='#'||href.length<2)return;var target=document.getElementById(href.slice(1));if(!target)return;e.preventDefault();if(fromMenu)open(false);history.pushState(null,'',href);go(target,timing.link);});
['wheel','touchstart'].forEach(function(n){window.addEventListener(n,function(){if(running)cancel();},{passive:true});});
window.addEventListener('lena-cancel-navigation',cancel);
window.addEventListener('lena-refresh-reveal',scheduleReveal);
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
 // Fixed section navigation: follow the visible viewport without resizing content.
 var sectionNav=document.querySelector('.section-nav'),sectionNavFrame=0,heroQuoteCtaCenter=null;
 var navButtons=sectionNav?Array.from(sectionNav.querySelectorAll('button[data-section-action]')):[];
 function currentSectionIndex(){
  var v=window.visualViewport,edge=inset()+(v&&Math.abs(v.scale-1)<.01?v.offsetTop:0);
  var index=sections.findIndex(function(s){return s.getBoundingClientRect().bottom>edge+3;});
  return index<0?sections.length-1:index;
 }
 function scheduleSectionNav(){if(sectionNav&&!sectionNavFrame)sectionNavFrame=requestAnimationFrame(updateSectionNav);}
 function sectionNavGeometry(visible,topInset,bottomLimit,quoteCtaCenter){
  var room=visible-topInset-bottomLimit;
  if(room<128)return null;
  // Center the entire four-button rail on the visible quote and CTA block.
  var desired=Number.isFinite(quoteCtaCenter)?quoteCtaCenter:visible-bottomLimit-88;
  var height=Math.max(32,Math.min(44,room/4,(desired-topInset)/2,(visible-bottomLimit-desired)/2));
  var bottom=Math.max(bottomLimit,Math.min(visible-topInset-4*height,visible-desired-2*height));
  return {bottom:bottom,height:height,center:visible-bottom-2*height};
 }
 function updateSectionNav(){
  sectionNavFrame=0;
  if(!sectionNav)return;
  var v=window.visualViewport,zoomed=v&&Math.abs(v.scale-1)>=.01,index=currentSectionIndex();
  var visible=v&&!zoomed?v.height:viewport();
  var offset=v&&!zoomed?Math.max(0,viewport()-v.height-v.offsetTop):0;
  // The hero quote and CTA define one viewport-relative center for every section.
  var safeBottom=parseFloat(getComputedStyle(root).getPropertyValue('--section-nav-safe-bottom'))||0;
  var geometry=sectionNavGeometry(visible,inset()+8,safeBottom+12,heroQuoteCtaCenter);
  var hidden=!!zoomed||!geometry;
  if(sectionNav.hidden!==hidden)sectionNav.hidden=hidden;
  if(hidden)return;
  function navStyle(name,value){if(sectionNav.style.getPropertyValue(name)!==value)sectionNav.style.setProperty(name,value);}
  navStyle('--section-nav-offset',offset+'px');
  navStyle('--section-nav-bottom',geometry.bottom+'px');
  navStyle('--section-nav-target',geometry.height+'px');
  navButtons.forEach(function(b){
   var action=b.dataset.sectionAction;
   var disabled=(action==='home'||action==='previous')?index===0:index===sections.length-1;
   if(b.disabled!==disabled)b.disabled=disabled;
  });
  var middle=(v&&!zoomed?v.offsetTop:0)+visible-geometry.bottom-2*geometry.height;
  var behind=sections.find(function(s){var r=s.getBoundingClientRect();return r.top<=middle&&r.bottom>middle;});
  sectionNav.classList.toggle('on-light',!!(behind&&behind.matches('.about,.biography,.masterclasses,.scholarships,.downloads')));
 }
 if(sectionNav)sectionNav.addEventListener('click',function(e){
  var b=e.target.closest('button[data-section-action]');if(!b||b.disabled)return;
  var index=currentSectionIndex(),action=b.dataset.sectionAction;
  var targetIndex=action==='home'?0:action==='contact'?sections.length-1:action==='previous'?index-1:index+1;
  if(targetIndex<0||targetIndex>=sections.length||targetIndex===index)return;
  var target=targetIndex===0?null:sections[targetIndex];
  if(target)history.pushState(null,'','#'+target.id);
  else history.pushState(null,'',location.pathname+location.search);
  go(target,timing.arrow);
 });
 window.addEventListener('scroll',scheduleSectionNav,{passive:true});
 window.addEventListener('resize',scheduleSectionNav,{passive:true});
 window.addEventListener('pageshow',scheduleSectionNav);
 window.addEventListener('lena-layout-change',scheduleSectionNav);
 window.addEventListener('lena-hero-position-change',function(e){
  if(e.detail&&Number.isFinite(e.detail.quoteCtaCenter)){heroQuoteCtaCenter=e.detail.quoteCtaCenter;scheduleSectionNav();}
 });
 window.addEventListener('lena-refresh-reveal',scheduleSectionNav);
 if(window.visualViewport){window.visualViewport.addEventListener('resize',scheduleSectionNav,{passive:true});window.visualViewport.addEventListener('scroll',scheduleSectionNav,{passive:true});}
 if('ResizeObserver'in window){var navObserver=new ResizeObserver(scheduleSectionNav);sections.forEach(function(s){navObserver.observe(s);});}
 // No manual scroll, touchend or visualViewport resize handler resizes sections.
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav&&!nav.hidden){open(false);var hb=document.querySelector('.hero-menu-toggle');if(hb&&root.classList.contains('intro-at-top'))hb.focus({preventScroll:true});else button.focus({preventScroll:true});}else if(running&&['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' '].includes(e.key))cancel();});
initReveal();
size(false);
scheduleSectionNav();
})();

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



/* In-place multilingual transition; keep existing interactive nodes and menu state. */
(function(){
 var busy=false,root=document.documentElement;
 var selectors=['.skip','.brand','#navigation','.site-header .language','main','footer','.section-nav'];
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
   var languageAnimations=[];window.dispatchEvent(new Event('lena-cancel-navigation'));root.classList.add('language-transition');if(!reduced&&Element.prototype.animate){targets=targets.filter(function(n){var r=n.getBoundingClientRect();return r.height>0&&r.width>0&&r.bottom>0&&r.top<window.innerHeight&&parseFloat(getComputedStyle(n).opacity)>0;});languageAnimations=targets.map(function(n){return n.animate([{opacity:getComputedStyle(n).opacity},{opacity:0}],{duration:200,fill:'forwards'});});await Promise.all(languageAnimations.map(function(a){return a.finished;}));}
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
   languageAnimations.forEach(function(a){a.cancel();});var fadeIn=[];targets.forEach(function(n){if(!reduced&&Element.prototype.animate&&n.isConnected)fadeIn.push(n.animate([{opacity:0},{opacity:1}],{duration:300}));});
   window.dispatchEvent(new Event('lena-refresh-reveal'));
   await Promise.all(fadeIn.map(function(a){return a.finished.catch(function(){});}));
  }catch(e){location.href=url.href;}finally{root.classList.remove('language-transition');busy=false;window.dispatchEvent(new Event('lena-reveal-resume'));}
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
  var m=copy.querySelector('.motto'),c=copy.querySelector('.cta');
  var minimum=Math.max(m?m.offsetHeight:0,c?c.offsetHeight:0)+56;
  var available=Math.max(0,h.bottom-p.bottom);
  hero.style.setProperty('--hero-footer-height',Math.max(minimum,available,Math.min(160,h.height*.23))+'px');
  // Measure unshifted reference geometry before applying proportional offsets.
  hero.style.setProperty('--hero-quote-shift','0px');
  var normalHeight=reference.getBoundingClientRect().height||currentHeight;
  var ratio=staged?currentHeight/normalHeight:1;
  var stageOffset=staged?h.top-hr.top:0;
  hero.style.setProperty('--hero-viewport-ratio',String(ratio));
  var quoteCtaCenter=null;
  if(m&&c){
   c.style.marginTop=Math.max(0,m.offsetHeight-c.offsetHeight)+'px';
   c.style.setProperty('--cta-mid-offset','0px');c.style.setProperty('--cta-x-offset','0px');
   // Apply the original quote positioning first, then align the CTA to its text.
   var quoteBottom=m.getBoundingClientRect().bottom-h.top;
   hero.style.setProperty('--hero-quote-shift',proportionalShift(quoteBottom,stageOffset,ratio)+'px');
   var author=m.querySelector('.motto-author'),authorBox=(author||m).getBoundingClientRect();
   var b=c.getBoundingClientRect(),bars=c.querySelector('.audio-bars'),label=c.querySelector('.cta-label'),play=c.querySelector('.audio-play');
   var barBox=bars?bars.getBoundingClientRect():b,labelBox=label?label.getBoundingClientRect():b,pr=play?play.getBoundingClientRect():b;
   var ring=play&&getComputedStyle(play,'::after');
   // Pseudo-element insets are negative for the ring around the play icon.
   var ringTop=pr.top+(ring?(parseFloat(ring.top)||0)*1.1:0),ringBottom=pr.bottom-(ring?(parseFloat(ring.bottom)||0)*1.1:0);
   var visualTop=Math.min(barBox.top,labelBox.top,pr.top,ringTop);
   var visualBottom=Math.max(barBox.bottom,labelBox.bottom,pr.bottom,ringBottom);
   var availableGap=hr.top+currentHeight-12-authorBox.bottom-(visualBottom-visualTop);
   var gap=Math.max(0,Math.min(27*ratio,availableGap));
   // Keep the entire CTA out of the navigation hit strip on narrow screens.
   var rootStyle=getComputedStyle(document.documentElement);
   var navSpace=(parseFloat(rootStyle.getPropertyValue('--section-nav-hit-width'))||56)+(parseFloat(rootStyle.getPropertyValue('--section-nav-safe-right'))||0)+4;
   var visualRight=Math.max(b.right,labelBox.right,barBox.right,pr.right-(ring?(parseFloat(ring.right)||0)*1.1:0));
   var xOffset=Math.min(authorBox.left-barBox.left,hr.right-navSpace-visualRight);
   c.style.setProperty('--cta-x-offset',xOffset+'px');
   var ctaOffset=authorBox.bottom+gap-visualTop;
   c.style.setProperty('--cta-mid-offset',ctaOffset+'px');
   // Use the visual extent from the top of the quote to the bottom of the CTA.
   quoteCtaCenter=(Math.min(m.getBoundingClientRect().top,visualTop+ctaOffset)+Math.max(authorBox.bottom,visualBottom+ctaOffset))/2-hr.top;
  }
  window.dispatchEvent(new CustomEvent('lena-hero-position-change',{detail:{quoteCtaCenter:quoteCtaCenter}}));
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
