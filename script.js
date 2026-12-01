// Edita las sorpresas aquí. Puedes añadir image: "foto.jpg" y link: "https://...".
const gifts = {
  1: {title:"Nuestro diciembre comienza", text:`Quería empezar este 1 de Diciembre con algo bonito mi amorcito, algo fuera de lo común digamosle de esa manera, quería hacerte acuerdo que eres mi vida entera y siempre lo serás.

Recuerdas ese 10 de Febrero? Es el día en el que nos vimos por primera vez... Verdaderamente fue una experiencia muy linda para mi porque aunque yo hablaba y decía cualquier cosa para que te rieras y usted más reservada porque recién nos conocíamos pues sentí una conexión especial que fue el cual nos empezó a unir más y más y más hasta llegar al día que nos encontramos hoy, hoy 1 de Diciembre.

Eres mi espíritu de la navidad amor, la persona que más he visto entusiasmada por la navidad genuinamente  y eres mi lucesita en la oscuridad. <3`, image:"foto-dia1.jpg"},
  24: {title:"Feliz Nochebuena", text:"Que esta Navidad esté llena de momentos bonitos y recuerdos especiales. Con amor, A+M."}
};
const YEAR=2026, ZONE="America/Guayaquil";
const $=id=>document.getElementById(id);
const order=[7,15,1,22,24,4,13,9,20,18,2,11,5,17,8,21,3,14,23,6,16,10,19,12];
const colors=["cream","wine","red","cream","gold","cream","wine","red","green"];
let opened=[];try{opened=JSON.parse(localStorage.getItem("am-opened-2026")||"[]");if(!Array.isArray(opened))opened=[]}catch{}
function unlockAt(day){return new Date(`${YEAR}-12-${String(day).padStart(2,"0")}T00:00:00-05:00`).getTime()}
function available(day){return Date.now()>=unlockAt(day)}
function countdown(day){let s=Math.max(0,Math.ceil((unlockAt(day)-Date.now())/1000));return `${Math.floor(s/86400)} días, ${Math.floor(s%86400/3600)} h, ${Math.floor(s%3600/60)} min y ${s%60} s`}
let current=null, letterOpen=false;
function render(){const grid=$("days");grid.replaceChildren();order.forEach((day,i)=>{const b=document.createElement("button");b.className=`tile ${day===24?"gold":colors[i%colors.length]} ${[1,9,17,23].includes(day)?"wide":""} ${[13,5].includes(day)?"tall":""} ${opened.includes(day)?"opened":""}`;const status=document.createElement("small");status.textContent=available(day)?(opened.includes(day)?"♥ Abierto":"✦ Abrir"):"🔒";const n=document.createElement("strong");n.textContent=day;b.append(status,n);b.setAttribute("aria-label",`Día ${day}, ${available(day)?"disponible":"bloqueado"}`);b.onclick=()=>showGift(day);grid.append(b)});$("progress").textContent=`${order.filter(available).length} de 24 sorpresas disponibles · Hora de Ecuador`}
function fillGift(day){const ready=available(day),g=gifts[day];const special=ready&&day===1; $("envelope").hidden=!special; $("envelope-hint").hidden=!special||letterOpen; $("letter").hidden=special&&!letterOpen; $("letter-signature").hidden=!special; $("letter").classList.toggle("special-letter",special);$("gift-date").textContent=`${day} DE DICIEMBRE`;$("gift-icon").textContent=ready?"♥":"🔒";$("gift-title").textContent=ready?(g?.title||"Una sorpresa en camino"):"Aún no es el momento";$("gift-text").textContent=ready?(g?.text||"Este regalito todavía se está preparando. Vuelve pronto."):`Podrás abrir esta sorpresa en:\n${countdown(day)}`;const img=$("gift-image"),link=$("gift-link");img.hidden=!(ready&&g?.image);if(!img.hidden){if(img.getAttribute("src")!==g.image)img.src=g.image;}else img.removeAttribute("src");link.hidden=!(ready&&g?.link);if(!link.hidden)link.href=g.link;else link.removeAttribute("href");if(ready&&g&&!opened.includes(day)){opened.push(day);try{localStorage.setItem("am-opened-2026",JSON.stringify(opened))}catch{}render()}}
function showGift(day){letterOpen=false; $("envelope").classList.remove("unsealed"); $("envelope").setAttribute("aria-expanded","false"); current=day;fillGift(day);$("gift").showModal()}
$("envelope").onclick=()=>{if(current!==1||!available(1)||letterOpen)return;letterOpen=true;$("envelope").classList.add("unsealed");$("envelope").setAttribute("aria-expanded","true");fillGift(1);};
$("close").onclick=$("done").onclick=()=>$("gift").close();$("gift").addEventListener("close",()=>current=null);
const ambient=$("ambient"), waveAudio=$("wave-audio");
ambient.volume=.55; waveAudio.volume=.55;
let entering=false, portalPlaying=false;
const ambientEnable=$("ambient-enable"), ambientStatus=$("ambient-status");
async function startAmbient(){
 if(entering || $("welcome").hidden) return;
 try { await ambient.play(); ambientEnable.hidden=true; ambientStatus.hidden=true; }
 catch(e){ if(entering)return; ambientEnable.hidden=false; ambientStatus.hidden=e.name==="NotAllowedError"; ambientStatus.textContent="No se pudo cargar el ambiente. Comprueba el MP3."; }
}
ambientEnable.addEventListener("click", startAmbient);
ambient.addEventListener("playing",()=>{ambientEnable.hidden=true;ambientStatus.hidden=true;});
ambient.addEventListener("error",()=>{if(!entering){ambientEnable.hidden=false;ambientStatus.hidden=false;ambientStatus.textContent="No se pudo cargar el ambiente. Comprueba el MP3.";}});
startAmbient();
document.addEventListener("click",e=>{if(!e.target.closest("#enter, #ambient-enable"))startAmbient();});
$("enter").onclick=()=>{
 const button=$("enter"), transition=$("portal-transition");
 if(entering)return; entering=true; button.disabled=true;
 ambient.pause(); ambient.currentTime=0;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 button.classList.add('open');
 document.body.classList.add('entering-portal');
 transition.hidden=false;
 // El efecto original dura 2.5 s. El reloj de audio dirige las ondas cuando está disponible.
 const duration=2.5, started=performance.now();
 let audioStarted=false, revealed=false;
 // Reutilizar el reproductor que se activa con el toque, incluso durante la transición.
 portalPlaying=true; media.src=waveAudio.getAttribute("src"); media.volume=.55;
 media.play().then(()=>{audioStarted=true;}).catch(()=>{});
 const frames=[...transition.querySelectorAll('span')];
 function tick(now){
  const elapsed=(now-started)/1000;
  const t=audioStarted&&!media.ended ? media.currentTime : elapsed;
  frames.forEach((frame,i)=>{const x=(t-i*.20)/1.3;const active=x>=0&&x<=1&&!reduced;frame.style.opacity=active?String(.65*Math.sin(Math.PI*x)): '0';frame.style.transform=`translate(-50%,-50%) scale(${.05+11*Math.pow(Math.max(0,Math.min(1,x)),2)})`;});
  if(!revealed&&((audioStarted&&media.ended)||t>=duration||elapsed>=duration+1.5)){
   revealed=true;portalPlaying=false;media.volume=.45;$("volume").value=45;random=true;$("shuffle").setAttribute("aria-pressed","true");refill();selectTrack(bag.pop()??0);$("welcome").hidden=true;$("calendar").hidden=false;$("music").hidden=false;document.body.classList.remove('portal-home');render();window.scrollTo(0,0);transition.classList.add('portal-exit');setTimeout(()=>{transition.hidden=true;document.body.classList.remove('entering-portal');},reduced?0:550);return;
  }requestAnimationFrame(tick);
 }requestAnimationFrame(tick);
};
let last=order.filter(available).length;setInterval(()=>{const count=order.filter(available).length;if(count!==last){last=count;render()}if(current!==null)fillGift(current)},1000);
for(let i=0;i<24;i++){const f=document.createElement("span");f.className="flake";f.textContent=i%6===0?"✧":"•";f.style.left=Math.random()*100+"%";f.style.animationDuration=7+Math.random()*12+"s";f.style.animationDelay=-Math.random()*15+"s";$("snow").append(f)}
// Playlist: archivos de audio autorizados en la carpeta musica.
const tracks = [
["Noche de paz","Villancico tradicional","01.mp3"],
["Ven a mi casa esta Navidad","Luis Aguilé","02.mp3"],
["Sólo tú","Coro de Tajamar","03.mp3"],
["Tutaina","Mundo Canticuentos","04.mp3"],
["Cielito lindo","Los Niños Cantores de Navidad","05.mp3"],
["Selfish Pretty Girl","Kevin Kaarl","06.mp3"],
["From The Start","Laufey","07.mp3"],
["Cuando el agua hirviendo","Milo J y Silvana Estrada","08.mp3"]];
const media=$("tracks"); let track=-1, random=true, repeat=false, bag=[], history=[];
const fmt=t=>Number.isFinite(t)?`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`:"0:00";
function refill(){bag=tracks.map((_,i)=>i).filter(i=>i!==track);for(let i=bag.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[bag[i],bag[k]]=[bag[k],bag[i]]}}
function paint(){const t=tracks[track<0?0:track];$("track-title").textContent=t[0];$("track-artist").textContent=t[1];$("play").textContent=media.paused?"▶":"Ⅱ";$("play").setAttribute("aria-label",media.paused?"Reproducir":"Pausar");$("playlist").querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===track));}
async function start(){try{await media.play();$("audio-status").textContent="";$("music").textContent="♫ Música"}catch(e){$("audio-status").textContent=e.name==="NotAllowedError"?"Tu navegador requiere un toque para iniciar la música.":"No se pudo reproducir. Comprueba el archivo MP3 y vuelve a tocar reproducir.";$("music").textContent="♫ Activar música";}paint()}
function selectTrack(i,play=true,remember=true){if(remember&&track>=0&&track!==i)history.push(track);track=i;bag=bag.filter(n=>n!==i);media.src='musica/'+tracks[i][2];$("audio-status").textContent="";paint();if(play)start()}
function advance(){if(random){if(!bag.length)refill();selectTrack(bag.pop()??0)}else selectTrack((track+1)%tracks.length)}
tracks.forEach((t,i)=>{const b=document.createElement('button');b.textContent=`${i+1}. ${t[0]} · ${t[1]}`;b.onclick=()=>selectTrack(i);$("playlist").append(b)});
$("music").onclick=()=>{if(media.paused && $("music").textContent.includes("Activar"))start();const p=$("player");p.hidden=!p.hidden;$("music").setAttribute('aria-expanded',String(!p.hidden))};$("hide-player").onclick=()=>{$("player").hidden=true;$("music").setAttribute('aria-expanded','false')};
$("play").onclick=()=>{if(track<0){refill();selectTrack(random?bag.pop():0)}else if(media.paused)start();else media.pause()};
$("next").onclick=advance;$("prev").onclick=()=>{if(media.currentTime>3){media.currentTime=0;return}if(history.length)selectTrack(history.pop(),true,false);else selectTrack((track+tracks.length-1)%tracks.length)};
$("shuffle").onclick=()=>{random=!random;refill();$("shuffle").setAttribute('aria-pressed',String(random))};$("repeat").onclick=()=>{repeat=!repeat;$("repeat").setAttribute('aria-pressed',String(repeat))};
media.volume=.45;$("volume").oninput=()=>{media.volume=Number($("volume").value)/100};$("seek").oninput=()=>{if(Number.isFinite(media.duration))media.currentTime=media.duration*Number($("seek").value)/1000};
function updateTime(){$("elapsed").textContent=fmt(media.currentTime);$("duration").textContent=fmt(media.duration);$("seek").value=Number.isFinite(media.duration)&&media.duration>0?Math.round(media.currentTime/media.duration*1000):0}
['timeupdate','loadedmetadata','durationchange','emptied'].forEach(e=>media.addEventListener(e,updateTime));['play','pause'].forEach(e=>media.addEventListener(e,paint));media.addEventListener('ended',()=>{if(portalPlaying)return;if(repeat){media.currentTime=0;start()}else advance()});media.addEventListener('error',()=>{$("audio-status").textContent="Archivo de audio no disponible.";paint()});paint();render();
