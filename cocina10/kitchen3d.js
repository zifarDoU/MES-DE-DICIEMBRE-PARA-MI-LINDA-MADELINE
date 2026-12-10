(async()=>{
const host=document.getElementById('world');document.body.classList.add('loading3d');
try{
const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
const world=new T.Scene();world.background=new T.Color(0x35251f);world.fog=new T.Fog(0x35251f,13,25);
const camera=new T.PerspectiveCamera(43,1,.1,50);const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;host.append(renderer.domElement);
world.add(new T.HemisphereLight(0xffead0,0x78544b,2));let light=new T.DirectionalLight(0xffe0b5,2.5);light.position.set(3,7,4);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-6;light.shadow.camera.right=6;light.shadow.camera.top=6;light.shadow.camera.bottom=-6;world.add(light);let fillLight=new T.PointLight(0xffc58a,9,10);fillLight.position.set(-2,4,2);world.add(fillLight);
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.8});const wood=mat(0x9e6346),cream=mat(0xf2d9b5),green=mat(0x728e78),red=mat(0xa94b4d),metal=mat(0x626369),dark=mat(0x332924),dough=mat(0xe4b982);
function mesh(g,m,x,y,z,p=world){let a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a}function box(w,h,d,m,x,y,z,p){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p)}function ball(r,m,x,y,z,p){return mesh(new T.SphereGeometry(r,16,12),m,x,y,z,p)}function cyl(r1,r2,h,m,x,y,z,p){return mesh(new T.CylinderGeometry(r1,r2,h,32),m,x,y,z,p)}function group(x,y,z,p=world){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
box(19,.2,18,wood,0,-.1,2);for(let i=-6;i<7;i++)box(.025,.012,18,dark,i,0.01,2);box(13,6,.2,mat(0xdba994),0,3,-4.6);box(.2,8,16,mat(0xc68d7b),-6.4,4,3);box(.2,8,16,mat(0xd1a18a),6.4,4,3);box(13,8,.2,mat(0xd1a18a),0,4,10.9);{let ceiling=box(13,.15,16,cream,0,8,3);ceiling.castShadow=false;}for(let i=-6;i<7;i++)box(.035,5.9,.025,cream,i,3,-4.48);
// window and snow outside
box(3.1,2.5,.16,wood,-3,3.7,-4.35);box(2.75,2.15,.1,mat(0x30485d),-3,3.7,-4.23);box(.09,2.2,.15,cream,-3,3.7,-4.13);box(2.8,.09,.15,cream,-3,3.7,-4.13);let snow=[];for(let i=0;i<40;i++){let s=ball(.025+Math.random()*.025,cream,-4.3+Math.random()*2.6,2.7+Math.random()*2,-4.05);snow.push(s)}
// cabinetry, oven and shelves
box(7.65,1.7,1.5,green,-1.675,.85,-3.4);box(11,.17,1.65,cream,0,1.78,-3.4);for(let i=-5;i<=1.5;i+=1.3){box(1.13,1.3,.08,green,i,.9,-2.61);box(.34,.06,.12,wood,i,1.35,-2.52)}
let oven=group(3.5,0,-2.55);const steel=mat(0x454449),insideMat=mat(0x211e20);
box(2.6,.24,1.65,steel,0,1.58,-.78,oven);box(2.6,.19,1.65,steel,0,.095,-.78,oven);box(.17,1.3,1.65,steel,-1.21,.82,-.78,oven);box(.17,1.3,1.65,steel,1.21,.82,-.78,oven);box(2.28,1.3,.12,insideMat,0,.82,-1.56,oven);
for(let i=0;i<12;i++)box(2.20,.035,.025,metal,0,.61,-.12-i*.12,oven);for(let x of [-1,1])box(.04,.04,1.45,metal,x,.61,-.8,oven);
let hinge=group(0,.20,.09,oven);let door=group(0,0,0,hinge);for(let x of [-1.15,1.15])box(.20,1.22,.11,dark,x,.61,0,door);for(let y of [.09,1.13])box(2.5,.18,.11,dark,0,y,0,door);box(2.08,.84,.055,new T.MeshStandardMaterial({color:0x52413a,transparent:true,opacity:.32,roughness:.15,depthWrite:false}),0,.59,.015,door);box(1.9,.075,.16,cream,0,1.15,.17,door);let glow=new T.MeshStandardMaterial({color:0x473022,emissive:0xff8b36,emissiveIntensity:0});box(2.05,.08,.16,glow,0,1.35,-1.38,oven);let ovenLamp=new T.PointLight(0xffa04d,0,3);ovenLamp.position.set(0,1.16,-.6);oven.add(ovenLamp);for(let i=0;i<3;i++)cyl(.09,.09,.08,dark,-.65+i*.65,1.58,.1,oven).rotation.x=Math.PI/2;
for(let y of [3,4.3]){box(4,.15,.85,wood,2.7,y,-4.1);for(let i=0;i<5;i++){let x=1.1+i*.75;cyl(.21,.18,.43,[cream,red,green][i%3],x,y+.29,-4);if(i%2===0)mesh(new T.TorusGeometry(.13,.035,8,18),cream,x+.23,y+.3,-4)}}
// festive garland and tree
let tree=group(-5,0,-2.5);cyl(.15,.2,.65,wood,0,.32,0,tree);for(let i=0;i<3;i++)mesh(new T.ConeGeometry(1.05-i*.22,1.35,24),mat(0x3d6e58),0,1+i*.65,0,tree);for(let i=0;i<22;i++){let a=i*2.4,y=.9+(i%8)*.25,r=.88-(y-.9)*.25;ball(.075,i%2?red:cream,Math.cos(a)*r,y,Math.sin(a)*r,tree)}ball(.14,mat(0xf3c46a),0,3,0,tree);let lights=[];for(let i=0;i<29;i++){let x=-5.8+i*.41,y=5.35-.25*Math.sin(i*Math.PI/7);let m=new T.MeshStandardMaterial({color:i%2?0xffb86b:0xffe8b1,emissive:0xffa64d,emissiveIntensity:.9});lights.push(m);ball(.065,m,x,y,-4.2)}
// hanging utensils and small festive details
box(2.1,.055,.075,metal,-.1,2.75,-4.1);for(let i=0;i<4;i++){let x=-.85+i*.5;box(.055,.48,.055,wood,x,2.43,-4.04);let head=ball(.12, i%2?metal:wood,x,2.15,-4.04);head.scale.set(.7,1.3,.2)}
// room furnishings and trim
for(let x of [-6.27,6.27]){box(.11,.22,15.5,wood,x,.12,3);for(let z=-4;z<10;z+=1.1)box(.025,7.8,.035,cream,x,4,z);}
box(1.35,3.0,1.25,mat(0xb7c8af),5.48,1.5,-.65);box(.06,1.72,1.15,green,4.77,1.02,-.65);box(.06,1.04,1.15,green,4.77,2.48,-.65);for(let y of [1.35,2.7])box(.12,.09,.48,cream,4.69,y,-.65);
for(let z of [1.8,3.4]){box(.1,1.25,1.02,wood,-6.23,3.5,z);box(.12,1.04,.82,cream,-6.15,3.5,z);let wreath=mesh(new T.TorusGeometry(.32,.085,10,32),green,-6.04,3.5,z);wreath.rotation.y=Math.PI/2;for(let k=0;k<7;k++)ball(.055,red,-5.94,3.5+Math.sin(k*.9)*.32,z+Math.cos(k*.9)*.32);}
for(let x of [-4.48,-1.52]){box(.48,2.45,.12,red,x,3.68,-3.97);for(let k=0;k<4;k++)box(.045,2.42,.06,mat(0x803d3c),x-.18+k*.12,3.68,-3.89);}
box(3.45,.08,.08,wood,-3,5.02,-3.9);for(let x of [-4.4,-1.6])ball(.10,cream,x,5.02,-3.9);
// worktable
box(5.8,.22,3.1,wood,0,1.42,.25);for(let x of [-2.5,2.5])for(let z of [-.95,1.45])box(.24,1.35,.24,wood,x,.68,z);box(5.2,.035,2.65,mat(0xf0d8bb),0,1.55,.25);for(let i=0;i<8;i++)box(.028,.008,2.65,red,-2.3+i*.65,1.575,.25);
const work=group(0,1.59,.25),pick=[];let spoon=null, batter=null, slab=null, roller=null, trayGroup=null, busy=false, mixingUntil=0, ovenStart=0;const effects=group(0,0,0);let tweens=[];function animate(ms,fn,end){tweens.push({start:performance.now(),ms,fn,end})}function ease(t){return t*t*(3-2*t)}function clickable(o,fn){pick.push({o,fn});return o}function clear(){for(let o of [...work.children]){work.remove(o);o.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material?.map?.userData?.temp)m.material.map.dispose()}})}pick.length=0;spoon=null;batter=null;slab=null;roller=null;trayGroup=null}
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
  if(stage===1) additions.forEach(fn=>fn()); else additions.slice(0,Math.ceil(additions.length*(1-mix/8))).forEach(fn=>fn());
 }
 return g
}
function shapeGeometry(name,outline=false){let s=new T.Shape();if(name==='Corazón'){s.moveTo(0,-.46);s.bezierCurveTo(-.85,.1,-.48,.66,0,.30);s.bezierCurveTo(.48,.66,.85,.1,0,-.46)}else if(name==='Estrella'){for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,r=i%2?.23:.48;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()}else if(name==='Arbolito'){s.moveTo(0,.48);for(let [x,y] of [[.28,.12],[.16,.12],[.43,-.22],[.12,-.22],[.12,-.46],[-.12,-.46],[-.12,-.22],[-.43,-.22],[-.16,.12],[-.28,.12],[0,.48]])s.lineTo(x,y)}else if(name==='Muñequito'){s.moveTo(0,.48);s.bezierCurveTo(.28,.48,.28,.18,.13,.13);for(let [x,y] of [[.46,.04],[.34,-.11],[.16,-.03],[.15,-.19],[.30,-.43],[.12,-.48],[0,-.29],[-.12,-.48],[-.30,-.43],[-.15,-.19],[-.16,-.03],[-.34,-.11],[-.46,.04],[-.13,.13]])s.lineTo(x,y);s.bezierCurveTo(-.28,.18,-.28,.48,0,.48)}else{s.absarc(0,0,.43,0,Math.PI*2,false)}if(outline)return s;return new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.028,bevelThickness:.025,bevelSegments:2,steps:1,curveSegments:20})}
function cookie3(c,x,z,i,scale=1){let g=group(x,.07,z,trayGroup||work);g.scale.setScalar(scale);let geom=shapeGeometry(c.shape);let a=mesh(geom,mat(baked?0xc98b47:0xe7c18b),0,0,0,g);a.rotation.x=-Math.PI/2;if(c.color){let b=mesh(shapeGeometry(c.shape),mat(c.color),0,.09,0,g);b.rotation.x=-Math.PI/2;b.scale.set(.84,.84,.35)}if(c.topping){for(let j=0;j<7;j++){let a=j*2.4;ball(.038,mat(j%2?0xffe8b3:0xd65a70),Math.cos(a)*.20,.23,Math.sin(a)*.20,g)}}if(c.text)label(c.text,0,.27,.08,.68,g);if(stage===5){if(i===selected){let ring=mesh(new T.TorusGeometry(.53,.023,8,40),red,0,.035,0,g);ring.rotation.x=Math.PI/2}clickable(g,()=>{selected=i;beep();render()})}return g}
const cameraPos=[[4.8,4.7,7.8],[2,3.8,3.6],[1.6,3.6,3.4],[2,5.8,4.1],[6,4.1,3.2],[0.1,4.0,2.0],[3.3,4.6,5.5]],targets=[[0,1.8,-.6],[0,1.75,.2],[0,1.8,.2],[0,1.6,.25],[2.8,1.4,-1.5],[0,1.6,.25],[0,1.7,.25]];let target=new T.Vector3(...targets[0]);camera.position.set(...cameraPos[0]);let previous=-1;
function update(){document.body.className=document.body.className.replace(/\bstage\d+\b/g,'').trim();document.body.classList.add('stage'+stage);clear();if(stage===0){bowl();cookie3({shape:'Corazón'},-1.4,.1,0,1.15);cookie3({shape:'Estrella'},1.4,.1,1,1.15)}if(stage===1||stage===2){
 let b=bowl();
 if(stage===2){
  clickable(b,()=>stir());
  spoon=group(0,.33,0,work);
  let handle=box(.055,.50,.055,wood,0,.30,.06,spoon);handle.rotation.x=.28;
  let head=mesh(new T.SphereGeometry(.11,18,12),wood,0,.03,-.02,spoon);head.scale.set(1.1,.35,1.45);head.rotation.x=.45;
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
    if(!used)cyl(.15,.16,.20,mat(0xffffff),0,.11,0,g); cyl(.18,.18,.05,wood,0,.37,0,g);
   } else if(n==='Vainilla'){
    cyl(.13,.15,.34,mat(0x6e4125),0,.17,0,g); cyl(.09,.09,.15,mat(0x47311f),0,.39,0,g);
   }
   if(!used) clickable(g,()=>addIngredient(n));g.userData.ingredient=n;label(n+(used?" ✓":""),0,.55,0,.76,g)
  })
 }
}if(stage===3||stage===4||stage===5||stage===6){
 trayGroup=group(stage===3?1.25:0,0,0,work);trayGroup.scale.setScalar(.54);box(3.8,.07,2.3,metal,0,.03,0,trayGroup);for(let x of [-1.87,1.87])box(.06,.12,2.3,metal,x,.09,0,trayGroup);for(let z of [-1.12,1.12])box(3.8,.12,.06,metal,0,.09,z,trayGroup);
 cookies.forEach((c,i)=>cookie3(c,(i%3-1)*1.15,(Math.floor(i/3)-.5)*1.02,i));
 if(stage===3){box(2.1,.04,2.0,cream,-1.35,.025,0,work);slab=mesh(new T.CylinderGeometry(.82,.86,.11,40),dough,-1.35,.105,0,work);let rem=Math.sqrt(Math.max(.05,1-cookies.length/6));slab.scale.set(rem,1,rem*.8);if(cookies.length===6)slab.visible=false;roller=group(-1.35,.21,.84,work);let r=cyl(.14,.14,1.12,wood,0,0,0,roller);r.rotation.z=Math.PI/2;for(let x of [-.69,.69]){let h=cyl(.06,.06,.27,wood,x,0,0,roller);h.rotation.z=Math.PI/2;}}
}if(previous!==stage){previous=stage;ovenStart=0} if(stage===4&&baked)hinge.rotation.x=0;}
window.kitchenAdd=function(n,done){
 if(busy)return true;const g=work.children.find(o=>o.userData.ingredient===n);if(!g)return false;
 busy=true;next.disabled=true;tools.querySelectorAll('button').forEach(b=>b.disabled=true);
 const origin=g.position.clone(), dest=new T.Vector3(-.28,.88,.02);let payload=[], lid=null, shell=[];
 const isEgg=n==='Huevo', isButter=n==='Mantequilla', isPowder=n==='Harina'||n==='Azúcar';
 const meshes=g.children.filter(o=>o.isMesh);const tag=meshes[meshes.length-1];if(tag)tag.visible=false;
 if(isEgg){meshes[1].visible=false;for(let i=0;i<2;i++){let h=mesh(new T.SphereGeometry(.11,24,16,i*Math.PI,Math.PI),new T.MeshStandardMaterial({color:0xf4dfbb,side:T.DoubleSide}),0,.18,0,g);h.scale.set(.85,1.15,.85);shell.push(h)}}
 else if(isButter){meshes[1].visible=false;}
 else {lid=meshes[meshes.length-2];if(lid)lid.visible=false;}
 const count=isPowder?120:isEgg?2:isButter?1:22;
 for(let i=0;i<count;i++){let d=isButter?box(.26,.12,.18,mat(0xffd86b),0,0,0,effects):ball(isPowder?.005+(i%5)*.0007:isEgg?(i?.075:.14):.016,mat(isPowder?0xfff7e7:isEgg?(i?0xffb522:0xfff5dc):0x965b33),0,0,0,effects);d.visible=false;payload.push(d)}
 const pile=group(0,0,0,work);let deposit=isButter?box(.26,.10,.18,mat(0xffd86b),0,.27,0,pile):ball(.16,mat(isPowder?0xfff3df:isEgg?0xffc653:0x98582f),0,.29,0,pile);if(!isButter)deposit.scale.set(.01,.22,.01);
 const clamp=x=>Math.max(0,Math.min(1,x));
 animate(2500,t=>{let lift=ease(clamp(t/.25)),back=ease(clamp((t-.76)/.24));const high=new T.Vector3(origin.x,1.22,origin.z), above=new T.Vector3(dest.x,1.22,dest.z);const phase=(v,a,b)=>ease(clamp((v-a)/(b-a)));if(t<.10)g.position.lerpVectors(origin,high,phase(t,0,.10));else if(t<.22)g.position.lerpVectors(high,above,phase(t,.10,.22));else if(t<.30)g.position.lerpVectors(above,dest,phase(t,.22,.30));else if(t<.76)g.position.copy(dest);else if(t<.83)g.position.lerpVectors(dest,above,phase(t,.76,.83));else if(t<.93)g.position.lerpVectors(above,high,phase(t,.83,.93));else g.position.lerpVectors(high,origin,phase(t,.93,1));let tilt=ease(clamp((t-.24)/.15))*(1-ease(clamp((t-.65)/.11)));g.rotation.z=isEgg?0:1.75*tilt;
 if(isEgg){let open=ease(clamp((t-.30)/.15));shell.forEach((h,i)=>{h.position.x=(i?1:-1)*.13*open;h.rotation.z=(i?1:-1)*.6*open})}
 g.updateMatrixWorld(true);let mouth=g.localToWorld(new T.Vector3(0,isEgg?.18:isButter?.12:n==='Harina'?.47:n==='Azúcar'?.34:.48,0));
 payload.forEach((d,i)=>{let begin=.37+(isPowder?i*.0018:isEgg?i*.035:i*.007),u=(t-begin)/.17;d.visible=u>=0&&u<1;if(d.visible){d.position.copy(mouth).lerp(new T.Vector3(Math.sin(i*2.4)*.11,1.88,.25+Math.cos(i*2.4)*.10),u*u);if(isEgg&&i===0)d.scale.set(1,.45+u,1);if(isButter)d.rotation.z=u*1.2}});let fill=ease(clamp((t-.49)/.23));deposit.visible=fill>0;if(!isButter)deposit.scale.set(.9*fill,.22,.85*fill);
 },()=>{effects.remove(...payload);g.rotation.z=0;busy=false;done()});return true;
};
window.kitchenCut=function(shape,done){if(busy)return true;if(!slab||!roller||!trayGroup)return false;busy=true;next.disabled=true;tools.querySelectorAll('button').forEach(b=>b.disabled=true);let home=roller.position.clone();let cutter=group(-1.35,.95,0,work);let pts=shapeGeometry(shape,true).getPoints(40);let curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p.x*.5,0,-p.y*.5)),true);mesh(new T.TubeGeometry(curve,80,.025,6,true),metal,0,0,0,cutter);let piece=mesh(shapeGeometry(shape),mat(0xe7c18b),-1.35,.18,0,work);piece.rotation.x=-Math.PI/2;piece.scale.setScalar(.54);piece.visible=false;cutter.visible=false;let initial=slab.scale.clone();let idx=cookies.length;let dest=new T.Vector3(1.25+(idx%3-1)*1.15*.54,.07,(Math.floor(idx/3)-.5)*1.02*.54);animate(2000,t=>{if(t<.33){roller.position.z=.65*Math.cos(t/.33*Math.PI*2);roller.rotation.x=t*17;slab.scale.y=initial.y*(1-.3*t/.33)}else{roller.position.copy(home);cutter.visible=t<.73;cutter.position.y=.19+.75*Math.min(1,Math.abs((t-.51)/.20));if(t>.73){piece.visible=true;let u=ease(Math.min(1,(t-.73)/.27));piece.position.lerpVectors(new T.Vector3(-1.35,.18,0),dest,u);piece.position.y+=.68*Math.sin(Math.PI*u);slab.scale.x=initial.x*(1-.17*u);slab.scale.z=initial.z*(1-.17*u)}}},()=>{busy=false;done()});return true};
window.kitchenStir=function(done){if(busy)return true;busy=true;mixingUntil=performance.now()+880;next.disabled=true;animate(880,(t)=>{if(batter){batter.scale.x=.60+.03*Math.sin(t*24);batter.scale.z=.60+.03*Math.cos(t*24);batter.position.x=.03*Math.sin(t*12);batter.position.z=.03*Math.cos(t*10)}},()=>{if(batter){batter.position.x=0;batter.position.z=0;}busy=false;done()});return true};
window.kitchenBake=function(done){
 if(busy||!trayGroup)return false;busy=true;ovenStart=performance.now();let tray=trayGroup;let orig=tray.position.clone();const front=new T.Vector3(3.5,.64,-1.55),interior=new T.Vector3(3.5,.64,-3.24);const points=[work.localToWorld(orig.clone()),new T.Vector3(0,2.65,.25),new T.Vector3(3.5,2.65,.25),new T.Vector3(3.5,.64,.25),front,interior];const times=[0,.55,1.4,2.1,2.65,3.25];
 function move(t){let k=0;while(k<times.length-2&&t>times[k+1])k++;let u=ease(Math.max(0,Math.min(1,(t-times[k])/(times[k+1]-times[k]))));tray.position.copy(work.worldToLocal(points[k].clone().lerp(points[k+1],u)));}
 animate(11000,t=>{let sec=t*11;let q=sec<3.4?Math.min(sec/.65,1):sec<4.1?1-ease((sec-3.4)/.7):sec<6.5?0:sec<7.2?ease((sec-6.5)/.7):sec<10.5?1:1-ease((sec-10.5)/.5);hinge.rotation.x=Math.max(0,Math.min(1,q))*Math.PI/2; if(sec<3.25)move(sec);else if(sec<7.2)tray.position.copy(work.worldToLocal(interior.clone()));else move(Math.max(0,3.25-(sec-7.2)));let heating=sec>=4.1&&sec<6.5;ovenLamp.intensity=heating?3:0;glow.emissiveIntensity=heating?2:0;let burn=Math.max(0,Math.min(1,(sec-4.1)/2.4));tray.children.forEach(g=>{if(g.isGroup){let m=g.children[0]?.material;if(m)m.color.lerpColors(new T.Color(0xe7c18b),new T.Color(0xc98b47),burn)}})},()=>{hinge.rotation.x=0;ovenLamp.intensity=0;tray.position.copy(orig);busy=false;ovenStart=0;done()});return true;
};
window.kitchen3dUpdate=update;update();
const ray=new T.Raycaster(),pointer=new T.Vector2();let holding=false;let lastStir=0;renderer.domElement.style.touchAction="none";renderer.domElement.addEventListener("pointerdown",e=>{if(stage===2){holding=true;renderer.domElement.setPointerCapture(e.pointerId);stir()}});for(let event of ["pointerup","pointercancel","lostpointercapture"])renderer.domElement.addEventListener(event,()=>holding=false);renderer.domElement.addEventListener('click',e=>{let r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);let hits=ray.intersectObjects(pick.map(p=>p.o),true);if(hits.length){let o=hits[0].object;while(o){let p=pick.find(p=>p.o===o);if(p){p.fn();break}o=o.parent}}});
function resize(){let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<1.4?55:43;camera.updateProjectionMatrix()}document.body.classList.remove('loading3d');document.body.classList.add('ready3d');new ResizeObserver(resize).observe(host);resize();let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let startTime=performance.now();function frame(now){
 if(holding&&stage===2&&!busy&&now-lastStir>120){lastStir=now;stir()} let t=(now-startTime)/1000;let pos=new T.Vector3(...cameraPos[stage]);let aim=new T.Vector3(...targets[stage]);
 camera.position.lerp(pos,reduced?1:.045);target.lerp(aim,reduced?1:.045);camera.lookAt(target);
 for(let a of [...tweens]){let u=Math.min(1,(now-a.start)/a.ms);a.fn(u);if(u===1){tweens.splice(tweens.indexOf(a),1);a.end?.()}}
 if(spoon){
   let active=now<mixingUntil; let angle=t*7;
   spoon.position.set(active?Math.cos(angle)*.12:0,.30,active?Math.sin(angle)*.12:0);
   spoon.rotation.y=active?angle:0; spoon.rotation.z=active?.12+.04*Math.sin(angle*2):.12; spoon.rotation.x=active?.20:.20;
   if(batter){batter.scale.y=.12+mix*.01+(active?.020*Math.sin(angle*2):0); batter.rotation.y=angle*.4;}
 }
 if(!ovenStart)glow.emissiveIntensity=stage===4&&baked?.25:0;
 if(!reduced){snow.forEach(s=>{s.position.y-=.008;if(s.position.y<2.65)s.position.y=4.7});lights.forEach((m,i)=>m.emissiveIntensity=.8+.25*Math.sin(t*2+i))}
 renderer.render(world,camera);requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
}catch(e){console.warn('Cocina 3D no disponible:',e);document.body.classList.remove('loading3d','ready3d');document.getElementById('hint').insertAdjacentText('afterend','');let msg=document.createElement('p');msg.textContent='Modo sencillo activado: puedes jugar aunque no cargue la cocina 3D.';msg.style.fontSize='12px';document.getElementById('world').after(msg)}
})();
