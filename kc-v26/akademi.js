const rooms=[['Eğitim','sinif','Sınıfını seç'],['Yapay Zeka','zeka','Yazıları keşfet'],['Oyunlar','oyun','Oyuna başla'],['Blog','blog','Yazıları oku'],['Hakkımda','yazi/6','Kürşat Hoca ile tanış'],['Keşifler','kesif','Projeleri keşfet']]
const crest='<span class="model"><span>KÇ</span></span>'
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let current=0,entering=false,swiped=false
document.body.classList.add('academy')
$('.logo').innerHTML='<img class="wolf" src="/kc-v26/kurt-logo.webp" alt="">'+'kursatca<b>.com</b>'
$('header').insertAdjacentHTML('beforeend',`<button class="flag" aria-haspopup="dialog" onclick="openMap()">${crest}Harita</button>`)
document.body.insertAdjacentHTML('beforeend',`<dialog aria-label="Site menüsü"><button class="close" aria-label="Kapat" onclick="this.parentElement.close()">×</button>${crest}<h2>Site haritası</h2><div class="map"></div><div class="atlas"></div></dialog>`)
const mapDialog=$('dialog')
mapDialog.addEventListener('click',e=>{if(e.target.closest('a')||e.target===mapDialog)mapDialog.close()})
function openMap(){mapDialog.showModal()}
function music(){playCue('sayfa-sesi',.25)}
function lobby(){return `<div class="hall"></div><div class="dust" aria-hidden="true">${join(Array.from({length:48},(_,i)=>`<span style="left:${(i*67)%100}%;top:${i*37%100}%;animation-delay:-${i*.48}s"></span>`))}</div>
<div class="corners"><a href="#defter">${sign('<path d="M6 9Q15 6 24 13Q33 6 42 9V38Q33 35 24 41Q15 35 6 38ZM24 13V41"/>')}Defterim</a><a href="#slayt">${sign('<circle cx="24" cy="24" r="19"/><path d="M33 14L27 27 15 34 21 21Z"/>')}Slaytlar</a></div>
<div class="doors"><button class="arrow" aria-label="Önceki kapı" onclick="rotateTo(current-1)">‹</button>
${join(rooms.map(([name],i)=>`<button aria-label="${name}" class="portal door${i}" onclick="selectDoor(${i})"><span class="leaf left"></span><span class="leaf right"></span><b class="plaque">${name}</b></button>`))}
<button class="arrow" aria-label="Sonraki kapı" onclick="rotateTo(current+1)">›</button></div>
<div class="caption"><h1>kursatca.com</h1><button aria-live="polite" class="go" onclick="selectDoor(current)"></button></div>
<div class="choices">${join(rooms.map(([name],i)=>`<button onclick="selectDoor(${i})">${name}</button>`))}</div>`}
function rotateTo(n,silent=false){
if(entering)return
const previous=current;current=(n+rooms.length)%rooms.length;if(!silent&&current!==previous)doorTurn()
document.querySelectorAll('.portal').forEach((el,i)=>{let d=(i-current+rooms.length)%rooms.length;d=d===rooms.length-1?3:d===0||d===1?d:2;el.dataset.pos=d;el.tabIndex=d===2?-1:0;el.setAttribute('aria-hidden',d===2);el.setAttribute('aria-label',i===current?rooms[i][2]:rooms[i][0]+' kapısını seç')})
document.querySelectorAll('.choices button').forEach((el,i)=>el.setAttribute('aria-pressed',current===i))
$('.go').textContent=rooms[current][2]+'　→'

}
function selectDoor(i){
if(entering||swiped)return
if(i!==current)return rotateTo(i)
entering=true;unlock(current);$('.doors').classList.add('entering')
setTimeout(()=>{if(entering){entering=false;navigateRoom(rooms[i][1])}},reduced.matches?(on?280:0):1410)
}
function initHall(){
entering=false;document.querySelector('.intro')?.remove()
if(document.body.dataset.view!=='ana')return
main.innerHTML=lobby();rotateTo(current,true);document.title='kursatca.com'
let x=0
$('.doors').ontouchstart=e=>{x=e.touches[0].clientX}
$('.doors').ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>40){swiped=true;rotateTo(current-Math.sign(dx));setTimeout(()=>swiped=false,400)}}
document.onkeydown=e=>{if(mapDialog.open)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();rotateTo(current+(e.key==='ArrowRight'?1:-1))}}
}
window.addEventListener('hashchange',initHall);initHall()
if(!reduced.matches&&document.body.dataset.view==='ana'){
document.body.insertAdjacentHTML('beforeend',`<button class="intro" onclick="this.remove()" aria-label="Açılışı geç">${crest}<strong>kursatca.com</strong><span>Açılışı geç</span></button>`)
setTimeout(()=>$('.intro')?.remove(),2350)
}
function halls(){
if(document.body.dataset.view!=='sinif'||!$('.ports'))return
let play=false
$('.ports').innerHTML=join(D.map((d,i)=>link((play?'tur/':'sinif/')+d.sinif,`<div class="badgeV" style="background-position:${(i%4)*100/3}% ${i<4?0:100}%"></div><div><strong>${d.sinif}. sınıf</strong><small>${d.ders}</small></div><b>${play?'Oyna':d.uniteler.length+' ünite'} →</b>`,'')))
}
window.addEventListener('hashchange',halls);halls()
