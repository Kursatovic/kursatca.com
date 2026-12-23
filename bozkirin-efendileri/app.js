import * as THREE from 'three';
import {
  CATEGORIES,
  CATEGORY_MAP,
  SCENES,
  CONCEPT_MAP_CHAINS,
  TASKS,
  CONCEPTS,
  QUIZ_QUESTIONS,
  DISCUSSION_CONFIG,
  BIG_PICTURE_PILLARS,
} from './data.js?v=v5';

// ---------------------------------------------------------------------------
// Kalıcı İlerleme Yönetimi (localStorage)
// ---------------------------------------------------------------------------
const STORAGE_KEY = 'bozkirin_efendileri_v4';

function defaultState() {
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  return {
    discovered: [],          // keşfedilen hotspot id'leri
    evidenceNeeds: [],       // ['beslenme', 'barinma', 'giyim']
    kurultayRoles: [],       // ['hakan', 'hatun', 'boy_beyleri']
    completedTasks: [],      // tamamlanan 8 görev id'leri
    taskNotes: {},           // yazılı görev cevapları
    solvedBlanks: [],        // kavram haritasında çözülen blankId'ler
    reviewedConcepts: [],    // yalnızca öğrencinin gerçekten açtığı kavramlar
    quizBestScore: 0,
    discussQ1: '',
    discussPolitics: '',
    discussLaw: '',
    discussQ2Text: '',
    bigPictureEssay: '',
    pinsHidden: false,
    musicEnabled: true,
    ambienceEnabled: true,
    reducedMotion: prefersReduced,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Sessizce devam et
  }
}

// Tüm sahnelerdeki info hotspot'larını hızlı arama tablosuna al
const ALL_HOTSPOTS = new Map();
SCENES.forEach((sc) => {
  sc.hotspots.forEach((hp) => {
    if (hp.type === 'info') {
      ALL_HOTSPOTS.set(hp.id, { ...hp, sceneId: sc.id, sceneTitle: sc.title, sceneImage: sc.image });
    }
  });
});

// ---------------------------------------------------------------------------
// 4K Panoramik WebGL Kubbe — En Uzak, Doğal ve Ultra Keskin Açı (114° x 66°)
// ---------------------------------------------------------------------------
const DOME_RADIUS = 50;
const PHI_LEN = THREE.MathUtils.degToRad(114);
const PHI_START = -PHI_LEN / 2 - Math.PI / 2;
const THETA_LEN = THREE.MathUtils.degToRad(66);
const THETA_START = (Math.PI - THETA_LEN) / 2;

function uvToDomePoint(u, v, radius = DOME_RADIUS - 1.5) {
  const yaw = (0.5 - u) * PHI_LEN;
  const pitch = (0.5 - v) * THETA_LEN;
  return new THREE.Vector3(
    -Math.sin(yaw) * Math.cos(pitch) * radius,
    Math.sin(pitch) * radius,
    -Math.cos(yaw) * Math.cos(pitch) * radius
  );
}

const container = document.getElementById('scene-container');
const labelsLayer = document.getElementById('labels-layer');
const curtain = document.getElementById('transition-curtain');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16120e);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 200);
camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
container.appendChild(renderer.domElement);

const domeGeo = new THREE.SphereGeometry(DOME_RADIUS, 96, 64, PHI_START, PHI_LEN, THETA_START, THETA_LEN);
domeGeo.scale(-1, 1, 1);
const domeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
scene.add(new THREE.Mesh(domeGeo, domeMat));

// Yumuşak Duman / Işık Sprite Dokusu (Canvas ile yerel üretilir)
function makeSoftCircleTexture(innerRgba, outerRgba) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, innerRgba);
  g.addColorStop(1, outerRgba);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const smokeTex = makeSoftCircleTexture('rgba(235, 228, 218, 0.34)', 'rgba(235, 228, 218, 0)');
const emberTex = makeSoftCircleTexture('rgba(255, 165, 60, 0.85)', 'rgba(255, 80, 10, 0)');
const sunBeamTex = makeSoftCircleTexture('rgba(255, 232, 172, 0.20)', 'rgba(255, 232, 172, 0)');

const atmosphereGroup = new THREE.Group();
scene.add(atmosphereGroup);

// 1. Çadır İçi Güneş Işığı Hüzmesi
const sunBeamSprite = new THREE.Sprite(
  new THREE.SpriteMaterial({ map: sunBeamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
);
sunBeamSprite.position.copy(uvToDomePoint(0.46, 0.28, 38));
sunBeamSprite.scale.set(20, 26, 1);
atmosphereGroup.add(sunBeamSprite);

// 2. Ocaktan / Mangaldan / Kazandan Yükselen Duman Sprite'ları
const smokeSprites = [];
for (let i = 0; i < 14; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.32 })
  );
  sp.userData = {
    phase: Math.random(),
    speed: 0.14 + Math.random() * 0.1,
    drift: (Math.random() - 0.5) * 0.6,
    baseScale: 2.2 + Math.random() * 1.8,
  };
  atmosphereGroup.add(sp);
  smokeSprites.push(sp);
}

// 3. Doğal Ateş Kıvılcımları / Parıltısı
const emberSprites = [];
for (let i = 0; i < 10; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: emberTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  sp.userData = {
    phase: Math.random(),
    speed: 0.42 + Math.random() * 0.35,
    sway: (Math.random() - 0.5) * 1.1,
  };
  atmosphereGroup.add(sp);
  emberSprites.push(sp);
}

// 4. Rüzgârda Süzülen Polen / Toz Tanecikleri
const moteCount = 52;
const motePos = new Float32Array(moteCount * 3);
for (let i = 0; i < moteCount; i++) {
  motePos[i * 3] = (Math.random() - 0.5) * 32;
  motePos[i * 3 + 1] = (Math.random() - 0.5) * 15;
  motePos[i * 3 + 2] = -6 - Math.random() * 24;
}
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
const moteMat = new THREE.PointsMaterial({ color: 0xffe8ba, size: 0.11, transparent: true, opacity: 0.4 });
const motes = new THREE.Points(moteGeo, moteMat);
atmosphereGroup.add(motes);

let activeSmokeOrigin = null;
let activeEmberOrigin = null;

function configureAtmosphere(mode) {
  sunBeamSprite.visible = false;
  activeSmokeOrigin = null;
  activeEmberOrigin = null;

  if (mode === 'yurt_morning') {
    sunBeamSprite.visible = true;
    moteMat.color.setHex(0xffe6b0);
    moteMat.opacity = 0.42;
  } else if (mode === 'camp_fire') {
    activeSmokeOrigin = uvToDomePoint(0.56, 0.69, 44);
    activeEmberOrigin = uvToDomePoint(0.56, 0.77, 44);
    moteMat.color.setHex(0xfff2cc);
    moteMat.opacity = 0.32;
  } else if (mode === 'toy_feast') {
    activeSmokeOrigin = uvToDomePoint(0.11, 0.65, 44);
    moteMat.color.setHex(0xfff5d4);
    moteMat.opacity = 0.3;
  } else if (mode === 'evening_hearth') {
    activeSmokeOrigin = uvToDomePoint(0.58, 0.66, 42);
    activeEmberOrigin = uvToDomePoint(0.58, 0.70, 42);
    moteMat.color.setHex(0xffc985);
    moteMat.opacity = 0.32;
  } else {
    moteMat.color.setHex(0xfff6d2);
    moteMat.opacity = 0.38;
  }

  smokeSprites.forEach((s) => (s.visible = Boolean(activeSmokeOrigin)));
  emberSprites.forEach((e) => (e.visible = Boolean(activeEmberOrigin)));
}

// ---------------------------------------------------------------------------
// 5 Benzersiz 4K Panoramayı Yükleme + Keşif Defteri İçin Gerçek Fotoğraf Kırpma
// ---------------------------------------------------------------------------
const texLoader = new THREE.TextureLoader();
const uniqueImages = [...new Set(SCENES.map((s) => s.image))];
const loadedTextures = new Map();
const loadedHtmlImages = new Map();
const thumbCache = new Map();

const startBtn = document.getElementById('start-btn');
const loadErrorBox = document.getElementById('load-error-box');
const loadErrorText = document.getElementById('load-error-text');


const loading=new Map();
let navigation=0;
function prepare(url){
 if(!loading.has(url)){
   const pending=texLoader.loadAsync(url).then(tex=>{
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    loadedTextures.set(url,tex);
    loadedHtmlImages.set(url,tex.image);
   }).catch(err=>{loading.delete(url);throw err});
   loading.set(url,pending);
 }
 return loading.get(url);
}
function begin(){
 loadErrorBox.classList.add('hidden');
 prepare(SCENES[0].image).then(()=>{
   goToScene(SCENES[0].id,true);
   startBtn.disabled=false;
   startBtn.textContent='Çadırı keşfet';
   prepare(SCENES[1].image).catch(()=>{});
 }).catch(()=>{
   loadErrorText.textContent='Çadır yüklenemedi. Bağlantını kontrol edip yeniden dene.';
   loadErrorBox.classList.remove('hidden');
 });
}
document.getElementById('retry-load-btn').onclick=begin;
begin();
// Defter için 4K panoramadan nesnenin gerçek fotoğraf karesini otomatik kırp
function getHotspotThumbnail(hp) {
  if (thumbCache.has(hp.id)) return thumbCache.get(hp.id);
  const img = loadedHtmlImages.get(hp.sceneImage);
  if (!img || !img.naturalWidth) return '';
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 180;
  const ctx = c.getContext('2d');
  const cropW = img.naturalWidth * 0.24;
  const cropH = img.naturalHeight * 0.30;
  let sx = hp.u * img.naturalWidth - cropW / 2;
  let sy = hp.v * img.naturalHeight - cropH / 2;
  sx = Math.max(0, Math.min(img.naturalWidth - cropW, sx));
  sy = Math.max(0, Math.min(img.naturalHeight - cropH, sy));
  ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, 320, 180);
  const dataUrl = c.toDataURL('image/jpeg', 0.82);
  thumbCache.set(hp.id, dataUrl);
  return dataUrl;
}

// ---------------------------------------------------------------------------
// Ses Sistemi: Orta Asya Ezgisi + Mekâna Göre Ölçülü Çevre Sesleri
// ---------------------------------------------------------------------------
const bgMusic = new Audio('./audio/orta_asya_ezgi.wav');
bgMusic.loop = true;
bgMusic.volume = 0.0;
let musicFade = null;

function fadeMusic(targetVol, onDone) {
  if (musicFade) clearInterval(musicFade);
  musicFade = setInterval(() => {
    const d = targetVol - bgMusic.volume;
    if (Math.abs(d) < 0.025) {
      bgMusic.volume = targetVol;
      clearInterval(musicFade);
      musicFade = null;
      if (onDone) onDone();
    } else {
      bgMusic.volume = Math.max(0, Math.min(1, bgMusic.volume + Math.sign(d) * 0.025));
    }
  }, 45);
}

let audioCtx = null;
let windGain = null;
let windFilter = null;
let ambienceTimer = null;

function ensureAmbienceGraph() {
  if (audioCtx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audioCtx = new Ctx();
  const len = audioCtx.sampleRate * 3;
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const ch = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    ch[i] = last * 1.5;
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  src.loop = true;

  windFilter = audioCtx.createBiquadFilter();
  windFilter.type = 'lowpass';
  windFilter.frequency.value = 260;

  windGain = audioCtx.createGain();
  windGain.gain.value = 0;

  src.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(audioCtx.destination);
  src.start();
}

function triggerFireCrackle(vol) {
  if (!audioCtx || !state.ambienceEnabled || !started) return;
  const dur = 0.028 + Math.random() * 0.032;
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) {
    ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ch.length * 0.25));
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const bp = audioCtx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1200 + Math.random() * 1400;
  const g = audioCtx.createGain();
  g.gain.value = vol;
  src.connect(bp);
  bp.connect(g);
  g.connect(audioCtx.destination);
  src.start();
}

function updateMuteButtonUI() {
  const anyOn = state.musicEnabled || state.ambienceEnabled;
  const btn = document.getElementById('quick-mute-btn');
  btn.textContent = anyOn ? 'Sesi kapat' : 'Sesi aç';
  btn.setAttribute('aria-label', anyOn ? 'Tüm sesleri kapat' : 'Sesleri aç');
  document.getElementById('toggle-music').checked = state.musicEnabled;
  document.getElementById('toggle-ambience').checked = state.ambienceEnabled;
}

function syncAudio() {
  updateMuteButtonUI();
  if (!started) return;

  if (state.musicEnabled) {
    bgMusic.play().then(() => fadeMusic(0.30)).catch(() => {});
  } else {
    fadeMusic(0.0, () => bgMusic.pause());
  }

  if (state.ambienceEnabled) {
    ensureAmbienceGraph();
    if (audioCtx?.state === 'suspended') audioCtx.resume();
    if (windGain && windFilter && currentScene) {
      const m = currentScene.atmosphere;
      const g = m === 'yurt_morning' ? 0.02 : m === 'evening_hearth' ? 0.022 : m === 'camp_fire' ? 0.04 : 0.06;
      const f = m === 'yurt_morning' || m === 'evening_hearth' ? 210 : m === 'camp_fire' ? 310 : 420;
      windGain.gain.setTargetAtTime(g, audioCtx.currentTime, 0.35);
      windFilter.frequency.setTargetAtTime(f, audioCtx.currentTime, 0.35);
    }
    if (!ambienceTimer) {
      ambienceTimer = setInterval(() => {
        if (!currentScene) return;
        const m = currentScene.atmosphere;
        if ((m === 'camp_fire' || m === 'evening_hearth') && Math.random() < 0.5) {
          triggerFireCrackle(m === 'camp_fire' ? 0.026 : 0.02);
        } else if (m === 'yurt_morning' && Math.random() < 0.2) {
          triggerFireCrackle(0.01);
        }
      }, 650);
    }
  } else {
    if (windGain && audioCtx) windGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2);
    if (ambienceTimer) {
      clearInterval(ambienceTimer);
      ambienceTimer = null;
    }
  }
}

// ---------------------------------------------------------------------------
// 8 Sahnelik Navigasyon ve Kamera Yönetimi
// ---------------------------------------------------------------------------
let currentScene = null;
let started = false;
let yaw = 0;
let pitch = 0;
let targetYaw = 0;
let targetPitch = 0;
let targetFov = 58;
let isDragging = false;
let prevMouse = { x: 0, y: 0 };
let pinchStartDist = null;
let pinchStartFov = 58;
const keys = {};
let activeMarkers = [];
let currentHotspot = null;

function clampCamera() {
  const maxSafeVFov = THREE.MathUtils.radToDeg(THETA_LEN) - 5;
  const maxSafeHFov = THREE.MathUtils.radToDeg(PHI_LEN) - 6;
  const maxFovForAspect = THREE.MathUtils.radToDeg(
    2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(maxSafeHFov) * 0.5) / Math.max(camera.aspect, 0.5))
  );
  const maxFov = Math.min(maxSafeVFov, maxFovForAspect, 60);
  targetFov = THREE.MathUtils.clamp(targetFov, 24, maxFov);

  const halfVFov = THREE.MathUtils.degToRad(targetFov) * 0.5;
  const halfHFov = Math.atan(Math.tan(halfVFov) * camera.aspect);
  const maxYaw = Math.max(0.0, PHI_LEN * 0.5 - halfHFov - 0.02);
  const maxPitch = Math.max(0.0, THETA_LEN * 0.5 - halfVFov - 0.02);
  targetYaw = THREE.MathUtils.clamp(targetYaw, -maxYaw, maxYaw);
  targetPitch = THREE.MathUtils.clamp(targetPitch, -maxPitch, maxPitch);
}

// Alt 8 sahne sekmesini oluştur
function buildSceneTabs() {
  const tabsEl = document.getElementById('scene-tabs');
  tabsEl.innerHTML = '';
  SCENES.forEach((sc) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `scene-tab${sc.kind === 'representation' ? ' rep-tab' : ''}`;
    btn.dataset.sceneId = sc.id;
    btn.textContent = `${sc.num}. ${sc.title}`;
    btn.title = `${sc.title} (${sc.kindLabel}) — ${sc.area}`;
    btn.addEventListener('click', () => {
      if (currentScene?.id !== sc.id) goToScene(sc.id, false);
    });
    tabsEl.appendChild(btn);
  });
}

function goToScene(sceneId, immediate = false, focusHotspotId = null) {
  const sc = SCENES.find((s) => s.id === sceneId);
  if (!sc) return;
  const tex = loadedTextures.get(sc.image);
  const visit=++navigation;
  const notice=document.getElementById('waiting');
  notice.hidden=true;
  if(!tex){
    notice.hidden=false;
    notice.textContent='Sahne hazırlanıyor…';
    notice.onclick=null;
    prepare(sc.image).then(()=>{
      if(visit===navigation)goToScene(sceneId,immediate,focusHotspotId);
    }).catch(()=>{
      if(visit!==navigation)return;
      notice.textContent='Sahne yüklenemedi. Yeniden dene';
      notice.onclick=()=>goToScene(sceneId,immediate,focusHotspotId);
    });
    return;
  }

  const sameImage = currentScene && currentScene.image === sc.image;

  const applyScene = () => {
    currentScene = sc;
    const nextScene=SCENES[SCENES.indexOf(sc)+1]; if(nextScene)prepare(nextScene.image).catch(()=>{});
    currentHotspot = null;

    if (domeMat.map !== tex) {
      domeMat.map = tex;
      domeMat.needsUpdate = true;
    }

    configureAtmosphere(sc.atmosphere);

    if (immediate || !sameImage || state.reducedMotion) {
      targetYaw = sc.initialYaw;
      targetPitch = sc.initialPitch;
      targetFov = sc.initialFov;
      clampCamera();
      yaw = targetYaw;
      pitch = targetPitch;
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    } else {
      // Aynı panoramada farklı bölgeye yumuşak yönelme
      targetYaw = sc.initialYaw;
      targetPitch = sc.initialPitch;
      targetFov = sc.initialFov;
      clampCamera();
    }

    // Üst bilgi güncelle
    document.getElementById('scene-counter').textContent = `${sc.num} / ${SCENES.length}`;
    document.getElementById('scene-name').textContent = sc.title;
    document.getElementById('scene-area').textContent = sc.area;

    const kindPill = document.getElementById('scene-kind-pill');
    kindPill.textContent = sc.kindLabel;
    kindPill.className = `kind-pill ${sc.kind}`;

    const repBanner = document.getElementById('rep-banner');
    if (sc.representationNote) {
      repBanner.textContent = sc.representationNote;
      repBanner.classList.remove('hidden');
    } else {
      repBanner.classList.add('hidden');
    }

    document.getElementById('info-panel').classList.add('hidden');

    document.querySelectorAll('.scene-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.sceneId === sc.id);
    });

    // İşaretçileri oluştur
    labelsLayer.innerHTML = '';
    activeMarkers = sc.hotspots.map((hp) => {
      const el = document.createElement('button');
      el.type = 'button';

      if (hp.type === 'portal') {
        el.className = 'hp-portal';
        el.innerHTML = `<span>${hp.title}</span><span aria-hidden="true">→</span>`;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          goToScene(hp.targetScene, false);
        });
      } else {
        el.className = 'hp-pin';
        if (state.discovered.includes(hp.id)) el.classList.add('discovered');
        el.setAttribute('aria-label', hp.title);
        el.innerHTML = `
          <span class="pin-ring" aria-hidden="true"></span>
          <span class="pin-core" aria-hidden="true"></span>
          <span class="pin-label">${hp.title}</span>
        `;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          selectHotspot(hp, el);
        });
      }

      labelsLayer.appendChild(el);
      return { hp, el, pos3d: uvToDomePoint(hp.u, hp.v) };
    });

    syncAudio();

    if (focusHotspotId) {
      const m = activeMarkers.find((x) => x.hp.id === focusHotspotId);
      if (m) selectHotspot(m.hp, m.el);
    }
  };

  if (immediate || sameImage || state.reducedMotion) {
    applyScene();
  } else {
    curtain.classList.add('active');
    setTimeout(() => {
      applyScene();
      setTimeout(() => curtain.classList.remove('active'), 80);
    }, 320);
  }
}

// ---------------------------------------------------------------------------
// Kompakt Nesne Bilgi Kartı + Tıklanabilir Kategoriler (Madde 4 & 6)
// ---------------------------------------------------------------------------
function selectHotspot(hp, el) {
  currentHotspot = hp;
  activeMarkers.forEach((m) => {
    m.el.classList.toggle('selected', m.hp.id === hp.id);
    m.el.classList.remove('pulse-highlight');
  });

  targetYaw = (0.5 - hp.u) * PHI_LEN;
  targetPitch = (0.5 - hp.v) * THETA_LEN;
  // Başlangıçtaki geniş/uzak açıyı koru; kullanıcı isterse fare tekerleğiyle yaklaşır
  clampCamera();

  // Keşif kaydı
  if (!state.discovered.includes(hp.id)) {
    state.discovered.push(hp.id);
    el.classList.add('discovered');
  }

  // Görev 1 (Kanıt Avı) ilerlemesi (Beslenme, Barınma, Giyim/Ev Eşyası)
  const needNames = { beslenme: 'Beslenme', barinma: 'Barınma', giyim: 'Giyim ve ev eşyası' };
  let noticeText = '';
  if (hp.evidenceNeed) {
    if (!state.evidenceNeeds.includes(hp.evidenceNeed)) {
      state.evidenceNeeds.push(hp.evidenceNeed);
    }
    if (state.evidenceNeeds.length >= 3 && !state.completedTasks.includes('task_evidence_hunt')) {
      state.completedTasks.push('task_evidence_hunt');
      noticeText = 'Görev 1 (Kanıt Avı) tamamlandı: Hayvancılığın beslenme, barınma ve giyim/ev eşyası ihtiyaçlarını karşıladığını kanıtladın.';
    } else if (state.evidenceNeeds.length < 3) {
      const remaining = ['beslenme', 'barinma', 'giyim']
        .filter((k) => !state.evidenceNeeds.includes(k))
        .map((k) => needNames[k])
        .join(', ');
      noticeText = `Kanıt Avı (${state.evidenceNeeds.length}/3): ${needNames[hp.evidenceNeed]} kanıtlandı. Kalan: ${remaining}.`;
    }
  }

  // Görev 4 (Kurultay Görsel Keşif) ilerlemesi
  if (hp.kurultayFindRole && !state.kurultayRoles.includes(hp.kurultayFindRole)) {
    state.kurultayRoles.push(hp.kurultayFindRole);
    if (state.kurultayRoles.length >= 3 && !state.completedTasks.includes('task_kurultay_find')) {
      state.completedTasks.push('task_kurultay_find');
      noticeText = 'Görev 4 (Görsel Keşif) tamamlandı: Kurultay sahnesinde Hakan, Hatun ve Boy Beylerini buldun.';
    } else {
      noticeText = `Kurultay Görsel Keşif: ${state.kurultayRoles.length} / 3 siyasi unsur bulundu.`;
    }
  }

  saveState();
  updateCounters();
  renderInfoCard(hp, noticeText);
}

function renderInfoCard(hp, noticeText = '') {
  const kindRow = document.getElementById('info-kind-row');
  kindRow.innerHTML = `<span class="kind-pill ${currentScene.kind}">${currentScene.kindLabel}</span>`;

  document.getElementById('info-title').textContent = hp.title;

  // Tıklanabilir Kategori Etiketleri (Madde 4)
  const catWrap = document.getElementById('info-categories');
  const catDetail = document.getElementById('info-cat-detail');
  catWrap.innerHTML = '';
  catDetail.classList.add('hidden');
  catDetail.textContent = '';

  hp.categories.forEach((catId) => {
    const cat = CATEGORY_MAP[catId];
    if (!cat) return;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'cat-chip';
    chip.textContent = cat.label;
    chip.title = 'Bağlantıyı görmek için tıkla';
    chip.addEventListener('click', () => {
      const wasActive = chip.classList.contains('active');
      catWrap.querySelectorAll('.cat-chip').forEach((c) => c.classList.remove('active'));
      if (wasActive) {
        catDetail.classList.add('hidden');
      } else {
        chip.classList.add('active');
        const linkText = hp.categoryLinks?.[catId] || cat.desc;
        catDetail.innerHTML = `<strong>${cat.label}:</strong> ${linkText}`;
        catDetail.classList.remove('hidden');
      }
    });
    catWrap.appendChild(chip);
  });

  document.getElementById('info-quote').textContent = hp.quote;
  document.getElementById('info-learning').textContent = hp.learning;
  document.getElementById('info-think').textContent = hp.thinkPrompt;

  // İsteğe Bağlı Ayrıntılı Bilgi
  const moreWrap = document.getElementById('info-more-wrap');
  const moreToggle = document.getElementById('info-more-toggle');
  const moreContent = document.getElementById('info-more-content');
  moreContent.classList.add('hidden');
  moreToggle.textContent = 'Ayrıntılı bilgiyi göster';

  const moreParts = [];
  if (hp.dialogue) moreParts.push(`Hikâyeden konuşma:\n${hp.dialogue}`);
  if (hp.extraInfo) moreParts.push(hp.extraInfo);

  if (moreParts.length > 0) {
    moreContent.textContent = moreParts.join('\n\n');
    moreWrap.classList.remove('hidden');
  } else {
    moreWrap.classList.add('hidden');
  }

  // Görev ilerleme bildirimi
  const noticeEl = document.getElementById('info-notice');
  if (noticeText) {
    noticeEl.textContent = noticeText;
    noticeEl.classList.remove('hidden');
  } else {
    noticeEl.classList.add('hidden');
  }

  // Özel bağlantılar (Anlatılanı Keşfet / Görev / Sabah Uyanışı)
  const specialBox = document.getElementById('info-primary-links');
  specialBox.innerHTML = '';

  if (hp.discoverStoryLink) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn primary small';
    b.textContent = hp.discoverStoryLink.label;
    b.addEventListener('click', () => goToScene(hp.discoverStoryLink.targetScene, false));
    specialBox.appendChild(b);
  }

  if (hp.taskTrigger) {
    const t = TASKS.find((x) => x.id === hp.taskTrigger);
    if (t) {
      const done = state.completedTasks.includes(t.id);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn secondary small';
      b.textContent = done ? `Görev ${t.num} tamamlandı (yeniden bak)` : `Görevi yap: ${t.kindLabel}`;
      b.addEventListener('click', () => openTaskSolve(t.id));
      specialBox.appendChild(b);
    }
  }

  if (hp.wakeUpAction) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn primary small';
    b.textContent = 'Sabah ışığına uyan (Hikâyeyi tamamla)';
    b.addEventListener('click', () => {
      document.getElementById('info-panel').classList.add('hidden');
      document.getElementById('morning-wake-layer').classList.remove('hidden');
    });
    specialBox.appendChild(b);
  }

  document.getElementById('info-related-list').classList.add('hidden');
  document.getElementById('info-panel').classList.remove('hidden');
}

document.getElementById('info-more-toggle').addEventListener('click', () => {
  const c = document.getElementById('info-more-content');
  const open = !c.classList.toggle('hidden');
  document.getElementById('info-more-toggle').textContent = open ? 'Ayrıntılı bilgiyi gizle' : 'Ayrıntılı bilgiyi göster';
});

document.getElementById('info-related-btn').addEventListener('click', () => {
  if (!currentHotspot) return;
  const list = document.getElementById('info-related-list');
  list.innerHTML = '';
  const ids = currentHotspot.relatedIds || [];
  ids.forEach((rid) => {
    const target = ALL_HOTSPOTS.get(rid);
    if (!target) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-chip';
    btn.textContent = `${target.title} (${target.sceneTitle})`;
    btn.addEventListener('click', () => {
      if (currentScene.id === target.sceneId) {
        const m = activeMarkers.find((x) => x.hp.id === target.id);
        if (m) {
          m.el.classList.add('pulse-highlight');
          selectHotspot(m.hp, m.el);
        }
      } else {
        goToScene(target.sceneId, false, target.id);
      }
    });
    list.appendChild(btn);
  });
  list.classList.toggle('hidden');
});

function closeInfoPanel() {
  document.getElementById('info-panel').classList.add('hidden');
  currentHotspot = null;
  activeMarkers.forEach((m) => m.el.classList.remove('selected'));
  if (currentScene) targetFov = currentScene.initialFov;
}

document.getElementById('close-info-btn').addEventListener('click', closeInfoPanel);
document.getElementById('info-continue-btn').addEventListener('click', closeInfoPanel);

// ---------------------------------------------------------------------------
// 8 Zekâ Çalıştıran Görev (Madde 7)
// ---------------------------------------------------------------------------
function openTasksModal() {
  const grid = document.getElementById('tasks-grid');
  grid.innerHTML = '';

  TASKS.forEach((t) => {
    const done = state.completedTasks.includes(t.id);
    let progressText = done ? 'Tamamlandı' : 'Bekliyor';
    let extraHtml = '';
    if (t.type === 'evidence_hunt') {
      progressText = done ? 'Tamamlandı (3/3)' : `${state.evidenceNeeds.length} / 3 ihtiyaç`;
      const checks = [
        ['beslenme', 'Beslenme'],
        ['barinma', 'Barınma'],
        ['giyim', 'Giyim / Ev eşyası'],
      ].map(([k, lbl]) => {
        const ok = state.evidenceNeeds.includes(k);
        return `<span class="bp-tag" style="opacity:${ok ? 1 : 0.55}">${ok ? '✓ ' : '○ '}${lbl}</span>`;
      }).join('');
      extraHtml = `<div class="bp-tags" style="margin:4px 0 6px">${checks}</div>`;
    }
    if (t.type === 'kurultay_find' && !done) progressText = `${state.kurultayRoles.length} / 3 unsur`;
    if (t.type === 'open_concept_map' && !done) progressText = `${state.solvedBlanks.length} / ${TOTAL_BLANKS} bağlantı`;

    const card = document.createElement('article');
    card.className = `task-card${done ? ' done' : ''}`;
    card.innerHTML = `
      <div class="task-card-head">
        <span class="task-kind">${t.num}. ${t.kindLabel}</span>
        <span class="task-state">${progressText}</span>
      </div>
      <h3>${t.title}</h3>
      <p>${t.desc}</p>
      ${extraHtml}
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = done ? 'btn secondary small' : 'btn primary small';
    btn.textContent = t.type === 'evidence_hunt' || t.type === 'kurultay_find'
      ? 'Sahneye git ve bul'
      : t.type === 'open_concept_map'
        ? 'Kavram haritasını aç'
        : done ? 'Tekrar incele' : 'Görevi başlat';

    btn.addEventListener('click', () => {
      document.getElementById('tasks-modal').classList.add('hidden');
      if (t.type === 'evidence_hunt' || t.type === 'kurultay_find') {
        goToScene(t.sceneId, false);
      } else if (t.type === 'open_concept_map') {
        openConceptMapModal();
      } else {
        openTaskSolve(t.id);
      }
    });

    card.appendChild(btn);
    grid.appendChild(card);
  });

  document.getElementById('tasks-modal').classList.remove('hidden');
}

let activeSolveTask = null;
let solveSelections = new Set();

function openTaskSolve(taskId) {
  const t = TASKS.find((x) => x.id === taskId);
  if (!t) return;
  activeSolveTask = t;
  solveSelections = new Set();

  document.getElementById('ts-eyebrow').textContent = `Görev ${t.num} · ${t.kindLabel}`;
  document.getElementById('ts-title').textContent = t.title;
  document.getElementById('ts-question').textContent = t.question || t.desc;

  const body = document.getElementById('ts-body');
  body.innerHTML = '';
  document.getElementById('ts-feedback').classList.add('hidden');
  document.getElementById('ts-goto-scene-btn').classList.add('hidden');

  if (t.type === 'classify_match') {
    const tbl = document.createElement('div');
    tbl.className = 'classify-table';
    const catChoices = ['ekonomi', 'siyasi', 'askeri', 'sosyal', 'hukuk', 'inanc'];
    t.items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'classify-item-row';
      row.innerHTML = `<span>${item.label}</span>`;
      const sel = document.createElement('select');
      sel.dataset.itemId = item.id;
      sel.innerHTML = '<option value="">Alan seç...</option>' +
        catChoices.map((cid) => `<option value="${cid}">${CATEGORY_MAP[cid].label}</option>`).join('');
      row.appendChild(sel);
      tbl.appendChild(row);
    });
    body.appendChild(tbl);
  } else {
    const list = document.createElement('div');
    list.className = 'choice-list';
    t.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        if (t.type === 'multi_write') {
          if (solveSelections.has(opt.id)) {
            solveSelections.delete(opt.id);
            btn.classList.remove('selected');
          } else {
            solveSelections.add(opt.id);
            btn.classList.add('selected');
          }
        } else {
          solveSelections = new Set([opt.id]);
          list.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
        }
      });
      list.appendChild(btn);
    });
    body.appendChild(list);

    if (t.type === 'compare_write' || t.type === 'multi_write') {
      const lbl = document.createElement('label');
      lbl.className = 'input-label';
      lbl.textContent = 'Kendi cümlenle kısa açıklama:';
      const ta = document.createElement('textarea');
      ta.id = 'ts-textarea';
      ta.rows = 3;
      ta.placeholder = t.placeholder || '';
      ta.value = state.taskNotes[t.id] || '';
      body.appendChild(lbl);
      body.appendChild(ta);
    }
  }

  document.getElementById('task-solve-modal').classList.remove('hidden');
}

document.getElementById('ts-check-btn').addEventListener('click', () => {
  if (!activeSolveTask) return;
  const t = activeSolveTask;
  const fb = document.getElementById('ts-feedback');
  const goBtn = document.getElementById('ts-goto-scene-btn');

  if (t.type === 'classify_match') {
    const selects = [...document.querySelectorAll('#ts-body select')];
    if (selects.some((s) => !s.value)) {
      fb.className = 'feedback-box err';
      fb.textContent = 'Kontrol etmeden önce tüm unsurlar için bir yaşam alanı seç.';
      fb.classList.remove('hidden');
      return;
    }
    const wrong = [];
    selects.forEach((s) => {
      const item = t.items.find((x) => x.id === s.dataset.itemId);
      if (item && s.value !== item.answer) {
        wrong.push(`"${item.label}" → ${CATEGORY_MAP[item.answer].label}`);
      }
    });
    if (wrong.length === 0) {
      fb.className = 'feedback-box ok';
      fb.textContent = 'Tüm unsurları doğru yaşam alanlarıyla eşleştirdin. Bozkır yaşamının farklı boyutlarını başarıyla ayırt ettin.';
      markTaskDone(t.id);
    } else {
      fb.className = 'feedback-box err';
      fb.textContent = `Bazı eşleştirmeleri gözden geçirelim: ${wrong.join(' · ')}.`;
    }
    fb.classList.remove('hidden');
    return;
  }

  if (solveSelections.size === 0) {
    fb.className = 'feedback-box err';
    fb.textContent = 'Lütfen önce bir seçenek işaretle.';
    fb.classList.remove('hidden');
    return;
  }

  const correctIds = t.options.filter((o) => o.correct).map((o) => o.id);
  const ok = correctIds.length === solveSelections.size && correctIds.every((id) => solveSelections.has(id));

  const ta = document.getElementById('ts-textarea');
  if (ta) {
    state.taskNotes[t.id] = ta.value.trim();
    saveState();
    if (ok && ta.value.trim().length < 10) {
      fb.className = 'feedback-box err';
      fb.textContent = 'Seçimin doğru; şimdi düşünceni en az bir kısa cümleyle aşağıya yaz.';
      fb.classList.remove('hidden');
      return;
    }
  }

  if (ok) {
    fb.className = 'feedback-box ok';
    fb.textContent = t.okText;
    goBtn.classList.add('hidden');
    markTaskDone(t.id);
  } else {
    fb.className = 'feedback-box err';
    fb.textContent = t.errText;
    goBtn.classList.remove('hidden');
    goBtn.onclick = () => {
      document.getElementById('task-solve-modal').classList.add('hidden');
      goToScene(t.sceneId, false, t.hotspotId || null);
    };
  }
  fb.classList.remove('hidden');
});

function markTaskDone(taskId) {
  if (!state.completedTasks.includes(taskId)) {
    state.completedTasks.push(taskId);
    saveState();
    updateCounters();
  }
}

// ---------------------------------------------------------------------------
// Görsel Keşif Defteri (Madde 10 — Gerçek Kırpılmış Görseller + 9 Kategori Filtresi)
// ---------------------------------------------------------------------------
let activeNotebookFilter = 'all';

function openNotebookModal() {
  const filtersEl = document.getElementById('notebook-filters');
  filtersEl.innerHTML = '';

  const allPill = document.createElement('button');
  allPill.type = 'button';
  allPill.className = `filter-pill${activeNotebookFilter === 'all' ? ' active' : ''}`;
  allPill.textContent = `Tümü (${state.discovered.length})`;
  allPill.addEventListener('click', () => {
    activeNotebookFilter = 'all';
    openNotebookModal();
  });
  filtersEl.appendChild(allPill);

  CATEGORIES.forEach((cat) => {
    const cnt = state.discovered.filter((id) => ALL_HOTSPOTS.get(id)?.categories.includes(cat.id)).length;
    const p = document.createElement('button');
    p.type = 'button';
    p.className = `filter-pill${activeNotebookFilter === cat.id ? ' active' : ''}`;
    p.textContent = `${cat.label} (${cnt})`;
    p.addEventListener('click', () => {
      activeNotebookFilter = cat.id;
      openNotebookModal();
    });
    filtersEl.appendChild(p);
  });

  const grid = document.getElementById('notebook-grid');
  grid.innerHTML = '';

  const items = state.discovered
    .map((id) => ALL_HOTSPOTS.get(id))
    .filter((hp) => hp && (activeNotebookFilter === 'all' || hp.categories.includes(activeNotebookFilter)));

  if (items.length === 0) {
    grid.innerHTML = `<div class="nb-empty">Bu kategoride henüz keşfedilmiş bir nesne yok. Sahnelerdeki küçük keşif noktalarına tıkladıkça defterin dolacak.</div>`;
  } else {
    items.forEach((hp) => {
      const thumb = getHotspotThumbnail(hp);
      const card = document.createElement('article');
      card.className = 'nb-card';
      card.innerHTML = `
        ${thumb ? `<img class="nb-thumb" src="${thumb}" alt="${hp.title}" />` : ''}
        <div class="nb-body">
          <h4>${hp.title}</h4>
          <div class="cat-chips">${hp.categories.map((cid) => `<span class="cat-chip">${CATEGORY_MAP[cid]?.label || cid}</span>`).join('')}</div>
          <blockquote class="story-quote">${hp.quote}</blockquote>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  document.getElementById('notebook-modal').classList.remove('hidden');
}

// ---------------------------------------------------------------------------
// Etkileşimli Neden-Sonuç Kavram Haritası (Madde 5)
// ---------------------------------------------------------------------------
const TOTAL_BLANKS = CONCEPT_MAP_CHAINS.reduce((acc, ch) => acc + ch.nodes.filter((n) => n.blankId).length, 0);

function openConceptMapModal() {
  renderConceptMap();
  document.getElementById('cmap-picker').classList.add('hidden');
  document.getElementById('map-modal').classList.remove('hidden');
}

function renderConceptMap() {
  const wrap = document.getElementById('concept-map-container');
  wrap.innerHTML = '';

  CONCEPT_MAP_CHAINS.forEach((chain) => {
    const row = document.createElement('div');
    row.className = 'cmap-row';
    row.innerHTML = `<div class="cmap-row-title">${chain.title}</div>`;

    const line = document.createElement('div');
    line.className = 'cmap-chain';

    chain.nodes.forEach((node, idx) => {
      if (idx > 0) {
        const arr = document.createElement('span');
        arr.className = 'cmap-arrow';
        arr.textContent = '→';
        line.appendChild(arr);
      }

      if (node.blankId) {
        const solved = state.solvedBlanks.includes(node.blankId);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cmap-blank${solved ? ' solved' : ''}`;
        btn.textContent = solved ? node.answer : '? Bağlantıyı tamamla';
        if (!solved) {
          btn.addEventListener('click', () => openBlankPicker(node));
        }
        line.appendChild(btn);
      } else {
        const span = document.createElement('span');
        span.className = 'cmap-node';
        span.textContent = node.text;
        line.appendChild(span);
      }
    });

    row.appendChild(line);
    wrap.appendChild(row);
  });

  document.getElementById('cmap-status').textContent = `Tamamlanan bağlantı: ${state.solvedBlanks.length} / ${TOTAL_BLANKS}`;
}

function openBlankPicker(node) {
  const picker = document.getElementById('cmap-picker');
  const hint = document.getElementById('cmap-picker-hint');
  const opts = document.getElementById('cmap-picker-options');
  const fb = document.getElementById('cmap-picker-feedback');

  hint.textContent = `İpucu: ${node.hint}`;
  opts.innerHTML = '';
  fb.classList.add('hidden');

  node.options.forEach((opt) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn secondary small';
    b.textContent = opt;
    b.addEventListener('click', () => {
      if (opt === node.answer) {
        if (!state.solvedBlanks.includes(node.blankId)) {
          state.solvedBlanks.push(node.blankId);
        }
        if (state.solvedBlanks.length >= TOTAL_BLANKS) {
          markTaskDone('task_concept_map');
        }
        saveState();
        renderConceptMap();
        fb.className = 'feedback-box ok';
        fb.textContent = `Doğru! "${node.answer}" halkası yerine yerleşti.`;
        fb.classList.remove('hidden');
      } else {
        fb.className = 'feedback-box err';
        fb.textContent = `"${opt}" bu neden-sonuç zincirine uymuyor. İpucunu yeniden okuyup dene.`;
        fb.classList.remove('hidden');
      }
    });
    opts.appendChild(b);
  });

  picker.classList.remove('hidden');
}

// ---------------------------------------------------------------------------
// 10 Kavram Rehberi (Sadece Öğrencinin Açtığı Kavramlar İncelenir — Madde 10)
// ---------------------------------------------------------------------------
function openConceptsModal(autoOpenConceptId = null) {
  const list = document.getElementById('concepts-list');
  list.innerHTML = '';

  CONCEPTS.forEach((c) => {
    const isReviewed = state.reviewedConcepts.includes(c.id);
    const item = document.createElement('article');
    item.className = `concept-item${isReviewed ? ' opened' : ''}`;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'concept-trigger';
    trigger.innerHTML = `
      <strong>${c.term}</strong>
      <span class="concept-status">${isReviewed ? 'İncelendi' : 'Açmak için tıkla'}</span>
    `;

    const body = document.createElement('div');
    body.className = 'concept-body hidden';
    body.innerHTML = `
      <div class="c-domain">${c.domain}</div>
      <p><strong>Kaynak sayfadaki tanım:</strong> ${c.sourceDef}</p>
      ${c.storyQuote ? `<blockquote class="story-quote">${c.storyQuote}</blockquote>` : ''}
      <p class="muted-note">${c.note}</p>
    `;

    if (c.relatedScene) {
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'link-btn';
      goBtn.style.alignSelf = 'flex-start';
      goBtn.textContent = 'İlgili sahnede gör';
      goBtn.addEventListener('click', () => {
        document.getElementById('concepts-modal').classList.add('hidden');
        goToScene(c.relatedScene, false);
      });
      body.appendChild(goBtn);
    }

    const toggleConcept = () => {
      const willOpen = body.classList.contains('hidden');
      body.classList.toggle('hidden');
      if (willOpen && !state.reviewedConcepts.includes(c.id)) {
        state.reviewedConcepts.push(c.id);
        saveState();
        item.classList.add('opened');
        trigger.querySelector('.concept-status').textContent = 'İncelendi';
        updateCounters();
      }
    };

    trigger.addEventListener('click', toggleConcept);
    item.appendChild(trigger);
    item.appendChild(body);
    list.appendChild(item);

    if (autoOpenConceptId === c.id) {
      toggleConcept();
    }
  });

  updateCounters();
  document.getElementById('concepts-modal').classList.remove('hidden');
}

// ---------------------------------------------------------------------------
// Büyük Resim + 10 Kavram Etkinliği + 2 Düşünme Sorusu (Madde 11)
// ---------------------------------------------------------------------------
function openBigPictureModal() {
  const grid = document.getElementById('bp-pillars');
  grid.innerHTML = '';

  const pillarCats = {
    bp_geo: ['cografya', 'konargocer'],
    bp_eco: ['ekonomi'],
    bp_soc: ['sosyal', 'kultur'],
    bp_mil: ['askeri'],
    bp_pol: ['siyasi', 'hukuk', 'inanc'],
  };

  BIG_PICTURE_PILLARS.forEach((p) => {
    const cats = pillarCats[p.id] || [];
    const foundNames = state.discovered
      .map((id) => ALL_HOTSPOTS.get(id))
      .filter((hp) => hp && hp.categories.some((c) => cats.includes(c)))
      .map((hp) => hp.title);

    const card = document.createElement('div');
    card.className = 'bp-card';
    card.innerHTML = `
      <h4>${p.title}</h4>
      <p>${p.prompt}</p>
      <div class="bp-tags">
        ${foundNames.length > 0
          ? foundNames.slice(0, 5).map((n) => `<span class="bp-tag">${n}</span>`).join('')
          : '<span class="muted-note">Bu alanla ilgili sahne nesnelerini keşfedebilirsin.</span>'}
      </div>
    `;
    grid.appendChild(card);
  });

  const essay = document.getElementById('bp-final-essay');
  essay.value = state.bigPictureEssay || '';
  document.getElementById('bp-saved-note').textContent = state.bigPictureEssay ? 'Özetin kaydedildi.' : '';
  document.getElementById('bigpicture-modal').classList.remove('hidden');
}

document.getElementById('bp-final-essay').addEventListener('input', (e) => {
  state.bigPictureEssay = e.target.value;
  saveState();
  document.getElementById('bp-saved-note').textContent = 'Özetin kaydedildi.';
});

// 10 Soruluk Kavram Etkinliği (Manuel "Sonraki soru" + Öğretici Geri Bildirim)
let qIdx = 0;
let qScore = 0;

function openQuizModal() {
  qIdx = 0;
  qScore = 0;
  document.getElementById('q-total').textContent = QUIZ_QUESTIONS.length;
  document.getElementById('q-score').textContent = '0';
  document.getElementById('quiz-body').classList.remove('hidden');
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('quiz-prereq').classList.toggle('hidden', state.reviewedConcepts.length >= CONCEPTS.length);
  renderQuizQuestion();
  document.getElementById('quiz-modal').classList.remove('hidden');
}

function renderQuizQuestion() {
  const q = QUIZ_QUESTIONS[qIdx];
  document.getElementById('q-num').textContent = qIdx + 1;
  document.getElementById('q-prompt').textContent = q.prompt;
  document.getElementById('q-feedback').classList.add('hidden');
  document.getElementById('q-next-btn').classList.add('hidden');
  document.getElementById('q-concept-btn').classList.add('hidden');
  document.getElementById('q-scene-btn').classList.add('hidden');

  const opts = document.getElementById('q-options');
  opts.innerHTML = '';
  q.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => handleQuizAnswer(btn, opt, q));
    opts.appendChild(btn);
  });
}

function handleQuizAnswer(btn, selected, q) {
  const all = document.querySelectorAll('#q-options .choice-btn');
  all.forEach((b) => (b.disabled = true));

  const fb = document.getElementById('q-feedback');
  const nextBtn = document.getElementById('q-next-btn');
  const cBtn = document.getElementById('q-concept-btn');
  const sBtn = document.getElementById('q-scene-btn');

  if (selected === q.answer) {
    btn.classList.add('correct');
    qScore++;
    document.getElementById('q-score').textContent = qScore;
    fb.className = 'feedback-box ok';
    fb.textContent = `Doğru: ${q.answer}. ${q.why}`;
  } else {
    btn.classList.add('wrong');
    all.forEach((b) => { if (b.textContent === q.answer) b.classList.add('correct'); });
    fb.className = 'feedback-box err';
    fb.textContent = `Seçtiğin "${selected}" bu tanıma uymuyor. Doğru kavram "${q.answer}" olmalıdır. ${q.why}`;

    cBtn.classList.remove('hidden');
    cBtn.onclick = () => {
      document.getElementById('quiz-modal').classList.add('hidden');
      openConceptsModal(q.conceptId);
    };
    if (q.returnScene) {
      sBtn.classList.remove('hidden');
      sBtn.onclick = () => {
        document.getElementById('quiz-modal').classList.add('hidden');
        goToScene(q.returnScene, false);
      };
    }
  }

  fb.classList.remove('hidden');
  nextBtn.textContent = qIdx === QUIZ_QUESTIONS.length - 1 ? 'Sonucu gör' : 'Sonraki soru';
  nextBtn.classList.remove('hidden');
}

document.getElementById('q-next-btn').addEventListener('click', () => {
  qIdx++;
  if (qIdx < QUIZ_QUESTIONS.length) {
    renderQuizQuestion();
  } else {
    if (qScore > state.quizBestScore) {
      state.quizBestScore = qScore;
      saveState();
    }
    document.getElementById('quiz-body').classList.add('hidden');
    document.getElementById('quiz-result').classList.remove('hidden');
    document.getElementById('q-final-title').textContent = qScore >= 8 ? 'Kavramları başarıyla pekiştirdin.' : 'Etkinlik tamamlandı.';
    document.getElementById('q-final-text').textContent = `${QUIZ_QUESTIONS.length} sorudan ${qScore} tanesini doğru cevapladın.`;
  }
});

// Düşünelim, Tartışalım
function initDiscussModal() {
  const pSel = document.getElementById('politics-select');
  const lSel = document.getElementById('law-select');
  const terms = CONCEPTS.map((c) => c.term);
  [pSel, lSel].forEach((sel) => {
    sel.innerHTML = '<option value="">Bir kavram seç...</option>' + terms.map((t) => `<option value="${t}">${t}</option>`).join('');
  });
  const ex = document.getElementById('q1-examples-list');
  ex.innerHTML = DISCUSSION_CONFIG.q1Examples.map((line) => `<li>${line}</li>`).join('');
}

function openDiscussModal() {
  document.getElementById('discuss-q1-input').value = state.discussQ1 || '';
  document.getElementById('politics-select').value = state.discussPolitics || '';
  document.getElementById('law-select').value = state.discussLaw || '';
  document.getElementById('discuss-q2-input').value = state.discussQ2Text || '';
  document.getElementById('discuss-q2-feedback').classList.add('hidden');
  document.getElementById('discuss-modal').classList.remove('hidden');
}

document.getElementById('discuss-q1-input').addEventListener('input', (e) => {
  state.discussQ1 = e.target.value;
  saveState();
  document.getElementById('q1-saved-note').textContent = 'Kaydedildi.';
});

document.getElementById('toggle-q1-examples').addEventListener('click', () => {
  document.getElementById('q1-examples-list').classList.toggle('hidden');
});

document.getElementById('check-discuss-q2-btn').addEventListener('click', () => {
  const pVal = document.getElementById('politics-select').value;
  const lVal = document.getElementById('law-select').value;
  state.discussPolitics = pVal;
  state.discussLaw = lVal;
  state.discussQ2Text = document.getElementById('discuss-q2-input').value.trim();
  saveState();

  const fb = document.getElementById('discuss-q2-feedback');
  if (!pVal || !lVal) {
    fb.className = 'feedback-box err';
    fb.textContent = 'Hem siyaset hem hukuk alanı için birer kavram seç.';
    fb.classList.remove('hidden');
    return;
  }
  const pOk = DISCUSSION_CONFIG.politicsTerms.includes(pVal);
  const lOk = DISCUSSION_CONFIG.lawTerms.includes(lVal);
  if (pOk && lOk) {
    fb.className = 'feedback-box ok';
    fb.textContent = `Doğru eşleştirme ve kayıt tamamlandı. "${pVal}" devlet yönetimiyle ilgili olduğu için siyaset; "Töre" sözlü hukuk kuralları olduğu için hukuk alanına örnektir.`;
  } else {
    const msgs = [];
    if (!pOk) msgs.push(`"${pVal}" siyaset alanına değil sosyal veya kültürel alana girer. Siyaset için Hakan, Hatun, Kurultay, Kut, Saltanat veya Veraset Sistemi seçilebilir.`);
    if (!lOk) msgs.push(`"${lVal}" hukuk kurallarını ifade etmez. Verilen 10 kavram içinde hukuk alanına doğrudan örnek "Töre"dir.`);
    fb.className = 'feedback-box err';
    fb.textContent = msgs.join(' ');
  }
  fb.classList.remove('hidden');
});

// ---------------------------------------------------------------------------
// Genel UI Bağlantıları ve Sayaçlar
// ---------------------------------------------------------------------------
function updateCounters() {
  document.getElementById('tasks-count').textContent = `${state.completedTasks.length}/${TASKS.length}`;
  document.getElementById('notebook-count').textContent = `${state.discovered.length}`;
  document.getElementById('concepts-count').textContent = `${state.reviewedConcepts.length}/${CONCEPTS.length}`;
  const note = document.getElementById('concepts-reviewed-note');
  if (note) note.textContent = `İncelenen kavram: ${state.reviewedConcepts.length} / ${CONCEPTS.length}`;
}

function applyPinsVisibility() {
  labelsLayer.classList.toggle('pins-hidden', state.pinsHidden);
  document.getElementById('toggle-pins-btn').textContent = state.pinsHidden ? 'İşaretleri göster' : 'İşaretleri gizle';
}

function applyReducedMotion() {
  document.body.classList.toggle('reduced-motion', state.reducedMotion);
  atmosphereGroup.visible = !state.reducedMotion;
  document.getElementById('toggle-reduced-motion').checked = state.reducedMotion;
}

buildSceneTabs();
initDiscussModal();
updateCounters();
applyPinsVisibility();
applyReducedMotion();
updateMuteButtonUI();

startBtn.addEventListener('click', () => {
  started = true;
  document.getElementById('intro-overlay').classList.add('fade-out');
  document.getElementById('hud-top').classList.remove('hidden');
  document.getElementById('hud-bottom').classList.remove('hidden');
  syncAudio();
});

document.getElementById('open-tasks-btn').addEventListener('click', openTasksModal);
document.getElementById('open-notebook-btn').addEventListener('click', openNotebookModal);
document.getElementById('open-map-btn').addEventListener('click', openConceptMapModal);
document.getElementById('open-concepts-btn').addEventListener('click', () => openConceptsModal());
document.getElementById('open-bigpicture-btn').addEventListener('click', openBigPictureModal);

document.getElementById('toggle-pins-btn').addEventListener('click', () => {
  state.pinsHidden = !state.pinsHidden;
  saveState();
  applyPinsVisibility();
});

document.getElementById('quick-mute-btn').addEventListener('click', () => {
  const anyOn = state.musicEnabled || state.ambienceEnabled;
  state.musicEnabled = !anyOn;
  state.ambienceEnabled = !anyOn;
  saveState();
  syncAudio();
});

// Sabah Uyanış Katmanı
document.getElementById('wake-to-bigpicture-btn').addEventListener('click', () => {
  document.getElementById('morning-wake-layer').classList.add('hidden');
  openBigPictureModal();
});
document.getElementById('wake-close-btn').addEventListener('click', () => {
  document.getElementById('morning-wake-layer').classList.add('hidden');
});

// Modal içi çapraz geçişler
document.getElementById('concepts-to-quiz-btn').addEventListener('click', () => {
  document.getElementById('concepts-modal').classList.add('hidden');
  openQuizModal();
});
document.getElementById('bp-to-quiz-btn').addEventListener('click', () => {
  document.getElementById('bigpicture-modal').classList.add('hidden');
  openQuizModal();
});
document.getElementById('bp-to-discuss-btn').addEventListener('click', () => {
  document.getElementById('bigpicture-modal').classList.add('hidden');
  openDiscussModal();
});
document.getElementById('quiz-open-concepts-btn').addEventListener('click', () => {
  document.getElementById('quiz-modal').classList.add('hidden');
  openConceptsModal();
});
document.getElementById('q-to-discuss-btn').addEventListener('click', () => {
  document.getElementById('quiz-modal').classList.add('hidden');
  openDiscussModal();
});
document.getElementById('q-restart-btn').addEventListener('click', openQuizModal);

document.querySelectorAll('.modal-close').forEach((b) => {
  b.addEventListener('click', () => {
    document.getElementById(b.dataset.close)?.classList.add('hidden');
  });
});

// Ayarlar Menüsü
const settingsBtn = document.getElementById('settings-btn');
const settingsMenu = document.getElementById('settings-menu');

settingsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = !settingsMenu.classList.toggle('hidden');
  settingsBtn.setAttribute('aria-expanded', String(isOpen));
});

window.addEventListener('click', (e) => {
  if (!settingsMenu.contains(e.target) && !settingsBtn.contains(e.target)) {
    settingsMenu.classList.add('hidden');
    settingsBtn.setAttribute('aria-expanded', 'false');
  }
});

document.getElementById('toggle-music').addEventListener('change', (e) => {
  state.musicEnabled = e.target.checked;
  saveState();
  syncAudio();
});
document.getElementById('toggle-ambience').addEventListener('change', (e) => {
  state.ambienceEnabled = e.target.checked;
  saveState();
  syncAudio();
});
document.getElementById('toggle-reduced-motion').addEventListener('change', (e) => {
  state.reducedMotion = e.target.checked;
  saveState();
  applyReducedMotion();
});
document.getElementById('open-quiz-shortcut').addEventListener('click', () => {
  settingsMenu.classList.add('hidden');
  openQuizModal();
});
document.getElementById('open-discuss-shortcut').addEventListener('click', () => {
  settingsMenu.classList.add('hidden');
  openDiscussModal();
});
document.getElementById('fullscreen-btn').addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
  settingsMenu.classList.add('hidden');
});
document.getElementById('reset-progress-btn').addEventListener('click', () => {
  if (confirm('Tüm keşif defteri, görevler, kavram haritası ve yazılı yanıtlar sıfırlansın mı?')) {
    state = defaultState();
    saveState();
    updateCounters();
    applyPinsVisibility();
    applyReducedMotion();
    goToScene(SCENES[0].id, true);
    settingsMenu.classList.add('hidden');
  }
});

// ---------------------------------------------------------------------------
// Fare, Dokunmatik ve Klavye Kontrolleri
// ---------------------------------------------------------------------------
container.addEventListener('pointerdown', (e) => {
  isDragging = true;
  prevMouse.x = e.clientX;
  prevMouse.y = e.clientY;
});
window.addEventListener('pointerup', () => (isDragging = false));
window.addEventListener('pointermove', (e) => {
  if (!isDragging || !started) return;
  const dx = e.clientX - prevMouse.x;
  const dy = e.clientY - prevMouse.y;
  prevMouse.x = e.clientX;
  prevMouse.y = e.clientY;
  targetYaw += dx * 0.0024;
  targetPitch += dy * 0.0020;
  clampCamera();
});

container.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) {
    pinchStartDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    pinchStartFov = targetFov;
  }
}, { passive: true });

container.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2 && pinchStartDist) {
    const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    targetFov = THREE.MathUtils.clamp(pinchStartFov * (pinchStartDist / Math.max(dist, 1)), 34, 66);
    clampCamera();
  }
}, { passive: true });
container.addEventListener('touchend', () => (pinchStartDist = null));

container.addEventListener('wheel', (e) => {
  if (!started) return;
  e.preventDefault();
  targetFov = THREE.MathUtils.clamp(targetFov + e.deltaY * 0.028, 24, 60);
  clampCamera();
}, { passive: false });

window.addEventListener('keydown', (e) => {
  if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => (keys[e.code] = false));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  clampCamera();
});

// ---------------------------------------------------------------------------
// Ana Render & Yaşayan Atmosfer Döngüsü
// ---------------------------------------------------------------------------
const clock = new THREE.Clock();
const tmpProj = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (started) {
    if (keys['ArrowLeft']) targetYaw += 0.9 * dt;
    if (keys['ArrowRight']) targetYaw -= 0.9 * dt;
    if (keys['ArrowUp']) targetPitch += 0.65 * dt;
    if (keys['ArrowDown']) targetPitch -= 0.65 * dt;
    clampCamera();
  }

  const smooth = state.reducedMotion ? 1.0 : Math.min(1, dt * 6.5);
  yaw += (targetYaw - yaw) * smooth;
  pitch += (targetPitch - pitch) * smooth;
  if (Math.abs(targetFov - camera.fov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * (state.reducedMotion ? 1.0 : Math.min(1, dt * 5.2));
    camera.updateProjectionMatrix();
  }

  const bY = state.reducedMotion ? 0 : Math.sin(elapsed * 0.42) * 0.0016;
  const bX = state.reducedMotion ? 0 : Math.cos(elapsed * 0.55) * 0.0011;
  camera.rotation.y = yaw + bY;
  camera.rotation.x = pitch + bX;

  // Yaşayan Atmosfer Animasyonları (Hareketi azalt kapalıyken)
  if (!state.reducedMotion) {
    if (sunBeamSprite.visible) {
      sunBeamSprite.material.opacity = 0.16 + Math.sin(elapsed * 0.7) * 0.04;
    }

    if (activeSmokeOrigin) {
      smokeSprites.forEach((sp) => {
        sp.userData.phase = (sp.userData.phase + sp.userData.speed * dt) % 1.0;
        const t = sp.userData.phase;
        sp.position.set(
          activeSmokeOrigin.x + Math.sin(elapsed * 0.8 + t * 5.0) * 0.85 + sp.userData.drift * t * 3.0,
          activeSmokeOrigin.y + t * 8.5,
          activeSmokeOrigin.z
        );
        const s = sp.userData.baseScale * (0.65 + t * 1.45);
        sp.scale.set(s, s, 1);
        sp.material.opacity = Math.sin(t * Math.PI) * 0.30;
      });
    }

    if (activeEmberOrigin) {
      emberSprites.forEach((sp) => {
        sp.userData.phase = (sp.userData.phase + sp.userData.speed * dt) % 1.0;
        const t = sp.userData.phase;
        sp.position.set(
          activeEmberOrigin.x + Math.sin(elapsed * 3.5 + t * 8.0) * 0.6 + sp.userData.sway * t,
          activeEmberOrigin.y + t * 3.2,
          activeEmberOrigin.z + 0.5
        );
        const s = 0.55 * (1.0 - t * 0.5);
        sp.scale.set(s, s, 1);
        sp.material.opacity = Math.sin(t * Math.PI) * 0.72;
      });
    }

    const posAttr = moteGeo.attributes.position;
    for (let i = 0; i < moteCount; i++) {
      let y = posAttr.getY(i) + 0.09 * dt;
      let x = posAttr.getX(i) + 0.06 * dt;
      if (y > 7.5) y = -7.5;
      if (x > 16) x = -16;
      posAttr.setXY(i, x, y);
    }
    posAttr.needsUpdate = true;
  }

  // İşaretçileri 3B kubbeden ekrana yansıt
  if (started) {
    activeMarkers.forEach(({ el, pos3d }) => {
      tmpProj.copy(pos3d).project(camera);
      const vis = tmpProj.z < 1.0 && tmpProj.z > -1.0 && Math.abs(tmpProj.x) <= 1.02 && Math.abs(tmpProj.y) <= 1.02;
      if (vis) {
        el.style.display = '';
        el.style.left = `${(tmpProj.x * 0.5 + 0.5) * window.innerWidth}px`;
        el.style.top = `${(-tmpProj.y * 0.5 + 0.5) * window.innerHeight}px`;
      } else {
        el.style.display = 'none';
      }
    });
  } else {
    activeMarkers.forEach(({ el }) => (el.style.display = 'none'));
  }

  renderer.render(scene, camera);
}

animate();
