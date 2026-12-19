// Día 18: notas, progreso y carta. No crea ni modifica ninguna pista de audio.
const reasons18 = [
  [
    "Tu hermosa sonrisa.",
    "Me gusta ver esa sonrisita tuya cuando me miras, me gusta imaginarme que podré ver el resto de mi vida esa sonrisa."
  ],
  [
    "Tu forma de ser.",
    "Me encanta que seas tú sabes amor, tus ocurrencias, tus locuras, tus abracitos, tus besitos y esas cositas que me hacen sentir que estoy con la personita correcta."
  ],
  [
    "Tus lindos ojitos.",
    "Sabes amor, tienes unos ojitos muy lindos, unos ojitos achinaditos que me hipnotizan, que me hace quererte y amarte toda la vida."
  ],
  [
    "Tu risa.",
    "Tu risa es de lo más contagiosa amor, quiero nunca nos falten motivos para reírnos juntos y poder oírte una y otra vez mi agusita."
  ],
  [
    "Tus detallitos.",
    "Me ENCANTAN tus detallitos amorcito mío, así como los pequeños y los grandes, cada uno los aprecio con mi corazón y con mi almita mi amorcito, amo lo mucho que te esfuerzas por mí."
  ],
  [
    "Tu ternura.",
    "Me encanta cuando me tratas así bien bonito, te me haces bien tierna mi copito de nieve, te veo y me nace hacerte sentir querida."
  ],
  [
    "Tu humor.",
    "Amo poder ser un tontito contigo, tirarte chistes y que te rías amorcito ooo que me mires con una caroota pero yo sé que te gustó SJSKSJKSJ."
  ],
  [
    "Tus mensajitos.",
    "Hasta la conversación más sencilla contigo hace que mis días comunes se convierta en un recuerdo muy bonito."
  ],
  [
    "Tus gustos.",
    "Me encanta aprender sobre las cositas que te gustan y ponerme a cranear cómo sorprenderte con ellas más que todo en el calendario mi amor JKSKSSJK."
  ],
  [
    "Tu confianza conmigo.",
    "Amo que me tengas la misma confianza a mí que yo a ti amor, eso hace que nos llevemos de una manera muy bonita y muy sana, hace que podamos estar juntitos tanto en los días buenos y también en los no tan buenos."
  ],
  [
    "Nuestros recuerdos.",
    "Me encanta lo que hemos construido mi amorcito. Cada recuerdo, cada experiencia que hemos pasado tiene un lugarcito muy especial en mi corazón."
  ],
  [
    "Tu compañía.",
    "Compartir un ratito contigo es bonito y siempre hace que mi corazoncito se sienta bien."
  ],
  [
    "Tu esfuerzo.",
    "Admiro que sigas adelante incluso cuando las cosas no son exactamente fáciles. Eres absolutamente capaz de todo amor de verdad. Nunca olvides lo mucho que vales mi amor."
  ],
  [
    "Tu manera de escucharme.",
    "Me gusta saber que siempre que te digo algo que escuchas, que me hagas sentir escuchado y amado me encanta simplemente."
  ],
  [
    "Canciones que me recuerdan a ti.",
    "Me gusta que una canción bonita sea capaz de recordarme momentos bonitos los cuales hemos pasado y sentir que verdaderamente he sido y soy feliz."
  ],
  [
    "Tus sueños.",
    "Quiero verte cumplir tus sueños amorcito mío, quiero celebrar tus logros, estar ahí para recordarte que puedes confiar en ti y que siempre confié en ti."
  ],
  [
    "Nuestro futuro.",
    "Me ilusiona pensar que aún nos falta mucho por vivir juntos, pensar en todas las cositas que todavía nos quedan por descubrir, nuevas experiencias, siempre juntitos."
  ],
  [
    "Simplemente tú.",
    "Me harían falta muchísimos puntos para seguir describiendo pero, amor te puedo decir que te amo con todo mi corazón y ser, amor que seas tú mi linda Madeline. ♡"
  ]
];
function openReasons18(){
 if(!available(18))return;
 let d=document.getElementById('reasons18');
 if(d?.open)return;
 if(!d){
  d=document.createElement('dialog'); d.id='reasons18';d.setAttribute('aria-labelledby','r18-title');
  d.innerHTML=`<section class="r18-room"><div class="r18-top"><span>18 de diciembre · A + M</span><button type="button" class="r18-close" aria-label="Volver al calendario">×</button></div>
  <header class="r18-head"><span class="r18-emblem" aria-hidden="true">♡</span><h1 id="r18-title">18 cositas que amo de ti y de nuestra relación.</h1><p>Abre los 18 sobrecitos mi amor. Dentro te espera una razón por la que me encanta compartir mi vida contigo.</p></header>
  <div class="r18-progress"><span id="r18-count" aria-live="polite"></span><div role="progressbar" aria-label="Notitas leídas" aria-valuemin="0" aria-valuemax="18"><i></i></div></div>
  <div class="r18-layout"><div class="r18-grid" aria-label="Dieciocho sobrecitos"></div><article class="r18-paper" tabindex="-1" aria-live="polite"><span class="r18-paper-number">♡</span><h2>Para mi Madelinda</h2><p>Revisa los 18 sobrecitos para que descubras lo que guardé dentro amor.</p><span class="r18-sign">Te amito mi amorcitooo.</span></article></div>
  <button type="button" class="r18-final" disabled>💌 Abrir la cartita final</button><p class="r18-hint">Abre los 18 sobrecitos para descubrir la última carta.</p></section>`;
  document.body.append(d);
  d.querySelector('.r18-close').onclick=()=>d.close();
  d.addEventListener('close',()=>{document.body.style.overflow=d.dataset.previousOverflow||'';showNextAchievement();});
 }
 const raw=progressState.reasons18;
 const seen=new Set(Array.isArray(raw?.seen)?raw.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<18):[]);
 if(readDay(18)) reasons18.forEach((_,i)=>seen.add(i));
 const grid=d.querySelector('.r18-grid'), paper=d.querySelector('.r18-paper'), final=d.querySelector('.r18-final'), hint=d.querySelector('.r18-hint');
 let selected=-1;
 function persist(){progressState.reasons18={seen:[...seen]};if(!localPreview)saveProgress();}
 function refresh(){
  d.querySelector('#r18-count').textContent=seen.size+' de 18 notitas abiertas';
  d.querySelector('[role=progressbar]').setAttribute('aria-valuenow',seen.size);
  d.querySelector('.r18-progress i').style.width=(seen.size/18*100)+'%';
  [...grid.children].forEach((b,i)=>{b.classList.toggle('r18-read',seen.has(i));b.classList.toggle('r18-selected',i===selected);b.setAttribute('aria-pressed',String(i===selected));b.setAttribute('aria-label','Sobre '+(i+1)+(seen.has(i)?', abierto':', cerrado'));});
  final.disabled=seen.size!==18;hint.textContent=seen.size===18?'Ya puedes abrir tu cartita mi espiritu de la navidad. ♡':'Abre los 18 sobrecitos para descubrir la última carta.';
 }
 function read(i){
  const [title,body]=reasons18[i];selected=i;seen.add(i);
  paper.classList.remove('r18-letter');paper.querySelector('.r18-paper-number').textContent=String(i+1).padStart(2,'0')+' / 18';
  paper.querySelector('h2').textContent=title;paper.querySelector('p').style.whiteSpace='';paper.querySelector('p').textContent=body;paper.querySelector('.r18-sign').textContent='Te amito mi amorcitooo.';
  paper.classList.remove('r18-reveal');void paper.offsetWidth;paper.classList.add('r18-reveal');
  refresh();persist();if(matchMedia('(max-width: 640px)').matches)paper.scrollIntoView({behavior:'smooth',block:'nearest'});
 }
 grid.replaceChildren();
 reasons18.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.className='r18-envelope';b.innerHTML='<span class="r18-fold"></span><span class="r18-seal">♥</span><strong>'+String(i+1).padStart(2,'0')+'</strong>';b.onclick=()=>read(i);grid.append(b);});
 final.onclick=()=>{
  if(seen.size!==18)return;
  selected=-1;refresh();paper.classList.add('r18-letter');
  paper.querySelector('.r18-paper-number').textContent='Para mi amorcito ♡';
  paper.querySelector('h2').textContent='FELIZ 18 DE DICIEMBRE MI NIÑA HERMOSAAAAAAA.';
  paper.querySelector('p').style.whiteSpace='pre-line';paper.querySelector('p').textContent='OLA MI AMOOORCITOOOOO. Hoy quería recordarte varias cositas mi amorcito, decir motivos por los cuales te amito a ti y a nuestra relación. Te amito mucho amor, por ser la personita que eres, por todo lo que hemos compartido, por todo lo que he sentido en este tiempo, por ser una personita tan colaborativa, por tratarnos bien bonito SSJSJK, por demostrarme tu amor de gran manera, por ser una personita humilde, por todas las cositas que todavía nos quedan por vivir y todas las ilusiones que tenemos nosotros hacia nuestro futuro. Gracias por ser mi tú misma, siendo tú misma tienes mi corazoncito entero mi amor. Espero que cada sobrecito te haya sacado una sonrisita esas de las que a mí me gustan amor.\nTe amito muchísimo mi copito de nieve, eres la niña más bonita de este mundito y de todos los munditos existentes. ♡';
  paper.querySelector('.r18-sign').textContent='Gracias por ser tú. ♡';
  markRead(18);final.textContent='♥ Cartita abierta';hint.textContent='Puedes volver a leer todas tus notitas cuando quieras.';paper.focus({preventScroll:true});paper.scrollIntoView({behavior:'smooth',block:'nearest'});
 };
 final.textContent='💌 Abrir la cartita final';refresh();
 d.dataset.previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';d.showModal();d.scrollTop=0;
}
