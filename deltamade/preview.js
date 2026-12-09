// Experimental day 25 access. Loaded after the calendar script.
(()=>{
 const enabled=new URLSearchParams(location.search).get('deltamade')==='1';
 if(!enabled)return;
 const original=showGift;
 let session=null;
 function open(){
  if(session)return;
  const resume=!media.paused, previousOverflow=document.body.style.overflow;
  const oldFocus=document.activeElement;
  media.pause(); closeHints();
  const dialog=document.createElement('dialog');
  dialog.setAttribute('aria-label','DELTAMADE — prueba experimental');
  dialog.style.cssText='position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:#080808;color:white;z-index:2147483647;box-sizing:border-box;overflow:hidden';
  dialog.innerHTML='<div style="display:flex;flex-direction:column;height:100%;height:100dvh"><header style="display:flex;align-items:center;gap:12px;padding:8px 12px;background:#17131c;color:#fff;font:14px system-ui;flex-wrap:wrap"><button type="button" style="background:#302738;color:white;border:1px solid #917b99;border-radius:8px;padding:8px 12px;cursor:pointer">‹ Calendario</button><strong>DELTAMADE · ALPHA 4.4</strong><span style="opacity:.75">Prueba · teclado y controles táctiles</span><button type="button" data-full style="margin-left:auto;background:#302738;color:white;border:1px solid #917b99;border-radius:8px;padding:8px 12px;cursor:pointer">⛶ Pantalla completa</button></header><iframe title="DELTAMADE" allow="autoplay; fullscreen" allowfullscreen style="flex:1;min-height:0;width:100%;border:0;background:black" ></iframe></div>';
  const frame=dialog.querySelector('iframe');
  const back=dialog.querySelector('button');
  session=dialog; document.body.style.overflow='hidden'; document.body.append(dialog);
  dialog.addEventListener('close',()=>{frame.remove();dialog.remove();session=null;document.body.style.overflow=previousOverflow;if(resume)start();oldFocus?.focus();},{once:true});
  const full=dialog.querySelector('[data-full]'), header=dialog.querySelector('header');
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches;
  const resize=()=>{const wide=innerWidth>innerHeight;header.style.padding=touch&&wide?'3px 6px':'8px 12px';header.querySelector('span').style.display=touch&&wide?'none':'';};
  const fullscreen=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();}else if(dialog.requestFullscreen){await dialog.requestFullscreen();}else if(dialog.webkitRequestFullscreen){dialog.webkitRequestFullscreen();}else{full.textContent='Pantalla ampliada';}}catch{full.textContent='Pantalla ampliada';}frame.contentWindow?.focus();};
  full.onclick=fullscreen;
  const sync=()=>{full.textContent=document.fullscreenElement?'⛶ Salir de pantalla completa':'⛶ Pantalla completa';resize();};
  window.addEventListener('resize',resize);document.addEventListener('fullscreenchange',sync);resize();
  dialog.addEventListener('close',()=>{window.removeEventListener('resize',resize);document.removeEventListener('fullscreenchange',sync);if(document.fullscreenElement===dialog)document.exitFullscreen().catch(()=>{});},{once:true});
  back.onclick=()=>dialog.close();
  frame.addEventListener('load',()=>{try{
   const d=frame.contentDocument;if(!d?.getElementById('canvas'))return;
   const script=d.createElement('script');script.src='mobile.js?v=44';d.head.append(script);frame.contentWindow.focus();
  }catch{}});
  frame.src='deltamade/index.html';dialog.showModal();
 }
 showGift=function(day){if(day===25){open();return;}return original(day);};
})();
