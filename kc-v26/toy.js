const sounds=new Map(), ambience=new Audio('/kc-v26/salon-muzik.mp3')
ambience.preload='none';ambience.volume=.22
let lastSwitch=-Infinity
function playCue(key,volume=0.35,rate=1){
 if(!on||document.hidden)return
 if(!sounds.has(key))sounds.set(key,new Audio('/kc-v26/'+key+'.mp3'))
 const a=sounds.get(key)
 a.pause();a.currentTime=0;a.volume=volume;a.playbackRate=rate
 a.play().catch(()=>{})
}
function doorTurn(){
 if(performance.now()-lastSwitch<245)return
 lastSwitch=performance.now()
 playCue('gecis',.32,.94+current*.023)
}
function unlock(){
 playCue('kilit',.42)
 setTimeout(()=>{if(entering)playCue('ahsap',.42,.91)},310)
}
function soundscape(){
 if(!on||document.hidden)for(const a of sounds.values())a.pause()
 if(on&&!document.hidden&&document.body.dataset.view==='ana'&&!ambience.ended)ambience.play().catch(()=>{})
 else ambience.pause()
}
function displaySound(){
 $('#ses').textContent=on?'♫ Ses açık':'♫ Ses kapalı'
 $('#ses').setAttribute('aria-pressed',on)
}
function restoreSound(){
 try{on=localStorage.getItem('kursatca-muted')!=='1'}catch{on=true}
 displaySound()
 soundscape()
}
$('#ses').onclick=()=>{
 on=!on
 try{localStorage.setItem('kursatca-muted',on?'0':'1')}catch{}
 displaySound()
 if(on){if(ambience.ended)ambience.currentTime=0;playCue('tik',.24)}
 soundscape()
}
$('#ses').title='Ses efektleri ve giriş müziği'
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a')
 if(!el||el.closest('.doors,.go,#ses,.tools')||el.id==='save')return
 playCue(el.matches('#next,#prev,.topicNav a,.flag,.tabs button')?'sayfa-sesi':'tik',.24)
},true)
document.addEventListener('visibilitychange',soundscape)
addEventListener('hashchange',soundscape)
addEventListener('pagehide',()=>ambience.pause())
addEventListener('pageshow',restoreSound)
function resumeSound(e){
 if(!e.target.closest?.('#ses')&&on&&ambience.paused&&!ambience.ended)soundscape()
}
for(const type of ['click','touchend','keydown'])document.addEventListener(type,resumeSound,true)
restoreSound()

function ribbon(n,i){
return `<svg class="ribbon" aria-hidden="true" viewBox="0 0 340 130">
<defs><linearGradient id="gold${i}"><stop stop-color="#905018"/><stop offset=".13" stop-color="#f3bc60"/><stop offset=".45" stop-color="#ffeda2"/><stop offset=".75" stop-color="#f8cb72"/><stop offset="1" stop-color="#ac6720"/></linearGradient><path id="arc${i}" d="M37 84 Q170 37 303 84"/></defs>
<g stroke="#93501b" stroke-width="2" fill="url(#gold${i})"><path d="M70 54L1 79L26 90L18 121L85 101ZM270 54L339 79L314 90L322 121L255 101Z"/><path fill="#80411a" d="M46 101L85 101L79 82ZM294 101H255L261 82Z"/><path d="M24 40Q170 -15 316 40L294 101Q170 54 46 101Z" stroke="#ffe29c"/></g>
<text fill="#41200d" font-family="Georgia,serif" font-weight="bold" font-size="${n.length>=8?34:41}"><textPath href="#arc${i}" startOffset="50%" text-anchor="middle">${n.toLocaleUpperCase('tr')}</textPath></text></svg>`}
function dress(){
document.querySelectorAll('.portal').forEach((p,i)=>{
p.innerHTML=`<span class="revealRoom"></span><span class="casing"></span><span class="hinges"><span class="leaf left"></span><span class="leaf right"></span></span><span class="hardware"></span><span class="handle"></span>${ribbon(rooms[i][0],i)}`

})
}
let baseHall=initHall
initHall=function(){baseHall();dress()}
const seaNames=['Zeynep Denizi','Galatasaray Okyanusu','Cimbom Rüzgârları']
$('.atlas').insertAdjacentHTML('beforeend',join(seaNames.map((s,i)=>`<span class="sea sea${i}">${s}</span>`)))
const panels=[['Kürşat Çelik',[0,1,2,7]],['Sınıfta',[3,4]],['Bu site',[5,6]],['Tanıtım',[]]]
function study(){
main.innerHTML=`<div class="study"><div class="photo"><img src="/kc-v26/oda-yeni.webp" alt="Kürşat Hoca’nın çalışma odası"><div class="lamp"></div>${join(['','Dünya küresi','Ders defteri','Film makinesi'].map((t,i)=>`<button class="hot spot${i}" aria-label="${panels[i][0]}" onclick="chapter(${i},true)">${t}</button>`))}</div><section id="chapters"><div class="tabs">${join(panels.map(([t],i)=>`<button onclick="chapter(${i})">${t}</button>`))}</div><div id="memo"></div></section></div>`
chapter(0)
}
function chapter(i,scroll){
document.querySelectorAll('.tabs button,.hot').forEach((b,k)=>b.setAttribute('aria-pressed',k%4===i))
let [name,indices]=panels[i]
$('#memo').innerHTML=i===3?`<div class="cinema"><div><h2>kursatca.com</h2><p id="notice">Kapıdan sınıfa, kursatca.com turu</p>${link('ana','Salona dön','btn')}</div><video aria-label="kursatca.com tanıtım filmi" controls playsinline preload="metadata" poster="/kc-v26/film-kapak.jpg" src="/kc-v26/tanitim.mp4"><track kind="captions" label="Türkçe" srclang="tr" src="/kc-v26/tanitim.vtt"></video></div>`:`<div class="bio"><div>${i===0?'<img class="inkPortrait" src="/kc-v26/portre-alternatif.jpeg" alt="Kürşat Çelik’in siyah beyaz portresi">':''}<h1>${name}</h1><button class="letter" onclick="mailbox.showModal()">✉　Bana yaz</button></div><div>${join(indices.map(j=>'<p>'+esc(words[j])+'</p>'))}${i===1?link('sinif','Derslere git'):i===2?link('oyun','Türkiye Şehir Bulma'):''}</div></div>`
if(i===3)$('.cinema video').onerror=function(){if(!this.isConnected)return;this.outerHTML='<img src="/kc-v26/salon.webp" alt="Giriş salonu">';$('#notice').textContent='Tanıtım filmi yakında burada. Bu arada altı kapıyı kendin keşfedebilirsin.'}
if(scroll)$('#chapters').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})
}
function finishView(){
dress()
if(viewHash()==='#yazi/6'){study();$('.bio>div:last-child').insertAdjacentHTML('beforeend','<a class="distinction" href="#kesif">Osmanlı Ordugâhı projemle MEB Yenilikçi Öğretmenler Konferansı’na katılmaya hak kazandım. Projeyi incele ↗</a>')}
if($('.read')&&viewHash()!=='#yazi/6'){
let id=Number(viewHash().split('/')[1])
$('.read h1').insertAdjacentHTML('afterend','<img class="sourceArt" alt="'+esc(A[id][0])+'" src="/kc-v26/kapak/'+id+([3,5].includes(id)?'.jpeg':'.png')+'">')}
if($('.story')){
let grid=document.createElement('div');grid.className='articles';main.append(grid)
document.querySelectorAll('.story').forEach(a=>{
let id=Number(a.hash.split('/')[1])
a.insertAdjacentHTML('afterbegin','<div aria-hidden="true" class="coverArt" style="--px:'+(id%2*100)+'%;--py:'+Math.floor(id/2)*50+'%"></div>')
grid.append(a)})
}}
const words=[
'“Hocam, bu bizim ne işimize yarayacak?”',
'Ben bu soruyu seviyorum. Yalnız bazen tam dersi toparladım, konuyu da yetiştirdim derken geliyor. İşte o zaman biraz düşünüyorum. Çocuk bunu niye öğreniyor sahiden?',
'İstanbul Üniversitesi Tarih Bölümünden mezun oldum. 2011’den beri öğretmenlik yapıyorum. Sosyal Bilgiler ve İnkılap Tarihi derslerine hazırlanırken hâlâ en çok vakti iyi bir soru bulmaya harcıyorum.',
'Şimdi ben size ziggurat kat kat yapılmış bir yapı desem, gözünüzde nasıl bir şey canlandı? Bir de onu sıranın üzerine koyduğumuzu düşünün. Etrafında dolanıyorsunuz. Merdivenleri nerede, en üstte ne var, bakıyorsunuz.',
'Zigguratı sınıfa artırılmış gerçeklikle getirdim. İşin en sevdiğim tarafı da şu. Benim anlatmaya hazırlandığım şeyi çocuk benden önce fark edebiliyor.',
'Bir konuya çalışırken slaytı bir yerde, notu başka yerde aramayalım diye hepsini burada topluyorum. Arada okuduğum bir kitaba, bir rapora ya da aklıma takılan bir meseleye dair de yazıyorum.',
'Bazen de bir dersin sonunda aklıma geliyor. Bunu şöyle anlatsam daha iyi olmaz mıydı? Buradaki malzemelerin bir kısmı o ikinci denemeler.',
'Son yıllarda yapay zekâyla epey uğraşıyorum. Bir derste kullanmak için aklıma bir oyun geliyor mesela. Kod yazmayı bilmiyorum ama oyunun nasıl işlemesini istediğimi biliyorum. Bunu yapay zekâya anlatıp deneye deneye bir oyun çıkarıyorum. En çok da o oyunu sınıfa götürdüğüm kısmı seviyorum.']
const mailbox=document.createElement('dialog')
mailbox.className='post'
mailbox.setAttribute('aria-labelledby','salute')
mailbox.innerHTML=`<button class="close" aria-label="Kapat" onclick="mailbox.close()">×</button><div class="fold"></div><div class="paperNote"><h2 id="salute">Mektuba nasıl başlıyoruz?</h2><a href="https://x.com/kursatclk" target="_blank" rel="noopener"><em>“Hocam, bir şey soracağım…”</em><b>X’ten yaz ↗</b></a><a href="https://www.linkedin.com/in/kürşat-çelik/" target="_blank" rel="noopener"><em>“Sayın Kürşat Bey,”</em><b>LinkedIn’den yaz ↗</b></a><p>İkisini de ben okuyorum, rahat ol. :)</p><a href="mailto:kursat@kursatca.com">E-posta da olur</a></div>`
mailbox.onclick=e=>{if(e.target===mailbox)mailbox.close()}
document.body.append(mailbox)
window.addEventListener('hashchange',()=>{mailbox.close();if(viewHash()==='#sinif')$('.ports')?.insertAdjacentHTML('beforebegin','<a class="btn" href="/kc-v26/dersler/">Sınıf ve konu dizini</a>')})
if(viewHash()==='#sinif')$('.ports')?.insertAdjacentHTML('beforebegin','<a class="btn" href="/kc-v26/dersler/">Sınıf ve konu dizini</a>')

window.addEventListener('hashchange',finishView);finishView()



