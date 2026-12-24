/* Original layered winter illustration. Cached sprites + perspective projection. */
window.createSledArt=function(c,g){
 const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let W=1,H=1,bg,forest=[],snow=[],seed=2426;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function path(ctx,pts,fill,stroke,width=1){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 function ell(ctx,x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();}
 function line(ctx,pts,col,w){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
 function rect(ctx,x,y,w,h,col,r=0){ctx.fillStyle=col;if(r&&ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}else ctx.fillRect(x,y,w,h);}
 function gradient(ctx,x,y,X,Y,stops){let q=ctx.createLinearGradient(x,y,X,Y);stops.forEach(([p,col])=>q.addColorStop(p,col));return q}
 function radial(ctx,x,y,r,col){let q=ctx.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'#ffffff00');return q}
 function star(ctx,x,y,r,col){let p=[];for(let k=0;k<10;k++){let a=k*Math.PI/5-Math.PI/2,s=k%2?r*.43:r;p.push([x+Math.cos(a)*s,y+Math.sin(a)*s]);}path(ctx,p,col)}
 function cache(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);return a}
 function treeSprite(t){return cache(180,256,(a,w,h)=>{
  ell(a,90,241,66,10,'#30426545');rect(a,83,183,14,55,'#64505b',5);rect(a,87,193,5,44,'#946c66',2);
  for(let j=0;j<4;j++){let y=28+j*39,r=29+j*15,top=y-20,base=y+75;
   let q=gradient(a,90-r,top,90+r,base,[[0,'#628e9d'],[.44,'#3b6f78'],[1,'#244b5f']]);
   a.beginPath();a.moveTo(90,top);a.bezierCurveTo(90-r*.28,top+31,90-r*.72,base-24,90-r,base-10);a.quadraticCurveTo(90-r*.30,base+5,90,base-1);a.quadraticCurveTo(90+r*.65,base+9,90+r,base-9);a.bezierCurveTo(90+r*.55,base-35,90+r*.18,top+15,90,top);a.fillStyle=q;a.fill();
   a.beginPath();a.moveTo(90,top);a.bezierCurveTo(90-r*.20,top+21,90-r*.50,base-35,90-r*.68,base-25);a.quadraticCurveTo(90-r*.31,base-16,90-r*.13,base-29);a.quadraticCurveTo(90+r*.18,base-12,90+r*.53,base-28);a.bezierCurveTo(90+r*.23,top+21,90,top+7,90,top);a.fillStyle=gradient(a,0,top,135,base,[[0,'#f5f1ff'],[1,'#a6c6d8']]);a.fill();
  }
  if(t)for(let i=0;i<9;i++){let x=55+(i*29)%70,y=92+(i*21)%105;ell(a,x,y,10,10,radial(a,x,y,10,'#ffda8299'));ell(a,x,y,3,3,i%2?'#ffe3af':'#e996aa')}
 })}
 const trees=[treeSprite(0),treeSprite(1)];
 const cabin=cache(560,400,(a)=>{
  ell(a,280,351,247,38,'#283d5e55');path(a,[[44,140],[470,140],[470,330],[44,330]],gradient(a,45,140,480,340,[[0,'#946653'],[.55,'#79504f'],[1,'#4b3547']]));
  path(a,[[470,140],[518,169],[518,303],[470,330]],'#49384a');for(let y=166;y<330;y+=17)line(a,[[46,y],[469,y]],'#55374a',2);
  for(let x of [47,463])rect(a,x,144,12,189,'#523746',2);
  path(a,[[16,150],[258,21],[499,149],[465,168],[258,57],[48,170]],'#5a3b46');path(a,[[5,143],[257,12],[512,143],[496,154],[257,37],[24,158]],gradient(a,0,10,520,160,[[0,'#ffeff0'],[1,'#b3cadd']]));
  path(a,[[48,144],[257,38],[470,144]],'#9d6a53');rect(a,376,24,41,77,'#855653',3);rect(a,368,18,56,13,'#e3e9ef',4);
  for(let x of [110,356]){ell(a,x+34,230,88,76,radial(a,x+34,230,88,'#ffc66544'));rect(a,x,183,69,83,'#47364b',5);rect(a,x+7,190,55,69,gradient(a,x,190,x+70,260,[[0,'#fff2bd'],[1,'#f4a55c']]),3);line(a,[[x+34,190],[x+34,260]],'#8a574d',4);line(a,[[x+8,224],[x+62,224]],'#8a574d',4);rect(a,x-7,261,83,10,'#e9dce3',3);}
  rect(a,221,199,75,131,'#493448',6);rect(a,229,206,59,124,'#936359',5);ell(a,278,266,4,4,'#ffe0a0');rect(a,210,326,97,12,'#bfa7aa',3);rect(a,199,338,119,11,'#ccbdc7',4);
  for(let i=0;i<23;i++){let x=46+i*19,y=148+6*Math.sin(i*.75);ell(a,x,y,13,13,radial(a,x,y,13,'#ffcf8699'));ell(a,x,y,3.8,5,i%3?'#ffe4a6':'#ed9cae');}
  for(let k=0;k<16;k++){let t=k*TAU/16;ell(a,258+Math.cos(t)*22,176+Math.sin(t)*22,8,8,'#39685f');if(k%4===0)ell(a,258+Math.cos(t)*23,176+Math.sin(t)*23,3,3,'#f7a0ad')}
  rect(a,78,310,33,22,'#7f5366',2);rect(a,91,310,6,22,'#f4cf9a');rect(a,78,317,33,5,'#f4cf9a');rect(a,409,307,37,25,'#527d81',2);rect(a,424,307,7,25,'#f7c995');
 });
 function rider(a,x,y,col,scarf,scale){a.save();a.translate(x,y);a.scale(scale,scale);
  ell(a,0,28,28,38,gradient(a,-24,10,26,58,[[0,col],[1,'#473c59']]));ell(a,0,-10,23,24,'#a37663');ell(a,0,-15,25,24,'#654c55');ell(a,-5,-21,21,18,col);ell(a,0,-34,25,17,col);rect(a,-25,-23,50,10,scarf,5);ell(a,0,-49,8,8,'#f8e3d5');rect(a,-27,5,54,12,scarf,5);path(a,[[16,11],[26,11],[35,43],[23,47]],scarf);line(a,[[-20,33],[-35,45]],col,12);line(a,[[20,33],[35,45]],col,12);ell(a,-35,45,7,8,'#e6b4a1');ell(a,35,45,7,8,'#e6b4a1');a.restore();}
 const sled=cache(320,230,(a)=>{
  ell(a,160,191,123,22,'#243a5c55');
  for(let x of [60,234]){a.beginPath();a.moveTo(x-20,169);a.bezierCurveTo(x-26,200,x+24,205,x+39,183);a.strokeStyle='#6d4a59';a.lineWidth=9;a.lineCap='round';a.stroke();line(a,[[x,174],[x+22,140]],'#b89470',8);}
  path(a,[[45,155],[76,105],[245,105],[275,154],[260,186],[58,186]],gradient(a,30,105,290,188,[[0,'#dba270'],[.55,'#bb6f63'],[1,'#643f54']]),'#80504f',3);
  path(a,[[52,151],[81,114],[239,114],[267,151]],'#5b3c4e');
  rider(a,118,84,'#a95e7f','#f3bcb4',1);rider(a,200,84,'#567c9b','#e7c58e',1);
  path(a,[[58,148],[261,148],[253,178],[66,178]],gradient(a,58,148,260,178,[[0,'#d08a6b'],[.5,'#b66b61'],[1,'#824458']]),'#6e4250',3);
  for(let y=155;y<177;y+=10)line(a,[[66,y],[254,y]],'#e0ac80',2);
  line(a,[[52,149],[60,181],[260,181],[270,149]],'#f6d5a1',4);
  for(let x of [77,243])ell(a,x,169,4,4,'#ffe5b3');a.font='bold 17px Georgia';a.fillStyle='#ffe4b6';a.textAlign='center';a.fillText('A ♡ M',160,169);
 });
 const lantern=cache(90,160,(a)=>{ell(a,45,150,28,7,'#253a5b66');rect(a,40,53,10,91,'#55465a',3);ell(a,45,50,45,45,radial(a,45,50,45,'#ffc97366'));rect(a,28,29,34,40,'#4d4355',4);rect(a,34,35,22,28,'#ffdfa0',3);line(a,[[45,35],[45,63]],'#936b61',3);path(a,[[20,30],[45,14],[70,30]],'#796477');path(a,[[20,29],[45,10],[70,29]],'#e9edf5');});
 function background(){
  bg=cache(W,H,(a,w,h)=>{
   a.fillStyle=gradient(a,0,0,0,h,[[0,'#14263f'],[.30,'#294c69'],[.55,'#9b8da8'],[.7,'#e6c3c7'],[1,'#bcd2e5']]);a.fillRect(0,0,w,h);
   seed=84;for(let i=0;i<105;i++){let x=rand()*w,y=rand()*h*.44,r=rand()*.95+.35;ell(a,x,y,r,r,'#f2e7d6'+(i%3?'99':'dd'));if(i%19===0)star(a,x,y,r*2.5,'#fff1d7');}
   const mx=w*.77,my=h*.135,mr=Math.min(w,h)*.071;ell(a,mx,my,mr*2.5,mr*2.5,radial(a,mx,my,mr*2.5,'#ffd8a544'));ell(a,mx,my,mr,mr,'#f9e8c3');ell(a,mx+mr*.15,my-mr*.1,mr*.42,mr*.36,'#e9d8b856');ell(a,mx-mr*.4,my+mr*.25,mr*.2,mr*.22,'#ddc7ad55');
   // wide, semi-transparent aurora bands fading into night
   for(let i=0;i<5;i++){a.beginPath();a.moveTo(-w*.15,h*(.09+i*.018));a.bezierCurveTo(w*.22,h*(.40+i*.02),w*.50,h*(-.10+i*.013),w*1.15,h*(.15+i*.018));a.strokeStyle=['#73dfc220','#75e9cf30','#a7f0cc42','#a7dfff22','#d5bfff16'][i];a.lineWidth=h*(.036+i*.012);a.stroke()}
   for(let layer=0;layer<3;layer++){let base=H*(.48+layer*.045), n=(w/h<.8?5:9)-layer;for(let i=-1;i<n+1;i++){let x=i*w/n,peak=base-h*(.15+rand()*.16),r=w/n*.95;let col=['#718fa9','#87a5bd','#9db9d0'][layer];path(a,[[x-r,base],[x,peak],[x+r,base]],col);path(a,[[x,peak],[x+r,base],[x,base]],['#5d7796','#7294b0','#8aa7c1'][layer]);path(a,[[x,peak],[x-r*.30,peak+(base-peak)*.30],[x-r*.03,peak+(base-peak)*.24],[x+r*.20,peak+(base-peak)*.39],[x+r*.33,peak+(base-peak)*.33]],'#dae8f1');}}
   a.fillStyle=gradient(a,0,h*.45,0,h,[[0,'#d8e3eb'],[.6,'#c0d2e5'],[1,'#a5bdd7']]);a.fillRect(0,h*.52,w,h*.48);
   for(let j=0;j<11;j++){let x=rand()*w,y=h*(.50+rand()*.12);ell(a,x,y,w*(.07+rand()*.12),h*(.025+rand()*.018),'#e5edf5');}
   for(let i=0;i<30;i++){let x=i*w/29,y=h*(.54+rand()*.03),size=h*(.07+rand()*.04);a.drawImage(trees[0],x-size*.35,y-size,size*.7,size);}
  });
 }
 function resize(w,h){W=w;H=h;background();seed=245;forest=Array.from({length:28},(_,i)=>({d:i*38,l:(i%2?1:-1)*(1.22+rand()*.90),v:i%5===0?1:0}));snow=Array.from({length:44},()=>({x:rand(),y:rand(),s:.5+rand()*2.2,v:.07+rand()*.14}));}
 const project=(z,lane,dist)=>{const p=1/(1+Math.max(-17,z)/88),curve=(Math.sin((dist+z)*.008)-Math.sin(dist*.008))*Math.min(W*.17,110)*(1-p),half=Math.min(W*.43,H*.80)*p;return {x:W*.5+curve+lane*half,y:H*.415+p*H*.43,p,half};};
 function road(dist){
  let L=[],R=[],Lo=[],Ro=[];for(let z=600;z>=0;z-=12){let p=project(z,0,dist);L.push([p.x-p.half,p.y]);R.push([p.x+p.half,p.y]);Lo.push([p.x-p.half*1.105,p.y]);Ro.push([p.x+p.half*1.105,p.y]);}
  const near=project(0,0,dist),extend=Math.min(W*.5,near.half*1.2);L.push([W*.5-extend,H]);R.push([W*.5+extend,H]);Lo.push([W*.5-extend*1.105,H]);Ro.push([W*.5+extend*1.105,H]);
  path(g,[...Lo,...Ro.slice().reverse()],'#a4bed5');path(g,[...L,...R.slice().reverse()],gradient(g,0,H*.42,0,H,[[0,'#cfdeed'],[.48,'#e5eff9'],[1,'#eaf2fa']]));
  for(let l of [-.54,.54]){let p=[];for(let i=600;i>=0;i-=15){let a=project(i,l,dist);p.push([a.x,a.y]);}line(g,p,'#aabfd248',2);}
  for(let k=0;k<18;k++){let z=((k*37-dist)%666+666)%666;if(z>600)continue;let p=project(z,(k%3-1)*.75,dist);ell(g,p.x,p.y,p.p*4,p.p*1.4,'#fff9e9aa');}
 }
 function snowflakes(t,fast){for(let f of snow){let x=((f.x+t*.012*(fast?3:1))%1)*W,y=((f.y+t*f.v*(fast?1.7:.6))%1)*H;ell(g,x,y,f.s,f.s*(fast?1.65:1),'#fff9f2aa')}}
 function draw(state){let {dist,x,t,stage,objects,shake,score,arrivalTime=0,effectTime=-10,effectKind=""}=state;g.drawImage(bg,0,0,W,H);if(stage==='arrival'||stage==='finished'){
    let s=Math.min(W*.76,H*.82),xx=W*.5,yy=H*.75;g.drawImage(trees[1],xx-s*.86,yy-s*.75,s*.54,s*.8);g.drawImage(trees[1],xx+s*.38,yy-s*.79,s*.56,s*.82);
    ell(g,xx,yy,s*.62,s*.16,'#e2e8f3');g.drawImage(cabin,xx-s*.5,yy-s*.76,s,s*.715);
    for(let i=0;i<5;i++){let p=(t*.32+i*.21)%1,sz=s*(.018+p*.025);ell(g,xx+s*.17+p*s*.09,yy-s*.70-p*s*.20,sz,sz*.72,'#e5dfeb55');}
    let u=clamp((t-arrivalTime)/1.5,0,1);u=u*u*(3-2*u);const r=Math.min(W*.40,H*.38)*(1.13-u*.13),rideY=Math.min(H-r*.72-3,H*.79-r*.17+(1-u)*H*.075);g.drawImage(sled,xx-r*.5,rideY,r,r*.72);for(let i=0;i<7;i++){let a=t*.8+i*TAU/7;star(g,xx+Math.cos(a)*s*.27,yy-s*.54+Math.sin(a)*s*.12,3+Math.sin(a)*1.6,'#ffe7b9');}if(u>.78){g.save();g.globalAlpha=Math.min(1,(u-.78)*5);g.font='bold '+Math.max(16,s*.058)+'px Georgia';g.textAlign='center';g.fillStyle='#ffe5b3';g.fillText('♡',xx,yy-s*.73-8-Math.sin(t*2)*3);g.restore();}snowflakes(t,false);if(t-arrivalTime<.6&&stage==='arrival'){g.fillStyle='rgba(239,244,255,'+(.24*(1-(t-arrivalTime)/.6))+')';g.fillRect(0,0,W,H);}return;
  }
  g.save();g.translate(shake?Math.sin(t*58)*shake*3:0,0);road(dist);
  let items=[];for(let f of forest){let z=((f.d-dist)%1050+1050)%1050;if(z<600)items.push({...f,z,type:'side'});}
  for(let o of objects){let z=o.d-dist;if(z>=-17&&z<=600&&(!o.used||o.passed))items.push({...o,z});}
  for(let k=0;k<6;k++){let z=((k*105-dist)%630+630)%630;if(z<600)for(let l of [-1.08,1.08])items.push({z,l,type:'lamp'});}
  items.sort((a,b)=>b.z-a.z);
  for(let o of items){g.save();if(o.passed)g.globalAlpha=clamp((o.z+17)/22,0,1);let p=project(o.z,o.l,dist),s=Math.min(H*.53,W*.42)*p.p;if(o.type==='star'){let r=Math.max(4,s*.15),y=p.y-s*.34;ell(g,p.x,y,r*3,r*3,radial(g,p.x,y,r*3,'#ffd68a66'));star(g,p.x,y,r*(1+.09*Math.sin(t*5+o.d)),'#ffe5a3');}else if(o.type==='lamp'){let h=s*.68;g.drawImage(lantern,p.x-h*.28,p.y-h,h*.56,h);}else{let h=s*(o.type==='side'?1.35:.89);g.drawImage(trees[o.v||0],p.x-h*.35,p.y-h,h*.70,h);}g.restore();}
  let p=project(0,x,dist),s=Math.min(W*.35,H*.46),y=p.y-s*.62+Math.sin(t*13)*(stage==='ride'?1.3:0);g.drawImage(sled,p.x-s*.5,y,s,s*.72);
  if(stage==='ride'){for(let i=0;i<12;i++){let a=(i*.13+t*1.6)%1;ell(g,p.x+(i%2?-1:1)*(s*.2+a*s*.32),p.y+a*H*.095,1+a*2,1+a,'#ffffffaa');}}
  g.restore();if(t-effectTime<.7&&stage==='ride'){let u=(t-effectTime)/.7,p=project(0,x,dist),r=Math.min(W*.15,H*.12);g.save();g.globalAlpha=1-u;for(let i=0;i<8;i++){let a=i*TAU/8,xx=p.x+Math.cos(a)*r*u*1.8,yy=p.y-r+Math.sin(a)*r*u*.8;if(effectKind==='star')star(g,xx,yy,4+3*(1-u),'#ffdc99');else ell(g,xx,yy,4+u*2,2+u,'#fff5e5');}g.restore();}snowflakes(t,stage==='ride');
 }
 return {resize,draw,project};
};
