// İlk kayıt ana salonda öne çıkar. Yeni projeleri listeye ekleyin.
const projects=[
{title:'Osmanlı Ordugâhı',image:'/kc-v26/ordugah.webp',path:'osmanli-ordugahi/',area:'Osmanlı tarihi',action:'Ordugâha gir',topics:/Osmanlı.*(Ordu|Kuruluş)|Fatih Sultan Mehmed/i,summary:'Bir sefer sırasında ordugâhta kim, ne iş yapardı? Birlikleri ve gemileri üç boyutlu incele, kaynaklı bilgi kartlarından görevlerini öğren.',recognition:'MEB Yenilikçi Öğretmenler Konferansı’na seçildi'},
{title:'Bozkırın Efendileri',image:'/bozkirin-efendileri/panoramas/pano_oba_onu.jpg',path:'bozkirin-efendileri/',area:'6. sınıf · Ortak Mirasımız',action:'Bozkırı keşfet',summary:'Şahtay’ın izinde obayı gez. Otlakların göçü nasıl etkilediğini araştır, kurultay ile toy arasındaki farkı keşfet.'},
{title:'3B Yeryüzü Şekilleri ve Yaşam Atlası',image:'/egitim/6-sinif/yeryuzu-sekilleri/img/delta.jpg',path:'egitim/6-sinif/yeryuzu-sekilleri/',area:'6. sınıf · Evimiz Dünya',action:'Atlası aç',summary:'Yeryüzü şekillerini üç boyutlu incele. Doğal çevrenin yerleşimi ve günlük yaşamı nasıl etkilediğini keşfet.'},
{title:'Ziggurat Stüdyosu',image:'/kc-v26/ziggurat.webp',path:'ziggurat2',area:'Mezopotamya',action:'Zigguratı incele',topics:/Mezopotamya/,summary:'Basamakları takip et, yapıyı döndür ve Mezopotamya’ya yakından bak.'},
{title:'3B Dünya Laboratuvarı',image:'/kc-v26/dunya.webp',path:'egitim/6-sinif/evimiz-dunya-3d/',area:'Coğrafya',action:'Dünyayı döndür',topics:/Enlemler|Okyanusların Konum/,summary:'Dünya’yı döndürerek Ekvator’u, paralelleri ve enlemleri bul.'},
{title:'Küresel Bağlantılar',image:'/kc-v26/baglar.webp',path:'egitim/kuresel-baglantilar/',area:'Uluslararası ilişkiler',action:'Bağlantıları keşfet',topics:/Uluslararası Kuruluşlar|Küresel Sorunlar/,summary:'Türkiye’nin uluslararası kuruluşlarla ilişkilerini ve küresel sorunları araştır.'}]
const visit=p=>'https://kursatca.com/'+p.path
function discoveries(){
let [p,...others]=projects
return `<div class="discover"><h1>Keşifler</h1><div class="expedition" style="--land:url(${p.image})"><div>${p.recognition?'<div class="laurel">'+p.recognition+'</div>':''}<h2>${p.title}</h2><p>${p.summary}</p><a class="btn blue" href="${visit(p)}">${p.action} ↗</a></div></div>
<div class="collection">${others.map(o=>`<a href="${visit(o)}"><img alt="" src="${o.image}"><small>${o.area}</small><h3>${o.title} ↗</h3><p>${o.summary}</p></a>`).join('')}</div></div>`}
function promote(){
let p=projects[0]
if($('.sheet')&&!$('.sheet .lessonLink')){let t=T[+viewHash().split('/')[1]],o=projects.find(item=>item.topics?.test(t.baslik));if(o&&!t.href.includes(o.path))$('.sheet .row').insertAdjacentHTML('afterend',`<a class="lessonLink" href="${visit(o)}"><img src="${o.image}" alt=""><span>Keşifler<strong>${o.action} ↗</strong></span></a>`)}
}

