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
const paperPos=[[-58,70,-15],[30,69,18],[-16,108,8],[64,108,-6],[-60,150,10],[18,151,-18],[58,26,-10],[-10,27,26]];
const topPositions=[[-54,-26],[31,-26],[-12,-66],[68,-2],[-63,39],[26,40],[7,77],[-8,8]];
const lidEl=$('lid');
const ease=t=>t*t*(3-2*t);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function renderScene(){
 const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
 const d=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d*w/320,0,0,d*h/388,0,0);ctx.clearRect(0,0,320,388);
 const a=angle,s=Math.sin(a),co=Math.cos(a),zoom=1+.05*phase;
 const centerX=160,centerY=226;
 const P=(x,y,z)=>[centerX+zoom*x,centerY+zoom*((115-y)*co+z*s)];
 const ring=(r,y,dx=0,dz=0)=>Array.from({length:81},(_,i)=>{let t=i*Math.PI/40;return P(dx+r*Math.cos(t),y,dz+r*Math.sin(t))});
 const path=(pts,fill,stroke,lw=1)=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}};
 const wall=(r1,y1,r2,y2,fill,stroke,lw=1,dx=0,dz=0)=>{let pts=[];for(let i=0;i<=40;i++){let t=i*Math.PI/40;pts.push(P(dx+r2*Math.cos(t),y2,dz+r2*Math.sin(t)))}for(let i=40;i>=0;i--){let t=i*Math.PI/40;pts.push(P(dx+r1*Math.cos(t),y1,dz+r1*Math.sin(t)))}path(pts,fill,stroke,lw)};
 const ellipse=(r,y,fill,stroke,lw=1,dx=0,dz=0)=>path(ring(r,y,dx,dz),fill,stroke,lw);
 // soft base shadow
 ellipse(118,4,'#38243c75',null,0);
 ellipse(106,7,'#24142930',null,0);
 // jar body with connected neck
 wall(118,18,118,186,'#d8b3d523','#ecc8df88',1.9);
 wall(118,186,92,216,'#e2bbdd2d','#ecc8df95',1.9);
 wall(92,216,88,228,'#e2bbdd2d','#ecc8df95',1.9);
 ellipse(118,18,'#ffecff12','#f4d7eeaa',2);
 ellipse(88,228,'#ffeef809','#f4d7eeaa',2);
 ellipse(92,216,'#eed0ec0a','#f2cde870',1.2);
 ellipse(90,220,null,'#f2cbe86c',1);
 // lid cylinder, always full and uncropped
 const lidRadius=100-24*slide, dx=slide*80, dz=-slide*24, y=228+lift;
 ctx.save();ctx.globalAlpha=1-.18*Math.min(1,slide);
 wall(lidRadius,y,lidRadius,y+22,'#c48d9e','#f3c6ca',1.8,dx,dz);
 for(let k=0;k<28;k++){
   const t=(k/28)*Math.PI*2 + twist;
   const x=dx+lidRadius*Math.cos(t), z=dz+lidRadius*Math.sin(t);
   if(z<0) continue; // front-facing ribs only
   const p1=P(x,y+1,z), p2=P(x,y+21,z);
   ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2);
   ctx.strokeStyle=k%2===0?'#f7cbd7':'#dea7b7'; ctx.lineWidth=2.1; ctx.stroke();
 }
 ellipse(lidRadius,y,'#e6b4c2','#f4cfda',2,dx,dz);
 ellipse(lidRadius,y+22,'#d79fb0','#f4cfda',2,dx,dz);
 let marker=P(dx+(lidRadius-26)*Math.cos(twist),y+11,dz+(lidRadius-26)*Math.sin(twist));ctx.fillStyle='#fff0e5';ctx.beginPath();ctx.arc(...marker,3.4,0,Math.PI*2);ctx.fill();
 ctx.restore();
 // glass glow on top opening, helps papers feel inside
 if(phase<.45){ellipse(86,228,'#ffffff05','#fff1',1)}
 // reposition papers according to phase
 document.querySelectorAll('.paper[data-note]').forEach((b,i)=>{
   const pos=paperPos[i], tar=topPositions[i], t=phase;
   const q=P(pos[0]*(1-t)+tar[0]*t,pos[1]*(1-t)+44*t,pos[2]*(1-t)+tar[1]*t);
   b.style.left=q[0]+'px';
   b.style.top=q[1]+'px';
   b.style.zIndex=(t>.55?4:Math.round(10+(90-(pos[2]))));
   const rot=Number(([-18,14,-8,22,9,-22,12,-5][i]) + t*3).toFixed(2)+'deg';
   b.style.setProperty('--angle',rot);
 });
 wrap.classList.toggle('overhead',phase>.58);
 const hint=$('hint');
 if(!opened && !busy && !dragging) hint.classList.add('drag-ready'); else hint.classList.remove('drag-ready');
}
function animate(ms,step){return new Promise(resolve=>{if(reduced){step(1);renderScene();resolve();return}let begin;function frame(t){begin??=t;let p=Math.min(1,(t-begin)/ms);step(p);renderScene();if(p<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)})}
async function finishOpen(){
 busy=true; dragging=false; lidEl.classList.remove('dragging'); lidEl.disabled=true;
 $('hint').textContent='Desenroscando el frasquito…';
 const startP=dragProgress, startTw=twist, startLift=lift;
 await animate(550,t=>{const p=ease(t);dragProgress=startP+(1-startP)*p;twist=startTw+(Math.PI*4-startTw)*p;lift=startLift+(18-startLift)*p});
 await animate(650,t=>{const p=ease(t);lift=18+44*p;slide=p});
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
 if(dragProgress>.82) finishOpen(); else resetLid();
 }
 lidEl.addEventListener('pointerdown',onPointerDown);
 lidEl.addEventListener('pointermove',onPointerMove);
 lidEl.addEventListener('pointerup',onPointerUp);
 lidEl.addEventListener('pointercancel',onPointerUp);
 lidEl.addEventListener('click',e=>{if(reduced && !opened && !busy){e.preventDefault();dragProgress=1;twist=Math.PI*2.75;lift=16;finishOpen();}});
function openNote(i){
 if(!opened||busy||!ready()||$('note').open)return;
 busy=true; const b=document.querySelector('.paper[data-note="'+i+'"]');
 const r=b.getBoundingClientRect(); const copy=b.cloneNode(true); copy.removeAttribute('data-note');copy.disabled=true;copy.className='paper flying';copy.style.left=r.left+r.width/2+'px';copy.style.top=r.top+r.height/2+'px';copy.style.setProperty('--dx',innerWidth/2-r.left-r.width/2+'px');copy.style.setProperty('--dy',innerHeight/2-r.top-r.height/2+'px');document.body.append(copy);b.style.visibility='hidden';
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
