/* Train 20, local depth-tested WebGL renderer. */
(()=>{'use strict';
const host=document.getElementById('world'),canvas=document.createElement('canvas');host.prepend(canvas);canvas.setAttribute('aria-label','Tren navideño tridimensional');const loading=document.getElementById('loading');
function fallback(){canvas.hidden=true;loading.textContent='El 3D no está disponible. Puedes continuar el viaje y leer todos los recuerdos desde el panel.';loading.hidden=false;loading.style.inset='auto 12px 80px';loading.style.padding='15px';loading.style.background='#17232be8';}
try{
const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL unavailable');
const vertex=`attribute vec3 p,n,c;attribute float m;uniform mat4 vp;uniform vec3 offset;varying vec3 pos,norm,col;varying float mat;void main(){pos=p+offset;norm=n;col=c;mat=m;gl_Position=vp*vec4(pos,1.);}`;
const fragment=`precision mediump float;varying vec3 pos,norm,col;varying float mat;uniform vec3 eye;uniform float inside;uniform vec3 fogColor;uniform float tick;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 N=normalize(norm),base=col;float grain=1.;if(mat>.5&&mat<1.5)grain=.93+.055*sin(pos.z*26.+sin(pos.x*3.)*2.)+.018*hash(floor(pos.xz*47.));if(mat>1.5&&mat<2.5)grain=.94+.035*sin(pos.x*60.)*sin(pos.z*60.);
float diffuse=max(0.,dot(N,normalize(vec3(-.4,.8,.5))));vec3 lit=base*grain*(vec3(.48,.54,.68)+.45*diffuse);
if(inside>.5&&abs(pos.x)<2.6&&abs(pos.z)<7.7){lit=base*grain*(vec3(.62,.50,.42)+.35*diffuse);for(int i=0;i<4;i++){vec3 l=vec3(0.,3.35,-5.4+3.6*float(i))-pos;float atten=1./(1.+.55*dot(l,l));lit+=base*vec3(1.0,.73,.38)*atten*(.25+.85*max(0.,dot(N,normalize(l))));}}
if(mat>3.5)lit=base*(1.15+.10*sin(tick*1.6+pos.z));float fog=smoothstep(19.,67.,distance(pos,eye));lit=mix(lit,fogColor,fog);gl_FragColor=vec4(clamp(pow(max(lit,vec3(0.)),vec3(.91)),0.,1.),1.);}`;
function compile(t,s){let a=gl.createShader(t);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a;}
const prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);const loc={};for(const a of ['p','n','c','m'])loc[a]=gl.getAttribLocation(prog,a);for(const a of ['vp','offset','eye','inside','fogColor','tick'])loc[a]=gl.getUniformLocation(prog,a);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
const rgb=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
let verts=[];
function tri(a,b,c,col,m=0,normal=null){let color=Array.isArray(col)?col:rgb(col),n=normal||norm(cross(sub(b,a),sub(c,a)));for(const v of [a,b,c])verts.push(...v,...n,...color,m)}
function quad(a,b,c,d,col,m=0){tri(a,b,c,col,m);tri(a,c,d,col,m);}
function box(x,y,z,w,h,d,col,m=0,rot=0){const c=Math.cos(rot),s=Math.sin(rot),v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,q])=>[x+a*w/2*c-q*d/2*s,y+b*h/2,z+a*w/2*s+q*d/2*c]);for(const f of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]])quad(...f.map(i=>v[i]),col,m);}
function frustum(x,y,z,r1,r2,h,col,m=0,n=24){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,A=[x+r1*Math.cos(a),y,z+r1*Math.sin(a)],B=[x+r1*Math.cos(b),y,z+r1*Math.sin(b)],C=[x+r2*Math.cos(b),y+h,z+r2*Math.sin(b)],D=[x+r2*Math.cos(a),y+h,z+r2*Math.sin(a)];quad(A,D,C,B,col,m);tri([x,y+h,z],C,D,col,m,[0,1,0]);tri([x,y,z],A,B,col,m,[0,-1,0]);}}
function sphere(x,y,z,r,col,m=0,sy=1,sx=1,sz=1){const pt=(a,b)=>[x+r*sx*Math.cos(a)*Math.cos(b),y+r*sy*Math.sin(b),z+r*sz*Math.sin(a)*Math.cos(b)];for(let j=0;j<8;j++)for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8,c=-Math.PI/2+j*Math.PI/8,d=c+Math.PI/8;quad(pt(a,c),pt(a,d),pt(b,d),pt(b,c),col,m);}}
function disk(x,y,z,rx,rz,col,m=0){for(let i=0;i<32;i++){let a=i*Math.PI/16,b=(i+1)*Math.PI/16;tri([x,y,z],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],col,m,[0,1,0]);}}
function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const [key,n,offset] of [['p',3,0],['n',3,12],['c',3,24],['m',1,36]]){gl.enableVertexAttribArray(loc[key]);gl.vertexAttribPointer(loc[key],n,gl.FLOAT,false,40,offset);}}
function mul(a,b){const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[4*i+j]+=a[4*k+j]*b[4*i+k];return r;}
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1];}
const wood='#a46d44',dark='#58352f',gold='#d7ac65',cream='#e1bc8a',red='#873d4e',green='#355b50',snow='#e3eaf0';
let seed=20;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function mesh(fn){verts=[];fn();const a=new Float32Array(verts),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return {b,n:a.length/10};}
function pine(x,z,h=3){frustum(x,0,z,.14,.09,h*.84,dark,1,8);for(let i=0;i<4;i++){let y=h*(.19+i*.16),r=h*(.30-i*.055);frustum(x,y,z,r,.035,h*.44,green,0,10);frustum(x,y+h*.11,z,r*.82,.018,h*.34,snow,0,10);}}
function light(x,y,z){box(x,y,z,.18,.35,.18,gold);box(x,y-.10,z,.28,.27,.28,'#ffd591',4);box(x,y-.26,z,.34,.065,.34,dark);}
function framed(x,y,z,w,h,col){box(x,y,z,w,h,.09,gold);box(x,y,z+.052,w-.11,h-.11,.04,dark);box(x,y,z+.079,w-.21,h-.21,.035,col);}
function bench(x,z,face){box(x,.84,z,1.35,.25,.95,red,2);box(x,1.30,z+face*.44,1.35,.88,.20,red,2);box(x,1.78,z+face*.44,1.38,.075,.25,gold);for(let a of [-1,1]){box(x+a*.57,.42,z,.11,.83,.68,dark,1);box(x+a*.70,1.13,z,.12,.12,.86,wood,1);box(x+a*.70,.96,z-.26,.09,.36,.09,gold);}}
function table(x,z){box(x,1.06,z,1.28,.1,.84,wood,1);box(x,.53,z,.14,1.,.14,dark);box(x,.09,z,.72,.11,.50,dark);box(x,1.123,z,.70,.025,.45,'#d8ad85',2);for(let a of [-1,1]){frustum(x+a*.25,1.14,z,.10,.12,.19,'#f7e8d6',0,12);frustum(x+a*.25,1.33,z,.10,.10,.014,'#58372e',0,12);sphere(x+a*.38,1.23,z,.054,'#eddcc3',0,1.25,.55,.65);}sphere(x,1.2,z,.08,'#cf596b');}
function wreath(x,y,z){for(let i=0;i<18;i++){let a=i*Math.PI/9;let px=x+Math.cos(a)*.34,py=y+Math.sin(a)*.34;sphere(px,py,z,.14,i%3===0?'#426a53':'#2d5944',0,1,.9,.6);if(i%3===0)sphere(px,py,z+.08,.044,'#cb5062',4);}sphere(x-.12,y-.32,z+.1,.10,red,0,.55,1.35,.45);sphere(x+.12,y-.32,z+.1,.10,red,0,.55,1.35,.45);}
const carriage=mesh(()=>{
 box(0,-.13,0,4.6,.26,15.2,wood,1);for(let i=-14;i<=14;i++){box(0,.008,i*.52,4.56,.017,.015,'#694739');}
 box(0,.022,0,1.11,.035,14.45,'#763a49',2);for(let side of [-1,1]){box(side*.49,.047,0,.035,.018,14.45,gold);box(side*2.235,.63,0,.22,1.26,15.2,dark,1);box(side*2.235,3.42,0,.23,.85,15.2,dark,1);box(side*2.09,1.24,0,.07,.09,15.15,gold);box(side*2.09,2.99,0,.07,.11,15.15,gold);for(let i=0;i<5;i++){let z=-6+i*3;box(side*2.23,2.08,z-1.5,.23,1.78,.48,dark,1);box(side*2.12,2.12,z,.13,1.73,.08,gold);for(let n of [-1,1]){box(side*2.1,2.09,z+n*1.26,.12,1.77,.16,red,2);box(side*2.09,2.63,z+n*1.19,.12,.10,.28,gold);box(side*2.07,2.97,z+n*.64,.14,.14,1.31,red,2);}if(i<4){bench(side*1.27,z+.91,1);bench(side*1.27,z-.91,-1);table(side*1.27,z);}}}
 // Curved ceiling panels, gold ribs and ceiling lamps
 for(let i=0;i<14;i++){let a=(i/14)*Math.PI,b=((i+1)/14)*Math.PI;quad([2.36*Math.cos(a),3.50+.64*Math.sin(a),-7.6],[2.36*Math.cos(b),3.50+.64*Math.sin(b),-7.6],[2.36*Math.cos(b),3.50+.64*Math.sin(b),7.6],[2.36*Math.cos(a),3.50+.64*Math.sin(a),7.6],cream,1);}
 for(let z=-6;z<=6;z+=3){box(0,3.71,z,.76,.065,.27,gold);sphere(0,3.54,z,.19,'#ffe2a3',4,.65,1,1);for(let side of [-1,1]){for(let k=0;k<19;k++){let p=z-1.5+k*.16,y=3.25-.23*Math.sin(k*Math.PI/18);sphere(side*2.04,y,p,.075,green);if(k%3===0)sphere(side*1.98,y-.06,p,.038,k%2?'#f8be72':'#db6274',4);}}}
 for(let z of [-7.54,7.54]){box(-1.65,1.9,z,1.36,3.8,.18,dark,1);box(1.65,1.9,z,1.36,3.8,.18,dark,1);box(0,3.36,z,2.0,.85,.18,dark,1);box(0,1.46,z,1.46,2.92,.20,wood,1);box(0,2.03,z+(z<0?.125:-.125),.90,.95,.06,'#253e47');box(0,2.03,z+(z<0?.16:-.16),.045,.95,.07,gold);sphere(.53,1.32,z+(z<0?.19:-.19),.07,gold);wreath(0,2.78,z+(z<0?.25:-.25));}
 // A real little Christmas tree in the observation end of the carriage
 box(-1.42,.16,-6.35,.65,.32,.65,'#73434b');frustum(-1.42,.30,-6.35,.13,.1,1.82,dark);for(let k=0;k<4;k++)frustum(-1.42,.44+k*.39,-6.35,.78-k*.15,.04,.84,green,0,18);for(let k=0;k<25;k++){let q=k*2.399,y=.69+(k%5)*.29,r=.59-(k%5)*.09;sphere(-1.42+Math.cos(q)*r,y,-6.35+Math.sin(q)*r,.053,k%3?'#f5cd79':'#e86b7c',4);}sphere(-1.42,2.49,-6.35,.11,'#ffdb83',4);
 box(1.44,.47,-6.37,1.15,.84,.83,wood,1);box(1.44,.94,-6.37,1.17,.085,.88,gold);for(let i=0;i<3;i++){box(1.12+i*.33,1.12,-6.37,.25,.29,.28,i===1?green:red);box(1.12+i*.33,1.124,-6.37,.05,.30,.29,gold);}
 });
const exterior=mesh(()=>{ // carriage body + locomotive, made of true 3D geometry
 box(0,.68,0,4.65,.36,15.2,'#292b31');box(0,1.10,0,4.55,.66,15.15,red,1);
 for(let s of [-1,1]){box(s*2.32,1.24,0,.045,.09,15.2,gold);box(s*2.32,.78,0,.05,.10,15.2,gold);for(let k=0;k<6;k++){let z=-6+k*2.4;sphere(s*1.82,.27,z,.48,'#252b31',0,1,.36,1);sphere(s*2.0,.27,z,.27,gold,0,1,.29,1);}}
 box(0,.84,-11.0,4.25,.48,6.8,'#30323a');box(0,1.48,-9,3.75,1.2,2.4,red);box(0,2.65,-9,3.75,1.1,2.4,red);box(0,3.28,-9,4.05,.29,2.67,dark);for(let side of [-1,1])box(side*1.89,2.63,-9,.06,.75,1.25,'#f5c17d',4);
 // long boiler laid along z from circular tube segments
 for(let j=0;j<7;j++){let z=-10.5-j*.52;for(let i=0;i<24;i++){let a=i*Math.PI/12,b=(i+1)*Math.PI/12;quad([1.28*Math.cos(a),2.02+1.28*Math.sin(a),z],[1.28*Math.cos(b),2.02+1.28*Math.sin(b),z],[1.28*Math.cos(b),2.02+1.28*Math.sin(b),z-.53],[1.28*Math.cos(a),2.02+1.28*Math.sin(a),z-.53],j%3===0?'#b89b66':'#35424a');}}
 frustum(0,2.83,-13,.33,.43,1.22,'#3b3435',0,20);frustum(0,4.04,-13,.53,.44,.20,gold);sphere(0,2.23,-14.14,.44,'#ffde9a',4,1,1,.35);for(let side of [-1,1])for(let j=0;j<3;j++){sphere(side*1.65,.42,-10.0-j*1.48,.69,'#32343c',0,1,.38,1);sphere(side*1.90,.42,-10.0-j*1.48,.38,red,0,1,.28,1);}
 });
const landscape=mesh(()=>{box(0,-.52,0,100,.60,40,snow);for(let x of [-1.6,1.6]){box(x,-.12,0,.11,.12,40,'#77797f');}for(let i=-20;i<20;i++)box(0,-.23,i,4.15,.15,.25,dark,1);
 for(let i=0;i<48;i++){let side=i%2?1:-1,x=side*(5+rand()*21),z=-19+rand()*38;pine(x,z,2.3+rand()*4.5);}
 for(let i=0;i<7;i++){let x=(i%2?1:-1)*(22+rand()*20),z=rand()*40-20;frustum(x,-.2,z,7+rand()*5,0,7+rand()*8,'#a4b5c5',0,5);}
});
function cabin(x,z,kind){box(x,1.05,z,3.4,2.1,2.6,kind?'#8f4c57':'#6f5147',1);for(let i=0;i<2;i++){let z1=z-1.5,z2=z+1.5;let sign=i?1:-1;quad([x,3.16,z1],[x+sign*1.95,2.03,z1],[x+sign*1.95,2.03,z2],[x,3.16,z2],snow);}
 for(let z1 of [z-1.32,z+1.32])tri([x-1.7,2.1,z1],[x+1.7,2.1,z1],[x,3.06,z1],dark);
 for(let side of [-1,1]){box(x+side*.83,1.42,z+1.32,.61,.65,.06,'#ffe1a3',4);box(x+side*.83,1.42,z+1.37,.055,.65,.03,dark);}
 box(x, .65,z+1.34,.64,1.3,.07,dark,1);box(x+.9,2.84,z-.35,.35,.95,.4,red,1);}
const station=mesh(()=>{box(5,.03,-1,4.4,.60,22,'#997b6a',1);box(3.02,.35,-1,.15,.085,22,gold);for(let z=-10;z<=9;z+=4){box(6.6,1.82,z,.19,3.55,.19,dark);light(6.6,3.62,z);}
 box(6.6,3.87,-1,3.5,.19,22.1,green);box(6.6,4.04,-1,3.6,.15,22.1,snow);for(let z=-9;z<10;z+=6){box(6.1,.63,z,1.5,.14,.57,wood,1);box(6.1,1.05,z-.29,1.5,.5,.10,wood,1);for(let q of [-1,1])box(6.1+q*.57,.32,z,.12,.65,.18,dark);}
 for(let i=0;i<4;i++)cabin(10.1+i%2*4.2,-8+i*5,i%2);pine(9,4,5.5);for(let i=0;i<18;i++){let a=i*2.4,r=1.1-(i%5)*.15; sphere(9+Math.cos(a)*r,1.5+(i%5)*.63,4+Math.sin(a)*r,.10,'#f8c573',4);}
 });
const village=mesh(()=>{for(let i=0;i<8;i++)cabin(7+(i%2)*4,-17+i*5,i%2);for(let i=0;i<5;i++){box(5.7,1.2,-15+i*8,.14,2.4,.14,dark);light(5.7,2.55,-15+i*8);}});
const lake=mesh(()=>{box(13,-.18,0,15,.12,39,'#546f91');for(let i=0;i<20;i++){let x=6+rand()*14,z=(rand()-.5)*39;box(x,-.11,z,.035,.015,.5+rand()*3,'#9eb3ca');}for(let i=0;i<8;i++)pine(22,-16+i*4,3+rand()*2);});
const finalScene=mesh(()=>{for(let i=0;i<6;i++)cabin(7+i%2*5,-10+i*5,1);for(let i=0;i<9;i++){let z=-16+i*4;box(5,1.6,z,.12,3.2,.12,dark);light(5,3.31,z);}for(let i=0;i<12;i++){let a=i*Math.PI/6;sphere(9+Math.cos(a)*1.6,4.5+Math.sin(a)*1.6,-4,.12,'#ffcf79',4);}});
let state=window.train20State(),eye=[-13,5,-18],target=[0,1.5,-5],drag=null,yaw=0;canvas.addEventListener('pointerdown',e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(drag!==null){yaw=Math.max(-.46,Math.min(.46,yaw+(e.clientX-drag)*.003));drag=e.clientX}});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);window.addEventListener('train20view',()=>{yaw=0});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
const skies=[[.105,.16,.25],[.14,.19,.34],[.17,.13,.26],[.25,.17,.28]];
let last=0,offset=0,ready=false,lastPlatform=true;
function draw(m,vp,off=[0,0,0]){bind(m.b);gl.uniformMatrix4fv(loc.vp,false,vp);gl.uniform3fv(loc.offset,off);gl.drawArrays(gl.TRIANGLES,0,m.n);}
function frame(t){if(gl.isContextLost())return;try{state=window.train20State();let dt=Math.min(.05,(t-last)/1000||0);last=t;const platform=state.stage==='platform';let ratio=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.round(host.clientWidth*ratio)),h=Math.max(1,Math.round(host.clientHeight*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);let e,c;
 if(platform){e=[-13+Math.sin(yaw)*3,5.0,-18+Math.cos(yaw)*1.4];c=[0,1.55,-5.0];}else if(state.view==='window'){e=[.52,1.93,3];c=[4,2.06,2.7+yaw*3];}else if(state.view==='left'){e=[.08,2.00,4.1];c=[-3,1.8,1+yaw*4];}else if(state.view==='right'){e=[-.08,2,4.1];c=[3,1.8,1+yaw*4];}else if(state.view==='final'){e=[0,2.05,0];c=[1.15,1.55,-6.2];}else{e=[0,2.15,6.9];c=[Math.sin(yaw)*3,1.75,-4.9];}
 if(state.stage==='travel')offset=(offset+dt*8)%40;
 let f=lastPlatform!==platform?1:1-Math.exp(-dt*5);lastPlatform=platform;for(let i=0;i<3;i++){eye[i]+=(e[i]-eye[i])*f;target[i]+=(c[i]-target[i])*f;}const ar=w/h,zoom=1/Math.tan((ar<1.15?76:61)*Math.PI/360),near=.055,far=100,proj=[zoom/ar,0,0,0,0,zoom,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0],vp=mul(proj,look(eye,target)),sky=skies[state.current]||skies[0];gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3fv(loc.eye,eye);gl.uniform3fv(loc.fogColor,sky);gl.uniform1f(loc.inside,platform?0:1);gl.uniform1f(loc.tick,t*.001);
 for(let i=-1;i<=1;i++)draw(landscape,vp,[0,0,i*40+(platform?0:offset)]);
 if(platform){draw(station,vp);draw(exterior,vp);}
 else if(state.stage==='travel'){const m=state.current===1?lake:state.current===2?village:state.current===3?finalScene:null;if(m)for(let i=-1;i<=1;i++)draw(m,vp,[0,0,i*40+offset]);}
 else{draw(state.current===3?finalScene:state.current===2?village:state.current===1?lake:station,vp,[0,0,0]);}
 draw(carriage,vp);
 if(!ready){ready=true;loading.hidden=true;canvas.dataset.ready='true';}
 requestAnimationFrame(frame);}catch(e){console.error(e);fallback();}}
requestAnimationFrame(frame);
}catch(e){console.error(e);fallback();}
})();
