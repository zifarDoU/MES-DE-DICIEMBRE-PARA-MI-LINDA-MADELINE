'use strict';
const $=id=>document.getElementById(id);
const cards=[
  {
    "image": "panel-1.webp",
    "title": "AMORCITOOO ♡",
    "name": "Sorpresita 1",
    "text": "Quería hacerte esta pequeñita sorpresa amorcito. Sé que no te lo esperabas, o tal vez si? SKJKSJ no sé amorcito pero espero te guste, quise hacerte una versión de ella, solo para ti."
  },
  {
    "image": "panel-2.webp",
    "title": "MI COPITO DE NIEVEE",
    "name": "Sorpresita 2",
    "text": "Me gusta hacer cositas para ti amor, aunque sean pequeñas; haces mi mundo muy bonito y te mereces todo lo bonito de este mundo. Los días más normales se vuelven especiales con tu sola presencia amor, eres especial para mi. ♡"
  },
  {
    "image": "panel-3.webp",
    "title": "FRESITAAAAA",
    "name": "Sorpresita 3",
    "text": "Esta tarjeta es para recalcar que me gustan las fresas y este Shin-chan básicamente nos representa a los dos amor JSJSJS te amito muchito mi vidita."
  },
  {
    "image": "panel-4.webp",
    "title": "Para mi Samanthita ♡",
    "name": "Sorpresita 4",
    "text": "Un ramito de fresitas (si amor otra vez KSJSKJS) para mi copito de nieve y mi espiritu de la navidad. Eres muy increible mi amorcito, espero que siempre tengas encuenta que aquí hay una personita que te ama con todo su corazoncito. ♡"
  }
];
const seen=new Set();let opened=false,ready=false,completed=false,current=null,transitioning=false;const scene=$('scene'),cake=$('cake'),dialog=$('note'),audio=$('audio');
function send(action){if(parent!==window)parent.postMessage({channel:'am-caja11',action},'*')}
function fit(){const stage=$('stage');$('scale').style.setProperty('--fit',String(Math.min(stage.clientWidth/600,stage.clientHeight/520,1.12)*.93));}
new ResizeObserver(fit).observe($('stage'));fit();
// Stacked circular layers form the sides of a real CSS 3D cake.
for(let z=2;z<=54;z+=1.5){const d=document.createElement('div');d.className='disc';d.style.setProperty('--z',z+'px');d.style.setProperty('--c',z>31?'#f3a4b5':z>26?'#ffe4b0':'#f5cc4c');cake.append(d);}
const cakeTop=document.createElement('div');cakeTop.className='cake-top';cakeTop.textContent='A + M';cake.append(cakeTop);
[[-28,-22,'#e77878'],[28,-22,'#83b5bd'],[-28,24,'#f5cd68'],[28,24,'#c899cb']].forEach(([x,y,color])=>{const c=document.createElement('div');c.className='candle';c.style.setProperty('--x',x+'px');c.style.setProperty('--y',y+'px');c.style.setProperty('--c',color);const f=document.createElement('span');f.className='flame';c.append(f);cake.append(c);});
function play(){audio.volume=.25;audio.play().then(()=>{$('music').textContent='♫ Pausar';$('music').setAttribute('aria-pressed','true');}).catch(()=>{$('music').textContent='♫ Música';$('music').setAttribute('aria-pressed','false');});}
$('music').onclick=()=>{if(audio.paused)play();else{audio.pause();$('music').textContent='♫ Música';$('music').setAttribute('aria-pressed','false');}};
$('exit').onclick=()=>{audio.pause();if(parent!==window)send('exit');else location.href='../index.html';};
function refresh(){ $('count').textContent=`${seen.size} de 4 sorpresitas · ${seen.size===4?'¡Ya puedes leer tu cartita!':'Toca los panelitos'}`; $('finish').disabled=seen.size!==4;document.querySelectorAll('[data-panel]').forEach(el=>el.querySelector('.inside').classList.toggle('seen',seen.has(+el.dataset.panel)));document.querySelectorAll('[data-note]').forEach(el=>{const i=+el.dataset.note;el.classList.toggle('seen',seen.has(i));el.textContent=cards[i].name+(seen.has(i)?' ✓':' ♡');});}
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// Lift the physical paper from its matching panel, independent of which control was clicked.
async function extractCard(i,final=false){
 if(reducedMotion())return;
 const source=final?$('cake'):document.querySelector(`[data-panel="${i}"] .inside`);
 let r=source.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.left>innerWidth||r.right<0){$('stage').scrollIntoView({block:'center',behavior:'instant'});r=source.getBoundingClientRect();}
 if(final)r=$('cake').querySelector('.cake-top').getBoundingClientRect();
 const w=Math.min(220,innerWidth*.58),h=w*(final?.72:1.08),x=Math.max(10,Math.min(innerWidth-10,r.left+r.width/2)),y=Math.max(10,Math.min(innerHeight-10,r.top+r.height/2));
 const flyer=document.createElement('div');flyer.className='paper-flight'+(final?' envelope-flight':'');flyer.setAttribute('aria-hidden','true');flyer.style.cssText=`width:${w}px;height:${h}px;left:${innerWidth/2-w/2}px;top:${innerHeight/2-h/2}px`;
 if(final){flyer.innerHTML='<div class="envelope-back"></div><div class="envelope-letter"><strong>OLA MI AMOOOR ♡</strong><small>DE NUEVO TE DIGOOOO, FELIZ 11 DE DICIEMBRE MI PRINCECITA DE NAVIDAAAD</small><span>✧</span></div><div class="envelope-pocket"></div><div class="envelope-flap"></div><div class="envelope-seal">♡</div>';}else{const c=cards[i];const im=document.createElement('img');im.src='imagenes/'+c.image;const title=document.createElement('strong');title.textContent=c.title;flyer.append(im,title);source.classList.add('lifting');}
 document.body.append(flyer);const dx=x-innerWidth/2,dy=y-innerHeight/2,scale=Math.max(.15,Math.min(.8,r.width/w));
 try{await flyer.animate([{transform:`translate(${dx}px,${dy}px) scale(${scale}) rotate(-8deg) rotateX(40deg)`,opacity:1},{transform:`translate(${dx*.65}px,${dy*.65-48}px) scale(${Math.min(.95,scale+.2)}) rotate(-9deg)`,offset:.35},{transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1}],{duration:final?700:760,easing:'cubic-bezier(.2,.75,.25,1)',fill:'forwards'}).finished;
 if(final){
   const flap=flyer.querySelector('.envelope-flap'),seal=flyer.querySelector('.envelope-seal'),letter=flyer.querySelector('.envelope-letter');
   await seal.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).finished;
   await flap.animate([{transform:'scaleY(1)'},{transform:'scaleY(0)'},{transform:'scaleY(-1)'}],{duration:480,easing:'ease-in-out',fill:'forwards'}).finished;
   flyer.classList.add('flap-open');
   // The opaque front pocket stays in front until the sheet clears its top edge.
   await letter.animate([{transform:'translateY(0)'},{transform:`translateY(-${h+4}px)`}],{duration:760,easing:'cubic-bezier(.25,.65,.2,1)',fill:'forwards'}).finished;
   flyer.querySelectorAll(':scope > div:not(.envelope-letter):not(.envelope-seal)').forEach(el=>el.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}));
   await letter.animate([{transform:`translateY(-${h+4}px)`},{transform:'translateY(0) scale(1.22)'}],{duration:420,easing:'ease-in-out',fill:'forwards'}).finished;
 }
 }finally{flyer.remove();source.classList.remove('lifting');}
}
async function showNote(i){if(!ready||dialog.open||transitioning)return;transitioning=true;try{await extractCard(i);current=i;const c=cards[i];dialog.classList.remove('final-note');$('noteImage').hidden=false;$('noteImage').src='imagenes/'+c.image;$('noteImage').alt=c.title;$('noteEyebrow').textContent=`SORPRESITA ${i+1} DE 4`;$('noteTitle').textContent=c.title;$('noteText').textContent=c.text;$('noteOkay').textContent='Guardar en mi corazoncito ♡';dialog.showModal();}finally{transitioning=false;}}
function closeNote(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{if(Number.isInteger(current)){seen.add(current);refresh();}current=null;});$('close').onclick=closeNote;$('noteOkay').onclick=closeNote;
for(let i=0;i<4;i++){const b=document.createElement('button');b.dataset.note=i;b.textContent=cards[i].name+' ♡';b.onclick=()=>showNote(i);$('panelButtons').append(b);}
const panelEls=[...document.querySelectorAll('[data-panel]')];
for(const el of panelEls){const inside=el.querySelector('.inside');inside.onclick=()=>showNote(+el.dataset.panel);for(let j=0;j<4;j++){const point=document.createElement('i');point.className='hit-corner';point.setAttribute('aria-hidden','true');inside.append(point);}}
function hitPolygon(x,y,points){let sign=0;for(let j=0;j<4;j++){const a=points[j],b=points[(j+1)%4],cross=(b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x);if(Math.abs(cross)<.01)continue;const s=Math.sign(cross);if(sign&&s!==sign)return false;sign=s;}return !!sign;}
$('stage').addEventListener('click',ev=>{if(!ready||transitioning||dialog.open||ev.detail===0)return;for(const el of panelEls){const pts=[...el.querySelectorAll('.hit-corner')].map(p=>p.getBoundingClientRect());if(hitPolygon(ev.clientX,ev.clientY,pts)){ev.preventDefault();ev.stopPropagation();showNote(+el.dataset.panel);return;}}},true);
function openBox(){if(opened)return;opened=true;$('open').disabled=true;$('open').textContent='Acercándonos…';if(audio.paused)play();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches; $('stage').classList.add('approach');setTimeout(()=>{scene.classList.add('opened');$('open').textContent='Abriendo…';$('hint').textContent='Una cajita llena de cositas para ti ♡';setTimeout(()=>{ready=true;$('open').hidden=true;$('explore').hidden=false;refresh();},reduced?0:2000);},reduced?0:1200);}
$('open').onclick=openBox;$('lid').onclick=openBox;
$('candles').onclick=()=>{cake.classList.toggle('blown');if(cake.classList.contains('blown')&&!reducedMotion()){cake.querySelectorAll('.candle').forEach(c=>{const s=document.createElement('span');s.className='smoke';c.append(s);s.addEventListener('animationend',()=>s.remove(),{once:true});});}$('candles').textContent=cake.classList.contains('blown')?'Encender velitas ✨':'Soplar velitas ✨';};
$('finish').onclick=async()=>{if(seen.size!==4||dialog.open||transitioning)return;transitioning=true;try{await extractCard(0,true);current='final';dialog.classList.add('final-note');$('noteImage').hidden=true;$('noteImage').src='imagenes/panel-4.webp';$('noteImage').alt='Shin-chan con flores';$('noteEyebrow').textContent='HECHO CON AMOR';$('noteTitle').textContent='OLA MI AMOOOR ♡';$('noteText').textContent='DE NUEVO TE DIGOOOO, FELIZ 11 DE DICIEMBRE MI PRINCECITA DE NAVIDAAAD, amor por si te lo preguntas sí, vi lo que me enviaste y yo dije mmm tengo que ponerlo en el calendario pq te gustó perooo obviamente a mi manera JKSJSKSJK, me encanta que me enseñes las cosas que te gustan amorcito y en este caso pude plasmar obviamente no 1 a 1 porque la cajita que enviaste era de cumpleaños pero ahí la tienes amor. Espero que te esté gustando las pequeñas cositas que he estado colocando para ti estos 11 días que ya van de Diciembre, espero que de nuevo te quedes en shock aunque sea un poquito mi amorcito JSSJSJSJ. Como dije, te va a gustar esta pequeñita sorpresa. Te amito muchísimo mi niña bella, mi lucesita de navidad con musiquita SKSKS, mi bella Madelinda. ♡';$('noteOkay').textContent='Cerrar cartita ♡';dialog.showModal();if(!completed){completed=true;send('read');}$('finish').textContent='Volver a leer la cartita ♡';}finally{transitioning=false;}};
