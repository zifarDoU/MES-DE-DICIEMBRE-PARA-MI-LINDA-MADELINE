const $=id=>document.getElementById(id), preview=(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname))&&new URLSearchParams(location.search).get('preview')==='8', unlock=Date.parse('2026-12-08T15:50:00-05:00'), key='am-jar8-'+(preview?'preview':'live')+'-v1';
let seen=[];try{let a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))seen=[...new Set(a.filter(n=>Number.isInteger(n)&&n>=0&&n<NOTES.length))]}catch{}
const send=action=>{if(parent!==window)parent.postMessage({channel:'am-jar8',action},'*')};
function ready(){return preview||Date.now()>=unlock}
function tick(){const ok=ready();$('locked').hidden=ok;$('gift').hidden=!ok;if(!ok){let s=Math.max(0,Math.ceil((unlock-Date.now())/1000));$('timer').textContent=`${Math.floor(s/3600)} h ${Math.floor(s%3600/60)} min ${s%60} s`;}}tick();setInterval(tick,1000);
function paint(){$('progress').textContent=`${seen.length} de ${NOTES.length} papelitos descubiertos`;document.querySelectorAll('[data-note]').forEach(b=>b.classList.toggle('seen',seen.includes(+b.dataset.note)));}
let opened=false, busy=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap=document.querySelector('.jar-wrap');
$('lid').onclick=()=>{
 if(opened||busy||!ready())return;
 busy=true; $('lid').disabled=true; wrap.classList.add('opening'); $('hint').textContent='Abriendo el frasquito…';
 setTimeout(()=>{wrap.classList.add('overhead');},reduced?0:850);
 setTimeout(()=>{opened=true;busy=false;wrap.classList.add('opened');$('options').hidden=false;$('hint').textContent='Elige un papelito o sácalo del frasco.';document.querySelectorAll('.paper').forEach(b=>b.disabled=false);},reduced?0:1600);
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
