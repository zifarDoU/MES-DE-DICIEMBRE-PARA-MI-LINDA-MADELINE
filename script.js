// Edita las sorpresas aquí. Puedes añadir image: "foto.jpg" y link: "https://...".
const gifts = {
  1: {title:"Nuestro diciembre comienza", text:"Hoy empieza un pequeño calendario que preparé especialmente para ti. Espero que cada sorpresa te saque una sonrisa. ¡Feliz inicio de diciembre! ♥"},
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
let current=null;
function render(){const grid=$("days");grid.replaceChildren();order.forEach((day,i)=>{const b=document.createElement("button");b.className=`tile ${day===24?"gold":colors[i%colors.length]} ${[1,9,17,23].includes(day)?"wide":""} ${[13,5].includes(day)?"tall":""} ${opened.includes(day)?"opened":""}`;const status=document.createElement("small");status.textContent=available(day)?(opened.includes(day)?"♥ Abierto":"✦ Abrir"):"🔒";const n=document.createElement("strong");n.textContent=day;b.append(status,n);b.setAttribute("aria-label",`Día ${day}, ${available(day)?"disponible":"bloqueado"}`);b.onclick=()=>showGift(day);grid.append(b)});$("progress").textContent=`${order.filter(available).length} de 24 sorpresas disponibles · Hora de Ecuador`}
function fillGift(day){const ready=available(day),g=gifts[day];$("gift-date").textContent=`${day} DE DICIEMBRE`;$("gift-icon").textContent=ready?"♥":"🔒";$("gift-title").textContent=ready?(g?.title||"Una sorpresa en camino"):"Aún no es el momento";$("gift-text").textContent=ready?(g?.text||"Este regalito todavía se está preparando. Vuelve pronto."):`Podrás abrir esta sorpresa en:\n${countdown(day)}`;const img=$("gift-image"),link=$("gift-link");img.hidden=!(ready&&g?.image);if(!img.hidden)img.src=g.image;else img.removeAttribute("src");link.hidden=!(ready&&g?.link);if(!link.hidden)link.href=g.link;else link.removeAttribute("href");if(ready&&g&&!opened.includes(day)){opened.push(day);try{localStorage.setItem("am-opened-2026",JSON.stringify(opened))}catch{}render()}}
function showGift(day){current=day;fillGift(day);$("gift").showModal()}
$("close").onclick=$("done").onclick=()=>$("gift").close();$("gift").addEventListener("close",()=>current=null);
$("enter").onclick=()=>{$("enter").classList.add("open");setTimeout(()=>{$("welcome").hidden=true;$("calendar").hidden=false;render();window.scrollTo(0,0)},650)};
let last=order.filter(available).length;setInterval(()=>{const count=order.filter(available).length;if(count!==last){last=count;render()}if(current!==null)fillGift(current)},1000);
for(let i=0;i<24;i++){const f=document.createElement("span");f.className="flake";f.textContent=i%6===0?"✧":"•";f.style.left=Math.random()*100+"%";f.style.animationDuration=7+Math.random()*12+"s";f.style.animationDelay=-Math.random()*15+"s";$("snow").append(f)}
// Melodía original sencilla, sintetizada en el navegador. No requiere archivos de audio.
let audio,timer,playing=false,step=0;const melody=[60,64,67,72,69,67,64,62,65,69,72,74,71,67,64,60];
function note(){if(!playing)return;const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type="sine";o.frequency.value=440*2**((melody[step++%melody.length]-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.065,t+.04);v.gain.exponentialRampToValueAtTime(.001,t+.65);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.7)}
$("music").onclick=async()=>{try{if(!playing){audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();playing=true;note();timer=setInterval(note,650)}else{playing=false;clearInterval(timer);await audio.suspend()}$("music").textContent=playing?"♫ Pausar":"♫ Música";$("music").setAttribute("aria-pressed",String(playing))}catch{$("music").textContent="Audio no disponible"}};
render();
