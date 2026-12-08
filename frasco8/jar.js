const $=id=>document.getElementById(id), preview=(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname))&&new URLSearchParams(location.search).get('preview')==='8', unlock=Date.parse('2026-12-08T15:50:00-05:00'), key='am-jar8-'+(preview?'preview':'live')+'-v2';
let seen=[];try{let a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))seen=[...new Set(a.filter(n=>Number.isInteger(n)&&n>=0&&n<NOTES.length))]}catch{}
const send=action=>{if(parent!==window)parent.postMessage({channel:'am-jar8',action},'*')};
function ready(){return preview||Date.now()>=unlock}
function tick(){const ok=ready();$('locked').hidden=ok;$('gift').hidden=!ok;if(!ok){let s=Math.max(0,Math.ceil((unlock-Date.now())/1000));$('timer').textContent=`${Math.floor(s/3600)} h ${Math.floor(s%3600/60)} min ${s%60} s`;}}
tick();setInterval(tick,1000);
function paint(){$('progress').textContent=`${seen.length} de ${NOTES.length} papelitos descubiertos`;document.querySelectorAll('[data-note]').forEach(b=>b.classList.toggle('seen',seen.includes(+b.dataset.note)));}
let opened=false,busy=false,dragging=false,pointerId=null,dragStartX=0,dragProgress=0,phase=0,angle=.12,twist=0,lift=0,slide=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap=$('jarWrap');
const canvas=$('jarScene'), ctx=canvas.getContext('2d');
const paperPos=[[-45,52,-40],[35,48,-42],[-6,93,-4],[56,86,13],[-58,122,8],[19,130,40],[2,42,65],[-42,78,48]];
const topPositions=[[-54,-26],[31,-26],[-12,-66],[68,-2],[-63,39],[26,40],[7,77],[-8,8]];
const lidEl=$('lid');
const ease=t=>t*t*(3-2*t);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function renderScene(){
 const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
 const cw=canvas.clientWidth,d=Math.min(devicePixelRatio||1,2), scale=w/320;
 if(canvas.width!==Math.round(cw*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(cw*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d*scale,0,0,d*scale,d*(cw-w)/2,0);ctx.clearRect(-(cw-w)/2/scale,0,cw/scale,388);
 const a=angle,s=Math.sin(a),co=Math.cos(a);
 const P=(x,y,z)=>[160+x,226+(115-y)*co+z*s];
 const arc=(r,y,start=0,end=2*Math.PI,dx=0,dz=0)=>Array.from({length:65},(_,i)=>{const t=start+(end-start)*i/64;return P(dx+r*Math.cos(t),y,dz+r*Math.sin(t))});
 const path=(pts,fill,stroke,lw=1,closed=true)=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));if(closed)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}};
 const ellipse=(r,y,fill,stroke,lw=1,dx=0,dz=0)=>path(arc(r,y,0,2*Math.PI,dx,dz),fill,stroke,lw);
 // A single continuous silhouette, with no separate CSS glass shell.
 const profile=[[110,18],[118,28],[118,177],[114,187],[91,210],[89,228]];
 const silhouette=profile.map(([r,y])=>P(-r,y,0)).concat(arc(89,228,Math.PI,0),profile.slice().reverse().map(([r,y])=>P(r,y,0)),arc(110,18,0,Math.PI));
 if(phase<.999){ctx.globalAlpha=1-phase;path(silhouette,'#d8b3d525','#eac7dfaa',1.6);ctx.globalAlpha=1;}
 // The same vessel's base and mouth rotate with the camera.
 ellipse(110,18,'#b98ab51a','#ecc8df66',1.4);
 if(phase>.01){ctx.globalAlpha=phase;ellipse(118,177,'#cda6ca18','#e8c4df99',1.7);ctx.globalAlpha=1;}
 ellipse(89,228,'#ffffff06','#f1d1e6bb',1.8);
 if(phase<.75){ctx.globalAlpha=1-phase;ellipse(91,216,null,'#eac7df77',1);ctx.globalAlpha=1;}
 // Lid travels beyond the actual viewport before the camera rotates.
 if(slide<1){
 const dx=slide*(cw/scale/2+125),y=228+lift,r=98;
 const front=arc(r,y+22,0,Math.PI,dx).concat(arc(r,y,Math.PI,0,dx));
 path(front,'#c48d9e','#f3c6ca',1.5);
 for(let k=0;k<30;k++){const t=k*Math.PI*2/30+twist;if(Math.sin(t)<0)continue;const x=dx+r*Math.cos(t),z=r*Math.sin(t);path([P(x,y+2,z),P(x,y+20,z)],null,k%3===0?'#fff0e0':'#e6b0c2',2,false);}
 ellipse(r,y+22,'#dba8b9','#f4cfda',1.6,dx);
 const marker=P(dx+72*Math.cos(twist),y+22,72*Math.sin(twist));ctx.fillStyle='#fff4e8';ctx.beginPath();ctx.arc(...marker,3,0,Math.PI*2);ctx.fill();
 }
 // Fixed 3D locations: no interpolation to an unrelated arrangement.
 document.querySelectorAll('.paper[data-note]').forEach((b,i)=>{
 const pos=paperPos[i],q=P(...pos);
 b.style.left=(q[0]/320*100)+'%';b.style.top=(q[1]/388*100)+'%';
 b.style.width=(54*scale)+'px';b.style.height=(38*scale)+'px';
 b.style.fontSize=(21*scale)+'px';b.style.zIndex=String(100+Math.round(pos[2]));
 b.style.setProperty('--angle',[-18,14,-8,22,9,-22,12,-5][i]+'deg');
 b.style.transform=`translate(-50%,-50%) rotate(${[-18,14,-8,22,9,-22,12,-5][i]}deg) scaleY(${.90+.10*Math.cos(a)})`;
 });
 const hint=$('hint');
 if(!opened && !busy && !dragging) hint.classList.add('drag-ready'); else hint.classList.remove('drag-ready');
}
function animate(ms,step){return new Promise(resolve=>{if(reduced){step(1);renderScene();resolve();return}let begin;function frame(t){begin??=t;let p=Math.min(1,(t-begin)/ms);step(p);renderScene();if(p<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)})}
async function finishOpen(){
 busy=true; dragging=false; lidEl.classList.remove('dragging'); lidEl.disabled=true;lidEl.hidden=true;
 $('hint').textContent='Desenroscando el frasquito…';
 const startP=dragProgress, startTw=twist, startLift=lift;
 await animate(550,t=>{const p=ease(t);dragProgress=startP+(1-startP)*p;twist=startTw+(Math.PI*4-startTw)*p;lift=startLift+(18-startLift)*p});
 await animate(250,t=>{lift=18+14*ease(t)});
 await animate(850,t=>{slide=ease(t)});
 $('hint').textContent='Mirando dentro del frasquito…';
 await animate(1050,t=>{const p=ease(t);phase=p;angle=.12+(Math.PI/2-.12)*p});
 opened=true;busy=false;wrap.classList.add('opened');$('options').hidden=false;$('hint').textContent='Ahora sí, toca un papelito dentro del frasco o elige uno abajo.';document.querySelectorAll('.paper').forEach(b=>b.disabled=false);renderScene();
}
async function resetLid(){
 busy=true; dragging=false; lidEl.classList.remove('dragging');
 const st={dragProgress,twist,lift};
 await animate(260,t=>{const p=1-ease(t);dragProgress=st.dragProgress*p;twist=st.twist*p;lift=st.lift*p});
 busy=false;$('hint').textContent='Arrastra la tapa hacia la derecha para abrir el frasquito.';renderScene();
}
function updateDrag(clientX){
 const dx=Math.max(0,clientX-dragStartX);
 dragProgress=clamp(dx/110,0,1);
 twist=dragProgress*Math.PI*2.75;
 lift=dragProgress*16;
 slide=0; phase=0; angle=.12;
 $('hint').textContent=dragProgress<.96?'Sigue hacia la derecha para desenroscar…':'Suéltalo para abrir ✨';
 renderScene();
}
function onPointerDown(e){
 if(opened||busy||!ready()) return;
 dragging=true; pointerId=e.pointerId; dragStartX=e.clientX; lidEl.setPointerCapture(pointerId); lidEl.classList.add('dragging'); $('hint').textContent='Desliza hacia la derecha…'; e.preventDefault();
}
function onPointerMove(e){ if(!dragging||e.pointerId!==pointerId||opened||busy) return; updateDrag(e.clientX); }
function onPointerUp(e){
 if(!dragging||e.pointerId!==pointerId) return;
 try{lidEl.releasePointerCapture(pointerId)}catch{}
 pointerId=null;
 if(e.type!=='pointercancel' && dragProgress>.82) finishOpen(); else resetLid();
 }
 lidEl.addEventListener('pointerdown',onPointerDown);
 lidEl.addEventListener('pointermove',onPointerMove);
 lidEl.addEventListener('pointerup',onPointerUp);
 lidEl.addEventListener('pointercancel',onPointerUp);
 lidEl.addEventListener('click',e=>{if((reduced || e.detail===0) && !opened && !busy){e.preventDefault();dragProgress=1;twist=Math.PI*2.75;lift=16;finishOpen();}});
function openNote(i){
 if(!opened||busy||!ready()||$('note').open)return;
 busy=true; const b=document.querySelector('.paper[data-note="'+i+'"]');
 const r=b.getBoundingClientRect(); const copy=b.cloneNode(true); copy.removeAttribute('data-note');copy.disabled=true;copy.className='paper flying';copy.style.transform='';copy.style.left=r.left+r.width/2+'px';copy.style.top=r.top+r.height/2+'px';copy.style.setProperty('--dx',innerWidth/2-r.left-r.width/2+'px');copy.style.setProperty('--dy',innerHeight/2-r.top-r.height/2+'px');document.body.append(copy);b.style.visibility='hidden';
 setTimeout(()=>{copy.remove();b.style.visibility='';busy=false;showNote(i);},reduced?0:720);
}
function showNote(i){if(!ready())return;const n=NOTES[i];if(!seen.includes(i)){seen.push(i);try{localStorage.setItem(key,JSON.stringify(seen))}catch{}}paint();send('read');$('title').textContent=n.title;$('message').textContent=n.text;$('symbol').textContent=n.icon;$('note').style.setProperty('--note',n.color);if(!$('note').open)$('note').showModal();}
NOTES.forEach((n,i)=>{
 let b=document.createElement('button');b.className='paper';b.disabled=true;b.dataset.note=i;b.style.setProperty('--paper',n.color);b.style.setProperty('--angle',`${[-18,14,-8,22,9,-22,12,-5][i]}deg`);b.textContent=n.icon;b.setAttribute('aria-label',n.title);b.onclick=()=>openNote(i);$('papers').append(b);
 let c=document.createElement('button');c.className='choice';c.dataset.note=i;c.style.setProperty('--paper',n.color);c.textContent=n.icon+'  '+n.title;c.onclick=()=>openNote(i);$('choices').append(c);
});
$('random').onclick=()=>{let pool=NOTES.map((_,i)=>i).filter(i=>!seen.includes(i));if(!pool.length)pool=NOTES.map((_,i)=>i);openNote(pool[Math.floor(Math.random()*pool.length)]);};
$('close').onclick=$('back').onclick=()=>$('note').close();
$('exit').onclick=()=>{if(parent!==window)send('exit');else location.href='../index.html'+(preview?'?preview=8':'');};
$('note').addEventListener('click',e=>{if(e.target===$('note')){const r=$('note').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('note').close();}});
paint();
for(let i=0;i<35;i++){let p=document.createElement('i');p.textContent=i%7===0?'♡':'✦';p.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;--delay:${-Math.random()*12}s;--duration:${7+Math.random()*12}s;font-size:${5+Math.random()*10}px`;document.querySelector('.snow').append(p)}
new ResizeObserver(renderScene).observe(wrap);
renderScene();
