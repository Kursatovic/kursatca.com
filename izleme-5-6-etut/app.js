(function () {
  "use strict";

  const STORAGE_KEY = "etut-izleme-5-6-v1";
  const ALL_QUESTIONS = window.ETUT_QUESTIONS || [];
  const ROMAN_NUMERALS = ["I.", "II.", "III.", "IV.", "V."];

  const state = {
    filter: "all",        // "all" | "5" | "6" | "retry"
    mode: "study",        // "study" | "exam"
    examSubmitted: false,
    orderIds: ALL_QUESTIONS.map((q) => q.id),
    retryIds: [],
    currentIndex: 0,
    answers: {},          // { [qid]: "A" | "B" | "C" | "D" }
    revealed: {},         // { [qid]: true }
    eliminated: {},       // { [qid]: { A: true, ... } }
    flagged: {},          // { [qid]: true }
    drawings: {},         // { [qid]: dataURL } (oturum içi)
    fontScale: 1,
    drawActive: false,
    drawTool: "pen-red",
    timerSeconds: 0,
    timerRunning: false
  };

  let timerInterval = null;
  let zoomLevel = 1;

  // DOM referansları
  const el = {
    filterBtns: document.querySelectorAll("[data-filter]"),
    modeBtns: document.querySelectorAll("[data-mode]"),
    timerBtn: document.getElementById("timerBtn"),
    timerText: document.getElementById("timerText"),
    fontDownBtn: document.getElementById("fontDownBtn"),
    fontResetBtn: document.getElementById("fontResetBtn"),
    fontUpBtn: document.getElementById("fontUpBtn"),
    fullscreenBtn: document.getElementById("fullscreenBtn"),
    summaryBtn: document.getElementById("summaryBtn"),
    summaryBtnLabel: document.getElementById("summaryBtnLabel"),

    progressCount: document.getElementById("progressCount"),
    progressFill: document.getElementById("progressFill"),
    statCorrect: document.getElementById("statCorrect"),
    statWrong: document.getElementById("statWrong"),
    statBlank: document.getElementById("statBlank"),
    questionGrid: document.getElementById("questionGrid"),

    drawToggleBtn: document.getElementById("drawToggleBtn"),
    drawControls: document.getElementById("drawControls"),
    penSwatches: document.querySelectorAll("[data-tool]"),
    clearDrawBtn: document.getElementById("clearDrawBtn"),
    shuffleBtn: document.getElementById("shuffleBtn"),
    resetBtn: document.getElementById("resetBtn"),

    qIndexPill: document.getElementById("qIndexPill"),
    qSourceBadge: document.getElementById("qSourceBadge"),
    qTopicBadge: document.getElementById("qTopicBadge"),
    flagBtn: document.getElementById("flagBtn"),
    revealBtn: document.getElementById("revealBtn"),

    drawableArea: document.getElementById("drawableArea"),
    drawCanvas: document.getElementById("drawCanvas"),
    questionBody: document.getElementById("questionBody"),
    optionsList: document.getElementById("optionsList"),

    explanationBox: document.getElementById("explanationBox"),
    expStatusBadge: document.getElementById("expStatusBadge"),
    expText: document.getElementById("expText"),

    prevBtn: document.getElementById("prevBtn"),
    nextBtn: document.getElementById("nextBtn"),
    finishExamBtn: document.getElementById("finishExamBtn"),
    examModeHint: document.getElementById("examModeHint"),

    lightboxModal: document.getElementById("lightboxModal"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxCaption: document.getElementById("lightboxCaption"),
    zoomInBtn: document.getElementById("zoomInBtn"),
    zoomOutBtn: document.getElementById("zoomOutBtn"),
    zoomLevelText: document.getElementById("zoomLevelText"),

    summaryModal: document.getElementById("summaryModal"),
    summaryContent: document.getElementById("summaryContent"),
    summarySubtitle: document.getElementById("summarySubtitle"),
    retryWrongBtn: document.getElementById("retryWrongBtn")
  };

  // ============ YARDIMCILAR ============
  const byId = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

  function getActiveQuestions() {
    const ordered = state.orderIds.map((id) => byId.get(id)).filter(Boolean);
    if (state.filter === "5") return ordered.filter((q) => q.exam === 5);
    if (state.filter === "6") return ordered.filter((q) => q.exam === 6);
    if (state.filter === "retry") {
      const set = new Set(state.retryIds);
      return ordered.filter((q) => set.has(q.id));
    }
    return ordered;
  }

  function getCurrentQuestion() {
    const list = getActiveQuestions();
    if (!list.length) return null;
    if (state.currentIndex >= list.length) state.currentIndex = list.length - 1;
    if (state.currentIndex < 0) state.currentIndex = 0;
    return list[state.currentIndex];
  }

  function isQuestionRevealed(qid) {
    if (state.mode === "study") {
      return Boolean(state.answers[qid] || state.revealed[qid]);
    }
    return state.examSubmitted;
  }

  function saveState() {
    try {
      const payload = {
        filter: state.filter === "retry" ? "all" : state.filter,
        mode: state.mode,
        examSubmitted: state.examSubmitted,
        orderIds: state.orderIds,
        currentIndex: state.currentIndex,
        answers: state.answers,
        revealed: state.revealed,
        eliminated: state.eliminated,
        flagged: state.flagged,
        fontScale: state.fontScale,
        timerSeconds: state.timerSeconds
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Yerel depolama kapalıysa sessizce devam et
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      if (["all", "5", "6"].includes(saved.filter)) state.filter = saved.filter;
      if (["study", "exam"].includes(saved.mode)) state.mode = saved.mode;
      state.examSubmitted = Boolean(saved.examSubmitted);
      if (Array.isArray(saved.orderIds) && saved.orderIds.length === ALL_QUESTIONS.length) {
        const valid = saved.orderIds.every((id) => byId.has(id));
        if (valid) state.orderIds = saved.orderIds;
      }
      if (Number.isInteger(saved.currentIndex)) state.currentIndex = saved.currentIndex;
      if (saved.answers && typeof saved.answers === "object") state.answers = saved.answers;
      if (saved.revealed && typeof saved.revealed === "object") state.revealed = saved.revealed;
      if (saved.eliminated && typeof saved.eliminated === "object") state.eliminated = saved.eliminated;
      if (saved.flagged && typeof saved.flagged === "object") state.flagged = saved.flagged;
      if (typeof saved.fontScale === "number") {
        state.fontScale = Math.min(1.45, Math.max(0.85, saved.fontScale));
      }
      if (typeof saved.timerSeconds === "number" && saved.timerSeconds >= 0) {
        state.timerSeconds = saved.timerSeconds;
      }
    } catch (_) {
      // Bozuk kayıt varsa varsayılanla devam et
    }
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateFontScale() {
    document.documentElement.style.setProperty("--font-scale", String(state.fontScale));
  }

  // ============ ÇİZİM KATMANI (TAHTA KALEMİ) ============
  const ctx = el.drawCanvas.getContext("2d");
  let isDrawing = false;
  let lastPt = null;
  let activeQidForCanvas = null;

  function resizeCanvas(restoreCurrent) {
    const rect = el.drawableArea.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = window.devicePixelRatio || 1;
    el.drawCanvas.width = Math.round(w * dpr);
    el.drawCanvas.height = Math.round(h * dpr);
    el.drawCanvas.style.width = w + "px";
    el.drawCanvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (restoreCurrent && activeQidForCanvas && state.drawings[activeQidForCanvas]) {
      const img = new Image();
      const targetId = activeQidForCanvas;
      img.onload = function () {
        if (activeQidForCanvas !== targetId) return;
        ctx.drawImage(img, 0, 0, w, h);
      };
      img.src = state.drawings[activeQidForCanvas];
    }
  }

  function saveCurrentDrawing() {
    if (!activeQidForCanvas) return;
    if (el.drawCanvas.width === 0 || el.drawCanvas.height === 0) return;
    state.drawings[activeQidForCanvas] = el.drawCanvas.toDataURL("image/png");
  }

  function getCanvasPoint(evt) {
    const rect = el.drawCanvas.getBoundingClientRect();
    return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
  }

  function applyPenStyle() {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (state.drawTool === "pen-blue") {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(29, 78, 216, 0.9)";
      ctx.lineWidth = 3;
    } else if (state.drawTool === "highlighter") {
      ctx.globalCompositeOperation = "multiply";
      ctx.strokeStyle = "rgba(253, 224, 71, 0.38)";
      ctx.lineWidth = 18;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(220, 38, 38, 0.9)";
      ctx.lineWidth = 3;
    }
  }

  el.drawCanvas.addEventListener("pointerdown", (e) => {
    if (!state.drawActive) return;
    e.preventDefault();
    el.drawCanvas.setPointerCapture(e.pointerId);
    isDrawing = true;
    lastPt = getCanvasPoint(e);
    applyPenStyle();
    ctx.beginPath();
    ctx.moveTo(lastPt.x, lastPt.y);
    ctx.lineTo(lastPt.x + 0.1, lastPt.y + 0.1);
    ctx.stroke();
  });

  el.drawCanvas.addEventListener("pointermove", (e) => {
    if (!isDrawing || !state.drawActive) return;
    const pt = getCanvasPoint(e);
    applyPenStyle();
    ctx.beginPath();
    ctx.moveTo(lastPt.x, lastPt.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPt = pt;
  });

  function finishStroke() {
    if (!isDrawing) return;
    isDrawing = false;
    lastPt = null;
    ctx.globalCompositeOperation = "source-over";
    saveCurrentDrawing();
  }

  el.drawCanvas.addEventListener("pointerup", finishStroke);
  el.drawCanvas.addEventListener("pointercancel", finishStroke);

  function setDrawActive(flag) {
    state.drawActive = flag;
    el.drawToggleBtn.classList.toggle("active", flag);
    el.drawToggleBtn.setAttribute("aria-pressed", String(flag));
    el.drawToggleBtn.textContent = flag ? "Açık" : "Kapalı";
    el.drawControls.classList.toggle("disabled", !flag);
    el.drawCanvas.classList.toggle("drawing-active", flag);
  }

  // ============ RENDER ============
  function renderTopbarControls() {
    el.filterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === state.filter);
    });
    el.modeBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === state.mode);
    });
    el.timerText.textContent = formatTime(state.timerSeconds);
    el.timerBtn.classList.toggle("running", state.timerRunning);

    const showFinish = state.mode === "exam" && !state.examSubmitted;
    el.finishExamBtn.classList.toggle("hidden", !showFinish);
    el.examModeHint.classList.toggle("hidden", showFinish);
    el.revealBtn.classList.toggle("hidden", state.mode === "exam" && !state.examSubmitted);
  }

  function renderSidebar() {
    const list = getActiveQuestions();
    const current = getCurrentQuestion();
    let answeredCount = 0;
    let correctCount = 0;
    let wrongCount = 0;

    list.forEach((q) => {
      const ans = state.answers[q.id];
      if (ans) {
        answeredCount++;
        if (isQuestionRevealed(q.id)) {
          if (ans === q.answer) correctCount++;
          else wrongCount++;
        }
      }
    });

    const blankCount = list.length - answeredCount;
    el.progressCount.textContent = `${answeredCount} / ${list.length}`;
    el.progressFill.style.width = list.length ? `${(answeredCount / list.length) * 100}%` : "0%";

    if (state.mode === "exam" && !state.examSubmitted) {
      el.statCorrect.textContent = "—";
      el.statWrong.textContent = "—";
      el.statBlank.textContent = String(blankCount);
    } else {
      el.statCorrect.textContent = String(correctCount);
      el.statWrong.textContent = String(wrongCount);
      el.statBlank.textContent = String(blankCount);
    }

    el.questionGrid.innerHTML = "";
    list.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "q-dot";
      btn.textContent = String(idx + 1);
      btn.title = `${q.examLabel} • Soru ${q.number} (${q.topic})`;

      if (current && q.id === current.id) btn.classList.add("is-current");
      if (state.flagged[q.id]) btn.classList.add("is-flagged");

      const ans = state.answers[q.id];
      if (ans) {
        if (isQuestionRevealed(q.id)) {
          btn.classList.add(ans === q.answer ? "is-correct" : "is-wrong");
        } else {
          btn.classList.add("is-answered");
        }
      }

      btn.addEventListener("click", () => goToQuestion(idx));
      el.questionGrid.appendChild(btn);
    });
  }

  function renderQuestion() {
    const list = getActiveQuestions();
    const q = getCurrentQuestion();
    if (!q) return;

    activeQidForCanvas = q.id;
    const revealed = isQuestionRevealed(q.id);
    const chosen = state.answers[q.id] || null;
    const elimMap = state.eliminated[q.id] || {};

    // Üst etiketler
    const filterTag = state.filter === "retry" ? "Tekrar • " : "";
    el.qIndexPill.textContent = `${filterTag}Soru ${state.currentIndex + 1} / ${list.length}`;
    el.qSourceBadge.textContent = `${q.examLabel} • Soru ${q.number}`;
    el.qTopicBadge.textContent = q.topic;

    el.flagBtn.classList.toggle("flagged", Boolean(state.flagged[q.id]));
    el.flagBtn.querySelector("span").textContent = state.flagged[q.id] ? "İşaretli" : "İşaretle";

    el.revealBtn.querySelector("span").textContent = revealed ? "Cevap Açık" : "Cevabı Göster";
    el.revealBtn.disabled = revealed;

    // Soru gövdesi
    const parts = [];

    if (q.image) {
      parts.push(`
        <figure class="q-figure">
          <div class="q-figure-wrap" id="qImageTrigger" role="button" tabindex="0" title="Büyütmek için tıklayın">
            <img src="${q.image}" alt="${escapeHtml(q.imageAlt || "Soru görseli")}" />
          </div>
          <figcaption>
            ${q.imageCaption ? `<em>${escapeHtml(q.imageCaption)}</em>` : ""}
            <span class="q-zoom-pill">Görseli büyütmek için tıklayın</span>
          </figcaption>
        </figure>
      `);
    }

    if (q.passage) {
      const styleClass = `style-${q.passageStyle || "card"}`;
      parts.push(`
        <div class="q-passage ${styleClass}">
          <div>${escapeHtml(q.passage)}</div>
          ${q.passageSource ? `<div class="q-passage-source">${escapeHtml(q.passageSource)}</div>` : ""}
        </div>
      `);
    }

    if (q.stemBefore) {
      parts.push(`<p class="q-stem-before">${escapeHtml(q.stemBefore)}</p>`);
    }

    if (Array.isArray(q.romanItems) && q.romanItems.length) {
      const itemsHtml = q.romanItems
        .map((txt, i) => `<li><span class="roman-num">${ROMAN_NUMERALS[i] || `${i + 1}.`}</span><span>${escapeHtml(txt)}</span></li>`)
        .join("");
      parts.push(`<ol class="q-roman-list">${itemsHtml}</ol>`);
    }

    if (Array.isArray(q.bulletItems) && q.bulletItems.length) {
      const itemsHtml = q.bulletItems.map((txt) => `<li>${escapeHtml(txt)}</li>`).join("");
      parts.push(`<ul class="q-bullet-list">${itemsHtml}</ul>`);
    }

    parts.push(`<p class="q-question-stem">${q.questionHtml}</p>`);
    el.questionBody.innerHTML = parts.join("");

    // Görsel lightbox bağlantısı
    const imgTrigger = document.getElementById("qImageTrigger");
    if (imgTrigger) {
      const openImg = () => openLightbox(q.image, q.imageCaption || `${q.examLabel} • Soru ${q.number}`);
      imgTrigger.addEventListener("click", openImg);
      imgTrigger.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openImg();
        }
      });
    }

    // Şıklar
    const hasShortOptions = q.options.every((o) => !o.pairs && (o.text || "").length <= 28);
    const hasPairs = q.options.some((o) => Array.isArray(o.pairs));
    el.optionsList.className = "options-list" + (hasShortOptions || hasPairs ? " two-col" : "");
    el.optionsList.innerHTML = "";

    q.options.forEach((opt) => {
      const row = document.createElement("div");
      row.className = "option-row";

      const isSelected = chosen === opt.key;
      const isCorrectOpt = opt.key === q.answer;
      const isEliminated = Boolean(elimMap[opt.key]);

      if (isEliminated && !revealed) row.classList.add("eliminated");
      if (revealed) {
        row.classList.add("locked");
        if (isCorrectOpt) row.classList.add("correct");
        else if (isSelected) row.classList.add("wrong");
      } else if (isSelected) {
        row.classList.add("selected");
      }

      const mainBtn = document.createElement("button");
      mainBtn.type = "button";
      mainBtn.className = "option-main";
      mainBtn.setAttribute("role", "radio");
      mainBtn.setAttribute("aria-checked", String(isSelected));

      let contentHtml = "";
      if (opt.pairs) {
        contentHtml = `<div class="option-pairs">${opt.pairs
          .map((p) => `<div class="option-pair"><strong>${escapeHtml(p.label)}:</strong> ${escapeHtml(p.value)}</div>`)
          .join("")}</div>`;
      } else {
        contentHtml = escapeHtml(opt.text);
      }

      let statusHtml = "";
      if (revealed && isCorrectOpt) {
        statusHtml = `<span class="option-status-tag">Doğru</span>`;
      } else if (revealed && isSelected && !isCorrectOpt) {
        statusHtml = `<span class="option-status-tag">Seçiminiz</span>`;
      }

      mainBtn.innerHTML = `
        <span class="option-letter">${opt.key}</span>
        <span class="option-content">${contentHtml}</span>
        ${statusHtml}
      `;

      mainBtn.addEventListener("click", () => selectOption(q.id, opt.key));
      mainBtn.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        toggleEliminate(q.id, opt.key);
      });

      const strikeBtn = document.createElement("button");
      strikeBtn.type = "button";
      strikeBtn.className = "strike-btn";
      strikeBtn.title = isEliminated ? "Elemeyi kaldır" : "Şıkkı ele (üstünü çiz)";
      strikeBtn.textContent = "×";
      strikeBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleEliminate(q.id, opt.key);
      });

      row.appendChild(mainBtn);
      if (!revealed) row.appendChild(strikeBtn);
      el.optionsList.appendChild(row);
    });

    // Çözüm kutusu
    if (revealed) {
      el.explanationBox.classList.remove("hidden");
      const isWrong = chosen && chosen !== q.answer;
      el.explanationBox.classList.toggle("is-wrong-feedback", Boolean(isWrong));
      if (!chosen) {
        el.expStatusBadge.textContent = `Doğru Cevap: ${q.answer}`;
      } else if (chosen === q.answer) {
        el.expStatusBadge.textContent = `Doğru! (${q.answer})`;
      } else {
        el.expStatusBadge.textContent = `Yanlış (Seçilen: ${chosen} • Doğru: ${q.answer})`;
      }
      el.expText.textContent = q.explanation;
    } else {
      el.explanationBox.classList.add("hidden");
    }

    // Alt butonlar
    el.prevBtn.disabled = state.currentIndex <= 0;
    const isLast = state.currentIndex >= list.length - 1;
    el.nextBtn.querySelector("span").textContent = isLast ? "Özeti Gör" : "Sonraki";

    // Canvas boyutunu yeni içeriğe uydur
    requestAnimationFrame(() => resizeCanvas(true));
  }

  function renderAll() {
    renderTopbarControls();
    renderSidebar();
    renderQuestion();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ============ AKSİYONLAR ============
  function selectOption(qid, optKey) {
    if (state.mode === "study" && isQuestionRevealed(qid)) return;
    if (state.mode === "exam" && state.examSubmitted) return;

    state.answers[qid] = optKey;
    if (state.eliminated[qid]) {
      delete state.eliminated[qid][optKey];
    }
    if (state.mode === "study") {
      state.revealed[qid] = true;
    }
    saveState();
    renderAll();
  }

  function toggleEliminate(qid, optKey) {
    if (isQuestionRevealed(qid)) return;
    if (!state.eliminated[qid]) state.eliminated[qid] = {};
    if (state.eliminated[qid][optKey]) delete state.eliminated[qid][optKey];
    else state.eliminated[qid][optKey] = true;
    saveState();
    renderQuestion();
  }

  function revealCurrentAnswer() {
    const q = getCurrentQuestion();
    if (!q) return;
    state.revealed[q.id] = true;
    saveState();
    renderAll();
  }

  function toggleFlagCurrent() {
    const q = getCurrentQuestion();
    if (!q) return;
    if (state.flagged[q.id]) delete state.flagged[q.id];
    else state.flagged[q.id] = true;
    saveState();
    renderSidebar();
    renderQuestion();
  }

  function goToQuestion(idx) {
    const list = getActiveQuestions();
    if (idx < 0 || idx >= list.length) return;
    state.currentIndex = idx;
    saveState();
    renderSidebar();
    renderQuestion();
  }

  function setFilter(nextFilter) {
    state.filter = nextFilter;
    state.currentIndex = 0;
    saveState();
    renderAll();
  }

  function setMode(nextMode) {
    if (state.mode === nextMode) return;
    state.mode = nextMode;
    if (nextMode === "exam") {
      state.examSubmitted = false;
    }
    saveState();
    renderAll();
  }

  function finishExam() {
    state.examSubmitted = true;
    stopTimer();
    saveState();
    renderAll();
    openSummaryModal();
  }

  function shuffleQuestions() {
    const arr = [...state.orderIds];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    state.orderIds = arr;
    state.currentIndex = 0;
    saveState();
    renderAll();
  }

  function resetAll() {
    if (!window.confirm("Tüm işaretlenen cevaplar, elemeler ve çizimler sıfırlansın mı?")) return;
    state.answers = {};
    state.revealed = {};
    state.eliminated = {};
    state.flagged = {};
    state.drawings = {};
    state.examSubmitted = false;
    state.filter = state.filter === "retry" ? "all" : state.filter;
    state.orderIds = ALL_QUESTIONS.map((q) => q.id);
    state.currentIndex = 0;
    stopTimer();
    state.timerSeconds = 0;
    saveState();
    renderAll();
  }

  // ============ KRONOMETRE ============
  function startTimer() {
    if (state.timerRunning) return;
    state.timerRunning = true;
    el.timerBtn.classList.add("running");
    timerInterval = setInterval(() => {
      state.timerSeconds++;
      el.timerText.textContent = formatTime(state.timerSeconds);
      if (state.timerSeconds % 5 === 0) saveState();
    }, 1000);
  }

  function stopTimer() {
    state.timerRunning = false;
    el.timerBtn.classList.remove("running");
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  // ============ LIGHTBOX ============
  function openLightbox(src, caption) {
    zoomLevel = 1;
    el.lightboxImg.src = src;
    el.lightboxImg.style.transform = "scale(1)";
    el.lightboxCaption.textContent = caption || "";
    el.zoomLevelText.textContent = "100%";
    el.lightboxModal.classList.remove("hidden");
  }

  function setZoom(next) {
    zoomLevel = Math.min(2.6, Math.max(0.75, next));
    el.lightboxImg.style.transform = `scale(${zoomLevel})`;
    el.zoomLevelText.textContent = `${Math.round(zoomLevel * 100)}%`;
  }

  // ============ ÖZET MODALI ============
  function openSummaryModal() {
    const list = getActiveQuestions();
    const evalAllowed = state.mode === "study" || state.examSubmitted;

    let correct = 0;
    let wrong = 0;
    let blank = 0;
    const retryCandidates = [];

    const examStats = {
      5: { total: 0, correct: 0, wrong: 0, blank: 0 },
      6: { total: 0, correct: 0, wrong: 0, blank: 0 }
    };

    list.forEach((q) => {
      const ans = state.answers[q.id];
      const bucket = examStats[q.exam];
      if (bucket) bucket.total++;

      if (!ans) {
        blank++;
        if (bucket) bucket.blank++;
        retryCandidates.push(q.id);
      } else if (ans === q.answer) {
        correct++;
        if (bucket) bucket.correct++;
      } else {
        wrong++;
        if (bucket) bucket.wrong++;
        retryCandidates.push(q.id);
      }
    });

    const pct = list.length ? Math.round((correct / list.length) * 100) : 0;
    el.summarySubtitle.textContent =
      `${list.length} soru • Geçen süre: ${formatTime(state.timerSeconds)}` +
      (!evalAllowed ? " • (Deneme modu tamamlanmadı, sonuçlar değerlendirme sonrası kesinleşir)" : "");

    const breakdownHtml = [5, 6]
      .filter((num) => examStats[num].total > 0)
      .map((num) => {
        const b = examStats[num];
        const bPct = Math.round((b.correct / b.total) * 100);
        return `
          <div class="breakdown-card">
            <h3><span>İzleme ${num}</span><span>${evalAllowed ? `%${bPct}` : `${b.total - b.blank}/${b.total}`}</span></h3>
            <div class="breakdown-bar"><div style="width:${evalAllowed ? bPct : Math.round(((b.total - b.blank) / b.total) * 100)}%"></div></div>
            <div class="breakdown-meta">
              ${evalAllowed ? `Doğru: ${b.correct} • Yanlış: ${b.wrong} • Boş: ${b.blank}` : `İşaretli: ${b.total - b.blank} • Boş: ${b.blank}`}
            </div>
          </div>
        `;
      })
      .join("");

    const rowsHtml = list
      .map((q, idx) => {
        const ans = state.answers[q.id];
        let chip = `<span class="status-chip empty">Boş</span>`;
        if (ans) {
          if (!evalAllowed) {
            chip = `<span class="status-chip empty">İşaretli (${ans})</span>`;
          } else if (ans === q.answer) {
            chip = `<span class="status-chip ok">Doğru (${ans})</span>`;
          } else {
            chip = `<span class="status-chip bad">Yanlış (${ans} → ${q.answer})</span>`;
          }
        }
        return `
          <tr class="review-row" data-jump-idx="${idx}">
            <td><strong>${idx + 1}</strong></td>
            <td>${q.examLabel} • S.${q.number}</td>
            <td>${escapeHtml(q.topic)}</td>
            <td>${chip}</td>
          </tr>
        `;
      })
      .join("");

    el.summaryContent.innerHTML = `
      <div class="summary-kpis">
        <div class="kpi-box kpi-rate"><strong>${evalAllowed ? `%${pct}` : `${list.length - blank}/${list.length}`}</strong><span>${evalAllowed ? "Başarı" : "İşaretli"}</span></div>
        <div class="kpi-box kpi-correct"><strong>${evalAllowed ? correct : "—"}</strong><span>Doğru</span></div>
        <div class="kpi-box kpi-wrong"><strong>${evalAllowed ? wrong : "—"}</strong><span>Yanlış</span></div>
        <div class="kpi-box"><strong>${blank}</strong><span>Boş</span></div>
      </div>
      ${breakdownHtml ? `<div class="exam-breakdown">${breakdownHtml}</div>` : ""}
      <table class="review-table">
        <thead>
          <tr><th>#</th><th>Kaynak</th><th>Konu</th><th>Durum</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;

    el.summaryContent.querySelectorAll("[data-jump-idx]").forEach((tr) => {
      tr.addEventListener("click", () => {
        const idx = Number(tr.dataset.jumpIdx);
        closeModal("summaryModal");
        goToQuestion(idx);
      });
    });

    el.retryWrongBtn.disabled = !evalAllowed || retryCandidates.length === 0;
    el.retryWrongBtn.dataset.ids = JSON.stringify(retryCandidates);
    el.summaryModal.classList.remove("hidden");
  }

  function closeModal(id) {
    const node = document.getElementById(id);
    if (node) node.classList.add("hidden");
  }

  // ============ OLAY DİNLEYİCİLERİ ============
  el.filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => setFilter(btn.dataset.filter));
  });

  el.modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  el.timerBtn.addEventListener("click", () => {
    if (state.timerRunning) stopTimer();
    else startTimer();
  });

  el.timerBtn.addEventListener("dblclick", () => {
    stopTimer();
    state.timerSeconds = 0;
    el.timerText.textContent = "00:00";
    saveState();
  });

  el.fontDownBtn.addEventListener("click", () => {
    state.fontScale = Math.max(0.85, +(state.fontScale - 0.1).toFixed(2));
    updateFontScale();
    saveState();
    requestAnimationFrame(() => resizeCanvas(true));
  });

  el.fontResetBtn.addEventListener("click", () => {
    state.fontScale = 1;
    updateFontScale();
    saveState();
    requestAnimationFrame(() => resizeCanvas(true));
  });

  el.fontUpBtn.addEventListener("click", () => {
    state.fontScale = Math.min(1.45, +(state.fontScale + 0.1).toFixed(2));
    updateFontScale();
    saveState();
    requestAnimationFrame(() => resizeCanvas(true));
  });

  el.fullscreenBtn.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  el.summaryBtn.addEventListener("click", openSummaryModal);
  el.flagBtn.addEventListener("click", toggleFlagCurrent);
  el.revealBtn.addEventListener("click", revealCurrentAnswer);
  el.finishExamBtn.addEventListener("click", finishExam);

  el.prevBtn.addEventListener("click", () => goToQuestion(state.currentIndex - 1));
  el.nextBtn.addEventListener("click", () => {
    const list = getActiveQuestions();
    if (state.currentIndex >= list.length - 1) openSummaryModal();
    else goToQuestion(state.currentIndex + 1);
  });

  el.drawToggleBtn.addEventListener("click", () => setDrawActive(!state.drawActive));
  el.penSwatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.drawTool = btn.dataset.tool;
      el.penSwatches.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  el.clearDrawBtn.addEventListener("click", () => {
    if (!activeQidForCanvas) return;
    delete state.drawings[activeQidForCanvas];
    resizeCanvas(false);
  });

  el.shuffleBtn.addEventListener("click", shuffleQuestions);
  el.resetBtn.addEventListener("click", resetAll);

  el.zoomInBtn.addEventListener("click", () => setZoom(zoomLevel + 0.25));
  el.zoomOutBtn.addEventListener("click", () => setZoom(zoomLevel - 0.25));

  el.retryWrongBtn.addEventListener("click", () => {
    const ids = JSON.parse(el.retryWrongBtn.dataset.ids || "[]");
    if (!ids.length) return;
    ids.forEach((id) => {
      delete state.answers[id];
      delete state.revealed[id];
      delete state.eliminated[id];
    });
    state.retryIds = ids;
    state.filter = "retry";
    state.mode = "study";
    state.examSubmitted = false;
    state.currentIndex = 0;
    closeModal("summaryModal");
    renderAll();
  });

  document.querySelectorAll("[data-close-modal]").forEach((node) => {
    node.addEventListener("click", () => closeModal(node.dataset.closeModal));
  });

  // Klavye kısayolları
  document.addEventListener("keydown", (e) => {
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

    if (e.key === "Escape") {
      closeModal("lightboxModal");
      closeModal("summaryModal");
      return;
    }

    if (!el.lightboxModal.classList.contains("hidden") || !el.summaryModal.classList.contains("hidden")) {
      return;
    }

    const key = e.key.toLowerCase();
    const q = getCurrentQuestion();
    if (!q) return;

    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToQuestion(state.currentIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToQuestion(state.currentIndex - 1);
    } else if (["a", "b", "c", "d"].includes(key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      selectOption(q.id, key.toUpperCase());
    } else if (["1", "2", "3", "4"].includes(key)) {
      selectOption(q.id, ["A", "B", "C", "D"][Number(key) - 1]);
    } else if (key === "c" && state.mode === "study") {
      revealCurrentAnswer();
    } else if (key === "e") {
      setDrawActive(!state.drawActive);
    } else if (key === "f") {
      el.fullscreenBtn.click();
    }
  });

  window.addEventListener("resize", () => resizeCanvas(true));

  // Başlat
  loadState();
  updateFontScale();
  renderAll();
})();
