
const $ = (id) => document.getElementById(id);
const video = $('video');
const sceneEl = $('scene');
const channels = Array.from({ length: 5 }, (_, i) => `Canal ${i + 1}`);

let current = 0;
let on = false;
let near = false;
let busy = false;
let departing = false;
let renderer;
let screenMaterial;
let offTexture;
let readyTexture;
let videoTexture;
let noiseTexture;
let noiseCtx;
let noiseImage;
let audioCtx;
let noiseNode;
let transition = 0;
let noiseUntil = 0;
let noiseTick = 0;
let videoVisible = false;
const barNoise=document.createElement('canvas');barNoise.id='barNoise';barNoise.width=320;barNoise.height=240;const barCtx=barNoise.getContext('2d');const barPixels=barCtx.createImageData(320,240);let barTick=0;
function paintBars(t){
 const w=320,h=240,d=barPixels.data; const ratio=video.videoWidth/video.videoHeight; const aspect=video.clientWidth/video.clientHeight;
 const iw=ratio>aspect?w:w*ratio/aspect,ih=ratio>aspect?h*aspect/ratio:h;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=(y*w+x)*4;let v=35+Math.random()*75+(y%3===0?-9:0)+5*Math.sin(y*.2+t*.008);d[i]=v;d[i+1]=v;d[i+2]=v;d[i+3]=(x<(w-iw)/2||x>=(w+iw)/2||y<(h-ih)/2||y>=(h+ih)/2)?255:0;}
 barCtx.putImageData(barPixels,0,0);
}

const reducedFX = matchMedia('(prefers-reduced-motion: reduce)').matches;
const status = (msg) => { $('status').textContent = msg; };
const send = (action) => { if (parent !== window) parent.postMessage({ channel: 'am-tv9', action }, '*'); };

function texture(map) {
  videoVisible = videoTexture !== undefined && map === videoTexture && !!renderer && on;
  video.style.display = videoVisible ? 'block' : 'none';barNoise.style.display='none';
  if (screenMaterial) {
    screenMaterial.map = videoVisible ? offTexture : map;
    screenMaterial.needsUpdate = true;
  }
}

function unlockAudio() {
  if (!$('sound').checked) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx ||= new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  } catch {}
}

function stopNoise() {
  try { noiseNode?.stop(); } catch {}
  noiseNode = null;
}

function staticSound(ms) {
  if (!$('sound').checked || !audioCtx || audioCtx.state !== 'running') return;
  stopNoise();
  try {
    const n = Math.floor(audioCtx.sampleRate * ms / 1000);
    const buffer = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    src.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.value = 1650;
    filter.Q.value = 0.55;
    src.connect(filter).connect(gain).connect(audioCtx.destination);
    const t = audioCtx.currentTime;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.058, t + 0.03);
    gain.gain.linearRampToValueAtTime(0.001, t + ms / 1000);
    src.start();
    noiseNode = src;
  } catch {}
}

function paintNoise(t) {
  if (!noiseCtx) return;
  const d = noiseImage.data;
  const w = noiseImage.width;
  const h = noiseImage.height;
  for (let y = 0; y < h; y++) {
    const band = 8 * Math.sin(y * 0.17 - t * 0.012);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const v = 62 + Math.random() * 96 + band - (y % 3 === 0 ? 13 : 0);
      d[i] = v * 0.95;
      d[i + 1] = v;
      d[i + 2] = v * 1.04;
      d[i + 3] = 255;
    }
  }
  noiseCtx.putImageData(noiseImage, 0, 0);
  noiseTexture.needsUpdate = true;
}

function cancelStatic() {
  transition++;
  noiseUntil = 0;
  stopNoise();
}

function staticFX(ms, done) {
  const token = ++transition;
  noiseUntil = 0;
  stopNoise();
  if (!renderer || reducedFX || !$('effects').checked) {
    done();
    return;
  }
  paintNoise(performance.now());
  texture(noiseTexture);
  noiseUntil = performance.now() + ms;
  staticSound(ms);
  setTimeout(() => {
    if (token !== transition) return;
    noiseUntil = 0;
    done();
  }, ms);
}

function updatePlayText() {
  const v = renderer ? video : $('fallback');
  $('play').textContent = !on ? '▶ Reproducir' : (v.paused ? '▶ Reproducir' : 'Ⅱ Pausar');
}

function setChannelButtons() {
  [...$('channels').children].forEach((b, i) => b.classList.toggle('active', i === current));
}

function select(n) {
  unlockAudio();
  current = (n + channels.length) % channels.length;
  on = true;
  video.pause();
  $('fallback').pause();
  $('power').textContent = '⏻ Apagar';
  $('play').textContent = '▶ Reproducir';
  status(`Sintonizando ${channels[current]}…`);
  setChannelButtons();
  video.src = `videos/canal-${current + 1}.mp4`;
  video.load();
  send('read');
  staticFX(520, () => {
    if (!on) return;
    status(channels[current]);
    if (screenMaterial) texture(videoTexture);
    else {
      $('fallback').src = video.src;
      $('fallback').hidden = false;
    }
  });
}

function off() {
  cancelStatic();
  on = false;
  video.pause();
  $('fallback').pause();
  $('fallback').hidden = true;
  $('power').textContent = '⏻ Encender';
  $('play').textContent = '▶ Reproducir';
  status('Televisor apagado');
  texture(offTexture);
  [...$('channels').children].forEach((b) => b.classList.remove('active'));
}

$('power').onclick = () => on ? off() : select(current);
$('prev').onclick = () => select(current - 1);
$('next').onclick = () => select(current + 1);
$('play').onclick = async () => {
  if (!on) select(current);
  const v = renderer ? video : $('fallback');
  try {
    if (v.paused) {
      await v.play();
      $('play').textContent = 'Ⅱ Pausar';
    } else {
      v.pause();
      $('play').textContent = '▶ Reproducir';
    }
  } catch {
    status('No se pudo reproducir el vídeo. Comprueba el archivo MP4.');
  }
};
video.onerror = () => { if (on) status('Vídeo pendiente o no disponible.'); };
video.onended = () => { $('play').textContent = '▶ Reproducir'; };
video.onpause = () => updatePlayText();
video.onplay = () => updatePlayText();
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (sceneEl.requestFullscreen && renderer) await sceneEl.requestFullscreen();
    else if (video.webkitEnterFullscreen && on) video.webkitEnterFullscreen();
    else status('Pantalla completa no disponible.');
  } catch {
    status('Pantalla completa no disponible.');
  }
};
channels.forEach((c, i) => {
  const b = document.createElement('button');
  b.textContent = `Canal ${i + 1}`;
  b.onclick = () => select(i);
  $('channels').append(b);
});
$('exit').onclick = () => {
  off();
  if (parent !== window) send('exit');
  else location.href = '../index.html';
};
$('sound').onchange = () => { if ($('sound').checked) unlockAudio(); else stopNoise(); };
$('effects').onchange = () => sceneEl.classList.toggle('clean', !$('effects').checked);
window.addEventListener('pagehide', () => { cancelStatic(); video.pause(); });

function fallback() {
  if (!$('loading')) {
    const el = document.createElement('div');
    el.id = 'loading';
    sceneEl.replaceChildren(el);
  }
  $('loading').textContent = 'No se pudo iniciar la habitación 3D. Puedes usar el reproductor alternativo.';
  $('approach').onclick = () => {
    $('remote').hidden = false;
    $('approach').hidden = true;
    select(current);
  };
  $('back').onclick = () => {
    off();
    $('remote').hidden = true;
    $('approach').hidden = false;
  };
}

async function init() {
  const T = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  const world = new T.Scene();
  world.background = new T.Color(0x211c24);

  renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  sceneEl.append(renderer.domElement);
  $('loading').remove();

  const camera = new T.PerspectiveCamera(48, 1, 0.05, 80);
  const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.85 });
  const wood = mat(0x70432d);
  const wall = mat(0x304d49);
  const gold = mat(0xc58c43);
  const red = mat(0x86352e);
  const dark = mat(0x252222);
  const cream = mat(0xe2ceb1);

  function mesh(g, m, x, y, z) {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    world.add(o);
    return o;
  }
  function box(w, h, d, x, y, z, m) { return mesh(new T.BoxGeometry(w, h, d), m, x, y, z); }
  function ball(r, x, y, z, m) { return mesh(new T.SphereGeometry(r, 12, 8), m, x, y, z); }
  function cone(r, h, x, y, z, m) { return mesh(new T.ConeGeometry(r, h, 24), m, x, y, z); }
  function cylinder(rt, rb, h, x, y, z, m, seg = 18) { return mesh(new T.CylinderGeometry(rt, rb, h, seg), m, x, y, z); }
  function plane(w, h, x, y, z, m) { return mesh(new T.PlaneGeometry(w, h), m, x, y, z); }
  function light(c, i, x, y, z, d = 12) {
    const l = new T.PointLight(c, i, d);
    l.position.set(x, y, z);
    world.add(l);
    return l;
  }

  world.add(new T.HemisphereLight(0xffe2bf, 0x463b40, 2.15));
  const lamp = light(0xffb36a, 40, 0, 4, 2, 15);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);

  box(11, 0.15, 10, 0, -0.08, 0, wood);
  box(11, 6, 0.2, 0, 3, -4.8, wall);
  box(0.2, 6, 10, -5.5, 3, 0, wall);
  box(0.2, 6, 10, 5.5, 3, 0, wall);
  for (let x = -5; x < 5.5; x += 0.55) box(0.025, 0.006, 10, x, 0.005, 0, mat(0x493121));

  // Ventana con nieve.
  box(3.4, 3.1, 0.13, -2.8, 3.25, -4.64, wood);
  box(3.13, 2.84, 0.12, -2.8, 3.25, -4.53, new T.MeshBasicMaterial({ color: 0x243b59 }));
  for (const x of [-4.34, -2.8, -1.26]) box(0.1, 2.85, 0.18, x, 3.25, -4.42, wood);
  for (const y of [1.85, 3.25, 4.65]) box(3.15, 0.1, 0.18, -2.8, y, -4.42, wood);
  const snow = [];
  for (let i = 0; i < 65; i++) {
    snow.push(ball(0.016 + Math.random() * 0.025, -4.28 + Math.random() * 2.95, 1.92 + Math.random() * 2.65, -4.43, new T.MeshBasicMaterial({ color: 0xe4efff })));
  }

  // Halos suaves para las luces.
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 96;
  const gc = glowCanvas.getContext('2d');
  const gg = gc.createRadialGradient(48, 48, 0, 48, 48, 48);
  gg.addColorStop(0, 'rgba(255,255,255,.9)');
  gg.addColorStop(0.18, 'rgba(255,255,255,.5)');
  gg.addColorStop(0.48, 'rgba(255,255,255,.16)');
  gg.addColorStop(1, 'rgba(255,255,255,0)');
  gc.fillStyle = gg;
  gc.fillRect(0, 0, 96, 96);
  const glowMap = new T.CanvasTexture(glowCanvas);
  const glows = [];
  function halo(obj, color, size, opacity) {
    const m = new T.SpriteMaterial({ map: glowMap, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false });
    const s = new T.Sprite(m);
    s.position.copy(obj.position);
    s.scale.set(size, size, 1);
    world.add(s);
    glows.push({ sprite: s, opacity, size });
    return s;
  }

  // Árbol, luces y regalos.
  box(0.25, 0.6, 0.25, -2.9, 0.3, -2.8, wood);
  for (let j = 0; j < 4; j++) cone(1.25 - j * 0.24, 1.65, -2.9, 1.05 + j * 0.69, -2.8, mat(0x225639 + j * 0x030400));
  const bulbs = [];
  for (let j = 0; j < 56; j++) {
    const a = j * 2.4;
    const y = 0.65 + j / 56 * 3.15;
    const r = 1.14 * (1 - (y - 0.65) / 3.8);
    const bulbMat = new T.MeshStandardMaterial({
      color: j % 3 ? 0xffd26a : 0xd44138,
      emissive: j % 3 ? 0xffb43c : 0x9b211a,
      emissiveIntensity: 1.4
    });
    const bulb = ball(0.065, -2.9 + Math.cos(a) * r, y, -2.8 + Math.sin(a) * r, bulbMat);
    bulbs.push(bulb);
    halo(bulb, j % 3 ? 0xffc35b : 0xff6545, 0.52, 0.74);
  }
  const star = mesh(new T.OctahedronGeometry(0.23), new T.MeshBasicMaterial({ color: 0xffdf65 }), -2.9, 4.15, -2.8);
  halo(star, 0xffd46d, 1.08, 0.9);
  for (let j = 0; j < 5; j++) {
    const x = -4.2 + j * 0.55;
    const z = -1.8 + (j % 2) * 0.4;
    const wrap = j % 2 ? red : gold;
    box(0.48, 0.42, 0.48, x, 0.21, z, wrap);
    box(0.08, 0.43, 0.49, x, 0.22, z, mat(0xffe0a0));
    box(0.49, 0.43, 0.08, x, 0.22, z, mat(0xffe0a0));
  }

  // Adornos colocados directamente sobre las paredes laterales.
  function wallArt(side,z,y,w,h,kind){
    const c=document.createElement('canvas');c.width=256;c.height=192;const q=c.getContext('2d');q.fillStyle='#d8bd91';q.fillRect(0,0,256,192);q.fillStyle='#f0d9ae';q.fillRect(12,12,232,168);q.textAlign='center';q.fillStyle='#773d35';
    if(kind==='heart'){q.font='76px Georgia';q.fillText('♡',128,100);q.font='28px Georgia';q.fillText('A + M',128,145);}
    else if(kind==='tree'){q.fillStyle='#315b43';for(let j=0;j<3;j++){q.beginPath();q.moveTo(128,24+j*35);q.lineTo(65+j*-9,85+j*35);q.lineTo(191+j*9,85+j*35);q.fill();}q.fillStyle='#a04c37';q.fillRect(119,154,18,15);q.fillStyle='#cf9b40';q.font='30px Georgia';q.fillText('✦',128,39);}
    else {q.fillStyle='#435d65';q.fillRect(20,20,216,152);q.fillStyle='#e5d8b8';q.beginPath();q.arc(175,52,20,0,Math.PI*2);q.fill();q.fillStyle='#7c9194';q.beginPath();q.moveTo(20,172);q.lineTo(100,65);q.lineTo(164,143);q.lineTo(207,94);q.lineTo(236,172);q.fill();}
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    box(.10,h+.15,w+.15,side*5.34,y,z,wood);
    const art=plane(w,h,side*5.27,y,z,new T.MeshBasicMaterial({map:tex}));art.rotation.y=-side*Math.PI/2;
  }
  wallArt(-1,-1.35,3.75,1.35,1.03,'heart');wallArt(-1,.25,3.05,.95,.78,'tree');wallArt(-1,-2.95,3.0,.85,.68,'snow');
  wallArt(1,-2.65,3.85,1.25,.95,'snow');wallArt(1,-.95,3.15,1.05,.82,'tree');
  // repisas laterales con libros y adornos
  for(const side of [-1,1]){const z=side===-1?-.65:-1.5;box(.48,.11,1.65,side*5.15,2.02,z,wood);for(let i=0;i<5;i++)box(.26,.28+(i%3)*.07,.13,side*5.12,2.22+(i%3)*.035,z-.58+i*.16,[red,gold,cream][i%3]);ball(.13,side*5.12,2.22,z+.49,red);}
  // corona vertical sobre la chimenea, pegada a la pared
  const wreath=mesh(new T.TorusGeometry(.39,.12,10,32),mat(0x285b38),3.75,3.62,-4.45);
  for(let i=0;i<10;i++){const a=i*Math.PI*2/10;ball(.055,3.75+Math.cos(a)*.39,3.62+Math.sin(a)*.39,-4.31,i%2?red:gold);}
  box(.22,.14,.1,3.75,3.15,-4.28,red);
  // Sofá y mesa.
  box(2.8, 0.55, 1.25, -3.3, 0.45, 2.1, red);
  box(2.8, 1.1, 0.32, -3.3, 1.05, 2.65, red);
  for (const x of [-4.55, -2.05]) box(0.34, 0.75, 1.3, x, 0.8, 2.1, red);
  box(1.2, 0.12, 1.1, -0.65, 0.7, 1.9, wood);
  for (const x of [-1.1, -0.2]) for (const z of [1.5, 2.3]) box(0.09, 0.7, 0.09, x, 0.35, z, wood);
  mesh(new T.CylinderGeometry(0.15, 0.13, 0.23, 20), mat(0xf2d3ac), -0.65, 0.88, 1.9);
  const rug = mesh(new T.CylinderGeometry(1.65, 1.65, 0.025, 48), mat(0x9a6551), -0.5, 0.025, 1.7);
  rug.scale.z = 0.75;

  // Chimenea hueca: laterales, dintel y fondo separados.
  const brick=mat(0x8b4d35);
  box(.34,2.1,.75,2.99,1.05,-4.05,brick);box(.34,2.1,.75,4.51,1.05,-4.05,brick);
  box(1.52,.65,.75,3.75,1.78,-4.05,brick);box(1.18,1.42,.08,3.75,.71,-4.43,dark);
  box(2.05,.19,.85,3.75,2.12,-4.05,wood);box(1.55,.13,.89,3.75,.065,-4.0,brick);
  for(let i=0;i<3;i++){const log=cylinder(.075,.075,.62,3.75,.20+i*.035,-4.12+i*.13,mat(0x583322),12);log.rotation.z=Math.PI/2;}
  const flames=[];for(let i=0;i<5;i++){let h=.35+(i%3)*.12;const f=cone(.13,h,3.42+i*.16,.29+h/2,-4.08+(i%2)*.08,new T.MeshBasicMaterial({color:i%2?0xffc454:0xf47a29}));f.userData.height=h;flames.push(f);}
  const fire=light(0xff8a35,7,3.75,.56,-3.91,4);
  // Televisor CRT.
  const tx = 1.05, tz = -2.7, ty = 1.85;
  box(2.6, 0.8, 1.25, tx, 0.4, tz, wood);
  box(2.5, 0.12, 1.35, tx, 0.86, tz, wood);
  const tv = box(2.65, 1.85, 0.83, tx, ty, tz, red);
  box(2.15, 1.55, 0.09, tx - 0.18, ty, tz + 0.45, gold);
  box(2.03, 1.43, 0.1, tx - 0.18, ty, tz + 0.51, dark);

  function makeScreen(draw) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const ctx = c.getContext('2d');
    draw(ctx, c.width, c.height);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  function addScanlines(ctx, w, h, alpha = 0.09) {
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = `rgba(0,0,0,${alpha})`;
      ctx.fillRect(0, y, w, 1);
    }
  }

  offTexture = makeScreen((ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.32, h * 0.68, 5, w * 0.5, h * 0.5, h * 0.9);
    g.addColorStop(0, '#24201d');
    g.addColorStop(0.6, '#101719');
    g.addColorStop(1, '#080c10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,204,139,.025)';
    ctx.fillRect(30, 28, 430, 9);
    addScanlines(ctx, w, h, 0.08);
  });

  readyTexture = makeScreen((ctx, w, h) => {
    ctx.fillStyle = '#101b22';
    ctx.fillRect(0, 0, w, h);
    const ng = ctx.createLinearGradient(0, 0, w, h);
    ng.addColorStop(0, 'rgba(255,255,255,.035)');
    ng.addColorStop(1, 'rgba(0,0,0,.08)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ecd6ad';
    ctx.font = '36px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('A+M TV ♡', w / 2, 185);
    ctx.font = '19px sans-serif';
    ctx.fillText('Enciende la televisión', w / 2, 225);
    addScanlines(ctx, w, h, 0.1);
  });

  const nc = document.createElement('canvas');
  nc.width = 256;
  nc.height = 192;
  noiseCtx = nc.getContext('2d');
  noiseImage = noiseCtx.createImageData(256, 192);
  noiseTexture = new T.CanvasTexture(nc);
  noiseTexture.colorSpace = T.SRGBColorSpace;
  noiseTexture.magFilter = T.NearestFilter;

  videoTexture = Symbol('native-video');
  sceneEl.append(video,barNoise);
  screenMaterial = new T.MeshBasicMaterial({ map: offTexture });
  const screen = mesh(new T.PlaneGeometry(1.92, 1.44), screenMaterial, tx - 0.18, ty, tz + 0.57);
  for (const y of [2.3, 1.95]) {
    const knob = mesh(new T.CylinderGeometry(0.115, 0.115, 0.12, 20), gold, tx + 1.08, y, tz + 0.49);
    knob.rotation.x = Math.PI / 2;
  }
  for (let j = 0; j < 5; j++) box(0.24, 0.035, 0.04, tx + 1.08, 1.53 - j * 0.075, tz + 0.47, dark);
  for (const s of [-1, 1]) {
    const antenna = mesh(new T.CylinderGeometry(0.025, 0.025, 0.85, 8), gold, tx + s * 0.23, 3.03, tz);
    antenna.rotation.z = -s * 0.55;
  }

  // Luces del techo con brillo más intenso.
  const garlandBulbs = [];
  for (let i = 0; i < 22; i++) {
    const bulb = ball(0.065, -5 + i * 0.47, 5.25 - 0.22 * Math.sin(i * 0.55), -4.4, new T.MeshStandardMaterial({ color: 0xffdb78, emissive: 0xffab35, emissiveIntensity: 1.75 }));
    garlandBulbs.push(bulb);
    halo(bulb, 0xffc56c, 0.68, 0.9);
  }

  const start = new T.Vector3(3.8, 3.15, 7.5);
  const end = new T.Vector3(tx - 0.18, ty, tz + 3.65);
  const lookA = new T.Vector3(-0.6, 2.1, -2.5);
  const lookB = new T.Vector3(tx - 0.18, ty, tz + 0.5);
  let progress = 0;
  let target = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function move(to) {
    if (busy) return;
    unlockAudio();
    busy = true;
    $('approach').hidden = true;
    $('remote').hidden = true;
    if (to) {
      off();
      near = true;
      target = 1;
      status('Acercándonos al televisor…');
    } else {
      departing = true;
      video.pause();
      $('fallback').pause();
      status('Apagando el televisor…');
      staticFX(520, () => {
        off();
        near = false;
        target = 0;
        departing = false;
        status('Regresando a la habitación…');
      });
    }
  }

  $('approach').onclick = () => move(true);
  $('back').onclick = () => move(false);

  const ray = new T.Raycaster();
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (near || busy) return;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
    if (ray.intersectObjects([tv, screen]).length) move(true);
  });

  function resize() {
    const w = sceneEl.clientWidth;
    const h = sceneEl.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(sceneEl);
  resize();

  let last = performance.now();
  renderer.setAnimationLoop((t) => {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;

    if (progress !== target) {
      progress = reduced ? target : Math.max(0, Math.min(1, progress + Math.sign(target - progress) * dt / 2.5));
      if (Math.abs(progress - target) < 0.001) progress = target;
    }

    const p = progress * progress * (3 - 2 * progress);
    camera.position.lerpVectors(start, end, p);
    camera.position.x += Math.sin(p * Math.PI) * 0.65;
    camera.lookAt(new T.Vector3().lerpVectors(lookA, lookB, p));
    camera.fov = 48 - 13 * p;
    camera.updateProjectionMatrix();

    if (busy && !departing && progress === target) {
      busy = false;
      $('remote').hidden = !near;
      $('approach').hidden = near;
      if (near) {
        status('Buscando señal…');
        staticFX(650, () => {
          if (near && !on) {
            texture(readyTexture);
            status('Enciende la televisión');
          }
        });
      } else {
        status('Toca el televisor para acercarte.');
      }
    }

    if (!reduced) {
      snow.forEach((s, i) => {
        s.position.y -= dt * (0.08 + (i % 5) * 0.02);
        if (s.position.y < 1.92) s.position.y = 4.55;
      });
      bulbs.forEach((b, i) => { b.material.emissiveIntensity = 1.6 + 0.5 * Math.sin(t / 650 + i); });
      garlandBulbs.forEach((b, i) => { b.material.emissiveIntensity = 1.9 + 0.55 * Math.sin(t / 540 + i * 0.7); });
      glows.forEach(({ sprite, opacity }, i) => { sprite.material.opacity = opacity * (0.82 + 0.2 * Math.sin(t / 720 + i * 0.8)); });
      flames.forEach((f, i) => {
        f.scale.y = 0.82 + 0.24 * Math.sin(t / 160 + i);
        f.position.y = .29 + f.userData.height*f.scale.y/2;
      });
      fire.intensity = 7.4 + 1.4 * Math.sin(t / 240);
    }

    if (noiseUntil > t && t - noiseTick > 75) {
      noiseTick = t;
      paintNoise(t);
    }

    renderer.render(world, camera);

    if (videoVisible) {
      const a = new T.Vector3(-0.96, 0.72, 0).applyMatrix4(screen.matrixWorld).project(camera);
      const b = new T.Vector3(0.96, -0.72, 0).applyMatrix4(screen.matrixWorld).project(camera);
      const w = sceneEl.clientWidth;
      const h = sceneEl.clientHeight;
      Object.assign(video.style, {
        left: `${(a.x + 1) * w / 2}px`,
        top: `${(1 - a.y) * h / 2}px`,
        width: `${(b.x - a.x) * w / 2}px`,
        height: `${(a.y - b.y) * h / 2}px`
      });
      if(video.videoWidth && video.videoHeight && $('effects').checked){Object.assign(barNoise.style,{display:'block',left:video.style.left,top:video.style.top,width:video.style.width,height:video.style.height});if(t-barTick>85){barTick=t;paintBars(t);}}else barNoise.style.display='none';
    }
  });
}

$('approach').disabled = true;
const watchdog = setTimeout(() => {
  if ($('loading')) $('loading').textContent = 'La biblioteca 3D tarda en cargar. Comprueba tu conexión a Internet o prueba desde localhost.';
}, 10000);

init().then(() => {
  clearTimeout(watchdog);
  $('approach').disabled = false;
}).catch((e) => {
  clearTimeout(watchdog);
  console.error(e);
  renderer = null;
  fallback();
  $('approach').disabled = false;
});
