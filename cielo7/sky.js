// Edita aquí los siete mensajes y las fotos.
const stars=[
 {title:'La primera lucecita',text:"Llegaste a mi vida de una manera en la cual fue re inesperada, pero a la vez es como que era obvio que iba a pasar, NOSE AMOR DKSJADJKAS, Te amito muchísimo mi vidita y gracias por mandarme la cartita del corazoncito. ❤️",x:17,y:27},
 {title:'Nuestro primer encuentro',text:"Sabes, ese 10 de Febrero siempre será especial para mí, siempre recordaré ese día como el que en verdad nos hizo conectar y en el cual decidí que quería estar siempre junto a ti.",photo:'estrella2.jpg',x:43,y:19},
 {title:'Lo que admiro de ti',text:"Admiro todo tu esfuerzo por todo lo que haces, esa manera en la cual eres fuerte y por la que eres tú misma, esa manera en la cuál me enamoraste y me sigues enamorando más y más. Espero que nunca olvides lo capaz que eres, Madeline.",x:75,y:34},
 {title:'Las pequeñas cositas',text:"Me gustan los ratitos sencillos contigo, las conversaciones, tus ocurrencias, todas esas cositas que hacen que un día normal, un día aburrido, un día triste termine siendo un día súper lindo y especial para mi.",x:29,y:49},
 {title:'Un recuerdo nuestro',text:"Hay recuerdos los cuales quisiera guardar en una cajita y verlas una y otra y otra vez, volver a ellos y vivirlo vívidamente, recordar siempre lo bonito que es compartir contigo.",photo:'estrella5.jpg',x:62,y:55},
 {title:'Nuestro futuro',text:"Me emociona pensar en todas las aventuras, todas las experiencias que nos quedan por vivir, las próximas navidades en los cuales podremos compartir y convivir juntitos; los recuerdos que aún no hemos creado y que estaremos orgullosos y felices por vivir.",x:18,y:76},
 {title:'Mi deseo para ti',text:"Deseo que tengas una excelente navidad, que seas muy feliz el resto de días en los cuales sigamos juntitos ya sea a distancia, que estés llena de tranquilidad, llena de risa, cosas bonitas y de muchísima felicidad. Espero que este diciembre el cual es tu mesesito favorito también te recuerde cuánto te amo, cuánto te aprecio, cuánto te admiro y lo mucho que mereces disfrutar estos últimos días del 2026.\nTe amito mi niña preciosa. ❤️",x:82,y:78}
];
const $=id=>document.getElementById(id);const embedded=parent!==window;let seen=new Set(),done=false,active=-1,review=false;const send=(action,extra={})=>{if(embedded)parent.postMessage({channel:'am-sky7',action,...extra},'*');};
function saveLocal(){if(!embedded)try{localStorage.setItem('am-sky7-standalone',JSON.stringify({seen:[...seen],done}));}catch{}}
function render(){const full=seen.size===7;$('sky').classList.toggle('complete',full&&!review);$('count').textContent=`${seen.size} de 7 estrellas encontradas`;$('hint').textContent=full?(review?'Puedes volver a visitar cualquier recuerdo.':'Mira, nuestro cielo tiene nuestras iniciales. ♡'):'Cada luz guarda algo especial.';$('replay').hidden=!full;$('replay').textContent=review?'Ver nuestra constelación':'Volver a mirar las estrellas';document.querySelectorAll('.star').forEach((b,i)=>{b.classList.toggle('seen',seen.has(i));b.disabled=full&&!review;b.setAttribute('aria-label',`Estrella ${i+1}${seen.has(i)?', descubierta':''}`);});$('dots').replaceChildren(...stars.map((_,i)=>{const d=document.createElement('span');d.className='dot'+(seen.has(i)?' on':'');return d;}));}
function finishIfReady(){if(seen.size===7&&!done){done=true;send('finish');saveLocal();}}
function show(i){active=i;const item=stars[i];$('number').textContent=`ESTRELLA ${i+1} DE 7`;$('heading').textContent=item.title;$('message').textContent=item.text;$('photo').hidden=true;if(item.photo){$('photo').onload=()=>{$('photo').hidden=false;};$('photo').onerror=()=>{$('photo').hidden=true;};$('photo').src=item.photo;}else{$('photo').removeAttribute('src');}$('popup').showModal();}
function dismiss(){if(!$('popup').open)return;if(active>=0){seen.add(active);send('seen',{id:active});finishIfReady();saveLocal();}$('popup').close();active=-1;render();}
stars.forEach((s,i)=>{const b=document.createElement('button');b.className='star';b.style.cssText=`left:${s.x}%;top:${s.y}%;--delay:${i*.37}s`;b.innerHTML='<span aria-hidden="true">✦</span>';b.onclick=()=>show(i);$('star-buttons').append(b);});
for(let i=0;i<95;i++){const d=document.createElement('i');d.className='dust';let sz=1+Math.random()*2;d.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;width:${sz}px;height:${sz}px;--drift:${(Math.random()-.5)*70}px;--rise:${-15-Math.random()*55}px;--duration:${8+Math.random()*15}s;animation-delay:-${Math.random()*20}s`; $('dust').append(d);}
for(const [x,y] of [[40,220],[78,110],[116,220],[53,183],[103,183],[145,170],[183,170],[164,151],[164,189],[211,220],[211,110],[251,167],[291,110],[291,220]]){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r','2.8');$('nodes').append(c);}
$('close').onclick=$('continue').onclick=dismiss;$('popup').addEventListener('cancel',e=>{e.preventDefault();dismiss();});$('replay').onclick=()=>{review=!review;render();};$('exit').onclick=()=>{if(embedded)send('exit');else location.href='../index.html';};window.addEventListener('message',e=>{if(e.source!==parent||e.data?.channel!=='am-sky7-init')return;seen=new Set((Array.isArray(e.data.seen)?e.data.seen:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<7));done=!!e.data.done;finishIfReady();render();});if(embedded)send('ready');else try{const p=JSON.parse(localStorage.getItem('am-sky7-standalone')||'{}');seen=new Set((p.seen||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<7));done=!!p.done;finishIfReady();}catch{}render();

// Música de fondo reemplazable: musica-cielo.mp3
(()=>{
 const audio=new Audio('musica-cielo.mp3');
 audio.loop=true; audio.volume=0.35; audio.preload='auto';
 let enabled=true;
 const button=document.createElement('button');
 button.className='quiet'; button.type='button';
 button.style.cssText='display:block;margin:12px auto 0;';
 document.querySelector('.foot').append(button);
 function sync(){button.textContent=audio.paused?'♫ Activar música':'♫ Pausar música';button.setAttribute('aria-pressed',String(!audio.paused));}
 function start(){if(enabled && audio.paused)audio.play().catch(sync);}
 audio.addEventListener('play',sync);audio.addEventListener('pause',sync);
 button.addEventListener('click',()=>{if(!audio.paused){enabled=false;audio.pause();}else{enabled=true;start();}sync();});
 document.addEventListener('pointerdown',e=>{if(e.target!==button)start();});
 document.addEventListener('keydown',e=>{if(e.target!==button)start();});
 document.getElementById('exit').addEventListener('click',()=>{enabled=false;audio.pause();});
 window.addEventListener('pagehide',()=>audio.pause());
 sync();start();
})();
