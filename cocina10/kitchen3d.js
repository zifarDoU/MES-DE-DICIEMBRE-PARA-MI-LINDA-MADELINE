(async()=>{
const host=document.getElementById('world');document.body.classList.add('loading3d');
try{
const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
const world=new T.Scene();world.background=new T.Color(0x3c2921);world.fog=new T.Fog(0x3c2921,12,24);
const camera=new T.PerspectiveCamera(43,1,.1,50);const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;host.append(renderer.domElement);const warmOverlay=document.createElement('div');warmOverlay.className='warm-overlay';host.append(warmOverlay);
world.add(new T.HemisphereLight(0xffefdd,0x7a5547,2.2));let light=new T.DirectionalLight(0xffddb0,2.8);light.position.set(3,7,4);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-6;light.shadow.camera.right=6;light.shadow.camera.top=6;light.shadow.camera.bottom=-6;world.add(light);let fillLight=new T.PointLight(0xffc58a,9,10);fillLight.position.set(-2,4,2);world.add(fillLight);let warmLamp=new T.PointLight(0xffa766,2.2,12);warmLamp.position.set(0,5.6,1.8);world.add(warmLamp);
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.8});const wood=mat(0x9e6346),cream=mat(0xf2d9b5),green=mat(0x728e78),red=mat(0xa94b4d),metal=mat(0x626369),dark=mat(0x332924),dough=mat(0xe4b982);
function mesh(g,m,x,y,z,p=world){let a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a}function box(w,h,d,m,x,y,z,p){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p)}function ball(r,m,x,y,z,p){return mesh(new T.SphereGeometry(r,16,12),m,x,y,z,p)}function cyl(r1,r2,h,m,x,y,z,p){return mesh(new T.CylinderGeometry(r1,r2,h,32),m,x,y,z,p)}function group(x,y,z,p=world){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
box(19,.2,18,wood,0,-.1,2);for(let i=-9;i<=9;i++)box(.025,.012,18,dark,i,0.01,2);box(13,8,.2,mat(0xdba994),0,4,-4.6);box(.2,8,16,mat(0xc68d7b),-6.4,4,3);box(.2,8,16,mat(0xd1a18a),6.4,4,3);box(13,8,.2,mat(0xd1a18a),0,4,10.9);{let ceiling=box(13,.15,16,cream,0,8,3);ceiling.castShadow=false;}for(let i=-6;i<7;i++)box(.035,7.9,.025,cream,i,4,-4.48);
// window and snow outside
box(3.1,2.5,.16,wood,-3,3.7,-4.35);box(2.75,2.15,.1,mat(0x30485d),-3,3.7,-4.23);box(.09,2.2,.15,cream,-3,3.7,-4.13);box(2.8,.09,.15,cream,-3,3.7,-4.13);let snow=[];for(let i=0;i<40;i++){let s=ball(.025+Math.random()*.025,cream,-4.3+Math.random()*2.6,2.7+Math.random()*2,-4.05);snow.push(s)}
// cabinetry, oven and shelves
box(7.65,1.7,1.5,green,-1.675,.85,-3.4);box(11,.17,1.65,cream,0,1.78,-3.4);for(let i=-5;i<=1.5;i+=1.3){box(1.13,1.3,.08,green,i,.9,-2.61);box(.34,.06,.12,wood,i,1.35,-2.52)}
box(.60,1.7,1.5,green,2.45,.85,-3.4);let oven=group(4.05,0,-2.55);const steel=mat(0x454449),insideMat=mat(0x211e20);
box(2.6,.24,1.65,steel,0,1.58,-.78,oven);box(2.6,.19,1.65,steel,0,.095,-.78,oven);box(.17,1.3,1.65,steel,-1.21,.82,-.78,oven);box(.17,1.3,1.65,steel,1.21,.82,-.78,oven);box(2.28,1.3,.12,insideMat,0,.82,-1.56,oven);
for(let i=0;i<12;i++)box(2.20,.035,.025,metal,0,.61,-.12-i*.12,oven);for(let x of [-1,1])box(.04,.04,1.45,metal,x,.61,-.8,oven);
let hinge=group(0,.20,.09,oven);let door=group(0,0,0,hinge);for(let x of [-1.15,1.15])box(.20,1.22,.11,dark,x,.61,0,door);for(let y of [.09,1.13])box(2.5,.18,.11,dark,0,y,0,door);box(2.08,.84,.055,new T.MeshStandardMaterial({color:0x52413a,transparent:true,opacity:.32,roughness:.15,depthWrite:false}),0,.59,.015,door);box(1.9,.075,.16,cream,0,1.15,.17,door);let glow=new T.MeshStandardMaterial({color:0x473022,emissive:0xff8b36,emissiveIntensity:0});box(2.05,.08,.16,glow,0,1.35,-1.38,oven);let ovenLamp=new T.PointLight(0xffa04d,0,3);ovenLamp.position.set(0,1.16,-.6);oven.add(ovenLamp);for(let i=0;i<3;i++)cyl(.09,.09,.08,dark,-.65+i*.65,1.58,.1,oven).rotation.x=Math.PI/2;
for(let y of [3,4.3]){box(4,.15,.85,wood,2.7,y,-4.1);for(let i=0;i<5;i++){let x=1.1+i*.75;cyl(.21,.18,.43,[cream,red,green][i%3],x,y+.29,-4);if(i%2===0)mesh(new T.TorusGeometry(.13,.035,8,18),cream,x+.23,y+.3,-4)}}
// festive garland and tree
let tree=group(-5,0,-2.5);cyl(.15,.2,.65,wood,0,.32,0,tree);for(let i=0;i<3;i++)mesh(new T.ConeGeometry(1.05-i*.22,1.35,24),mat(0x3d6e58),0,1+i*.65,0,tree);
// Position decorations on the OUTERMOST cone at each height, not inside the foliage.
function treeRadius(y){let r=0;for(let i=0;i<3;i++){const base=1+i*.65-.675,top=base+1.35;if(y>=base&&y<=top)r=Math.max(r,(1.05-i*.22)*(top-y)/1.35);}return r;}
const treeLightMats=[],treeHalos=[],treeGlowLights=[];
const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=128;const hc=haloCanvas.getContext('2d');const hg=hc.createRadialGradient(64,64,0,64,64,64);hg.addColorStop(0,'rgba(255,255,255,1)');hg.addColorStop(.15,'rgba(255,255,255,.85)');hg.addColorStop(.38,'rgba(255,255,255,.26)');hg.addColorStop(1,'rgba(255,255,255,0)');hc.fillStyle=hg;hc.fillRect(0,0,128,128);const haloTexture=new T.CanvasTexture(haloCanvas);
function halo(x,y,z,c,size){const m=new T.SpriteMaterial({map:haloTexture,color:c,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});const sp=new T.Sprite(m);sp.position.set(x,y,z);sp.scale.set(size,size,1);tree.add(sp);treeHalos.push(sp);return sp;}
for(let i=0;i<12;i++){let a=i*2.399,y=.71+(i%4)*.48,r=treeRadius(y)+.025;ball(.065,i%2?red:cream,Math.cos(a)*r,y,Math.sin(a)*r,tree)}
const bulbColors=[0xffd46d,0xff9a92,0xfff3c9,0xa9dfff];
for(let i=0;i<24;i++){let y=.68+i*.088,a=i*2.399,r=treeRadius(y)+.027,c=bulbColors[i%4],x=Math.cos(a)*r,z=Math.sin(a)*r;
  let m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:2.8,roughness:.25,toneMapped:false});treeLightMats.push(m);let bulb=ball(.052,m,x,y,z,tree);bulb.castShadow=false;halo(x,y,z,c,.34);
}
// A few real light sources illuminate the foliage and nearby surfaces; no per-bulb shadows.
for(let i=0;i<3;i++){let y=.86+i*.65,a=Math.PI/2+i*.26,r=treeRadius(y)+.16;let pl=new T.PointLight(bulbColors[i],3.0,3.4,2);pl.position.set(Math.cos(a)*r,y,Math.sin(a)*r);tree.add(pl);treeGlowLights.push(pl);}
let star=ball(.14,new T.MeshStandardMaterial({color:0xffd777,emissive:0xffb94f,emissiveIntensity:2,toneMapped:false}),0,3.04,0,tree);star.castShadow=false;halo(0,3.04,0,0xffdc8a,.55);let starGlow=new T.PointLight(0xffcf77,2.2,3.6);starGlow.position.set(0,3.04,.13);tree.add(starGlow);
let lights=[];for(let i=0;i<29;i++){let x=-5.8+i*.41,y=5.35-.25*Math.sin(i*Math.PI/7);let m=new T.MeshStandardMaterial({color:i%2?0xffb86b:0xffe8b1,emissive:i%2?0xffb86b:0xffe8b1,emissiveIntensity:1.05});lights.push(m);ball(.065,m,x,y,-4.2)}
// hanging utensils and small festive details
box(2.1,.055,.075,metal,-.1,2.75,-4.1);for(let i=0;i<4;i++){let x=-.85+i*.5;box(.055,.48,.055,wood,x,2.43,-4.04);let head=ball(.12, i%2?metal:wood,x,2.15,-4.04);head.scale.set(.7,1.3,.2)}
// room furnishings and trim
for(let x of [-6.27,6.27]){box(.11,.22,15.5,wood,x,.12,3);for(let z=-4;z<10;z+=1.1)box(.025,7.8,.035,cream,x,4,z);}
{let fridge=group(-5.52,0,3.3);box(1.35,3.0,1.25,mat(0xb7c8af),0,1.5,0,fridge);box(.06,1.72,1.15,green,.71,1.02,0,fridge);box(.06,1.04,1.15,green,.71,2.48,0,fridge);for(let y of [1.35,2.7])box(.12,.09,.48,cream,.79,y,0,fridge);}
for(let z of [1.8,3.4]){box(.1,1.25,1.02,wood,-6.23,3.5,z);box(.12,1.04,.82,cream,-6.15,3.5,z);let wreath=mesh(new T.TorusGeometry(.32,.085,10,32),green,-6.04,3.5,z);wreath.rotation.y=Math.PI/2;for(let k=0;k<7;k++)ball(.055,red,-5.94,3.5+Math.sin(k*.9)*.32,z+Math.cos(k*.9)*.32);}
for(let x of [-4.48,-1.52]){box(.48,2.45,.12,red,x,3.68,-3.97);for(let k=0;k<4;k++)box(.045,2.42,.06,mat(0x803d3c),x-.18+k*.12,3.68,-3.89);}
box(3.45,.08,.08,wood,-3,5.02,-3.9);for(let x of [-4.4,-1.6])ball(.10,cream,x,5.02,-3.9);
// worktable
box(5.8,.22,3.1,wood,0,1.42,.25);for(let x of [-2.5,2.5])for(let z of [-.95,1.45])box(.24,1.35,.24,wood,x,.68,z);box(5.2,.035,2.65,mat(0xf0d8bb),0,1.55,.25);for(let i=0;i<8;i++)box(.028,.008,2.65,red,-2.3+i*.65,1.575,.25);
const work=group(0,1.59,.25),pick=[];let spoon=null, batter=null, mixParts=[], stirStarted=0, slab=null, roller=null, trayGroup=null, busy=false, mixingUntil=0, ovenStart=0;const effects=group(0,0,0);let tweens=[];function animate(ms,fn,end){tweens.push({start:performance.now(),ms,fn,end})}function ease(t){return t*t*(3-2*t)}function clickable(o,fn){pick.push({o,fn});return o}function clear(){for(let o of [...work.children]){work.remove(o);o.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material?.map?.userData?.temp)m.material.map.dispose()}})}pick.length=0;spoon=null;batter=null;mixParts=[];slab=null;roller=null;trayGroup=null}
function label(text,x,y,z,size,p=work){let c=document.createElement('canvas');c.width=256;c.height=128;let ctx=c.getContext('2d');ctx.clearRect(0,0,256,128);ctx.font='bold 33px Georgia';ctx.fillStyle='#fff3dc';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#63382e';ctx.lineWidth=5;ctx.strokeText(text,128,64);ctx.fillText(text,128,64);let t=new T.CanvasTexture(c);t.userData.temp=true;t.colorSpace=T.SRGBColorSpace;let s=mesh(new T.PlaneGeometry(size,size/2),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide}),x,y,z,p);s.rotation.x=-Math.PI/2;return s}
function bowl(){
 let g=group(0,0,0,work);
 let points=[new T.Vector2(0,.03),new T.Vector2(.34,.03),new T.Vector2(.52,.12),new T.Vector2(.70,.38),new T.Vector2(.73,.50),new T.Vector2(.68,.50),new T.Vector2(.63,.38),new T.Vector2(.44,.16),new T.Vector2(0,.12)];
 mesh(new T.LatheGeometry(points,48),green,0,0,0,g);
 if(ingredients.size||stage===2){
  let count=ingredients.size;
  let d=ball(.57,mat(stage===2?0xe0b37f:[0xf8f5ef,0xf4ead9,0xf1d575,0xe8cc98,0xe7ddb8,0xe0b37f][count]),0,.17+count*.012,0,g);
  d.scale.set(.55+count*.075,.12+count*.034,.55+count*.075);
  batter=d;
  const additions=[];
  if(ingredients.has('Harina')) additions.push(()=>{let pile=ball(.20,mat(0xf7f2ea),-.14,.27,.05,g); pile.scale.set(1.2,.35,1.1)});
  if(ingredients.has('Azúcar')) additions.push(()=>{for(let i=0;i<12;i++){let p=ball(.022,mat(0xffffff),-.05+Math.sin(i*1.7)*.16,.28,.08+Math.cos(i*2.3)*.12,g);p.scale.y=.8}});
  if(ingredients.has('Huevo')) additions.push(()=>{let white=ball(.17,mat(0xfff8df),.11,.29,.03,g);white.scale.set(1.25,.35,1.05);let yolk=ball(.07,mat(0xffb627),.15,.33,.07,g);yolk.scale.y=.7});
  if(ingredients.has('Mantequilla')) additions.push(()=>{box(.20,.07,.16,mat(0xffd96b),-.02,.30,-.05,g)});
  if(ingredients.has('Vainilla')) additions.push(()=>{let swirl=ball(.08,mat(0x9a5b34),-.18,.29,-.03,g);swirl.scale.set(1.5,.18,1.2)});
  if(stage===1) additions.forEach(fn=>fn()); else {for(let fn of additions){let before=g.children.length;fn();for(let part of g.children.slice(before)){mixParts.push({part,base:part.scale.clone(),origin:part.position.clone()});}}}
 }
 return g
}
function shapeGeometry(name,outline=false){let s=new T.Shape();if(name==='Corazón'){s.moveTo(0,-.46);s.bezierCurveTo(-.85,.1,-.48,.66,0,.30);s.bezierCurveTo(.48,.66,.85,.1,0,-.46)}else if(name==='Estrella'){for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,r=i%2?.23:.48;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()}else if(name==='Arbolito'){s.moveTo(0,.48);for(let [x,y] of [[.28,.12],[.16,.12],[.43,-.22],[.12,-.22],[.12,-.46],[-.12,-.46],[-.12,-.22],[-.43,-.22],[-.16,.12],[-.28,.12],[0,.48]])s.lineTo(x,y)}else if(name==='Muñequito'){s.moveTo(0,.48);s.bezierCurveTo(.28,.48,.28,.18,.13,.13);for(let [x,y] of [[.46,.04],[.34,-.11],[.16,-.03],[.15,-.19],[.30,-.43],[.12,-.48],[0,-.29],[-.12,-.48],[-.30,-.43],[-.15,-.19],[-.16,-.03],[-.34,-.11],[-.46,.04],[-.13,.13]])s.lineTo(x,y);s.bezierCurveTo(-.28,.18,-.28,.48,0,.48)}else{s.absarc(0,0,.43,0,Math.PI*2,false)}if(outline)return s;return new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.028,bevelThickness:.025,bevelSegments:2,steps:1,curveSegments:20})}
function cookie3(c,x,z,i,scale=1){let g=group(x,.07,z,trayGroup||work);g.scale.setScalar(scale);let geom=shapeGeometry(c.shape);let a=mesh(geom,mat(baked?0xc98b47:0xe7c18b),0,0,0,g);a.rotation.x=-Math.PI/2;if(c.color){let b=mesh(shapeGeometry(c.shape),mat(c.color),0,.09,0,g);b.rotation.x=-Math.PI/2;b.scale.set(.84,.84,.35)}if(c.topping==='♡'){let h=mesh(shapeGeometry('Corazón'),mat(0xd86a78),0,.15,.02,g);h.rotation.x=-Math.PI/2;h.scale.set(.17,.17,.24)}else if(c.topping==='✦'){let s=mesh(shapeGeometry('Estrella'),mat(0xffe6a6),0,.15,.02,g);s.rotation.x=-Math.PI/2;s.scale.set(.19,.19,.24)}else if(c.topping){for(let j=0;j<7;j++){let a=j*2.4;ball(.038,mat(j%2?0xffe8b3:0xd65a70),Math.cos(a)*.20,.23,Math.sin(a)*.20,g)}}if(stage===5){if(i===selected){let ring=mesh(new T.TorusGeometry(.53,.023,8,40),red,0,.035,0,g);ring.rotation.x=Math.PI/2}clickable(g,()=>{selected=i;beep();render()})}return g}
const cameraPos=[[3.55,4.5,7.0],[1.35,3.75,3.82],[1.0,3.62,3.56],[.8,5.35,3.82],[5.05,3.34,3.52],[0.0,3.92,1.82],[2.2,4.28,4.72]],targets=[[0,1.82,-.45],[0,1.78,.18],[0,1.82,.18],[0,1.6,.25],[2.7,1.26,-1.52],[0,1.62,.22],[0,1.72,.22]];let target=new T.Vector3(...targets[0]);camera.position.set(...cameraPos[0]);let previous=-1;
function update(){document.body.className=document.body.className.replace(/\bstage\d+\b/g,'').trim();document.body.classList.add('stage'+stage);if(stage===2&&previous===2&&spoon)return;clear();if(stage===0){bowl();cookie3({shape:'Corazón'},-1.4,.1,0,1.15);cookie3({shape:'Estrella'},1.4,.1,1,1.15)}if(stage===1||stage===2){
 let b=bowl();
 if(stage===2){
  clickable(b,()=>stir());
  spoon=group(0,.33,0,work);
  let handle=cyl(.030,.026,.54,wood,0,.30,0,spoon);handle.rotation.x=.10;
  let head=mesh(new T.SphereGeometry(.11,18,12),wood,0,.03,-.02,spoon);head.scale.set(1.1,.35,1.45);head.rotation.x=.25;spoon.rotation.order="YXZ";
 }else{
  names.forEach((n,i)=>{let used=ingredients.has(n);let x=[-2.15,-.95,.15,1.15,2.2][i], z=[.95,-.72,.94,-.68,.98][i]; let g=group(x,0,z,work);
   if(n==='Harina'){
    box(.38,.46,.25,mat(0xf4ecd8),0,.24,0,g); box(.28,.10,.20,mat(0xe7d8b7),0,.50,0,g); box(.36,.02,.22,mat(0xeed5c2),0,.01,0,g);
   } else if(n==='Huevo'){
    box(.42,.03,.28,cream,0,.03,0,g); if(!used){let egg=ball(.11,mat(0xfff8ed),0,.18,0,g); egg.scale.set(.85,1.15,.85);}else{for(let side of [-1,1]){let shell=mesh(new T.SphereGeometry(.11,24,16,0,Math.PI),new T.MeshStandardMaterial({color:0xf4dfbb,side:T.DoubleSide}),side*.10,.14,0,g);shell.rotation.z=side*.8;}}
   } else if(n==='Mantequilla'){
    box(.44,.03,.28,cream,0,.03,0,g); if(!used)box(.26,.12,.18,mat(0xffd86b),0,.11,0,g);
   } else if(n==='Azúcar'){
    cyl(.17,.18,.34,new T.MeshStandardMaterial({color:0xf8fbff,transparent:true,opacity:.55,roughness:.15}),0,.17,0,g);
    if(!used)cyl(.15,.16,.20,mat(0xffffff),0,.11,0,g); let lid=cyl(.18,.18,.05,wood,used?.40:0,used?.025:.37,0,g);lid.userData.cap=true;
   } else if(n==='Vainilla'){
    cyl(.13,.15,.34,mat(0x6e4125),0,.17,0,g); let lid=cyl(.09,.09,.15,mat(0x47311f),used?-.38:0,used?.075:.39,0,g);lid.userData.cap=true;
   }
   if(!used) clickable(g,()=>addIngredient(n));g.userData.ingredient=n;label(n+(used?" ✓":""),0,.55,0,.76,g)
  })
 }
}if(stage===3||stage===4||stage===5||stage===6){
 trayGroup=group(stage===3?1.25:0,0,0,work);trayGroup.scale.setScalar(.54);box(3.8,.07,2.3,metal,0,.03,0,trayGroup);for(let x of [-1.87,1.87])box(.06,.12,2.3,metal,x,.09,0,trayGroup);for(let z of [-1.12,1.12])box(3.8,.12,.06,metal,0,.09,z,trayGroup);
 cookies.forEach((c,i)=>cookie3(c,(i%3-1)*1.15,(Math.floor(i/3)-.5)*1.02,i));
 if(stage===3){box(2.1,.04,2.0,cream,-1.35,.025,0,work);slab=mesh(new T.CylinderGeometry(.82,.86,.11,40),dough,-1.35,.105,0,work);let rem=Math.sqrt(Math.max(.05,1-cookies.length/6));slab.scale.set(rem,1,rem*.8);if(cookies.length===6)slab.visible=false;roller=group(-1.35,.31,.85,work);let r=cyl(.14,.14,1.12,wood,0,0,0,roller);r.rotation.z=Math.PI/2;for(let x of [-.69,.69]){let h=cyl(.06,.06,.27,wood,x,0,0,roller);h.rotation.z=Math.PI/2;}}
}if(previous!==stage){previous=stage;ovenStart=0} if(stage===4&&baked)hinge.rotation.x=0;}
window.kitchenAdd=function(n,done){
 if(busy)return true;const original=work.children.find(o=>o.userData.ingredient===n);if(!original)return false;
 busy=true;next.disabled=true;tools.querySelectorAll('button').forEach(b=>b.disabled=true);
 const egg=n==='Huevo',butter=n==='Mantequilla',powder=n==='Harina'||n==='Azúcar';
 const parts=original.children.filter(o=>o.isMesh),tag=parts[parts.length-1];
 let g=original,shell=[],cap=null,capOrigin=null,capRest=null,dropSource=null;
 if(egg||butter){g=group(original.position.x,0,original.position.z,work);parts[1].visible=false;}
 else {if(tag)tag.visible=false;if(n==='Azúcar'||n==='Vainilla'){cap=parts.find(p=>p.userData.cap);if(cap){work.attach(cap);capOrigin=cap.position.clone();capRest=new T.Vector3(original.position.x+(n==='Azúcar'?.40:-.38),n==='Azúcar'?.025:.075,original.position.z);}}}
 if(egg){for(let i=0;i<2;i++){let h=mesh(new T.SphereGeometry(.11,28,20,i*Math.PI,Math.PI),new T.MeshStandardMaterial({color:0xf4dfbb,side:T.DoubleSide}),0,.18,0,g);h.scale.set(.85,1.15,.85);shell.push(h)}}
 if(butter)dropSource=box(.26,.12,.18,mat(0xffd86b),0,.11,0,g);
 const origin=g.position.clone(),dest=new T.Vector3(egg||butter?0:-.44,egg?.94:butter?.94:1.04,0),payload=[];
 const count=powder?86:egg?2:butter?1:30;
 const payloadMat=mat(powder?0xfff7e7:butter?0xffd86b:0xa46939);
 for(let i=0;i<count;i++){let d=butter?box(.26,.12,.18,payloadMat,0,0,0,effects):ball(powder?.011+(i%4)*.0015:egg?(i?.075:.14):.023,egg?mat(i?0xffb522:0xfff5dc):payloadMat,0,0,0,effects);d.visible=false;payload.push(d)}
 const pile=group(0,0,0,work);let deposit;
 if(butter){deposit=box(.26,.10,.18,mat(0xffd86b),-.02,.30,-.05,pile)}
 else if(egg){deposit=group(0,0,0,pile);let white=ball(.17,mat(0xfff8df),.11,.29,.03,deposit);white.scale.set(1.25,.35,1.05);let yolk=ball(.07,mat(0xffb627),.15,.33,.07,deposit);yolk.scale.y=.7;}
 else if(n==='Harina'){deposit=ball(.20,mat(0xf7f2ea),-.14,.27,.05,pile);deposit.scale.set(1.2,.35,1.1)}
 else if(n==='Azúcar'){deposit=ball(.12,mat(0xffffff),-.05,.28,.08,pile);deposit.scale.set(1.35,.18,1.05)}
 else {deposit=ball(.08,mat(0x9a5b34),-.18,.29,-.03,pile);deposit.scale.set(1.5,.18,1.2)}
 deposit.visible=false; if(deposit.children)deposit.children.forEach(ch=>ch.visible=false);
 const clamp=x=>Math.max(0,Math.min(1,x)),phase=(t,a,b)=>ease(clamp((t-a)/(b-a)));let dropStart=null;
 animate(3000,t=>{
  // Smooth elevated arc, with zero velocity at start and finish.
  if(cap){let lift=phase(t,0,.08),slide=phase(t,.08,.16),lower=phase(t,.16,.24);cap.position.set(capOrigin.x+(capRest.x-capOrigin.x)*slide,capOrigin.y+.14*lift+(capRest.y-capOrigin.y-.14)*lower,capRest.z);}
  let out=phase(t,cap?.16:0,cap?.36:.30),back=phase(t,.76,1);g.position.lerpVectors(origin,dest,out).lerp(origin,back);g.position.y+=.48*(Math.sin(Math.PI*out)+Math.sin(Math.PI*back));
  const tilt=phase(t,cap?.36:.30,.44)*(1-phase(t,.68,.77));g.rotation.z=egg||butter?0:-1.65*tilt;
  if(egg){let open=phase(t,.35,.46);shell.forEach((h,i)=>{h.position.x=(i?1:-1)*.14*open;h.rotation.z=(i?1:-1)*.68*open})}
  if(butter&&dropSource)dropSource.visible=t<.44;
  g.updateMatrixWorld(true);let mouth=g.localToWorld(new T.Vector3(0,egg?.18:butter?.11:n==='Harina'?.50:n==='Azúcar'?.34:.47,0));
  if(t>=.44&&!dropStart)dropStart=mouth.clone();
  payload.forEach((d,i)=>{let begin=.44+(powder?i*.0021:egg?i*.025:butter?0:i*.0055),u=(t-begin)/.14;d.visible=u>=0&&u<1;if(!d.visible)return;let source=butter||egg?dropStart||mouth:mouth;let landing=new T.Vector3(deposit.position.x+Math.sin(i*2.4)*.12,work.position.y+.29,work.position.z+deposit.position.z+Math.cos(i*2.4)*.10);d.position.copy(source).lerp(landing,u*u);if(egg&&i===0)d.scale.set(1,.45+u*.8,1);if(butter)d.rotation.z=.35*Math.sin(u*Math.PI)});
  let fill=phase(t,.48,.74);deposit.visible=fill>0;if(deposit.children&&deposit.children.length){deposit.children.forEach(ch=>ch.visible=fill>.02);deposit.scale.set(.82+.18*fill,.82+.18*fill,.82+.18*fill);}else{deposit.scale.set(Math.max(.01,fill),butter?1:.30,Math.max(.01,fill));}
 },()=>{effects.remove(...payload);payload.forEach(d=>d.geometry.dispose());payloadMat.dispose();g.rotation.z=0;busy=false;done()});return true;
};
window.kitchenCut=function(shape,done){
 if(busy)return true;if(!slab||!roller||!trayGroup)return false;busy=true;next.disabled=true;tools.querySelectorAll('button').forEach(b=>b.disabled=true);
 const home=roller.position.clone(),cutter=group(-1.35,.95,0,work),pts=shapeGeometry(shape,true).getPoints(40),curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p.x*.54,0,-p.y*.54)),true);mesh(new T.TubeGeometry(curve,80,.025,6,true),metal,0,0,0,cutter);
 const piece=mesh(shapeGeometry(shape),mat(0xe7c18b),-1.35,.165,0,work);piece.rotation.x=-Math.PI/2;piece.scale.setScalar(.54);piece.visible=false;cutter.visible=false;const initial=slab.scale.clone(),idx=cookies.length;
 const origin=new T.Vector3(-1.35,.165,0),dest=new T.Vector3(1.25+(idx%3-1)*1.15*.54,.07*.54,(Math.floor(idx/3)-.5)*1.02*.54);const phase=(t,a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
 animate(2700,t=>{if(t<.34){let u=t/.34;roller.position.z=home.z-1.5*Math.sin(Math.PI*u)**2;roller.rotation.x=(home.z-roller.position.z)/.14;slab.scale.y=initial.y*(1-.16*phase(t,0,.34));}else{roller.position.copy(home);cutter.visible=t<.67;cutter.position.y=.95-.77*phase(t,.34,.47)+.77*phase(t,.53,.67);if(t>=.54){piece.visible=true;if(t<.67){piece.position.copy(origin);piece.position.y=.165+.44*phase(t,.58,.67);}else{let u=phase(t,.67,.87);piece.position.lerpVectors(origin,dest,u);piece.position.y=.605+(.07*.54-.605)*phase(t,.87,1);}let rem=Math.sqrt(Math.max(.05,1-(idx+1)/6));slab.scale.x=initial.x+(rem-initial.x)*phase(t,.57,.92);slab.scale.z=initial.z+(rem*.8-initial.z)*phase(t,.57,.92);}}},()=>{busy=false;done()});return true;
};
window.kitchenStir=function(done){if(busy)return true;busy=true;stirStarted=performance.now();mixingUntil=stirStarted+880;next.disabled=true;animate(880,()=>{},()=>{busy=false;done()});return true};
window.kitchenBake=function(done){
 if(busy||!trayGroup)return false;busy=true;ovenStart=performance.now();let tray=trayGroup;let orig=tray.position.clone();const front=new T.Vector3(4.05,.65,-1.55),interior=new T.Vector3(4.05,.65,-3.24);const points=[work.localToWorld(orig.clone()),new T.Vector3(0,1.90,.25),new T.Vector3(4.05,1.90,.25),new T.Vector3(4.05,.65,.25),front,interior];const times=[0,.55,1.4,2.1,2.65,3.25];
 function move(t){let k=0;while(k<times.length-2&&t>times[k+1])k++;let u=ease(Math.max(0,Math.min(1,(t-times[k])/(times[k+1]-times[k]))));tray.position.copy(work.worldToLocal(points[k].clone().lerp(points[k+1],u)));}
 animate(11000,t=>{let sec=t*11;let q=sec<3.4?Math.min(sec/.65,1):sec<4.1?1-ease((sec-3.4)/.7):sec<6.5?0:sec<7.2?ease((sec-6.5)/.7):sec<10.5?1:1-ease((sec-10.5)/.5);hinge.rotation.x=Math.max(0,Math.min(1,q))*Math.PI/2; if(sec<3.25)move(sec);else if(sec<7.2)tray.position.copy(work.worldToLocal(interior.clone()));else move(Math.max(0,3.25-(sec-7.2)));let heating=sec>=4.1&&sec<6.5;ovenLamp.intensity=heating?3:0;glow.emissiveIntensity=heating?2:0;let burn=Math.max(0,Math.min(1,(sec-4.1)/2.4));tray.children.forEach(g=>{if(g.isGroup){let m=g.children[0]?.material;if(m)m.color.lerpColors(new T.Color(0xe7c18b),new T.Color(0xc98b47),burn)}})},()=>{hinge.rotation.x=0;ovenLamp.intensity=0;tray.position.copy(orig);busy=false;ovenStart=0;done()});return true;
};
window.kitchen3dUpdate=update;update();
const ray=new T.Raycaster(),pointer=new T.Vector2();let holding=false;let lastStir=0;renderer.domElement.style.touchAction="none";renderer.domElement.addEventListener("pointerdown",e=>{if(stage===2){holding=true;renderer.domElement.setPointerCapture(e.pointerId);stir()}});for(let event of ["pointerup","pointercancel","lostpointercapture"])renderer.domElement.addEventListener(event,()=>holding=false);renderer.domElement.addEventListener('click',e=>{if(stage===2)return;let r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);let hits=ray.intersectObjects(pick.map(p=>p.o),true);if(hits.length){let o=hits[0].object;while(o){let p=pick.find(p=>p.o===o);if(p){p.fn();break}o=o.parent}}});
function resize(){let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<1.4?Math.min(72,43+Math.max(0,1.8-w/h)*24):43;camera.updateProjectionMatrix()}document.body.classList.remove('loading3d');document.body.classList.add('ready3d');new ResizeObserver(resize).observe(host);resize();let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let startTime=performance.now();function frame(now){
 if(holding&&stage===2&&!busy&&now-lastStir>120){lastStir=now;stir()} let t=(now-startTime)/1000;let pos=new T.Vector3(...cameraPos[stage]);let aim=new T.Vector3(...targets[stage]);
 camera.position.lerp(pos,reduced?1:.045);target.lerp(aim,reduced?1:.045);camera.lookAt(target);
 for(let a of [...tweens]){let u=Math.min(1,(now-a.start)/a.ms);a.fn(u);if(u===1){tweens.splice(tweens.indexOf(a),1);a.end?.()}}
 if(spoon){
   const active=now<mixingUntil&&busy,frac=active?Math.max(0,Math.min(1,(now-stirStarted)/880)):0;
   const progress=Math.min(1,(mix+frac)/8),angle=(mix+frac)*Math.PI*2;
   spoon.position.set(Math.cos(angle)*.17,.30,Math.sin(angle)*.17);
   spoon.rotation.set(.46+.035*Math.sin(angle),Math.PI/2-angle,.03);
   if(batter){batter.scale.set(.88+.022*Math.sin(angle*2),.26+.04*progress+(active?.018*Math.sin(angle*2):0),.88+.022*Math.cos(angle*2));batter.material.color.lerpColors(new T.Color(0xeee0b0),new T.Color(0xe0b37f),progress);}
   for(let {part,base,origin} of mixParts){let f=Math.max(0,1-progress);part.scale.copy(base).multiplyScalar(f);part.position.copy(origin);part.position.x*=f;part.position.z*=f;part.visible=f>.03;}
 }
 if(!ovenStart)glow.emissiveIntensity=stage===4&&baked?.25:0;
 if(!reduced){snow.forEach(s=>{s.position.y-=.008;if(s.position.y<2.65)s.position.y=4.7});lights.forEach((m,i)=>m.emissiveIntensity=1.0+.34*Math.sin(t*2.1+i));treeLightMats.forEach((m,i)=>m.emissiveIntensity=2.7+.65*Math.sin(t*2.1+i*1.3));treeHalos.forEach((h,i)=>h.material.opacity=.70+.20*Math.sin(t*2.1+i*1.3));treeGlowLights.forEach((l,i)=>l.intensity=3.0+.6*Math.sin(t*1.8+i*1.6));starGlow.intensity=2.2+.35*Math.sin(t*1.6)}
 renderer.render(world,camera);requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
}catch(e){console.warn('Cocina 3D no disponible:',e);document.body.classList.remove('loading3d','ready3d');document.getElementById('hint').insertAdjacentText('afterend','');let msg=document.createElement('p');msg.textContent='Modo sencillo activado: puedes jugar aunque no cargue la cocina 3D.';msg.style.fontSize='12px';document.getElementById('world').after(msg)}
})();
