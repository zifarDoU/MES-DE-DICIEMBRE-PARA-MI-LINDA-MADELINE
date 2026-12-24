/* Original low-poly Christmas landscape and smooth fabric balloon. No third-party engine. */
function createSnowScene(gl){
 const V='attribute vec3 p,n,c;attribute float m;uniform mat4 vp;uniform vec3 offset,eye;uniform float shade,turn,scaleY,scale;varying vec3 C,W;varying float D,M;void main(){float s=sin(turn),q=cos(turn);vec3 P=vec3(p.x*q+p.z*s,p.y*scaleY,p.z*q-p.x*s)*scale+offset;vec3 N=normalize(vec3(n.x*q+n.z*s,n.y,n.z*q-n.x*s));float l=max(0.,dot(N,normalize(vec3(-.7,.65,.5))));C=c*mix(.70+.30*l,.58+.42*l,shade)+vec3(.035,.023,.055)*(1.-l);M=m;W=P;D=length(P-eye);gl_Position=vp*vec4(P,1.);}',
 F='precision mediump float;varying vec3 C,W;varying float D,M;uniform vec3 fog;void main(){vec3 col=mix(C,C*1.25+vec3(.12,.07,.025),clamp(M,0.,1.));if(M<-.5){float snow=.008*(sin(W.x*2.1+sin(W.z*1.7))+sin(W.z*2.8+sin(W.x*1.5)));float glow=exp(-length(W.xz-vec2(-4.4,1.4))*1.4)+exp(-length(W.xz-vec2(4.4,1.4))*1.4);col+=vec3(snow)+glow*vec3(.15,.065,-.025);}float f=1.-exp(-D*D*.00024);gl_FragColor=vec4(mix(col,fog,f*.91),1.);}';
 function shader(t,s){let a=gl.createShader(t);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a}
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,V));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,F));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
 const U=Object.fromEntries(['vp','offset','eye','shade','turn','scaleY','scale','fog'].map(n=>[n,gl.getUniformLocation(prog,n)])), A=['p','n','c','m'].map(n=>gl.getAttribLocation(prog,n));
 let seed=471;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const tau=Math.PI*2;
 function rod(a,b,r,col){const d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);function point(p,t){return p.map((x,i)=>x+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)))}for(let i=0;i<6;i++)quad(point(a,i*tau/6),point(b,i*tau/6),point(b,(i+1)*tau/6),point(a,(i+1)*tau/6),col);}
 const garden=mesh(()=>{
 box(0,-.18,0,70,.35,70,'#e2e9f4',-1);
 // distant snow-covered mountain silhouettes and a layered evergreen forest
 for(let i=0;i<13;i++){let x=-32+i*5.4,z=-26-rand()*7,h=4+rand()*4; cylinder(x,-1,z,5+rand()*3,0,h,'#9aacc7',0,7);cylinder(x,h*.48-1,z,2.7,0,h*.52,'#d9e1ef',0,7);}
 for(let i=0;i<21;i++){let x=(rand()-.5)*35,z=-7-rand()*17;ell(x,-.55,z,2.5+rand()*3,1+rand()*1.5,2+rand()*3,'#cbd8eb',0,12,6);}
 function pine(x,z,h){cylinder(x,0,z,.11,.08,h*.31,'#725c65',0,8);for(let j=0;j<4;j++){let r=h*(.32-j*.059),y=h*(.12+j*.19);cylinder(x,y,z,r,r*.10,h*.38,j%2?'#39766e':'#295c5c',0,12);cylinder(x,y+h*.11,z,r*.75,r*.06,h*.27,'#dce9f1',0,12);}}
 for(let i=0;i<29;i++){let x=(rand()-.5)*36,z=-7-rand()*17;if(Math.abs(x+4)<3&&z>-12)continue;pine(x,z,2+rand()*3);}
 pine(5.8,-3.6,4.5);pine(-7.1,-5.8,4.1);pine(7.2,-6,3.2);
 // cabin with timber siding, thick snow cap, illuminated glass and a wreath
 transform=[-4.7,0,-4.7,.10];box(0,1.18,0,3.8,2.36,2.8,'#976452');
 for(let y=.18;y<2.35;y+=.23)box(0,y,1.405,3.8,.032,.035,'#65464b');
 for(let x of [-1.86,1.86])box(x,1.2,1.43,.12,2.4,.14,'#60414a');
 let a=[-2.2,2.38,1.7],b=[2.2,2.38,1.7],p=[0,3.82,1.7],A=[-2.2,2.38,-1.7],B=[2.2,2.38,-1.7],P=[0,3.82,-1.7];
 quad(a,A,P,p,'#78515a');quad(b,p,P,B,'#78515a');tri(a,b,p,'#af795d');
 let up=v=>[v[0],v[1]+.13,v[2]];
 quad(up(a),up(A),up(P),up(p),'#f7ecf4');quad(up(b),up(p),up(P),up(B),'#e9e7f2');
 for(let k of [-1,1]){rod([k*2.2,2.43,1.72],[0,3.88,1.72],.09,'#f5ecf5');}
 box(1.08,3.47,-.4,.5,1.54,.5,'#9a6c67');box(1.08,4.23,-.4,.64,.13,.64,'#f4e9ed');
 box(0,.85,1.43,.79,1.7,.12,'#593f4a');box(0,.9,1.51,.62,1.5,.09,'#85514f');ell(.22,.82,1.58,.045,.045,.045,'#e7bc83',0,8,5);box(0,.09,1.67,1.13,.18,.55,'#9d8e9a');
 for(let x of [-1.18,1.18]){box(x,1.42,1.46,.91,.92,.14,'#5e4853');box(x,1.42,1.55,.74,.75,.06,'#ffc585',1);box(x,1.42,1.60,.05,.75,.04,'#805650');box(x,1.42,1.60,.75,.05,.04,'#805650');box(x,.96,1.58,1,.11,.24,'#e9dfe7');}
 for(let i=0;i<12;i++){let a=i*tau/12;ell(Math.cos(a)*.25,1.94+Math.sin(a)*.25,1.48,.11,.11,.075,'#427e66',0,8,5);if(i%3===0)ell(Math.cos(a)*.26,1.94+Math.sin(a)*.26,1.56,.045,.045,.04,'#b64066',0,8,5);}
 for(let i=0;i<17;i++){let x=-2.12+i*.265,y=2.39+.10*Math.cos(i*.7);ell(x,y,1.73,.045,.075,.045,i%3===0?'#f29ba6':'#ffd997',1,8,5);}
 transform=null;
 // scattered snow banks, wooden fencing, lantern posts with metal frames
 for(let i=0;i<28;i++){let x=(rand()-.5)*14,z=-.7+rand()*8;if(Math.abs(x)<3.6&&z<5)continue;ell(x,-.08,z,.35+rand()*.3,.11+rand()*.09,.28+rand()*.3,'#f0f3fa',0,10,5);}
 for(let i=0;i<16;i++){let x=-8+i,z=-2.6;if(x>-6.8&&x<2)continue;box(x,.49,z,.14,.98,.15,'#916864');if(i<15&&x!==-7&&x!==1)for(let y of [.27,.69])box(x+.5,y,z,1,.085,.10,'#aa8276');ell(x,1.0,z,.13,.07,.12,'#fff4f4',0,8,5);}
 for(let x of [-4.4,4.4]){let z=1.4;box(x,.82,z,.13,1.64,.13,'#73515b');box(x,1.69,z,.43,.11,.43,'#684952');box(x,1.91,z,.31,.35,.31,'#ffce8a',1);for(let u of [-.16,.16])for(let v of [-.16,.16])box(x+u,1.91,z+v,.035,.36,.035,'#805461');cylinder(x,2.09,z,.35,.03,.23,'#67484f',0,8);ell(x,2.27,z,.09,.05,.09,'#f5e9eb',0,8,5);}
 });
 const trail=mesh(()=>ell(0,0,0,1,.012,.62,'#c8d5e7',0,12,4));
 const snow=mesh(()=>ell(0,0,0,1,1,1,'#fff7f6',0,mobile?20:32,mobile?12:20));
 const shadow=mesh(()=>ell(0,0,0,1,.02,.76,'#c7d3e5',0,20,4));
 const puff=mesh(()=>ell(0,0,0,1,.8,1,'#e7e3ef',0,10,6));
 const face=mesh(()=>{
 for(let x of [-.19,.19]){ell(x,.11,.55,.058,.077,.042,'#343044');ell(x-.014,.135,.586,.019,.022,.012,'#ffffff',1);ell(x*1.78,-.07,.465,.109,.054,.034,'#e7a0af');}
 for(let i=0;i<7;i++){let x=(i-3)*.061,y=-.224+x*x*1.9,z=Math.sqrt(.59*.59-x*x-y*y)-.007;ell(x,y,z,.025,.025,.023,'#654a56',0,9,5);}
 transform=[0,-.025,.552,0];for(let i=0;i<16;i++){let a=i*tau/16,b=(i+1)*tau/16;tri([.097*Math.cos(a),.097*Math.sin(a),0],[.097*Math.cos(b),.097*Math.sin(b),0],[0,-.025,.32],'#e68e4c');}transform=null;
 });
 const arms=mesh(()=>{for(let k of [-1,1]){rod([k*.52,.04,0],[k*1.10,.29,.13],.046,'#795345');rod([k*.91,.22,.1],[k*1.09,.46,.15],.027,'#795345');ell(k*1.10,.29,.13,.074,.075,.075,'#d5a7ad',0,10,6);}});
 const embrace=mesh(()=>{rod([0,0,0],[.40,.10,.20],.05,'#795345');rod([.4,.10,.2],[.72,.15,.36],.04,'#795345');ell(.72,.15,.36,.095,.075,.08,'#efc1c6',0,10,6);});
 const buttons=mesh(()=>{for(let y of [-.25,.01,.26])ell(0,y,Math.sqrt(.66*.66-y*y),.054,.054,.033,'#765568');});
 const palettes=['#bf426b','#4885b1','#9373b7','#d19a4b'];
 const scarves=palettes.map(col=>mesh(()=>{ell(0,0,0,.49,.16,.48,col,0,24,10);ell(0,.07,0,.48,.09,.48,col,0,24,8);box(.22,-.25,.49,.23,.53,.075,col);for(let i=0;i<5;i++)box(.135+i*.043,-.55,.49,.023,.12,.065,col);for(let y of [-.14,-.34])box(.22,y,.535,.22,.037,.016,'#f6d9c8');}));
 const hats=palettes.map((col,k)=>mesh(()=>{if(k===1){ell(0,.12,0,.46,.32,.46,col,0,24,12);ell(0,.01,0,.48,.105,.48,'#f1ced7',0,24,8);ell(0,.45,0,.13,.13,.13,'#f5e4df',0,12,8);}else if(k===2){cylinder(0,0,0,.5,.51,.085,col,0,24);cylinder(0,.075,0,.39,.32,.35,col,0,24);ell(0,.43,0,.10,.10,.10,'#f2cba0',0,12,8);cylinder(0,.09,0,.4,.39,.08,'#f2cba0',0,24);}else{cylinder(0,0,0,.52,.52,.075,col,0,24);cylinder(0,.07,0,.36,.33,.37,col,0,24);cylinder(0,.09,0,.37,.37,.08,'#eecba3',0,24);}}));
 const target=mesh(()=>{ell(0,0,0,.38,.38,.09,'#a64466',1,24,10);ell(0,0,.08,.30,.30,.045,'#ffe3ac',1,24,10);ell(0,0,.12,.22,.22,.03,'#c96586',1,24,10);ell(0,0,.15,.105,.105,.025,'#fff3cf',1,20,8);});
 const heartMesh=mesh(()=>heart(0,0,0,'#ed7f9c'));
 const spark=mesh(()=>starShape(0,0,0,.10,'#ffe0a4',1));
 const groundRing=mesh(()=>{for(let i=0;i<32;i++){let a=i*tau/32,b=(i+1)*tau/32;quad([Math.cos(a)*.83,.03,Math.sin(a)*.83],[Math.cos(b)*.83,.03,Math.sin(b)*.83],[Math.cos(b)*.89,.03,Math.sin(b)*.89],[Math.cos(a)*.89,.03,Math.sin(a)*.89],'#f3c8aa',1);}});
 function draw(m,o,a=0,s=1){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);[3,3,3,1].forEach((n,i)=>{if(A[i]>=0){gl.enableVertexAttribArray(A[i]);gl.vertexAttribPointer(A[i],n,gl.FLOAT,false,40,[0,12,24,36][i])}});gl.uniform3fv(U.offset,o);gl.uniform1f(U.turn,a);gl.uniform1f(U.scaleY,1);gl.uniform1f(U.scale,s);gl.drawArrays(gl.TRIANGLES,0,m.n)}
 let camZ=10.8,camY=4.4,aimY=1.8;const ys=[.80,1.95,2.98],radii=[.83,.66,.59];
 return {draw(t,state){let {balls,stage,roll,colors,hat,elapsed,shots,targets,placing,tracks=[],bursts=[]}=state;let w=gl.canvas.width,h=gl.canvas.height,a=w/Math.max(1,h);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let desired=Math.max(stage===3?8.3:stage===0?10.3:9.2,5.7/Math.max(.34,a));camZ+=(desired-camZ)*.055;camY+=( (stage===0?4.8:4.05)-camY)*.055;aimY+=((stage===0?1.45:2.05)-aimY)*.055;
 let eye=[0,camY,camZ],f=1/Math.tan(.43),vp=mul([f/a,0,0,0,0,f,0,0,0,0,-1.002,-1,0,0,-.2,0],look(eye,[0,aimY,.3]));gl.uniformMatrix4fv(U.vp,false,vp);gl.uniform3fv(U.eye,eye);gl.uniform1f(U.shade,.15);gl.uniform3fv(U.fog,[.66,.69,.83]);draw(garden,[0,0,0]);
 for(let i=0;i<4;i++){let u=(t*.00019+i*.25)%1;draw(puff,[-3.69+u*.78,4.32+u*1.40,-5.15-u*.2],0,.08+u*.14);}
 for(let p of tracks)draw(trail,p.slice(0,3),0,p[3]);if(stage===0){let i=balls.indexOf(false);if(i>=0)draw(groundRing,[i<3?-1.65:1.65,0,0]);}
 for(let k=0;k<2;k++){let sign=k?1:-1,shift=stage===3?Math.min(.72,elapsed*.33):0,x=sign*(1.65-shift),a=stage===3?-sign*Math.min(.26,elapsed*.13):0;draw(shadow,[x,.023,0]);for(let j=0;j<3;j++)if(balls[k*3+j])draw(snow,[x,ys[j],0],0,radii[j]);if(balls[k*3+2]){draw(face,[x,ys[2],0],a);if(stage===3&&elapsed>1.6){draw(embrace,[x-sign*.46,ys[1]+.04,.02],k?Math.PI:0);draw(embrace,[x+sign*.47,ys[1]+.02,.05],k?0:Math.PI,.8);}else draw(arms,[x,ys[1],0],a);draw(buttons,[x,ys[1],0],a);draw(scarves[colors[k]],[x,2.48,0],a);if(stage>0)draw(hats[hat[k]],[x,3.44,0],a);}}
 if(stage===0&&placing){let u=Math.min(1,placing.t),e=u*u*(3-2*u),j=placing.i%3,x=placing.i<3?-1.65:1.65,to=[x,ys[j],0],pos=placing.from.map((v,i)=>v+(to[i]-v)*e);pos[1]+=Math.sin(u*Math.PI)*.65;draw(snow,pos,0,placing.r+(radii[j]-placing.r)*e);}else if(stage===0){draw(shadow,[roll.x,.035,roll.z],0,roll.r);draw(snow,[roll.x,roll.r,roll.z],0,roll.r);}
 if(stage===2){targets.forEach(p=>draw(target,p));shots.forEach(p=>draw(snow,p.pos,0,.15));}
 for(let b of bursts){for(let i=0;i<7;i++){let v=i*tau/7;draw(spark,[b.p[0]+Math.cos(v)*b.t*.85,b.p[1]+Math.sin(v)*b.t*.85,b.p[2]+.1],0,Math.max(.05,1-b.t));}}
 if(stage===3&&elapsed>2.5){draw(heartMesh,[0,4.05+Math.sin(t*.002)*.12,.05],0,2);for(let i=0;i<8;i++){let u=(elapsed*.23+i*.125)%1;draw(spark,[Math.sin(i*2.4)*(.8+u*.7),3.25+u*1.4,.1+Math.cos(i)*.4],0,.45+.35*Math.sin(u*Math.PI));}}
 return vp;}};
}
