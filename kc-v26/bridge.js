function setLinks(){
 for(const a of document.querySelectorAll('a[href^="#"]')){
  const key=a.getAttribute('href').slice(1)
  if(!key)continue
  a.dataset.key='#'+key
  a.href=routeTo(key)
 }
}
const brandLink=$('header .logo'),brandMarkup=brandLink.innerHTML
function refine(){
 const key=viewHash().slice(1), [section,id]=key.split('/')
 const home=key==='ana'
 brandLink.innerHTML=home?'<span aria-hidden="true">▶</span> Tanıtımı izle':brandMarkup
 brandLink.href=home?'/hakkimda#tanitim':'/'
 brandLink.classList.toggle('watchFilm',home)
 if(key===pageKey)document.title=initialTitle
 if(key==='sinif'&&$('.ports')&&!$('.quickIndex')){
  const bar=document.createElement('div')
  bar.className='quickIndex'
  const index=main.querySelector('a[href$="dersler/"]')
  if(index)bar.append(index)
  bar.insertAdjacentHTML('beforeend','<a href="#kaynak" class="btn">Konu ara</a><a class="btn" href="/Ders%20kaynaklar%C4%B1/belirli-gunler-ve-haftalar/">Belirli günler ve haftalar</a>')
  $('.ports').before(bar)
  $('.ports').insertAdjacentHTML('afterend','<details class="fresh"><summary>Son eklenenler</summary>'+recentItems.map(t=>'<a class="line" href="/'+t.href.replace(/^\//,'')+'">'+esc(t.baslik)+' ↗</a>').join('')+'</details>')
 }
 if(section==='sinif'&&id&&$('.split')&&!$('.gradeExtras')){
  let d=D[id-5]
  let more=(d.hazineKutusu?.kaynaklar||[]).filter(k=>k.butonHref&&!k.butonHref.startsWith('#')).map(k=>'<a class="btn" href="/'+k.butonHref+'">'+esc(k.baslik)+' ↓</a>').join('')
  if(id==='6')more+='<a class="btn" href="/egitim/6-sinif/yeryuzu-sekilleri/">3B Yeryüzü Şekilleri ve Yaşam Atlası ↗</a>'
  $('.split').insertAdjacentHTML('afterend','<div class="row gradeExtras">'+more+'<a class="btn" href="/kc-v26/dersler/'+id+'-sinif">Tüm konular</a></div>')
 }
 if(section==='konu'&&T[id]?.deck&&$('.sheet .row')&&!$('.pdfLink')){
  const href=T[id].href
  if(href&&href!=='#')$('.sheet .row').insertAdjacentHTML('beforeend','<a class="btn pdfLink" href="/'+href.replace(/^\//,'')+'">PDF görüntüleyici ↗</a>')
  if(T[id].baslik==="Doğal ve Beşerî Çevre Özellikleri Arasındaki İlişki" && $('.pdfLink')) $('.pdfLink').insertAdjacentHTML('afterend','<a class="btn" href="/egitim/6-sinif/yeryuzu-sekilleri/">3B Yeryüzü Şekilleri ve Yaşam Atlası ↗</a>')
  if(T[id].baslik==="Türkistan'da Kurulan İlk Türk Devletlerinin Medeniyetimize Katkıları" && $('.pdfLink')) $('.pdfLink').insertAdjacentHTML('afterend','<a class="btn" href="/bozkirin-efendileri/">Bozkırın Efendileri ↗</a><a class="btn" href="/ilk-turk-devletleri/">İlk Türk Devletleri 3B ↗</a>')
  if((id==='43'||T[id].baslik==="Yavuz - III. Murad") && $('.pdfLink')) $('.pdfLink').insertAdjacentHTML('afterend','<a class="btn" href="/izleme-5-6-etut/">Etüt Testi (İzleme 5-6) ↗</a>')
 }
 if(key==='blog'&&$('.articles')&&!$('.issueLink'))$('.articles').insertAdjacentHTML('beforeend','<a class="story issueLink" href="/dergi/1/"><div class="coverArt"></div><div><small>Dergi · 36 sayfa</small><h2>Benim Sosyal Dünyam ↗</h2><p>1. sayı</p></div></a>')
 for(const a of document.querySelectorAll('header nav a')){
  const dest=a.dataset.key||a.getAttribute('href')
  if(dest)a.classList.toggle('on',dest==='#'+(section==='konu'?'sinif':section==='sun'?'slayt':section==='yazi'?key:section))
 }
 promote()
 setLinks()
}
refine()
document.documentElement.classList.remove('boot')
addEventListener('hashchange',()=>{mapDialog.close();refine()})
new MutationObserver(setLinks).observe(main,{childList:true,subtree:true})
if(pageKey==='ana'&&!navigator.connection?.saveData&&innerWidth>=800&&document.createElement('canvas').getContext('webgl2')){
 addEventListener('load',()=>{let script=document.createElement('script');script.src='/kc-v26/model.js';document.body.append(script)})
}
function linkFilm(){
 if(pageKey==='yazi/6'&&location.hash==='#tanitim'&&document.querySelector('#memo')){
  chapter(3,false)
  requestAnimationFrame(()=>document.getElementById('chapters')?.scrollIntoView({block:'start',behavior:'instant'}))
 }
}
linkFilm()
addEventListener('hashchange',linkFilm)
