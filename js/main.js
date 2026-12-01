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
function finish(){clearTimeout(timer);navigating=false;schedule();}
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;if(nav&&nav.contains(a))setOpen(false);var href=a.getAttribute('href');if(!href||href.charAt(0)!=='#'||href.length<2)return;var target=document.getElementById(href.slice(1));if(!target)return;e.preventDefault();clearTimeout(timer);navigating=true;active=target.closest('main > section');size(active);history.pushState(null,'',href);requestAnimationFrame(function(){target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});timer=setTimeout(finish,1100);});});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',function(){if(navigating){size(active);}else schedule();});
['touchstart','wheel'].forEach(function(n){window.addEventListener(n,function(){if(navigating)finish();},{passive:true});});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav&&!nav.hidden){setOpen(false);button.focus();}});
schedule();
})();
(function(){var b=document.querySelector('.back-to-top');if(!b)return;function update(){b.hidden=window.scrollY<window.innerHeight*.65;}window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);b.addEventListener('click',function(){window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});update();})();
