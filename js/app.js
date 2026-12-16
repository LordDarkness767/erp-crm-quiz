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
    settings: { t1: true, t2: true, shuffleQuestions: true, shuffleOptions: false },
    theme: "light",
    session: null,
    lastResult: null,
    reviewFilter: "failed",
    screen: "home",
    toastTimer: null,
    lastFocus: null,
    quitDestination: null,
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
    if (data && typeof data === "object") {
      ["t1", "t2", "shuffleQuestions", "shuffleOptions"].forEach((key) => {
        if (typeof data[key] === "boolean") state.settings[key] = data[key];
      });
    }

    const decks = state.settings.t1 || state.settings.t2;
    // Si no hay ningún tema guardado, restauramos ambos para no bloquear la app.
    if (!decks) {
      state.settings.t1 = true;
      state.settings.t2 = true;
    }
  }

  function saveSettings() {
    storageSet(STORAGE_KEYS.settings, JSON.stringify(state.settings));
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

  // ---------------------------------------------------------------------------
  // Sincronización de la pantalla de inicio
  // ---------------------------------------------------------------------------

  function syncUI() {
    const settings = state.settings;

    els.filterT1.checked = settings.t1;
    els.filterT2.checked = settings.t2;
    els.shuffleQuestionsToggle.checked = settings.shuffleQuestions;
    els.shuffleOptionsToggle.checked = settings.shuffleOptions;

    const n1 = countDeck(1);
    const n2 = countDeck(2);
    const selectedCount = (settings.t1 ? n1 : 0) + (settings.t2 ? n2 : 0);

    if (settings.t1 && settings.t2) {
      els.sessionSummary.textContent = `${selectedCount} preguntas · Tema 1 y Tema 2`;
    } else if (settings.t1) {
      els.sessionSummary.textContent = `${selectedCount} preguntas · Tema 1`;
    } else if (settings.t2) {
      els.sessionSummary.textContent = `${selectedCount} preguntas · Tema 2`;
    } else {
      els.sessionSummary.textContent = "Selecciona al menos un tema";
    }

    els.orderStatus.textContent = settings.shuffleQuestions
      ? "Orden aleatorio activo: las preguntas se mezclarán al iniciar."
      : "Orden original de PowerPoint activo: Tema 1 (diapositivas 2–48) y después Tema 2 (2–40).";

    const countText = selectedCount > 0
      ? `${plural(selectedCount, "pregunta disponible", "preguntas disponibles")}`
      : "Selecciona al menos un tema";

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

  function readDecks(overrideDecks) {
    if (!overrideDecks) {
      return { t1: state.settings.t1, t2: state.settings.t2 };
    }
    const t1 = typeof overrideDecks.t1 === "boolean" ? overrideDecks.t1 : !!overrideDecks[1];
    const t2 = typeof overrideDecks.t2 === "boolean" ? overrideDecks.t2 : !!overrideDecks[2];
    return { t1, t2 };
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

    let pool = [];
    let config;

    if (mode === "review") {
      const byId = new Map(state.questions.map((q) => [q.id, q]));
      if (Array.isArray(overrides.questionIds) && overrides.questionIds.length) {
        // "Repetir repaso": se repiten las mismas preguntas de la sesión de repaso.
        pool = overrides.questionIds.map((id) => byId.get(id)).filter(Boolean);
      } else {
        const failed = getFailedAnswers(state.lastResult);
        if (!failed.length) {
          showToast("No hay preguntas falladas para repasar. Completa antes una sesión de estudio o examen.");
          syncUI();
          return;
        }
        pool = failed.map((answer) => byId.get(answer.id)).filter(Boolean);
      }
      if (!pool.length) {
        showToast("No se han podido cargar las preguntas para repasar.");
        return;
      }
      config = { decks: null, shuffleQuestions: false, shuffleOptions: useShuffleOptions };
    } else {
      const decks = readDecks(overrides.decks);
      if (!decks.t1 && !decks.t2) {
        showToast("Selecciona al menos un tema para empezar.");
        return;
      }
      pool = state.questions.filter(
        (q) => (q.deck === 1 && decks.t1) || (q.deck === 2 && decks.t2)
      );
      if (!pool.length) {
        showToast("No hay preguntas disponibles con la selección actual.");
        return;
      }
      const useShuffleQuestions =
        overrides.shuffleQuestions !== undefined
          ? !!overrides.shuffleQuestions
          : state.settings.shuffleQuestions;
      if (useShuffleQuestions) shuffleArray(pool);
      config = {
        decks: { t1: decks.t1, t2: decks.t2 },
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
    els.quizScoreLive.textContent =
      session.mode === "exam"
        ? `Respondidas: ${answered} de ${session.items.length}`
        : `Aciertos: ${correct} de ${answered}`;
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
        ? "Selecciona una opción y pulsa «Confirmar respuesta». En examen no verás la solución hasta el final. Teclas 1–4 para responder."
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
    const revealed = session.confirmed && session.mode !== "exam";

    Array.from(els.optionsList.children).forEach((btn, index) => {
      btn.classList.remove("selected", "correct", "incorrect", "muted");
      const mark = btn.querySelector(".option-mark");

      if (!revealed) {
        if (index === session.selected) btn.classList.add("selected");
        if (mark) mark.textContent = "";
      } else {
        const isCorrectOption = index === item.correct;
        const isSelected = index === session.selected;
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

  function showFeedback(item, selected, isCorrect) {
    const panel = els.feedbackPanel;
    panel.hidden = false;
    panel.className = `feedback ${isCorrect ? "correct" : "incorrect"}`;
    els.feedbackIcon.innerHTML = icon(isCorrect ? ICONS.check : ICONS.x);
    els.feedbackTitle.textContent = isCorrect ? "¡Correcto!" : "Respuesta incorrecta";
    els.feedbackSubtitle.textContent = isCorrect
      ? "Has elegido la opción correcta."
      : `La respuesta correcta es la ${LETTERS[item.correct]}: ${item.options[item.correct]}`;
    els.feedbackExplanation.innerHTML = `<strong>Explicación:</strong> ${esc(item.q.explanation)}`;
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
      els.questionHint.textContent = "Respuesta guardada. No verás la solución hasta el final.";
      els.feedbackPanel.hidden = true;
    } else {
      els.nextQuestionBtn.innerHTML = `${isLast ? "Ver resultados" : "Siguiente pregunta"} ${icon(ICONS.arrowRight)}`;
      els.questionHint.textContent = "Lee la explicación y pulsa para continuar.";
      showFeedback(item, selected, isCorrect);
    }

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

  function finishSession() {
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
    const correct = answers.filter((a) => a.isCorrect).length;
    const incorrect = total - correct;
    const percentage = total ? Math.round((correct / total) * 100) : 0;

    const result = {
      version: 1,
      mode: session.mode,
      timestamp: Date.now(),
      durationMs: Date.now() - session.startedAt,
      total,
      correct,
      incorrect,
      percentage,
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
    metaChips.push(`Modo: ${MODE_LABELS[result.mode] || "Sesión"}`);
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

    els.reviewTabFailed.textContent = `Falladas (${incorrect})`;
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

  function repeatCurrentSession() {
    const result = state.lastResult;
    if (!result) {
      showToast("No hay ninguna sesión guardada para repetir.");
      return;
    }
    if (result.mode === "review") {
      const config = result.config || {};
      startSession("review", {
        questionIds: (result.answers || []).map((a) => a.id),
        shuffleOptions: config.shuffleOptions,
      });
      return;
    }
    const config = result.config || {};
    startSession(result.mode, {
      decks: readDecks(config.decks),
      shuffleQuestions: config.shuffleQuestions,
      shuffleOptions: config.shuffleOptions,
    });
  }

  // ---------------------------------------------------------------------------
  // Modal de salida
  // ---------------------------------------------------------------------------

  function openQuitModal(destination) {
    state.quitDestination = destination || null;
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
    els.filterT1.addEventListener("change", () => {
      state.settings.t1 = els.filterT1.checked;
      saveSettings();
      syncUI();
    });
    els.filterT2.addEventListener("change", () => {
      state.settings.t2 = els.filterT2.checked;
      saveSettings();
      syncUI();
    });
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

    // Modos
    document.querySelectorAll("[data-start-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        startSession(btn.dataset.startMode);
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
    els.quitQuizBtn.addEventListener("click", openQuitModal);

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

    // Resultados
    els.repeatFailedBtn.addEventListener("click", () => {
      if (!state.lastResult) return;
      startSession("review");
    });
    els.repeatSameBtn.addEventListener("click", repeatCurrentSession);
    els.newSessionBtn.addEventListener("click", () => showScreen("home"));
    els.reviewTabFailed.addEventListener("click", () => setReviewFilter("failed"));
    els.reviewTabAll.addEventListener("click", () => setReviewFilter("all"));
    els.reviewToggleAllBtn.addEventListener("click", toggleAllReviewItems);

    // Teclado global
    document.addEventListener("keydown", (event) => {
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
