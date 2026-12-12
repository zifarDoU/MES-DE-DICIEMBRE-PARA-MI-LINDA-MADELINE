(() => {
  const button=document.getElementById('wind-box'), canvas=document.getElementById('musicbox3d'), audio=document.getElementById('box-audio');
  if(!button||!canvas)return;
  const ctx=canvas.getContext('2d'); if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const W=680,H=440, TAU=Math.PI*2;
  const unit=v=>{let n=Math.hypot(...v);return v.map(x=>x/n)},dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const cam=unit([.55,.65,1]),right=unit(cross([0,1,0],cam)),up=cross(cam,right),light=unit([-.5,1,.8]);
  const project=v=>[W/2-16+dot(v,right)*88, H/2+19-dot([v[0],v[1]-(.80+.75*angle/1.88),v[2]],up)*88,dot(v,cam)];
  let faces=[], angle=0, start=0, mode='closed', last=0, spin=0, raf=0;
  const identity=v=>v;
  function face(v,c,edge=true){let normal=unit(cross(sub(v[1],v[0]),sub(v[2],v[0])));if(dot(normal,cam)<.00001)return;const pts=v.map(project);faces.push({pts,z:pts.reduce((a,p)=>a+p[2],0)/pts.length,c,shade:.69+.31*Math.max(0,dot(normal,light)),edge});}
  function box(x,y,z,w,h,d,c,tf=identity){let a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,f=z+d/2,k=z-d/2;const v=[[a,l,k],[b,l,k],[b,u,k],[a,u,k],[a,l,f],[b,l,f],[b,u,f],[a,u,f]].map(tf);[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]].forEach(ix=>face(ix.map(i=>v[i]),c));}
  function cylinder(x,y,z,len,r,c,theta=0,tf=identity,n=24){const rings=[-1,1].map(side=>Array.from({length:n},(_,i)=>{let a=i*TAU/n+theta;return tf([x+side*len/2,y+r*Math.cos(a),z+r*Math.sin(a)])}));for(let i=0;i<n;i++){let j=(i+1)%n;face([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],c,false)}face([...rings[0]].reverse(),c);face(rings[1],c);}
  const wood='#774052',dark='#4a283f',gold='#e3b67b',brass='#b8864b',velvet='#3f243a',cream='#f8d9a3';
  function crossMotif(x,y,z,s,tf=identity){box(x,y,z,s,.29*s,.018,cream,tf);box(x,y,z,.29*s,s,.019,cream,tf);}
  function rim(y,c,w=3.34,d=2.24,h=.07){box(0,y,d/2-.045,w,h,.09,c);box(0,y,-d/2+.045,w,h,.09,c);box(-w/2+.045,y,0,.09,h,d-.18,c);box(w/2-.045,y,0,.09,h,d-.18,c);}
  function render(now){raf=0;if(!button.getClientRects().length)return;let dt=Math.min((now-last)/1000,.05);last=now;
    const current=button.classList.contains('opened')?'open':button.classList.contains('winding')?'winding':'closed';
    if(current!==mode){if(current==='winding'||(current==='open'&&mode==='closed'))start=now;mode=current;}
    let t=reduced.matches?(mode==='closed'?0:1):Math.max(0,Math.min(1,(now-start-320)/1450));if(mode==='closed')t=0;else if(mode==='open')t=1;angle=(t*t*(3-2*t))*1.88;
    if(mode==='winding'||(mode==='open'&&!audio.paused))spin+=dt*(mode==='winding'?7:2.6);if(mode==='closed')spin=0;
    ctx.clearRect(0,0,W,H);const glow=ctx.createRadialGradient(340,200,12,340,200,250);glow.addColorStop(0,'rgba(255,226,163,.35)');glow.addColorStop(1,'rgba(255,226,163,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
    ctx.save();ctx.translate(324,project([0,0,0])[1]);ctx.scale(1,.24);let sh=ctx.createRadialGradient(0,0,12,0,0,205);sh.addColorStop(0,'rgba(69,35,36,.31)');sh.addColorStop(.6,'rgba(69,35,36,.17)');sh.addColorStop(1,'rgba(69,35,36,0)');ctx.fillStyle=sh;ctx.beginPath();ctx.arc(0,0,205,0,TAU);ctx.fill();ctx.restore();
    faces=[];
    for(let x of [-1.35,1.35])for(let z of [-.82,.82])box(x,.065,z,.30,.13,.28,dark);
    box(0,.18,0,3.38,.15,2.25,dark); box(0,.32,0,3.18,.14,2.05,wood);box(0,.41,0,3.0,.10,1.88,velvet);
    // Open cavity: four independent wooden walls, not a solid block.
    box(0,.74,1.02,3.18,.77,.16,wood);box(0,.74,-1.02,3.18,.77,.16,wood);box(-1.51,.74,0,.16,.77,1.88,wood);box(1.51,.74,0,.16,.77,1.88,wood);
    rim(.25,brass);rim(1.125,gold,3.25,2.21,.10);
    // Inlaid front and side panels.
    box(0,.73,1.111,2.84,.57,.025,gold);box(0,.73,1.13,2.66,.44,.023,dark);box(0,.73,1.146,2.53,.34,.02,'#8b4a60');crossMotif(0,.73,1.166,.27);
    for(let x of [-1.19,1.19])box(x,.73,1.17,.075,.075,.02,cream);
    box(1.602,.73,0,.025,.56,1.73,gold);box(1.622,.73,0,.025,.42,1.54,dark);box(1.642,.73,0,.022,.31,1.43,'#784054');
    // Brass pinned drum, bed, and comb inside the cavity.
    box(0,.51,-.04,2.55,.09,1.53,brass);for(let x of [-1.12,1.12])box(x,.66,-.30,.18,.28,.68,gold);
    cylinder(0,.76,-.28,2.10,.25,'#d7ad70',spin);for(let x of [-1.06,1.06])cylinder(x,.76,-.28,.09,.28,'#f4d69d',spin);
    for(let i=0;i<15;i++)for(let j=0;j<3;j++){let a=spin+i*1.73+j*TAU/3;box(-.93+i*.133,.76+.255*Math.cos(a),-.28+.255*Math.sin(a),.035,.045,.04,cream);}
    box(0,.62,.55,2.12,.12,.26,'#a67447');for(let i=0;i<17;i++)box(-.94+i*.117,.70,.40,.065,.04,.49-i%4*.026,'#efdbb0');
    // Key turns about the axle on the right side.
    cylinder(1.70,.74,0,.23,.12,brass);cylinder(1.92,.74,0,.33,.05,gold);
    const keytf=v=>[v[0],.74+v[1]*Math.cos(spin)-v[2]*Math.sin(spin),v[1]*Math.sin(spin)+v[2]*Math.cos(spin)];box(2.12,.0,.0,.10,.68,.12,gold,keytf);box(2.12,.32,0,.16,.14,.23,cream,keytf);box(2.12,-.32,0,.16,.14,.23,cream,keytf);
    // Hinge at the back lip. Lid transforms as one rigid solid.
    const lidtf=v=>[v[0],1.20+v[1]*Math.cos(angle)+v[2]*Math.sin(angle),-1.10-v[1]*Math.sin(angle)+v[2]*Math.cos(angle)];
    box(0,.09,1.10,3.38,.18,2.20,dark,lidtf);box(0,.19,1.10,3.29,.045,2.11,gold,lidtf);box(0,.22,1.10,3.12,.04,1.94,wood,lidtf);box(0,.245,1.10,2.78,.025,1.63,brass,lidtf);box(0,.263,1.10,2.65,.02,1.50,'#83465b',lidtf);
    // Inner velvet and inlaid cross on the underside.
    box(0,-.015,1.10,3.16,.03,1.98,gold,lidtf);box(0,-.04,1.10,2.99,.03,1.81,velvet,lidtf);box(0,-.06,1.10,.48,.015,.15,cream,lidtf);box(0,-.06,1.10,.15,.016,.48,cream,lidtf);
    box(0,.283,1.10,.48,.015,.15,cream,lidtf);box(0,.283,1.10,.15,.016,.48,cream,lidtf);
    for(let x of [-1.03,1.03])cylinder(x,1.19,-1.10,.33,.08,brass);
    faces.sort((a,b)=>a.z-b.z);for(const f of faces){let rgb=f.c.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*f.shade));ctx.beginPath();f.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=`rgb(${rgb})`;ctx.fill();if(f.edge){ctx.strokeStyle='rgba(48,24,35,.27)';ctx.lineWidth=.65;ctx.stroke();}}
    if(mode==='open'){ctx.save();for(let i=0;i<6;i++){let a=reduced.matches?i/6:((now/3400+i/6)%1);ctx.globalAlpha=Math.sin(a*Math.PI)*.8;ctx.font=`${22+i%3*6}px Georgia`;ctx.fillStyle=i%2?'#bd7d9f':'#bc9058';ctx.fillText(i%2?'♫':'♪',220+i*44+Math.sin(a*5+i)*12,160-a*112);}ctx.restore();}
    if(mode!=='closed'||button.classList.contains('winding'))raf=requestAnimationFrame(render);
  }
  const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(render);}};
  new MutationObserver(wake).observe(button,{attributes:true,attributeFilter:['class']});
  new MutationObserver(wake).observe(document.getElementById('tree-gift'),{attributes:true,attributeFilter:['open']});
  audio.addEventListener('play',wake);wake();
})();
