const theme=document.body.className,night=theme==='sefer',desk=theme==='masa',printEdition=theme==='dergi'
const sign=path=>`<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${path}</svg>`
const marks={sefer:sign('<path d="M4 30Q12 27 23 35Q34 27 44 30L36 39H12Z M23 28V5L8 24Z M29 12L40 24H29Z"/>'),dergi:sign('<path stroke-width="7" d="M7 6V42M38 6L17 24L38 42M24 24H43"/>'),masa:sign('<path d="M5 7L15 12Q24 8 33 12L43 7V27Q42 38 24 43Q6 38 5 27Z"/><circle cx="15" cy="23" r="7"/><circle cx="33" cy="23" r="7"/><path d="M15 22v2M33 22v2M22 31l2 3 2-3"/>')}
$('.logo').innerHTML=marks[theme]+'kursatca<b>.com</b>'
$('nav').innerHTML+=link('defter','Defterim','')
$('footer').innerHTML='<a href="#ana">← Ana sayfaya dön</a><a href="#yazi/6">Kürşat Çelik</a><a href="/contact">İletişim</a><a href="/terms">Koşullar ve gizlilik</a><a href="mailto:kursat@kursatca.com">kursat@kursatca.com</a>'
const trips=[[42,'İstanbul’un fethi','Fatih Sultan Mehmed'],[47,'Bir seyyahın gözünden','Seyahatnamelerde Osmanlı'],[64,'İmparatorluğun son yüzyılı','Osmanlı’da fikir akımları']]
let stop=0
function trip(n){stop=(n+3)%3;let [k,txt,name]=trips[stop],t=T.find(t=>t.deck===k)
return `<div class="route"><button aria-label="Önceki durak" onclick="change(-1)">←</button><button aria-label="Sonraki durak" onclick="change(1)">→</button><a href="#konu/${t.id}"><small>Durak 0${stop+1} / 03　 ·　 ${t.g}. sınıf</small><strong>${txt} ↗</strong></a></div>`}
function change(dir){$('.route').outerHTML=trip(stop+dir);$('.ferry').style.right=(9+stop*8)+'%';tone(330+stop*55)}
function magazine(){return `<div class="edition"><div class="issue"><span>Sosyal Bilgiler ve Tarih</span><span>Kürşat Çelik’in dersleri ve yazıları</span><span>Aralık 2026</span></div><div class="mast"><h1>kursatca.com</h1><a href="#yazi/6" class="face"><img src="/kc-v26/portre.webp" alt="Kürşat Çelik"></a><div class="toc"><h3>Dersler</h3>${join([['sinif','Sınıfını seç'],['slayt','Slayt arşivi'],['oyun','Bilgi yarışması'],['kaynak','Kaynaklar']].map(([r,l])=>link(r,l+' ↗','')))}</div><div class="pick"><strong>Bu sayıda</strong><a href="#yazi/0">Büyütmek mi, yetiştirmek mi?</a><a href="#yazi/3">Gemi kalktı, okul iskelede</a>${link('blog','Bütün yazılar →','')}</div></div></div>`}
function classes(play){if(desk&&!play)return workspace()
if(night)return `<p>Kürşat Çelik　 /　 ${play?'Bilgi yarışması':'Ders rotaları'}</p><h1>${play?'Üç soruluk tur':'Sınıfını seç'}</h1>${resume()}<div class="ports">${join(D.map(d=>link((play?'tur/':'sinif/')+d.sinif,`<strong>${d.sinif}. sınıf</strong><span>${d.ders}</span><b>${play?'Oyna':d.uniteler.length+' ünite'}　 →</b>`,'')))}</div>`
if(printEdition)return `<h1>${play?'Yarışma':'Ders dizini'}</h1>${resume()}<div class="numbers">${join(D.map(d=>link((play?'tur/':'sinif/')+d.sinif,`<strong>${d.sinif}</strong><span>. sınıf ↗</span><p>${d.ders}</p>`,'')))}</div>`
return oldClasses(play)}
function blog(ai){return oldBlog(ai).replace(/<span class="stamp"[^>]*>.*?<\/span>/g,'').replace(/<span aria-hidden="true" class="stamp"[^>]*>.*?<\/span>/g,'')}
let g=+get('class')||5,j=0,queue=get('queue')||[]
const classroom=()=>D[g-5]
function workspace(){return `<div class="welcome"><div><span>Kürşat Hoca’nın sınıfı</span><h1>Bugün ne öğreniyoruz?</h1><label class="find">${sign('<circle cx="20" cy="20" r="13"/><path d="M30 30L42 42"/>')}<input type="search" placeholder="Tüm sınıflarda konu ara" aria-label="Konu ara" oninput="searchDesk(this.value)"></label></div><img src="baykus.png" alt="Kitapların üzerindeki keçe baykuş"></div><div id="work">${deskContent()}</div>`}
function deskContent(){let d=classroom(),u=d.uniteler[j];return `<div class="choose">${join(grades.map(n=>`<button class="${g===n?'active':''}" onclick="choose(${n},0)">${n}. sınıf</button>`))}</div><div class="workspace"><div><div class="line"><h3>${d.ders}</h3>${link('tur/'+g,'Yarışma','btn')}</div><select aria-label="Ünite seç" onchange="choose(${g},+this.value)">${join(d.uniteler.map((u,i)=>`<option value="${i}" ${i===j?'selected':''}>${i+1}. ünite · ${u.baslik}</option>`))}</select>${join(u.konular.map(deskRow))}${board(g,j,u)}</div><aside>${plan()}</aside></div>`}
function choose(n,k){g=n;j=k;put('class',g);$('#work').innerHTML=deskContent()}
function deskRow(t){return `<div class="line topicline">${link('konu/'+t.id,`<small>${t.g}. sınıf · ${t.deck?t.pages+' slayt':t.href!=='#'?'Etkinlik':t.ozet?'Özet':'Konu planı'}</small><strong>${t.baslik}</strong>`,'topicname')}${t.deck?link('sun/'+t.id,'▶ Sun','play'):''}<button data-id="${t.id}" aria-label="${t.baslik} ders sırasını değiştir" onclick="toggle(${t.id})">${queue.includes(t.id)?'✓':'+'}</button></div>`}
function searchDesk(v){let norm=s=>s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
$('#work').innerHTML=v.trim()?`<div class="workspace"><div><h2>Arama sonuçları</h2>${join(T.filter(t=>norm(t.baslik+' '+t.unit).includes(norm(v.trim()))).map(deskRow))||'Konu bulunamadı.'}</div><aside>${plan()}</aside></div>`:deskContent()}
function plan(){return `<h3>Ders sıram</h3>${queue.length?join(queue.map((id,k)=>`<div class="line">${link('konu/'+id,(k+1)+'. '+T[id].baslik,'')}${k?`<button aria-label="Yukarı taşı" onclick="move(${k})">↑</button>`:''}<button aria-label="Sıradan çıkar" onclick="toggle(${id})">×</button></div>`))+'<p>'+link('konu/'+queue[0],'Derse başla →','btn blue')+'</p>':'<p>Konuların yanındaki + ile bugünkü dersini planla. Sıranı bu tarayıcıda saklarım.</p>'}${resume()}`}
function toggle(id){queue=queue.includes(id)?queue.filter(v=>v!==id):[...queue,id];sync();tone(660)}
function move(k){queue.splice(k-1,0,queue.splice(k,1)[0]);sync()}
function sync(){put('queue',queue);$('aside').innerHTML=plan();document.querySelectorAll('[data-id]').forEach(b=>b.textContent=queue.includes(+b.dataset.id)?'✓':'+')}
function home(){return ''}
function grade(n,k){if(!desk)return oldGrade(n,k);g=n;j=k;return workspace()}
function render(){let r=viewHash().slice(1).split('/')[0]||'ana';document.body.dataset.view=r;clearInterval(clockId);original()
if(desk&&['konu','sun'].includes(r)){let id=+viewHash().split('/')[1],k=queue.indexOf(id);if(k>=0)main.insertAdjacentHTML('afterbegin',`<div class="bar">Ders sıram · ${k+1}/${queue.length} ${k?link('konu/'+queue[k-1],'← Önceki'):''}${k+1<queue.length?link('konu/'+queue[k+1],'Sıradaki →','btn blue'):link('ana','Masaya dön')}</div>`)}
if(r==='ana')document.title='kursatca.com · '+(night?'Geçmişe bir bilet':desk?'Ders masası':'kursatca.com')
}
window.onhashchange=render;render()
function font(delta){let size=Math.min(32,Math.max(16,(get('size')||21)+delta));put('size',size);document.body.style.setProperty('--size',size+'px')}
function progress(){document.body.style.setProperty('--progress',(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%')}
function extras(){
if(printEdition&&$('.read')){font(0);$('.read h1').insertAdjacentHTML('afterend','<div class="readerbar"><span>Okuma boyutu</span><button onclick="font(-2)" aria-label="Yazıyı küçült">A−</button><button onclick="font(2)" aria-label="Yazıyı büyüt">A+</button></div>');progress()}
}
window.addEventListener('hashchange',extras);window.addEventListener('scroll',progress,{passive:true});extras()

