// Día 18: notas, progreso y carta. No crea ni modifica ninguna pista de audio.
const reasons18 = [
 ["Tu sonrisita", "Me gusta imaginar esa sonrisita tuya cuando encuentras una de mis sorpresitas. Ojalá pueda regalarte muchísimas más."],
 ["Tu forma de ser", "Me encanta que seas tú, con tus ocurrencias, tus gustos y esas cositas que te hacen tan especial para mí."],
 ["Tus ojitos", "Hay algo en tus ojitos que me hace querer quedarme un ratito más contigo."],
 ["Tu risa", "Quiero que nunca nos falten motivos para reírnos juntos, incluso de las cosas más bobitas."],
 ["Tus detallitos", "Me gusta lo mucho que pueden significar las cosas pequeñitas cuando vienen de ti."],
 ["Tu ternura", "Eres mi copito de nieve, y me nace cuidarte y hacerte sentir querida."],
 ["Tu lado divertido", "Amo poder ser un tontito contigo y no tener que tomar en serio absolutamente todo."],
 ["Nuestros mensajitos", "Hasta una conversación sencilla contigo puede hacer que un día común se convierta en un recuerdo bonito."],
 ["Tus gustos", "Me encanta aprender sobre las cositas que te gustan y pensar cómo sorprenderte con ellas."],
 ["Tu confianza", "Quiero que a mi ladito siempre puedas ser tú misma, con tus días buenos y también con los difíciles."],
 ["Nuestros recuerdos", "Me encanta lo que hemos construido poquito a poquito. Cada recuerdo tiene un lugarcito en mi corazón."],
 ["Tu compañía", "No hace falta que hagamos algo extraordinario. Compartir el ratito contigo ya es bonito."],
 ["Tu esfuerzo", "Admiro que sigas adelante incluso cuando las cosas se complican. Nunca olvides lo mucho que vales, amor."],
 ["Tu manera de sentir", "Quiero escuchar lo que sientes, entenderte mejor y acompañarte con paciencia."],
 ["Nuestras canciones", "Me gusta que una canción pueda recordarme a ti de repente y convertir cualquier lugar en un pedacito de nosotros."],
 ["Tus sueños", "Quiero verte cumplir tus sueños, celebrar tus logros y estar ahí para recordarte que puedes confiar en ti."],
 ["Nuestro futuro", "Me ilusiona pensar en todas las cositas que todavía nos quedan por descubrir, sin prisa, juntitos."],
 ["Simplemente tú", "No necesito dieciocho motivos para quererte. Me basta con que seas tú, mi linda Madeline. ♡"]
];
function openReasons18(){
 if(!available(18))return;
 let d=document.getElementById('reasons18');
 if(d?.open)return;
 if(!d){
  d=document.createElement('dialog'); d.id='reasons18';d.setAttribute('aria-labelledby','r18-title');
  d.innerHTML=`<section class="r18-room"><div class="r18-top"><span>18 de diciembre · A + M</span><button type="button" class="r18-close" aria-label="Volver al calendario">×</button></div>
  <header class="r18-head"><span class="r18-emblem" aria-hidden="true">♡</span><h1 id="r18-title">18 cositas que<br>amo de ti</h1><p>Abre cada sobrecito, mi amor. Dentro te espera una razón por la que me encanta compartir mi vida contigo.</p></header>
  <div class="r18-progress"><span id="r18-count" aria-live="polite"></span><div role="progressbar" aria-label="Notitas leídas" aria-valuemin="0" aria-valuemax="18"><i></i></div></div>
  <div class="r18-layout"><div class="r18-grid" aria-label="Dieciocho sobrecitos"></div><article class="r18-paper" tabindex="-1" aria-live="polite"><span class="r18-paper-number">♡</span><h2>Para mi Madelinda</h2><p>Escoge un sobrecito para descubrir lo que guardé dentro de él.</p><span class="r18-sign">Con amor, Adam.</span></article></div>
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
  final.disabled=seen.size!==18;hint.textContent=seen.size===18?'Ya puedes abrir tu cartita, amor. ♡':'Abre los 18 sobrecitos para descubrir la última carta.';
 }
 function read(i){
  const [title,body]=reasons18[i];selected=i;seen.add(i);
  paper.classList.remove('r18-letter');paper.querySelector('.r18-paper-number').textContent=String(i+1).padStart(2,'0')+' / 18';
  paper.querySelector('h2').textContent=title;paper.querySelector('p').textContent=body;paper.querySelector('.r18-sign').textContent='Con amor, Adam. ♡';
  paper.classList.remove('r18-reveal');void paper.offsetWidth;paper.classList.add('r18-reveal');
  refresh();persist();if(matchMedia('(max-width: 640px)').matches)paper.scrollIntoView({behavior:'smooth',block:'nearest'});
 }
 grid.replaceChildren();
 reasons18.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.className='r18-envelope';b.innerHTML='<span class="r18-fold"></span><span class="r18-seal">♥</span><strong>'+String(i+1).padStart(2,'0')+'</strong>';b.onclick=()=>read(i);grid.append(b);});
 final.onclick=()=>{
  if(seen.size!==18)return;
  selected=-1;refresh();paper.classList.add('r18-letter');
  paper.querySelector('.r18-paper-number').textContent='Para mi amorcito ♡';
  paper.querySelector('h2').textContent='Feliz 18 de diciembre, mi amor';
  paper.querySelector('p').textContent='OLA MI AMOOOR. Hoy quería recordarte que no te quiero solo por un motivo, ni por dieciocho. Te quiero por la personita que eres, por todo lo que hemos compartido y por todas las cositas que todavía nos quedan por vivir. Gracias por ser mi Madelinda. Espero que cada sobrecito te haya arrancado una sonrisita. Te amito muchísimo, mi copito de nieve. ♡';
  paper.querySelector('.r18-sign').textContent='Siempre tuyo, Adam. ♡';
  markRead(18);final.textContent='♥ Cartita abierta';hint.textContent='Puedes volver a leer todas tus notitas cuando quieras.';paper.focus({preventScroll:true});paper.scrollIntoView({behavior:'smooth',block:'nearest'});
 };
 final.textContent='💌 Abrir la cartita final';refresh();
 d.dataset.previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';d.showModal();d.scrollTop=0;
}
