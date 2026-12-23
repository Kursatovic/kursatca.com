/* =====================================================================
   BOZKIRIN EFENDİLERİ • Arayüz, ses, gezinme, ortak oyun kalıpları
===================================================================== */
window.Uygulama = (function () {
  const $ = (s) => document.querySelector(s), B = document.body;
  const DEV = {
    hun: { ad: "Asya Hun Devleti", yil: [-220, 216], tarih: "MÖ 220 – MS 216", renk: "#b5392a", kapak: "kapak-hun.jpg", ozet: "Bilinen ilk teşkilatlı Türk devleti. Teoman kurdu, Mete Han döneminde en güçlü çağını yaşadı.", madde: ["Merkez: Ötüken", "Dağınık boylar ilk kez birleşti", "Onluk sistem ve Turan taktiği"] },
    gok: { ad: "I. Göktürk Devleti", yil: [552, 659], tarih: "552 – 659", renk: "#2f6ea8", kapak: "kapak-gokturk.jpg", ozet: "Türk adıyla kurulan ilk Türk devleti. Bumin Kağan kurdu, Mukan Kağan döneminde en parlak çağını yaşadı.", madde: ["Merkez: Ötüken", "Doğuda Bumin, batıda İstemi", "Demircilik ve İpek Yolu"] },
    kut: { ad: "II. Göktürk (Kutluk)", yil: [682, 745], tarih: "682 – 745", renk: "#a8671a", kapak: "kapak-kutluk.jpg", ozet: "Elli yılı aşan Çin egemenliğinden sonra yeniden kazanılan bağımsızlık. Kurucusu Kutluk Kağan, unvanı İlteriş.", madde: ["Merkez: Ötüken", "Bilge Kağan, Kültigin, Tonyukuk", "Orhun Yazıtları ve 38 harfli alfabe"] },
    uyg: { ad: "Uygur Devleti", yil: [745, 840], tarih: "744 – 840", renk: "#1f7f78", kapak: "kapak-uygur.jpg", ozet: "Yerleşik hayata geçen ilk Türk devleti. Kurucusu Kutluk Bilge Kül Kağan.", madde: ["Merkez: Karabalgasun (Ordu Balık)", "Şehirler, tarım, saray ve tapınak", "18 harfli alfabe, kâğıt ve matbaa"] },
    ort: { ad: "Ortak Miras", tarih: "Dört devletin bıraktıkları", renk: "#6b4d8f" }
  };
  const D = [];                                     // duraklar.js doldurur
  let simdi = -1, S = null, biten = new Set(), taslar = new Map(), zamanci = null;

  /* ---------- Ses: kopuz teli ve davul (dosyasız) ---------- */
  let ac = null, sesli = true;
  const cx = () => { if (!sesli) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (_) { return null; } return ac; };
  const telB = {};
  function tel(f, g = .3, ge = 0) { const c = cx(); if (!c) return; const an = Math.round(f); if (!telB[an]) { const n = c.sampleRate * 1.3 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), N = Math.round(c.sampleRate / f); for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1; for (let i = N; i < n; i++) d[i] = (d[i - N] + d[i - N + 1]) * .4975; telB[an] = b; } const s = c.createBufferSource(), v = c.createGain(); s.buffer = telB[an]; v.gain.value = g; s.connect(v).connect(c.destination); s.start(c.currentTime + ge); }
  function davul(g = .5, ge = 0, f = 105) { const c = cx(); if (!c) return; const o = c.createOscillator(), v = c.createGain(), t = c.currentTime + ge; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(42, t + .25); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + .38); o.connect(v).connect(c.destination); o.start(t); o.stop(t + .4); }
  function hisirti(g = .15, s = .35, f = 900) { const c = cx(); if (!c) return; const n = c.sampleRate * s | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const q = c.createBufferSource(), v = c.createGain(), l = c.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = f; q.buffer = b; v.gain.value = g; q.connect(l).connect(v).connect(c.destination); q.start(); }
  const Ses = { tik: () => tel(293, .16), tel, davul, hisirti, vur: () => { davul(.5); hisirti(.12, .15, 2500); }, dogru: () => [293, 349, 440].forEach((f, i) => tel(f, .26, i * .09)), yanlis: () => { tel(155, .3); tel(147, .3, .1); }, zafer: () => { davul(.5); davul(.5, .18); [293, 349, 440, 587].forEach((f, i) => tel(f, .28, .2 + i * .12)); }, nal: () => { for (let i = 0; i < 9; i++) davul(.13, i * .11 + (i % 3) * .02, 190); } };

  /* ---------- Fon müziği: muzik/ klasöründeki parçalar, yoksa sessiz geçer ---------- */
  const PARCA = { ana: "ana", hun: "hun", gok: "gokturk", kut: "kutluk", uyg: "uygur", ort: "miras", kavimler: "kavimler", oguz: "ana", ikili: "ana", ipekyolu: "uygur", goc: "kavimler", kurultay: "hun" };
  const Muzik = (() => {
    const DUZEY = .26; let ac = true, el = null, ad = "", hazir = false; const eski = new Set();
    const kis = (a, h, son) => { clearInterval(a.zt); a.zt = setInterval(() => { const f = h - a.volume; if (Math.abs(f) < .012) { a.volume = h; clearInterval(a.zt); son && son(); } else a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(f) * .01)); }, 50); };
    const oyna = () => { if (el && ac && sesli && hazir && !document.hidden) el.play().then(() => el && kis(el, DUZEY)).catch(() => {}); };
    const sus = () => { if (el) { clearInterval(el.zt); el.pause(); } };
    return {
      sec(k) { if (k === ad) return; ad = k; const o = el; if (o) { eski.add(o); kis(o, 0, () => { o.pause(); o.removeAttribute("src"); eski.delete(o); }); } el = new Audio("muzik/" + k + ".mp3"); el.loop = true; el.preload = "auto"; el.volume = 0; oyna(); },
      baslat() { hazir = true; oyna(); }, degis() { ac = !ac; ac ? oyna() : sus(); return ac; }, tazele() { sesli && !document.hidden ? oyna() : sus(); }, get durum() { return { ad, caliyor: !!el && !el.paused, ses: el && el.volume }; }
    };
  })();

  /* ---------- Arayüz parçaları ---------- */
  const metin = (h) => { $("#baslik p").innerHTML = h; };
  function dugmeler(l) { const k = $("#konsol"); k.innerHTML = ""; return l.filter(Boolean).map((b) => { if (b.el) { k.append(b.el); return b.el; } const e = document.createElement("button"); e.className = "dg " + (b.tur || ""); e.innerHTML = b.t + (b.alt ? `<small>${b.alt}</small>` : ""); if (b.kapali) e.disabled = true; e.onclick = () => { Ses.tik(); b.f(e); }; k.append(e); return e; }); }
  function gosterge(ad, bolge) { const el = document.createElement("div"); el.className = "gosterge"; el.innerHTML = `<span>${ad}</span><div>${bolge ? `<em style="left:${bolge[0] * 100}%;width:${(bolge[1] - bolge[0]) * 100}%"></em>` : ""}<i></i></div>`; return { el, ayar: (v, m) => { el.querySelector("i").style.width = Math.min(100, v * 100) + "%"; if (m) el.querySelector("span").textContent = m; } }; }
  function sayac(m) { const el = document.createElement("div"); el.className = "sayac"; el.textContent = m; return { el, yaz: (t) => { el.textContent = t; } }; }
  const genis = () => innerWidth > 820;
  function kart(o) {
    const k = $("#kart"); if (!o) { k.hidden = true; B.classList.remove("kartli"); Motor.kaydir(0); return; }
    k.className = o.gorsel ? "gorselli" : ""; k.innerHTML = (o.gorsel ? `<img src="assets/${o.gorsel}" alt="">` : "") + `<button class="kapa" aria-label="Kapat">✕</button><div class="ic"><h2>${o.baslik}</h2>${o.html || ""}${(o.kavram || []).map(([a, t]) => `<div class="tanim"><strong>${a}</strong>${t}</div>`).join("")}${o.sor ? `<button class="sor">Sınıfa sor</button>` : ""}</div>`;
    const im = k.querySelector("img"); if (im) im.onerror = () => { im.remove(); k.className = ""; };
    k.querySelector(".kapa").onclick = () => kart(null); if (o.sor) k.querySelector(".sor").onclick = () => sor(o.sor);
    k.hidden = true; void k.offsetWidth; k.hidden = false; k.scrollTop = 0; B.classList.add("kartli"); if (genis()) Motor.kaydir(k.offsetWidth / 2);
  }
  function pencere(h) { const p = $("#pencere"); p.innerHTML = h + `<button class="dg" id="pKapat">Kapat</button>`; if (!p.open) p.showModal(); $("#pKapat").onclick = () => p.close(); return p; }
  function sor(s) { Ses.tel(220); pencere(`<h2>Düşünelim, tartışalım</h2><p class="soru">${s}</p>`); }
  function perde(h) { const p = $("#perde"); p.className = ""; B.classList.toggle("perdeli", h !== null); if (h === null) { p.hidden = true; p.innerHTML = ""; return; } dugmeler([]); if (saydamP) p.className = "saydam"; p.innerHTML = h; p.hidden = false; p.scrollTop = 0; return p; }
  let saydamP = false;
  function bitti(ek) {
    const d = D[simdi]; if (!biten.has(d.id)) { biten.add(d.id); (d.kavram || []).forEach(([a, t]) => taslar.set(a, t)); $("#tasSay").textContent = taslar.size; }
    Ses.zafer(); altCiz(); if (ek) kart({ kavram: d.kavram, ...ek });
  }

  /* ---------- Ortak oyunlar ---------- */
  function siralama(p, o) {                          // kartı doğru kutuya gönder
    let i = 0, hata = 0; const n = o.kartlar.length, dizi = o.sirali ? o.kartlar : karistir(o.kartlar);
    p.innerHTML = `<div class="oyun"><header><h1>${o.baslik}</h1><p>${o.metin}</p></header><div class="siradaki"></div><div class="kutular" style="--n:${o.kutular.length}">${o.kutular.map((k, j) => `<button data-j="${j}" ${k.renk ? `style="--r:${k.renk}"` : ""}>${k.ad}<small>${k.alt || ""}</small><ul></ul></button>`).join("")}</div></div>`;
    const yer = p.querySelector(".siradaki"), kb = [...p.querySelectorAll(".kutular>button")];
    const ciz = () => { if (i < n) yer.innerHTML = `<div class="kagit">${dizi[i].t}<small>${i + 1} / ${n}</small></div>`; else { yer.innerHTML = `<div class="kagit">${o.son}<small>${hata ? `${hata} kart ilk denemede yerini bulmadı.` : "Hiç hata yapmadınız."}</small></div>`; kb.forEach((b) => (b.disabled = true)); bitti(); o.bitince && o.bitince(); } };
    kb.forEach((b, j) => (b.onclick = () => { if (i >= n) return; const k = dizi[i], dog = [].concat(k.k).includes(j); b.classList.add(dog ? "dogru" : "yanlis"); setTimeout(() => b.classList.remove("dogru", "yanlis"), 420); if (dog) { b.querySelector("ul").insertAdjacentHTML("beforeend", `<li>${k.kisa || k.t}</li>`); i++; if (i < n) Ses.dogru(); setTimeout(ciz, 260); } else { if (!k.h) { hata++; k.h = 1; } Ses.yanlis(); const g = yer.firstChild; g.classList.remove("salla"); void g.offsetWidth; g.classList.add("salla"); g.querySelector("small").textContent = k.ipucu || "Bir daha düşün."; } }));
    o.kartlar.forEach((k) => delete k.h); ciz();
  }
  function sinema(p, sahneler, son) {
    let i = 0; const ciz = () => { const s = sahneler[i]; p.innerHTML = `<div class="sinema"><img src="assets/${s.g}" alt=""><div class="yazi"><div><h2>${s.b}</h2><p>${s.m}</p></div><div class="sag"><button class="dg ana">Sınıfa sor, kavramı aç</button><div class="ilerle"><button class="dg" ${i ? "" : "disabled"}>Geri</button><button class="dg">${i < sahneler.length - 1 ? `İleri (${i + 1}/${sahneler.length})` : "Bitir"}</button></div></div></div></div>`;
      const [a, g, l] = p.querySelectorAll("button"), im = p.querySelector("img"); im.onerror = () => im.remove();
      a.onclick = () => { Ses.dogru(); const t = document.createElement("div"); t.className = "tanim"; t.innerHTML = `<strong>${s.k[0]}</strong>${s.k[1]}`; a.replaceWith(t); };
      g.onclick = () => { i--; Ses.tik(); ciz(); }; l.onclick = () => { if (i < sahneler.length - 1) { i++; Ses.tik(); ciz(); } else { bitti(); if (son) son(); else { perde(null); dugmeler([{ t: "Resimleri yeniden izle", f: () => sinema(perde(""), sahneler) }]); } } }; }; ciz();
  }
  const karistir = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function gorselVar(ad) { return new Promise((r) => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = "assets/" + ad; }); }

  /* ---------- Gezinme ---------- */
  const U = { $, metin, dugmeler, gosterge, sayac, kart, sor, perde, bitti, siralama, sinema, karistir, gorselVar, pencere, Ses, DEV, saydam: () => { saydamP = true; }, get genis() { return genis(); } };
  function temizle() { saydamP = false; durdur(); kart(null); perde(null); dugmeler([]); cizSil(); if ($("#pencere").open) $("#pencere").close(); Motor.kameraSinir(8, 90); }
  function altCiz() {
    const d = D[simdi]; if (!d) return; const l = D.filter((x) => x.dev === d.dev); $("#duraklar").innerHTML = l.map((x) => `<button data-i="${D.indexOf(x)}" class="${x === d ? "on" : ""} ${biten.has(x.id) ? "tamam" : ""}">${x.ad}</button>`).join(""); document.querySelectorAll("#duraklar button").forEach((b) => (b.onclick = () => git(+b.dataset.i)));
    const on = $("#duraklar .on"); on && on.scrollIntoView({ block: "nearest", inline: "center" }); $("#onceki").textContent = simdi ? "Önceki" : "Harita"; const s = D[simdi + 1]; $("#sonraki").textContent = !s ? "Haritaya dön" : s.dev !== d.dev ? `${DEV[s.dev].ad} →` : "Sonraki"; $("#sonraki").classList.toggle("parla", biten.has(d.id));
  }
  function git(i) {
    if (i < 0 || i >= D.length) return ev(); temizle(); simdi = i; const d = D[i]; B.className = sesli ? "" : "sessiz"; B.style.setProperty("--dev", DEV[d.dev].renk); $("#devAd").textContent = `${DEV[d.dev].ad}, ${DEV[d.dev].tarih}`; $("#devAd").textContent = d.dev === "ort" ? DEV.ort.ad : `${DEV[d.dev].ad} (${DEV[d.dev].tarih})`;
    Muzik.sec(PARCA[d.id] || PARCA[d.dev]); $("#baslik h1").textContent = d.soru || ""; metin(d.metin || ""); S = new Motor.Sahne(); Motor.gec(S); d.kur(S, U); altCiz(); try { history.replaceState(null, "", "#" + d.id); } catch (_) {}
  }
  function ev() { temizle(); simdi = -1; B.className = "ana" + (sesli ? "" : " sessiz"); $("#devAd").textContent = ""; Muzik.sec("ana"); $("#baslik h1").textContent = "İlk Türk Devletleri"; metin("Türkistan'da kurulan dört devleti keşfet. Zaman çubuğunu sürükle, doğup batışlarını izle. İçine girmek için birine dokun."); S = new Motor.Sahne(); Motor.gec(S); Uygulama.evKur(S, U); try { history.replaceState(null, "", "#"); } catch (_) {} }

  /* ---------- Zaman çizgisi ---------- */
  const Y0 = -220, Y1 = 840, yaz = (y) => (y < 0 ? "MÖ " + -y : y <= 216 ? "MS " + Math.max(1, y) : "" + y);
  // Boş yüzyıllar daraltılır: 216–552 arası çubukta az yer kaplar
  const DUR = [[-220, 0], [216, .3], [552, .42], [659, .61], [682, .645], [745, .81], [840, 1]];
  const oran = (y) => { for (let i = 1; i < DUR.length; i++) if (y <= DUR[i][0]) { const [a, p] = DUR[i - 1], [b, q] = DUR[i]; return p + (q - p) * (y - a) / (b - a); } return 1; };
  const yilOku = (o) => { for (let i = 1; i < DUR.length; i++) if (o <= DUR[i][1]) { const [a, p] = DUR[i - 1], [b, q] = DUR[i]; return Math.round(a + (b - a) * (o - p) / (q - p)); } return Y1; };
  let yil = -220, yilF = null;
  function yilAyar(y) { yil = Math.max(Y0, Math.min(Y1, y)); const t = $("#tutamac"); t.style.left = oran(yil) * 100 + "%"; t.querySelector("b").textContent = yaz(yil); t.setAttribute("aria-valuenow", yil); t.setAttribute("aria-valuetext", yaz(yil)); yilF && yilF(yil); }
  function zamanKur() {
    $("#dilimler").innerHTML = ["hun", "gok", "kut", "uyg"].map((k) => { const d = DEV[k], a = oran(d.yil[0]), b = oran(d.yil[1]); return `<button data-k="${k}" style="left:${a * 100}%;width:${(b - a) * 100}%;--r:${d.renk}">${d.ad}<small>${d.tarih}</small></button>`; }).join("") + `<span style="left:${(oran(375) - .005) * 100}%">Kavimler<br>Göçü, 375</span>`;
    document.querySelectorAll("#dilimler button").forEach((b) => (b.onclick = () => { if (surdu) return; Ses.tel(220); U.devSec(b.dataset.k); }));
    const ray = $("#ray"); let bas = null, surdu = false; const y = (e) => { const r = ray.getBoundingClientRect(); return yilOku(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); };
    ray.addEventListener("pointerdown", (e) => { bas = e.clientX; surdu = false; durdur(); if (e.target.closest("#tutamac")) { surdu = true; } });
    addEventListener("pointermove", (e) => { if (bas === null) return; if (surdu || Math.abs(e.clientX - bas) > 8) { surdu = true; yilAyar(y(e)); } }); addEventListener("pointerup", () => { bas = null; setTimeout(() => (surdu = false), 30); }); addEventListener("pointercancel", () => { bas = null; surdu = false; });
    $("#tutamac").addEventListener("keydown", (e) => { const k = { ArrowRight: 10, ArrowLeft: -10 }[e.key]; if (k) { e.stopPropagation(); yilAyar(yil + k); } });
    $("#oynatBtn").onclick = () => { if (zamanci) return durdur(); Ses.tel(220); kart(null); let o = yil >= Y1 ? 0 : oran(yil); const dugme = $("#oynatBtn"); dugme.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>'; zamanci = setInterval(() => { o += .0022; yilAyar(yilOku(Math.min(1, o))); if (o >= 1) durdur(); }, 50); };
  }
  function durdur() { clearInterval(zamanci); zamanci = null; $("#oynatBtn").innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>'; }

  /* ---------- Kalem ---------- */
  let ciz = false, cr = "#ffd766", cc;
  const cizSil = () => { const c = $("#cizim"); cc && cc.clearRect(0, 0, c.width, c.height); };
  function kalemKur() { const c = $("#cizim"); cc = c.getContext("2d"); const b = () => { c.width = innerWidth; c.height = innerHeight; }; b(); addEventListener("resize", b); const el = new Map(); const ayar = (v) => { ciz = v; c.classList.toggle("on", v); $("#kalemKutu").hidden = !v; $("#kalemBtn").classList.toggle("on", v); if (!v) cizSil(); }; $("#kalemBtn").onclick = () => ayar(!ciz); $("#cizKapat").onclick = () => ayar(false); $("#cizSil").onclick = cizSil; document.querySelectorAll("#kalemKutu [data-r]").forEach((d) => (d.onclick = () => { cr = d.dataset.r; document.querySelectorAll("#kalemKutu [data-r]").forEach((q) => q.classList.toggle("on", q === d)); })); c.onpointerdown = (e) => el.set(e.pointerId, [e.clientX, e.clientY]); c.onpointermove = (e) => { const p = el.get(e.pointerId); if (!p) return; cc.strokeStyle = cr; cc.lineWidth = 6; cc.lineCap = "round"; cc.beginPath(); cc.moveTo(...p); cc.lineTo(e.clientX, e.clientY); cc.stroke(); el.set(e.pointerId, [e.clientX, e.clientY]); }; c.onpointerup = c.onpointercancel = (e) => el.delete(e.pointerId); }

  function baslat() {
    Motor.baslat(); zamanKur(); kalemKur();
    $("#evBtn").onclick = () => { Ses.tik(); ev(); }; $("#ortakBtn").onclick = () => git(D.findIndex((d) => d.dev === "ort")); $("#onceki").onclick = () => { Ses.tik(); git(simdi - 1); }; $("#sonraki").onclick = () => { Ses.tik(); git(simdi + 1); };
    $("#kameraBtn").onclick = () => Motor.kameraSifirla(); $("#sesBtn").onclick = () => { sesli = !sesli; B.classList.toggle("sessiz", !sesli); Muzik.tazele(); }; $("#muzikBtn").onclick = () => $("#muzikBtn").classList.toggle("kapali", !Muzik.degis()); ["pointerdown", "keydown"].forEach((o) => addEventListener(o, () => Muzik.baslat(), { once: true, capture: true })); document.addEventListener("visibilitychange", () => Muzik.tazele()); $("#tamBtn").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
    $("#taslarBtn").onclick = () => { const p = pencere(`<h2>Kavram Taşları</h2>${taslar.size ? `<div class="taslar">${[...taslar].map(([a, t]) => `<div class="tas"><strong>${a}</strong>${t}</div>`).join("")}</div>` : `<p class="soru">Henüz taş yok. Bir durağı bitirince kavramları buraya kazınır.</p>`}`); if (taslar.size) { const b = document.createElement("button"); b.className = "dg"; b.textContent = "Yeni sınıf: sıfırla"; b.style.marginLeft = ".6rem"; b.onclick = () => { taslar.clear(); biten.clear(); $("#tasSay").textContent = 0; p.close(); altCiz(); }; p.append(b); } };
    addEventListener("keydown", (e) => { if (e.target.tagName === "INPUT" || e.ctrlKey || e.metaKey || $("#pencere").open) return; const k = e.key.toLowerCase(); if (e.key === "ArrowRight" && simdi >= 0) git(simdi + 1); else if (e.key === "ArrowLeft" && simdi >= 0) git(simdi - 1); else if (k === "f") $("#tamBtn").click(); else if (k === "c") Motor.kameraSifirla(); else if (k === "d") $("#kalemBtn").click(); });
    const bas = () => { const h = location.hash.slice(1), i = D.findIndex((d) => d.id === h); i >= 0 ? git(i) : ev(); };
    Promise.race([Promise.all(['600 20px "Playfair Display"', '20px Gokturk', '20px Manrope'].map((f) => document.fonts.load(f, f.includes("Gok") ? "𐱅" : "Ağİş"))), new Promise((r) => setTimeout(r, 2500))]).then(bas, bas);
  }
  return { D, DEV, U, Muzik, baslat, git, ev, yilAyar, yaz, set yilF(f) { yilF = f; }, get yil() { return yil; }, get S() { return S; }, get simdi() { return simdi; } };
})();
