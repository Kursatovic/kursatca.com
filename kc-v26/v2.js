const positions=[[15,24],[84,24],[88,49],[80,82],[18,82]]
$('.atlas').innerHTML=join(rooms.slice(0,5).map(([n,r],i)=>link(r,n,'marker')))
document.querySelectorAll('.marker').forEach((a,i)=>{a.style.left=positions[i][0]+'%';a.style.top=positions[i][1]+'%'})
$('.map').innerHTML=join([5,0,1,2,3,4].map(i=>link(rooms[i][1],rooms[i][0],'')))+link('kaynak','Ders kaynakları','')+link('slayt','Slaytlar','')+link('defter','Defterim','')
document.addEventListener('wheel',e=>{if(!$('.doors')||mapDialog.open||Math.abs(e.deltaY)<8||Date.now()-lastWheel<600)return;lastWheel=Date.now();rotateTo(current+Math.sign(e.deltaY))})
let lastWheel=0
function refresh(){
if($('.doors')){
$('.choices').innerHTML='<a href="#kesif">Keşifler</a><a href="/kc-v26/dersler/">Konu dizini</a><button onclick="openMap()">Site haritası</button><a href="/contact">İletişim</a><a href="/terms">Koşullar</a>'
}
if($('.read')&&viewHash()==='#yazi/6')$('.read img').src='/kc-v26/portre.webp'
if($('.stage'))ink()

}
function ink(){
let stage=$('.stage'),im=$('.stage img'),mode='Kalem',lines=[],redo=[],path=null,key,zoom=1
im.insertAdjacentHTML('beforebegin','<div class="tools"></div><div class="paper"><div class="surface"><canvas></canvas></div></div>')
let wrap=$('.surface'),c=$('canvas:not(.model canvas)'),ctx=c.getContext('2d'),bar=$('.tools')
wrap.prepend(im)
let options=['Kalem','Fosfor','Silgi','Lazer','Metin','Taşı','Geri al','Yinele','Temizle','−','+','Kaydet']
bar.innerHTML=options.map(a=>`<button>${a}</button>`).join('')+'<input type="color" aria-label="Renk" value="#e23320"><input type="range" aria-label="Kalınlık" min="2" max="22" value="5">'
let color=$('.tools [type=color]'),width=$('.tools [type=range]')
function fit(){if(!im.naturalWidth)return;let parent=wrap.parentElement,w=Math.min(parent.clientWidth,parent.clientHeight*im.naturalWidth/im.naturalHeight)*zoom
wrap.style.width=w+'px';wrap.style.height=w*im.naturalHeight/im.naturalWidth+'px'}
function loadPage(){key='ink-'+im.src.split('/').pop();c.width=im.naturalWidth;c.height=im.naturalHeight;zoom=1;lines=get(key)||[];redo=[];path=null;fit();paint()}
function paint(){ctx.clearRect(0,0,c.width,c.height);for(let s of lines){ctx.save();ctx.globalCompositeOperation=s.m==='Silgi'?'destination-out':'source-over';ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=s.w;ctx.strokeStyle=ctx.fillStyle=s.col;ctx.globalAlpha=s.m==='Fosfor'?.35:1
if(s.text){ctx.font='bold '+Math.max(24,s.w*5)+'px Arial';ctx.fillText(s.text,...s.p[0])}
else{ctx.beginPath();ctx.moveTo(...s.p[0]);for(let p of s.p)ctx.lineTo(...p);ctx.stroke()}ctx.restore()}}
function persist(){paint();try{put(key,lines)}catch{bar.title='Tarayıcı depolaması dolu. Çizimi Kaydet ile indir.'}}
function coords(e){let r=c.getBoundingClientRect();return [Math.round((e.clientX-r.left)*c.width/r.width),Math.round((e.clientY-r.top)*c.height/r.height)]}
c.onpointerdown=e=>{if(!key||mode==='Lazer')return;c.setPointerCapture(e.pointerId);let p=coords(e);if(mode==='Taşı'){path=[e.clientX,e.clientY];return}
let text=mode==='Metin'?prompt('Eklenecek yazı'):null;if(mode==='Metin'&&!text)return
path={m:mode,p:[p],col:mode==='Fosfor'?'#ffda00':color.value,w:+width.value*({Fosfor:6,Silgi:5,Lazer:4}[mode]||1),text};lines.push(path);paint()}
c.onpointermove=e=>{if(!path)return;if(Array.isArray(path)){wrap.parentElement.scrollBy(path[0]-e.clientX,path[1]-e.clientY);path=[e.clientX,e.clientY];return}if(mode==='Lazer')path.p=[];path.p.push(coords(e));paint()}
c.onpointerup=c.onpointercancel=()=>{if(!path)return;if(mode==='Lazer')lines.pop();else if(mode!=='Taşı')redo=[];path=null;persist()}
bar.onclick=e=>{if(e.target.tagName!=='BUTTON')return;let a=e.target.textContent
if(options.indexOf(a)<6){mode=a;bar.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.textContent===a));c.style.cursor=mode==='Taşı'?'grab':'crosshair';return}
if(a==='Geri al'&&lines.length)redo.push(lines.pop())
if(a==='Yinele'&&redo.length)lines.push(redo.pop())
if(a==='Temizle'){redo=lines.reverse();lines=[]}
if(a==='+'||a==='−'){zoom=Math.max(1,Math.min(4,zoom+(a==='+'?.5:-.5)));fit()}
if(a==='Kaydet'){let png=document.createElement('canvas');png.width=c.width;png.height=c.height;let ct=png.getContext('2d');ct.drawImage(im,0,0);ct.drawImage(c,0,0);let a=document.createElement('a');a.download=key+'.png';try{a.href=png.toDataURL()}catch{a.href=c.toDataURL();alert('Yerel tarayıcı kısıtı nedeniyle yalnızca çizimler indiriliyor.')}a.click()}
persist()}

let hint=document.createElement('small');hint.className='hint';bar.after(hint)
bar.addEventListener('click',()=>{hint.textContent=mode==='Lazer'?'İşaret etmek için imleci gezdir veya parmağını sürükle. Kırmızı iz kendiliğinden kaybolur.':'';wrap.classList.toggle('pointing',mode==='Lazer')})
let last=0
function beam(e){if(mode!=='Lazer'||e.timeStamp-last<12)return;last=e.timeStamp
let r=c.getBoundingClientRect(),spot=document.createElement('span');spot.className='beam';spot.style.left=(e.clientX-r.left)+'px';spot.style.top=(e.clientY-r.top)+'px';wrap.append(spot);setTimeout(()=>spot.remove(),420)}
c.addEventListener('pointermove',beam);c.addEventListener('pointerdown',beam)
bar.firstChild.click();im.onload=loadPage;if(im.complete)loadPage();new ResizeObserver(fit).observe(wrap.parentElement)
}
window.addEventListener('hashchange',refresh);refresh()
function notebook(){
let [r,n]=viewHash().slice(1).split('/'),id=Number(n),done=get('done')||[]
if(r==='konu'&&T[id]){
main.insertAdjacentHTML('beforeend','<section class="note"><h3>Kendi notlarım</h3><textarea aria-label="Kişisel notlarım" placeholder="Bu konuda aklımda kalanlar…" maxlength="5000"></textarea><div class="row"><label><input type="checkbox"> Konuyu tamamladım</label><small>Bu tarayıcıya kaydedilir.</small></div></section>')
let field=$('.note textarea'),check=$('.note input')
field.value=get('memo'+id)||'';check.checked=done.includes(id)
field.oninput=()=>{put('memo'+id,field.value);$('.note small').textContent='Bu tarayıcıya kaydedildi.'}
check.onchange=()=>{done=check.checked?[...done,id]:done.filter(x=>x!==id);put('done',done);if(check.checked)music(392)}
}
if(r==='defter'){
let memo=T.filter(t=>get('memo'+t.id))
main.insertAdjacentHTML('beforeend',`<h2>Notlarım</h2>${join(memo.map(t=>topicRow(t)+'<p>'+esc(get('memo'+t.id))+'</p>'))||'<p>Bir konunun altına yazdığın notları burada bulabilirsin.</p>'}<h2>Tamamladığım konular · ${done.length}</h2>${join(done.map(k=>topicRow(T[k])))}<small>Notlar ve ilerleme yalnızca bu tarayıcıda saklanır.</small>`)
}
}
window.addEventListener('hashchange',notebook);notebook()
document.addEventListener('click',e=>{if(e.target.closest('.logo')&&$('.doors'))rotateTo(0)})

