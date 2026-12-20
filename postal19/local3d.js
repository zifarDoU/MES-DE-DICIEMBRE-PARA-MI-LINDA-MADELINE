/* V4.4.59: native WebGL. Depth-tested geometry, no CDN or ES modules. */
(() => {
'use strict';
const $=id=>document.getElementById(id),host=$('world'),canvas=document.createElement('canvas');
canvas.setAttribute('aria-label','Oficina postal navideña en 3D');host.append(canvas);
const fallback=()=>{canvas.hidden=true;$('loading').hidden=false;$('loading').textContent='El 3D no está disponible en este navegador. Tus cartitas se pueden escribir y guardar.'};
try {
const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'});
if(!gl)throw Error('WebGL unavailable');
const vertex=`attribute vec3 p,n,c;attribute float m;uniform mat4 vp;varying vec3 pos,norm,col;varying float mat;void main(){pos=p;norm=n;col=c;mat=m;gl_Position=vp*vec4(p,1.);}`;
const fragment=`precision mediump float;varying vec3 pos,norm,col;varying float mat;uniform vec3 bulbs[8];uniform float pulse;
float hash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 N=normalize(norm);vec3 base=col;float tex=1.;
if(mat>0.5&&mat<1.5){tex=.94+.035*sin(pos.x*24.+sin(pos.z*3.)*1.1)+.014*sin(pos.x*71.+pos.z*1.4)+.015*hash(floor(pos.xz*38.));}
if(mat>1.5&&mat<2.5){tex=.97+.022*sin(pos.y*52.)*sin(pos.x*52.);}
if(mat>2.5&&mat<3.5){tex=.96+.035*sin(pos.x*63.)*sin(pos.z*63.);}
vec3 warm=vec3(1.,.79,.52);vec3 lamp=vec3(-2.15,2.9,.02),d=lamp-pos;float atten=1./(1.+.55*dot(d,d));float diffuse=max(0.,dot(N,normalize(vec3(-.42,.87,.46))));
vec3 lit=base*tex*(vec3(.60,.53,.52)+.43*diffuse*vec3(1.,.93,.87)+.85*atten*warm*max(.25,dot(N,normalize(d))));
for(int i=0;i<8;i++){vec3 L=bulbs[i]-pos;float d2=dot(L,L);float a=.34/(1.+10.*d2);lit+=base*vec3(1.,.67,.30)*a*(.38+.62*max(0.,dot(N,normalize(L+vec3(.0001)))))*pulse;}
if(mat>3.5)lit=base*(1.13+max(0.,mat-4.)*.16);
lit=mix(lit,lit*vec3(1.055,1.005,.945),.42);
lit=pow(max(lit,vec3(0.)),vec3(.95));
float fog=smoothstep(9.,18.,length(pos-vec3(0.,2.,6.)));lit=mix(lit,vec3(.20,.13,.16),fog*.20);
gl_FragColor=vec4(clamp(lit,0.,1.),1.);}`;
function compile(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
const prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const loc={};for(const a of ['p','n','c','m'])loc[a]=gl.getAttribLocation(prog,a);loc.vp=gl.getUniformLocation(prog,'vp');loc.bulbs=gl.getUniformLocation(prog,'bulbs[0]');loc.pulse=gl.getUniformLocation(prog,'pulse');
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.20,.12,.15,1);
const rgb=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
let verts=[];
function tri(a,b,c,col,m=0,normal=null){let color=Array.isArray(col)?col:rgb(col),n=normal||norm(cross(sub(b,a),sub(c,a)));for(const v of [a,b,c])verts.push(...v,...n,...color,m)}
function quad(a,b,c,d,col,m=0){tri(a,b,c,col,m);tri(a,c,d,col,m);}
function box(x,y,z,w,h,d,col,m=0,rot=0){const c=Math.cos(rot),s=Math.sin(rot),v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,q])=>[x+a*w/2*c-q*d/2*s,y+b*h/2,z+a*w/2*s+q*d/2*c]);for(const f of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]])quad(...f.map(i=>v[i]),col,m);}
function frustum(x,y,z,r1,r2,h,col,m=0,n=24){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,A=[x+r1*Math.cos(a),y,z+r1*Math.sin(a)],B=[x+r1*Math.cos(b),y,z+r1*Math.sin(b)],C=[x+r2*Math.cos(b),y+h,z+r2*Math.sin(b)],D=[x+r2*Math.cos(a),y+h,z+r2*Math.sin(a)];quad(A,D,C,B,col,m);tri([x,y+h,z],C,D,col,m,[0,1,0]);tri([x,y,z],A,B,col,m,[0,-1,0]);}}
function sphere(x,y,z,r,col,m=0,sy=1,sx=1,sz=1){const pt=(a,b)=>[x+r*sx*Math.cos(a)*Math.cos(b),y+r*sy*Math.sin(b),z+r*sz*Math.sin(a)*Math.cos(b)];for(let j=0;j<8;j++)for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8,c=-Math.PI/2+j*Math.PI/8,d=c+Math.PI/8;quad(pt(a,c),pt(a,d),pt(b,d),pt(b,c),col,m);}}
function disk(x,y,z,rx,rz,col,m=0){for(let i=0;i<32;i++){let a=i*Math.PI/16,b=(i+1)*Math.PI/16;tri([x,y,z],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],col,m,[0,1,0]);}}
const wood='#ba8158',dark='#603d32',cream='#f2d5ad',gold='#e4b86e',rose='#a45a69',red='#a5364e',forest='#38664f';
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const glowPoints=[],treeLights=[];
function room(){
  // Closed interior: ceiling and side walls extend behind the viewer.
  box(0,-.15,.1,12,.3,13,'#a77a57',1);
  for(let i=0;i<22;i++)for(let j=0;j<6;j++){let x=-5.75+i*.55,z=-5.3+j*2.05+(i%2)*.37;box(x,.007,z,.538,.034,2.02,['#bf8c64','#ae7955','#c9976c','#b7855c'][Math.floor(rnd()*4)],1);}
  box(0,2.8,-5.5,12,5.6,.24,'#a96773',2);box(-6,2.8,.15,.24,5.6,11.4,'#c99689',2);box(6,2.8,.15,.24,5.6,11.4,'#c99689',2);box(0,5.68,0,12,.16,11.5,'#d8b69a',2);
  for(let i=0;i<13;i++){let x=-5.65+i*.94;box(x,1.1,-5.33,.055,2.15,.04,'#cca48e');}
  for(let z=-5;z<5.5;z+=.94){box(-5.83,1.1,z,.04,2.15,.055,'#cba18a');box(5.83,1.1,z,.04,2.15,.055,'#cba18a');}
  for(const [y,h] of [[.15,.25],[1.17,.12],[5.4,.17]]){box(0,y,-5.29,12,h,.12,dark,1);box(-5.79,y,.15,.12,h,11.4,dark,1);box(5.79,y,.15,.12,h,11.4,dark,1);box(0,y+h/2,-5.19,12,.035,.06,gold);box(-5.71,y+h/2,.15,.06,.035,11.4,gold);box(5.71,y+h/2,.15,.06,.035,11.4,gold);}
  // Window, deep sill and panes.
  box(-2.65,3.32,-5.27,3.5,2.75,.17,dark,1);box(-2.65,3.32,-5.14,3.22,2.46,.10,'#203956',4);
  box(-2.65,3.32,-5.04,.08,2.48,.08,gold);box(-2.65,3.32,-5.04,3.22,.08,.08,gold);
  box(-2.65,1.92,-4.99,3.8,.12,.45,wood,1);box(-2.65,4.76,-5.01,3.85,.1,.15,gold);
  for(const x of [-4.45,-.85])for(let i=0;i<6;i++)box(x+(i-2.5)*.085,3.36,-4.94,.105,2.63,.14,i%2?'#8c3d52':'#ad5365',2);
  for(let i=0;i<22;i++){let x=-5.6+i*.52,y=5.14-.30*Math.abs(Math.sin(i*Math.PI/5));sphere(x,y,-5.08,.13,forest,0,.6,1.6,.55);sphere(x,y-.06,-4.93,.045,i%3?'#ffcd77':'#f7abb6',5);glowPoints.push([x,y-.06,-4.93,.10,i%3?0:1]);}
  // Tree and gifts.
  disk(-4.48,.036,-2.85,.93,.74,'#755443');
  frustum(-4.48,0,-2.85,.24,.19,.72,dark,1);
  for(let i=0;i<4;i++)frustum(-4.48,.52+i*.65,-2.85,1.02-i*.21,.02,1.34,['#2c5e43','#3c7454','#376b4c','#4b805c'][i],0,32);
  for(let i=0;i<30;i++){let a=i*2.4,y=.75+(i%4)*.65,r=.84-(i%4)*.18;let x=-4.48+Math.cos(a)*r,z=-2.85+Math.sin(a)*r; // small luminous bulbs hug the tree, distinct from larger ornaments
    const pink=i%3===0; sphere(x,y,z,.074,pink?'#f792a5':'#ffd480',4);glowPoints.push([x,y,z,.19,pink?1:0]);if(i<8)treeLights.push(x,y,z);}
  
  sphere(-4.48,3.84,-2.85,.14,'#ffe2a0',5);glowPoints.push([-4.48,3.84,-2.85,.31,0]);
  for(let i=0;i<3;i++){let x=-5.05+i*.65,z=-1.87+(i%2)*.21,h=.38+i*.09;box(x,h/2,z,.53,h,.56,[rose,cream,forest][i]);box(x,h/2,z,.09,h+.012,.57,gold);box(x,h+.02,z,.56,.035,.085,gold);}
  // Postal shelf, numbered mail pigeonholes and cabinet.
  for(const x of [2.1,5.25])box(x,2.18,-4.83,.18,4.35,.78,dark,1);
  for(let j=0;j<5;j++){let y=.36+j*.89;box(3.67,y,-4.83,3.28,.14,.82,wood,1);for(let i=0;i<5;i++){let x=2.46+i*.61;box(x,y+.41,-4.83,.075,.74,.65,dark,1);for(let k=0;k<3;k++)box(x+.26,y+.13+k*.085,-4.58,.42,.065,.39,[cream,'#e4b2b6',gold][(i+j+k)%3]);}}
  box(3.67,4.48,-4.83,3.4,.20,.9,wood,1);
  // Fireplace and mantel, built into the right wall.
  box(5.55,1.08,-2.55,.53,2.16,2.35,'#b98370',2);
  box(5.25,1.05,-2.55,.12,1.38,1.35,'#34252a');box(5.05,2.2,-2.55,.96,.20,2.65,wood,1);
  for(let i=0;i<3;i++){box(5.12,.25+i*.06,-2.85+i*.3,.35,.14,.5,dark,1);sphere(4.99,.47+i*.05,-2.85+i*.3,.16,'#ffa64f',5,1.8,.8,.8);}
  // Rich woven rug and writing desk.
  box(-.65,.052,.3,5.25,.055,3.5,'#793b59',3);box(-.65,.086,.3,5.05,.012,3.32,gold,3);box(-.65,.097,.3,4.94,.012,3.21,'#a75c70',3);
  for(const x of [-2.75,1.55])for(const z of [-.76,1.15]){disk(x,.108,z,.25,.22,'#71424c',3);box(x,.83,z,.23,1.57,.23,dark,1);box(x,.20,z,.29,.15,.29,wood,1);}
  box(-.6,1.66,.23,5.12,.15,2.46,wood,1);box(-.6,1.77,.23,5.22,.085,2.55,'#d29a71',1);
  box(-.6,1.33,1.39,4.8,.43,.18,dark,1);
  for(let i=0;i<3;i++){let x=-2.18+i*1.58;box(x,1.33,1.5,1.49,.31,.075,wood,1);sphere(x,1.34,1.56,.065,gold,0,1,1,.55);}
  // Small writing chair.
  box(-.6,.83,2.15,1.3,.18,.98,rose,3);for(const x of [-1.12,-.08])for(const z of [1.8,2.50])box(x,.39,z,.12,.75,.12,dark,1);
  box(-.6,1.35,2.56,1.24,.77,.12,dark,1);box(-.6,1.35,2.48,1.08,.62,.12,rose,3);
  // Lamp with fabric shade, paper bundles, pen and inkwell.
  disk(-2.15,1.824,-.40,.42,.38,'#ab7650');frustum(-2.15,1.82,-.4,.32,.29,.09,gold);frustum(-2.15,1.91,-.4,.05,.05,.65,gold);frustum(-2.15,2.52,-.4,.54,.26,.43,cream,4);
  for(let i=0;i<5;i++)box(1.35,1.85+i*.045,-.4,1.12,.038,.72,[cream,'#e9b4bd','#c78990'][i%3],0,.1);
  box(.94,1.86,.76,.065,.055,.65,'#693e47',0,-.38);frustum(.98,1.82,-.77,.15,.12,.22,'#44313d');frustum(.98,2.04,-.77,.13,.13,.07,gold);
  // Mailbox with a real recessed slot: no face overlapping the opening.
  const X=3.75,Z=.18;disk(X,.043,Z,1.09,.84,'#765047');box(X,.15,Z,2.10,.28,1.4,dark,1);
  box(X,1.02,Z,1.94,1.64,1.18,red);
  box(X,1.97,-.38,1.94,.29,.15,red);
  box(X-.88,1.97,Z,.18,.29,1.18,red);box(X+.88,1.97,Z,.18,.29,1.18,red);
  box(X,1.97,-.29,1.58,.22,.035,'#2d2028');
  box(X,2.23,Z,2.12,.34,1.31,red);box(X,2.41,Z,2.22,.10,1.43,gold);
  box(X,1.81,Z+.62,1.74,.055,.10,gold);
  box(X,1.13,Z+.60,.91,.67,.045,gold);box(X,1.13,Z+.63,.82,.58,.045,'#bf5264');
  sphere(X-.10,1.18,Z+.67,.11,cream,0,1,1,.35);sphere(X+.10,1.18,Z+.67,.11,cream,0,1,1,.35);tri([X-.19,1.19,Z+.72],[X, .94,Z+.72],[X+.19,1.19,Z+.72],cream,0,[0,0,1]);
}
room();
const staticData=new Float32Array(verts),staticBuf=gl.createBuffer(),dynamicBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);gl.bufferData(gl.ARRAY_BUFFER,staticData,gl.STATIC_DRAW);
const glowProg=gl.createProgram();
gl.attachShader(glowProg,compile(gl.VERTEX_SHADER,`attribute vec3 gp;attribute vec2 gs;uniform mat4 vp;uniform vec3 eye;uniform float px;uniform float tick;varying float tone;varying float flick;void main(){vec3 toward=normalize(eye-gp);vec4 q=vp*vec4(gp+toward*.10,1.);gl_Position=q;gl_PointSize=clamp(gs.x*px/max(1.,q.w),4.,80.);tone=gs.y;flick=.82+.18*sin(tick*2.0+gp.x*8.+gp.y*3.);}`));
gl.attachShader(glowProg,compile(gl.FRAGMENT_SHADER,`precision mediump float;varying float tone;varying float flick;void main(){vec2 uv=gl_PointCoord*2.-1.;float r=length(uv);float a=pow(max(0.,1.-r),2.)*.68*flick;vec3 c=mix(vec3(1.,.67,.23),vec3(1.,.33,.50),tone);gl_FragColor=vec4(c,a);}`));
gl.linkProgram(glowProg);if(!gl.getProgramParameter(glowProg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(glowProg));
const gp=gl.getAttribLocation(glowProg,'gp'),gs=gl.getAttribLocation(glowProg,'gs'),gvp=gl.getUniformLocation(glowProg,'vp'),geye=gl.getUniformLocation(glowProg,'eye'),gpx=gl.getUniformLocation(glowProg,'px'),gt=gl.getUniformLocation(glowProg,'tick'),gb=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,gb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(glowPoints.flat()),gl.STATIC_DRAW);
function drawGlow(vp,w,h,t,eye){gl.useProgram(glowProg);gl.bindBuffer(gl.ARRAY_BUFFER,gb);gl.enableVertexAttribArray(gp);gl.vertexAttribPointer(gp,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(gs);gl.vertexAttribPointer(gs,2,gl.FLOAT,false,20,12);gl.uniformMatrix4fv(gvp,false,vp);gl.uniform3fv(geye,eye);gl.uniform1f(gpx,Math.min(w,h)*1.8);gl.uniform1f(gt,t*.001);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,glowPoints.length);gl.depthMask(true);gl.disable(gl.BLEND);gl.disableVertexAttribArray(gp);gl.disableVertexAttribArray(gs);gl.useProgram(prog);}
function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const [key,n,offset] of [['p',3,0],['n',3,12],['c',3,24],['m',1,36]]){gl.enableVertexAttribArray(loc[key]);gl.vertexAttribPointer(loc[key],n,gl.FLOAT,false,40,offset);}}
function mul(a,b){const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[4*i+j]+=a[4*k+j]*b[4*i+k];return r;}
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1];}
const mix=(a,b,t)=>a+(b-a)*t, smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
let yaw=0,targetYaw=0,zoom=0,mode='room',act='',start=0,sent=false,sealed=false,color='#e8a8b7',seal='Corazón',eye=[0,3.35,7.4],center=[0,2.1,-.7];
const snow=Array.from({length:36},()=>[rnd(),rnd(),rnd()]);
function envelope(x,y,z,t,tilt=0,scale=1){
  let co=Math.cos(tilt),si=Math.sin(tilt),transform=p=>[x+p[0]*scale,y+(p[1]*co-p[2]*si)*scale,z+(p[1]*si+p[2]*co)*scale];
  const W=.76,H=.49,a=transform([-W,0,-H]),b=transform([-W,0,H]),c=transform([W,0,H]),d=transform([W,0,-H]);
  quad(a,b,c,d,color);quad(...[[-W,-.044,-H],[W,-.044,-H],[W,-.044,H],[-W,-.044,H]].map(transform),color);
  for(const [p,q] of [[[ -W,0,-H],[-W,0,H]],[[ W,0,H],[W,0,-H]],[[-W,0,H],[W,0,H]],[[W,0,-H],[-W,0,-H]]])quad(transform(p),transform([p[0],-.044,p[2]]),transform([q[0],-.044,q[2]]),transform(q),color);
  const fl=rgb(color).map(v=>Math.min(1,v*.89+.1));tri(transform([-W,.008,-H]),transform([W,.008,-H]),transform([0,.009,.23]),fl,0,[0,1,0]);
  if(sealed){let P=transform([0,.035,.19]);sphere(...P,.135,'#9e314a',0,.25,1,1);
    // Gold relief differentiates the three selected seal motifs.
    if(seal==='Copito de nieve'){for(let i=0;i<6;i++){let a=i*Math.PI/3;sphere(P[0]+.07*Math.cos(a),P[1]+.033,P[2]+.07*Math.sin(a),.023,gold,4,.35,1,1);}sphere(P[0],P[1]+.035,P[2],.027,gold,4,.35,1,1);}
    else if(seal==='Fresita'){sphere(P[0],P[1]+.03,P[2]+.02,.065,'#ffb8b7',4,.28,1,.8);sphere(P[0],P[1]+.04,P[2]-.045,.032,forest,4,.4,1.5,.6);}
    else {sphere(P[0]-.032,P[1]+.035,P[2]-.02,.04,gold,4,.3,1,1);sphere(P[0]+.032,P[1]+.035,P[2]-.02,.04,gold,4,.3,1,1);tri([P[0]-.07,P[1]+.049,P[2]-.005],[P[0],P[1]+.049,P[2]+.07],[P[0]+.07,P[1]+.049,P[2]-.005],gold,4,[0,1,0]);}
  }
}
function dynamic(time){
 verts=[];const u=(time-start)/1000;
 for(let i=0;i<snow.length;i++){const [a,b,c]=snow[i];let x=-4.22+a*3.14,y=2.12+((b+100-time*.00012*(.65+c))%1+1)%1*2.37;sphere(x,y,-5.065,.018+c*.014,'#d7e6ed',4);}
 let x=-.40,y=1.852,z=.38,tilt=0,scale=1;
 if(act==='seal'){mode='desk';if(u>.62)sealed=true;if(u<1.2){let p=1-Math.sin(Math.PI*Math.min(1,u/1.2));frustum(x,1.90+p*.75,z+.19,.17,.10,.24,gold);sphere(x,2.21+p*.75,z+.19,.12,dark);}else act='';}
 if(act==='send'){
   mode='mail';
   // Lift from the writing surface, pass in FRONT of the desk, align with the slot and slide in.
   // The envelope stays the same physical size, including its wax relief.
   const path=[[0,-.40,1.852,.38],[.64,-.40,2.29,1.97],[1.58,3.75,2.19,1.97],[2.05,3.75,1.96,1.47],[2.88,3.75,1.96,.23]];
   for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1];if(u<=b[0]||i===path.length-2){const k=smooth((u-a[0])/(b[0]-a[0]));x=mix(a[1],b[1],k);y=mix(a[2],b[2],k);z=mix(a[3],b[3],k);break;}}
   if(u>=2.88)sent=true; // trailing edge has cleared z=.77, not before.
   if(u>2.89&&u<3.65){for(let i=0;i<18;i++){let a=i*2.4,r=(u-2.89)*.9;sphere(3.75+Math.cos(a)*r,1.98+(i%5)*.087+(u-2.89)*.75,.87+Math.sin(a)*r,.027,'#ffe6a0',5);}}
   if(u>=3.65)act='';
 }

 if(!sent)envelope(x,y,z,u,tilt,scale);
 return new Float32Array(verts);
}
function event(d){color=d.color||color;seal=d.seal||seal;if(['reset','customize','sent','select'].includes(d.action)){const wasSend=act==='send'||mode==='mail';sent=d.action==='sent'||(d.action==='select'&&d.sent);sealed=false;act='';if(d.action==='customize'||d.action==='select')mode='desk';else if(d.action==='sent'&&wasSend)mode='mail';else mode='room';}else{act=d.action;start=performance.now();mode=act==='seal'?'desk':'mail';}}
window.addEventListener('postal19',e=>event(e.detail));event(window.postal19State());
$('left').onclick=()=>{mode='room';targetYaw=Math.max(-.35,targetYaw-.16)};
$('right').onclick=()=>{mode='room';targetYaw=Math.min(.35,targetYaw+.16)};
$('center').onclick=()=>{mode='room';targetYaw=0;zoom=0};
let drag=null;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,s:e.clientX};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag&&Math.abs(e.clientX-drag.s)>4){mode='room';targetYaw=Math.max(-.35,Math.min(.35,targetYaw+(e.clientX-drag.x)*.002));drag.x=e.clientX;}});
canvas.addEventListener('pointerup',e=>{if(drag&&Math.abs(e.clientX-drag.s)<5&&Math.abs(e.clientY-drag.y)<7&&!act){mode=mode==='desk'?'room':'desk';}drag=null;});canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();mode='room';zoom=Math.max(0,Math.min(1,zoom-e.deltaY*.002));},{passive:false});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});canvas.addEventListener('webglcontextrestored',()=>location.reload());
let initialized=false;function frame(t){if(gl.isContextLost())return;try{
 const w=Math.max(1,Math.round(host.clientWidth*Math.min(devicePixelRatio,1.5))),h=Math.max(1,Math.round(host.clientHeight*Math.min(devicePixelRatio,1.5)));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);
 yaw=mix(yaw,targetYaw,.09);const a=w/h;let dest,focus;
 if(mode==='desk'){dest=[-.3,3.8,3.55];focus=[-.48,1.77,.2];}
 else if(mode==='mail'){dest=[3.6,2.95,5.15];focus=[3.0,1.93,.65];}
 else{dest=[Math.sin(yaw)*4.3,3.15,7.35-zoom*1.25];focus=[Math.sin(yaw)*1.4,2.12,-.9];}
 for(let i=0;i<3;i++){eye[i]=mix(eye[i],dest[i],.065);center[i]=mix(center[i],focus[i],.065);}
 const f=1/Math.tan((a<1.05?66:51)*Math.PI/360),near=.1,far=60,proj=[f/a,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0];
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const vp=mul(proj,look(eye,center));gl.useProgram(prog);gl.uniformMatrix4fv(loc.vp,false,vp);gl.uniform3fv(loc.bulbs,new Float32Array(treeLights));gl.uniform1f(loc.pulse,.92+.08*Math.sin(t*.0014));bind(staticBuf);gl.drawArrays(gl.TRIANGLES,0,staticData.length/10);
 const d=dynamic(t);gl.bindBuffer(gl.ARRAY_BUFFER,dynamicBuf);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);bind(dynamicBuf);gl.drawArrays(gl.TRIANGLES,0,d.length/10);drawGlow(vp,w,h,t,eye);
 if(!initialized){initialized=true;$('loading').hidden=true;canvas.dataset.ready='true';}requestAnimationFrame(frame);
 }catch(e){console.error(e);fallback();}}
requestAnimationFrame(frame);
}catch(e){console.error(e);fallback();}
})();
