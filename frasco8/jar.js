const $=id=>document.getElementById(id), preview=(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname))&&new URLSearchParams(location.search).get('preview')==='8', unlock=Date.parse('2026-12-08T15:50:00-05:00'), key='am-jar8-'+(preview?'preview':'live')+'-v1';
let seen=[];try{let a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))seen=[...new Set(a.filter(n=>Number.isInteger(n)&&n>=0&&n<NOTES.length))]}catch{}
const send=action=>{if(parent!==window)parent.postMessage({channel:'am-jar8',action},'*')};
function ready(){return preview||Date.now()>=unlock}
function tick(){const ok=ready();$('locked').hidden=ok;$('gift').hidden=!ok;if(!ok){let s=Math.max(0,Math.ceil((unlock-Date.now())/1000));$('timer').textContent=`${Math.floor(s/3600)} h ${Math.floor(s%3600/60)} min ${s%60} s`;}}tick();setInterval(tick,1000);
function paint(){$('progress').textContent=`${seen.length} de ${NOTES.length} papelitos descubiertos`;document.querySelectorAll('[data-note]').forEach(b=>b.classList.toggle('seen',seen.includes(+b.dataset.note)));}
let opened=false, busy=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap=document.querySelector('.jar-wrap');
// Orthographic 3D projection of one cylindrical jar throughout the camera movement.
const canvas=$('jarScene'), ctx=canvas.getContext('2d');
let phase=0, angle=.10, twist=0, lift=0, slide=0;
const paperPos=[[-55,46,-24],[31,57,26],[-17,108,9],[61,122,0],[-52,148,13],[19,172,-30],[53,20,-22],[-10,25,42]];
const ease=t=>t*t*(3-2*t);
function renderScene(){
 const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
 const d=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d*w/310,0,0,d*h/340,0,0);ctx.clearRect(0,0,310,340);
 const a=angle, s=Math.sin(a), co=Math.cos(a), zoom=1+.06*phase;
 const P=(x,y,z)=>[155+zoom*x,172+zoom*((100-y)*co+z*s)];
 function path(pts,fill,stroke,lw=1){ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
 function ring(r,y,dx=0,dz=0){return Array.from({length:81},(_,i)=>{let t=i*Math.PI/40;return P(dx+r*Math.cos(t),y,dz+r*Math.sin(t))})}
 function ellipse(r,y,fill,stroke,lw=1,dx=0,dz=0){path(ring(r,y,dx,dz),fill,stroke,lw)}
 function wall(r1,y1,r2,y2,fill,stroke,dx=0,dz=0){let pts=[];for(let i=0;i<=40;i++){let t=i*Math.PI/40;pts.push(P(dx+r2*Math.cos(t),y2,dz+r2*Math.sin(t)))}for(let i=40;i>=0;i--){let t=i*Math.PI/40;pts.push(P(dx+r1*Math.cos(t),y1,dz+r1*Math.sin(t)))}path(pts,fill,stroke)}
 ellipse(116,0,'#38243c99','#e5b9d788',2);wall(116,0,120,20,'#cda5cc18');wall(120,20,120,185,'#d8b3d52b','#ecc8df99');wall(120,185,88,208,'#dfbbdc33','#ecc8df99');
 ellipse(88,208,'#302039b0','#f0cce6',2);ellipse(80,208,'#402b4680','#bd92b3',1.5);
 // Screw threads on neck; the lid ribs rotate around the actual vertical axis.
 wall(88,208,88,224,'#e0c1db32','#e9c7e2aa');for(let k=0;k<3;k++)ellipse(89,210+k*5,null,'#f2cbe888',1);
 const dx=slide*105,dz=-slide*72, y=224+lift;
 ctx.save();ctx.globalAlpha=1-.75*slide*phase;
 wall(93,y,93,y+25,'#c28b9e','#f3c6ca',dx,dz);
 for(let k=0;k<48;k++){let t=k*Math.PI/24+twist;if(Math.sin(t)<0)continue;const q=P(dx+93*Math.cos(t),y+2,dz+93*Math.sin(t)),v=P(dx+93*Math.cos(t),y+23,dz+93*Math.sin(t));ctx.beginPath();ctx.moveTo(...q);ctx.lineTo(...v);ctx.strokeStyle=k%3===0?'#f7cbd7':'#e1aaba';ctx.lineWidth=2.3;ctx.stroke()}
 ellipse(93,y+25,'#dba7b7','#f7d2dc',2,dx,dz);let marker=P(dx+65*Math.cos(twist),y+25,dz+65*Math.sin(twist));ctx.fillStyle='#fff0e5';ctx.beginPath();ctx.arc(...marker,3.5,0,Math.PI*2);ctx.fill();ctx.restore();
 if(phase<.85){let q=P(-104,153,26),v=P(-104,49,26);ctx.beginPath();ctx.moveTo(...q);ctx.lineTo(...v);ctx.strokeStyle=`rgba(255,240,250,${.55*(1-phase)})`;ctx.lineWidth=6;ctx.lineCap='round';ctx.stroke();ctx.lineCap='butt'}
 if(phase<.8){let q=P(0,22,118);ctx.save();ctx.globalAlpha=1-phase/.8;ctx.translate(...q);ctx.rotate(-.07);ctx.fillStyle='#f6e1d5';ctx.fillRect(-43,-19,86,40);ctx.fillStyle='#77455a';ctx.textAlign='center';ctx.font='bold 17px Georgia';ctx.fillText('A + M',0,-1);ctx.font='11px Georgia';ctx.fillText('Con cariño ♡',0,14);ctx.restore()}
 const topPositions=[[-53,-22],[31,-29],[-12,-66],[66,-2],[-63,38],[25,40],[5,77],[-10,8]];
 document.querySelectorAll('.paper[data-note]').forEach((b,i)=>{const pos=paperPos[i],tar=topPositions[i];const q=P(pos[0]*(1-phase)+tar[0]*phase,pos[1]*(1-phase)+42*phase,pos[2]*(1-phase)+tar[1]*phase);b.style.setProperty('--px',q[0]/310*100+'%');b.style.setProperty('--py',q[1]/340*100+'%');});
}
function animate(ms,step){return new Promise(resolve=>{if(reduced){step(1);renderScene();resolve();return}let begin;function frame(t){begin??=t;let p=Math.min(1,(t-begin)/ms);step(p);renderScene();if(p<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)})}
$('lid').onclick=async()=>{
 if(opened||busy||!ready())return;
 busy=true;$('lid').disabled=true;$('hint').textContent='Desenroscando el frasquito…';
 await animate(1350,t=>{twist=t*Math.PI*4;lift=t*16});
 await animate(650,t=>{lift=16+ease(t)*45;slide=ease(t)});
 $('hint').textContent='Mirando dentro del frasquito…';
 await animate(1150,t=>{phase=ease(t);angle=.10+(Math.PI/2-.10)*phase});
 opened=true;busy=false;wrap.classList.add('opened');$('options').hidden=false;$('hint').textContent='Elige un papelito o sácalo del frasco.';document.querySelectorAll('.paper').forEach(b=>b.disabled=false);
};
function openNote(i){
 if(!opened||busy||!ready()||$('note').open)return;
 busy=true; const b=document.querySelector('.paper[data-note="'+i+'"]');
 const r=b.getBoundingClientRect(); const copy=b.cloneNode(true); copy.removeAttribute('data-note');copy.disabled=true;copy.className='paper flying';copy.style.left=r.left+r.width/2+'px';copy.style.top=r.top+r.height/2+'px';copy.style.setProperty('--dx',innerWidth/2-r.left-r.width/2+'px');copy.style.setProperty('--dy',innerHeight/2-r.top-r.height/2+'px');document.body.append(copy);b.style.visibility='hidden';
 setTimeout(()=>{copy.remove();b.style.visibility='';busy=false;showNote(i);},reduced?0:720);
}
function showNote(i){if(!ready())return;const n=NOTES[i];if(!seen.includes(i)){seen.push(i);try{localStorage.setItem(key,JSON.stringify(seen))}catch{}}paint();send('read');$('title').textContent=n.title;$('message').textContent=n.text;$('symbol').textContent=n.icon;$('note').style.setProperty('--note',n.color);if(!$('note').open)$('note').showModal();}
NOTES.forEach((n,i)=>{let b=document.createElement('button');b.className='paper';b.disabled=true;b.dataset.note=i;b.style.setProperty('--paper',n.color);b.style.setProperty('--angle',`${[-18,14,-8,22,9,-22,12,-5][i]}deg`);b.style.left=`${[12,47,27,60,8,42,65,27][i]}%`;b.style.top=`${[48,43,25,21,12,8,62,65][i]}%`;b.textContent=n.icon;b.setAttribute('aria-label',n.title);b.onclick=()=>openNote(i);$('papers').append(b);let c=document.createElement('button');c.className='choice';c.dataset.note=i;c.style.setProperty('--paper',n.color);c.textContent=n.icon+'  '+n.title;c.onclick=()=>openNote(i);$('choices').append(c);});
$('random').onclick=()=>{let pool=NOTES.map((_,i)=>i).filter(i=>!seen.includes(i));if(!pool.length)pool=NOTES.map((_,i)=>i);openNote(pool[Math.floor(Math.random()*pool.length)]);};$('close').onclick=$('back').onclick=()=>$('note').close();$('exit').onclick=()=>{if(parent!==window)send('exit');else location.href='../index.html'+(preview?'?preview=8':'');};$('note').addEventListener('click',e=>{if(e.target===$('note')){const r=$('note').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('note').close();}});paint();
for(let i=0;i<35;i++){let p=document.createElement('i');p.textContent=i%7===0?'♡':'✦';p.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;--delay:${-Math.random()*12}s;--duration:${7+Math.random()*12}s; font-size:${5+Math.random()*10}px`;document.querySelector('.snow').append(p)}

new ResizeObserver(renderScene).observe(wrap);renderScene();
