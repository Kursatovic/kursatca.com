(() => {
  // İl komşulukları ve il etiket noktaları: haritanın SVG sınırlarından hesaplandı
  // (her il için kara sınırı paylaştığı iller; plaka koduyla)
  const NEIGHBORS = {"01":["31","33","38","46","51","80"],"02":["21","27","44","46","63"],"03":["15","20","26","32","42","43","64"],"04":["13","25","36","49","65","76"],"05":["19","55","60","66"],"06":["14","18","26","40","42","68","71"],"07":["15","32","33","42","48","70"],"08":["25","53","75"],"09":["20","35","45","48"],"10":["16","17","35","43","45"],"11":["14","16","26","43","54"],"12":["21","23","24","25","49","62"],"13":["04","49","56","65","72"],"14":["06","11","18","26","54","67","78","81"],"15":["03","07","20","32","48"],"16":["10","11","41","43","54","77"],"17":["10","22","59"],"18":["06","14","19","37","71","78"],"19":["05","18","37","55","57","66","71"],"20":["03","09","15","45","48","64"],"21":["02","12","23","44","47","49","63","72"],"22":["17","39","59"],"23":["12","21","44","62"],"24":["12","25","28","29","44","58","62","69"],"25":["04","08","12","24","36","49","53","69","75"],"26":["03","06","11","14","42","43"],"27":["02","31","46","63","79","80"],"28":["24","29","52","58","61"],"29":["24","28","61","69"],"30":["65","73"],"31":["01","27","80"],"32":["03","07","15","42"],"33":["01","07","42","51","70"],"34":["41","59"],"35":["09","10","45"],"36":["04","25","75","76"],"37":["18","19","57","74","78"],"38":["01","46","50","51","58","66"],"39":["22","59"],"40":["06","50","66","68","71"],"41":["16","34","54","77"],"42":["03","06","07","26","32","33","51","68","70"],"43":["03","10","11","16","26","45","64"],"44":["02","21","23","24","46","58"],"45":["09","10","20","35","43","64"],"46":["01","02","27","38","44","58","80"],"47":["21","56","63","72","73"],"48":["07","09","15","20"],"49":["04","12","13","21","25","72"],"50":["38","40","51","66","68"],"51":["01","33","38","42","50","68"],"52":["28","55","58","60"],"53":["08","25","61","69"],"54":["11","14","16","41","81"],"55":["05","19","52","57","60"],"56":["13","47","65","72","73"],"57":["19","37","55"],"58":["24","28","38","44","46","52","60","66"],"59":["17","22","34","39"],"60":["05","52","55","58","66"],"61":["28","29","53","69"],"62":["12","23","24"],"63":["02","21","27","47"],"64":["03","20","43","45"],"65":["04","13","30","56","73"],"66":["05","19","38","40","50","58","60","71"],"67":["14","74","78","81"],"68":["06","40","42","50","51"],"69":["24","25","29","53","61"],"70":["07","33","42"],"71":["06","18","19","40","66"],"72":["13","21","47","49","56"],"73":["30","47","56","65"],"74":["37","67","78"],"75":["08","25","36"],"76":["04","36"],"77":["16","41"],"78":["14","18","37","67","74"],"79":["27"],"80":["01","27","31","46"],"81":["14","54","67"]};
  const CENTERS = {"01":[502.0,338.9],"02":[636.9,316.4],"03":[251.2,238.3],"04":[897.9,171.9],"05":[519.5,114.7],"06":[358.7,159.4],"07":[214.2,375.2],"08":[843.9,69.4],"09":[126.8,293.7],"10":[111.7,163.8],"11":[228.2,144.5],"12":[783.4,222.5],"13":[851.8,260.9],"14":[327.8,109.9],"15":[207.3,320.6],"16":[170.5,146.6],"17":[63.3,133.6],"18":[401.3,113.7],"19":[466.1,133.0],"20":[172.4,290.7],"21":[763.6,289.0],"22":[46.8,82.3],"23":[696.1,255.3],"24":[680.5,181.4],"25":[817.6,156.0],"26":[266.4,180.6],"27":[614.8,358.6],"28":[662.4,115.8],"29":[712.2,136.0],"30":[950.0,313.7],"31":[541.0,412.5],"32":[260.1,292.5],"33":[405.3,388.2],"34":[142.6,60.2],"35":[76.6,259.7],"36":[896.1,124.3],"37":[418.9,58.1],"38":[515.9,255.7],"39":[98.1,29.4],"40":[436.5,206.4],"41":[228.6,88.4],"42":[341.5,272.8],"43":[197.3,195.9],"44":[636.6,254.9],"45":[129.3,232.1],"46":[585.0,298.7],"47":[793.7,330.7],"48":[118.8,327.4],"49":[830.7,228.6],"50":[463.4,246.9],"51":[465.4,297.9],"52":[618.8,108.2],"53":[784.9,92.3],"54":[254.1,104.1],"55":[525.4,79.4],"56":[860.9,294.0],"57":[479.9,52.8],"58":[601.1,189.0],"59":[80.4,74.9],"60":[552.3,145.5],"61":[717.7,103.5],"62":[706.9,213.3],"63":[717.1,348.4],"64":[183.5,246.1],"65":[946.4,267.5],"66":[504.2,186.6],"67":[322.9,74.8],"68":[429.8,269.8],"69":[751.0,137.9],"70":[385.4,348.6],"71":[410.6,176.3],"72":[820.3,307.7],"73":[881.6,322.9],"74":[352.7,53.1],"75":[884.5,71.4],"76":[961.9,151.6],"77":[182.9,108.8],"78":[358.0,82.1],"79":[597.1,378.9],"80":[550.9,352.3],"81":[286.4,98.2]};

  // ===== Ayarlar (istenirse buradan değiştirilir) =====
  const LIFE_STREAK = 5; // Arka arkaya kaç ilk-deneme doğrusu 1 can kazandırır
  const MAX_LIVES = 3; // Biriktirilebilecek en fazla can
  const LIFE_PENALTY = 500; // Can kullanıldığında toplam puandan düşülen miktar
  const RECORD_KEY = "turkiyeSehirOyunu.rekorlar.v1";
  const LEADER_KEY = "turkiyeSehirOyunu.siralama.v1";
  // Google Drive'daki okul tablosu için Apps Script web uygulaması adresi.
  // Boş bırakılırsa sıralama sadece bu bilgisayarda tutulur.
  const SHEETS_URL = "";
  // Alternatif (Apps Script "Erişim yetkisi ver" engeli çıkarsa): Google Form + Web'de Yayınla (CSV)
  const FORM_ACTION_URL = "https://docs.google.com/forms/d/e/1FAIpQLSeqj3X4HEfxI2gMKY4eVTPh6caf2qtrX7-nHrJWhOS-pabP9g/formResponse";
  const FORM_FIELDS = {
    ad: "entry.174774888",
    sinif: "",
    mod: "entry.2103186768",
    puan: "entry.1961012466",
    sureSn: "entry.917984932",
  };
  const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/1unYlwfAjKr_hY4bZ35pRqcV9v7CH0EMIfeK20BqRygA/export?format=csv&gid=1811717154";
  const hasSchoolWrite = Boolean(SHEETS_URL || (FORM_ACTION_URL && FORM_FIELDS.ad && FORM_FIELDS.puan));
  const hasSchoolRead = Boolean(SHEETS_URL || SHEET_CSV_URL);

  const svg = document.getElementById("svg-turkiye-haritasi");
  const $ = (id) => document.getElementById(id);
  const targetCityEl = $("target-city");
  const targetLabelEl = $("target-label");
  const targetCardEl = $("target-card");
  const attemptTextEl = $("attempt-text");
  const attemptDots = [$("dot-1"), $("dot-2"), $("dot-3")];
  const comboTextEl = $("combo-text");
  const livesTextEl = $("lives-text");
  const livesProgressEl = $("lives-progress");
  const livesBoxEl = document.querySelector(".lives-box");
  const totalScoreEl = $("total-score");
  const livePointsEl = $("live-points");
  const progressEl = $("progress-text");
  const totalTimerEl = $("total-timer");
  const speedBarFillEl = $("speed-bar-fill");
  const toastEl = $("toast");
  const tooltipEl = $("map-tooltip");
  const typeSelectEl = $("type-select");
  const modeSelectEl = $("mode-select");
  const pauseBtn = $("pause-btn");
  const resumeBtn = $("resume-btn");
  const restartBtn = $("restart-btn");
  const soundBtn = $("sound-btn");
  const choicesEl = $("choices");
  const recordTextEl = $("record-text");
  const modalBackdrop = $("result-modal");
  const modalPlayAgain = $("play-again-btn");
  const replayMistakesBtn = $("replay-mistakes-btn");
  const resetRecordsBtn = $("reset-records-btn");
  const recordBannerEl = $("record-banner");
  const mistakesWrapEl = $("mistakes-wrap");
  const mistakesListEl = $("mistakes-list");
  const nameFormEl = $("name-form");
  const playerNameEl = $("player-name");
  const playerClassEl = $("player-class");
  const leaderboardWrapEl = $("leaderboard-wrap");
  const leaderboardEl = $("leaderboard");
  const lbStatusEl = $("lb-status");
  const lbSchoolTabEl = $("lb-school-tab");
  const fullscreenBtn = $("fullscreen-btn");
  const downloadCardBtn = $("download-card-btn");

  const mapContainer = $("map-container");
  const mapViewport = $("map-viewport");
  const mapZoomLayer = $("map-zoom-layer");
  const zoomInBtn = $("zoom-in-btn");
  const zoomOutBtn = $("zoom-out-btn");
  const zoomResetBtn = $("zoom-reset-btn");

  // 7 Coğrafi Bölge (81 il plaka kodları)
  const REGIONS = {
    marmara: new Set(["10", "11", "16", "17", "22", "34", "39", "41", "54", "59", "77"]),
    ege: new Set(["03", "09", "20", "35", "43", "45", "48", "64"]),
    akdeniz: new Set(["01", "07", "15", "31", "32", "33", "46", "80"]),
    icanadolu: new Set(["06", "18", "26", "38", "40", "42", "50", "51", "58", "66", "68", "70", "71"]),
    karadeniz: new Set(["05", "08", "14", "19", "28", "29", "37", "52", "53", "55", "57", "60", "61", "67", "69", "74", "78", "81"]),
    doguanadolu: new Set(["04", "12", "13", "23", "24", "25", "30", "36", "44", "49", "62", "65", "75", "76"]),
    guneydogu: new Set(["02", "21", "27", "47", "56", "63", "72", "73", "79"]),
  };
  const REGION_LABELS = {
    marmara: "Marmara",
    ege: "Ege",
    akdeniz: "Akdeniz",
    icanadolu: "İç Anadolu",
    karadeniz: "Karadeniz",
    doguanadolu: "Doğu Anadolu",
    guneydogu: "Güneydoğu Anadolu",
  };
  const TYPE_LABELS = {
    bul: "Şehir Bul",
    plaka: "Plaka Kodu",
    ters: "İl Adını Seç",
    bolge: "Bölgesini Bil",
    komsu: "Komşularını Bul",
    calisma: "Çalışma Modu",
  };
  const STATE_COLORS = { green: "#22c55e", yellow: "#eab308", orange: "#f97316", red: "#ef4444" };
  const STATE_SYMBOLS = { green: "✓", yellow: "1", orange: "2", red: "✗" };
  const SVG_NS = "http://www.w3.org/2000/svg";

  // ===== Ses efektleri (Web Audio API) =====
  let soundEnabled = true;
  let audioCtx = null;

  function playTone(freq, duration, type = "sine", gainVal = 0.08) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ses tarayıcı tarafından engellenirse sessizce geç
    }
  }

  // ===== Rekor kaydı (tarayıcının kendi hafızası: localStorage) =====
  function loadRecords() {
    try {
      return JSON.parse(localStorage.getItem(RECORD_KEY)) || {};
    } catch {
      return {};
    }
  }
  function saveRecords(records) {
    try {
      localStorage.setItem(RECORD_KEY, JSON.stringify(records));
      return true;
    } catch {
      return false;
    }
  }

  // ===== Haritadaki 81 il (İstanbul Asya + Avrupa tek şehir) =====
  const provinceGroups = Array.from(svg.querySelectorAll("g[data-iladi]"));
  const citiesMap = new Map();
  for (const g of provinceGroups) {
    const plaka = g.getAttribute("data-plakakodu");
    const rawName = g.getAttribute("data-iladi");
    if (!citiesMap.has(plaka)) {
      let region = null;
      for (const [rk, set] of Object.entries(REGIONS)) if (set.has(plaka)) region = rk;
      citiesMap.set(plaka, {
        key: plaka,
        plaka,
        name: plaka === "34" ? "İstanbul" : rawName,
        region,
        groups: [],
        state: null, // 'green' | 'yellow' | 'orange' | 'red'
        inScope: true,
        inRegion: true,
        markEl: null,
      });
    }
    citiesMap.get(plaka).groups.push(g);
    g.dataset.cityKey = plaka;
  }
  const allCities = Array.from(citiesMap.values());

  // Harita üstü işaret/etiket katmanı
  const markerLayer = document.createElementNS(SVG_NS, "g");
  markerLayer.setAttribute("id", "marker-layer");
  svg.appendChild(markerLayer);

  // ===== Oyun durumu =====
  let gameType = "bul";
  let scope = "81";
  let customKeys = null; // "Sadece hatalıları oyna" turu için
  let queue = [];
  let currentIndex = 0;
  let wrongCount = 0;
  let wrongPicks = [];
  let combo = 0;
  let lives = 0;
  let totalScore = 0;
  let questionStartMs = 0;
  let gameStartMs = 0;
  let rafId = null;
  let transitionLock = false;
  let isPaused = false;
  let pauseStartedMs = 0;
  let gameFinished = false;
  let stats = { green: 0, yellow: 0, orange: 0, red: 0 };
  let mistakes = [];
  let foundSet = new Set(); // Komşu modu
  let toastTimer = null;
  let pendingTimers = [];

  const isRanked = () => gameType !== "calisma";
  const isChoiceMode = () => gameType === "ters" || gameType === "bolge";

  function later(fn, ms) {
    const id = setTimeout(() => {
      pendingTimers = pendingTimers.filter((t) => t !== id);
      fn();
    }, ms);
    pendingTimers.push(id);
  }

  // ===== Harita Zoom & Pan =====
  let scale = 1;
  let panX = 0;
  let panY = 0;
  const MIN_SCALE = 1;
  const MAX_SCALE = 4.5;
  const activePointers = new Map();
  let lastPinchDist = null;
  let dragMoved = false;
  let dragStartPos = { x: 0, y: 0 };
  let panStart = { x: 0, y: 0 };

  function clampPan() {
    const rect = mapViewport.getBoundingClientRect();
    if (scale <= 1) {
      scale = 1;
      panX = 0;
      panY = 0;
      return;
    }
    const minX = rect.width * (1 - scale);
    const minY = rect.height * (1 - scale);
    panX = Math.min(0, Math.max(minX, panX));
    panY = Math.min(0, Math.max(minY, panY));
  }

  function applyTransform() {
    clampPan();
    mapZoomLayer.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  }

  function zoomAround(newScale, clientX, clientY) {
    const rect = mapViewport.getBoundingClientRect();
    const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, newScale));
    if (clamped === scale) return;
    const originX = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const originY = clientY !== undefined ? clientY - rect.top : rect.height / 2;
    const ratio = clamped / scale;
    panX = originX - ratio * (originX - panX);
    panY = originY - ratio * (originY - panY);
    scale = clamped;
    applyTransform();
  }

  function resetZoom() {
    scale = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  }

  // ===== Yardımcılar =====
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showToast(msg, color = "#38bdf8", ms = 1500) {
    toastEl.textContent = msg;
    toastEl.style.borderColor = color;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
  }

  function getComboMultiplier(c) {
    if (c >= 10) return 2.0;
    if (c >= 7) return 1.75;
    if (c >= 4) return 1.5;
    if (c >= 2) return 1.25;
    return 1.0;
  }

  function updateComboUI() {
    const mult = getComboMultiplier(combo);
    const multStr = Number.isInteger(mult) ? `${mult}.0` : `${mult}`;
    comboTextEl.textContent = `${combo} (x${multStr})`;
  }

  function updateLivesUI() {
    livesTextEl.textContent = `♥ ${lives}`;
    livesProgressEl.textContent =
      lives >= MAX_LIVES ? "dolu" : `${combo % LIFE_STREAK}/${LIFE_STREAK}`;
  }

  function updateScoreUI() {
    totalScoreEl.textContent = totalScore.toLocaleString("tr-TR");
  }

  // Süreye, yanlış sayısına ve combo serisine göre dinamik puan hesaplama
  function calculatePoints(elapsedSec, wrongs, currentCombo) {
    if (wrongs >= 3) return 0;
    const effectiveTime = Math.max(0, elapsedSec - 1.5);
    const speedFactor = Math.exp(-effectiveTime / 10);
    const baseMax = 100 + Math.round(900 * speedFactor);
    const attemptMultiplier = wrongs === 0 ? 1 : wrongs === 1 ? 0.65 : 0.35;
    const comboMult = wrongs === 0 ? getComboMultiplier(currentCombo) : 1.0;
    return Math.max(50, Math.round(baseMax * attemptMultiplier * comboMult));
  }

  // Komşu modunda çok komşulu iller için süre esnetilir
  function questionElapsedSec(now = performance.now()) {
    const raw = (now - questionStartMs) / 1000;
    if (gameType !== "komsu") return raw;
    const n = (NEIGHBORS[queue[currentIndex].key] || []).length;
    return raw / Math.max(1, n * 0.6);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function cityAnswerText(city) {
    if (gameType === "plaka") return `${city.plaka} ${city.name}`;
    if (gameType === "bolge") return `${city.name} (${REGION_LABELS[city.region]})`;
    return city.name;
  }

  // ===== Harita işaretleri (renk körlüğü için simge, çalışma modunda il adı) =====
  function drawMark(city, state) {
    if (city.markEl) city.markEl.remove();
    const c = CENTERS[city.key];
    if (!c) return;
    const g = document.createElementNS(SVG_NS, "g");
    if (gameType === "calisma") {
      const t = document.createElementNS(SVG_NS, "text");
      t.setAttribute("class", "city-label");
      t.setAttribute("x", c[0]);
      t.setAttribute("y", c[1]);
      t.textContent = city.name;
      g.appendChild(t);
    } else {
      const circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("class", "mark-bg");
      circle.setAttribute("cx", c[0]);
      circle.setAttribute("cy", c[1]);
      circle.setAttribute("r", 6.5);
      circle.setAttribute("fill", STATE_COLORS[state]);
      const t = document.createElementNS(SVG_NS, "text");
      t.setAttribute("class", "mark-txt");
      t.setAttribute("x", c[0]);
      t.setAttribute("y", c[1] + 0.4);
      t.style.fill = state === "green" || state === "red" ? "#ffffff" : "#0f172a";
      t.textContent = STATE_SYMBOLS[state];
      g.appendChild(circle);
      g.appendChild(t);
    }
    markerLayer.appendChild(g);
    city.markEl = g;
  }

  function showTempLabel(city) {
    const c = CENTERS[city.key];
    if (!c) return;
    const t = document.createElementNS(SVG_NS, "text");
    t.setAttribute("class", "city-label temp");
    t.setAttribute("x", c[0]);
    t.setAttribute("y", c[1] - 11);
    t.textContent = city.name;
    markerLayer.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }

  function updateAttemptsUI() {
    targetCardEl.classList.remove("warn-1", "warn-2", "warn-3");
    attemptDots.forEach((d) => d.classList.remove("active-yellow", "active-orange", "active-red"));

    if (wrongCount === 0) {
      attemptTextEl.textContent = "İlk deneme (Yeşil)";
    } else if (wrongCount === 1) {
      targetCardEl.classList.add("warn-1");
      attemptDots[0].classList.add("active-yellow");
      attemptTextEl.textContent = "1. Yanlış (Sarı) • 2 hak kaldı";
    } else if (wrongCount === 2) {
      targetCardEl.classList.add("warn-2");
      attemptDots[0].classList.add("active-yellow");
      attemptDots[1].classList.add("active-orange");
      attemptTextEl.textContent = "2. Yanlış (Turuncu) • Son hak!";
    } else {
      targetCardEl.classList.add("warn-3");
      attemptDots[0].classList.add("active-yellow");
      attemptDots[1].classList.add("active-orange");
      attemptDots[2].classList.add("active-red");
      attemptTextEl.textContent = "3. Yanlış (Kırmızı) • Hak bitti!";
    }
  }

  function applyCityState(city, state) {
    city.state = state;
    for (const g of city.groups) {
      g.classList.remove("flash-yellow", "flash-orange", "flash-red", "target-highlight");
      g.classList.add("locked", `state-${state}`);
    }
    drawMark(city, state);
  }

  function setGroupsClass(city, cls, on) {
    for (const g of city.groups) g.classList.toggle(cls, on);
  }

  function flashCity(groups, flashClass) {
    for (const g of groups) {
      g.classList.remove("flash-yellow", "flash-orange", "flash-red");
      void g.getBoundingClientRect();
      g.classList.add(flashClass);
      setTimeout(() => g.classList.remove(flashClass), 450);
    }
  }

  function pulseCity(city) {
    for (const g of city.groups) {
      g.classList.add("reveal-pulse");
      setTimeout(() => g.classList.remove("reveal-pulse"), 1400);
    }
  }

  function tick() {
    if (!isPaused && !gameFinished && currentIndex < queue.length && isRanked()) {
      const now = performance.now();
      const gElapsed = (now - gameStartMs) / 1000;
      const potential = transitionLock
        ? Number(livePointsEl.textContent.replace("+", "")) || 0
        : calculatePoints(questionElapsedSec(now), wrongCount, combo);
      livePointsEl.textContent = `+${potential}`;
      totalTimerEl.textContent = formatTime(gElapsed);
      const maxPossible = 1000 * (wrongCount === 0 ? getComboMultiplier(combo) : 1);
      const pct = Math.max(5, Math.min(100, (potential / maxPossible) * 100));
      speedBarFillEl.style.width = `${pct}%`;
      rafId = requestAnimationFrame(tick);
    }
  }

  function togglePause(forceState) {
    if (gameFinished || transitionLock) return;
    const nextPaused = typeof forceState === "boolean" ? forceState : !isPaused;
    if (nextPaused === isPaused) return;

    isPaused = nextPaused;
    if (isPaused) {
      pauseStartedMs = performance.now();
      cancelAnimationFrame(rafId);
      mapContainer.classList.add("is-paused");
      choicesEl.classList.add("is-paused");
      pauseBtn.textContent = "Devam Et";
      tooltipEl.style.display = "none";
    } else {
      const pausedDelta = performance.now() - pauseStartedMs;
      questionStartMs += pausedDelta;
      gameStartMs += pausedDelta;
      mapContainer.classList.remove("is-paused");
      choicesEl.classList.remove("is-paused");
      pauseBtn.textContent = "Duraklat";
      rafId = requestAnimationFrame(tick);
    }
  }

  // ===== Seçenek düğmeleri (İl Adını Seç / Bölgesini Bil) =====
  function buildChoices(options) {
    choicesEl.replaceChildren();
    options.forEach((opt, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "choice-btn";
      b.dataset.value = opt.value;
      const k = document.createElement("span");
      k.className = "key";
      k.textContent = String(i + 1);
      b.appendChild(k);
      b.appendChild(document.createTextNode(opt.label));
      b.addEventListener("click", () => handleChoice(opt, b));
      choicesEl.appendChild(b);
    });
  }

  function buildNameOptions(target) {
    const picked = new Set([target.key]);
    const opts = [];
    // İki seçenek komşulardan (karıştırılması en olası iller), kalanı rastgele
    for (const nk of shuffle(NEIGHBORS[target.key] || [])) {
      if (opts.length >= 2) break;
      picked.add(nk);
      opts.push(citiesMap.get(nk));
    }
    for (const c of shuffle(allCities)) {
      if (opts.length >= 3) break;
      if (!picked.has(c.key)) {
        picked.add(c.key);
        opts.push(c);
      }
    }
    opts.push(target);
    return shuffle(opts).map((c) => ({ label: c.name, value: c.key }));
  }

  function buildRegionOptions() {
    return Object.entries(REGION_LABELS).map(([value, label]) => ({ label, value }));
  }

  // ===== Soru akışı =====
  function loadCurrentCity() {
    if (currentIndex >= queue.length) {
      finishGame();
      return;
    }
    const city = queue[currentIndex];
    wrongCount = 0;
    wrongPicks = [];
    foundSet = new Set();
    transitionLock = false;
    questionStartMs = performance.now();
    targetCityEl.style.color = "";

    for (const c of allCities) {
      for (const g of c.groups) g.classList.remove("target-highlight", "found", "missed");
    }

    switch (gameType) {
      case "plaka":
        targetLabelEl.textContent = "Plakası Bu Olan İli Bul";
        targetCityEl.textContent = city.plaka;
        break;
      case "ters":
        targetLabelEl.textContent = "Parlayan İl Hangisi?";
        targetCityEl.textContent = "?";
        setGroupsClass(city, "target-highlight", true);
        buildChoices(buildNameOptions(city));
        break;
      case "bolge":
        targetLabelEl.textContent = "Parlayan İl Hangi Bölgede?";
        targetCityEl.textContent = city.name;
        setGroupsClass(city, "target-highlight", true);
        buildChoices(buildRegionOptions());
        break;
      case "komsu":
        targetLabelEl.textContent = `Komşularını Bul (0 / ${NEIGHBORS[city.key].length})`;
        targetCityEl.textContent = city.name;
        setGroupsClass(city, "target-highlight", true);
        break;
      default:
        targetLabelEl.textContent = "Bulunacak Şehir";
        targetCityEl.textContent = city.name;
    }

    progressEl.textContent = `${currentIndex + 1} / ${queue.length}`;
    updateAttemptsUI();
  }

  function nextCity(delayMs = 380) {
    transitionLock = true;
    later(() => {
      currentIndex += 1;
      loadCurrentCity();
    }, delayMs);
  }

  function onCorrect() {
    const target = queue[currentIndex];
    let earned = 0;
    if (isRanked()) {
      earned = calculatePoints(questionElapsedSec(), wrongCount, combo);
      totalScore += earned;
      updateScoreUI();
      livePointsEl.textContent = `+${earned}`;
    }

    let state = "green";
    let gainedLife = false;
    if (wrongCount === 0) {
      combo += 1;
      if (isRanked() && combo % LIFE_STREAK === 0 && lives < MAX_LIVES) {
        lives += 1;
        gainedLife = true;
        livesBoxEl.classList.remove("gain");
        void livesBoxEl.offsetWidth;
        livesBoxEl.classList.add("gain");
      }
    } else {
      combo = 0;
      state = wrongCount === 1 ? "yellow" : "orange";
    }
    updateComboUI();
    updateLivesUI();

    stats[state] += 1;
    if (state !== "green") {
      mistakes.push({ key: target.key, state, picks: [...wrongPicks], missed: [] });
    }
    applyCityState(target, state);

    if (gainedLife) {
      playTone(660, 0.12, "triangle", 0.09);
      setTimeout(() => playTone(990, 0.2, "triangle", 0.09), 110);
    } else {
      playTone(wrongCount === 0 ? 660 : 520, 0.16, "triangle", 0.09);
    }

    const elapsed = ((performance.now() - questionStartMs) / 1000).toFixed(1);
    const head =
      gameType === "komsu"
        ? `${target.name}: tüm komşular bulundu!`
        : `${cityAnswerText(target)} doğru!`;
    let msg = isRanked() ? `${head} (${elapsed} sn) +${earned} puan` : head;
    if (isRanked() && wrongCount === 0 && combo >= 2) msg += ` • ${combo}x Seri!`;
    if (gainedLife) msg += ` • +1 Can kazandın!`;
    showToast(msg, gainedLife ? "#fb7185" : STATE_COLORS[state], gainedLife ? 2000 : 1500);

    if (isChoiceMode()) {
      for (const b of choicesEl.querySelectorAll(".choice-btn")) b.disabled = true;
    }
    nextCity(isChoiceMode() ? 700 : gameType === "komsu" ? 900 : 420);
  }

  function onWrong(pickLabel, pickedCity) {
    wrongCount += 1;
    combo = 0;
    wrongPicks.push(pickLabel);
    updateComboUI();
    updateLivesUI();
    updateAttemptsUI();

    if (pickedCity) {
      showTempLabel(pickedCity);
      flashCity(pickedCity.groups, wrongCount === 1 ? "flash-yellow" : wrongCount === 2 ? "flash-orange" : "flash-red");
    }

    if (wrongCount < 3) {
      const color = wrongCount === 1 ? STATE_COLORS.yellow : STATE_COLORS.orange;
      const tag = wrongCount === 1 ? "1. Yanlış - Sarı" : "2. Yanlış - Turuncu";
      playTone(wrongCount === 1 ? 280 : 220, 0.16, "sawtooth", 0.05);
      let msg;
      if (gameType === "bolge") msg = `Yanlış! ${pickLabel} değil (${tag})`;
      else if (gameType === "ters") msg = `Yanlış! Seçtiğin ${pickLabel} haritada gösterildi (${tag})`;
      else if (gameType === "komsu") msg = `Yanlış! ${pickLabel} komşu değil (${tag})`;
      else msg = `Yanlış! Tıkladığın il: ${pickLabel} (${tag})`;
      showToast(msg, color);
      return;
    }
    failQuestion();
  }

  function failQuestion() {
    const target = queue[currentIndex];
    transitionLock = true;

    // Doğru cevabı göster
    applyCityState(target, "red");
    pulseCity(target);
    let missed = [];
    if (gameType === "komsu") {
      missed = NEIGHBORS[target.key].filter((k) => !foundSet.has(k));
      for (const k of missed) setGroupsClass(citiesMap.get(k), "missed", true);
    }
    if (isChoiceMode()) {
      const rightVal = gameType === "ters" ? target.key : target.region;
      for (const b of choicesEl.querySelectorAll(".choice-btn")) {
        b.disabled = true;
        if (b.dataset.value === rightVal) b.classList.add("right");
      }
    }
    const answer =
      gameType === "komsu"
        ? `Eksik komşular: ${missed.map((k) => citiesMap.get(k).name).join(", ")}`
        : `Doğru cevap: ${cityAnswerText(target)}`;

    stats.red += 1;
    mistakes.push({ key: target.key, state: "red", picks: [...wrongPicks], missed });
    playTone(150, 0.35, "sawtooth", 0.08);

    if (!isRanked()) {
      showToast(`Hak bitti. ${answer}`, STATE_COLORS.red, 2200);
      nextCity(gameType === "komsu" ? 2600 : 1800);
      return;
    }

    if (lives > 0) {
      lives -= 1;
      const lost = Math.min(LIFE_PENALTY, totalScore);
      totalScore -= lost;
      updateScoreUI();
      updateLivesUI();
      livePointsEl.textContent = `-${lost}`;
      attemptTextEl.textContent = `Can kullanıldı • ${answer}`;
      showToast(`♥ Can kullandın, oyun devam! −${lost} puan. ${answer}`, "#fb7185", 2400);
      nextCity(gameType === "komsu" ? 2800 : 2000);
      return;
    }

    // Can yok: oyun en başa döner
    cancelAnimationFrame(rafId);
    targetCityEl.textContent = "Hakkın Bitti!";
    targetCityEl.style.color = "#ef4444";
    attemptTextEl.textContent = `${answer} • En başa dönülüyor...`;
    showToast(`Hakkın bitti, canın yok! ${answer}. Oyun sıfırlanıyor...`, "#ef4444", 2400);
    later(() => startGame(customKeys), gameType === "komsu" ? 3000 : 2200);
  }

  function handleMapClick(cityKey) {
    if (isPaused || transitionLock || gameFinished || currentIndex >= queue.length) return;
    if (isChoiceMode()) return;

    const clicked = citiesMap.get(cityKey);
    const target = queue[currentIndex];
    if (!clicked || !clicked.inRegion) return;

    if (gameType === "komsu") {
      if (clicked.key === target.key || foundSet.has(clicked.key)) return;
      if (wrongPicks.includes(clicked.name)) return;
      const nbs = NEIGHBORS[target.key];
      if (nbs.includes(clicked.key)) {
        foundSet.add(clicked.key);
        setGroupsClass(clicked, "found", true);
        targetLabelEl.textContent = `Komşularını Bul (${foundSet.size} / ${nbs.length})`;
        if (foundSet.size === nbs.length) {
          onCorrect();
        } else {
          playTone(600 + foundSet.size * 40, 0.1, "triangle", 0.07);
        }
      } else {
        onWrong(clicked.name, clicked);
      }
      return;
    }

    if (clicked.state !== null) return;
    if (clicked.key === target.key) onCorrect();
    else onWrong(clicked.name, clicked);
  }

  function handleChoice(opt, btn) {
    if (isPaused || transitionLock || gameFinished || btn.disabled) return;
    const target = queue[currentIndex];
    const rightVal = gameType === "ters" ? target.key : target.region;
    if (opt.value === rightVal) {
      btn.classList.add("right");
      onCorrect();
    } else {
      btn.disabled = true;
      btn.classList.add("wrong");
      const pickedCity = gameType === "ters" ? citiesMap.get(opt.value) : null;
      onWrong(opt.label, pickedCity);
    }
  }

  // ===== Oyun sonu =====
  function recordKey() {
    return `${gameType}|${scope}`;
  }

  function updateRecordText() {
    if (!isRanked()) {
      recordTextEl.textContent = "Çalışma modu: puan ve süre tutulmaz";
      return;
    }
    const rec = loadRecords()[recordKey()];
    recordTextEl.textContent = rec
      ? `Rekor: ${rec.score.toLocaleString("tr-TR")} puan • ${formatTime(rec.timeSec)}`
      : "Rekor: henüz yok";
  }

  function scopeLabel() {
    return modeSelectEl.options[modeSelectEl.selectedIndex].text;
  }

  function mistakeDetail(m) {
    const city = citiesMap.get(m.key);
    if (gameType === "komsu") {
      const parts = [];
      if (m.picks.length) parts.push(`komşu sanılan: ${m.picks.join(", ")}`);
      if (m.missed.length) parts.push(`bulunamayan: ${m.missed.map((k) => citiesMap.get(k).name).join(", ")}`);
      return parts.join(" • ");
    }
    if (gameType === "bolge") {
      return `${m.picks.join(", ")} bölgesi sanıldı`;
    }
    if (gameType === "ters") return `${m.picks.join(", ")} sanıldı`;
    return `${m.picks.join(", ")} ile karıştırıldı`;
  }

  function finishGame() {
    gameFinished = true;
    cancelAnimationFrame(rafId);
    const totalSec = (performance.now() - gameStartMs) / 1000;
    targetCityEl.style.color = "";
    targetLabelEl.textContent = TYPE_LABELS[gameType];
    targetCityEl.textContent = "Oyun Tamamlandı!";
    livePointsEl.textContent = "0";
    speedBarFillEl.style.width = "0%";
    choicesEl.replaceChildren();
    for (const c of allCities) {
      for (const g of c.groups) g.classList.remove("target-highlight", "found", "missed");
    }
    playTone(784, 0.25, "triangle", 0.09);

    $("result-title").textContent = "Oyun Bitti!";
    $("result-subtitle").textContent = customKeys
      ? `Hatalı iller tekrarı tamamlandı (${TYPE_LABELS[gameType]}).`
      : `${scopeLabel()} • ${TYPE_LABELS[gameType]} tamamlandı.`;
    $("final-score").textContent = totalScore.toLocaleString("tr-TR");
    $("final-time").textContent = formatTime(totalSec);
    $("final-green").textContent = stats.green;
    $("final-yellow").textContent = stats.yellow;
    $("final-orange").textContent = stats.orange;
    $("final-red").textContent = stats.red;

    // Rekor
    recordBannerEl.hidden = true;
    resetRecordsBtn.hidden = !isRanked();
    if (isRanked() && !customKeys) {
      const records = loadRecords();
      const prev = records[recordKey()];
      const better =
        !prev || totalScore > prev.score || (totalScore === prev.score && totalSec < prev.timeSec);
      if (better) {
        records[recordKey()] = {
          score: totalScore,
          timeSec: Math.round(totalSec),
          date: new Date().toISOString().slice(0, 10),
        };
        const saved = saveRecords(records);
        recordBannerEl.textContent = saved
          ? prev
            ? `Yeni rekor! Eski rekor: ${prev.score.toLocaleString("tr-TR")} puan`
            : "İlk rekor kaydedildi!"
          : "Rekor bu tarayıcıda kaydedilemedi.";
      } else {
        recordBannerEl.textContent = `Bu modun rekoru: ${prev.score.toLocaleString("tr-TR")} puan • ${formatTime(prev.timeSec)}`;
      }
      recordBannerEl.hidden = false;
      updateRecordText();
    }

    // Hatalı iller listesi
    mistakesListEl.replaceChildren();
    for (const m of mistakes) {
      const li = document.createElement("li");
      li.className = m.state;
      const b = document.createElement("b");
      b.textContent = cityAnswerText(citiesMap.get(m.key));
      li.appendChild(b);
      li.appendChild(document.createTextNode(`: ${mistakeDetail(m)}`));
      mistakesListEl.appendChild(li);
    }
    mistakesWrapEl.hidden = mistakes.length === 0;
    replayMistakesBtn.hidden = mistakes.length === 0;

    // İsim ve sıralama (puanlı modlarda, hatalı tekrarı hariç)
    lastResult = {
      ranked: isRanked(),
      puan: totalScore,
      sureSn: Math.round(totalSec),
      tur: TYPE_LABELS[gameType],
      kapsam: customKeys ? "Hatalı iller tekrarı" : scopeLabel(),
      ad: "",
      sinif: playerClassEl.value.trim(),
    };
    savedEntryId = null;
    const canRank = isRanked() && !customKeys;
    nameFormEl.hidden = !canRank;
    leaderboardWrapEl.hidden = true;
    lbStatusEl.textContent = "";
    playerNameEl.value = "";

    const sub = isRanked()
      ? `${totalScore.toLocaleString("tr-TR")} puan • ${formatTime(totalSec)}`
      : `${stats.green} il ilk denemede bulundu`;
    celebrate(sub);
    later(() => {
      modalBackdrop.classList.add("open");
      if (canRank) playerNameEl.focus();
    }, 1500);
  }

  // ===== Sıralama listesi (bu bilgisayar + isteğe bağlı Google Sheets) =====
  let lastResult = null; // { key, puan, sureSn, ... } kart ve kayıt için
  let savedEntryId = null;
  let activeTab = "local";

  function loadBoard() {
    try {
      return JSON.parse(localStorage.getItem(LEADER_KEY)) || {};
    } catch {
      return {};
    }
  }
  function saveBoard(board) {
    try {
      localStorage.setItem(LEADER_KEY, JSON.stringify(board));
    } catch {
      /* tarayıcı izin vermezse sessizce geç */
    }
  }
  function sortEntries(list) {
    return list.sort((a, b) => b.puan - a.puan || a.sureSn - b.sureSn);
  }

  function renderBoard(list, highlightId) {
    leaderboardEl.replaceChildren();
    if (!list.length) {
      const li = document.createElement("li");
      li.textContent = "Henüz kayıt yok.";
      leaderboardEl.appendChild(li);
      return;
    }
    list.slice(0, 10).forEach((e, i) => {
      const li = document.createElement("li");
      if (highlightId && e.id === highlightId) li.classList.add("me");
      const r = document.createElement("span");
      r.className = "rank";
      r.textContent = `${i + 1}.`;
      const w = document.createElement("span");
      w.className = "who";
      w.textContent = e.ad;
      if (e.sinif) {
        const sm = document.createElement("small");
        sm.textContent = e.sinif;
        w.appendChild(sm);
      }
      const p = document.createElement("span");
      p.className = "pts";
      p.textContent = Number(e.puan).toLocaleString("tr-TR");
      const t = document.createElement("span");
      t.className = "tm";
      t.textContent = formatTime(Number(e.sureSn));
      li.append(r, w, p, t);
      leaderboardEl.appendChild(li);
    });
  }

  function showLocalBoard() {
    activeTab = "local";
    lbStatusEl.textContent = "";
    const list = sortEntries(loadBoard()[recordKey()] || []);
    renderBoard(list, savedEntryId);
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"' && text[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell);
        if (row.some((v) => v !== "")) rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
    if (cell !== "" || row.length > 0) {
      row.push(cell);
      if (row.some((v) => v !== "")) rows.push(row);
    }
    return rows;
  }

  function csvToBoardList(csvText, targetMod) {
    const rows = parseCsv(csvText);
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim().toLocaleLowerCase("tr-TR"));
    const findCol = (keys, fallback) => {
      const idx = headers.findIndex((h) => keys.some((k) => h.includes(k)));
      return idx >= 0 ? idx : fallback;
    };
    const iAd = findCol(["ad"], 1);
    const iSinif = findCol(["sınıf", "sinif"], -1); // Formda sınıf sorusu yoksa boş kalır
    const iMod = findCol(["mod"], 3);
    const iPuan = findCol(["puan"], 4);
    const iSure = findCol(["süre", "sure"], 5);

    return rows
      .slice(1)
      .filter((r) => (r[iMod] || "").trim() === targetMod)
      .map((r) => ({
        ad: (r[iAd] || "").trim(),
        sinif: iSinif >= 0 ? (r[iSinif] || "").trim() : "",
        puan: Number(r[iPuan]) || 0,
        sureSn: Number(r[iSure]) || 0,
      }))
      .filter((x) => x.ad);
  }

  async function showSchoolBoard() {
    activeTab = "school";
    if (!hasSchoolRead) return;
    leaderboardEl.replaceChildren();
    lbStatusEl.textContent = "Okul tablosu yükleniyor...";
    try {
      let list = [];
      if (SHEETS_URL) {
        const res = await fetch(`${SHEETS_URL}?mod=${encodeURIComponent(recordKey())}`);
        list = await res.json();
      } else if (SHEET_CSV_URL) {
        const sep = SHEET_CSV_URL.includes("?") ? "&" : "?";
        const res = await fetch(`${SHEET_CSV_URL}${sep}_=${Date.now()}`);
        const csvText = await res.text();
        list = csvToBoardList(csvText, recordKey());
      }
      if (activeTab !== "school") return;
      renderBoard(sortEntries(list).slice(0, 10), null);
      lbStatusEl.textContent = "Google Drive'daki okul tablosundan, ilk 10.";
    } catch {
      if (activeTab === "school") lbStatusEl.textContent = "Okul tablosuna ulaşılamadı (internet bağlantısını kontrol et).";
    }
  }

  function sendToSheets(entry) {
    if (SHEETS_URL) {
      // text/plain gönderimi Apps Script'e ön kontrol (CORS) olmadan ulaşır
      return fetch(SHEETS_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(entry),
      })
        .then(() => true)
        .catch(() => false);
    }
    if (FORM_ACTION_URL && FORM_FIELDS.ad && FORM_FIELDS.puan) {
      const formBody = new URLSearchParams();
      if (FORM_FIELDS.ad) formBody.append(FORM_FIELDS.ad, entry.ad);
      if (FORM_FIELDS.sinif) formBody.append(FORM_FIELDS.sinif, entry.sinif);
      if (FORM_FIELDS.mod) formBody.append(FORM_FIELDS.mod, entry.mod);
      if (FORM_FIELDS.puan) formBody.append(FORM_FIELDS.puan, String(entry.puan));
      if (FORM_FIELDS.sureSn) formBody.append(FORM_FIELDS.sureSn, String(entry.sureSn));
      return fetch(FORM_ACTION_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: formBody.toString(),
      })
        .then(() => true)
        .catch(() => false);
    }
    return Promise.resolve(false);
  }

  nameFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!lastResult) return;
    const ad = playerNameEl.value.trim().replace(/\s+/g, " ").slice(0, 24);
    const sinif = playerClassEl.value.trim().slice(0, 8);
    if (!ad) {
      playerNameEl.focus();
      return;
    }
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ad,
      sinif,
      tur: TYPE_LABELS[gameType],
      kapsam: scopeLabel(),
      mod: recordKey(),
      puan: lastResult.puan,
      sureSn: lastResult.sureSn,
      yesil: stats.green,
      sari: stats.yellow,
      turuncu: stats.orange,
      kirmizi: stats.red,
      tarih: new Date().toISOString().slice(0, 10),
    };
    const board = loadBoard();
    const list = board[recordKey()] || [];
    list.push(entry);
    board[recordKey()] = sortEntries(list).slice(0, 50);
    saveBoard(board);
    savedEntryId = entry.id;
    lastResult.ad = ad;
    lastResult.sinif = sinif;
    nameFormEl.hidden = true;
    leaderboardWrapEl.hidden = false;
    setTab("local");
    if (hasSchoolWrite) {
      lbStatusEl.textContent = "Okul tablosuna gönderiliyor...";
      const ok = await sendToSheets(entry);
      if (activeTab === "local") {
        lbStatusEl.textContent = ok ? "Okul tablosuna da gönderildi." : "Okul tablosuna gönderilemedi, bu bilgisayara kaydedildi.";
      }
    }
  });

  function setTab(tab) {
    for (const b of document.querySelectorAll(".lb-tab")) b.classList.toggle("active", b.dataset.tab === tab);
    if (tab === "school") showSchoolBoard();
    else showLocalBoard();
  }
  for (const b of document.querySelectorAll(".lb-tab")) b.addEventListener("click", () => setTab(b.dataset.tab));
  lbSchoolTabEl.hidden = !hasSchoolRead;

  // ===== Kutlama: havai fişek + Tebrikler =====
  const fwCanvas = $("fireworks");
  const fwCtx = fwCanvas.getContext("2d");
  const congratsEl = $("congrats");
  let fwParticles = [];
  let fwRockets = [];
  let fwRaf = null;
  let fwUntil = 0;
  const FW_COLORS = ["#fde047", "#fb923c", "#f472b6", "#38bdf8", "#4ade80", "#a78bfa", "#ffffff", "#ef4444"];

  function fwResize() {
    const dpr = window.devicePixelRatio || 1;
    fwCanvas.width = innerWidth * dpr;
    fwCanvas.height = innerHeight * dpr;
    fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function launchRocket() {
    fwRockets.push({
      x: innerWidth * (0.15 + Math.random() * 0.7),
      y: innerHeight + 10,
      vy: -(innerHeight / 75) * (0.8 + Math.random() * 0.35),
      targetY: innerHeight * (0.15 + Math.random() * 0.35),
      color: FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)],
    });
  }

  function explode(r) {
    const n = 70 + Math.floor(Math.random() * 40);
    const speed = 3 + Math.random() * 3.5;
    const color2 = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.1;
      const s = speed * (0.55 + Math.random() * 0.5);
      fwParticles.push({
        x: r.x,
        y: r.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        color: Math.random() < 0.7 ? r.color : color2,
      });
    }
    playTone(90 + Math.random() * 60, 0.28, "triangle", 0.07);
  }

  function fwFrame(now) {
    fwCtx.globalCompositeOperation = "destination-out";
    fwCtx.fillStyle = "rgba(0,0,0,0.22)";
    fwCtx.fillRect(0, 0, innerWidth, innerHeight);
    fwCtx.globalCompositeOperation = "lighter";

    if (now < fwUntil && Math.random() < 0.075) launchRocket();

    fwRockets = fwRockets.filter((r) => {
      r.y += r.vy;
      r.vy *= 0.985;
      fwCtx.fillStyle = r.color;
      fwCtx.beginPath();
      fwCtx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
      fwCtx.fill();
      if (r.y <= r.targetY || r.vy > -1.2) {
        explode(r);
        return false;
      }
      return true;
    });

    fwParticles = fwParticles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.975;
      p.vy = p.vy * 0.975 + 0.06;
      p.life -= p.decay;
      if (p.life <= 0) return false;
      fwCtx.globalAlpha = Math.max(0, p.life);
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      fwCtx.fill();
      return true;
    });
    fwCtx.globalAlpha = 1;

    if (now < fwUntil || fwRockets.length || fwParticles.length) {
      fwRaf = requestAnimationFrame(fwFrame);
    } else {
      stopFireworks();
    }
  }

  function celebrate(subText, durationMs = 5000) {
    stopFireworks();
    fwResize();
    fwCanvas.classList.add("on");
    fwUntil = performance.now() + durationMs;
    for (let i = 0; i < 4; i++) setTimeout(launchRocket, i * 220);
    fwRaf = requestAnimationFrame(fwFrame);
    $("congrats-sub").textContent = subText;
    congratsEl.classList.add("show");
    setTimeout(() => congratsEl.classList.remove("show"), 2300);
  }

  function stopFireworks() {
    cancelAnimationFrame(fwRaf);
    fwRockets = [];
    fwParticles = [];
    fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    fwCanvas.classList.remove("on");
    congratsEl.classList.remove("show");
  }

  // ===== Başarı kartı (PNG indir) =====
  const CARD_STYLE_PROPS = ["fill", "stroke", "stroke-width", "opacity", "font-size", "font-weight", "font-family", "paint-order", "text-anchor", "dominant-baseline"];

  function svgSnapshotUrl() {
    const clone = svg.cloneNode(true);
    const src = svg.querySelectorAll("*");
    const dst = clone.querySelectorAll("*");
    src.forEach((el, i) => {
      const cs = getComputedStyle(el);
      const d = dst[i];
      d.removeAttribute("class");
      d.style.cssText = CARD_STYLE_PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";");
      d.style.filter = "none";
      d.style.animation = "none";
    });
    clone.setAttribute("width", "1007");
    clone.setAttribute("height", "527");
    const xml = new XMLSerializer().serializeToString(clone);
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function downloadCard() {
    if (!lastResult) return;
    const W = 1600;
    const H = 1000;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#172554");
    bg.addColorStop(1, "#0b1120");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const img = new Image();
    img.onload = () => {
      const font = '"Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#38bdf8";
      ctx.font = `700 30px ${font}`;
      ctx.fillText("TÜRKİYE ŞEHİR BULMA • BAŞARI KARTI", W / 2, 70);
      ctx.fillStyle = "#fde047";
      ctx.font = `900 76px ${font}`;
      const who = lastResult.ad ? `Tebrikler ${lastResult.ad}!` : "Tebrikler!";
      ctx.fillText(who, W / 2, 158);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 30px ${font}`;
      const sub = [lastResult.tur, lastResult.kapsam, lastResult.sinif].filter(Boolean).join("  •  ");
      ctx.fillText(sub, W / 2, 205);

      // Harita
      roundRect(ctx, 80, 235, W - 160, 560, 24);
      ctx.fillStyle = "rgba(15,23,42,0.6)";
      ctx.fill();
      const k = Math.min((W - 220) / 1007.478, 530 / 527.323);
      const mw = 1007.478 * k;
      const mh = 527.323 * k;
      ctx.drawImage(img, (W - mw) / 2, 250 + (530 - mh) / 2, mw, mh);

      // İstatistik kutuları
      const boxes = [];
      if (lastResult.ranked) {
        boxes.push(["Puan", Number(lastResult.puan).toLocaleString("tr-TR"), "#4ade80"]);
        boxes.push(["Süre", formatTime(lastResult.sureSn), "#38bdf8"]);
      }
      boxes.push(["İlk denemede", String(stats.green), "#22c55e"]);
      boxes.push(["1 yanlışla", String(stats.yellow), "#eab308"]);
      boxes.push(["2 yanlışla", String(stats.orange), "#f97316"]);
      boxes.push(["Hak bitti", String(stats.red), "#ef4444"]);
      const gap = 18;
      const bw = (W - 160 - gap * (boxes.length - 1)) / boxes.length;
      boxes.forEach(([lbl, val, col], i) => {
        const x = 80 + i * (bw + gap);
        roundRect(ctx, x, 820, bw, 120, 18);
        ctx.fillStyle = "rgba(15,23,42,0.85)";
        ctx.fill();
        ctx.fillStyle = col;
        ctx.font = `900 50px ${font}`;
        ctx.fillText(val, x + bw / 2, 885);
        ctx.fillStyle = "#94a3b8";
        ctx.font = `600 22px ${font}`;
        ctx.fillText(lbl, x + bw / 2, 922);
      });
      ctx.fillStyle = "#64748b";
      ctx.font = `500 20px ${font}`;
      ctx.fillText(new Date().toLocaleDateString("tr-TR"), W / 2, 978);

      const a = document.createElement("a");
      const safe = (lastResult.ad || "oyuncu").toLocaleLowerCase("tr-TR").replace(/[^a-z0-9ğüşıöç]+/gi, "-");
      a.download = `basari-karti-${safe}.png`;
      a.href = c.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    img.onerror = () => showToast("Başarı kartı oluşturulamadı.", "#ef4444");
    img.src = svgSnapshotUrl();
  }

  // ===== Tam ekran =====
  function toggleFullscreen() {
    const el = document.documentElement;
    const isFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (!isFs) {
      (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    }
  }
  function syncFullscreenBtn() {
    const isFs = document.fullscreenElement || document.webkitFullscreenElement;
    fullscreenBtn.textContent = isFs ? "Tam Ekrandan Çık" : "Tam Ekran";
    setTimeout(applyTransform, 120);
  }
  document.addEventListener("fullscreenchange", syncFullscreenBtn);
  document.addEventListener("webkitfullscreenchange", syncFullscreenBtn);

  // ===== Başlat =====
  function syncScopeOptions() {
    const regionKeys = Object.keys(REGIONS);
    for (const opt of modeSelectEl.options) {
      if (regionKeys.includes(opt.value)) opt.disabled = typeSelectEl.value === "bolge";
    }
    if (modeSelectEl.selectedOptions[0].disabled) modeSelectEl.value = "81";
  }

  function startGame(customList = null) {
    pendingTimers.forEach(clearTimeout);
    pendingTimers = [];
    stopFireworks();
    lastResult = null;
    cancelAnimationFrame(rafId);
    modalBackdrop.classList.remove("open");
    isPaused = false;
    gameFinished = false;
    mapContainer.classList.remove("is-paused");
    choicesEl.classList.remove("is-paused");
    pauseBtn.textContent = "Duraklat";
    resetZoom();

    gameType = typeSelectEl.value;
    scope = modeSelectEl.value;
    customKeys = customList && customList.length ? customList : null;

    document.body.classList.toggle("study-mode", !isRanked());
    mapContainer.classList.toggle("map-readonly", isChoiceMode());
    choicesEl.hidden = !isChoiceMode();
    choicesEl.replaceChildren();
    markerLayer.replaceChildren();

    const regionSet = customKeys ? null : REGIONS[scope] || null;
    const customSet = customKeys ? new Set(customKeys) : null;

    const pool = [];
    for (const city of allCities) {
      city.state = null;
      city.markEl = null;
      city.inScope = customSet ? customSet.has(city.key) : !regionSet || regionSet.has(city.key);
      // Komşu modunda ve hatalı tekrarında tüm harita açık kalır
      city.inRegion = gameType === "komsu" || customSet ? true : city.inScope;

      for (const g of city.groups) {
        g.classList.remove(
          "locked", "out-of-region", "state-green", "state-yellow", "state-orange", "state-red",
          "flash-yellow", "flash-orange", "flash-red", "reveal-pulse", "target-highlight", "found", "missed"
        );
        if (!city.inRegion) g.classList.add("out-of-region");
      }
      if (city.inScope) pool.push(city);
    }

    const shuffled = shuffle(pool);
    queue = scope === "20" && !customKeys ? shuffled.slice(0, 20) : shuffled;
    currentIndex = 0;
    wrongCount = 0;
    combo = 0;
    lives = 0;
    totalScore = 0;
    stats = { green: 0, yellow: 0, orange: 0, red: 0 };
    mistakes = [];

    updateScoreUI();
    updateComboUI();
    updateLivesUI();
    updateRecordText();
    totalTimerEl.textContent = "00:00";
    gameStartMs = performance.now();
    loadCurrentCity();
    if (isRanked()) rafId = requestAnimationFrame(tick);
  }

  // ===== Zoom & Pan pointer olayları (masaüstü + dokunmatik tahta) =====
  mapViewport.addEventListener("pointerdown", (e) => {
    if (isPaused) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      dragMoved = false;
      dragStartPos = { x: e.clientX, y: e.clientY };
      panStart = { x: panX, y: panY };
      if (scale > 1) mapViewport.classList.add("is-dragging");
    } else if (activePointers.size === 2) {
      dragMoved = true;
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  mapViewport.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      const dx = e.clientX - dragStartPos.x;
      const dy = e.clientY - dragStartPos.y;
      if (Math.hypot(dx, dy) > 6) dragMoved = true;
      if (scale > 1 && dragMoved) {
        panX = panStart.x + dx;
        panY = panStart.y + dy;
        applyTransform();
      }
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist && lastPinchDist > 0) {
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        zoomAround(scale * (dist / lastPinchDist), midX, midY);
      }
      lastPinchDist = dist;
    }
  });

  function clearPointer(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = null;
    if (activePointers.size === 0) {
      mapViewport.classList.remove("is-dragging");
      setTimeout(() => {
        dragMoved = false;
      }, 30);
    }
  }

  mapViewport.addEventListener("pointerup", clearPointer);
  mapViewport.addEventListener("pointercancel", clearPointer);

  mapViewport.addEventListener(
    "wheel",
    (e) => {
      if (isPaused) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      zoomAround(scale * factor, e.clientX, e.clientY);
    },
    { passive: false }
  );

  zoomInBtn.addEventListener("click", () => zoomAround(scale * 1.35));
  zoomOutBtn.addEventListener("click", () => zoomAround(scale / 1.35));
  zoomResetBtn.addEventListener("click", resetZoom);

  // ===== İl tıklama ve tooltip =====
  for (const g of provinceGroups) {
    g.addEventListener("click", () => {
      if (dragMoved) return;
      handleMapClick(g.dataset.cityKey);
    });
    g.addEventListener("mousemove", (e) => {
      if (isPaused) return;
      const city = citiesMap.get(g.dataset.cityKey);
      if (city && city.state !== null && !g.classList.contains("target-highlight")) {
        tooltipEl.textContent = city.name;
        tooltipEl.style.display = "block";
        tooltipEl.style.left = `${e.clientX + 14}px`;
        tooltipEl.style.top = `${e.clientY + 14}px`;
      } else {
        tooltipEl.style.display = "none";
      }
    });
    g.addEventListener("mouseleave", () => {
      tooltipEl.style.display = "none";
    });
  }

  // ===== Düğmeler =====
  pauseBtn.addEventListener("click", () => togglePause());
  resumeBtn.addEventListener("click", () => togglePause(false));
  restartBtn.addEventListener("click", () => startGame());
  modeSelectEl.addEventListener("change", () => startGame());
  typeSelectEl.addEventListener("change", () => {
    syncScopeOptions();
    startGame();
  });
  modalPlayAgain.addEventListener("click", () => startGame());
  replayMistakesBtn.addEventListener("click", () => {
    startGame([...new Set(mistakes.map((m) => m.key))]);
  });
  resetRecordsBtn.addEventListener("click", () => {
    const records = loadRecords();
    delete records[recordKey()];
    saveRecords(records);
    updateRecordText();
    recordBannerEl.textContent = "Bu modun rekoru silindi.";
    recordBannerEl.hidden = false;
  });

  fullscreenBtn.addEventListener("click", toggleFullscreen);
  downloadCardBtn.addEventListener("click", downloadCard);

  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "Ses: Açık" : "Ses: Kapalı";
  });

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT") return;
    if (e.key === "f" || e.key === "F") {
      toggleFullscreen();
      return;
    }
    if (e.code === "Space" || e.key === "p" || e.key === "P") {
      if (tag === "SELECT") return;
      e.preventDefault();
      togglePause();
      return;
    }
    // Seçenekli modlarda 1-7 tuşlarıyla cevap
    if (isChoiceMode() && /^[1-9]$/.test(e.key) && tag !== "SELECT") {
      const btn = choicesEl.querySelectorAll(".choice-btn")[Number(e.key) - 1];
      if (btn) btn.click();
    }
  });

  window.addEventListener("resize", () => {
    applyTransform();
    if (fwCanvas.classList.contains("on")) fwResize();
  });

  syncScopeOptions();
  startGame();
})();
