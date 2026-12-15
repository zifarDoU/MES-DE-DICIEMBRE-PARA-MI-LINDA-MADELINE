'use strict';

const $ = id => document.getElementById(id);
const canvas = $('world');
const ctx = canvas.getContext('2d');
const hintEl = $('hint');
const toastEl = $('toast');
const reticleEl = $('reticle');
const discoveriesEl = $('discoveries');
const countEl = $('count');
const meterFillEl = $('meterFill');
const journalNoteEl = $('journalNote');
const controlsEl = $('controls');
const musicBtn = $('music');
const audio = $('audio');

const preview = new URLSearchParams(location.search).get('preview') === '15';
const STORAGE_KEY = 'am-universo15-v4431' + (preview ? '-preview' : '');
const FALLBACK_KEYS = [STORAGE_KEY, 'am-universo15-v4430' + (preview ? '-preview' : ''), 'am-universo15-v4429' + (preview ? '-preview' : ''), 'am-universo15-v1' + (preview ? '-preview' : '')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const defs = [
  {
    id: 'heart',
    name: 'El corazoncito',
    short: 'Corazoncito',
    marker: '♡',
    color: '#ffc4cf',
    center: [0.29, 0.34],
    scale: 0.145,
    msg: 'En todas las galaxias, mi corazón te seguiría buscando a ti.',
    pts: [[0,1],[-1,-0.02],[-0.98,-0.62],[-0.52,-1],[0,-0.56],[0.52,-1],[0.98,-0.62],[1,-0.02],[0,1]]
  },
  {
    id: 'berry',
    name: 'La fresita',
    short: 'Fresita',
    marker: '🍓',
    color: '#ffb6bd',
    center: [0.72, 0.33],
    scale: 0.125,
    msg: 'Mi niña dulce, hasta las estrellas me recuerdan a ti.',
    pts: [[0,-.68],[-.40,-.86],[-.83,-.72],[-1,-.35],[-.87,.12],[-.60,.52],[-.30,.83],[0,1.10],[.30,.83],[.60,.52],[.87,.12],[1,-.35],[.83,-.72],[.40,-.86],[0,-.68]],
    decoration: [[-.58,-.89],[-.70,-1.10],[-.28,-1.04],[0,-.74],[.28,-1.04],[.70,-1.10],[.58,-.89],[0,-.74]],
  },
  {
    id: 'moon',
    name: 'La lunita',
    short: 'Lunita',
    marker: '☾',
    color: '#c9d2ff',
    center: [0.29, 0.71],
    scale: 0.14,
    msg: 'Aunque estemos lejos, siempre tendremos la misma lunita sobre nosotros.',
    pts: [[0.68,-1],[0.15,-0.92],[-0.45,-0.62],[-0.86,-0.12],[-0.75,0.45],[-0.36,0.82],[0.12,1],[0.62,0.78],[0.18,0.3],[-0.02,-0.2],[0.22,-0.72],[0.68,-1]]
  },
  {
    id: 'initials',
    name: 'Nuestras iniciales',
    short: 'A + M',
    marker: 'A+M',
    color: '#ffe2a6',
    center: [0.71, 0.71],
    scale: 0.105,
    msg: 'A + M, un pedacito de nuestra historia escrito entre las estrellas.',
    breaks: [3,5,7,9],
    pts: [[-1.72,0.9],[-1.25,-0.9],[-0.78,0.9],[-1.52,0.2],[-0.98,0.2],[-0.45,0],[0.23,0],[-0.11,-0.4],[-0.11,0.4],[0.55,0.9],[0.55,-0.9],[1.06,0.05],[1.58,-0.9],[1.58,0.9]]
  }
];

const roomHotspots = {};
const traceState = {
  defIndex: -1,
  review: false,
  points: [],
  progress: 0,
  drawing: false,
  pointer: [0,0]
};

const galaxyPlanets = [
  { id:'rosa', name:'Planeta Rosita', text:'Un mundito rosita, gira suavecito, es como una de esas noches que quisiera pasar contigo bien abrazaditos.', colorA:'#ffc7d4', colorB:'#a44c7f', x:0.24, y:0.34, r:0.075, drift:0.8 },
  { id:'anillos', name:'Planeta de los anillitos', text:'Mundito con anillos, ¿Tú sabes cómo llegaron?... Probablemente no pero aún así estos anillos son inseparables.', colorA:'#f4dda7', colorB:'#8e6c4d', x:0.72, y:0.29, r:0.09, ring:true, drift:1.2 },
  { id:'azul', name:'Planeta Azulito', text:'Mundito azulito, transmite calma, paz... Me recuerda a la sensación reconfortante que es sentirte cerca de mí.', colorA:'#9bd0ff', colorB:'#355a93', x:0.76, y:0.74, r:0.083, drift:0.7 },
  { id:'special', name:'Planeta del corazón', text:'Aquí escondí tu cartita final, amorcito. ♡', colorA:'#ffedbe', colorB:'#cc8b4c', x:0.34, y:0.7, r:0.11, special:true, drift:1.05 }
];

function createStars(count, seedBase = 1) {
  let seed = seedBase >>> 0;
  const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: count }, () => ({ x: rand(), y: rand(), r: 0.4 + rand() * 1.8, a: 0.2 + rand() * 0.8, tw: rand() * 6.28 }));
}

const bgStars = createStars(260, 1515);
const galaxyStars = createStars(520, 1516);

function loadState() {
  const empty = {
    openDome: false,
    found: [],
    secretReady: false,
    secretSeen: false,
    letterOpened: false,
    saved: false,
    visited: []
  };
  try {
    for (const key of FALLBACK_KEYS) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      return {
        openDome: !!(parsed.openDome ?? parsed.open),
        found: Array.isArray(parsed.found) ? [...new Set(parsed.found.filter(n => Number.isInteger(n) && n >= 0 && n < defs.length))] : [],
        secretReady: !!(parsed.secretReady ?? (Array.isArray(parsed.found) && parsed.found.length === defs.length)),
        secretSeen: !!(parsed.secretSeen ?? parsed.secret),
        letterOpened: !!(parsed.letterOpened ?? parsed.read),
        saved: !!(parsed.saved ?? parsed.read),
        traces: defs.map((d,i)=>{
          const n=parsed.traces?.[i];
          return Number.isInteger(n)&&n>0&&n<d.pts.length?n:0;
        }),
        visited: Array.isArray(parsed.visited) ? [...new Set(parsed.visited.filter(Boolean))] : []
      };
    }
  } catch {}
  return empty;
}

const state = loadState();
state.traces ??= defs.map(()=>0);
state.secretReady=state.found.length===defs.length;state.secretSeen=state.secretReady&&state.secretSeen;state.letterOpened=state.secretSeen&&state.letterOpened;state.saved=state.letterOpened&&state.saved;state.visited=Array.isArray(state.visited)?state.visited:[];

let mode = state.secretSeen ? 'galaxy' : (state.openDome || state.found.length ? 'map' : 'room');
let W = 1, H = 1, DPR = 1;
let pointerNorm = [0.5,0.5];
let pointerDown = false;
let domeOpen = state.openDome ? 1 : 0;
let domeTarget = state.openDome ? 1 : 0;
let ocularTransitionAt = 0;
let mysteryRevealAt = 0;
let flightAt = 0;
let lastTime = 0;
let toastTimer = null;
let hintText = '';
let currentReview = -1;
let visitedPlanets = new Set(state.visited || []);
let letterRevealAt = 0;
let letterRevealDone = false;
let planetExitAt=0;
let musicOn = false;
let celebrationBurstAt = 0;
let letterVisible = false;

let storageOK=true;function save(){try{state.visited=[...visitedPlanets];localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}return storageOK;}

function send(action) {
  if (parent !== window) {
    parent.postMessage({ channel:'am-universe15', action }, location.protocol === 'file:' ? '*' : location.origin);
  } else if (action === 'exit') {
    location.href = '../index.html';
  }
}

function setHint(text) {
  hintText = text;
  hintEl.textContent = text;
}

function showToast(text, ms = 2600) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, ms);
}

// Attempt autoplay, then retry on the first ordinary interaction if the browser blocks it.
let musicWanted=true, musicAttempt=0;
function syncMusic(){musicOn=!audio.paused;musicBtn.setAttribute('aria-pressed',String(musicOn));musicBtn.textContent=musicOn?'♫ Pausar':'♫ Música';}
function toggleMusic(force){
  musicWanted=typeof force==='boolean'?force:!musicWanted;
  const ticket=++musicAttempt;
  if(!musicWanted){audio.pause();syncMusic();return;}
  audio.volume=.34;
  audio.play().then(()=>{if(ticket===musicAttempt)syncMusic();}).catch(()=>{if(ticket===musicAttempt)syncMusic();});
}
audio.addEventListener('play',syncMusic);audio.addEventListener('pause',syncMusic);
function retryMusic(e){if(musicWanted&&audio.paused&&!e.target.closest('#music,#back'))toggleMusic(true);}
document.addEventListener('pointerdown',retryMusic,true);
document.addEventListener('keydown',retryMusic,true);
// Explicit music button always works, including after an autoplay rejection.

let audioCtx = null;
function magicSound(type = 'constellation') {
  if (reducedMotion) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const notes = type === 'secret' ? [392, 523.25, 659.25, 783.99] : type === 'letter' ? [329.63, 493.88, 659.25] : [392, 587.33, 783.99];
    const now = audioCtx.currentTime;
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = i % 2 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.08 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + (type === 'secret' ? 0.48 : 0.3));
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + (type === 'secret' ? 0.55 : 0.36));
    });
  } catch {}
}

$('back').onclick = () => {toggleMusic(false);send('exit');};
musicBtn.onclick = () => toggleMusic(audio.paused);
$('celebrationBack').onclick = () => {
  $('celebration').hidden = true;
  currentReview = -1;traceState.review=false;
  if(foundAll()&&!state.secretSeen)mysteryRevealAt=timeNow();
  mode = 'map';
  updateUI();
};
$('planetClose').onclick = () => { $('planetCard').hidden = true; exitPlanet(); };
$('keep').onclick = () => {
  state.letterOpened = true;
  state.saved = true;
  if(!save()){state.saved=false;updateUI();showToast('No se pudo guardar. Inténtalo otra vez o descarga la postal.');return;}
  send('read');
  $('saveNote').textContent = storageOK?'Guardadito. Cuando regreses, tu universo seguirá esperándote aquí. ♡':'No se pudo guardar en este navegador. Conserva tu postal.';
  $('keep').disabled = true;
  $('keep').textContent = 'Ya guardadito ♡';
  updateJournal();
};
$('download').onclick = downloadPostal;
$('hideLetter').onclick = () => { letterVisible=false; exitPlanet(); updateUI(); };

function resize() {
  const rect = canvas.getBoundingClientRect();
  DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  W = Math.max(1, Math.round(rect.width * DPR));
  H = Math.max(1, Math.round(rect.height * DPR));
  canvas.width = W;
  canvas.height = H;
  if(traceState.defIndex>=0)traceState.points=tracePixels(defs[traceState.defIndex]);
}
new ResizeObserver(resize).observe(canvas);
resize();

function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
function lerp(a,b,t){ return a + (b-a)*t; }
function ease(t){ t = clamp(t); return t*t*(3-2*t); }
function dist(a,b){ return Math.hypot(a[0]-b[0], a[1]-b[1]); }
function timeNow(){ return performance.now(); }

function miniConstellationSVG(def) {
  const pts = def.pts;
  const xs = pts.map(p=>p[0]), ys = pts.map(p=>p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const width = maxX - minX || 1, height = maxY - minY || 1;
  const scale = 24 / Math.max(width, height);
  const map = ([x,y]) => [10 + (x - minX) * scale + (24 - width * scale) / 2, 10 + (y - minY) * scale + (24 - height * scale) / 2];
  const paths = [];
  let chunk = [];
  pts.forEach((pt, i) => {
    if (i === 0 || (def.breaks || []).includes(i)) {
      if (chunk.length) paths.push(chunk), chunk = [];
    }
    chunk.push(map(pt));
  });
  if (chunk.length) paths.push(chunk);
  const segments = paths.map(seg => `M ${seg.map(p => p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L ')}`).join(' ');
  const stars = pts.map(pt => { const [x,y] = map(pt); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="#fff8ec"/>`; }).join('');
  const extra = def.id === 'berry' ? '<path d="M16 8 Q18 4 20 8 M17 9 Q15 4 12 8" stroke="#9dd59f" stroke-width="1.8" fill="none" stroke-linecap="round"/>' : '';
  return `<svg viewBox="0 0 44 44" aria-hidden="true"><path d="${segments}" fill="none" stroke="${def.color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>${stars}${extra}</svg>`;
}

function pointFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  pointerNorm = [clamp((e.clientX - rect.left) / rect.width), clamp((e.clientY - rect.top) / rect.height)];
  return pointerNorm;
}

canvas.addEventListener('pointerdown', e => {
  if(!e.isPrimary)return;
  pointFromEvent(e);
  pointerDown = true;
  canvas.setPointerCapture?.(e.pointerId);
  handlePointerDown();
});
canvas.addEventListener('pointermove', e => {
  if(!e.isPrimary)return;
  pointFromEvent(e);
  handlePointerMove();
});
canvas.addEventListener('pointerup', e => {
  if(!e.isPrimary)return;
  pointFromEvent(e);
  if(mode==='trace'&&traceState.drawing&&previousTracePoint&&dist(previousTracePoint,[pointerNorm[0]*W,pointerNorm[1]*H])>1)tryAdvanceTrace();
  pointerDown = false;
  traceState.drawing = false;
  handlePointerUp();
});
canvas.addEventListener('pointercancel', e => {
  if(!e.isPrimary)return;
  galaxyDrag=roomDrag=null;
  pointerDown = false;
  traceState.drawing = false;
});

function viewCircle() {
  const r = Math.min(W,H) * 0.435;
  return { cx: W * 0.5, cy: H * 0.54, r };
}

function constellationPixels(def, scaleMultiplier = 1) {
  const { cx, cy, r } = viewCircle();
  const regionR = r * 2.02;
  const centerX = cx + (def.center[0] - 0.5) * regionR;
  const centerY = cy + (def.center[1] - 0.5) * regionR;
  const scale = r * def.scale * 1.19 * scaleMultiplier;
  return def.pts.map(([x,y]) => [centerX + x * scale, centerY + y * scale]);
}

function tracePixels(def) {
  const { cx, cy, r } = viewCircle();
  const scale = r * (def.id==='initials'?.43:.60);
  return def.pts.map(([x,y]) => [cx + x * scale, cy + y * scale]);
}

function drawRadial(x,y,r,inner,outer,alpha=1) {
  const g = ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fill();
  ctx.restore();
}

function drawStar(x,y,r,color='#fff6d7', alpha=1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  drawRadial(x,y,r*4, color, 'rgba(255,255,255,0)', .28);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fill();
  ctx.restore();
}

function drawBackgroundStars(list, t, strength = 1, clipCircle = null) {
  if (clipCircle) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(clipCircle.cx, clipCircle.cy, clipCircle.r, 0, Math.PI*2);
    ctx.clip();
  }
  list.forEach((s, i) => {
    const tw = reducedMotion ? 1 : 0.7 + 0.3 * Math.sin(t * 0.0008 + s.tw + i);
    const x = s.x * W;
    const y = s.y * H;
    ctx.globalAlpha = (0.18 + s.a * 0.75) * strength * tw;
    ctx.fillStyle = '#f8f5ff';
    ctx.beginPath();
    ctx.arc(x, y, s.r * DPR * 0.8, 0, Math.PI*2);
    ctx.fill();
    if (i % 28 === 0) drawRadial(x,y,11 * DPR,'rgba(214,224,255,.45)','rgba(255,255,255,0)',0.35 * tw * strength);
  });
  ctx.globalAlpha = 1;
  if (clipCircle) ctx.restore();
}

function roundedRectPath(x,y,w,h,r) {
  const rr = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+rr,y);
  ctx.arcTo(x+w,y,x+w,y+h,rr);
  ctx.arcTo(x+w,y+h,x,y+h,rr);
  ctx.arcTo(x,y+h,x,y,rr);
  ctx.arcTo(x,y,x+w,y,rr);
  ctx.closePath();
}

function drawSceneFrame() {
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0d1126');
  g.addColorStop(1,'#070a16');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);
}

function setHotspot(name, x, y, r) {
  roomHotspots[name] = { x, y, r };
}

// 3D scene: world-space meshes, perspective camera, diffuse illumination and contact shadows.
const V={add:(a,b)=>a.map((x,i)=>x+b[i]),sub:(a,b)=>a.map((x,i)=>x-b[i]),mul:(a,s)=>a.map(x=>x*s),dot:(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit:a=>a.map(x=>x/(Math.hypot(...a)||1))};
let roomYaw=0,roomYawTarget=0,roomDrag=null,roomEntered=performance.now(),ocularScreen=null;
const roomMesh=[];let meshLayer=0;
function meshFace(p,c,em=0,alpha=1){roomMesh.push({p,c,em,layer:meshLayer,alpha});}
function meshQuad(a,b,c,d,col,em=0){meshFace([a,b,c,d],col,em)}
function box3(x,y,z,w,h,d,c){let a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],e=[x-w/2,y,z+d/2],f=[x+w/2,y,z+d/2],u=p=>[p[0],p[1]+h,p[2]];meshQuad(a,e,f,b,c);meshQuad(u(a),u(b),u(f),u(e),c);meshQuad(a,b,u(b),u(a),c);meshQuad(b,f,u(f),u(b),c);meshQuad(f,e,u(e),u(f),c);meshQuad(e,a,u(a),u(e),c)}
function cylinder3(a,b,r1,r2,c,n=20,cap=true,em=0){let axis=V.unit(V.sub(b,a)),u=V.unit(V.cross(axis,Math.abs(axis[1])>.95?[1,0,0]:[0,1,0])),v=V.cross(axis,u);let ring=(p,r,i)=>V.add(p,V.add(V.mul(u,r*Math.cos(i*2*Math.PI/n)),V.mul(v,r*Math.sin(i*2*Math.PI/n))));for(let i=0;i<n;i++)meshQuad(ring(a,r1,i),ring(a,r1,i+1),ring(b,r2,i+1),ring(b,r2,i),c,em);if(cap){meshFace(Array.from({length:n},(_,i)=>ring(a,r1,i)),c,em);meshFace(Array.from({length:n},(_,i)=>ring(b,r2,i)),c,em)}}
function floorShadow(x,z,rx,rz){let old=meshLayer;meshLayer=3;for(let i=4;i>=0;i--){let r=1+i*.16;meshFace(Array.from({length:32},(_,j)=>[x+Math.cos(j*Math.PI/16)*rx*r,.012+(4-i)*.001,z+Math.sin(j*Math.PI/16)*rz*r]),'#241921',0,.075);}meshLayer=old;}
function drawRoom(t,approach=0){
  drawSceneFrame();drawBackgroundStars(bgStars,t,.45);roomMesh.length=0;meshLayer=1;
  const R=4.15,wallH=1.95,roofH=3.05,arcStart=.43*Math.PI,arcEnd=1.57*Math.PI;
  const floor=(r,a,y=0)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  const roof=(a,e,r=R)=>[Math.sin(a)*Math.cos(e)*r,wallH+Math.sin(e)*roofH,Math.cos(a)*Math.cos(e)*r];
  // A single cutaway room, not detached shell pieces. The hemisphere stays on its wall ring.
  meshFace(Array.from({length:112},(_,j)=>floor(R,j*Math.PI/56,-.012)),'#805334');
  for(let i=0;i<56;i++){let a=i*Math.PI/28,b=(i+1)*Math.PI/28;meshQuad(floor(R,a,-.25),floor(R,b,-.25),floor(R,b),floor(R,a),'#51382e');}
  meshLayer=2;for(let i=0;i<23;i++){let z=-R+i*2*R/23,z2=z+2*R/23-.018,x1=Math.sqrt(Math.max(0,R*R-z*z)),x2=Math.sqrt(Math.max(0,R*R-z2*z2));for(let k=0;k<5;k++){let u=k/5,v=(k+1)/5;let a=-x1+2*x1*u,b=-x1+2*x1*v,c=-x2+2*x2*u,d=-x2+2*x2*v;meshQuad([a,0,z],[b-.012,0,z],[d-.012,0,z2],[c,0,z2],['#ad7950','#996441','#b27e54','#a16e48'][(i+k*3)%4]);}}
  meshLayer=0;
  // Rear curved wall and continuous brass tracks.
  for(let i=0;i<40;i++){let a=lerp(arcStart,arcEnd,i/40),b=lerp(arcStart,arcEnd,(i+1)/40);meshQuad(floor(R,a),floor(R,b),floor(R,b,wallH),floor(R,a,wallH),i%2?'#655162':'#6d596b');meshQuad(floor(R-.025,a,.08),floor(R-.025,b,.08),floor(R-.025,b,.29),floor(R-.025,a,.29),'#9a704c');for(let yy of [1.80,1.90])meshQuad(floor(R-.045,a,yy),floor(R-.045,b,yy),floor(R-.045,b,yy+.055),floor(R-.045,a,yy+.055),'#a88a61');if(i%5===0)cylinder3(floor(R-.08,a,.25),floor(R-.08,a,1.79),.045,.045,'#b18e6d',8);}
  // Shutters retract into the fixed shell: only their exposed surface is drawn.
  const slit=.31, gap=slit*domeOpen;
  const makeShell=(a0,a1,r,col,segments=13)=>{if(a1-a0<.0001)return;for(let i=0;i<segments;i++){let a=lerp(a0,a1,i/segments),b=lerp(a0,a1,(i+1)/segments);for(let j=0;j<12;j++){let e=j*Math.PI/24,f=(j+1)*Math.PI/24;meshQuad(roof(a,e,r),roof(b,e,r),roof(b,f,r),roof(a,f,r),i%3===0?'#68768a':col);}}};
  makeShell(arcStart,Math.PI-slit,R,'#4a596f',18);makeShell(Math.PI+slit,arcEnd,R,'#4a596f',18);
  makeShell(Math.PI-slit,Math.PI-gap,R,'#7a8392',6);makeShell(Math.PI+gap,Math.PI+slit,R,'#7a8392',6);
  // Rails are thin ribbons on the interior surface, not intersecting cylinders.
  meshLayer=.5;
  const rails=[arcStart,Math.PI-slit,Math.PI+slit,arcEnd];
  if(gap>.025&&gap<slit-.025)rails.push(Math.PI-gap,Math.PI+gap);
  if(gap<=.025)rails.push(Math.PI);
  for(let a of rails)for(let j=0;j<16;j++){let e=j*1.46/16,f=(j+1)*1.46/16;meshQuad(roof(a-.009,e,R-.032),roof(a+.009,e,R-.032),roof(a+.009,f,R-.032),roof(a-.009,f,R-.032),'#b5a88d',.13);}
  meshLayer=5;
  // Telescope. All leg feet, joints, optical tube, lens and ocular occupy world coordinates.
  let pivot=[0,1.50,.17],rear=[-.50,1.57,1.18],front=[.68,2.82,-1.24],dir=V.unit(V.sub(front,rear)),along=(p,s)=>V.add(p,V.mul(dir,s));
  for(let a of [0,2.094,4.188]){let foot=[Math.cos(a)*1.05,.045,.17+Math.sin(a)*1.05];floorShadow(foot[0],foot[2],.22,.18);cylinder3(foot,pivot,.085,.10,'#bc9361',12);cylinder3(foot,V.add(foot,[0,.13,0]),.12,.10,'#523d34',12);}
  floorShadow(.05,.2,.75,.54);cylinder3([0,.72,.17],pivot,.085,.15,'#775d50',16);cylinder3([0,1.40,.17],[0,1.67,.17],.26,.23,'#b78c55',20);cylinder3(rear,front,.25,.37,'#d5bd95',32);for(let s of [.18,.77,1.6])cylinder3(along(rear,s),along(rear,s+.12),.31+s*.018,.31+s*.018,'#9b7345',28);cylinder3(along(front,-.18),along(front,.17),.43,.43,'#9b774c',32);cylinder3(along(front,.171),along(front,.181),.345,.345,'#1c3148',32,true,.18);cylinder3(along(front,.182),along(front,.19),.245,.245,'#6ca0bd',28,true,.28);cylinder3(along(front,.189),along(front,.197),.21,.21,'#d8f4ff',28,true,.18);cylinder3(along(rear,-.31),rear,.12,.17,'#574a43',24);cylinder3(along(rear,-.42),along(rear,-.31),.18,.18,'#302b31',24);cylinder3(along(rear,-.435),along(rear,-.425),.115,.115,'#4c7793',24,true,.3);cylinder3([.19,1.43,.33],[.54,1.43,.33],.07,.07,'#b78c59',12);cylinder3([.54,1.43,.33],[.60,1.43,.33],.13,.13,'#5a443f',16);
  // Work desk, maps, books, brass lamp and lever mounted on its own box.
  for(let x of [2.0,3.06])for(let z of [-1.05,.13]){floorShadow(x,z,.13,.13);box3(x,0,z,.12,.91,.12,'#654634');}box3(2.53,.91,-.46,1.35,.13,1.48,'#a77750');box3(2.29,1.04,-.32,.53,.025,.64,'#e4d1a7');for(let j=0;j<3;j++)box3(2.96,1.04+j*.09,-.87,.36,.083,.50,['#7c4956','#9f7a4f','#4e6370'][j]);cylinder3([2.98,1.04,-.12],[2.98,1.12,-.12],.19,.19,'#a78250');cylinder3([2.98,1.1,-.12],[2.98,1.52,-.12],.045,.045,'#aa8050');cylinder3([2.98,1.43,-.12],[2.98,1.68,-.12],.30,.12,'#e1bb7a',24,true,.45);box3(2.05,1.04,.06,.30,.12,.29,'#674f49');let leverBase=[2.05,1.16,.06],leverTip=[2.05+lerp(-.16,.17,domeOpen),1.60,.09];cylinder3(leverBase,leverTip,.039,.039,'#bdb096',12);cylinder3(V.add(leverTip,[-.075,0,0]),V.add(leverTip,[.075,0,0]),.09,.09,'#b64d58',16);
  // Left bookcase/cabinet, star chart on the curved wall, small rug for warmth.
  floorShadow(-.25,-.65,.9,.42);
  meshLayer=4;for(let i=0;i<2;i++)meshFace(Array.from({length:36},(_,j)=>[Math.cos(j*Math.PI/18)*(1.15-i*.16),.018+i*.002,-.68+Math.sin(j*Math.PI/18)*(.62-i*.1)]),i?'#4e3342':'#76506a',.15);
  meshLayer=5;box3(-2.75,0,-.7,1.05,1.14,.65,'#815737');box3(-2.75,1.14,-.7,1.17,.09,.75,'#b68b5c');for(let i=0;i<6;i++)box3(-3.10+i*.13,1.23,-.72,.10,.35+(i%3)*.06,.31,['#9f6268','#788a84','#ad8758'][i%3]);box3(-2.35,1.22,-.65,.30,.05,.42,'#ead4ab');
  // Gold-inlaid rug, chart, and warm lamps; details attached to their surfaces.
  meshLayer=4.5;for(let k=0;k<22;k++){let a=k*Math.PI*2/22;let x=Math.cos(a)*.91,z=-.68+Math.sin(a)*.46;meshFace([[x-.035,.025,z],[x,.025,z-.035],[x+.035,.025,z],[x,.025,z+.035]],'#bd9a75',.3);}
  meshLayer=5;for(let j=0;j<8;j++){let x=2.08+j*.055,z=-.56+(j%3)*.13;box3(x,1.067,z,.015,.004,.015,'#7b6a64');if(j<7)meshQuad([x,1.069,z],[x+.004,1.069,z],[x+.059,1.069,-.56+((j+1)%3)*.13],[x+.055,1.069,-.56+((j+1)%3)*.13],'#9b8570');}
  for(let k=0;k<10;k++){let aa=lerp(arcStart+.06,arcEnd-.06,k/9),a1=floor(R-.10,aa,1.72),a2=floor(R-.10,aa,1.82);cylinder3(a1,a2,.065,.055,'#e8c48b',8,true,.8);}
  // Camera at human height, with a small orbit and a genuine perspective projection.
  roomYaw=lerp(roomYaw,roomYawTarget,reducedMotion?1:.09);const intro=reducedMotion?1:ease((t-roomEntered)/1500);let a=roomYaw-.13*(1-intro);let eye=[Math.sin(a)*9.2,3.18+.25*(1-intro),Math.cos(a)*9.2],target=[0,2.00,-.4];let ocular=along(rear,-.44);if(approach>0){const goal=along(ocular,-.37);eye=eye.map((v,i)=>lerp(v,goal[i],approach));target=target.map((v,i)=>lerp(v,ocular[i],Math.min(1,approach*1.5)));}let f=V.unit(V.sub(target,eye)),right=V.unit(V.cross(f,[0,1,0])),up=V.cross(right,f),focal=Math.min(W/9.3,H/6.2)*8.0;let proj=p=>{let q=V.sub(p,eye),z=V.dot(q,f);return [W*.5+V.dot(q,right)*focal/z,H*.495-V.dot(q,up)*focal/z,z]};
  let pp=roomMesh.map(o=>{let p=o.p.map(proj),n=V.unit(V.cross(V.sub(o.p[1],o.p[0]),V.sub(o.p[2],o.p[0]))),mid=o.p.reduce((a,p)=>V.add(a,p),[0,0,0]).map(v=>v/o.p.length),warm=.26/(1+Math.pow(Math.hypot(...V.sub(mid,[2.98,1.54,-.12]))*.62,2)),lit=.58+.30*Math.abs(V.dot(n,V.unit([-.7,.9,.55])))+o.em*.2+warm;let c=parseInt(o.c.slice(1),16);let col=`rgb(${Math.min(255,Math.round((c>>16)*lit+12+warm*45))},${Math.min(255,Math.round(((c>>8)&255)*lit+6+warm*18))},${Math.min(255,Math.round((c&255)*lit+3))})`;return {p,z:p.reduce((s,v)=>s+v[2],0)/p.length,col,layer:o.layer,alpha:o.alpha};}).filter(o=>o.p.every(p=>p[2]>.1)).sort((a,b)=>a.layer-b.layer||b.z-a.z);
  for(let o of pp){ctx.globalAlpha=o.alpha;ctx.fillStyle=o.col;ctx.beginPath();o.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();if(o.alpha===1){ctx.strokeStyle=o.col;ctx.lineWidth=.65;ctx.stroke();}}ctx.globalAlpha=1;
  if(approach>.65)return;
  let lp=proj([2.98,1.54,-.12]);drawRadial(lp[0],lp[1],Math.max(28,focal/lp[2]*.8),'rgba(255,193,109,.25)','transparent');let le=proj(leverTip),te=proj(pivot),oc=proj(ocular),lensFront=proj(along(front,.194));ocularScreen=oc;
  setHotspot('lever',le[0],le[1],Math.max(22*DPR,focal/le[2]*.28));setHotspot('telescope',te[0],te[1],Math.max(55*DPR,focal/te[2]*.9));
  drawRadial(lensFront[0]-6*DPR,lensFront[1]-6*DPR,Math.max(16*DPR,focal/lensFront[2]*.6),'rgba(212,244,255,.32)','transparent');
  drawStar(lensFront[0]+2*DPR,lensFront[1]-2*DPR,1.6*DPR,'#f6ffff',.9);
  for(let k=0;k<10;k++){let p=proj(floor(R-.10,lerp(arcStart+.06,arcEnd-.06,k/9),1.78));if(p[2]>0)drawRadial(p[0],p[1],14*DPR,'rgba(255,192,112,.20)','transparent');}
  let hs=state.openDome?roomHotspots.telescope:roomHotspots.lever;drawRadial(hs.x,hs.y,hs.r*.9,'rgba(255,225,165,.12)','transparent',.7+.3*Math.sin(t*.004));
}

function drawRoomGuide(t){
  const h=state.openDome?roomHotspots.telescope:roomHotspots.lever;
  if(!h)return;
  ctx.save();ctx.strokeStyle='#ffe4a7';ctx.lineWidth=1.6*DPR;
  ctx.beginPath();ctx.arc(h.x,h.y,(reducedMotion?14:14+2*Math.sin(t*.004))*DPR,0,Math.PI*2);ctx.stroke();ctx.restore();
}
function drawScopeViewBackground(t) {
  const { cx, cy, r } = viewCircle();
  ctx.fillStyle = '#04070e';
  ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI*2);
  ctx.clip();
  const g = ctx.createLinearGradient(0, cy-r, 0, cy+r);
  g.addColorStop(0,'#081026');
  g.addColorStop(0.6,'#101833');
  g.addColorStop(1,'#060914');
  ctx.fillStyle = g;
  ctx.fillRect(cx-r, cy-r, r*2, r*2);
  drawRadial(cx-r*0.25, cy-r*0.34, r*0.72, 'rgba(100,89,177,.24)','rgba(255,255,255,0)', 1);
  drawRadial(cx+r*0.3, cy+r*0.2, r*0.62, 'rgba(62,104,174,.18)','rgba(255,255,255,0)', 1);
  drawBackgroundStars(bgStars, t, 1, { cx, cy, r });
  ctx.restore();

  // telescope edges / vignette
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI*2);
  ctx.lineWidth = Math.max(24, r*0.08);
  ctx.strokeStyle = '#0b0b12';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r + Math.max(16, r*0.06), 0, Math.PI*2);
  ctx.lineWidth = Math.max(50, r*0.18);
  ctx.strokeStyle = 'rgba(0,0,0,.78)';
  ctx.stroke();

  // subtle crosshair
  ctx.strokeStyle = 'rgba(247,231,194,.14)';
  ctx.lineWidth = 1.2 * DPR;
  ctx.beginPath();
  ctx.moveTo(cx-r*0.88, cy); ctx.lineTo(cx+r*0.88, cy);
  ctx.moveTo(cx, cy-r*0.88); ctx.lineTo(cx, cy+r*0.88);
  ctx.stroke();
}

function drawConstellationShape(points, color, progress = points.length, breaks = [], withPending = true, pointer = null) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (progress > 0) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8 * DPR;
    ctx.beginPath();
    for (let i = 0; i < progress; i++) {
      if (i === 0 || breaks.includes(i)) ctx.moveTo(points[i][0], points[i][1]);
      else ctx.lineTo(points[i][0], points[i][1]);
    }
    if (withPending && pointer && progress < points.length && !breaks.includes(progress)) {
      ctx.lineTo(pointer[0], pointer[1]);
    }
    ctx.stroke();
  }
  points.forEach((p, i) => {
    const completed = i < progress;
    const next = i === progress;
    const baseColor = completed ? color : '#eef3ff';
    const radius = completed ? 5.2 : next ? 5.8+1.6*Math.sin(lastTime*.005) : 3.4;
    drawRadial(p[0], p[1], (next ? 18 : 12) * DPR, completed ? `${baseColor}88` : 'rgba(255,255,255,.18)', 'rgba(255,255,255,0)', next ? 0.9 : 0.55);
    drawStar(p[0], p[1], radius * DPR * 0.44, completed ? baseColor : '#f8f3e7', completed ? 1 : 0.85);
  });
  ctx.restore();
}

function drawBerryDetails(points,def){
 const scale=(points[7][1]-points[0][1])/(def.pts[7][1]-def.pts[0][1]),cx=points[0][0],cy=points[0][1]-def.pts[0][1]*scale;
 ctx.save();ctx.strokeStyle='#a5ebaa';ctx.fillStyle='rgba(115,205,135,.19)';ctx.lineWidth=Math.max(.8,scale*.026);ctx.beginPath();def.decoration.forEach(([x,y],i)=>i?ctx.lineTo(cx+x*scale,cy+y*scale):ctx.moveTo(cx+x*scale,cy+y*scale));ctx.closePath();ctx.fill();ctx.stroke();for(const [x,y] of def.decoration)drawStar(cx+x*scale,cy+y*scale,Math.max(.9,scale*.025),'#c6ffb9',.9);
 ctx.beginPath();ctx.moveTo(cx,cy-.74*scale);ctx.quadraticCurveTo(cx-.12*scale,cy-1.22*scale,cx+.12*scale,cy-1.30*scale);ctx.stroke();
 for(const [x,y] of [[-.52,-.30],[.02,-.40],[.52,-.30],[-.35,.15],[.35,.15],[0,.52]]){ctx.fillStyle='#ffe2a7';ctx.beginPath();ctx.ellipse(cx+x*scale,cy+y*scale,Math.max(.65,scale*.021),Math.max(.9,scale*.032),.28,0,Math.PI*2);ctx.fill();}ctx.restore();
}
function drawMap(t) {
  drawScopeViewBackground(t);

  defs.forEach((def, index) => {
    const points = constellationPixels(def, 1);
    const found = state.found.includes(index);
    if (found) {
      drawConstellationShape(points, def.color, points.length, def.breaks || []);
      if(def.id==='berry')drawBerryDetails(points,def);
      const last = points[Math.floor(points.length / 2)];
      ctx.fillStyle = def.color;
      ctx.font = `${12 * DPR}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText(def.marker, last[0], last[1] - 20 * DPR);
    } else {
      const x=points.reduce((a,p)=>a+p[0],0)/points.length;
      const y=points.reduce((a,p)=>a+p[1],0)/points.length;
      const r=Math.max(22*DPR,viewCircle().r*.27);
      const active=state.traces[index]>0;
      drawRadial(x,y,r*1.27,active?'#ffc97944':'#b2c9ff28','transparent');
      ctx.save();ctx.strokeStyle=active?'#ffda90aa':'#dfdeff55';
      ctx.setLineDash([2*DPR,5*DPR]);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.restore();
      points.forEach((p, i) => {
        const pulse = reducedMotion ? 1 : 0.7 + 0.3 * Math.sin(t * 0.002 + index * 1.5 + i);
        drawStar(p[0], p[1], (1.8 + (i%3)*0.4) * DPR, '#fdf7eb', 0.65 + 0.25 * pulse);
      });
    }
  });

  const allFound = state.found.length === defs.length;
  if (allFound) {
    const { cx, cy, r } = viewCircle();
    const revealProgress = mysteryRevealAt ? clamp((t - mysteryRevealAt) / 2200) : 1;
    defs.forEach((def, idx) => {
      const p = constellationPixels(def, 1);
      const anchor = p[Math.floor(p.length / 2)];
      ctx.strokeStyle = `rgba(255,223,175,${0.15 + 0.62 * revealProgress})`;
      ctx.lineWidth = (1.2 + 1.4 * revealProgress) * DPR;
      ctx.setLineDash([6 * DPR, 10 * DPR]);
      ctx.lineDashOffset = -t * 0.03 * (idx + 1);
      ctx.beginPath();
      ctx.moveTo(anchor[0], anchor[1]);
      ctx.lineTo(cx, cy);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    const pulse = 0.72 + 0.28 * Math.sin(t * 0.008);
    const halo = (24 + 18 * revealProgress) * DPR;
    for (let i = 0; i < 3; i++) drawRadial(cx, cy, halo * (1.5 + i * 0.45), i===0 ? 'rgba(255,232,164,.42)' : i===1 ? 'rgba(198,171,255,.24)' : 'rgba(108,178,255,.18)', 'rgba(255,255,255,0)', 0.95);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.0003);
    ctx.strokeStyle = `rgba(255,240,197,${0.28 + 0.4 * revealProgress})`;
    ctx.lineWidth = 1.2 * DPR;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -halo * (1.15 + 0.12 * pulse));
      ctx.stroke();
    }
    ctx.restore();
    drawStar(cx, cy, halo * 0.24, '#fff8d7', 1);
    drawStar(cx, cy, halo * 0.14, '#ffe8a8', 1);
    ctx.fillStyle = '#fff4d8';
    ctx.textAlign = 'center';
    ctx.font = `${14 * DPR}px Georgia`;
    ctx.fillText('estrella misteriosa', cx, cy + halo * 1.45);
  }
}

function drawTrace(t){
  const celebrating=!$('celebration').hidden;
  ctx.save();
  if(celebrating){
    drawSceneFrame();
    const compact=matchMedia("(max-width:700px)").matches;
    const scale=compact?.60:.82;
    ctx.translate(W*(compact?.5:.32),H*(compact?.285:.50));
    ctx.scale(scale,scale);
    ctx.translate(-W*.5,-H*.54);
  }
  paintTrace(t);
  ctx.restore();
}
function paintTrace(t) {
  drawScopeViewBackground(t);
  const def = defs[traceState.defIndex];
  const points = traceState.points;
  const target = points[traceState.progress];
  if(target && !traceState.review){
    ctx.save();
    ctx.strokeStyle='#ffda90';
    ctx.lineWidth=1.65*DPR;
    ctx.beginPath();
    ctx.arc(...target,(10+(reducedMotion?0:2*Math.sin(t*.005)))*DPR,0,2*Math.PI);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(255,245,221,.82)';
  ctx.font = `${18 * DPR}px Georgia`;
  ctx.textAlign = 'center';
  if($('celebration').hidden)ctx.fillText(def.name, W * 0.5, H * 0.15);
  if(target&&traceState.progress&&!def.breaks?.includes(traceState.progress)){
    ctx.save();ctx.strokeStyle='#ffdea970';ctx.lineWidth=1.2*DPR;ctx.setLineDash([3*DPR,6*DPR]);
    ctx.beginPath();ctx.moveTo(...points[traceState.progress-1]);ctx.lineTo(...target);ctx.stroke();ctx.restore();
  }
  ctx.font = `${13 * DPR}px system-ui`;
  ctx.fillStyle = 'rgba(247,236,210,.82)';
  

  const pointerPx = [pointerNorm[0] * W, pointerNorm[1] * H];
  drawConstellationShape(points, def.color, traceState.review ? points.length : traceState.progress, def.breaks || [], !traceState.review && traceState.drawing, pointerPx);
  if(celebrationBurstAt&&traceState.review){let u=clamp((t-celebrationBurstAt)/1400);if(u<1){let {cx,cy,r}=viewCircle();for(let i=0;i<25;i++){let a=i*2.399;drawStar(cx+Math.cos(a)*r*u*.85,cy+Math.sin(a)*r*u*.85,2.4*DPR,def.color,1-u);}}}

  if(def.id==='berry'&&traceState.review)drawBerryDetails(points,def);
}

const flightField=createStars(700,4432).map((s,i)=>({x:(s.x-.5)*25,y:(s.y-.5)*17,z:1+s.tw/6.28*46,b:s.a,r:s.r,color:i%4===0?'#c3b4ff':i%5===0?'#ffdfa9':'#e8f2ff'}));
const clouds=createStars(32,1902);
function drawFlight(t){
 drawSceneFrame();const p=clamp((t-flightAt)/(reducedMotion?100:3400)),travel=32*ease(p),cx=W*.5,cy=H*.50,f=Math.min(W,H)*.85;
 for(let i=0;i<clouds.length;i++){const s=clouds[i],z=5+((s.tw*7+46-travel)%46),x=(s.x-.5)*20,y=(s.y-.5)*13,r=f*(3+s.r*1.8)/z;drawRadial(cx+x*f/z,cy+y*f/z,r,i%3===0?'rgba(127,78,188,.24)':i%3===1?'rgba(79,125,211,.20)':'rgba(211,111,162,.16)','transparent',Math.min(1,z/4));}
 for(const s of flightField){let z=1+((s.z-1+46-travel)%46),x=cx+s.x*f/z,y=cy+s.y*f/z;if(x<-80||x>W+80||y<-80||y>H+80)continue;let old=z+.7+1.1*Math.sin(p*Math.PI),xx=cx+s.x*f/old,yy=cy+s.y*f/old,sz=clamp(s.r*4/z,.45,3.8)*DPR;ctx.globalAlpha=clamp((46-z)/6,0,1)*(.25+s.b*.7);ctx.strokeStyle=s.color;ctx.lineWidth=sz;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(x,y,sz*.7,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 drawRadial(cx,cy,Math.min(W,H)*(.13+.4*ease((p-.75)/.25)),'rgba(255,220,175,.28)','transparent');
 if(p>.78){
   const fade=ease((p-.78)/.22);
   if(ocularBuffer.width!==W||ocularBuffer.height!==H){ocularBuffer.width=W;ocularBuffer.height=H;}
   ocularBuffer.getContext('2d').drawImage(canvas,0,0);
   drawGalaxy(t);
   ctx.save();ctx.globalAlpha=1-fade;ctx.drawImage(ocularBuffer,0,0);ctx.restore();
 }
 if(p>=1){state.secretSeen=true;save();mode='galaxy';updateUI();magicSound('secret');}
}

let galaxyPan=[0,0],galaxyDrag=null,planetFocus=null,planetAt=0,planetPresented=false;
const sphereCache=new Map();
function sphereSprite(pl,frame){const key=pl.id+':'+frame;if(sphereCache.has(key))return sphereCache.get(key);const size=176,im=document.createElement('canvas');im.width=im.height=size;let c=im.getContext('2d'),data=c.createImageData(size,size),hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],a=hex(pl.colorA),b=hex(pl.colorB),rot=frame*Math.PI/6;for(let y=0;y<size;y++)for(let x=0;x<size;x++){let u=(x+.5-size/2)/(size/2-1),v=(y+.5-size/2)/(size/2-1),q=u*u+v*v;if(q>1)continue;let z=Math.sqrt(1-q),lon=Math.atan2(u,z)+rot,lat=Math.asin(v),noise=.52+.20*Math.sin(lat*17+Math.sin(lon*4)*1.9)+.12*Math.sin(lon*7+lat*13)+.08*Math.cos(lon*17-lat*20),cloud=.5+.5*Math.sin(lon*5-lat*8+rot*2),light=.18+.82*Math.max(0,-u*.52-v*.48+z*.70),rim=Math.pow(1-z,4)*.18,idx=(y*size+x)*4;for(let k=0;k<3;k++){let base=(a[k]*(.45+noise*.55)+b[k]*(.55-noise*.55))*light+rim*a[k];base += cloud*(pl.special?12:pl.id==='azul'?10:6)*(z*.35);data.data[idx+k]=Math.min(255,base);}data.data[idx+3]=Math.min(255,(1-q)*size*155);}c.putImageData(data,0,0);sphereCache.set(key,im);return im;}
const dust=createStars(900,8430);
function focusAmount(t){return planetFocus?(planetExitAt?1-ease((t-planetExitAt)/(reducedMotion?50:850)):ease((t-planetAt)/(reducedMotion?50:1150))):0;}
function planetDestination(pl){const mobile=matchMedia("(max-width:640px)").matches;if(pl.special)return {x:W*.5,y:H*.51,r:Math.min(W,H)*.34};return mobile?{x:W*.5,y:H*.29,r:Math.min(W*(pl.ring?.235:.25),H*.185)}:{x:W*.28,y:H*.51,r:Math.min(W*(pl.ring?.135:.19),H*.30)};}

function drawGalaxy(t){
  drawSceneFrame();
  const focusP=focusAmount(t),dest=planetFocus?planetDestination(planetFocus):null;
  const dx=dest?(dest.x-(planetFocus.x+galaxyPan[0])*W)*focusP:0,dy=dest?(dest.y-(planetFocus.y+galaxyPan[1])*H)*focusP:0;
  if(reducedMotion)t=0;
  let cx=W*(.51+galaxyPan[0]*.35)+dx*.40,cy=H*(.50+galaxyPan[1]*.35)+dy*.40,R=Math.min(W,H)*.63*(1+.6*focusP);
  drawRadial(cx,cy,R*1.2,'rgba(108,63,164,.46)','transparent');
  drawRadial(cx+R*.4,cy-R*.25,R*.85,'rgba(69,111,193,.28)','transparent');
  drawRadial(cx-R*.35,cy+R*.18,R*.65,'rgba(208,110,160,.18)','transparent');
  // Layered star field: near stars move farther than distant nebulae.
  ctx.save();ctx.translate(W*.5+dx*.70,H*.5+dy*.70);ctx.scale(1+.40*focusP,1+.40*focusP);ctx.translate(-W*.5,-H*.5);drawBackgroundStars(galaxyStars,t,1);ctx.restore();
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.38);
  for(let i=0;i<dust.length;i++){
    let s=dust[i],r=Math.sqrt(s.x)*R,ang=(i%3)*Math.PI*2/3+r/R*5.6+(s.y-.5)*.95;
    ctx.fillStyle=i%3===0?'#e6b2ca':i%3===1?'#b2b4f9':'#f4dcb1';ctx.globalAlpha=.15+s.a*.48;
    ctx.beginPath();ctx.arc(Math.cos(ang)*r,Math.sin(ang)*r*.45,(.35+s.r*.46)*DPR,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();ctx.globalAlpha=1;drawRadial(cx,cy,R*.28,'rgba(255,220,172,.5)','transparent');
  galaxyPlanets.forEach((pl,i)=>{
    let x=(pl.x+galaxyPan[0]+Math.sin(t*.00028+i)*.012)*W,y=(pl.y+galaxyPan[1]+Math.cos(t*.00034+i)*.015)*H,r=pl.r*Math.min(W,H)*1.12;
    if(planetFocus&&pl!==planetFocus&&focusP>=1)return;
    if(planetFocus){if(pl!==planetFocus){const sx=(planetFocus.x+galaxyPan[0])*W,sy=(planetFocus.y+galaxyPan[1])*H;x+=dx+(x-sx)*focusP*.85;y+=dy+(y-sy)*focusP*.85;r*=1+focusP*.25;ctx.globalAlpha=Math.pow(1-focusP,1.3);}else{x=lerp(x,dest.x,focusP);y=lerp(y,dest.y,focusP);r=lerp(r,dest.r,focusP);}}
    pl._px=x;pl._py=y;pl._pr=r;
    ctx.save();ctx.translate(x,y);
    drawRadial(0,0,r*(pl.special?2.25:1.6),pl.special?'rgba(255,218,138,.24)':'rgba(135,169,255,.14)','transparent');
    drawRadial(-r*.2,-r*.16,r*.95,'rgba(255,255,255,.08)','transparent');
    if(pl.ring){ctx.save();ctx.rotate(-.29);for(let j=0;j<5;j++){ctx.strokeStyle=`rgba(238,213,174,${.26+j*.09})`;ctx.lineWidth=2*DPR;ctx.beginPath();ctx.ellipse(0,0,r*(1.42+j*.105),r*(.34+j*.034),0,Math.PI,2*Math.PI);ctx.stroke();}ctx.restore();}
    const phase=reducedMotion?0:(t/1700+i*2.25)%12;
    const frame=Math.floor(phase);
    ctx.drawImage(sphereSprite(pl,frame),-r,-r,r*2,r*2);
    if(!reducedMotion){
      ctx.save();ctx.globalAlpha*=phase-frame;
      ctx.drawImage(sphereSprite(pl,(frame+1)%12),-r,-r,r*2,r*2);
      ctx.restore();
    }
    ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1.1*DPR;ctx.beginPath();ctx.arc(0,0,r*0.98,0,Math.PI*2);ctx.stroke();
    if(pl.ring){ctx.save();ctx.rotate(-.29);for(let j=0;j<5;j++){ctx.strokeStyle=`rgba(238,213,174,${.35+j*.09})`;ctx.lineWidth=2*DPR;ctx.beginPath();ctx.ellipse(0,0,r*(1.42+j*.105),r*(.34+j*.034),0,0,Math.PI);ctx.stroke();}ctx.restore();}
    if(pl.special){ctx.font=`${r*.51}px Georgia`;ctx.textAlign='center';ctx.fillStyle='#fff0cb';ctx.fillText('♡',0,r*.17);for(let j=0;j<9;j++){let a=j*6.283/9+t*.00045;drawStar(Math.cos(a)*r*1.25,Math.sin(a)*r*.95,1.3*DPR,'#ffdf9c',.7);}}
    if(!planetFocus && visitedPlanets.has(pl.id)){
      ctx.fillStyle='#ffe3ac';ctx.textAlign='center';ctx.font='bold '+15*DPR+'px system-ui';
      ctx.fillText('✓',0,-r-7*DPR);
    }
    ctx.restore();ctx.globalAlpha=1;
  });
  if(planetFocus&&planetExitAt&&focusP<=0){planetFocus=null;planetExitAt=0;planetPresented=false;updateUI();}
  if(planetFocus&&!planetExitAt&&focusP>=1&&!planetPresented){let p=planetFocus;visitedPlanets.add(p.id);save();planetPresented=true;mode='galaxy';if(p.special){letterRevealAt=timeNow();letterRevealDone=false;magicSound('letter');mode='letter';$('planetCard').hidden=true;}else{$('planetTitle').textContent=p.name;$('planetText').textContent=p.text;$('planetCard').hidden=false;}updateUI();}
}
function drawLetterReveal(t){
 drawGalaxy(t);if(!planetFocus)return;
 const p=clamp((t-letterRevealAt)/(reducedMotion?80:1850)),q=ease(Math.min(1,p/.70)),cx=W*.5,cy=H*.51,r=Math.min(W,H)*.34;
 const pulse=1+Math.sin(p*Math.PI*3)*.045, size=r*(.22+.90*q)*pulse;
 drawRadial(cx,cy,r*(1+q),'rgba(255,214,137,.30)','transparent');
 // Golden heart traced by converging stars, then a gentle bloom before the letter opens.
 const points=Array.from({length:72},(_,i)=>{const a=i*Math.PI*2/72;return [cx+16*Math.pow(Math.sin(a),3)/18*size,cy-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/18*size];});
 const n=Math.max(2,Math.floor(points.length*Math.min(1,p/.50)));
 ctx.save();ctx.lineWidth=2.4*DPR;ctx.strokeStyle='rgba(255,224,162,.9)';ctx.shadowColor='#ffcf80';ctx.shadowBlur=12*DPR;ctx.beginPath();points.slice(0,n).forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));if(n===points.length)ctx.closePath();ctx.stroke();ctx.restore();
 for(let i=0;i<n;i+=2)drawStar(...points[i],(1.4+.8*q)*DPR,'#ffe5a8',.9);
 if(p>.60){let glow=ease((p-.60)/.40);drawRadial(cx,cy,r*(.8+glow),'rgba(255,237,191,.48)','transparent',glow);}
 if(p>=1&&!letterRevealDone){letterRevealDone=true;revealLetter();}
}
function exitPlanet(){letterVisible=false;$('planetCard').hidden=true;planetExitAt=planetFocus?timeNow():0;mode='galaxy';updateUI();}
const ocularBuffer=document.createElement('canvas');
function drawOcularTransition(t){
 const p=clamp((t-ocularTransitionAt)/(reducedMotion?100:1600));
 drawRoom(t,ease(Math.min(1,p/.85))*.78);
 if(p>.48){
  if(ocularBuffer.width!==W||ocularBuffer.height!==H){ocularBuffer.width=W;ocularBuffer.height=H;}
  ocularBuffer.getContext('2d').drawImage(canvas,0,0);
  drawScopeViewBackground(t);
  const q=ease((p-.48)/.52);ctx.save();ctx.globalAlpha=1-q;ctx.drawImage(ocularBuffer,0,0);ctx.restore();
 }
 if(p>=1){mode='map';updateUI();}
}

function drawReview(t) {drawTrace(t);}

const idleRoom=document.createElement('canvas');
let roomKey='',lastRender=0;
function renderRoom(t){
  const stable=(reducedMotion||t-roomEntered>=1500)&&domeTarget===domeOpen&&Math.abs(roomYawTarget-roomYaw)<.0005;
  const key=[W,H,DPR,domeOpen,roomYawTarget].join('/');
  if(stable&&roomKey===key)ctx.drawImage(idleRoom,0,0);
  else{
    drawRoom(t);
    roomKey='';
    if(stable){
      idleRoom.width=W;idleRoom.height=H;
      idleRoom.getContext('2d').drawImage(canvas,0,0);
      roomKey=key;
    }
  }
  drawRoomGuide(t);
}
function render(now) {
  if(document.hidden){requestAnimationFrame(render);return;}
  if(now-lastRender<(letterVisible?125:15)){requestAnimationFrame(render);return;}
  lastRender=now;
  lastTime = now;
  domeOpen = lerp(domeOpen, domeTarget, reducedMotion ? 1 : 0.08);
  if (Math.abs(domeOpen - domeTarget) < 0.001) domeOpen = domeTarget;

  switch (mode) {
    case 'room': renderRoom(now); break;
    case 'scope': drawOcularTransition(now); break;
    case 'map': drawMap(now); break;
    case 'trace': drawTrace(now); break;
    case 'review': drawReview(now); break;
    case 'flight': drawFlight(now); break;
    case 'galaxy': drawGalaxy(now); break;
    case 'letter': drawLetterReveal(now); break;
    default: drawRoom(now);
  }
  requestAnimationFrame(render);
}

function foundAll() { return state.found.length === defs.length; }
function foundSet() { return new Set(state.found); }

function updateJournal() {
  const found = foundSet();
  countEl.textContent = `${state.found.length} / ${defs.length}`;
  meterFillEl.style.width = `${(state.found.length / defs.length) * 100}%`;
  discoveriesEl.replaceChildren();
  defs.forEach((def, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = found.has(index) ? 'done' : '';
    if (currentReview === index) btn.classList.add('current');
    btn.innerHTML = `<div class="disc-top"><div class="mini">${miniConstellationSVG(def)}</div><div class="meta"><strong>${def.marker} ${def.short}</strong><span>${found.has(index) ? 'Ver otra vez' : state.traces[index] ? 'Continuar · '+state.traces[index]+'/'+def.pts.length : 'Aún por descubrir'}</span></div></div>`;
    btn.disabled = (!found.has(index)&&!state.traces[index]) || letterVisible || !!planetFocus || mode==='flight' || mode==='scope';
    btn.onclick = () => {
      $('celebration').hidden=true;
      startTrace(index,found.has(index));
      $('scene').scrollIntoView({block:'nearest',behavior:reducedMotion?'auto':'smooth'});
    };
    discoveriesEl.append(btn);
  });

  if (!foundAll()) journalNoteEl.textContent = 'Descubre las cuatro constelaciones y aparecerá una estrella misteriosa.';
  else if (!state.secretSeen) journalNoteEl.textContent = 'La estrella misteriosa ya está brillando en el centro del telescopio... ✦';
  else if (!state.letterOpened) journalNoteEl.textContent = 'Ya llegaste al universo secreto. Explora los planetas hasta encontrar la cartita final.';
  else journalNoteEl.textContent = state.saved?'Tu universo ya está guardadito para cuando quieras volver, amor.':'Abre la cartita y guárdala para completar el regalito.';
}

function controlButton(text, fn, cls = '') {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = cls;
  btn.textContent = text;
  btn.onclick = fn;
  return btn;
}

function updateControls() {
  controlsEl.replaceChildren();
  controlsEl.hidden=letterVisible||!$('celebration').hidden||!!planetFocus||['letter','flight','scope'].includes(mode);
  if(controlsEl.hidden)return;
  if(mode==='galaxy'&&!planetFocus&&state.letterOpened){
    controlsEl.append(controlButton('Volver a mi carta ♡',()=>{revealLetter();$('scene').scrollIntoView({block:'nearest'});},'primary'));
  }
  if (mode === 'room') {
    controlsEl.append(
      controlButton(state.openDome ? 'Cerrar cúpula' : 'Accionar palanca', () => toggleDome(), 'primary'),
      controlButton('Acercarme al telescopio', () => { if (state.openDome) startScopeTransition(); else showToast('Primero abre la cúpula con la palanca.'); })
    );
  } else if (mode === 'map') {
    controlsEl.append(
      controlButton('Volver al observatorio', () => { mode = 'room'; updateUI(); }),
      controlButton('Ver atlas', () => $('journal').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block:'nearest' }), 'secondary')
    );
    if(foundAll()&&!state.secretSeen)controlsEl.append(controlButton('Viajar a la estrella ✦',beginFlight,'primary'));
    if (foundAll() && state.secretSeen) controlsEl.append(controlButton('Regresar a nuestro universo ✦', () => {mode='galaxy';updateUI()}, 'primary'));
  } else if (mode === 'trace' || mode === 'review') {
    controlsEl.append(
      controlButton('Regresar al cielo', () => { $('celebration').hidden=true;mode = 'map'; traceState.review = false; currentReview = -1; updateUI(); }, 'primary')
    );
  } else if (mode === 'galaxy') {
    controlsEl.append(controlButton('Centrar universo',()=>{galaxyPan=[0,0]}));
    controlsEl.append(
      controlButton('Revisar atlas', () => { mode = 'map'; updateUI(); }),
      controlButton('Descargar postal', downloadPostal, 'secondary')
    );
  }
}

function updateHintByMode() {
  if (mode === 'room') {
    setHint(state.openDome ? 'Toca el telescopio para mirar el cielo. Arrastra la escena para girar.' : 'Toca la palanca para abrir la cúpula. Puedes girar la vista arrastrando.');
  } else if (mode === 'scope') {
    setHint('Acercándonos al ocular...');
  } else if (mode === 'map') {
    setHint(foundAll() ? 'Nuestro cielo ya está completo. Ahora sigue la estrella misteriosa del centro.' : 'Toca un grupo de estrellas para descubrir su constelación.');
  } else if (mode === 'trace') {
    setHint(traceState.review?'Constelación completa ♡':traceState.progress+' / '+traceState.points.length+' · Toca o arrastra hasta el círculo dorado.');
  } else if (mode === 'review') {
    setHint('Esta constelación ya forma parte de nuestro atlas.');
  } else if (mode === 'flight') {
    setHint('Déjate llevar...');
  } else if (mode === 'galaxy') {
    setHint(planetExitAt?'Regresando a nuestro universo…':planetFocus?'Acercándonos a un mundito…':'Arrastra el universo y toca un planeta para descubrirlo.');
  } else if (mode === 'letter') {
    setHint('Hay algo que guardé en este corazoncito para ti…');
  }
}

function updateUI() {if(mode!=='galaxy'&&mode!=='letter'){letterVisible=false;$('planetCard').hidden=true;planetFocus=null;planetPresented=false;}
  $('scene').dataset.mode=mode;
  $('scene').classList.toggle('celebrating',!$('celebration').hidden);
  $('scene').classList.toggle('planet-reading',!$('planetCard').hidden);$('scene').classList.toggle('letter-reading',letterVisible);
  reticleEl.hidden = true;
  $('sceneBadge').textContent = mode==='flight'?'✦ VIAJE ESTELAR':mode==='map'?'✦ CONSTELACIONES · '+state.found.length+'/4':mode==='galaxy'&&!planetFocus ? '✦ PLANETAS · '+visitedPlanets.size+'/4' : (mode === 'galaxy' || mode === 'letter') ? '✦ NUESTRO UNIVERSO SECRETO' : mode === 'trace' || mode === 'review' || mode === 'map' ? '✦ VISIÓN DEL TELESCOPIO' : '✦ NUESTRO OBSERVATORIO';
  $('universeLetter').hidden = !letterVisible;
  $('keep').disabled = state.saved;
  $('keep').textContent = state.saved ? 'Ya guardadito ♡' : 'Guardar en mi cielito ♡';
  $('saveNote').textContent = state.saved ? (storageOK?'Guardadito. Cuando regreses, tu universo seguirá esperándote aquí. ♡':'No se pudo guardar en este navegador. Conserva tu postal.') : 'Tu progreso se guardará para que puedas regresar a este universo cuando quieras.';
  updateJournal();
  updateControls();
  updateHintByMode();
}

function toggleDome() {
  state.openDome = !state.openDome;
  domeTarget = state.openDome ? 1 : 0;
  save();
  updateUI();
  toastEl.hidden=true;
}

function startScopeTransition() {
  if (!state.openDome) return;
  mode = 'scope';
  ocularTransitionAt = timeNow();
  updateUI();
}

function startTrace(index, review = false) {
  traceState.defIndex = index;
  traceState.review = review;
  traceState.points = review ? tracePixels(defs[index]) : tracePixels(defs[index]);
  traceState.progress = review ? traceState.points.length : state.traces[index];
  traceState.drawing = false;
  currentReview = review ? index : -1;
  mode = review ? 'review' : 'trace';
  updateUI();
}

function reviewConstellation(index) {
  $('celebration').hidden = true;
  startTrace(index, true);
}

function completeConstellation(index) {
  if (!state.found.includes(index)) {
    state.found.push(index);
    state.found.sort((a,b)=>a-b);
  }
  const wasReady = state.secretReady;
  state.secretReady = state.found.length === defs.length;
  if (state.secretReady && !wasReady && !state.secretSeen) { mysteryRevealAt = timeNow(); magicSound('secret'); }
  celebrationBurstAt = timeNow();
  save();
  magicSound('constellation');
  const def = defs[index];
  $('celebrationTitle').textContent = `${def.marker} ${def.name}`;
  $('celebrationText').textContent = def.msg;
  $('celebrationBack').textContent=foundAll()?'Ver la estrella misteriosa ✦':'Seguir mirando el cielo ✦';
  $('celebration').hidden = false;
  mode='trace';traceState.review=true;updateUI();
  toastEl.hidden=true;
}

let previousTracePoint=null;
function tryAdvanceTrace() {
  if (traceState.review || traceState.defIndex < 0) return;
  const points = traceState.points;
  const nextIndex = traceState.progress;
  if (nextIndex >= points.length) return;
  const pointerPx = [pointerNorm[0] * W, pointerNorm[1] * H];
  const nextPoint = points[nextIndex];
  const radius = Math.max(16*DPR, Math.min(W,H) * 0.025);
  // Include the segment between pointer samples during fast swipes.
  const a=previousTracePoint||pointerPx;
  previousTracePoint=pointerPx;
  const dx=pointerPx[0]-a[0],dy=pointerPx[1]-a[1];
  const u=clamp(((nextPoint[0]-a[0])*dx+(nextPoint[1]-a[1])*dy)/(dx*dx+dy*dy||1));
  if (dist([a[0]+dx*u,a[1]+dy*u], nextPoint) <= radius) {
    traceState.progress++;
    state.traces[traceState.defIndex]=traceState.progress % points.length;
    if(traceState.progress<points.length)save();
    updateHintByMode();
    if (traceState.progress >= points.length) {
      completeConstellation(traceState.defIndex);
    }
  }
}

function beginFlight() {
  if (!foundAll()) return;
  mode = 'flight';
  flightAt = timeNow();
  updateUI();
}

function revealLetter() {
  state.letterOpened = true;
  letterVisible = true;
  save();
  $('universeLetter').hidden = false;
  $('planetCard').hidden = true;
  mode='galaxy';
  updateUI();
  $('letterBody').scrollTop=0;
  $('letterBody').focus({preventScroll:true});
}

function openPlanetInfo(planet) {if(planetFocus||letterVisible||!$('planetCard').hidden)return;planetFocus=planet;planetExitAt=0;planetPresented=false;planetAt=timeNow();updateUI();return;

}

function handlePointerDown() {
  const px = pointerNorm[0] * W;
  const py = pointerNorm[1] * H;

  if (mode === 'room') {
    roomDrag={start:pointerNorm.slice(),yaw:roomYawTarget};
    const lever = roomHotspots.lever;
    const telescope = roomHotspots.telescope;
    if (lever && Math.hypot(px - lever.x, py - lever.y) <= lever.r) {
      roomDrag=null;toggleDome();
      return;
    }
    if (telescope && Math.hypot(px - telescope.x, py - telescope.y) <= telescope.r) {
      roomDrag=null;if (state.openDome) startScopeTransition();
      else showToast('Primero abre la cúpula con la palanca.');
    }
    return;
  }

  if (mode === 'map') {
    const { cx, cy, r } = viewCircle();
    if (Math.hypot(px - cx, py - cy) > r) return;

    if (foundAll()) {
      const revealProgress = mysteryRevealAt ? clamp((timeNow() - mysteryRevealAt) / 1800) : 1;
      const mysteryRadius = (18 + 10 * revealProgress) * DPR * 1.8;
      if (Math.hypot(px - cx, py - cy) <= mysteryRadius) {
        beginFlight();
        return;
      }
    }

    for (let i = 0; i < defs.length; i++) {
      const points = constellationPixels(defs[i], 1);
      const center = points.reduce((acc,p)=>[acc[0]+p[0], acc[1]+p[1]],[0,0]).map(v=>v/points.length);
      const radius = Math.max(22*DPR, viewCircle().r * .27);
      if (Math.hypot(px-center[0], py-center[1]) <= radius) {
        if (state.found.includes(i)) reviewConstellation(i);
        else startTrace(i, false);
        return;
      }
    }
    return;
  }

  if (mode === 'trace' && !traceState.review) {
    previousTracePoint=null;
    traceState.drawing = true;
    tryAdvanceTrace();
    return;
  }

  if(mode==='galaxy'&&!planetFocus&&!letterVisible){
    const planet=galaxyPlanets.find(p=>Math.hypot(px-p._px,py-p._py)<=Math.max(22*DPR,p._pr*1.1));
    galaxyDrag={start:pointerNorm.slice(),pan:galaxyPan.slice(),planet,moved:false};
  }
}

function movedAcrossSky(d){
  return Math.hypot((pointerNorm[0]-d.start[0])*W,(pointerNorm[1]-d.start[1])*H)>8*DPR;
}

function handlePointerMove() {
  if(mode==='room'&&pointerDown&&roomDrag)roomYawTarget=clamp(roomDrag.yaw+(pointerNorm[0]-roomDrag.start[0])*1.8,-.32,.32);
  if(mode==='galaxy'&&pointerDown&&galaxyDrag&&!planetFocus && (galaxyDrag.moved ||= movedAcrossSky(galaxyDrag)))galaxyPan=[clamp(galaxyDrag.pan[0]+pointerNorm[0]-galaxyDrag.start[0],-.15,.15),clamp(galaxyDrag.pan[1]+pointerNorm[1]-galaxyDrag.start[1],-.10,.10)];
  if (mode === 'trace' && traceState.drawing) tryAdvanceTrace();
}

function handlePointerUp() {
  const d=galaxyDrag;
  roomDrag=galaxyDrag=null;
  if(mode==="galaxy"&&d?.planet&&!d.moved&&!movedAcrossSky(d))openPlanetInfo(d.planet);
}

function downloadPostal() {
  const out = document.createElement('canvas');
  out.width = 1400;
  out.height = 1800;
  const c = out.getContext('2d');
  const g = c.createLinearGradient(0,0,0,out.height);
  g.addColorStop(0,'#121833');
  g.addColorStop(1,'#080c17');
  c.fillStyle = g;
  c.fillRect(0,0,out.width,out.height);
  c.strokeStyle = 'rgba(245,214,157,.7)';
  c.lineWidth = 3;
  c.strokeRect(30,30,out.width-60,out.height-60);
  c.fillStyle = '#ffe3b1';
  c.textAlign = 'center';
  c.font = '58px Georgia';
  c.fillText('Un universo para nosotros ♡', out.width/2, 110);
  c.font = '24px Georgia';
  c.fillStyle = '#f3dfc4';
  c.fillText('A + M · 15 de diciembre', out.width/2, 156);

  const sceneTop = 220;
  const maxW = 1220;
  const maxH = 760;
  const scale = Math.min(maxW / W, maxH / H);
  const drawW = W * scale;
  const drawH = H * scale;
  c.drawImage(canvas, (out.width - drawW)/2, sceneTop + (maxH - drawH)/2, drawW, drawH);

  c.fillStyle = '#f8ecdd';
  c.font = '32px Georgia';
  c.fillText(state.letterOpened ? 'Nuestro universo ya fue encontrado.' : 'Aún queda una cartita escondida entre los planetas.', out.width/2, 1070);
  c.font = '26px Georgia';
  c.fillStyle = '#ecd7b6';
  const lines = [
    'Hay cielos inmensos, galaxias preciosas y millones de estrellas,',
    'siempre elegiría el universo que comparto contigo. ♡'
  ];
  lines.forEach((line, i) => c.fillText(line, out.width/2, 1140 + i*38));
  c.font = '24px Georgia';
  c.fillStyle = '#f3dfc4';
  c.fillText(`Constelaciones descubiertas: ${state.found.length} / ${defs.length}`, out.width/2, 1270);
  c.fillText(state.saved ? 'Guardado en este navegador ♡' : 'Aún puedes guardarlo cuando abras la cartita final.', out.width/2, 1310);

  c.fillStyle = '#ffe3b1';
  c.font = '28px Georgia';
  c.fillText('Hecho con muchisísimo amor', out.width/2, 1690);
  c.font = '20px Georgia';
  c.fillStyle = '#d8ccb8';
  c.fillText('para Madeline ♡', out.width/2, 1732);

  const a = document.createElement('a');
  a.download = 'universo-para-nosotros-A-M.png';
  a.href = out.toDataURL('image/png');
  a.click();
}

if (state.secretSeen) mode = 'galaxy';
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(letterVisible||!$('planetCard').hidden||mode==='letter')exitPlanet();
  else if(mode==='trace'||mode==='review')$('celebrationBack').click();
  else if(mode==='galaxy'&&!planetFocus){mode='map';updateUI();}
  else if(mode==='map'){mode='room';updateUI();}
  else return;
  e.preventDefault();
});
save();updateUI();
toggleMusic(true);
if(state.saved)send('read');
requestAnimationFrame(render);
