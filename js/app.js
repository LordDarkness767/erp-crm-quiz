(function () {
  "use strict";

  const LETTERS = ["A", "B", "C", "D"];
  const MODE_LABELS = { study: "Modo estudio", exam: "Modo examen", review: "Modo repaso" };
  const MODE_NAMES = { study: "estudio", exam: "examen", review: "repaso" };

  const STORAGE_KEYS = {
    theme: "erpquiz:theme",
    settings: "erpquiz:settings",
    lastResult: "erpquiz:lastResult",
  };

  const els = {};

  const state = {
    questions: [],
    settings: { selected: [], shuffleQuestions: true, shuffleOptions: false },
    theme: "light",
    session: null,
    lastResult: null,
    reviewFilter: "failed",
    screen: "home",
    toastTimer: null,
    lastFocus: null,
    quitDestination: null,
    picker: null,
  };

  const ICONS = {
    check: "icon-check",
    x: "icon-x",
    arrowRight: "icon-arrow-right",
    chevron: "icon-chevron-down",
    refresh: "icon-refresh",
    arrowLeft: "icon-arrow-left",
  };

  // ---------------------------------------------------------------------------
  // Utilidades
  // ---------------------------------------------------------------------------

  function icon(name) {
    return `<svg class="icon" aria-hidden="true"><use href="#${name}"></use></svg>`;
  }

  const ESC_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);
  }

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Almacenamiento no disponible: la app sigue funcionando en memoria. */
    }
  }

  function storageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* ignorar */
    }
  }

  function shuffleArray(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function plural(count, singular, pluralForm) {
    return `${count} ${count === 1 ? singular : pluralForm}`;
  }

  function getResultStats(result) {
    const answers = (result && result.answers) || [];
    const total = answers.length;
    const correct = answers.filter((a) => a.isCorrect).length;
    const incorrect = total - correct;
    const percentage = total ? Math.round((correct / total) * 100) : 0;
    return { total, correct, incorrect, percentage };
  }

  function getFailedAnswers(result) {
    const answers = (result && result.answers) || [];
    return answers.filter((a) => !a.isCorrect);
  }

  function formatDuration(ms) {
    const totalSeconds = Math.max(0, Math.round(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return minutes > 0 ? `${minutes} min ${String(seconds).padStart(2, "0")} s` : `${seconds} s`;
  }

  function formatDate(timestamp) {
    try {
      return new Date(timestamp).toLocaleString("es-ES", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      return "";
    }
  }

  // ---------------------------------------------------------------------------
  // Tema
  // ---------------------------------------------------------------------------

  function applyTheme(persist) {
    document.documentElement.dataset.theme = state.theme;
    const isDark = state.theme === "dark";
    if (els.themeToggle) {
      els.themeToggle.setAttribute("aria-label", isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
      els.themeToggle.setAttribute("title", isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#0a1326" : "#f3f6fc");
    if (persist !== false) storageSet(STORAGE_KEYS.theme, state.theme);
  }

  function initTheme() {
    const saved = storageGet(STORAGE_KEYS.theme);
    if (saved === "light" || saved === "dark") {
      state.theme = saved;
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      state.theme = "dark";
    } else {
      state.theme = "light";
    }
    applyTheme(false);
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme(true);
  }

  // ---------------------------------------------------------------------------
  // Ajustes y último resultado
  // ---------------------------------------------------------------------------

  function loadSettings() {
    let data = null;
    try {
      data = JSON.parse(storageGet(STORAGE_KEYS.settings) || "null");
    } catch (error) {
      data = null;
    }
    const allIds = state.questions.map((q) => q.id);
    state.settings.selected = allIds.slice();

    let migrated = false;
    if (data && typeof data === "object") {
      if (Array.isArray(data.selected)) {
        state.settings.selected = normalizeIds(data.selected);
      } else {
        // Compatibilidad con ajustes antiguos basados solo en temas completos.
        const t1 = typeof data.t1 === "boolean" ? data.t1 : true;
        const t2 = typeof data.t2 === "boolean" ? data.t2 : true;
        state.settings.selected = state.questions
          .filter((q) => (q.deck === 1 && t1) || (q.deck === 2 && t2))
          .map((q) => q.id);
        migrated = true;
      }
      ["shuffleQuestions", "shuffleOptions"].forEach((key) => {
        if (typeof data[key] === "boolean") state.settings[key] = data[key];
      });
    }
    if (migrated) saveSettings();
  }

  function saveSettings() {
    storageSet(
      STORAGE_KEYS.settings,
      JSON.stringify({
        selected: state.settings.selected,
        shuffleQuestions: state.settings.shuffleQuestions,
        shuffleOptions: state.settings.shuffleOptions,
      })
    );
  }

  function isValidResult(result) {
    if (!result || !MODE_LABELS[result.mode]) return false;
    if (!Array.isArray(result.answers) || result.answers.length === 0) return false;
    return result.answers.every(
      (a) =>
        a &&
        typeof a.id === "string" &&
        typeof a.question === "string" &&
        typeof a.explanation === "string" &&
        typeof a.deck === "number" &&
        typeof a.slide === "number" &&
        Array.isArray(a.options) &&
        a.options.length === 4 &&
        Number.isInteger(a.correct) &&
        a.correct >= 0 &&
        a.correct < 4 &&
        Number.isInteger(a.selected) &&
        a.selected >= -1 &&
        a.selected < 4 &&
        typeof a.isCorrect === "boolean"
    );
  }

  function loadLastResult() {
    let parsed = null;
    try {
      parsed = JSON.parse(storageGet(STORAGE_KEYS.lastResult) || "null");
    } catch (error) {
      parsed = null;
    }
    if (parsed && isValidResult(parsed)) {
      state.lastResult = parsed;
    } else if (parsed) {
      storageRemove(STORAGE_KEYS.lastResult);
    }
  }

  function saveLastResult() {
    if (!state.lastResult) return;
    storageSet(STORAGE_KEYS.lastResult, JSON.stringify(state.lastResult));
  }

  function countDeck(deck) {
    return state.questions.filter((q) => q.deck === deck).length;
  }

  function normalizeIds(ids) {
    if (!Array.isArray(ids) || !ids.length) return [];
    const wanted = new Set(ids);
    return state.questions.filter((q) => wanted.has(q.id)).map((q) => q.id);
  }

  function allQuestionIds() {
    return state.questions.map((q) => q.id);
  }

  function selectedIds() {
    return normalizeIds(state.settings.selected);
  }

  function getSlideInfo(id) {
    const map = window.QUIZ_SLIDE_INFO;
    return (map && map[id]) || "";
  }

  function getTopicGroups() {
    const groups = window.QUIZ_TOPIC_GROUPS;
    return Array.isArray(groups) ? groups : [];
  }

  // ---------------------------------------------------------------------------
  // Sincronización de la pantalla de inicio
  // ---------------------------------------------------------------------------

  function syncUI() {
    const settings = state.settings;
    const selectedSet = new Set(selectedIds());
    const n1 = countDeck(1);
    const n2 = countDeck(2);
    const sel1 = state.questions.filter((q) => q.deck === 1 && selectedSet.has(q.id)).length;
    const sel2 = state.questions.filter((q) => q.deck === 2 && selectedSet.has(q.id)).length;
    const selectedCount = sel1 + sel2;

    els.filterT1.checked = sel1 > 0;
    els.filterT1.indeterminate = sel1 > 0 && sel1 < n1;
    els.filterT2.checked = sel2 > 0;
    els.filterT2.indeterminate = sel2 > 0 && sel2 < n2;
    els.shuffleQuestionsToggle.checked = settings.shuffleQuestions;
    els.shuffleOptionsToggle.checked = settings.shuffleOptions;

    if (selectedCount === 0) {
      els.sessionSummary.textContent = "Ninguna pregunta seleccionada";
    } else if (sel1 > 0 && sel2 > 0) {
      els.sessionSummary.textContent = `${selectedCount} preguntas · Tema 1 y Tema 2`;
    } else if (sel1 > 0) {
      els.sessionSummary.textContent = `${selectedCount} preguntas · Tema 1`;
    } else {
      els.sessionSummary.textContent = `${selectedCount} preguntas · Tema 2`;
    }

    els.topicsSelectedNote.textContent =
      selectedCount === 0
        ? "Ninguna diapositiva incluida"
        : `${selectedCount} de ${state.questions.length} diapositivas incluidas`;

    els.orderStatus.textContent = settings.shuffleQuestions
      ? "Orden aleatorio activo: las preguntas de tu selección se mezclarán al iniciar."
      : "Orden original de PowerPoint activo: Tema 1 (diapositivas 2–48) y después Tema 2 (2–40).";

    const countText = selectedCount > 0
      ? `${plural(selectedCount, "pregunta disponible", "preguntas disponibles")}`
      : "Elige al menos una diapositiva";

    els.modeStudyCount.textContent = countText;
    els.modeExamCount.textContent = countText;

    const failedCount = getFailedAnswers(state.lastResult).length;

    if (failedCount > 0) {
      const modeName = MODE_NAMES[state.lastResult.mode] || "sesión";
      els.modeReviewCount.textContent = `${plural(failedCount, "pregunta para repasar", "preguntas para repasar")}`;
      els.reviewModeNote.textContent = `Tienes ${plural(failedCount, "fallo", "fallos")} de tu última sesión (${modeName}). El repaso usa solo esas preguntas.`;
    } else if (state.lastResult) {
      els.modeReviewCount.textContent = "Sin fallos pendientes";
      els.reviewModeNote.textContent = "¡Tu última sesión fue perfecta! No hay fallos que repasar; puedes lanzar una nueva sesión para mantener el nivel.";
    } else {
      els.modeReviewCount.textContent = "Sin fallos pendientes";
      els.reviewModeNote.textContent = "Completa primero una sesión de estudio o examen y aquí aparecerán tus fallos para repasar.";
    }

    document.querySelectorAll(".mode-card").forEach((card) => {
      const mode = card.dataset.mode;
      const btn = card.querySelector(".mode-start");
      if (!btn) return;
      const enabled = mode === "review" ? failedCount > 0 : selectedCount > 0;
      btn.disabled = !enabled;
      card.classList.toggle("is-disabled", !enabled);
    });

    if (state.lastResult) {
      const stats = getResultStats(state.lastResult);
      els.heroLastResultBtn.hidden = false;
      els.heroLastResultBtn.textContent = `Ver último resultado · ${stats.percentage}%`;
    } else {
      els.heroLastResultBtn.hidden = true;
      els.heroLastResultBtn.textContent = "Ver último resultado";
    }

    els.statQuestions.textContent = String(state.questions.length);
  }

  // ---------------------------------------------------------------------------
  // Navegación entre pantallas
  // ---------------------------------------------------------------------------

  function showScreen(name) {
    state.screen = name;
    document.querySelectorAll(".screen").forEach((screen) => {
      screen.classList.toggle("active", screen.id === `screen-${name}`);
    });

    if (name === "quiz" && state.session) {
      els.topbarPill.hidden = false;
      els.topbarPill.textContent = MODE_LABELS[state.session.mode];
    } else if (name === "results") {
      els.topbarPill.hidden = false;
      els.topbarPill.textContent = "Resultados";
    } else {
      els.topbarPill.hidden = true;
    }

    if (els.guideNavBtn) {
      const inGuide = name === "guide";
      els.guideNavBtn.classList.toggle("is-active", inGuide);
      if (inGuide) els.guideNavBtn.setAttribute("aria-current", "page");
      else els.guideNavBtn.removeAttribute("aria-current");
    }

    window.scrollTo({ top: 0, behavior: "auto" });

    if (name === "home") syncUI();
  }

  function showToast(message, duration) {
    window.clearTimeout(state.toastTimer);
    els.toast.textContent = message;
    els.toast.hidden = false;
    // Reinicia la animación de entrada.
    els.toast.style.animation = "none";
    void els.toast.offsetWidth;
    els.toast.style.animation = "";
    state.toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, duration || 3400);
  }

  // ---------------------------------------------------------------------------
  // Construcción y control de la sesión
  // ---------------------------------------------------------------------------

  function buildItems(pool, shuffleOptions) {
    return pool.map((q) => {
      const options = q.options.slice();
      if (shuffleOptions) shuffleArray(options);
      const correct = options.indexOf(q.options[q.correct]);
      return {
        q,
        options,
        correct: correct >= 0 ? correct : q.correct,
      };
    });
  }

  function startSession(mode, overrides) {
    overrides = overrides || {};
    if (!MODE_LABELS[mode]) return;
    if (!state.questions.length) {
      showToast("No se han podido cargar las preguntas.");
      return;
    }

    const useShuffleOptions =
      overrides.shuffleOptions !== undefined ? !!overrides.shuffleOptions : state.settings.shuffleOptions;
    const byId = new Map(state.questions.map((q) => [q.id, q]));

    let pool = [];
    let config;
    let ids = [];

    if (mode === "review") {
      if (Array.isArray(overrides.questionIds)) {
        ids = normalizeIds(overrides.questionIds);
      } else {
        const failed = getFailedAnswers(state.lastResult);
        if (!failed.length) {
          showToast("No hay preguntas falladas para repasar. Completa antes una sesión de estudio o examen.");
          syncUI();
          return;
        }
        ids = normalizeIds(failed.map((answer) => answer.id));
      }
      pool = ids.map((id) => byId.get(id)).filter(Boolean);
      if (!pool.length) {
        showToast("Selecciona al menos una pregunta para repasar.");
        return;
      }
      config = {
        questionIds: ids.slice(),
        shuffleQuestions: false,
        shuffleOptions: useShuffleOptions,
      };
    } else {
      ids = Array.isArray(overrides.questionIds) ? normalizeIds(overrides.questionIds) : selectedIds();
      if (!ids.length) {
        showToast("Selecciona al menos una diapositiva para empezar.");
        return;
      }
      pool = ids.map((id) => byId.get(id)).filter(Boolean);
      const useShuffleQuestions =
        overrides.shuffleQuestions !== undefined
          ? !!overrides.shuffleQuestions
          : state.settings.shuffleQuestions;
      const chosenIds = pool.map((q) => q.id);
      if (useShuffleQuestions) shuffleArray(pool);
      config = {
        questionIds: chosenIds,
        shuffleQuestions: useShuffleQuestions,
        shuffleOptions: useShuffleOptions,
      };
    }

    const items = buildItems(pool, useShuffleOptions);

    state.session = {
      mode,
      items,
      index: 0,
      selected: null,
      confirmed: false,
      answers: new Array(items.length).fill(null),
      config,
      startedAt: Date.now(),
    };

    showScreen("quiz");
    renderQuestion();
  }

  function updateLiveScore() {
    const session = state.session;
    if (!session) return;
    const answered = session.answers.filter(Boolean).length;
    const correct = session.answers.filter((a) => a && a.isCorrect).length;
    els.quizScoreLive.textContent = `Aciertos: ${correct} de ${answered}`;
  }

  function renderQuestion() {
    const session = state.session;
    if (!session) return;

    session.selected = null;
    session.confirmed = false;

    const item = session.items[session.index];
    const q = item.q;
    const total = session.items.length;
    const position = session.index + 1;
    const pct = Math.max(1, Math.round((position / total) * 100));

    els.quizModePill.textContent = MODE_LABELS[session.mode];
    els.quizModePill.dataset.mode = session.mode;
    els.quizTopic.textContent =
      q.deck === 1
        ? "Tema 1 · Introducción a los ERP-CRM"
        : "Tema 2 · Instalación y configuración de ERP-CRM";
    els.quizCounter.textContent = `Pregunta ${position} de ${total}`;

    els.quizProgressBar.style.width = pct + "%";
    els.quizProgress.setAttribute("aria-valuenow", String(pct));
    els.quizProgressLabel.textContent = `Progreso: ${pct}%`;

    els.questionSource.textContent = `Tema ${q.deck} · Diapositiva ${q.slide}`;
    els.questionDifficulty.textContent = q.difficulty;
    els.questionTitle.textContent = q.title;
    els.quizQuestion.textContent = q.question;

    els.feedbackPanel.hidden = true;
    els.feedbackPanel.className = "feedback";

    els.confirmAnswerBtn.hidden = false;
    els.confirmAnswerBtn.disabled = true;
    els.nextQuestionBtn.hidden = true;
    els.nextQuestionBtn.innerHTML = `Siguiente pregunta ${icon(ICONS.arrowRight)}`;

    els.questionHint.textContent =
      session.mode === "exam"
        ? "Selecciona una opción y pulsa «Confirmar respuesta». Al confirmar sabrás al instante si has acertado o fallado y, si fallas, verás la respuesta correcta y su explicación. Teclas 1–4 para responder."
        : "Selecciona una opción y pulsa «Confirmar respuesta». También puedes usar las teclas 1–4.";

    els.optionsList.innerHTML = "";
    item.options.forEach((optionText, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option";
      btn.dataset.index = String(index);
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.innerHTML =
        `<span class="option-letter">${LETTERS[index]}</span>` +
        `<span class="option-text">${esc(optionText)}</span>` +
        `<span class="option-mark" aria-hidden="true"></span>`;
      btn.addEventListener("click", () => selectOption(index));
      els.optionsList.appendChild(btn);
    });

    updateLiveScore();
  }

  function selectOption(index) {
    const session = state.session;
    if (!session || session.confirmed) return;
    const item = session.items[session.index];
    if (index < 0 || index >= item.options.length) return;
    session.selected = index;
    updateOptionsUI();
    els.confirmAnswerBtn.disabled = false;
  }

  function updateOptionsUI() {
    const session = state.session;
    if (!session) return;
    const item = session.items[session.index];
    const revealed = session.confirmed;

    Array.from(els.optionsList.children).forEach((btn, index) => {
      btn.classList.remove("selected", "correct", "incorrect", "muted");
      const mark = btn.querySelector(".option-mark");

      if (!revealed) {
        if (index === session.selected) btn.classList.add("selected");
        if (mark) mark.textContent = "";
      } else {
        const isCorrectOption = index === item.correct;
        const isSelected = index === session.selected;
        // En todos los modos, al confirmar se marca la opción correcta en verde
        // y, si has fallado, la elegida en rojo.
        if (isCorrectOption) {
          btn.classList.add("correct");
          if (mark) mark.textContent = "✓";
        } else if (isSelected) {
          btn.classList.add("incorrect");
          if (mark) mark.textContent = "✕";
        } else {
          btn.classList.add("muted");
          if (mark) mark.textContent = "";
        }
      }

      btn.disabled = session.confirmed;
      btn.setAttribute("aria-checked", index === session.selected ? "true" : "false");
    });
  }

  function feedbackAnswer(kind, letter, text, label) {
    return `
      <div class="feedback-answer ${kind}">
        <span class="feedback-answer-letter" aria-hidden="true">${letter}</span>
        <div class="feedback-answer-copy">
          <span>${label}</span>
          <strong>${esc(text)}</strong>
        </div>
      </div>`;
  }

  function showFeedback(item, selected, isCorrect) {
    const session = state.session;
    const isExam = session.mode === "exam";
    const panel = els.feedbackPanel;
    panel.hidden = false;
    panel.className = `feedback ${isCorrect ? "correct" : "incorrect"}`;
    els.feedbackIcon.innerHTML = icon(isCorrect ? ICONS.check : ICONS.x);
    els.feedbackTitle.textContent = isCorrect ? "¡Correcto!" : "Respuesta incorrecta";
    els.feedbackSubtitle.textContent = isCorrect
      ? "Has elegido la opción correcta."
      : "No has elegido la opción correcta. Revisa el detalle:";

    if (isCorrect) {
      els.feedbackAnswers.hidden = true;
      els.feedbackAnswers.innerHTML = "";
    } else {
      els.feedbackAnswers.hidden = false;
      els.feedbackAnswers.innerHTML =
        feedbackAnswer("is-wrong", LETTERS[selected], item.options[selected], "Tu respuesta") +
        feedbackAnswer(
          "is-right",
          LETTERS[item.correct],
          item.options[item.correct],
          "Respuesta correcta"
        );
    }

    if (isExam && isCorrect) {
      els.feedbackExplanation.innerHTML =
        "<strong>Modo examen</strong><p>La explicación completa se desbloquea al finalizar.</p>";
    } else {
      els.feedbackExplanation.innerHTML =
        `<strong>¿Por qué es correcta la ${LETTERS[item.correct]}?</strong>` +
        `<p>${esc(item.q.explanation)}</p>`;
    }
  }

  function confirmAnswer() {
    const session = state.session;
    if (!session || session.confirmed || session.selected == null) return;

    const item = session.items[session.index];
    const selected = session.selected;
    const isCorrect = selected === item.correct;

    session.answers[session.index] = { selected, isCorrect };
    session.confirmed = true;

    updateOptionsUI();

    els.confirmAnswerBtn.hidden = true;
    els.nextQuestionBtn.hidden = false;

    const isLast = session.index === session.items.length - 1;

    if (session.mode === "exam") {
      els.nextQuestionBtn.innerHTML = `${isLast ? "Finalizar examen" : "Siguiente pregunta"} ${icon(ICONS.arrowRight)}`;
      els.questionHint.textContent = isCorrect
        ? "¡Acierto! La explicación completa se mostrará al final."
        : "Fallo registrado. Lee la explicación y pulsa para continuar.";
    } else {
      els.nextQuestionBtn.innerHTML = `${isLast ? "Ver resultados" : "Siguiente pregunta"} ${icon(ICONS.arrowRight)}`;
      els.questionHint.textContent = "Lee la explicación y pulsa para continuar.";
    }
    showFeedback(item, selected, isCorrect);

    updateLiveScore();
    els.nextQuestionBtn.focus({ preventScroll: true });
  }

  function nextQuestion() {
    const session = state.session;
    if (!session || !session.confirmed) return;

    if (session.index < session.items.length - 1) {
      session.index += 1;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      finishSession();
    }
  }

  function stopSession() {
    if (!state.session) return;
    finishSession({ stoppedEarly: true });
  }

  function finishSession(options) {
    options = options || {};
    const session = state.session;
    if (!session) return;

    const answers = session.items.map((item, index) => {
      const answer = session.answers[index] || { selected: -1, isCorrect: false };
      return {
        id: item.q.id,
        deck: item.q.deck,
        slide: item.q.slide,
        title: item.q.title,
        difficulty: item.q.difficulty,
        question: item.q.question,
        explanation: item.q.explanation,
        options: item.options.slice(),
        correct: item.correct,
        selected: answer.selected,
        isCorrect: answer.isCorrect,
        correctText: item.options[item.correct],
        selectedText: answer.selected >= 0 ? item.options[answer.selected] : "",
      };
    });

    const total = answers.length;
    const answered = answers.filter((a) => a.selected >= 0).length;
    const correct = answers.filter((a) => a.isCorrect).length;
    const incorrect = total - correct;
    const percentage = total ? Math.round((correct / total) * 100) : 0;
    const stoppedEarly = !!options.stoppedEarly && answered < total;

    const result = {
      version: 1,
      mode: session.mode,
      timestamp: Date.now(),
      durationMs: Date.now() - session.startedAt,
      total,
      answered,
      correct,
      incorrect,
      percentage,
      stoppedEarly,
      config: session.config,
      answers,
    };

    state.session = null;
    state.lastResult = result;
    saveLastResult();
    renderResults(result);
    showScreen("results");
  }

  // ---------------------------------------------------------------------------
  // Resultados y revisión
  // ---------------------------------------------------------------------------

  function renderResults(result, options) {
    options = options || {};
    const stats = getResultStats(result);
    const { total, correct, incorrect, percentage } = stats;
    const pass = percentage >= 50;
    const grade = total ? (correct / total) * 10 : 0;

    els.resultsEyebrow.innerHTML =
      `<span class="eyebrow-dot"></span> ${
        options.fromHistory ? "Último resultado guardado" : "Resultado de la sesión"
      } · ${esc(MODE_LABELS[result.mode] || "Sesión")}`;

    let title = "Resultado final";
    let subtitle = "";
    if (percentage >= 90) {
      title = "¡Excelente trabajo!";
      subtitle =
        result.mode === "exam"
          ? "Has demostrado un dominio muy alto del temario. Revisa las soluciones del examen para consolidar lo aprendido."
          : "Dominas el temario. Revisa las explicaciones de lo que has fallado y mantén el nivel.";
    } else if (percentage >= 75) {
      title = "¡Muy buen trabajo!";
      subtitle =
        "Tienes una base sólida. Céntrate en las preguntas falladas y vuelve a intentarlo para acercarte al máximo.";
    } else if (percentage >= 50) {
      title = "Aprobado. Buen paso, sigue así.";
      subtitle =
        "Ya superas el aprobado, pero aún hay margen de mejora. Repasa las preguntas falladas y consolida los conceptos clave.";
    } else {
      title = "Aún queda margen. Vamos a repasarlo.";
      subtitle =
        "No pasa nada: revisa las soluciones, fíjate en la explicación de cada fallo y vuelve a practicar esas preguntas.";
    }

    const answeredCount =
      typeof result.answered === "number"
        ? result.answered
        : result.answers.filter((a) => a.selected >= 0).length;

    if (result.stoppedEarly) {
      subtitle += ` Has detenido la sesión antes de terminar (${answeredCount} de ${total} respondidas); las preguntas sin responder cuentan como falladas.`;
    }

    els.resultsTitle.textContent = title;
    els.resultsSubtitle.textContent = subtitle;
    els.finalVerdict.textContent = pass ? "Aprobado" : "Suspenso";
    els.finalVerdict.className = `verdict-badge ${pass ? "pass" : "fail"}`;

    els.scorePercent.textContent = `${percentage}%`;
    els.scoreRing.style.setProperty("--pct", String(percentage));
    els.scoreRing.classList.toggle("pass", pass);
    els.scoreRing.classList.toggle("fail", !pass);

    els.statCorrect.textContent = String(correct);
    els.statIncorrect.textContent = String(incorrect);
    els.statTotal.textContent = String(total);
    els.statGrade.textContent = `${grade.toFixed(1).replace(".", ",")} / 10`;

    const metaChips = [];
    const modeLabel = (MODE_LABELS[result.mode] || "Sesión").replace(/^Modo\s+/i, "");
    metaChips.push(`Modo: ${modeLabel.charAt(0).toUpperCase()}${modeLabel.slice(1)}`);
    if (result.stoppedEarly) {
      metaChips.push(`Detenida: ${answeredCount} de ${total} respondidas`);
    }
    if (typeof result.durationMs === "number") {
      metaChips.push(`Tiempo: ${formatDuration(result.durationMs)}`);
    }
    const dateText = formatDate(result.timestamp);
    if (dateText) metaChips.push(dateText);

    [1, 2].forEach((deck) => {
      const deckAnswers = result.answers.filter((a) => a.deck === deck);
      if (deckAnswers.length) {
        const deckCorrect = deckAnswers.filter((a) => a.isCorrect).length;
        metaChips.push(`Tema ${deck}: ${deckCorrect}/${deckAnswers.length}`);
      }
    });
    metaChips.push("Aprobado desde 5,0 / 10");

    els.resultsMeta.innerHTML = metaChips
      .map((text) => `<span class="meta-chip">${esc(text)}</span>`)
      .join("");

    els.repeatFailedBtn.hidden = incorrect === 0;
    els.repeatFailedLabel.textContent = `Repasar falladas (${incorrect})`;
    els.repeatSameBtn.innerHTML = `${icon(ICONS.refresh)} ${
      result.mode === "review" ? "Repetir repaso" : "Repetir sesión"
    }`;
    els.newSessionBtn.innerHTML = `${icon(ICONS.arrowLeft)} Nueva sesión`;

    els.reviewTabFailed.textContent = result.stoppedEarly
      ? `Falladas / sin responder (${incorrect})`
      : `Falladas (${incorrect})`;
    els.reviewTabAll.textContent = `Todas (${total})`;

    state.reviewFilter = result.mode === "exam" ? "all" : incorrect > 0 ? "failed" : "all";
    renderReview(result, state.reviewFilter);
  }

  function renderReview(result, filter) {
    const answers = (result && result.answers) || [];
    const wrong = answers.filter((a) => !a.isCorrect);
    const list = filter === "failed" ? wrong : answers;

    els.reviewTitle.textContent =
      filter === "all"
        ? result.mode === "exam"
          ? "Todas las soluciones del examen"
          : "Todas las soluciones"
        : "Preguntas falladas";

    els.reviewTabFailed.classList.toggle("active", filter === "failed");
    els.reviewTabAll.classList.toggle("active", filter === "all");
    els.reviewTabFailed.setAttribute("aria-selected", filter === "failed" ? "true" : "false");
    els.reviewTabAll.setAttribute("aria-selected", filter === "all" ? "true" : "false");

    if (!list.length) {
      els.reviewToggleAllBtn.hidden = true;
      if (filter === "failed") {
        els.reviewList.innerHTML = `
          <div class="empty-state">
            <span class="empty-icon" aria-hidden="true">🎉</span>
            <h3>¡Sin fallos en esta sesión!</h3>
            <p>Has respondido todo correctamente. Puedes revisar todas las soluciones o lanzar una nueva sesión para seguir practicando.</p>
          </div>`;
      } else {
        els.reviewList.innerHTML = `
          <div class="empty-state">
            <span class="empty-icon" aria-hidden="true">📄</span>
            <h3>No hay respuestas que revisar</h3>
            <p>Cuando completes una sesión aquí verás el detalle de cada pregunta con su explicación.</p>
          </div>`;
      }
      return;
    }

    els.reviewToggleAllBtn.hidden = false;
    els.reviewToggleAllBtn.textContent = "Expandir todas";

    els.reviewList.innerHTML = list
      .map((a, index) => {
        const yourAnswer =
          a.selected >= 0 && a.options[a.selected] !== undefined
            ? `${LETTERS[a.selected]}. ${a.options[a.selected]}`
            : "Sin responder";
        const correctAnswer = `${LETTERS[a.correct]}. ${a.options[a.correct]}`;
        const answerBlocks = a.isCorrect
          ? `<div class="review-answer right"><span>Tu respuesta · correcta</span><strong>${esc(yourAnswer)}</strong></div>`
          : `<div class="review-answer wrong"><span>Tu respuesta</span><strong>${esc(yourAnswer)}</strong></div>` +
            `<div class="review-answer right"><span>Respuesta correcta</span><strong>${esc(correctAnswer)}</strong></div>`;

        return `
          <details class="review-item ${a.isCorrect ? "is-correct" : "is-wrong"}"${index === 0 ? " open" : ""}>
            <summary>
              <span class="review-status">${a.isCorrect ? "✓ Correcta" : "✕ Fallada"}</span>
              <span class="review-source">Tema ${esc(a.deck)} · Diapositiva ${esc(a.slide)}</span>
              <span class="review-qtitle">${esc(a.title)}</span>
              <span class="review-chevron" aria-hidden="true">${icon(ICONS.chevron)}</span>
            </summary>
            <div class="review-body">
              <p class="review-question">${esc(a.question)}</p>
              <div class="review-answers">${answerBlocks}</div>
              <div class="review-explanation"><strong>Explicación</strong><p>${esc(a.explanation)}</p></div>
            </div>
          </details>`;
      })
      .join("");
  }

  function setReviewFilter(filter) {
    if (!state.lastResult) return;
    if (filter !== "failed" && filter !== "all") return;
    state.reviewFilter = filter;
    renderReview(state.lastResult, filter);
  }

  function toggleAllReviewItems() {
    const items = Array.from(els.reviewList.querySelectorAll("details.review-item"));
    if (!items.length) return;
    const anyClosed = items.some((item) => !item.open);
    items.forEach((item) => {
      item.open = anyClosed;
    });
    els.reviewToggleAllBtn.textContent = anyClosed ? "Contraer todas" : "Expandir todas";
  }

  function setDeckSelection(deck, enabled) {
    const current = new Set(selectedIds());
    state.questions.forEach((q) => {
      if (q.deck !== deck) return;
      if (enabled) current.add(q.id);
      else current.delete(q.id);
    });
    state.settings.selected = state.questions.filter((q) => current.has(q.id)).map((q) => q.id);
    saveSettings();
    syncUI();
  }

  // ---------------------------------------------------------------------------
  // Selector de temas antes de empezar la sesión
  // ---------------------------------------------------------------------------

  function normalizeSearch(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function openTopicPicker(options) {
    options = options || {};
    const eligible = normalizeIds(options.eligible || allQuestionIds());
    if (!eligible.length) {
      showToast("No hay preguntas disponibles para esta selección.");
      return;
    }
    const eligibleSet = new Set(eligible);
    const initial = Array.isArray(options.initial) ? options.initial : eligible;
    const selected = new Set(initial.filter((id) => eligibleSet.has(id)));
    const action = options.action === "save" ? "save" : "start";
    if (action === "start" && !MODE_LABELS[options.mode]) return;

    state.picker = {
      action,
      mode: action === "start" ? options.mode : null,
      eligible,
      selected,
      expanded: new Set(),
      searchCollapsed: new Set(),
      persist: options.persist !== false,
      kicker: options.kicker || "Antes de empezar",
      title: options.title || "¿Qué temas quieres que entren?",
      description:
        options.description ||
        "Elige los bloques que quieres incluir: pulsa «Solo este tema» para uno solo o marca varios para combinarlos. Solo se preguntará lo que dejes seleccionado.",
      confirmLabel: options.confirmLabel || "Empezar",
      footNote:
        options.footNote || "La selección se guarda en este navegador para la próxima sesión.",
    };

    state.lastFocus = document.activeElement;
    els.topicSearchInput.value = "";
    renderTopicPicker();
    els.topicModal.hidden = false;
    document.documentElement.classList.add("has-modal");
    window.requestAnimationFrame(() => {
      const modal = els.topicModal.querySelector(".topic-modal");
      if (modal) modal.focus({ preventScroll: true });
    });
  }

  function closeTopicPicker(restoreFocus) {
    const focusTarget = state.lastFocus;
    state.picker = null;
    state.lastFocus = null;
    els.topicModal.hidden = true;
    document.documentElement.classList.remove("has-modal");
    if (restoreFocus && focusTarget && typeof focusTarget.focus === "function") {
      focusTarget.focus({ preventScroll: true });
    }
  }

  function getPickerGroups() {
    const groups = getTopicGroups();
    if (groups.length) return groups;
    return [1, 2].map((deck) => ({
      id: `deck-${deck}`,
      deck,
      title: `Tema ${deck}`,
      description: "",
      ids: state.questions.filter((q) => q.deck === deck).map((q) => q.id),
    }));
  }

  function renderTopicPicker() {
    const picker = state.picker;
    if (!picker) return;
    const eligibleSet = new Set(picker.eligible);
    const byId = new Map(state.questions.map((q) => [q.id, q]));
    const groups = getPickerGroups();
    const slideNoun = picker.mode === "review" ? "preguntas" : "diapositivas";
    let html = "";

    groups.forEach((group) => {
      const ids = (group.ids || []).filter((id) => eligibleSet.has(id));
      if (!ids.length) return;
      const listId = `topic-slides-${group.id}`;

      const slides = ids
        .map((id) => {
          const q = byId.get(id);
          if (!q) return "";
          const info = getSlideInfo(id);
          const searchText = normalizeSearch(
            `Tema ${q.deck} diapositiva ${q.slide} ${q.title} ${info} ${group.title} ${id}`
          );
          return `
            <label class="topic-slide" data-slide-id="${esc(id)}" data-search="${esc(searchText)}">
              <input type="checkbox" data-topic-id="${esc(id)}" />
              <span class="topic-check-ui" aria-hidden="true"></span>
              <span class="topic-slide-num">Diapositiva ${esc(String(q.slide))}</span>
              <span class="topic-slide-copy">
                <strong>${esc(q.title)}</strong>
                ${info ? `<small>${esc(info)}</small>` : ""}
              </span>
            </label>`;
        })
        .join("");

      const first = byId.get(ids[0]);
      const last = byId.get(ids[ids.length - 1]);
      const range =
        first && last
          ? first.slide === last.slide
            ? `Diapositiva ${first.slide}`
            : `Diapositivas ${first.slide}–${last.slide}`
          : "";

      html += `
        <section class="topic-group" data-group-id="${esc(group.id)}" aria-label="${esc(group.title)}">
          <div class="topic-group-head">
            <label class="topic-group-check">
              <input type="checkbox" data-group-check="${esc(group.id)}" aria-label="Seleccionar todo el bloque: ${esc(group.title)}" />
              <span class="topic-check-ui" aria-hidden="true"></span>
            </label>
            <div class="topic-group-copy">
              <div class="topic-group-title">
                <span class="topic-deck-badge">Tema ${esc(String(group.deck))}</span>
                <h3>${esc(group.title)}</h3>
                ${range ? `<span class="topic-range">${esc(range)}</span>` : ""}
              </div>
              ${group.description ? `<p>${esc(group.description)}</p>` : ""}
            </div>
            <span class="topic-group-count" data-group-count>0/${ids.length}</span>
          </div>
          <div class="topic-group-actions">
            <button class="topic-action-btn topic-solo-btn" type="button" data-group-solo="${esc(group.id)}" aria-pressed="false" title="Seleccionar solo este tema">
              <span class="topic-solo-mark" aria-hidden="true">✓</span>
              <span>Solo este tema</span>
            </button>
            <button class="topic-action-btn topic-select-btn" type="button" data-group-toggle="${esc(group.id)}">
              <span data-group-toggle-label>Quitar</span>
            </button>
            <button class="topic-action-btn topic-expand-btn" type="button" data-group-expand="${esc(group.id)}" aria-expanded="false" aria-controls="${esc(listId)}">
              <span data-group-expand-label>Ver ${slideNoun} (${ids.length})</span>
              ${icon(ICONS.chevron)}
            </button>
          </div>
          <div class="topic-slide-list" id="${esc(listId)}" data-slide-list hidden>${slides}</div>
        </section>`;
    });

    els.topicList.innerHTML = html;
    els.topicModalKicker.textContent = picker.kicker;
    els.topicModalTitle.textContent = picker.title;
    els.topicModalDesc.textContent = picker.description;
    els.topicFootNote.textContent = picker.footNote;
    els.topicSearchInput.placeholder = "Buscar diapositiva, tema o palabra clave…";
    els.topicList.scrollTop = 0;
    filterTopicList();
    syncTopicPickerUI();
  }

  function filterTopicList() {
    const picker = state.picker;
    if (!picker) return;
    const query = normalizeSearch(els.topicSearchInput.value);
    const slideNoun = picker.mode === "review" ? "preguntas" : "diapositivas";
    let anyVisible = false;

    els.topicList.querySelectorAll(".topic-group").forEach((groupEl) => {
      const groupId = groupEl.dataset.groupId;
      const rows = Array.from(groupEl.querySelectorAll(".topic-slide"));
      let groupVisible = false;
      rows.forEach((row) => {
        const matches = !query || (row.dataset.search || "").includes(query);
        row.classList.toggle("is-hidden", !matches);
        if (matches) groupVisible = true;
      });
      groupEl.classList.toggle("is-hidden", !groupVisible);
      if (groupVisible) anyVisible = true;

      const expanded = query
        ? groupVisible && !picker.searchCollapsed.has(groupId)
        : picker.expanded.has(groupId);
      groupEl.classList.toggle("is-expanded", expanded);
      const slideList = groupEl.querySelector("[data-slide-list]");
      if (slideList) slideList.hidden = !expanded;
      const expandBtn = groupEl.querySelector("[data-group-expand]");
      if (expandBtn) {
        expandBtn.setAttribute("aria-expanded", expanded ? "true" : "false");
        const label = expandBtn.querySelector("[data-group-expand-label]");
        if (label) {
          label.textContent = expanded
            ? `Ocultar ${slideNoun}`
            : `Ver ${slideNoun} (${rows.length})`;
        }
      }
    });

    els.topicEmpty.hidden = anyVisible;
  }

  function syncTopicPickerUI() {
    const picker = state.picker;
    if (!picker) return;
    const byId = new Map(state.questions.map((q) => [q.id, q]));
    let sel1 = 0;
    let sel2 = 0;

    els.topicList.querySelectorAll("[data-topic-id]").forEach((input) => {
      const id = input.dataset.topicId;
      const on = picker.selected.has(id);
      input.checked = on;
      const row = input.closest(".topic-slide");
      if (row) row.classList.toggle("is-selected", on);
      if (on) {
        const q = byId.get(id);
        if (q && q.deck === 1) sel1 += 1;
        else if (q && q.deck === 2) sel2 += 1;
      }
    });

    const totalSelected = sel1 + sel2;
    const fullGroups = [];
    let partialGroups = 0;

    els.topicList.querySelectorAll(".topic-group").forEach((groupEl) => {
      const inputs = Array.from(groupEl.querySelectorAll("[data-topic-id]"));
      const total = inputs.length;
      const chosen = inputs.filter((input) => picker.selected.has(input.dataset.topicId)).length;
      const groupCheck = groupEl.querySelector("[data-group-check]");
      if (groupCheck) {
        groupCheck.checked = total > 0 && chosen === total;
        groupCheck.indeterminate = chosen > 0 && chosen < total;
      }
      const count = groupEl.querySelector("[data-group-count]");
      if (count) count.textContent = `${chosen}/${total}`;
      groupEl.classList.toggle("has-selection", chosen > 0);
      groupEl.classList.toggle("is-full", total > 0 && chosen === total);
      groupEl.classList.toggle("is-partial", chosen > 0 && chosen < total);

      const title = (groupEl.querySelector(".topic-group-title h3")?.textContent || "").trim();
      const isSolo = total > 0 && chosen === total && totalSelected === total;
      const soloBtn = groupEl.querySelector("[data-group-solo]");
      if (soloBtn) {
        soloBtn.classList.toggle("is-active", isSolo);
        soloBtn.setAttribute("aria-pressed", isSolo ? "true" : "false");
        soloBtn.title = isSolo
          ? "Ahora mismo solo está seleccionado este tema"
          : "Seleccionar solo este tema";
      }
      const toggleBtn = groupEl.querySelector("[data-group-toggle]");
      if (toggleBtn) {
        const label = chosen === 0 ? "Añadir" : chosen === total ? "Quitar" : "Añadir todo";
        const labelEl = toggleBtn.querySelector("[data-group-toggle-label]");
        if (labelEl) labelEl.textContent = label;
        toggleBtn.setAttribute("aria-label", `${label} el bloque: ${title}`);
        toggleBtn.title = `${label} el bloque entero`;
      }

      if (total > 0 && chosen === total) fullGroups.push(title);
      else if (chosen > 0) partialGroups += 1;
    });

    if (els.topicSelectedSummary) {
      let summary = "";
      const allEligibleSelected = totalSelected === picker.eligible.length;
      if (!allEligibleSelected && totalSelected > 0 && partialGroups === 0 && fullGroups.length) {
        if (fullGroups.length === 1) summary = `Solo: ${fullGroups[0]}`;
        else if (fullGroups.length <= 3) {
          summary = `${fullGroups.length} bloques: ${fullGroups.join(" + ")}`;
        } else summary = `${fullGroups.length} bloques completos`;
      }
      els.topicSelectedSummary.textContent = summary;
      els.topicSelectedSummary.hidden = !summary;
    }

    const unit = picker.mode === "review" ? "pregunta" : "diapositiva";
    els.topicSelectedCount.textContent =
      totalSelected === 0
        ? `Ninguna ${unit} seleccionada`
        : plural(totalSelected, `${unit} seleccionada`, `${unit}s seleccionadas`);
    els.topicSelectedBreakdown.textContent = `Tema 1: ${sel1} · Tema 2: ${sel2}`;
    els.topicConfirmBtn.disabled = totalSelected === 0;
    els.topicConfirmBtn.innerHTML = `${esc(picker.confirmLabel)} · ${plural(
      totalSelected,
      "pregunta",
      "preguntas"
    )} ${icon(ICONS.arrowRight)}`;
  }

  function setPickerSelection(ids, checked) {
    const picker = state.picker;
    if (!picker) return;
    const eligibleSet = new Set(picker.eligible);
    ids.forEach((id) => {
      if (!eligibleSet.has(id)) return;
      if (checked) picker.selected.add(id);
      else picker.selected.delete(id);
    });
    syncTopicPickerUI();
  }

  function findPickerGroupEl(groupId) {
    return Array.from(els.topicList.querySelectorAll(".topic-group")).find(
      (el) => el.dataset.groupId === groupId
    );
  }

  function togglePickerGroup(groupId, checked) {
    const picker = state.picker;
    if (!picker) return;
    const groupEl = findPickerGroupEl(groupId);
    if (!groupEl) return;
    const ids = Array.from(groupEl.querySelectorAll("[data-topic-id]")).map(
      (input) => input.dataset.topicId
    );
    setPickerSelection(ids, checked);
  }

  function soloPickerGroup(groupId) {
    const picker = state.picker;
    if (!picker) return;
    const groupEl = findPickerGroupEl(groupId);
    if (!groupEl) return;
    const eligibleSet = new Set(picker.eligible);
    const ids = Array.from(groupEl.querySelectorAll("[data-topic-id]"))
      .map((input) => input.dataset.topicId)
      .filter((id) => eligibleSet.has(id));
    if (!ids.length) return;
    picker.selected.clear();
    ids.forEach((id) => picker.selected.add(id));
    syncTopicPickerUI();
  }

  function togglePickerGroupSelection(groupId) {
    const picker = state.picker;
    if (!picker) return;
    const groupEl = findPickerGroupEl(groupId);
    if (!groupEl) return;
    const eligibleSet = new Set(picker.eligible);
    const ids = Array.from(groupEl.querySelectorAll("[data-topic-id]"))
      .map((input) => input.dataset.topicId)
      .filter((id) => eligibleSet.has(id));
    if (!ids.length) return;
    const allSelected = ids.every((id) => picker.selected.has(id));
    setPickerSelection(ids, !allSelected);
  }

  function togglePickerGroupExpanded(groupId) {
    const picker = state.picker;
    if (!picker) return;
    const query = normalizeSearch(els.topicSearchInput.value);
    if (query) {
      if (picker.searchCollapsed.has(groupId)) picker.searchCollapsed.delete(groupId);
      else picker.searchCollapsed.add(groupId);
    } else if (picker.expanded.has(groupId)) {
      picker.expanded.delete(groupId);
    } else {
      picker.expanded.add(groupId);
    }
    filterTopicList();
  }

  function togglePickerDeck(deck) {
    const picker = state.picker;
    if (!picker) return;
    const byId = new Map(state.questions.map((q) => [q.id, q]));
    const ids = picker.eligible.filter((id) => {
      const q = byId.get(id);
      return q && q.deck === deck;
    });
    if (!ids.length) return;
    const allSelected = ids.every((id) => picker.selected.has(id));
    setPickerSelection(ids, !allSelected);
  }

  function confirmTopicPicker() {
    const picker = state.picker;
    if (!picker) return;
    const chosen = picker.eligible.filter((id) => picker.selected.has(id));
    if (!chosen.length) {
      showToast("Selecciona al menos una pregunta para continuar.");
      return;
    }

    if (picker.action === "save") {
      state.settings.selected = chosen;
      saveSettings();
      closeTopicPicker(true);
      syncUI();
      showToast(`Selección guardada: ${plural(chosen.length, "pregunta", "preguntas")} para tu sesión.`);
      return;
    }

    const mode = picker.mode;
    const persist = picker.persist;
    const shuffleOptions = state.settings.shuffleOptions;
    closeTopicPicker(false);
    if (persist) {
      state.settings.selected = chosen;
      saveSettings();
      syncUI();
    }
    startSession(mode, { questionIds: chosen, shuffleOptions });
  }

  function openSelectionPicker() {
    openTopicPicker({
      action: "save",
      eligible: allQuestionIds(),
      initial: selectedIds(),
      persist: true,
      kicker: "Temario del examen",
      title: "¿Qué temas entran en tu examen?",
      description:
        "Pulsa «Solo este tema» para practicar solo un bloque, o marca varios para combinarlos. Despliega «Ver diapositivas» si quieres afinar.",
      confirmLabel: "Guardar selección",
      footNote: "La selección se guarda en este navegador. Después elige modo estudio, examen o repaso.",
    });
  }

  function openModePicker(mode) {
    if (mode === "review") {
      const failed = getFailedAnswers(state.lastResult);
      const ids = normalizeIds(failed.map((answer) => answer.id));
      if (!ids.length) {
        showToast("No hay preguntas falladas para repasar. Completa antes una sesión de estudio o examen.");
        syncUI();
        return;
      }
      openTopicPicker({
        action: "start",
        mode: "review",
        eligible: ids,
        initial: ids,
        persist: false,
        kicker: "Antes de empezar · Modo repaso",
        title: "¿Qué fallos quieres repasar?",
        description:
        "Estas son las preguntas que fallaste en tu última sesión. Elige cuáles quieres repasar ahora: puedes desplegar «Ver preguntas» o desmarcar alguna; las que dejes fuera no entrarán en este repaso.",
        confirmLabel: "Repasar seleccionadas",
        footNote: "El repaso no modifica tu selección guardada para estudio y examen.",
      });
      return;
    }

    const isExam = mode === "exam";
    openTopicPicker({
      action: "start",
      mode,
      eligible: allQuestionIds(),
      initial: selectedIds(),
      persist: true,
      kicker: isExam ? "Antes de empezar · Modo examen" : "Antes de empezar · Modo estudio",
      title: "¿Qué temas quieres que entren?",
      description: isExam
        ? "Pulsa «Solo este tema» para examinarte de un solo bloque o marca varios para combinarlos. Al confirmar cada respuesta sabrás al instante si aciertas o fallas; si fallas, verás la respuesta correcta y su explicación al momento, y al final tendrás todas las soluciones explicadas."
        : "Pulsa «Solo este tema» para practicar solo un bloque o marca varios para combinarlos. Despliega «Ver diapositivas» si quieres afinar; solo se preguntará lo que dejes seleccionado.",
      confirmLabel: isExam ? "Empezar examen" : "Empezar estudio",
      footNote: "Tu selección se guarda para la próxima sesión. Puedes cambiarla cada vez que empieces un quiz.",
    });
  }

  function openReviewFailedPicker() {
    const failed = getFailedAnswers(state.lastResult).map((answer) => answer.id);
    const ids = normalizeIds(failed);
    if (!ids.length) {
      showToast("No hay preguntas falladas para repasar.");
      return;
    }
    openTopicPicker({
      action: "start",
      mode: "review",
      eligible: ids,
      initial: ids,
      persist: false,
      kicker: "Repasar falladas",
      title: "¿Qué fallos quieres repasar?",
      description:
        "Pulsa «Solo este tema» para repasar solo un bloque o marca varios para combinarlos; despliega «Ver preguntas» si quieres afinar. La corrección y la explicación serán inmediatas.",
      confirmLabel: "Repasar seleccionadas",
      footNote: "Solo afecta a este repaso; tu selección guardada de estudio y examen no cambia.",
    });
  }

  function openRepeatPicker() {
    const result = state.lastResult;
    if (!result) {
      showToast("No hay ninguna sesión guardada para repetir.");
      return;
    }
    const config = result.config || {};
    const resultIds =
      Array.isArray(config.questionIds) && config.questionIds.length
        ? normalizeIds(config.questionIds)
        : normalizeIds((result.answers || []).map((a) => a.id));
    if (!resultIds.length) {
      showToast("No se han podido recuperar las preguntas de esa sesión.");
      return;
    }

    if (result.mode === "review") {
      openTopicPicker({
        action: "start",
        mode: "review",
        eligible: resultIds,
        initial: resultIds,
        persist: false,
        kicker: "Repetir repaso",
        title: "¿Qué preguntas quieres repetir?",
        description:
          "Se han preseleccionado las preguntas de tu último repaso. Puedes desmarcar alguna antes de repetir.",
        confirmLabel: "Repetir repaso",
        footNote: "Solo afecta a este repaso; tu selección guardada de estudio y examen no cambia.",
      });
      return;
    }

    const modeName = result.mode === "exam" ? "examen" : "estudio";
    openTopicPicker({
      action: "start",
      mode: result.mode,
      eligible: allQuestionIds(),
      initial: resultIds,
      persist: true,
      kicker: "Repetir sesión",
      title: "¿Qué temas quieres repetir?",
      description:
        "Se han preseleccionado las preguntas de tu última sesión. Puedes ajustar los bloques con «Solo este tema», combinar varios o desplegar «Ver diapositivas» antes de repetir.",
      confirmLabel: `Repetir ${modeName}`,
      footNote: "La selección que confirmes se guarda para la próxima sesión.",
    });
  }

  // ---------------------------------------------------------------------------
  // Modal de salida
  // ---------------------------------------------------------------------------

  function openQuitModal(destination) {
    state.quitDestination = typeof destination === "string" ? destination : null;
    if (!state.session) {
      showScreen("home");
      return;
    }
    state.lastFocus = document.activeElement;
    els.quitModal.hidden = false;
    els.stayBtn.focus();
  }

  function closeQuitModal(restoreFocus) {
    els.quitModal.hidden = true;
    if (restoreFocus && state.lastFocus && typeof state.lastFocus.focus === "function") {
      state.lastFocus.focus({ preventScroll: true });
    }
  }

  function openGuide() {
    if (state.screen === "quiz" && state.session) {
      openQuitModal("guide");
      return;
    }
    showScreen("guide");
  }

  function goPractice() {
    showScreen("home");
    window.requestAnimationFrame(() => {
      const modes = document.getElementById("modes");
      if (modes) modes.scrollIntoView({ block: "start" });
    });
  }

  // ---------------------------------------------------------------------------
  // Eventos
  // ---------------------------------------------------------------------------

  function bindEvents() {
    els.themeToggle.addEventListener("click", toggleTheme);

    els.brandHome.addEventListener("click", (event) => {
      event.preventDefault();
      if (state.screen === "quiz" && state.session) {
        openQuitModal();
      } else {
        showScreen("home");
      }
    });

    // Guía de módulos y tipos
    els.guideNavBtn.addEventListener("click", openGuide);
    els.guideHomeBtn.addEventListener("click", openGuide);
    els.guidePracticeBtn.addEventListener("click", goPractice);
    els.guidePracticeBtn2.addEventListener("click", goPractice);
    els.guideBackHomeBtn.addEventListener("click", () => showScreen("home"));
    els.guideBackHomeBtn2.addEventListener("click", () => showScreen("home"));

    // Filtros y aleatorización
    els.filterT1.addEventListener("change", () => setDeckSelection(1, els.filterT1.checked));
    els.filterT2.addEventListener("change", () => setDeckSelection(2, els.filterT2.checked));
    els.openTopicsBtn.addEventListener("click", openSelectionPicker);
    els.shuffleQuestionsToggle.addEventListener("change", () => {
      state.settings.shuffleQuestions = els.shuffleQuestionsToggle.checked;
      saveSettings();
      syncUI();
    });
    els.shuffleOptionsToggle.addEventListener("change", () => {
      state.settings.shuffleOptions = els.shuffleOptionsToggle.checked;
      saveSettings();
      syncUI();
    });

    els.originalOrderBtn.addEventListener("click", () => {
      state.settings.shuffleQuestions = false;
      saveSettings();
      syncUI();
      showToast("Orden original de PowerPoint restaurado.");
    });

    els.reshuffleBtn.addEventListener("click", () => {
      state.settings.shuffleQuestions = true;
      saveSettings();
      syncUI();
      showToast("Barajar de nuevo activado: las preguntas se mezclarán al iniciar la sesión.");
    });

    // Modos: antes de empezar se eligen los temas que entran
    document.querySelectorAll("[data-start-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        openModePicker(btn.dataset.startMode);
      });
    });

    els.heroLastResultBtn.addEventListener("click", () => {
      if (!state.lastResult) return;
      renderResults(state.lastResult, { fromHistory: true });
      showScreen("results");
    });

    // Quiz
    els.confirmAnswerBtn.addEventListener("click", confirmAnswer);
    els.nextQuestionBtn.addEventListener("click", nextQuestion);
    els.quitQuizBtn.addEventListener("click", () => openQuitModal());
    els.stopQuizBtn.addEventListener("click", stopSession);

    els.optionsList.addEventListener("keydown", (event) => {
      const session = state.session;
      if (!session || session.confirmed) return;
      const keys = ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"];
      if (!keys.includes(event.key)) return;
      const current = session.selected == null ? 0 : session.selected;
      let next = current;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        next = (current + 1) % session.items[session.index].options.length;
      } else {
        next = (current - 1 + session.items[session.index].options.length) % session.items[session.index].options.length;
      }
      event.preventDefault();
      selectOption(next);
      const target = els.optionsList.children[next];
      if (target) target.focus();
    });

    // Modal
    els.stayBtn.addEventListener("click", () => {
      state.quitDestination = null;
      closeQuitModal(true);
    });
    els.leaveBtn.addEventListener("click", () => {
      const destination = state.quitDestination;
      state.quitDestination = null;
      closeQuitModal(false);
      state.session = null;
      showScreen(destination || "home");
      showToast("Sesión descartada.");
    });
    els.quitModal.addEventListener("click", (event) => {
      if (event.target === els.quitModal) closeQuitModal(true);
    });

    // Selector de temas antes de la sesión
    els.topicCloseBtn.addEventListener("click", () => closeTopicPicker(true));
    els.topicCancelBtn.addEventListener("click", () => closeTopicPicker(true));
    els.topicConfirmBtn.addEventListener("click", confirmTopicPicker);
    els.topicModal.addEventListener("click", (event) => {
      if (event.target === els.topicModal) closeTopicPicker(true);
    });
    els.topicSearchInput.addEventListener("input", () => {
      if (state.picker) state.picker.searchCollapsed = new Set();
      filterTopicList();
    });
    els.topicSelectAllBtn.addEventListener("click", () => {
      if (state.picker) setPickerSelection(state.picker.eligible, true);
    });
    els.topicSelectNoneBtn.addEventListener("click", () => {
      if (state.picker) setPickerSelection(state.picker.eligible, false);
    });
    els.topicSelectT1Btn.addEventListener("click", () => togglePickerDeck(1));
    els.topicSelectT2Btn.addEventListener("click", () => togglePickerDeck(2));
    els.topicList.addEventListener("click", (event) => {
      const target =
        event.target && typeof event.target.closest === "function"
          ? event.target.closest(
              "button[data-group-solo], button[data-group-toggle], button[data-group-expand]"
            )
          : null;
      if (!target) return;
      if (target.dataset.groupSolo) soloPickerGroup(target.dataset.groupSolo);
      else if (target.dataset.groupToggle) togglePickerGroupSelection(target.dataset.groupToggle);
      else if (target.dataset.groupExpand) togglePickerGroupExpanded(target.dataset.groupExpand);
    });
    els.topicList.addEventListener("change", (event) => {
      const target = event.target;
      if (!target || typeof target.dataset !== "object") return;
      if (target.dataset.topicId) {
        const picker = state.picker;
        if (!picker) return;
        if (target.checked) picker.selected.add(target.dataset.topicId);
        else picker.selected.delete(target.dataset.topicId);
        syncTopicPickerUI();
      } else if (target.dataset.groupCheck) {
        togglePickerGroup(target.dataset.groupCheck, target.checked);
      }
    });

    // Resultados
    els.repeatFailedBtn.addEventListener("click", openReviewFailedPicker);
    els.repeatSameBtn.addEventListener("click", openRepeatPicker);
    els.newSessionBtn.addEventListener("click", () => showScreen("home"));
    els.reviewTabFailed.addEventListener("click", () => setReviewFilter("failed"));
    els.reviewTabAll.addEventListener("click", () => setReviewFilter("all"));
    els.reviewToggleAllBtn.addEventListener("click", toggleAllReviewItems);

    // Teclado global
    document.addEventListener("keydown", (event) => {
      if (!els.topicModal.hidden) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeTopicPicker(true);
          return;
        }
        if (event.key === "Tab") {
          const focusables = Array.from(
            els.topicModal.querySelectorAll(
              'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
            )
          ).filter((el) => el.offsetParent !== null);
          if (focusables.length) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (event.shiftKey) {
              if (document.activeElement === first || !els.topicModal.contains(document.activeElement)) {
                event.preventDefault();
                last.focus();
              }
            } else if (document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }
        }
        return;
      }

      if (!els.quitModal.hidden) {
        if (event.key === "Escape") closeQuitModal(true);
        if (event.key === "Tab") {
          const focusables = [els.stayBtn, els.leaveBtn];
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
        return;
      }

      if (state.screen !== "quiz" || !state.session) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const tag = event.target && event.target.tagName;
      const interactive =
        tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (event.key === "Escape") {
        openQuitModal();
        return;
      }

      const session = state.session;

      if (!session.confirmed) {
        const key = event.key.toLowerCase();
        let index = -1;
        if (["1", "2", "3", "4"].includes(key)) index = Number(key) - 1;
        else if (["a", "b", "c", "d"].includes(key)) index = ["a", "b", "c", "d"].indexOf(key);

        if (index >= 0 && index < session.items[session.index].options.length) {
          // Si el foco está en otro botón (por ejemplo, "Salir"), no secuestramos la tecla.
          if (interactive && tag !== "BUTTON") return;
          event.preventDefault();
          selectOption(index);
          return;
        }

        if ((event.key === "Enter" || event.key === " ") && !interactive && session.selected != null) {
          event.preventDefault();
          confirmAnswer();
        }
        return;
      }

      if ((event.key === "Enter" || event.key === " ") && !interactive) {
        event.preventDefault();
        nextQuestion();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Inicialización
  // ---------------------------------------------------------------------------

  function cacheElements() {
    const ids = [
      "themeToggle",
      "topbarPill",
      "brandHome",
      "guideNavBtn",
      "guideHomeBtn",
      "guidePracticeBtn",
      "guidePracticeBtn2",
      "guideBackHomeBtn",
      "guideBackHomeBtn2",
      "heroLastResultBtn",
      "statQuestions",
      "filterT1",
      "filterT2",
      "openTopicsBtn",
      "topicsSelectedNote",
      "shuffleQuestionsToggle",
      "shuffleOptionsToggle",
      "originalOrderBtn",
      "reshuffleBtn",
      "orderStatus",
      "sessionSummary",
      "modeStudyCount",
      "modeExamCount",
      "modeReviewCount",
      "reviewModeNote",
      "quizModePill",
      "quizTopic",
      "quizCounter",
      "quitQuizBtn",
      "stopQuizBtn",
      "quizProgress",
      "quizProgressBar",
      "quizProgressLabel",
      "quizScoreLive",
      "questionSource",
      "questionDifficulty",
      "questionTitle",
      "quizQuestion",
      "optionsList",
      "feedbackPanel",
      "feedbackIcon",
      "feedbackTitle",
      "feedbackSubtitle",
      "feedbackAnswers",
      "feedbackExplanation",
      "questionHint",
      "confirmAnswerBtn",
      "nextQuestionBtn",
      "resultsEyebrow",
      "resultsTitle",
      "resultsSubtitle",
      "finalVerdict",
      "scoreRing",
      "scorePercent",
      "statCorrect",
      "statIncorrect",
      "statTotal",
      "statGrade",
      "resultsMeta",
      "repeatFailedBtn",
      "repeatFailedLabel",
      "repeatSameBtn",
      "newSessionBtn",
      "reviewTitle",
      "reviewTabFailed",
      "reviewTabAll",
      "reviewToggleAllBtn",
      "reviewList",
      "toast",
      "quitModal",
      "stayBtn",
      "leaveBtn",
      "topicModal",
      "topicModalKicker",
      "topicModalTitle",
      "topicModalDesc",
      "topicCloseBtn",
      "topicSearchInput",
      "topicSelectAllBtn",
      "topicSelectNoneBtn",
      "topicSelectT1Btn",
      "topicSelectT2Btn",
      "topicSelectedCount",
      "topicSelectedBreakdown",
      "topicSelectedSummary",
      "topicList",
      "topicEmpty",
      "topicFootNote",
      "topicCancelBtn",
      "topicConfirmBtn",
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function init() {
    cacheElements();
    initTheme();

    state.questions = Array.isArray(window.QUIZ_QUESTIONS) ? window.QUIZ_QUESTIONS.slice() : [];
    if (!state.questions.length) {
      console.error("ERP-CRM Quiz: no se han cargado las preguntas.");
    }

    loadSettings();
    loadLastResult();
    bindEvents();
    syncUI();

    els.reviewTabFailed.setAttribute("aria-controls", "reviewList");
    els.reviewTabAll.setAttribute("aria-controls", "reviewList");

    showScreen("home");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
