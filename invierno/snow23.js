'use strict';
const $=id=>document.getElementById(id),c=$('c'),mobile=matchMedia('(pointer:coarse),(max-width:650px)').matches,gl=c.getContext('webgl',{alpha:true,antialias:!mobile}),q=new URLSearchParams(location.search),local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname),preview=local&&q.get('preview')==='23',allowed=Date.now()>=Date.parse('2026-12-23T00:00:00-05:00')||preview;
let scene,stage=0,balls=Array(6).fill(false),colors=[0,1],hat=[0,1],roll={x:0,z:3,r:.19},progress=0,drag=null,holding=false,hits=0,elapsed=0,last=0,vp,shots=[],targets=[[-2.1,2.7,1.25],[0,3.8,.45],[2.1,2.7,1.25]],done=false,placing=null,tracks=[],bursts=[],lastTrack=0,muted=false,saving=false,saved=false,saveTimer;
const audio=new Audio('musica23.wav');audio.loop=true;audio.volume=.4;
let started=false;
function startAudio(){if(!started&&allowed&&!muted){started=true;audio.play().catch(()=>{});}}
document.addEventListener('pointerdown',e=>{if(e.target!==$('sound'))startAudio()},{passive:true});
const effects={place:'nieve-colocar.mp3',hit:'nieve-golpe.mp3',dress:'nieve-tela.mp3',love:'nieve-brillo.mp3'};
function sound(kind){if(muted||!effects[kind])return;const a=new Audio(effects[kind]);a.volume=.38;a.play().catch(()=>{});}
function send(action){if(parent!==window)parent.postMessage({channel:'am-winter',action},location.protocol==='file:'?'*':location.origin);}
function leave(){audio.pause();if(parent!==window)send('exit');else location.href='../index.html'+(preview?'?preview=23':'');}
$('exit').onclick=leave;
$('sound').setAttribute('aria-label','Silenciar sonido');$('sound').onclick=()=>{muted=!muted;started=true;$('sound').textContent=muted?'♫ ×':'♫';$('sound').setAttribute('aria-label',muted?'Activar sonido':'Silenciar sonido');if(muted)audio.pause();else audio.play().catch(()=>{});};
$('title').textContent='Nuestros copitos de nieve';document.body.classList.add('snow23');
const css=document.createElement('style');
css.textContent=`
.snow23{height:100vh;height:100dvh;display:flex;flex-direction:column;overflow:hidden;background:radial-gradient(ellipse at 67% 22%,#dba8b8 0%,#8b7eaa 31%,#354965 76%,#23374f 100%);color:#fff3e8}
.snow23 header,.snow23 footer{position:relative;flex:none;z-index:3;left:auto;right:auto;background:#243047ed}
.snow23 header{padding:12px max(14px,env(safe-area-inset-right)) 12px max(14px,env(safe-area-inset-left));border-bottom:1px solid #ffe2b52b}
.snow23 h1{font:clamp(17px,2.6vw,29px) Georgia;color:#fff1da;text-shadow:0 2px 5px #251b38}
.snow23 canvas{order:1;flex:1;min-height:0;height:auto;width:100%;position:relative;z-index:1;touch-action:none;display:block}
.snow23 footer{order:2;padding:12px 16px max(12px,env(safe-area-inset-bottom));border-top:1px solid #f5d7b849;box-shadow:0 -4px 28px #25324b36}
.snow23 button{margin:0;background:#80516b;border:1px solid #d6a6a1;border-radius:12px;padding:11px 16px;min-height:44px;font:600 14px system-ui;touch-action:manipulation;color:#fff4e8}
.snow23 button:active{transform:scale(.98)}.snow23 button:focus-visible{outline:3px solid #ffdeac;outline-offset:2px}.snow23 button:disabled{opacity:.42;cursor:default}.snow23 button.primary{background:#b56d78;color:#fff8ee;border-color:#f9c99c}
.snow23 #hint{font:16px Georgia;color:#fff0dc;margin:5px 0 10px;line-height:1.3}
.snow23 #buttons{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:7px;max-width:740px;margin:auto}
.snow23 #steps{display:flex;gap:5px;justify-content:center;font-size:11px;letter-spacing:.03em;color:#c3b7c6}
.snow23 #steps span{padding:4px 8px;border-radius:20px;background:#ffffff0c}.snow23 #steps .active{color:#2e3145;background:#f8d1a5;font-weight:700}.snow23 #steps .past{color:#f8d1a5}
.snow23 #meter{width:min(100%,400px);height:8px;margin:0 auto 10px;background:#151f36;border-radius:8px;overflow:hidden;border:1px solid #ffffff18}.snow23 #meter i{height:100%;display:block;background:linear-gradient(90deg,#e9a5b2,#ffe1a1);border-radius:8px;transition:width .12s}
.snow23 #flakes{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:2}.snow23 #flakes i{position:absolute;background:white;border-radius:50%;animation:fall linear infinite;opacity:.56;will-change:transform}
.snow23 #moon{position:fixed;z-index:0;left:72%;top:13%;width:clamp(40px,7vw,80px);aspect-ratio:1;border-radius:50%;background:#ffe6c1;box-shadow:0 0 55px 10px #f9cba950;pointer-events:none}
.snow23 dialog{max-height:85dvh;overflow:auto;width:min(92vw,540px);padding:clamp(20px,4vw,34px);background:linear-gradient(135deg,#fff2da,#f1dec3);color:#694154;border:2px solid #cda77e;box-shadow:0 18px 65px #19162b77}
.snow23 dialog h2{font:clamp(26px,5vw,34px) Georgia;margin:10px 0 18px;color:#694154}.snow23 dialog p{font:18px/1.65 Georgia;white-space:pre-wrap;margin:0 0 20px}.snow23 dialog button{width:100%}.snow23 dialog small{display:block;color:#966b67;margin-bottom:14px;font:italic 16px Georgia}.snow23 .seal{display:grid;place-items:center;background:#a44e68;width:50px;height:50px;border-radius:50%;color:#fff1d8;font:16px Georgia;box-shadow:0 3px 7px #56334755}
@keyframes fall{from{transform:translateY(-10vh)}to{transform:translate(25px,110vh)}}
@media(max-width:650px){.snow23 header{padding:8px;gap:6px}.snow23 header button{padding:8px;font-size:12px;min-height:42px}.snow23 footer{padding:9px 8px max(10px,env(safe-area-inset-bottom))}.snow23 #hint{font-size:15px;margin:5px 0 8px}.snow23 #steps{font-size:10px;gap:2px}.snow23 #steps span{padding:3px 6px}.snow23 #buttons{gap:5px}.snow23 #buttons button{font-size:12px;padding:9px 11px;min-height:44px}.snow23 #moon{top:16%}}
@media(prefers-reduced-motion:reduce){.snow23 #flakes{display:none}.snow23 #meter i{transition:none}}
`;
document.head.append(css);
const footer=document.querySelector('footer'),steps=document.createElement('div'),meter=document.createElement('div'),fill=document.createElement('i');steps.id='steps';meter.id='meter';meter.append(fill);footer.prepend(steps);footer.insertBefore(meter,$('buttons'));
let flakes=document.createElement('div');flakes.id='flakes';for(let i=0;i<(mobile?20:38);i++){let e=document.createElement('i');e.style.cssText=`left:${i*97%100}%;width:${2+i%3}px;height:${2+i%3}px;animation-duration:${7+i%8}s;animation-delay:-${i%12}s`;flakes.append(e)}document.body.append(flakes);let moon=document.createElement('div');moon.id='moon';document.body.append(moon);
let seal=document.createElement('div');seal.className='seal';seal.textContent='A ♡ M';$('letter').prepend(seal);let sig=document.createElement('small');sig.textContent='Hecho con todo el amor que te tengo ♡';$('letter').insertBefore(sig,$('save'));
function btn(label,fn,primary=false){let b=document.createElement('button');b.textContent=label;b.className=primary?'primary':'';b.onclick=fn;$('buttons').append(b);return b;}
let placeButton,holdButton;
function refreshProgress(){fill.style.width=(progress*100)+'%';if(stage!==0)return;let n=balls.filter(Boolean).length,i=n%3;$('hint').textContent=placing?'Colocando nuestra bolita…':`Copito ${n<3?'A':'M'} · ${['Cuerpo','Pancita','Cabecita'][i]} · ${n+1}/6 · ${Math.round(progress*100)}% · Arrastra o mantén pulsado`;if(placeButton)placeButton.disabled=progress<1||!!placing;if(holdButton)holdButton.disabled=progress>=1||!!placing;}
function place(){let i=balls.indexOf(false);if(stage!==0||progress<1||i<0||placing)return;placing={i,from:[roll.x,roll.r,roll.z],r:roll.r,t:0};holding=false;drag=null;refreshProgress();}
function startHold(e){if(stage!==0||placing||progress>=1)return;holding=true;if(e.pointerId!==undefined)e.currentTarget.setPointerCapture?.(e.pointerId);}
function ui(){holding=false;$('buttons').replaceChildren();steps.replaceChildren();['Construir','Vestir','Jugar','Cartita'].forEach((v,i)=>{let t=document.createElement('span');t.textContent=(i<stage?'✓ ':'')+v;t.className=i===stage?'active':i<stage?'past':'';steps.append(t)});meter.hidden=stage!==0&&stage!==2;
 if(!allowed){steps.hidden=true;meter.hidden=true;$('hint').textContent='Este regalito todavía está cerrado ♡';return}
 if(stage===0){holdButton=btn('Mantén para rodar',()=>{},false);holdButton.onpointerdown=startHold;holdButton.onpointerup=holdButton.onpointercancel=holdButton.onlostpointercapture=()=>holding=false;holdButton.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();holding=true}};holdButton.onkeyup=()=>holding=false;placeButton=btn('Colocar bolita',place,true);refreshProgress();}
 else if(stage===1){$('hint').textContent='Escoge los colores y sombreritos de nuestros copitos ♡';for(let k=0;k<2;k++){let tag=k?'M':'A';let cb=btn('Bufanda '+tag,()=>{colors[k]=(colors[k]+1)%4;cb.style.borderColor=['#f08bab','#79b8ee','#bfa4f4','#ffd29b'][colors[k]];sound('dress')});let hb=btn('Gorrito '+tag,()=>{hat[k]=(hat[k]+1)%4;hb.style.borderColor=['#f08bab','#79b8ee','#bfa4f4','#ffd29b'][hat[k]];sound('dress')});cb.style.borderColor=['#f08bab','#79b8ee','#bfa4f4','#ffd29b'][colors[k]];hb.style.borderColor=['#f08bab','#79b8ee','#bfa4f4','#ffd29b'][hat[k]];}btn('¡A jugar con nieve! →',()=>{stage=2;elapsed=0;ui()},true);}
 else if(stage===2){$('hint').textContent=`Toca los blancos para lanzar nieve · ${hits}/5`;fill.style.width=(hits*20)+'%';btn('Lanzar bolita',()=>launch(targets[hits%targets.length]),true);}
 else{ $('hint').textContent=saved?'Cartita guardada ♡': 'Dos muñequitos destinados a encontrarse ♡';if(saved)btn('Volver al calendario →',leave,true);else if(elapsed>3.3)btn('Nuestra cartita ♡',finish,true);}
}
function finish(){if(done)return;sound('love');done=true;$('lt').textContent='Dos muñequitos destinados a encontrarse ♡';$('msg').textContent="FELIIIIIZ 23 DE DICIEMBREEEEEEE MI AMORCITOOOOOOO. ♡\n\nPRIMERO QUE TODO AMOOOOR, AGRADECERTE POR SIEMPRE SIEMPRE SIEMPRE HACER MIS DIAS MUY LINDOOOS, AME CADA MOMENTO CONTIGO EL DIA DE HOY MI NIÑA HERMOSAAAAA, ES PROBABLE QUE SEA LA ULTIMA VEZ QUE NOS VEAMOS EN EL AÑO Y LO BUENO ES QUE NOS VIMOS CASI 4 HORAS PERO NUNCA ES SUFICIENTE CUANDO TE EXTRAÑO MAS Y MAS.\nAmor hiciste dos muñequitos de nieve SKSSK, cada uno un poquito diferente pero mira amorcito, siempre están juntitos. Sé que esto en sí es casi imposible pero amor, ojalá podamos hacer uno de verdad algún día, reírnos en el frío y calentarnos con un abracito, digo que es casi imposible porque pues... Vivimos en Ecuador lamentablemente KSSKSK, si hubiera nieve te invitaría a una guerrita para ganarte una y otra vez.\n\nAmor, gracias por llenarme de calorcito, tu calidez es de lo más lindo que he sentido en la vida. Ya casi es Navidad y aunque no estemos juntos este año siempre recuerda quie estaré contigo toda la vida y tendremos más oportunidades para vivir una navidad uno al lado del otro. Estar junto a ti es mi regalo favorito, no hay otro regalo que quiera más que compartir el resto de mi vida contigo. ♡";$('letter').showModal();}
$('letter').addEventListener('cancel',e=>{if(saving){e.preventDefault();return}done=false;});
function confirmSaved(){clearTimeout(saveTimer);saving=false;saved=true;$('letter').close();$('save').disabled=false;ui();$('hint').textContent=preview?'Vista previa completada ♡ · No altera tu partida':'Cartita guardada ♡ · Dos regalos y un recuerdo en el árbol';}
$('save').onclick=()=>{if(saving||saved)return;if(parent===window){if(preview){confirmSaved();return}$('msg').textContent+='\n\nAbre el regalito desde el calendario para registrar el progreso.';return}saving=true;$('save').disabled=true;$('save').textContent='Guardando…';send('read');saveTimer=setTimeout(()=>{saving=false;$('save').disabled=false;$('save').textContent='Reintentar guardar cartita';},1800);};
addEventListener('message',e=>{if(e.source!==parent||e.data?.channel!=='am-winter'||(location.protocol!=='file:'&&e.origin!==location.origin))return;if(e.data.action==='read-confirmed'&&saving)confirmSaved();if(e.data.action==='read-error'&&saving){clearTimeout(saveTimer);saving=false;$('save').disabled=false;$('save').textContent='No se pudo guardar · Reintentar';}});
function resize(){let d=Math.min(devicePixelRatio,mobile?1.25:1.65),w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);c.width=Math.round(w*d);c.height=Math.round(h*d)}
new ResizeObserver(resize).observe(c);resize();
function project(p){let v=[...p,1],r=[0,0,0,0];for(let i=0;i<4;i++)for(let j=0;j<4;j++)r[i]+=vp[j*4+i]*v[j];return [(r[0]/r[3]+1)*c.clientWidth/2,(1-r[1]/r[3])*c.clientHeight/2]}
function grow(amount){progress=Math.min(1,progress+amount);roll.r=.19+progress*.54;if(performance.now()-lastTrack>110){tracks.push([roll.x,.015,roll.z,roll.r*.79]);if(tracks.length>24)tracks.shift();lastTrack=performance.now();}refreshProgress();}
function launch(p){if(stage!==2||shots.length||!p)return;shots.push({from:[0,.5,4],to:[...p],pos:[0,.5,4],t:0})}
function tick(now){let dt=Math.min(.05,(now-last)/1000||0);last=now;elapsed+=dt;
 if(holding&&stage===0&&!placing&&progress<1){roll.x=Math.sin(elapsed*2.4)*1.35;roll.z=2.9+Math.cos(elapsed*2.4)*.35;grow(dt*.78);}
 if(placing){placing.t+=dt*1.45;if(placing.t>=1){balls[placing.i]=true;bursts.push({p:[placing.i<3?-1.65:1.65,[.8,1.95,2.98][placing.i%3],.7],t:0});placing=null;sound('place');progress=0;roll={x:0,z:3,r:.19};tracks=[];if(balls.every(Boolean)){stage=1;elapsed=0}ui();}}
 if(stage===2){targets.forEach((p,i)=>{p[0]=[-2.1,0,2.1][i]+Math.sin(now*.0016+i*1.7)*.22;p[1]=(i===1?3.8:2.7)+Math.sin(now*.002+i)*.22;});for(let s of shots){s.t+=dt*2.2;let u=Math.min(1,s.t);s.pos=s.from.map((v,i)=>v+(s.to[i]-v)*u);s.pos[1]+=Math.sin(u*Math.PI)*.8;if(s.t>=1&&!s.hit){s.hit=true;sound('hit');bursts.push({p:s.to,t:0});hits++;if(hits>=5){stage=3;elapsed=0;sound('love')}ui();}}shots=shots.filter(s=>s.t<1);}
 bursts.forEach(b=>b.t+=dt*1.3);bursts=bursts.filter(b=>b.t<1);
 if(stage===3&&elapsed>3.3&&!done&&!$('buttons').children.length)ui();
 vp=scene.draw(now,{balls,stage,roll,colors,hat,elapsed,shots,targets,placing,tracks,bursts});requestAnimationFrame(tick);
}
c.onpointerdown=e=>{if(!allowed||!vp)return;let x=e.offsetX,y=e.offsetY;if(stage===0&&!placing&&progress<1){let p=project([roll.x,roll.r,roll.z]);if(Math.hypot(x-p[0],y-p[1])<Math.max(65,roll.r*c.clientHeight*.15)){drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId);}}else if(stage===2&&!shots.length){let p=targets.find(p=>{let a=project(p);return Math.hypot(x-a[0],y-a[1])<Math.max(35,c.clientHeight*.05)});if(p)launch(p);}};
c.onpointermove=e=>{if(!drag||stage!==0||placing)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];let o=[roll.x,roll.z],scale=8/Math.max(260,c.clientHeight);roll.x=Math.max(-2.35,Math.min(2.35,roll.x+dx*scale));roll.z=Math.max(1.7,Math.min(3.6,roll.z+dy*scale*1.5));grow(Math.hypot(roll.x-o[0],roll.z-o[1])/5.2);};
c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>drag=null;
addEventListener('blur',()=>{holding=false;drag=null;});
try{if(!gl)throw Error('WebGL no disponible');scene=createSnowScene(gl);ui();requestAnimationFrame(tick);}catch(e){$('hint').textContent='No se pudo iniciar el jardín 3D. Puedes volver al calendario y probar con otro navegador.';console.error(e);}
