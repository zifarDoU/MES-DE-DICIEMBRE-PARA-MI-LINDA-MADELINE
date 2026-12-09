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
  dialog.innerHTML='<div style="display:flex;flex-direction:column;height:100%;height:100dvh"><header style="display:flex;align-items:center;gap:12px;padding:8px 12px;background:#17131c;color:#fff;font:14px system-ui;flex-wrap:wrap"><button type="button" style="background:#302738;color:white;border:1px solid #917b99;border-radius:8px;padding:8px 12px;cursor:pointer">‹ Calendario</button><strong>DELTAMADE · ALPHA 4.2</strong><span style="opacity:.75">Prueba · teclado · móvil: gira la pantalla</span></header><iframe title="DELTAMADE" allow="autoplay; fullscreen" style="flex:1;min-height:0;width:100%;border:0;background:black" ></iframe></div>';
  const frame=dialog.querySelector('iframe');
  const back=dialog.querySelector('button');
  session=dialog; document.body.style.overflow='hidden'; document.body.append(dialog);
  dialog.addEventListener('close',()=>{frame.remove();dialog.remove();session=null;document.body.style.overflow=previousOverflow;if(resume)start();oldFocus?.focus();},{once:true});
  back.onclick=()=>dialog.close();
  frame.addEventListener('load',()=>{try{
   const d=frame.contentDocument;if(!d?.getElementById('canvas'))return;
   const style=d.createElement('style');style.textContent='html,body{width:100%;height:100%;margin:0!important;background:#000!important;overflow:hidden!important} #gm4html5_div_id{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;display:flex!important;align-items:center!important;justify-content:center!important} #canvas{position:static!important;margin:0!important;width:min(100vw,133.333333vh)!important;height:min(75vw,100vh)!important;image-rendering:pixelated!important;object-fit:contain}';d.head.append(style);frame.contentWindow.focus();
  }catch{}});
  frame.src='deltamade/index.html';dialog.showModal();
 }
 showGift=function(day){if(day===25){open();return;}return original(day);};
})();
