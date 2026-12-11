'use strict';
const $=id=>document.getElementById(id);
const cards=[
 {image:'panel-1.webp',title:'HEHE-HEH! ♡',name:'Sorpresita 1',text:'Una sorpresita para ti amorcito ♡. Vi la cajita que me enseñaste y quise hacerte una versión de ella, solo para ti.'},
 {image:'panel-2.webp',title:'Mi amorcito',name:'Sorpresita 2',text:'Me gusta hacer cositas para ti porque tú haces bonito mi mundo. Hasta los días más normales se vuelven especiales si estoy contigo.'},
 {image:'panel-3.webp',title:'¡ACTION BEAM!',name:'Sorpresita 3',text:'¡ATAQUE DE AMOR! JSJSJS ♡. Este Shin-chan tiene una misión muy importante: hacer sonreír a mi niña bella.'},
 {image:'panel-4.webp',title:'Para mi Made ♡',name:'Sorpresita 4',text:'Un ramito virtual para mi copito de nieve. Te amito muchísimo, mi amorcito.'}
];
const seen=new Set();let opened=false,ready=false,completed=false,current=null;const scene=$('scene'),cake=$('cake'),dialog=$('note'),audio=$('audio');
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
function showNote(i){if(!ready||dialog.open)return;current=i;const c=cards[i];$('noteImage').src='imagenes/'+c.image;$('noteImage').alt=c.title;$('noteEyebrow').textContent=`SORPRESITA ${i+1} DE 4`;$('noteTitle').textContent=c.title;$('noteText').textContent=c.text;$('noteOkay').textContent='Guardar en mi corazoncito ♡';dialog.showModal();}
function closeNote(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{if(Number.isInteger(current)){seen.add(current);refresh();}current=null;});$('close').onclick=closeNote;$('noteOkay').onclick=closeNote;
for(let i=0;i<4;i++){const b=document.createElement('button');b.dataset.note=i;b.textContent=cards[i].name+' ♡';b.onclick=()=>showNote(i);$('panelButtons').append(b);}
document.querySelectorAll('[data-panel]').forEach(el=>el.querySelector('.inside').onclick=()=>showNote(+el.dataset.panel));
function openBox(){if(opened)return;opened=true;$('open').disabled=true;$('open').textContent='Acercándonos…';if(audio.paused)play();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches; $('stage').classList.add('approach');setTimeout(()=>{scene.classList.add('opened');$('open').textContent='Abriendo…';$('hint').textContent='Una cajita llena de cositas para ti ♡';setTimeout(()=>{ready=true;$('open').hidden=true;$('explore').hidden=false;refresh();},reduced?0:2000);},reduced?0:1200);}
$('open').onclick=openBox;$('lid').onclick=openBox;
$('candles').onclick=()=>{cake.classList.toggle('blown');$('candles').textContent=cake.classList.contains('blown')?'Encender velitas ✨':'Soplar velitas ✨';};
$('finish').onclick=()=>{if(seen.size!==4||dialog.open)return;current='final';$('noteImage').src='imagenes/panel-4.webp';$('noteImage').alt='Shin-chan con flores';$('noteEyebrow').textContent='HECHO CON AMOR';$('noteTitle').textContent='Feliz 11 de diciembre, amor ♡';$('noteText').textContent='Mi amorcito, me encantó que me enseñaras esa cajita tan linda y quería hacerte una a mi manera. Espero que te guste esta pequeñita sorpresa. Te amito muchísimo, mi niña bella. ♡';$('noteOkay').textContent='Cerrar cartita ♡';dialog.showModal();if(!completed){completed=true;send('read');}$('finish').textContent='Volver a leer la cartita ♡';};
