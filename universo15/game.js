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
const STORAGE_KEY = 'am-universo15-v4429' + (preview ? '-preview' : '');
const LEGACY_KEY = 'am-universo15-v1' + (preview ? '-preview' : '');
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
    pts: [[0,-1.05],[-0.25,-0.78],[-0.55,-0.62],[-0.86,-0.18],[-0.75,0.38],[-0.35,0.92],[0.02,1],[0.39,0.92],[0.77,0.36],[0.86,-0.18],[0.56,-0.62],[0.28,-0.78],[0,-1.05]],
    decoration: [[-0.28,-1.15],[-0.06,-0.9],[0.12,-1.16],[0.34,-0.94]]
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
  { id:'rosa', name:'Planeta Rosita', text:'Un mundito rosita que gira suavecito, como una de esas noches que quisiera pasar contigo hablando bajito.', colorA:'#ffc7d4', colorB:'#a44c7f', x:0.24, y:0.34, r:0.075, drift:0.8 },
  { id:'anillos', name:'Planeta de los anillitos', text:'Tiene anillos porque quería que pareciera delicado, brilloso y medio cursi, como nuestras cositas lindas.', colorA:'#f4dda7', colorB:'#8e6c4d', x:0.72, y:0.29, r:0.09, ring:true, drift:1.2 },
  { id:'azul', name:'Planeta Azulito', text:'Este planetita es calmado y profundo; me recuerda a esas conversaciones contigo que me hacen sentir en paz.', colorA:'#9bd0ff', colorB:'#355a93', x:0.76, y:0.74, r:0.083, drift:0.7 },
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
    saved: false
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        openDome: !!parsed.openDome,
        found: Array.isArray(parsed.found) ? [...new Set(parsed.found.filter(n => Number.isInteger(n) && n >= 0 && n < defs.length))] : [],
        secretReady: !!parsed.secretReady,
        secretSeen: !!parsed.secretSeen,
        letterOpened: !!parsed.letterOpened,
        saved: !!parsed.saved
      };
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      return {
        openDome: !!parsed.open,
        found: Array.isArray(parsed.found) ? [...new Set(parsed.found.filter(n => Number.isInteger(n) && n >= 0 && n < defs.length))] : [],
        secretReady: Array.isArray(parsed.found) && parsed.found.length === defs.length,
        secretSeen: !!parsed.secret,
        letterOpened: !!parsed.read,
        saved: !!parsed.read
      };
    }
  } catch {}
  return empty;
}

const state = loadState();
if (state.found.length === defs.length) state.secretReady = true;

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
let visitedPlanets = new Set();
let musicOn = false;
let celebrationBurstAt = 0;
let letterVisible = false;

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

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

function toggleMusic(force) {
  const next = typeof force === 'boolean' ? force : !musicOn;
  musicOn = next;
  musicBtn.setAttribute('aria-pressed', String(musicOn));
  musicBtn.textContent = musicOn ? '♫ Pausar' : '♫ Música';
  if (musicOn) {
    audio.volume = 0.34;
    audio.play().catch(() => { musicOn = false; musicBtn.textContent = '♫ Música'; musicBtn.setAttribute('aria-pressed','false'); });
  } else {
    audio.pause();
  }
}

$('back').onclick = () => send('exit');
musicBtn.onclick = () => toggleMusic();
$('celebrationBack').onclick = () => {
  $('celebration').hidden = true;
  currentReview = -1;
  mode = 'map';
  updateUI();
};
$('planetClose').onclick = () => $('planetCard').hidden = true;
$('keep').onclick = () => {
  state.letterOpened = true;
  state.saved = true;
  save();
  send('read');
  $('saveNote').textContent = 'Guardadito. Cuando regreses, tu universo seguirá esperándote aquí. ♡';
  $('keep').disabled = true;
  $('keep').textContent = 'Ya guardadito ♡';
  showToast('Tu universo quedó guardadito, amor.');
};
$('download').onclick = downloadPostal;
$('hideLetter').onclick = () => { letterVisible = false; updateUI(); };

function resize() {
  const rect = canvas.getBoundingClientRect();
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(1, Math.round(rect.width * DPR));
  H = Math.max(1, Math.round(rect.height * DPR));
  canvas.width = W;
  canvas.height = H;
}
new ResizeObserver(resize).observe(canvas);
resize();

function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }
function lerp(a,b,t){ return a + (b-a)*t; }
function ease(t){ t = clamp(t); return t*t*(3-2*t); }
function dist(a,b){ return Math.hypot(a[0]-b[0], a[1]-b[1]); }
function timeNow(){ return performance.now(); }

function pointFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  pointerNorm = [clamp((e.clientX - rect.left) / rect.width), clamp((e.clientY - rect.top) / rect.height)];
  return pointerNorm;
}

canvas.addEventListener('pointerdown', e => {
  pointFromEvent(e);
  pointerDown = true;
  canvas.setPointerCapture?.(e.pointerId);
  handlePointerDown();
});
canvas.addEventListener('pointermove', e => {
  pointFromEvent(e);
  handlePointerMove();
});
canvas.addEventListener('pointerup', e => {
  pointFromEvent(e);
  pointerDown = false;
  traceState.drawing = false;
  handlePointerUp();
});
canvas.addEventListener('pointercancel', () => {
  pointerDown = false;
  traceState.drawing = false;
});

function viewCircle() {
  const r = Math.min(W,H) * 0.34;
  return { cx: W * 0.5, cy: H * 0.53, r };
}

function constellationPixels(def, scaleMultiplier = 1) {
  const { cx, cy, r } = viewCircle();
  const regionR = r * 1.45;
  const centerX = cx + (def.center[0] - 0.5) * regionR;
  const centerY = cy + (def.center[1] - 0.5) * regionR;
  const scale = r * def.scale * scaleMultiplier;
  return def.pts.map(([x,y]) => [centerX + x * scale, centerY + y * scale]);
}

function tracePixels(def) {
  const { cx, cy, r } = viewCircle();
  const scale = r * 0.22;
  return def.pts.map(([x,y]) => [cx + x * scale, cy + y * scale]);
}

function drawRadial(x,y,r,inner,outer,alpha=1) {
  const g = ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fill();
  ctx.restore();
}

function drawStar(x,y,r,color='#fff6d7', alpha=1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  drawRadial(x,y,r*4, color, 'rgba(255,255,255,0)', .28 * alpha);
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

function drawRoom(t) {
  drawSceneFrame();
  drawBackgroundStars(bgStars, t, 0.9);

  const centerX = W * 0.5;
  const baseY = H * 0.86;
  const roomR = Math.min(W, H) * 0.42;
  const domeTop = H * 0.12;
  const domeBottom = H * 0.62;
  const slit = lerp(0.05, 0.44, domeOpen);

  // rear sky opening
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(centerX, domeBottom * 0.96, roomR, roomR * 0.8, 0, Math.PI, Math.PI * 2);
  ctx.rect(0,0,W,H);
  ctx.clip('evenodd');
  ctx.clearRect(0,0,W,H);
  ctx.restore();

  drawSceneFrame();
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, domeBottom, roomR, Math.PI, 0);
  ctx.lineTo(centerX + roomR, domeBottom + roomR * 0.72);
  ctx.lineTo(centerX - roomR, domeBottom + roomR * 0.72);
  ctx.closePath();
  ctx.clip();
  const starMask = { cx:centerX, cy:domeBottom, r:roomR * 1.02 };
  drawBackgroundStars(bgStars, t, 1, starMask);
  drawRadial(centerX - roomR*0.15, domeBottom - roomR*0.12, roomR*0.8, 'rgba(76,97,157,.28)', 'rgba(255,255,255,0)', 1);
  drawRadial(centerX + roomR*0.22, domeBottom - roomR*0.18, roomR*0.65, 'rgba(141,89,174,.22)', 'rgba(255,255,255,0)', 1);
  ctx.restore();

  // dome shell
  const shellGrad = ctx.createLinearGradient(0,domeTop,0,domeBottom+roomR*0.72);
  shellGrad.addColorStop(0,'#39425f');
  shellGrad.addColorStop(1,'#1d243d');
  ctx.fillStyle = shellGrad;
  ctx.beginPath();
  ctx.arc(centerX, domeBottom, roomR, Math.PI, 0);
  ctx.lineTo(centerX + roomR, domeBottom + roomR * 0.72);
  ctx.lineTo(centerX - roomR, domeBottom + roomR * 0.72);
  ctx.closePath();
  ctx.fill();

  // dome panels and slit opening
  const panelColorA = '#596481';
  const panelColorB = '#4a5571';
  for (let i = -6; i <= 6; i++) {
    const x = centerX + (i / 6) * roomR;
    ctx.strokeStyle = i % 2 ? panelColorA : panelColorB;
    ctx.lineWidth = 2 * DPR;
    ctx.beginPath();
    ctx.moveTo(x, domeBottom - Math.sqrt(Math.max(0, roomR*roomR - (x-centerX)*(x-centerX))));
    ctx.lineTo(x, domeBottom + roomR*0.7);
    ctx.stroke();
  }

  const openShift = roomR * slit * 0.6;
  const slitWidth = roomR * slit;
  const slitGradient = ctx.createLinearGradient(0, domeTop, 0, domeBottom);
  slitGradient.addColorStop(0, '#0a1026');
  slitGradient.addColorStop(1, '#132248');

  // left dome panel
  ctx.fillStyle = '#55607d';
  ctx.beginPath();
  ctx.moveTo(centerX - slitWidth * 0.55 - openShift, domeTop + 6);
  ctx.quadraticCurveTo(centerX - roomR*0.4 - openShift, domeTop + 8, centerX - roomR + 12, domeBottom + roomR*0.25);
  ctx.lineTo(centerX - roomR + 22, domeBottom + roomR*0.65);
  ctx.lineTo(centerX - slitWidth*0.9 - openShift, domeBottom + 4);
  ctx.closePath();
  ctx.fill();

  // right dome panel
  ctx.beginPath();
  ctx.moveTo(centerX + slitWidth * 0.55 + openShift, domeTop + 6);
  ctx.quadraticCurveTo(centerX + roomR*0.4 + openShift, domeTop + 8, centerX + roomR - 12, domeBottom + roomR*0.25);
  ctx.lineTo(centerX + roomR - 22, domeBottom + roomR*0.65);
  ctx.lineTo(centerX + slitWidth*0.9 + openShift, domeBottom + 4);
  ctx.closePath();
  ctx.fill();

  // slit view to sky
  ctx.fillStyle = slitGradient;
  ctx.beginPath();
  ctx.moveTo(centerX - slitWidth*0.45, domeTop + 6);
  ctx.lineTo(centerX + slitWidth*0.45, domeTop + 6);
  ctx.lineTo(centerX + slitWidth*0.95, domeBottom + 6);
  ctx.lineTo(centerX - slitWidth*0.95, domeBottom + 6);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 18; i++) {
    const sx = centerX - slitWidth*0.35 + (i/17) * slitWidth*0.7;
    const sy = domeTop + 18 + (i % 5) * 25;
    drawStar(sx, sy, 1.2 + (i%3)*0.4, '#fff5d7', 0.8);
  }

  // side walls
  const wallGrad = ctx.createLinearGradient(0,domeBottom,0,baseY);
  wallGrad.addColorStop(0,'#31253b');
  wallGrad.addColorStop(1,'#171423');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(W*0.05, H*0.47, W*0.17, H*0.36);
  ctx.fillRect(W*0.78, H*0.47, W*0.17, H*0.36);

  // floor
  const floorGrad = ctx.createLinearGradient(0,H*0.6,0,H);
  floorGrad.addColorStop(0,'#7b563f');
  floorGrad.addColorStop(1,'#493224');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(W*0.12, H*0.68);
  ctx.lineTo(W*0.88, H*0.68);
  ctx.lineTo(W*0.98, H*0.96);
  ctx.lineTo(W*0.02, H*0.96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,231,189,.12)';
  for (let i = 0; i < 12; i++) {
    const x = lerp(W*0.1, W*0.9, i/11);
    ctx.beginPath();
    ctx.moveTo(x, H*0.68);
    ctx.lineTo(x + lerp(-W*0.05, W*0.05, i/11), H*0.96);
    ctx.stroke();
  }

  // telescope shadow
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath();
  ctx.ellipse(W*0.48, H*0.82, W*0.18, H*0.05, -0.18, 0, Math.PI*2);
  ctx.fill();

  // tripod legs
  function drawLeg(x1,y1,x2,y2,col='#b79061') {
    ctx.strokeStyle = col;
    ctx.lineWidth = 10 * DPR;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,234,196,.18)';
    ctx.lineWidth = 3 * DPR;
    ctx.beginPath();
    ctx.moveTo(x1-1*DPR,y1-1*DPR);
    ctx.lineTo(x2-1*DPR,y2-1*DPR);
    ctx.stroke();
  }
  drawLeg(W*0.46, H*0.62, W*0.36, H*0.86);
  drawLeg(W*0.48, H*0.62, W*0.50, H*0.88);
  drawLeg(W*0.51, H*0.62, W*0.62, H*0.84);

  // central mount
  drawRadial(W*0.485, H*0.625, W*0.03, 'rgba(255,226,169,.35)', 'rgba(255,255,255,0)', 1);
  drawRadial(W*0.485, H*0.625, W*0.018, '#d5b17a', '#7a5a3d', 1);
  drawRadial(W*0.485, H*0.675, W*0.015, '#63495d', '#2e2230', 1);

  // telescope body
  ctx.save();
  ctx.translate(W*0.485, H*0.60);
  ctx.rotate(-0.56);
  const bodyW = W * 0.22;
  const bodyH = H * 0.06;
  roundedRectPath(-bodyW*0.45, -bodyH*0.5, bodyW*0.82, bodyH, bodyH*0.45);
  const brass = ctx.createLinearGradient(-bodyW*0.45,0,bodyW*0.45,0);
  brass.addColorStop(0,'#7a6047');
  brass.addColorStop(0.28,'#d7b485');
  brass.addColorStop(0.7,'#c3975a');
  brass.addColorStop(1,'#8f6a45');
  ctx.fillStyle = brass;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,236,196,.35)';
  ctx.lineWidth = 2*DPR;
  ctx.stroke();
  roundedRectPath(bodyW*0.1, -bodyH*0.62, bodyW*0.26, bodyH*1.24, bodyH*0.5);
  const eyeGrad = ctx.createLinearGradient(bodyW*0.1,0,bodyW*0.38,0);
  eyeGrad.addColorStop(0,'#37537e');
  eyeGrad.addColorStop(1,'#0f213d');
  ctx.fillStyle = eyeGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,223,.18)';
  ctx.stroke();
  drawRadial(bodyW*0.38,0,bodyH*0.85,'rgba(139,196,235,.5)','rgba(7,15,31,1)',1);
  roundedRectPath(-bodyW*0.60,-bodyH*0.34,bodyW*0.18,bodyH*0.68,bodyH*0.34);
  ctx.fillStyle = '#58455b';
  ctx.fill();
  ctx.restore();

  // side table / lever
  ctx.fillStyle = '#7f5b45';
  ctx.fillRect(W*0.79, H*0.67, W*0.09, H*0.12);
  ctx.fillStyle = '#5d402f';
  ctx.fillRect(W*0.81, H*0.79, W*0.02, H*0.08);
  ctx.fillRect(W*0.85, H*0.79, W*0.02, H*0.08);
  drawRadial(W*0.84, H*0.66, W*0.05, 'rgba(255,214,154,.33)','rgba(255,255,255,0)', 1);
  drawRadial(W*0.84, H*0.66, W*0.012, '#ffd791','#946034',1);
  // lever
  ctx.save();
  ctx.translate(W*0.79, H*0.63);
  ctx.rotate(-0.85 + domeOpen*0.65);
  ctx.fillStyle = '#b89063';
  ctx.fillRect(-3*DPR, -26*DPR, 6*DPR, 32*DPR);
  drawRadial(0,-32*DPR, 14*DPR, '#f1c586', '#8b5e39', 1);
  ctx.restore();

  // soft room glows and badge hints
  drawRadial(W*0.84, H*0.66, 65*DPR, 'rgba(255,199,136,.14)', 'rgba(255,255,255,0)', 1);
  drawRadial(W*0.18, H*0.68, 54*DPR, 'rgba(255,208,165,.08)', 'rgba(255,255,255,0)', 1);
  drawRadial(W*0.48, H*0.56, 95*DPR, 'rgba(255,224,180,.06)', 'rgba(255,255,255,0)', 1);

  setHotspot('lever', W*0.79, H*0.61, Math.max(28, Math.min(W,H)*0.05));
  setHotspot('telescope', W*0.54, H*0.53, Math.max(64, Math.min(W,H)*0.12));

  // subtle pulse on interactive items
  if (!state.openDome) {
    drawRadial(roomHotspots.lever.x, roomHotspots.lever.y, roomHotspots.lever.r * (1.3 + 0.08*Math.sin(t*0.005)), 'rgba(255,225,165,.14)','rgba(255,255,255,0)',1);
  } else {
    drawRadial(roomHotspots.telescope.x, roomHotspots.telescope.y, roomHotspots.telescope.r * (1.05 + 0.06*Math.sin(t*0.005)), 'rgba(170,203,255,.12)','rgba(255,255,255,0)',1);
  }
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
  if (progress > 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8 * DPR;
    ctx.beginPath();
    for (let i = 0; i < progress; i++) {
      if (i === 0 || breaks.includes(i)) ctx.moveTo(points[i][0], points[i][1]);
      else ctx.lineTo(points[i][0], points[i][1]);
    }
    if (pointer && progress < points.length) {
      ctx.lineTo(pointer[0], pointer[1]);
    }
    ctx.stroke();
  }
  points.forEach((p, i) => {
    const completed = i < progress;
    const next = i === progress;
    const baseColor = completed ? color : '#eef3ff';
    const radius = completed ? 5.2 : next ? 4.7 : 3.4;
    drawRadial(p[0], p[1], (next ? 18 : 12) * DPR, completed ? `${baseColor}88` : 'rgba(255,255,255,.18)', 'rgba(255,255,255,0)', next ? 0.9 : 0.55);
    drawStar(p[0], p[1], radius * DPR * 0.44, completed ? baseColor : '#f8f3e7', completed ? 1 : 0.85);
  });
  ctx.restore();
}

function drawMap(t) {
  drawScopeViewBackground(t);

  defs.forEach((def, index) => {
    const points = constellationPixels(def, 1);
    const found = state.found.includes(index);
    if (found) {
      drawConstellationShape(points, def.color, points.length, def.breaks || []);
      const last = points[Math.floor(points.length / 2)];
      ctx.fillStyle = def.color;
      ctx.font = `${12 * DPR}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText(def.marker, last[0], last[1] - 20 * DPR);
    } else {
      points.forEach((p, i) => {
        const pulse = reducedMotion ? 1 : 0.7 + 0.3 * Math.sin(t * 0.002 + index * 1.5 + i);
        drawStar(p[0], p[1], (1.8 + (i%3)*0.4) * DPR, '#fdf7eb', 0.65 + 0.25 * pulse);
      });
    }
  });

  const allFound = state.found.length === defs.length;
  if (allFound) {
    const { cx, cy, r } = viewCircle();
    const revealProgress = mysteryRevealAt ? clamp((t - mysteryRevealAt) / 1800) : 1;
    defs.forEach(def => {
      const p = constellationPixels(def, 1);
      const anchor = p[Math.floor(p.length / 2)];
      ctx.strokeStyle = `rgba(255,223,175,${0.18 + 0.55 * revealProgress})`;
      ctx.lineWidth = 1.3 * DPR;
      ctx.beginPath();
      ctx.moveTo(anchor[0], anchor[1]);
      ctx.lineTo(cx, cy);
      ctx.stroke();
    });
    const mystR = (18 + 10 * revealProgress) * DPR;
    drawRadial(cx, cy, mystR * 3.1, 'rgba(255,221,169,.45)', 'rgba(255,255,255,0)', 1);
    drawStar(cx, cy, mystR * 0.42, '#ffe8a8', 1);
    drawStar(cx, cy, mystR * 0.22, '#fff8da', 1);
    ctx.fillStyle = '#fff4d8';
    ctx.textAlign = 'center';
    ctx.font = `${14 * DPR}px Georgia`;
    ctx.fillText('estrella misteriosa', cx, cy + mystR * 2.1);
  }
}

function drawTrace(t) {
  drawScopeViewBackground(t);
  const def = defs[traceState.defIndex];
  const points = traceState.points;
  ctx.fillStyle = 'rgba(255,245,221,.82)';
  ctx.font = `${18 * DPR}px Georgia`;
  ctx.textAlign = 'center';
  ctx.fillText(def.name, W * 0.5, H * 0.15);
  ctx.font = `${13 * DPR}px system-ui`;
  ctx.fillStyle = 'rgba(247,236,210,.82)';
  ctx.fillText(traceState.review ? 'Constelación revisitable del atlas' : 'Arrastra o toca las estrellas en orden, amor', W * 0.5, H * 0.19);

  const pointerPx = [pointerNorm[0] * W, pointerNorm[1] * H];
  drawConstellationShape(points, def.color, traceState.review ? points.length : traceState.progress, def.breaks || [], !traceState.review && traceState.drawing, pointerPx);

  if (def.id === 'berry' && def.decoration) {
    def.decoration.forEach((pt, idx) => {
      const { cx, cy, r } = viewCircle();
      const scale = r * 0.22;
      const x = cx + pt[0] * scale;
      const y = cy + pt[1] * scale;
      drawStar(x, y, (idx % 2 ? 1.8 : 2.2) * DPR, '#97dd8e', 0.9);
    });
  }
}

function drawFlight(t) {
  drawSceneFrame();
  const p = clamp((t - flightAt) / 3600);
  const centerX = W * 0.5;
  const centerY = H * 0.52;
  const warp = ease(p);
  drawRadial(centerX, centerY, Math.min(W,H)*(0.25 + 0.5*warp), 'rgba(141,105,221,.38)', 'rgba(255,255,255,0)', 1);
  drawRadial(centerX, centerY, Math.min(W,H)*(0.15 + 0.32*warp), 'rgba(255,211,152,.28)', 'rgba(255,255,255,0)', 1);
  for (let i = 0; i < galaxyStars.length; i++) {
    const s = galaxyStars[i];
    const angle = s.tw * Math.PI * 2;
    const len = (0.08 + warp * 0.62) * (20 + s.r * 36) * DPR;
    const x = W * s.x;
    const y = H * s.y;
    ctx.strokeStyle = `rgba(248,241,223,${0.2 + s.a * 0.6})`;
    ctx.lineWidth = (0.8 + s.r * 0.5) * DPR;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.cos(angle) * len, y - Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(255,245,225,${0.1 + p * 0.7})`;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 8 + p * 10, 0, Math.PI*2);
  ctx.fill();
  ctx.font = `${(18 + p*8) * DPR}px Georgia`;
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(255,233,193,${0.2 + p * 0.75})`;
  ctx.fillText('viajando entre galaxias...', centerX, H * 0.16);
  if (p >= 1) {
    state.secretSeen = true;
    save();
    mode = 'galaxy';
    updateUI();
  }
}

function drawGalaxy(t) {
  drawSceneFrame();
  // nebulae
  drawRadial(W*0.26, H*0.34, Math.min(W,H)*0.28, 'rgba(100,76,184,.32)', 'rgba(255,255,255,0)', 1);
  drawRadial(W*0.72, H*0.64, Math.min(W,H)*0.34, 'rgba(77,121,183,.22)', 'rgba(255,255,255,0)', 1);
  drawRadial(W*0.56, H*0.45, Math.min(W,H)*0.2, 'rgba(237,153,193,.16)', 'rgba(255,255,255,0)', 1);
  drawBackgroundStars(galaxyStars, t, 1);

  const pNow = t * 0.001;
  galaxyPlanets.forEach((pl, idx) => {
    const bobX = Math.sin(pNow * 0.3 * pl.drift + idx) * 0.015;
    const bobY = Math.cos(pNow * 0.37 * pl.drift + idx) * 0.02;
    const x = (pl.x + bobX) * W;
    const y = (pl.y + bobY) * H;
    const r = pl.r * Math.min(W,H);
    pl._px = x; pl._py = y; pl._pr = r;

    ctx.save();
    ctx.translate(x,y);
    if (pl.ring) {
      ctx.strokeStyle = 'rgba(250,227,188,.65)';
      ctx.lineWidth = 5 * DPR;
      ctx.beginPath();
      ctx.ellipse(0, 0, r*1.7, r*0.48, -0.25, 0, Math.PI*2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(250,227,188,.24)';
      ctx.lineWidth = 12 * DPR;
      ctx.beginPath();
      ctx.ellipse(0, 0, r*1.55, r*0.36, -0.25, 0, Math.PI*2);
      ctx.stroke();
    }

    const grad = ctx.createRadialGradient(-r*0.35, -r*0.45, 0, 0, 0, r);
    grad.addColorStop(0, pl.colorA);
    grad.addColorStop(0.58, pl.colorA);
    grad.addColorStop(1, pl.colorB);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0,0,r,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,249,228,.15)';
    ctx.lineWidth = 2 * DPR;
    ctx.stroke();
    drawRadial(0,0,r*1.55, pl.special ? 'rgba(255,226,157,.28)' : 'rgba(255,255,255,.08)', 'rgba(255,255,255,0)', 1);
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath();
    ctx.arc(r*0.14, r*0.14, r*0.82, Math.PI*1.05, Math.PI*1.95);
    ctx.fill();
    if (pl.special) {
      ctx.fillStyle = '#fff2d0';
      ctx.font = `${Math.max(16, r*0.33)}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText('♡', 0, r*0.12);
      if (!reducedMotion) {
        const halo = 1 + 0.04 * Math.sin(t * 0.003 + idx);
        drawRadial(0,0,r*2.1*halo,'rgba(255,228,171,.18)','rgba(255,255,255,0)',1);
      }
    }
    ctx.restore();
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe8bb';
  ctx.font = `${22 * DPR}px Georgia`;
  ctx.fillText('Toca un planeta para explorarlo, amor', W*0.5, H*0.12);
  ctx.font = `${13 * DPR}px system-ui`;
  ctx.fillStyle = 'rgba(250,240,215,.85)';
  ctx.fillText('El planetita del corazón guarda tu cartita final.', W*0.5, H*0.16);
}

function drawOcularTransition(t) {
  drawRoom(t);
  const spot = roomHotspots.telescope || { x: W * 0.55, y: H * 0.53, r: W * 0.08 };
  const p = clamp((t - ocularTransitionAt) / 1650);
  const eased = ease(p);
  const radius = lerp(spot.r, Math.max(W,H) * 1.05, eased);
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${0.25 + 0.4 * eased})`;
  ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, radius, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
  if (p >= 1) {
    mode = 'map';
    updateUI();
  }
}

function drawReview(t) {
  drawTrace(t);
}

function render(now) {
  lastTime = now;
  domeOpen = lerp(domeOpen, domeTarget, reducedMotion ? 1 : 0.08);
  if (Math.abs(domeOpen - domeTarget) < 0.001) domeOpen = domeTarget;

  switch (mode) {
    case 'room': drawRoom(now); break;
    case 'scope': drawOcularTransition(now); break;
    case 'map': drawMap(now); break;
    case 'trace': drawTrace(now); break;
    case 'review': drawReview(now); break;
    case 'flight': drawFlight(now); break;
    case 'galaxy': drawGalaxy(now); break;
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
    btn.innerHTML = `<strong>${def.marker} ${def.short}</strong><span>${found.has(index) ? 'Ver otra vez' : 'Aún por descubrir'}</span>`;
    btn.disabled = !found.has(index);
    btn.onclick = () => reviewConstellation(index);
    discoveriesEl.append(btn);
  });

  if (!foundAll()) journalNoteEl.textContent = 'Descubre las cuatro constelaciones y aparecerá una estrella misteriosa.';
  else if (!state.secretSeen) journalNoteEl.textContent = 'La estrella misteriosa ya está brillando en el centro del telescopio... ✦';
  else if (!state.letterOpened) journalNoteEl.textContent = 'Ya llegaste al universo secreto. Explora los planetas hasta encontrar la cartita final.';
  else journalNoteEl.textContent = 'Tu universo ya está completito y guardadito para cuando quieras volver, amor.';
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
  if (mode === 'room') {
    controlsEl.append(
      controlButton(state.openDome ? 'Cúpula abierta ✦' : 'Accionar palanca', () => toggleDome(), 'primary'),
      controlButton('Acercarme al telescopio', () => { if (state.openDome) startScopeTransition(); else showToast('Primero abre la cúpula con la palanca.'); })
    );
  } else if (mode === 'map') {
    controlsEl.append(
      controlButton('Volver al observatorio', () => { mode = 'room'; updateUI(); }),
      controlButton('Ver atlas', () => $('journal').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block:'nearest' }), 'secondary')
    );
    if (foundAll() && !state.secretSeen) controlsEl.append(controlButton('Seguir a la estrella misteriosa ✦', () => beginFlight(), 'primary'));
  } else if (mode === 'trace' || mode === 'review') {
    controlsEl.append(
      controlButton('Regresar al cielo', () => { mode = 'map'; traceState.review = false; currentReview = -1; updateUI(); }, 'primary')
    );
  } else if (mode === 'galaxy') {
    controlsEl.append(
      controlButton('Revisar atlas', () => { mode = 'map'; updateUI(); }),
      controlButton('Descargar postal', downloadPostal, 'secondary')
    );
  } else if (mode === 'flight') {
    controlsEl.append(controlButton('Viajando...', ()=>{}, 'secondary')).lastChild.disabled = true;
  }
}

function updateHintByMode() {
  if (mode === 'room') {
    setHint(state.openDome ? 'La cúpula ya está abierta. Toca el telescopio o usa el botón para mirar el cielo.' : 'Toca la palanca para abrir la cúpula del observatorio.');
  } else if (mode === 'scope') {
    setHint('Acercándonos al ocular...');
  } else if (mode === 'map') {
    setHint(foundAll() ? 'Nuestro cielo ya está completo. Ahora sigue la estrella misteriosa del centro.' : 'Desde aquí puedes descubrir constelaciones naturales. Tócalas para empezar o revisa el atlas.');
  } else if (mode === 'trace') {
    setHint('Conecta las estrellas con toques o arrastrando, amorcito.');
  } else if (mode === 'review') {
    setHint('Esta constelación ya forma parte de nuestro atlas.');
  } else if (mode === 'flight') {
    setHint('Déjate llevar...');
  } else if (mode === 'galaxy') {
    setHint('Explora los planetas. El del corazoncito guarda la cartita final.');
  }
}

function updateUI() {
  reticleEl.hidden = !(mode === 'map' || mode === 'trace' || mode === 'review');
  $('sceneBadge').textContent = mode === 'galaxy' ? '✦ NUESTRO UNIVERSO SECRETO' : mode === 'trace' || mode === 'review' ? '✦ VISIÓN DEL TELESCOPIO' : '✦ NUESTRO OBSERVATORIO';
  $('universeLetter').hidden = !letterVisible;
  $('keep').disabled = state.saved;
  $('keep').textContent = state.saved ? 'Ya guardadito ♡' : 'Guardar en mi cielito ♡';
  $('saveNote').textContent = state.saved ? 'Guardadito. Cuando regreses, tu universo seguirá esperándote aquí. ♡' : 'Tu progreso se guardará para que puedas regresar a este universo cuando quieras.';
  updateJournal();
  updateControls();
  updateHintByMode();
}

function toggleDome() {
  state.openDome = !state.openDome;
  domeTarget = state.openDome ? 1 : 0;
  save();
  updateHintByMode();
  showToast(state.openDome ? 'La cúpula se está abriendo... qué bonito el cielito.' : 'Cúpula cerrada otra vez, amor.');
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
  traceState.progress = review ? traceState.points.length : 0;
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
  state.secretReady = state.found.length === defs.length;
  if (state.secretReady && !mysteryRevealAt && !state.secretSeen) mysteryRevealAt = timeNow();
  celebrationBurstAt = timeNow();
  save();
  const def = defs[index];
  $('celebrationTitle').textContent = `${def.marker} ${def.name}`;
  $('celebrationText').textContent = def.msg;
  $('celebration').hidden = false;
  mode = 'map';
  updateUI();
  showToast(`Descubriste ${def.name}.`);
}

function tryAdvanceTrace() {
  if (traceState.review || traceState.defIndex < 0) return;
  const points = traceState.points;
  const nextIndex = traceState.progress;
  if (nextIndex >= points.length) return;
  const pointerPx = [pointerNorm[0] * W, pointerNorm[1] * H];
  const nextPoint = points[nextIndex];
  const radius = Math.max(22, Math.min(W,H) * 0.028);
  if (dist(pointerPx, nextPoint) <= radius) {
    traceState.progress++;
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
  updateUI();
  send('read');
}

function openPlanetInfo(planet) {
  if (planet.special) {
    revealLetter();
    showToast('Encontraste el planeta del corazón. ♡');
    return;
  }
  visitedPlanets.add(planet.id);
  $('planetTitle').textContent = planet.name;
  $('planetText').textContent = planet.text;
  $('planetCard').hidden = false;
}

function handlePointerDown() {
  const px = pointerNorm[0] * W;
  const py = pointerNorm[1] * H;

  if (mode === 'room') {
    const lever = roomHotspots.lever;
    const telescope = roomHotspots.telescope;
    if (lever && Math.hypot(px - lever.x, py - lever.y) <= lever.r) {
      toggleDome();
      return;
    }
    if (telescope && Math.hypot(px - telescope.x, py - telescope.y) <= telescope.r) {
      if (state.openDome) startScopeTransition();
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
      const radius = Math.max(42, viewCircle().r * defs[i].scale * 4.2);
      if (Math.hypot(px-center[0], py-center[1]) <= radius) {
        if (state.found.includes(i)) reviewConstellation(i);
        else startTrace(i, false);
        return;
      }
    }
    return;
  }

  if (mode === 'trace') {
    traceState.drawing = true;
    tryAdvanceTrace();
    return;
  }

  if (mode === 'galaxy') {
    for (const planet of galaxyPlanets) {
      if (!planet._px) continue;
      if (Math.hypot(px - planet._px, py - planet._py) <= planet._pr * 1.08) {
        openPlanetInfo(planet);
        return;
      }
    }
  }
}

function handlePointerMove() {
  if (mode === 'trace' && traceState.drawing) tryAdvanceTrace();
}

function handlePointerUp() {
  if (mode === 'trace') tryAdvanceTrace();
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
    'pero si pudiera elegir un solo universo, siempre querría el que comparte conmigo tu lucecita. ♡'
  ];
  lines.forEach((line, i) => c.fillText(line, out.width/2, 1140 + i*38));
  c.font = '24px Georgia';
  c.fillStyle = '#f3dfc4';
  c.fillText(`Constelaciones descubiertas: ${state.found.length} / ${defs.length}`, out.width/2, 1270);
  c.fillText(state.saved ? 'Guardado permanentemente ♡' : 'Aún puedes guardarlo cuando abras la cartita final.', out.width/2, 1310);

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

updateUI();
if (state.secretSeen) mode = 'galaxy';
requestAnimationFrame(render);
