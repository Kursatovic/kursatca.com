const $=s=>document.querySelector(s),main=$('main'),colors=['#ffda40','#a6c6ff','#ff987b','#b5dfa2'],T=[],grades=D.map(d=>d.sinif)
D.forEach(d=>d.uniteler.forEach((u,j)=>u.konular.forEach(t=>{Object.assign(t,{g:d.sinif,j,id:T.length,unit:u.baslik});T.push(t)})))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),join=a=>a.join(''),link=(url,label,c='btn')=>`<a class="${c}" href="#${url}">${label}</a>`,back=(url,label)=>link(url,'← '+label,'back'),folder=(url,name,desc,i)=>`<a class="folder" style="--c:${colors[i%4]}" href="#${url}"><strong>${name} ↗</strong><p>${desc}</p></a>`
const get=k=>JSON.parse(localStorage.getItem('astra-'+k)||'null'),put=(k,v)=>localStorage.setItem('astra-'+k,JSON.stringify(v)),saved=new Set(get('saved')||[])
let audio,on=false
function tone(){playCue('tik',.26)}
$('#ses').onclick=e=>{audio??=new AudioContext();audio.resume();on=!on;e.target.textContent=on?'♫ Ses açık':'♫ Ses kapalı';e.target.setAttribute('aria-pressed',on)}

if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches)document.onpointermove=e=>{let x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;for(let [k,v] of Object.entries({rot:x*150+'deg',mx:x*26+'px',my:y*24+'px',tilt:x*5+'deg'}))document.body.style.setProperty('--'+k,v)}
const resume=()=>{let r=get('last');return r?link('sun/'+r[0],'▶ '+T[r[0]].baslik+' · '+r[1]+'. slayttan devam et'):''}
function oldClasses(play){return `<span class="hand">${play?'Üç soru, bir tur!':'Ortaokul & Lise'}</span><h1>${play?'Bilgi yarışması':'Kaçıncı sınıftasın?'}</h1>${play?'<p>Sınıfını seç. Her doğru yanıt 10 puan. Tek başına ya da sınıfta iki takımla oynayabilirsin.</p>':resume()}${join([0,4].map(i=>`<h2>${i?'Lise':'Ortaokul'}</h2><div class="folders">${join(D.slice(i,i+4).map((d,k)=>folder((play?'tur/':'sinif/')+d.sinif,`<span class="big">${d.sinif}</span>. sınıf`,d.ders+'<br>'+(play?'En iyi puan '+(get('best'+d.sinif)||0)+'/30':d.uniteler.length+' ünite'),k)))}</div>`))}`}
const topicRow=t=>link('konu/'+t.id,`<span>${t.baslik}</span><b>${saved.has(t.id)?'★ ':''}${t.deck?t.pages+' slayt':t.href!='#'?'Etkinlik':t.ozet?'Özet':'Konu planı'} ↗</b>`,'line')
function oldGrade(g,j){let d=D[g-5],u=d.uniteler[j];return `${back('sinif','Tüm sınıflar')}<h1>${g}. sınıf</h1><div class="row"><span class="hand">${d.ders}</span>${g<9?link('slayt/'+g,'Slaytlar'):''}</div><div class="split"><select class="unitpicker" aria-label="Ünite seç" onchange="location.hash=this.value">${join(d.uniteler.map((a,i)=>`<option value="sinif/${g}/${i}" ${i===j?"selected":""}>${i+1}. ${a.baslik}</option>`))}</select><div class="side">${join(d.uniteler.map((a,i)=>link('sinif/'+g+'/'+i,`<b>${i+1}.</b> ${a.baslik}`,i===j?'active':'')))}</div><div><small>${j+1}. ünite · ${u.konular.length} konu</small><h2>${u.baslik}</h2>${join(u.konular.map(topicRow))}${board(g,j,u)}</div></div>`}
function topic(t){return `${back('sinif/'+t.g+'/'+t.j,t.g+'. sınıf · '+t.unit)}<div class="sheet"><span class="hand">Ders defteri</span><h1>${t.baslik}</h1><div class="row">${t.deck?'<button id="present" class="btn blue">⛶ Tam ekran</button>':t.href!='#'?`<a class="btn blue" href="https://kursatca.com/${t.href}">Etkinliği aç ↗</a>`:''}<button id="save" onclick="save(${t.id})">${saved.has(t.id)?'★ Defterden çıkar':'☆ Defterime ekle'}</button></div><p>${t.ozet||t.tymmAmac||'Bu konu için henüz ders notu eklenmedi. Aşağıdaki çalışma sorusunu defterinde yanıtlayabilirsin.'}</p>${t.kazanimlar?.length?'<h3>Neler öğreneceğiz?</h3><ul>'+join(t.kazanimlar.map(k=>'<li>'+k+'</li>'))+'</ul>':'<h3>Çalışma sorusu</h3><p>Bu konuyu araştırırken hangi iki kaynağı karşılaştırırdın? Seçim nedenini bir örnekle açıkla.</p>'}<div class="row topicNav">${T[t.id-1]?.g===t.g?link('konu/'+(t.id-1),'← Önceki konu','btn prevTopic'):''}${T[t.id+1]?.g===t.g?link('konu/'+(t.id+1),'Sonraki konu →'):''}</div></div>`}
function save(id){saved.has(id)?saved.delete(id):saved.add(id);put('saved',[...saved]);$('#save').textContent=saved.has(id)?'★ Defterden çıkar':'☆ Defterime ekle';tone(620)}
function library(sl,g){main.innerHTML=`<span class="hand">${sl?'Projeksiyonu açalım!':'Öğretmen masası'}</span><h1>${sl?'Slaytlar':'Ders kaynakları'}</h1><div class="bar"><input aria-label="Konu ara" placeholder="Konu veya ünite ara…" type="search"><select aria-label="Sınıf"><option value="0">Tüm sınıflar</option>${join(grades.filter(x=>!sl||x<9).map(x=>`<option value="${x}" ${g==x?'selected':''}>${x}. sınıf</option>`))}</select>${sl?'':'<select id="type" aria-label="Tür"><option>Tüm türler</option><option>Sunum</option><option>Etkinlik</option><option>Özet</option></select>'}</div><div id="results"></div>`
let norm=s=>s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function filter(){let v=+$('.bar select').value,q=norm($('.bar input').value),k=$('#type')?.selectedIndex||0,a=T.filter(t=>(!v||v===t.g)&&norm(t.baslik+' '+t.unit).includes(q)&&(sl||k===1?t.deck:k===2?!t.deck&&t.href!='#':k===3?t.ozet:true))
$('#results').innerHTML=`<small>${a.length} sonuç</small>${!sl&&(!v||v===8)&&!k&&!q?join(D[3].hazineKutusu.kaynaklar.map((r,i)=>`<a class="line" href="/kc-v26/arsiv${i}.pdf"><span>${r.baslik}</span>PDF ↗</a>`)):''}<div class="${sl?'grid':''}">${join(a.map(t=>sl?link('sun/'+t.id,`<img loading="lazy" src="/kc-v26/sayfa/${t.deck}-1.jpg" alt=""><small>${t.g}. sınıf · ${t.pages} slayt</small><h3>${t.baslik}</h3>`,'tile'):topicRow({...t,baslik:t.g+'. sınıf · '+t.baslik})))||'<p class="empty">Sonuç bulunamadı. Başka bir kelime veya sınıf dene.</p>'}</div>`}
$('.bar').oninput=filter;filter()}
function show(t,inline=false){let p=get('page'+t.id)||1
const viewer=`<div class="stage"><img alt="Sunum"><input aria-label="Slayt" type="range" min="1" max="${t.pages}"><div class="row"><button id="prev" aria-label="Önceki">←</button><span id="count"></span><button id="next" aria-label="Sonraki">→</button><button id="full">Tam ekran</button></div></div>`
if(inline){
 const sheet=$('.sheet')
 const copy=document.createElement('div')
 copy.className='lessonCopy'
 const intro=document.createElement('div'),goals=document.createElement('div')
 intro.append(sheet.querySelector('p'))
 for(const el of [...sheet.querySelectorAll(':scope > h3,:scope > ul,:scope > p')])goals.append(el)
 copy.append(intro,goals)
 const tail=sheet.querySelectorAll(':scope > .row')[1]
 sheet.append(copy)
 sheet.insertAdjacentHTML('afterend',viewer)
 if(tail)main.append(tail)
 $('#present').onclick=()=>$('#full').click()
}else main.innerHTML=back('konu/'+t.id,t.baslik)+viewer+`<p>Yön tuşlarıyla ilerle. Tam ekrandan çıkmak için Esc tuşuna bas.</p>${link('slayt/'+t.g,'Diğer sunumlar')}`
function go(n,userAction=true){p=Math.min(t.pages,Math.max(1,n));$('.stage img').src='/kc-v26/sayfa/'+t.deck+'-'+p+'.jpg';$('.stage > input').value=p;$('#count').textContent=p+' / '+t.pages;put('page'+t.id,p);if(!inline||userAction)put('last',[t.id,p]);$('#prev').disabled=p===1;$('#next').disabled=p===t.pages}
$('#prev').onclick=()=>go(p-1);$('#next').onclick=()=>go(p+1);$('.stage > input').oninput=e=>go(+e.target.value);const stage=$('.stage'),full=$('#full')
const update=()=>{full.textContent=document.fullscreenElement===stage||stage.classList.contains('expanded')?'Tam ekrandan çık':'Tam ekran'}
stage.onfullscreenchange=update
full.onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen()
 if(!stage.classList.contains('expanded')&&stage.requestFullscreen){
  try{await stage.requestFullscreen();return}catch{}
 }
 stage.classList.toggle('expanded');update()
}
document.onkeydown=e=>{
 if(e.key==='Escape'&&stage.classList.contains('expanded')){stage.classList.remove('expanded');update();return}
 if(e.target.closest('textarea,input,select,[contenteditable]')||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(p+(e.key==='ArrowLeft'?-1:1))}
}
go(p,false)}

function oldBlog(ai){return `<span class="hand">Kürşat’ın notları</span><h1>${ai?'Yapay zekâ ve eğitim':'Blog'}</h1><div class="row">${link('blog','Tüm yazılar',ai?'btn':'btn active')}${link('zeka','Yapay zekâ',ai?'btn active':'btn')}</div>${join(A.slice(0,6).map(([title,blocks],i)=>ai&&!i?'':link('yazi/'+i,`<span aria-hidden="true" class="stamp" style="--c:${colors[i%4]}">${["❦","✺","♫","⚓","◎","Ⅲ"][i]}</span><div><small>${i?'Yapay zekâ':'Aile ve eğitim'} · ${Math.ceil(blocks.map(b=>b[1]).join(' ').split(/\s+/).length/200)} dk</small><h2>${esc(title)}</h2><p>${esc(blocks[i===2?1:0][1].slice(0,145))}…</p></div>`,'story')))}`}
function read(i){let [title,blocks,url]=A[i];return `<article class="read">${i===6?'<img src="/kc-v26/kursat.webp" alt="Kürşat Çelik">':back('blog','Yazılar')}<h1>${esc(title)}</h1>${join(blocks.filter(b=>!b[1].startsWith("# ")).map(([k,s])=>`<${k}>${esc(s)}</${k}>`))}<a class="btn" href="${i===6?'mailto:kursat@kursatca.com':url}">${i===6?'Bana yaz':'Orijinal yazıyı aç ↗'}</a></article>`}
function original(){clearInterval(clockId);let [r,x,y]=viewHash().slice(1).split('/'),i=Number(x||0);document.onkeydown=null
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',(a.dataset.key||a.hash)===(r==="yazi"?(i===6?"#yazi/6":"#blog"):"#"+r)))
switch(r){
case 'kesif':main.innerHTML=discoveries();break
case 'sinif':main.innerHTML=i?grade(i,+y||0):classes(false);break
case 'oyun':case 'tur':main.innerHTML=cityGame();break
case 'kaynak':case 'slayt':library(r==='slayt',i);break
case 'konu':main.innerHTML=topic(T[i]);if(T[i].deck)show(T[i],true);break
case 'sun':show(T[i]);break
case 'blog':case 'zeka':main.innerHTML=blog(r==='zeka');break
case 'yazi':main.innerHTML=i===6?'':read(i);break
case 'defter':main.innerHTML='<h1>Defterim</h1>'+resume()+'<h2>Kaydettiğim konular</h2>'+(join([...saved].map(id=>topicRow(T[id])))||'<p>Bir konuyu açıp “Defterime ekle” seçeneğiyle buraya kaydedebilirsin.</p>')+link('kaynak','Kaynaklara git');break
default:main.innerHTML=home()}
document.title=(main.querySelector('h1')?.innerText.replace('\n',' ')||T[i]?.baslik||'Kürşat Hoca')+' • kursatca.com';window.scrollTo(0,0)}

let clockId
const questions=['Sınıfımızda bir gün boyunca kimse sorumluluklarını yerine getirmese ilk ne aksardı?','Okulda öğrenci, evde kardeş, takımda kaptansın. Bu roller çatışırsa hangisine öncelik verirsin?','Bir arkadaşın mesajına sadece “Tamam.” yazdı. Sesini duymadan ne hissettiğini anlayabilir misin?','Mustafa Kemal’in yetiştiği Selanik bir liman şehri olmasaydı fikir dünyası nasıl değişebilirdi?','Gelecekte bir tarihçi bugünkü okulunu araştırsa ona hangi üç kanıtı bırakırdın?','Malazgirt’i anlatan iki tarihçi aynı olayları neden farklı yorumlayabilir?','Bir antlaşmayı yalnızca kazanan tarafın kayıtlarından okursan neyi gözden kaçırırsın?','Mustafa Kemal’in okuduğu şehirlerden birini seç. Bu şehir onun hangi yönünü geliştirmiş olabilir?']
function board(g,j,u){let prompt=j?'“'+u.konular[0].baslik+'” konusunu anlatmak için bir müzeye tek bir nesne koyabilsen ne seçerdin? Neden?':questions[g-5]
return `<div class="chalk"><span class="hand">Bugünün sorusu</span><p>${prompt}</p><div class="row"><button onclick="startClock(this)">60 saniye başlat</button><button onclick="clearInterval(clockId);render()">Sıfırla</button></div></div>`}
function startClock(b){if(b.dataset.run){clearInterval(clockId);b.dataset.run='';b.textContent='Devam et · '+b.dataset.left+' sn';return}
let end=Date.now()+1000*(Number(b.dataset.left)||60);b.dataset.run='yes'
function tick(){let left=Math.max(0,Math.ceil((end-Date.now())/1000));b.dataset.left=left;b.textContent='Duraklat · '+left+' sn';if(!left){clearInterval(clockId);b.dataset.run='';b.textContent='Süre doldu! Tekrar başlat';tone(880)}}
tick();clockId=setInterval(tick,200)}






function cityGame(){return `<div class="cityintro"><div><span>Oyunlar</span><h1>Türkiye <br>Şehir Bulma</h1><p>Önünde bir Türkiye haritası var. 81 ilin adı da silinmiş. Bakalım kaçını ilk denemede bulacaksın?</p><a class="btn blue" href="/egitim/turkiye-sehir-oyunu/">Oyunu aç →</a></div><a href="/egitim/turkiye-sehir-oyunu/"><img src="/kc-v26/atlas.svg" alt="Türkiye’nin dilsiz iller haritası"></a></div><h2>Nasıl oynayalım?</h2><div class="modes">${join([['bul','Şehir bul','Adı verilen ili haritada göster.'],['plaka','Plaka kodu','Plakasından hangi il olduğunu bul.'],['ters','İl adını seç','Haritada parlayan ilin adını seç.'],['bolge','Bölgesini bil','İlin hangi bölgede olduğunu bul.'],['komsu','Komşularını bul','Ortak kara sınırı olan illeri işaretle.'],['calisma','Çalışma modu','Süre tutmadan haritayı keşfet.']].map(([k,t,d])=>`<a href="/egitim/turkiye-sehir-oyunu/?mod=${k}"><strong>${t} ↗</strong><p>${d}</p></a>`))}</div>`}


