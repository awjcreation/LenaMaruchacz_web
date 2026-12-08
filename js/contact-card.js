/* Contact card: tap to turn; press and hold, then release to download. */
(() => {
 const HOLD_MS=550, MOVE_PX=12;
 let press=null, suppress=null;
 function flip(card,back){
  const front=card.querySelector('.contact-flip-front');
  const reverse=card.querySelector('.contact-flip-back');
  const trigger=front?.querySelector('.contact-flip-trigger');
  if(!front||!reverse||!trigger)return;
  card.classList.toggle('is-flipped',back);
  front.inert=back; trigger.setAttribute('aria-expanded',String(back));
  reverse.inert=!back; reverse.setAttribute('aria-hidden',String(!back));
  (back?reverse.querySelector('.contact-flip-return'):trigger)?.focus({preventScroll:true});
 }
 function download(front){
  const a=document.createElement('a');
  const trigger=front.querySelector('.contact-flip-trigger');if(!trigger)return;
  a.href=trigger.href;a.download=trigger.getAttribute('download')||'lena-maruchacz.vcf';
  document.body.append(a);a.click();a.remove();
 }
 function clearPress(){
  if(!press)return;
  clearTimeout(press.timer);press.front.classList.remove('is-holding');press=null;
 }
 document.addEventListener('pointerdown',e=>{
  const front=e.target.closest('.contact-flip-front');
  if(!front||e.target.closest('.contact-flip-download')||e.button!==0||!e.isPrimary||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  if(e.pointerType==='mouse'&&matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  clearPress();suppress=null;
  press={front,id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),timer:0};
  press.timer=setTimeout(()=>{if(press?.front===front)front.classList.add('is-holding');},HOLD_MS);
 });
 document.addEventListener('pointermove',e=>{
  if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>MOVE_PX){
   suppress={front:press.front,until:performance.now()+800};clearPress();
  }
 },{passive:true});
 document.addEventListener('pointerup',e=>{
  if(!press||e.pointerId!==press.id)return;
  const {front,start,x,y}=press;clearPress();
  if(Math.hypot(e.clientX-x,e.clientY-y)>MOVE_PX)return;
  if(performance.now()-start>=HOLD_MS){
   suppress={front,until:performance.now()+800};
   download(front);
  }
 });
 document.addEventListener('pointercancel',e=>{if(press&&e.pointerId===press.id)clearPress();});
 document.addEventListener('dragstart',e=>{if(e.target.closest('.contact-flip-trigger')){e.preventDefault();clearPress();}});
 document.addEventListener('contextmenu',e=>{if(e.target.closest('.contact-flip-front')&&press)e.preventDefault();});
 document.addEventListener('click',e=>{
  const front=e.target.closest('.contact-flip-front');
  if(front&&e.target.closest('.contact-flip-download'))return;
  if(front&&!e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
   e.preventDefault();
   if(suppress?.front===front&&performance.now()<suppress.until&&e.detail!==0){suppress=null;return;}
   flip(front.closest('.contact-flip-card'),true);return;
  }
  const reverse=e.target.closest('.contact-flip-back');
  if(reverse&&!e.defaultPrevented&&!e.target.closest('img[data-contact-qr]')&&e.button===0){
   flip(reverse.closest('.contact-flip-card'),false);
  }
 });
 document.addEventListener('keydown',e=>{
  const front=e.target.closest('.contact-flip-front');
  if(front&&e.target.closest('.contact-flip-download'))return;
  if(front&&e.key==='Enter'&&e.shiftKey){e.preventDefault();download(front);}
  else if(front&&e.key===' '){e.preventDefault();flip(front.closest('.contact-flip-card'),true);}
  else if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
   const card=e.target.closest('.contact-flip-card.is-flipped');
   if(card){e.preventDefault();flip(card,false);}
  }
 });
 window.addEventListener('pagehide',clearPress);
 window.addEventListener('lena-cancel-navigation',clearPress);
})();
