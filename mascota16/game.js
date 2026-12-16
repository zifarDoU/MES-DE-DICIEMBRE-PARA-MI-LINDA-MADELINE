'use strict';
const $=id=>document.getElementById(id),preview=new URLSearchParams(location.search).get('preview')==='16',key='am-mascota16-v1'+(preview?'-preview':''),notifyKey=key+'-notify',validAcc=['none','bow','hat','scarf','star'],tasks=['pet','feed','play'];
const initial={born:false,name:'Copito',love:45,food:45,energy:75,acc:'none',done:[],read:false,sleep:false,lightOff:false};
let state={...initial,done:[]},storageOK=true;
const NOTIFY_INTERVAL=20*60*1000;
let notifyState={elapsed:0,lastTick:Date.now(),permissionAsked:false};
try{const saved=JSON.parse(localStorage.getItem(notifyKey)||'null');if(saved&&typeof saved==='object'){notifyState={...notifyState,elapsed:Number.isFinite(saved.elapsed)?Math.max(0,saved.elapsed):0,permissionAsked:saved.permissionAsked===true,lastTick:Date.now()};}}catch{}
try{let p=JSON.parse(localStorage.getItem(key)||'null');if(p&&typeof p==='object'){state={...initial,born:p.born===true,name:typeof p.name==='string'&&p.name.trim()?p.name.trim().slice(0,24):initial.name,acc:validAcc.includes(p.acc)?p.acc:'none',done:Array.isArray(p.done)?tasks.filter(x=>p.done.includes(x)):[],sleep:p.sleep===true,lightOff:typeof p.lightOff==='boolean'?p.lightOff:p.sleep===true};for(let k of ['love','food','energy'])state[k]=Number.isFinite(p[k])?Math.max(0,Math.min(100,p[k])):initial[k];state.read=state.born&&tasks.every(x=>state.done.includes(x))&&p.read===true;if(!state.born){state={...initial,done:[]}}}}catch{storageOK=false}
if(state.energy>=100||!state.lightOff)state.sleep=false;
const pet=$('pet'),scene=$('scene'),audio=$('audio');
let busy=false,playing=false,score=0,actionTimer=null,playTimer=null,wantsMusic=true,musicAttempt=0,letterVisible=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function save(){try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}catch{storageOK=false}return storageOK}
function saveNotify(){try{localStorage.setItem(notifyKey,JSON.stringify({elapsed:notifyState.elapsed,permissionAsked:notifyState.permissionAsked}));}catch{}}
function send(action){if(parent!==window)parent.postMessage({channel:'am-mascota16',action},location.protocol==='file:'?'*':location.origin);else if(action==='exit')location.href='../index.html'}
function msg(t){$('sceneMsg').textContent=t}
function ready(){return state.born&&tasks.every(x=>state.done.includes(x))}
function needLabel(kind){return kind==='sleep'?'dormir un ratito':kind==='play'?'jugar contigo':'recibir mimitos';}
function pickNeed(){if(state.sleep||state.energy<35)return 'sleep';if(state.love<55)return 'pet';if(state.energy>70&&state.love>=55)return 'play';return state.love<=state.energy?'pet':'play';}
function triggerNeedNotification(){if(!state.born||!document.hasFocus())return;const kind=pickNeed(),petName=state.name||'Tu mascotita';const text=`${petName} quiere ${needLabel(kind)} ♡`;msg(text);burst(kind==='play'?'✦':'♡',kind==='play'?6:4);if('Notification' in window){const show=()=>{try{new Notification(petName,{body:text,icon:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text y="50" font-size="44">🐰</text></svg>'});}catch{}};if(Notification.permission==='granted')show();else if(Notification.permission==='default'&&!notifyState.permissionAsked){notifyState.permissionAsked=true;saveNotify();Notification.requestPermission().then(p=>{if(p==='granted')show();}).catch(()=>{});}}}
const accessories={none:'',bow:'<path d="M130 87Q92 57 93 87Q93 111 130 93Q167 111 167 87Q168 57 130 87Z" fill="#bc5277" stroke="#873b60" stroke-width="2"/><circle cx="130" cy="89" r="9" fill="#f1a2b3"/>',hat:'<path d="M94 86Q112 15 163 60L177 83Z" fill="#b8425a" stroke="#8a324c" stroke-width="2"/><rect x="89" y="80" width="91" height="15" rx="7" fill="#fff1dc"/><circle cx="162" cy="57" r="13" fill="#fff1dc"/>',scarf:'<path d="M52 169Q130 195 208 169L203 184Q130 210 57 184Z" fill="#a33d60"/><path d="M169 185L186 218L200 214L191 181Z" fill="#b34d70"/>',star:'<path d="M130 68L137 82L153 84L141 95L144 111L130 103L116 111L119 95L107 84L123 82Z" fill="#e8bb5b" stroke="#b98639" stroke-width="2"/>'};
function render(){
  $('egg').hidden=state.born;$('adopt').hidden=state.born;pet.hidden=!state.born;$('care').hidden=!state.born;$('bed').hidden=!state.born;$('bowl').hidden=!state.born;
  $('petName').textContent=state.name;$('acc').innerHTML=accessories[state.acc];
  scene.classList.toggle('sleep',state.lightOff);pet.classList.toggle('sleeping',state.sleep);
  $('zzz').hidden=!state.sleep;$('eyes').style.display=state.sleep?'none':'';$('closedEyes').style.display=state.sleep?'':'none';
  $('meters').innerHTML=[['Cariñito','love'],['Barriguita llena','food'],['Energía','energy']].map(([label,k])=>`<div class="meter"><label>${label}<b>${state[k]}%</b></label><div class="track" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${state[k]}"><i style="width:${state[k]}%"></i></div></div>`).join('');
  document.querySelectorAll('[data-acc]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.acc===state.acc)));
  document.querySelectorAll('[data-action]').forEach(b=>{b.disabled=busy||playing;b.dataset.action==='sleep'&&(b.textContent=state.lightOff?'☀ Encender luz':'☾ Apagar luz')});
  $('letterOpen').disabled=!ready();$('letterOpen').textContent=ready()?(state.read?'Volver a leer la cartita ♡':'Abrir cartita ♡'):'Cartita bloqueada ♡';
  $('mission').textContent=ready()?'¡Nuestra mascotita ya se siente en casita! Tu cartita está lista.':`Primeros cuidados · ${state.done.length}/3: acariciar, alimentar y jugar.`;
  $('letter').hidden=!letterVisible;$('keep').textContent=state.read?'Ya guardadito ♡':'Guardar en mi corazoncito ♡';$('keep').disabled=state.read&&storageOK;
  $('saveStatus').textContent=storageOK?'Tu compañerita te espera aquí cuando regreses. No pasa nada si te ausentas.':'No se pudo guardar en este navegador; puedes seguir jugando y descargar una postal.';
}
function burst(symbol='♡',n=7){for(let i=0;i<n;i++){let e=document.createElement('span');e.className='particle';e.textContent=symbol;e.style.left=(pos.x+(Math.random()-.5)*12)+'%';e.style.top=(100-pos.bottom-22+Math.random()*10)+'%';e.style.setProperty('--dx',((Math.random()-.5)*140)+'px');$('particles').append(e);setTimeout(()=>e.remove(),1450)}}
function hatch(){if(state.born||busy)return;busy=true;$('egg').classList.add('hatching');$('hatch').disabled=true;msg('¡Está naciendo nuestra mascotita!');setTimeout(()=>{state.born=true;busy=false;save();render();pet.classList.add('born');burst('✦',15);msg('¡Holaaa! Ponle un nombre y dale mucho cariño.');setTimeout(()=>pet.classList.remove('born'),800)},reduced?30:850)}
function finishTask(t){if(!state.done.includes(t))state.done.push(t);save();render()}
const center={x:50,bottom:12},bedPos={x:23.3,bottom:24},foodPos={x:66,bottom:10};
let pos={...center},moveId=0,lastWander=Date.now();
function moveTo(x,bottom,animate=true){pos={x,bottom};const n=++moveId;pet.style.left=x+'%';pet.style.bottom=bottom+'%';$('zzz').style.left=(x+7)+'%';$('zzz').style.top=(100-bottom-30)+'%';pet.classList.toggle('walking',animate&&!reduced);return new Promise(resolve=>setTimeout(()=>{if(n===moveId)pet.classList.remove('walking');resolve(n===moveId)},animate&&!reduced?620:0))}
function wake(){if(state.sleep){state.sleep=false;save();render();moveTo(center.x,center.bottom)}}
function refuse(message){busy=true;pet.classList.remove('happy','feed','walking');pet.classList.add('refuse');render();msg(message);setTimeout(()=>{busy=false;pet.classList.remove('refuse');render()},reduced?30:900)}
async function toggleLight(){state.lightOff=!state.lightOff;if(!state.lightOff){wake();save();render();msg('¡Lucecita encendida! ♡');return}if(state.energy>=100){state.sleep=false;save();render();refuse('¡No tengo sueñito! Puedo seguir despierta con la luz apagada.');return}busy=true;render();msg('Voy a mi camita…');await moveTo(bedPos.x,bedPos.bottom);state.sleep=true;busy=false;save();render();msg('Shhh… está soñando cositas bonitas.')}
async function action(t){if(!state.born||busy||playing)return;if(t==='sleep'){await toggleLight();return}if(t==='feed'&&state.food>=100){wake();refuse('¡No, gracias! Mi barriguita está llenita. ♡');return}wake();if(t==='play'){startPlay();return}busy=true;render();if(t==='feed'){msg('¡Voy por mi fresita!');await moveTo(foodPos.x,foodPos.bottom);pet.classList.add('feed');$('bowl').classList.add('eating');msg('Ñam ñam… ¡qué rica fresita!');}else{pet.classList.add('happy');msg('¡Le encantan tus mimitos! ♡');burst('♡')}$('eyes').style.display='none';$('closedEyes').style.display='';actionTimer=setTimeout(()=>{if(t==='feed'){state.food=Math.min(100,state.food+25);burst('♡',4);$('bowl').classList.remove('eating')}else state.love=Math.min(100,state.love+20);busy=false;pet.classList.remove('happy','feed');finishTask(t);if(t==='feed')moveTo(center.x,center.bottom)},reduced?30:t==='feed'?1050:1200)}
function startPlay(){playing=true;score=0;$('playfield').hidden=false;render();msg('Atrapa 3 estrellitas para jugar juntas · 0/3');spawnStar()}
function spawnStar(){if(!playing)return;$('playfield').replaceChildren();const b=document.createElement('button');b.className='starTarget';b.textContent='✦';b.setAttribute('aria-label','Atrapar estrellita '+(score+1));const positions=[[34,46],[70,49],[48,43]];let [x,y]=positions[score];b.style.left=x+'%';b.style.top=y+'%';moveTo(x,13);b.onclick=()=>{if(!playing||b.disabled)return;b.disabled=true;score++;pet.classList.remove('happy');void pet.offsetWidth;pet.classList.add('happy');burst('✦',4);playTimer=setTimeout(()=>{pet.classList.remove('happy');if(!playing)return;if(score===3){endPlay(true);return}msg('¡Otra estrellita! '+score+'/3');spawnStar()},reduced?30:480)};$('playfield').append(b);let cancel=document.createElement('button');cancel.className='cancelPlay';cancel.textContent='Dejar de jugar';cancel.style.cssText='position:absolute;bottom:8px;left:50%;transform:translateX(-50%);pointer-events:auto;font-size:12px';cancel.onclick=()=>endPlay(false);$('playfield').append(cancel)}
function endPlay(won){clearTimeout(playTimer);playing=false;pet.classList.remove('happy');$('playfield').hidden=true;$('playfield').replaceChildren();moveTo(center.x,center.bottom);if(won){state.love=Math.min(100,state.love+15);state.energy=Math.max(0,state.energy-10);state.food=Math.max(0,state.food-5);finishTask('play');pet.classList.add('happy');burst('♡',9);msg('¡Qué divertido jugar contigo!');setTimeout(()=>pet.classList.remove('happy'),650)}else{render();msg('Podemos jugar cuando quieras.')}}
let activeTicks=0;
setInterval(()=>{
  const now=Date.now();
  if(!document.hidden&&state.born){notifyState.elapsed+=Math.max(0,Math.min(3000,now-notifyState.lastTick));if(notifyState.elapsed>=NOTIFY_INTERVAL){notifyState.elapsed-=NOTIFY_INTERVAL;triggerNeedNotification();}saveNotify();}
  notifyState.lastTick=now;
  if(!state.born||document.hidden||busy||playing||letterVisible)return;
  if(state.sleep){state.energy=Math.min(100,state.energy+10);if(state.energy>=100){state.sleep=false;moveTo(center.x,center.bottom);msg('¡Ya descansé! Aunque esté oscurito, estoy despierta. ♡')}save();render();return}
  if(++activeTicks%10===0){state.food=Math.max(15,state.food-2);state.energy=Math.max(15,state.energy-2);save();render()}
  if(Date.now()-lastWander>12000&&!pet.classList.contains('happy')){lastWander=Date.now();let x=[36,50,59,43][Math.floor(Math.random()*4)];moveTo(x,12+Math.random()*3)}
},3000);
$('egg').onclick=$('hatch').onclick=hatch;
pet.onclick=()=>action('pet');
$('bowl').onclick=()=>action('feed');
$('bed').onclick=()=>{if(!state.born||busy||playing)return;if(!state.lightOff){action('sleep');return}if(state.sleep){wake();msg('¡Estoy despierta!');return}if(state.energy>=100){refuse('¡Todavía no tengo sueñito!');return}busy=true;render();moveTo(bedPos.x,bedPos.bottom).then(()=>{state.sleep=true;busy=false;save();render();msg('Buenas noches ♡')})};
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>action(b.dataset.action));
document.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{state.acc=b.dataset.acc;save();render();burst('✦',4)});
$('nameForm').onsubmit=e=>{e.preventDefault();let n=$('nameInput').value.trim();if(n){state.name=n.slice(0,24);save();render();msg('¡Holaaa, soy '+state.name+'! ♡')}};
$('letterOpen').onclick=()=>{if(!ready())return;letterVisible=true;render();$('letter').scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'})};
$('closeLetter').onclick=()=>{letterVisible=false;render();scene.scrollIntoView({behavior:reduced?'auto':'smooth'})};
$('keep').onclick=()=>{if(!ready())return;state.read=true;save();send('read');render()};
$('back').onclick=()=>{audio.pause();send('exit')};
function musicUI(){const active=!audio.paused;$('music').textContent=active?'♫ Pausar':'♫ Música';$('music').setAttribute('aria-pressed',String(active))}
function tryMusic(){if(!wantsMusic||!audio.paused)return;let n=++musicAttempt;audio.volume=.3;audio.play().then(()=>{if(n===musicAttempt&&!wantsMusic)audio.pause();musicUI()}).catch(musicUI)}
$('music').onclick=()=>{if(!audio.paused){wantsMusic=false;musicAttempt++;audio.pause()}else{wantsMusic=true;tryMusic()}musicUI()};
document.addEventListener('pointerdown',e=>{if(e.target.closest('#music,#back'))return;tryMusic()},{passive:true});
document.addEventListener('keydown',e=>{if(!e.target.closest('#music,#back'))tryMusic()});
audio.addEventListener('play',musicUI);audio.addEventListener('pause',musicUI);
async function postal(){if(!state.born)return;const c=document.createElement('canvas');c.width=1000;c.height=1250;const ctx=c.getContext('2d');let g=ctx.createLinearGradient(0,0,0,1250);g.addColorStop(0,'#fff0dc');g.addColorStop(1,'#e7b1c1');ctx.fillStyle=g;ctx.fillRect(0,0,1000,1250);ctx.strokeStyle='#b97e90';ctx.lineWidth=4;ctx.strokeRect(30,30,940,1190);ctx.fillStyle='#8f4160';ctx.textAlign='center';ctx.font='50px Georgia';ctx.fillText('Nuestra mascotita ♡',500,120);ctx.font='26px Georgia';ctx.fillText('A + M · 16 de diciembre de 2026',500,170);const svg=pet.querySelector('svg').cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','520');svg.setAttribute('height','480');const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));try{let img=new Image();img.src=url;await img.decode();ctx.fillStyle='#f5d4d6';ctx.beginPath();ctx.ellipse(500,540,365,315,0,0,Math.PI*2);ctx.fill();ctx.drawImage(img,240,300,520,480);ctx.fillStyle='#8f4160';ctx.font='54px Georgia';ctx.fillText(state.name,500,930,850);ctx.font='30px Georgia';ctx.fillText('Una pequeña compañía llena de amor',500,1010);ctx.font='26px Georgia';ctx.fillText('Especialmente para Madeline ♡',500,1140);let a=document.createElement('a');a.download='nuestra-mascotita.png';a.href=c.toDataURL('image/png');a.click()}catch{msg('No se pudo crear la postal. Intenta nuevamente.')}finally{URL.revokeObjectURL(url)}}
$('postal').onclick=postal;
document.addEventListener('visibilitychange',()=>{notifyState.lastTick=Date.now();if(!document.hidden&&state.born)tryMusic();});
window.addEventListener('beforeunload',saveNotify);
moveTo(state.sleep?bedPos.x:center.x,state.sleep?bedPos.bottom:center.bottom,false);
render();
if(state.born)msg('¡Hola de nuevo, amor! '+state.name+' te estaba esperando.');
if(state.read)send('read');
tryMusic();
