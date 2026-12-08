/* Photo lightbox — independent of the film player and language transitions. */
(() => {
 const root=document.documentElement;
 const labels={
  pl:{close:'Zamknij powiększenie',view:'Powiększenie zdjęcia'},
  fr:{close:'Fermer l’agrandissement',view:'Photographie agrandie'},
  en:{close:'Close enlarged photo',view:'Enlarged photograph'}
 };
 let dialog,photo,close,stage,trigger=null;
 function build(){
  dialog=document.createElement('dialog');
  dialog.className='site-photo-dialog';
  dialog.innerHTML='<div class="site-photo-bar"><button type="button" class="site-photo-close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="site-photo-stage"><img alt=""></div>';
  photo=dialog.querySelector('img');close=dialog.querySelector('button');stage=dialog.querySelector('.site-photo-stage');
  close.addEventListener('click',()=>dialog.close());
  stage.addEventListener('click',e=>{if(e.target===stage)dialog.close();});
  dialog.addEventListener('close',()=>{
   if(dialog.open)return;
   root.classList.remove('site-photo-open');
   photo.removeAttribute('src');photo.alt='';
   const previous=trigger;trigger=null;
   if(previous&&previous.isConnected)previous.focus({preventScroll:true});
  });
  document.body.append(dialog);
 }
 function openPhoto(img){
  const src=img.currentSrc||img.src;
  if(!src)return;
  if(!dialog)build();
  if(dialog.open)return;
  if(typeof dialog.showModal!=='function'){window.open(src,'_blank','noopener');return;}
  const w=labels[root.lang]||labels.en;
  trigger=img;
  dialog.classList.toggle('is-contact-qr',img.hasAttribute('data-contact-qr'));
  dialog.setAttribute('aria-label',img.hasAttribute('data-contact-qr')?img.alt:w.view+(img.alt?' – '+img.alt:''));
  close.setAttribute('aria-label',w.close);close.title=w.close;
  photo.alt=img.alt;photo.src=src;
  try{
   dialog.showModal();root.classList.add('site-photo-open');
   close.focus({preventScroll:true});
  }catch(err){
   trigger=null;photo.removeAttribute('src');
   root.classList.remove('site-photo-open');
   window.open(src,'_blank','noopener');
  }
 }
 document.addEventListener('click',e=>{
  const img=e.target.closest('img[data-photo-zoom]');
  if(img&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();openPhoto(img);}
 });
 document.addEventListener('keydown',e=>{
  const img=e.target.closest('img[data-photo-zoom]');
  if(img&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPhoto(img);}
 });
 window.addEventListener('pagehide',()=>{if(dialog&&dialog.open)dialog.close();});
})();
