/* AM 4.4.67 — diorama tridimensional local, sin dependencias externas. */
(()=>{'use strict';
const $=id=>document.getElementById(id),stage=$('memory-tree-stage'),svg=$('ornament-tree'),dialog=$('tree-memory-dialog'),content=$('tree-memory-content');
const fallback=window.memoryTree,oldHandlers=Object.fromEntries(['tree-left','tree-right','tree-collection','tree-memory-close'].map(id=>[id,$(id).onclick])),canvas=document.createElement('canvas');canvas.className='memory-tree-canvas';canvas.setAttribute('aria-label','Arbolito en 3D. Arrastra para girar y toca un adorno.');canvas.tabIndex=0;stage.prepend(canvas);
const gl=canvas.getContext('webgl',{alpha:false,antialias:!matchMedia('(pointer:coarse)').matches,depth:true,powerPreference:'low-power'});if(!gl){canvas.remove();return;}
const mobile=matchMedia('(max-width:760px), (pointer:coarse)').matches,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=`attribute vec3 p,n,c;attribute float m;uniform mat4 vp;uniform float angle,rot;uniform mediump float t;varying vec3 P,N,C;varying float M;void main(){vec3 a=p,b=n;if(m>2.5&&m<3.5){float h=max(0.,a.y-.65);a.x+=sin(t*4.5+a.y*9.)*h*.065;a.y=.65+(a.y-.65)*(1.+.075*sin(t*5.+a.x*7.));}if(m>5.5&&m<6.5){float cy=2.20+floor((a.y-2.20)/.08+.5)*.08;a.y+=2.20+mod(cy-2.20-t*.16,2.20)-cy;}float s=sin(angle*rot),q=cos(angle*rot);a=vec3(q*a.x+s*a.z,a.y,-s*a.x+q*a.z);b=vec3(q*b.x+s*b.z,b.y,-s*b.x+q*b.z);a.x-=rot*.55;P=a;N=b;C=c;M=m;gl_Position=vp*vec4(a,1.);}`;
const F=`precision mediump float;varying vec3 P,N,C;varying float M;uniform float t,litTree;uniform vec3 eye;void main(){vec3 n=normalize(N),v=normalize(eye-P),L=normalize(vec3(-.65,.9,.65));float d=max(0.,dot(n,L)),fill=max(0.,dot(n,normalize(vec3(.7,.5,-.7))));vec3 color=C*(.53+.42*d+.13*fill);vec3 fire=vec3(2.38,.9,-1.75)-P;float f=1./(1.+dot(fire,fire)*.85);color+=C*vec3(.72,.31,.065)*f*(.85+.15*sin(t*5.));if(litTree>.5&&P.y>.65&&P.y<5.1&&abs(P.x+.55)<1.8&&abs(P.z)<1.8){float l=pow(max(0.,sin(P.y*13.+atan(P.z,P.x+.55)*2.)),16.);color+=C*vec3(.19,.135,.035)*l*(.8+.2*sin(t*2.+P.y));}if(M>.5&&M<1.5){float grain=.94+.055*sin(P.z*47.+sin(P.x*11.));color*=grain;float shadow=exp(-dot(P.xz-vec2(-.55,0.),P.xz-vec2(-.55,0.))*1.3);color*=1.-.29*shadow;}if(M>1.5&&M<2.5){float spec=pow(max(0.,dot(n,normalize(L+v))),24.);color+=vec3(.95,.75,.52)*spec*.55;}if(M>2.5&&M<3.5)color=C*(1.1+.12*sin(t*6.+P.y*9.));if(M>3.5&&M<4.5)color=C*(1.1+.20*sin(t*2.1+P.y*4.+P.x*3.));if(M>4.5&&M<5.5)color=C*.8;if(M>5.5&&M<6.5)color=C*.95;gl_FragColor=vec4(clamp(pow(max(color,vec3(0.)),vec3(.9)),0.,1.),1.);}`;
let prog,loc={};function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
try{prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,V));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,F));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);for(const k of ['p','n','c','m'])loc[k]=gl.getAttribLocation(prog,k);for(const k of ['vp','angle','rot','t','eye','litTree'])loc[k]=gl.getUniformLocation(prog,k);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);}catch(e){console.error(e);canvas.remove();return;}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
let verts=[],transform=null;
function tri(a,b,c,col,m=0,ns=null){let C=typeof col==='string'?rgb(col):col,N=ns||[norm(cross(sub(b,a),sub(c,a)))];for(const [i,v] of [a,b,c].entries()){let n=N.length===3?N[i]:N[0],p=v;if(transform){const [x,y,z,t]=transform,s=Math.sin(t),q=Math.cos(t);p=[x+v[0]*q+v[2]*s,y+v[1],z-v[0]*s+v[2]*q];n=[n[0]*q+n[2]*s,n[1],-n[0]*s+n[2]*q];}verts.push(...p,...n,...C,m);}}
function quad(a,b,c,d,col,m=0){tri(a,b,c,col,m);tri(a,c,d,col,m);}
function box(x,y,z,w,h,d,col,m=0){const a=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([i,j,k])=>[x+i*w/2,y+j*h/2,z+k*d/2]);for(const f of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]])quad(...f.map(i=>a[i]),col,m);}
function ell(x,y,z,rx,ry,rz,col,m=0,n=mobile?10:14,lat=mobile?6:8){const p=(u,v)=>{const q=[Math.cos(u)*Math.cos(v),Math.sin(v),Math.sin(u)*Math.cos(v)];return [[x+rx*q[0],y+ry*q[1],z+rz*q[2]],norm([q[0]/rx,q[1]/ry,q[2]/rz])];};for(let i=0;i<lat;i++)for(let j=0;j<n;j++){const u=j*2*Math.PI/n,v=-Math.PI/2+i*Math.PI/lat,U=(j+1)*2*Math.PI/n,W=-Math.PI/2+(i+1)*Math.PI/lat;let [a,b,c,d]=[p(u,v),p(u,W),p(U,W),p(U,v)];tri(a[0],b[0],c[0],col,m,[a[1],b[1],c[1]]);tri(a[0],c[0],d[0],col,m,[a[1],c[1],d[1]]);}}
function cylinder(x,y,z,r1,r2,h,col,m=0,n=16){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,p=[x+r1*Math.cos(a),y,z+r1*Math.sin(a)],q=[x+r1*Math.cos(b),y,z+r1*Math.sin(b)],r=[x+r2*Math.cos(b),y+h,z+r2*Math.sin(b)],s=[x+r2*Math.cos(a),y+h,z+r2*Math.sin(a)],na=norm([Math.cos(a),(r1-r2)/h,Math.sin(a)]),nb=norm([Math.cos(b),(r1-r2)/h,Math.sin(b)]);tri(p,s,r,col,m,[na,na,nb]);tri(p,r,q,col,m,[na,nb,nb]);tri([x,y,z],p,q,col,m,[[0,-1,0]]);tri([x,y+h,z],r,s,col,m,[[0,1,0]]);}}
function starShape(x,y,z,r,col,m=2){let pts=[];for(let i=0;i<10;i++){let t=Math.PI/2+i*Math.PI/5,R=i%2?r*.45:r;pts.push([x+R*Math.cos(t),y+R*Math.sin(t),z]);}for(let i=0;i<10;i++){let a=pts[i],b=pts[(i+1)%10];tri([x,y,z+.055],a,b,col,m,[[0,0,1]]);tri([x,y,z-.055],b,a,col,m,[[0,0,-1]]);}}
function heart(x,y,z,col){ell(x-.065,y+.035,z,.09,.09,.045,col,2,10,6);ell(x+.065,y+.035,z,.09,.09,.045,col,2,10,6);tri([x-.15,y+.035,z+.02],[x+.15,y+.035,z+.02],[x,y-.15,z+.02],col,2,[[0,0,1]]);}
function mesh(fn){verts=[];fn();let a=new Float32Array(verts),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return {b,n:a.length/10};}
const wood='#9e6349',gold='#e4b85c',cream='#eed4a7',red='#aa4557',green='#367d60',dark='#4b3034',snow='#dbe7ed';
const room=mesh(()=>{
 box(0,-.14,0,10,.25,8,'#a67558',1);
 for(let i=-5;i<=5;i++)box(i*.9,-.005,0,.018,.008,8,'#865442');
 box(0,4,-3.05,10,8,.22,'#b79281');box(-4.65,4,0,.22,8,6.2,'#9b776a');
 box(0,.55,-2.88,10,1.1,.17,'#865849',1);box(0,1.15,-2.76,10,.09,.18,wood);box(0,.12,-2.75,10,.13,.12,dark);
 for(let x=-4.5;x<5;x+=.72)box(x,.57,-2.77,.035,.95,.05,'#714a41');
 // Window, snow behind glass, pale wooden frame and curtains.
 box(-2.7,3.31,-2.85,2.4,2.68,.14,'#60443e');box(-2.7,3.31,-2.74,2.16,2.44,.11,'#263c58',5);
 ell(-3.16,4.05,-2.65,.27,.27,.028,'#ffe4b1',4);
 for(let i=0;i<4;i++){let x=-3.52+i*.53;ell(x,2.18,-2.59,.53,.24,.045,'#b4cbdd',5);cylinder(x,2.22,-2.54,.24,.01,.78,'#59798b',5,8);}
 for(let x of [-3.82,-2.7,-1.58])box(x,3.31,-2.49,.085,2.55,.13,cream);for(let y of [2.07,3.31,4.55])box(-2.7,y,-2.48,2.32,.085,.13,cream);
 box(-2.7,4.68,-2.42,2.72,.09,.13,gold);
 for(let side of [-1,1])for(let j=0;j<5;j++){let x=-2.7+side*(1.02+j*.105);ell(x,3.37,-2.39,.115,1.30,.10,j%2?'#a34f60':'#b86670');}
 // Bricks and a recessed fireplace, with rounded mantel.
 box(2.57,1.12,-2.35,2.12,2.24,.54,'#986459');box(2.57,.91,-2.02,1.37,1.45,.15,'#342631');
 for(let j=0;j<5;j++){for(let i=0;i<4;i++){let x=1.57+i*.56+(j%2)*.04,y=.23+j*.42;if(x>1.86&&x<3.29&&y<1.65)continue;box(x,y,-2.02,.48,.34,.11,j%2?'#ad7866':'#bf8c75');}}
 box(2.57,2.24,-2.25,2.32,.19,.84,cream);box(2.57,.13,-1.72,2.30,.22,.80,'#a98471');box(2.57,.37,-1.88,1.11,.14,.28,dark);
 // Wreath above mantel, candles and books.
 for(let i=0;i<18;i++){let a=i*Math.PI/9;ell(2.57+.44*Math.cos(a),3.55+.44*Math.sin(a),-2.61,.17,.17,.10,i%2?'#3b7554':'#29604a');if(i%3===0)ell(2.57+.43*Math.cos(a),3.55+.43*Math.sin(a),-2.49,.06,.06,.06,red,2);}
 heart(2.57,3.1,-2.47,red);
 for(let i=0;i<3;i++){box(1.74+i*.16,2.45,-2.27,.11,.30,.16, ['#b86169','#68836b',cream][i]);}
 for(let i=0;i<2;i++){cylinder(3.15+i*.28,2.34,-2.25,.07,.07,.22+i*.07,cream);ell(3.15+i*.28,2.61+i*.07,-2.25,.045,.09,.045,'#ffd580',4);}
 // Soft oval rug and woven inner border.
 ell(-.55,.015,0,2.67,.035,1.92,'#7e3d50',0,36,4);ell(-.55,.043,0,2.48,.021,1.73,'#ba7b80',0,36,4);ell(-.55,.061,0,2.27,.015,1.54,'#8c4b5e',0,36,4);
});
const snowMesh=mesh(()=>{for(let i=0;i<(mobile?14:27);i++){let x=-3.64+(i*71%188)*.01,y=2.20+(i*13%27)*.08;ell(x,y,-2.57,.021,.025,.021,snow,6,5,3);}});
function flame(x,y,z,r,h,col,bend){const at=(a,t)=>{let w=r*Math.sin(Math.PI*(.12+.88*t))**.73;return [x+bend*t*t+w*Math.cos(a),y+t*h,z+w*.67*Math.sin(a)];};for(let j=0;j<9;j++)for(let i=0;i<12;i++){let a=i*Math.PI/6,b=(i+1)*Math.PI/6,t=j/9,u=(j+1)/9;quad(at(a,t),at(b,t),at(b,u),at(a,u),col,3);}}
const fireMesh=mesh(()=>{for(let i=0;i<4;i++){let x=2.14+i*.23,z=-1.79+(i%2)*.09;flame(x,.46,z,.22,.67+(i%3)*.13,'#ee743c',i%2?.12:-.13);flame(x,.47,z+.12,.13,.47+(i%3)*.09,'#ffc165',i%2?-.06:.08);flame(x,.49,z+.19,.07,.27+(i%3)*.04,'#ffe6a1',.035);}for(let i=0;i<6;i++)ell(2.11+i*.16,.44,-1.65,.076,.043,.07,'#ef7c36',4,7,4);});
// Puffy, scalloped evergreen. Smooth radial surface, no flat overlapping triangles.
const levels=8,treeBase=mesh(()=>{cylinder(0,.09,0,.34,.29,.48,'#ad7e5a');cylinder(0,.08,0,.45,.42,.12,'#b08b6f');cylinder(0,.45,0,.17,.12,1.2,'#795143');
 for(let k=0;k<levels;k++){
 const y=.73+k*.52,R=1.68-k*.19,h=k===7?.69:k===6?.94:1.16,seg=mobile?28:40,steps=10;
 const surface=(a,t)=>{let lobes=1+.075*Math.cos(a*9+k*.74)+.028*Math.cos(a*17-k),r=R*(.965*Math.sin(Math.PI*Math.min(1.26,t+.26)/1.26)**.86)*(1-.43*t);return [r*lobes*Math.cos(a),y+t*h+.07*Math.cos(a*9+k*.74)*(1-t)**2,r*lobes*Math.sin(a)];};
 // Close lower lip with radial fan; normals on the rounded surface from finite differences.
 const S=(a,t)=>{let p=surface(a,t),n=norm(cross(sub(surface(a,t+.001),p),sub(surface(a+.001,t),p)));if(dot(n,[p[0],0,p[2]])<0)n=n.map(x=>-x);return [p,n];};
 for(let j=0;j<steps;j++)for(let i=0;i<seg;i++){let a=i*Math.PI*2/seg,b=(i+1)*Math.PI*2/seg,t=j/steps,u=(j+1)/steps;let A=S(a,t),B=S(b,t),C=S(b,u),D=S(a,u);let col=rgb(['#397a50','#43845b','#387950','#4b8c61'][k%4]).map(v=>v*(.92+.12*t+.035*Math.sin(i*2.1+k)));tri(A[0],B[0],C[0],col,0,[A[1],B[1],C[1]]);tri(A[0],C[0],D[0],col,0,[A[1],C[1],D[1]]);if(j===0)tri([0,y+.03,0],B[0],A[0],col,0,[[0,-1,0]]);}
 for(let j=0;j<9;j++){let a=j*Math.PI*2/9+k*.08;ell(R*.65*Math.cos(a),y+.16,R*.65*Math.sin(a),R*.28,.24,R*.28,['#3e8055','#478a60','#3b7951'][j%3],0,10,5);}
 }
 ell(0,4.99,0,.11,.13,.11,'#4a8f61',0,12,7);
});
const palette=['#c94f69','#dfba69','#d99db3','#8cb9c6','#b0a0d1','#f0dcc0'],points=[];
let items=[],top=false,ornaments=null,lights=null,packages=null,angle=0,target=0,drag=null,visible=false,raf=0,frameTime=0,lastTick=0,currentVP=null,eye=[.1,3.3,10.3],active=true,signature='';
const ringCounts=[6,8,10,12,13,15],slotList=[];for(let j=0;j<ringCounts.length;j++)for(let i=0;i<ringCounts[j];i++)slotList.push({y:4.45-j*.63,a:i*2*Math.PI/ringCounts[j]+j*.47,r:.38+j*.245});
// Stable ID ordering independent of how many rewards are currently unlocked.
const ids=['tren20','postal19','reasons18','letter','puzzle','tree','music','week','ten','half','box','all','shin','stars','minion','1225','maze5','sky7','cocina10','museo17','mascota16','universo15','farol14','casita13','floreria12','caja11','complete','peluches21'];
function surfaceRadius(y,a){let r=0;for(let k=0;k<levels;k++){const base=.73+k*.52,R=1.68-k*.19,h=k===7?.69:k===6?.94:1.16,t=(y-base)/h;if(t<0||t>1)continue;const lobes=1+.075*Math.cos(a*9+k*.74)+.028*Math.cos(a*17-k);r=Math.max(r,R*.965*Math.sin(Math.PI*Math.min(1.26,t+.26)/1.26)**.86*(1-.43*t)*lobes);if(Math.abs(y-(base+.16))<.24)r=Math.max(r,R*.87);}return r;}
function slotFor(id,index){let key=id.startsWith('day')?Number(id.slice(3))-1:25+ids.indexOf(id);if(key<0||(!id.startsWith('day')&&ids.indexOf(id)<0))key=52+items.slice(0,index).filter(a=>!a.id.startsWith('day')&&!ids.includes(a.id)).length;if(key>=slotList.length){let j=key-slotList.length;return {y:1.2+(j%5)*.65,a:j*2.39996323+.36,r:1};}return slotList[(key*19)%slotList.length];}
function model(a,i){const id=a.id,col=palette[i%6],h='#f2d19a';
 cylinder(0,.12,0,.038,.038,.05,gold,2,9);cylinder(0,.16,0,.008,.008,.10,gold,2,6);
 if(a.egg){let map={tree:'#ba82dc',shin:'#ecbe4c',minion:'#62a7d4','1225':'#202127'};ell(0,-.015,0,.11,.145,.10,map[id]||col,2);if(id==='shin'||id==='minion'){ell(0,-.065,.065,.074,.052,.042,id==='shin'?'#c44a50':'#f0d054',2);}return;}
 switch(id){
 case 'peluches21':ell(0,-.07,0,.087,.093,.065,'#c59165',2);for(let x of [-.075,.075]){ell(x,-.065,0,.041,.060,.038,'#b9835d',2);ell(x*.7,-.14,.025,.046,.035,.05,'#c99b72',2);ell(x*.8,.091,0,.038,.039,.03,'#b9855e',2);ell(x*.8,.093,.023,.022,.022,.012,'#f1cba4');}ell(0,.042,0,.101,.082,.076,'#c59165',2);ell(0,.014,.069,.047,.034,.019,'#f3d4af',2);for(let x of [-.033,.033])ell(x,.055,.074,.012,.014,.009,dark);ell(0,.02,.089,.016,.009,.008,dark);ell(-.019,-.059,.064,.023,.022,.012,'#d66b82');ell(.019,-.059,.064,.023,.022,.012,'#d66b82');ell(0,-.078,.065,.025,.031,.012,'#d66b82');break;
 case 'tren20':box(0,-.035,0,.26,.12,.13,red,2);box(-.065,.045,0,.12,.12,.13,green);box(.075,.025,0,.12,.08,.12,gold);for(let x of [-.08,.08])ell(x,-.095,.072,.043,.043,.018,dark,2);break;
 case 'postal19':box(0,0,0,.19,.24,.14,red,2);box(0,.056,.076,.11,.021,.018,dark);heart(0,-.055,.084,h);break;
 case 'museo17':box(0,0,0,.26,.26,.09,gold,2);box(0,0,.052,.20,.20,.025,dark);heart(0,.015,.077,red);break;
 case 'mascota16':ell(0,-.025,0,.11,.11,.10,'#f4dfd0',2);for(let x of [-.055,.055]){ell(x,.115,0,.038,.095,.04,'#f4dfd0');ell(x,.12,.032,.016,.060,.01,'#ce929d');ell(x*.75,-.015,.091,.012,.014,.012,dark);}ell(0,-.055,.10,.018,.012,.012,red);break;
 case 'universo15':ell(0,0,0,.13,.13,.13,'#51417e',2);for(let j=0;j<14;j++){let t=j*Math.PI/7;ell(.17*Math.cos(t),.06*Math.sin(t),.12*Math.sin(t),.027,.018,.027,gold,2,7,4);}ell(0,0,.13,.035,.035,.015,cream,4);break;
 case 'farol14':cylinder(0,-.13,0,.10,.08,.25,'#ffc873',4,8);cylinder(0,-.14,0,.115,.115,.025,dark,2,8);cylinder(0,.12,0,.115,.045,.06,gold,2,8);break;
 case 'casita13':box(0,-.035,0,.23,.19,.17,'#b8784e');tri([-.15,.05,.10],[.15,.05,.10],[0,.19,.10],cream,0,[[0,0,1]]);box(0,-.08,.091,.065,.11,.018,dark);for(let x of [-.075,.075])box(x,-.015,.095,.042,.045,.015,'#ffda86',4);break;
 case 'floreria12':cylinder(0,-.13,0,.04,.12,.20,cream,2,8);for(let j=0;j<5;j++){let t=j*Math.PI*2/5;ell(.075*Math.cos(t),.08+.035*Math.sin(t),.065*Math.sin(t),.067,.06,.06,j%2?'#f0a8bf':'#d75c71',2,9,5);}break;
 case 'caja11':box(0,0,0,.21,.22,.21,'#eac453',2);box(0,0,.112,.032,.23,.015,red);box(0,.035,.112,.23,.035,.014,red);box(0,.12,0,.24,.045,.24,gold);break;
 case 'cocina10':ell(0,0,0,.13,.13,.055,'#c18751',2);for(let j=0;j<4;j++){let t=j*2.4;ell(.07*Math.cos(t),.07*Math.sin(t),.051,.022,.022,.012,'#57362d');}break;
 case 'letter':case 'stars':case 'sky7':case 'half':starShape(0,0,.02,.15,id==='sky7'?'#ed9db5':gold,2);break;
 case 'maze5':case 'reasons18':heart(0,0,.03,id==='maze5'?'#db749a':'#dc9f93');break;
 case 'music':cylinder(0,-.11,0,.12,.045,.20,gold,2);ell(0,-.12,0,.04,.04,.04,dark,2);break;
 default:ell(0,0,0,.115,.115,.115,id==='puzzle'?'#eaa1b7':id==='ten'?'#88b9dc':col,2);
 if(id==='box'){box(0,0,.108,.025,.12,.015,cream);ell(-.025,-.045,.105,.04,.03,.015,cream);}
 }
}
function rebuild(){for(let o of [ornaments,lights,packages])if(o)gl.deleteBuffer(o.b);points.length=0;ornaments=mesh(()=>{items.forEach((a,i)=>{if(['week','complete','all'].includes(a.id))return;let slot=slotFor(a.id,i),radius=surfaceRadius(slot.y,Math.PI/2-slot.a)+.092,p=[radius*Math.sin(slot.a),slot.y,radius*Math.cos(slot.a)];points.push({p,i});transform=[...p,slot.a];model(a,i);transform=null;});if(top)starShape(0,5.32,.04,.28,gold,4);});
 lights=mesh(()=>{if(!items.some(a=>a.id==='week'||a.id==='complete'))return;const count=items.some(a=>a.id==='complete')?75:49;for(let j=0;j<count;j++){let y=.96+(j/(count-1))*3.81,t=j*.66,r=surfaceRadius(y,Math.PI/2-t)+.035;ell(r*Math.sin(t),y,r*Math.cos(t),.037,.041,.037,'#ffe0a0',4,7,4);}});
 packages=mesh(()=>{if(!items.some(a=>a.id==='all'))return;for(let i=0;i<5;i++){let x=-2.1+i*.64,y=.28,z=1.25+(i%2)*.34,w=.48+(i%2)*.09;box(x,y,z,w,.46,w,palette[i],2);box(x,y,z,w+.015,.08,w+.015,gold);box(x,y+.005,z,w*.15,.48,w+.018,gold);ell(x-.075,y+.27,z,.10,.045,.07,gold,2);ell(x+.075,y+.27,z,.10,.045,.07,gold,2);}});signature=items.map(a=>a.id).join('|')+'|'+top;}
function mul(a,b){const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[4*i+j]+=a[4*k+j]*b[4*i+k];return r;}
function look(e,c){const z=norm(sub(e,c)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1];}
function draw(m,rot){if(!m||!m.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);for(const [k,n,o] of [['p',3,0],['n',3,12],['c',3,24],['m',1,36]]){gl.enableVertexAttribArray(loc[k]);gl.vertexAttribPointer(loc[k],n,gl.FLOAT,false,40,o);}gl.uniform1f(loc.rot,rot);gl.drawArrays(gl.TRIANGLES,0,m.n);}
function paint(t){raf=0;if(!active||!visible||document.hidden)return;const dt=Math.min(.08,(t-frameTime)/1000||0);frameTime=t;if(t-lastTick<(mobile?32:16)){raf=requestAnimationFrame(paint);return;}lastTick=t;
 const rect=stage.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,mobile?1.25:1.6),w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}angle+= (target-angle)*(reduce?1:1-Math.exp(-dt*11));
 let aspect=w/h,z=1/Math.tan(37*Math.PI/360),near=.2,far=40;currentVP=mul([z/aspect,0,0,0,0,z,0,0,0,0,-(far+near)/(far-near),-1,0,0,-2*far*near/(far-near),0],look(eye,[0,2.75,0]));
 gl.viewport(0,0,w,h);gl.clearColor(.27,.18,.19,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(loc.vp,false,currentVP);gl.uniform3fv(loc.eye,eye);gl.uniform1f(loc.angle,angle);gl.uniform1f(loc.litTree,items.some(a=>a.id==='week'||a.id==='complete')?1:0);gl.uniform1f(loc.t,reduce?0:t*.001);draw(room,0);draw(snowMesh,0);draw(fireMesh,0);draw(packages,0);draw(treeBase,1);draw(ornaments,1);draw(lights,1);canvas.dataset.ready='true';window.memoryTreeStats={vertices:[room,snowMesh,fireMesh,packages,treeBase,ornaments,lights].reduce((s,o)=>s+(o?.n||0),0),width:w,height:h,items:items.length,angle,webgl:true};if(!reduce||Math.abs(target-angle)>.001)raf=requestAnimationFrame(paint);}
function request(){if(!raf&&visible&&active&&!document.hidden)raf=requestAnimationFrame(paint);}
function turn(d){target+=d;request();}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const previewCache=new Map();
function rewardMesh(a,i){return mesh(()=>{
 if(a.id==='all'){for(let j=0;j<3;j++){let x=-.19+j*.19,y=j%2*.08;box(x,y,0,.17,.18,.17,palette[j],2);box(x,y,.091,.035,.18,.012,gold);box(x,y+.09,0,.18,.025,.18,gold);ell(x-.035,y+.12,0,.042,.021,.025,gold,2);ell(x+.035,y+.12,0,.042,.021,.025,gold,2);}return;}
 if(a.id==='week'||a.id==='complete'){for(let j=0;j<12;j++){let t=j*Math.PI/6,x=.15*Math.cos(t),y=.15*Math.sin(t);ell(x,y,0,.036,.036,.036,green,0,8,5);if(j%2===0||a.id==='complete')ell(x,y,.035,.027,.027,.027,'#ffe0a0',4,8,5);}return;}
 model(a,i);
});}
function previewImage(a,i){
 const key=a.id+'|'+i;if(previewCache.has(key))return previewCache.get(key);
 const size=192;let fb=null,tex=null,depth=null,modelMesh=null;
 try{
  fb=gl.createFramebuffer();tex=gl.createTexture();depth=gl.createRenderbuffer();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Vista previa no disponible');
  modelMesh=rewardMesh(a,i);
  const e=[.30,.21,1.05],extent=a.id==='all'?.34:.26;
  const projection=[1/extent,0,0,0,0,1/extent,0,0,0,0,-2/3.9,0,0,0,-4.1/3.9,1];
  gl.viewport(0,0,size,size);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(loc.vp,false,mul(projection,look(e,[0,.055,0])));gl.uniform3fv(loc.eye,e);gl.uniform1f(loc.angle,0);gl.uniform1f(loc.litTree,0);gl.uniform1f(loc.t,0);draw(modelMesh,0);
  const pixels=new Uint8Array(size*size*4);gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  const img=document.createElement('canvas');img.width=size;img.height=size;const ctx=img.getContext('2d'),data=ctx.createImageData(size,size);
  for(let y=0;y<size;y++)data.data.set(pixels.subarray((size-1-y)*size*4,(size-y)*size*4),y*size*4);
  ctx.putImageData(data,0,0);const url=img.toDataURL('image/png');previewCache.set(key,url);return url;
 }catch(e){console.warn('Miniatura del adorno:',e);return null;}
 finally{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);if(modelMesh)gl.deleteBuffer(modelMesh.b);if(fb)gl.deleteFramebuffer(fb);if(depth)gl.deleteRenderbuffer(depth);if(tex)gl.deleteTexture(tex);request();}
}
function medal(a,i){const url=previewImage(a,i);return url?'<img class="tree-medal-image" src="'+url+'" alt="'+esc(a.reward)+'" width="192" height="192">':a.id.startsWith('day')?'<span class="tree-medal-ball" style="--ornament-color:'+palette[i%6]+'" aria-label="'+esc(a.reward)+'"></span>':'<div class="tree-medal">'+esc(a.icon)+'</div>';}
function show(i){const a=items[i];if(!a)return;content.innerHTML='<div class="tree-medal-wrap">'+medal(a,i)+'</div><h3>'+esc(a.reward)+'</h3><p>'+esc(a.name)+'</p><p>'+esc(a.desc||'Un pedacito de nuestro diciembre. ♡')+'</p><button type="button" data-back>Ver colección</button>';if(!dialog.open)dialog.showModal();}
function list(){content.innerHTML='<h3>Nuestros adornitos ♡</h3><div class="tree-list">'+items.map((a,i)=>'<button type="button" data-list="'+i+'">'+esc(a.icon)+' '+esc(a.reward)+' · '+esc(a.name)+'</button>').join('')+'</div>';if(!dialog.open)dialog.showModal();}
function hit(e){if(!currentVP)return;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null;for(const {p,i} of points){let s=Math.sin(angle),c=Math.cos(angle),q=[p[0]*c+p[2]*s-.55,p[1],-p[0]*s+p[2]*c,1];if(q[2]<-.035)continue;let v=[0,1,2,3].map(j=>q.reduce((sum,k,l)=>sum+k*currentVP[l*4+j],0)),u=(v[0]/v[3]+1)*r.width/2,w=(1-v[1]/v[3])*r.height/2,d=Math.hypot(x-u,y-w);if(d<Math.max(12,r.width*.025)&&(!best||d<best.d))best={d,i};}if(best)show(best.i);}
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,start:e.clientX, moved:false};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;let d=e.clientX-drag.x;if(Math.abs(e.clientX-drag.start)>5)drag.moved=true;if(drag.moved){turn(d*.012);drag.x=e.clientX;}});canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved)hit(e);drag=null;});canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-.5:.5);}});
$('tree-left').onclick=()=>turn(-.65);$('tree-right').onclick=()=>turn(.65);$('tree-collection').onclick=list;$('tree-memory-close').onclick=()=>dialog.close();content.addEventListener('click',e=>{if(!active)return;let b=e.target.closest('[data-list]');if(b)show(+b.dataset.list);else if(e.target.closest('[data-back]'))list();});
function fail(){if(!active)return;active=false;cancelAnimationFrame(raf);canvas.remove();svg.removeAttribute('hidden');window.memoryTree=fallback;for(const [id,handler] of Object.entries(oldHandlers))$(id).onclick=handler;fallback.render(items,items.filter(a=>a.id.startsWith('day')).length,false,top);}
// Pause GPU work outside the viewport and when tab is hidden, including on mobile.
if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)request();else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:'40px'}).observe(stage);else visible=true;if('ResizeObserver' in window)new ResizeObserver(request).observe(stage);else window.addEventListener('resize',request);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else request();});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();});
svg.setAttribute('hidden','');$('tree-star').hidden=true;window.memoryTree={render(a,n,f,star){items=a;top=!!star;let key=a.map(o=>o.id).join('|')+'|'+top;if(key!==signature)rebuild();request();}};
})();
