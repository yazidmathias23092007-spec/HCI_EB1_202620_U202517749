/* =========================================================
   EcoHuella-Peru - Interacciones, Simulacion de IA y Accesibilidad
   Sin librerias externas (Vanilla JS)
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_SCALE = "ecohuella_font_scale";
  const STORAGE_CONTRAST = "ecohuella_high_contrast";

  let currentScale = parseFloat(localStorage.getItem(STORAGE_SCALE) || "1");
  let highContrast = localStorage.getItem(STORAGE_CONTRAST) === "true";

  function applyA11ySettings() {
    currentScale = Math.min(1.35, Math.max(0.85, Number(currentScale.toFixed(2))));
    document.documentElement.style.setProperty("--font-scale", currentScale);
    document.body.classList.toggle("high-contrast", highContrast);

    const contrastBtn = document.getElementById("btn-contrast");
    if (contrastBtn) {
      contrastBtn.setAttribute("aria-pressed", String(highContrast));
    }
    localStorage.setItem(STORAGE_SCALE, String(currentScale));
    localStorage.setItem(STORAGE_CONTRAST, String(highContrast));
  }

  applyA11ySettings();

  const btnFontDec = document.getElementById("btn-font-dec");
  const btnFontInc = document.getElementById("btn-font-inc");
  const btnContrast = document.getElementById("btn-contrast");
  const btnReadAloud = document.getElementById("btn-read-aloud");

  if (btnFontDec) {
    btnFontDec.addEventListener("click", () => {
      currentScale -= 0.1;
      applyA11ySettings();
    });
  }
  if (btnFontInc) {
    btnFontInc.addEventListener("click", () => {
      currentScale += 0.1;
      applyA11ySettings();
    });
  }
  if (btnContrast) {
    btnContrast.addEventListener("click", () => {
      highContrast = !highContrast;
      applyA11ySettings();
    });
  }
  if (btnReadAloud) {
    btnReadAloud.addEventListener("click", () => {
      const main = document.getElementById("contenido-principal");
      const text = main ? main.innerText.slice(0, 650) : document.body.innerText.slice(0, 650);
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "es-PE";
        window.speechSynthesis.speak(utter);
      } else {
        alert("Lectura en voz alta simulada: " + text.slice(0, 140) + "...");
      }
    });
  }

  document.querySelectorAll("[data-toggle-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-target");
      const box = document.getElementById(targetId);
      if (!box) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      box.hidden = expanded;
    });
  });

  const habitChecks = document.querySelectorAll(".habit-cat-check");
  const habitCards = document.querySelectorAll(".habit-card");
  const habitFeedback = document.getElementById("habit-feedback");

  function filterHabits() {
    if (!habitChecks.length) return;
    const active = Array.from(habitChecks)
      .filter((c) => c.checked)
      .map((c) => c.value);

    let visible = 0;
    habitCards.forEach((card) => {
      const cat = card.getAttribute("data-category");
      const show = active.length === 0 || active.includes(cat);
      card.hidden = !show;
      if (show) visible++;
    });

    if (habitFeedback) {
      habitFeedback.textContent =
        visible > 0
          ? `Mostrando ${visible} accion(es) sostenible(s) compatibles con tu rutina.`
          : "Selecciona al menos una categoria para ver recomendaciones.";
    }
  }

  habitChecks.forEach((c) => c.addEventListener("change", filterHabits));
  if (habitChecks.length) filterHabits();

  document.querySelectorAll(".habit-card").forEach((card) => {
    const title = card.getAttribute("data-title");
    const btnAdd = card.querySelector(".btn-add");
    const btnDiscard = card.querySelector(".btn-discard");
    const btnUndo = card.querySelector(".btn-undo");
    const stateLabel = card.querySelector(".card-state");

    if (btnAdd) {
      btnAdd.addEventListener("click", () => {
        card.classList.remove("discarded");
        stateLabel.textContent = "Estado: Agregado a tu plan";
        stateLabel.className = "status-badge status-ok card-state";
        if (btnUndo) btnUndo.hidden = false;
        if (habitFeedback) {
          habitFeedback.textContent = `Agregaste "${title}" a tu plan diario. Puedes deshacer en cualquier momento.`;
        }
      });
    }

    if (btnDiscard) {
      btnDiscard.addEventListener("click", () => {
        card.classList.add("discarded");
        stateLabel.textContent = "Estado: Descartado por ti";
        stateLabel.className = "status-badge status-warn card-state";
        if (btnUndo) btnUndo.hidden = false;
        if (habitFeedback) {
          habitFeedback.textContent = `Descartaste "${title}". La IA respetara tu preferencia.`;
        }
      });
    }

    if (btnUndo) {
      btnUndo.addEventListener("click", () => {
        card.classList.remove("discarded");
        stateLabel.textContent = "Estado: Pendiente de tu decision";
        stateLabel.className = "status-badge card-state";
        btnUndo.hidden = true;
        if (habitFeedback) {
          habitFeedback.textContent = `Accion deshecha para "${title}".`;
        }
      });
    }
  });

  const btnShareGuide = document.getElementById("btn-share-guide");
  const shareFeedback = document.getElementById("share-feedback");
  if (btnShareGuide && shareFeedback) {
    btnShareGuide.addEventListener("click", () => {
      shareFeedback.hidden = false;
      shareFeedback.textContent =
        "Enlace de ficha oficial verificada por la universidad copiado y listo para compartir.";
    });
  }

  const quickHabitForm = document.getElementById("quick-habit-form");
  if (quickHabitForm) {
    let registered = false;
    quickHabitForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const statusBadge = document.getElementById("habit-register-status");
      const msgBox = document.getElementById("habit-register-feedback");
      const submitBtn = document.getElementById("btn-register-habit");
      const selectHabit = document.getElementById("lucia-habito");

      if (registered) {
        msgBox.hidden = false;
        msgBox.textContent = "Este habito ya fue registrado hoy. No es necesario enviarlo nuevamente.";
        return;
      }

      registered = true;
      statusBadge.textContent = 'Estado: Registrado ("Ya guardado")';
      statusBadge.className = "status-badge status-ok";
      submitBtn.disabled = true;
      submitBtn.textContent = "Habito registrado";
      msgBox.hidden = false;
      msgBox.textContent = `Confirmado: "${selectHabit.value}" registrado en tu historial de EcoHuella-Peru.`;
    });
  }

  const condChecks = document.querySelectorAll(".cond-check");
  if (condChecks.length) {
    const scenarioRules = {
      bus: { base: 20, weights: { presupuesto: 10, manana: 5, cercano: 5 } },
      auto: { base: 15, weights: { presupuesto: 5, manana: 5, cercano: 5 } },
      ebike: { base: 35, weights: { presupuesto: 10, manana: 10, cercano: 10 } },
    };

    function recalcReduction() {
      const selected = new Set(
        Array.from(condChecks)
          .filter((c) => c.checked)
          .map((c) => c.value)
      );

      Object.keys(scenarioRules).forEach((key) => {
        const rule = scenarioRules[key];
        let pct = rule.base;
        Object.entries(rule.weights).forEach(([cond, w]) => {
          if (selected.has(cond)) pct += w;
        });
        pct = Math.min(85, pct);

        const pctEl = document.getElementById(`red-${key}`);
        const barEl = document.getElementById(`bar-${key}`);
        const calcEl = document.getElementById(`calc-text-${key}`);
        if (pctEl) pctEl.textContent = `-${pct}% CO2`;
        if (barEl) barEl.style.width = `${pct}%`;
        if (calcEl) {
          calcEl.textContent = `Estimacion calculada con ${selected.size} condicion(es) activa(s) de tu rutina. Ajusta las casillas arriba para recalcular al instante.`;
        }
      });
    }

    condChecks.forEach((c) => c.addEventListener("change", recalcReduction));
    recalcReduction();
  }

  const filterType = document.getElementById("filter-tipo");
  const filterSaving = document.getElementById("filter-ahorro");
  const altRows = document.querySelectorAll(".alt-row");
  const btnSetGoal = document.getElementById("btn-set-goal");
  const goalFeedback = document.getElementById("goal-feedback");
  const selectedGoalTitle = document.getElementById("selected-goal-title");

  let currentAltName = "Bus + Caminata (-18 kg CO2/mes)";

  function filterAlternatives() {
    if (!altRows.length) return;
    const typeVal = filterType ? filterType.value : "todos";
    const minSave = filterSaving ? Number(filterSaving.value || 0) : 0;
    let visible = 0;

    altRows.forEach((row) => {
      const rowType = row.getAttribute("data-tipo");
      const rowSave = Number(row.getAttribute("data-ahorro"));
      const show = (typeVal === "todos" || rowType === typeVal) && rowSave >= minSave;
      row.hidden = !show;
      if (show) visible++;
    });

    const countEl = document.getElementById("alt-count");
    if (countEl) {
      countEl.textContent = `Mostrando ${visible} alternativa(s) compatibles con tu presupuesto.`;
    }
  }

  if (filterType) filterType.addEventListener("change", filterAlternatives);
  if (filterSaving) filterSaving.addEventListener("input", filterAlternatives);
  if (altRows.length) filterAlternatives();

  document.querySelectorAll('input[name="alt-choice"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      altRows.forEach((r) => r.classList.remove("selected-row"));
      const row = radio.closest("tr");
      if (row) row.classList.add("selected-row");
      currentAltName = radio.getAttribute("data-label");
      if (selectedGoalTitle) {
        selectedGoalTitle.textContent = `Meta elegida: ${currentAltName}`;
      }
      if (goalFeedback) goalFeedback.hidden = true;
    });
  });

  if (btnSetGoal && goalFeedback) {
    btnSetGoal.addEventListener("click", () => {
      goalFeedback.hidden = false;
      goalFeedback.textContent = `Meta personal guardada: "${currentAltName}". Tu decides cuando actualizar o cambiar tus objetivos.`;
    });
  }

  const btnVoice = document.getElementById("btn-voice-habit");
  const voiceInput = document.getElementById("accessible-habit-input");
  const voiceFeedbackBox = document.getElementById("voice-habit-feedback");
  const voiceTextEl = document.getElementById("voice-habit-text");
  const btnCalcSimple = document.getElementById("btn-calc-simple");
  const simpleResultTitle = document.getElementById("simple-result-title");
  const simpleResultDesc = document.getElementById("simple-result-desc");
  const privacySaveCheck = document.getElementById("privacy-save-check");
  const privacyStatusEl = document.getElementById("privacy-habit-status");

  const voiceExamples = [
    "Vine en bus publico (ida y vuelta)",
    "Vine caminando desde mi casa",
    "Vine en auto particular solo",
  ];
  let exIdx = 0;

  if (btnVoice && voiceInput && voiceFeedbackBox) {
    btnVoice.addEventListener("click", () => {
      const phrase = voiceExamples[exIdx % voiceExamples.length];
      exIdx++;
      voiceInput.value = phrase;
      voiceTextEl.textContent = `Entendimos: "${phrase}". Puedes corregirlo en el cuadro antes de calcular.`;
      voiceFeedbackBox.hidden = false;
      voiceInput.focus();
    });
  }

  if (btnCalcSimple && voiceInput && simpleResultTitle) {
    btnCalcSimple.addEventListener("click", () => {
      const val = voiceInput.value.trim().toLowerCase();
      if (val.includes("camin") || val.includes("bici")) {
        simpleResultTitle.textContent = "Tu huella de hoy es MUY BAJA (0 kg CO2 en traslado)";
        simpleResultDesc.textContent =
          "Excelente opcion: no generaste emisiones en tu viaje y sumas actividad fisica diaria.";
      } else if (val.includes("auto")) {
        simpleResultTitle.textContent = "Tu huella de hoy es ALTA (equivale a 4 arboles por dia)";
        simpleResultDesc.textContent =
          "Sugerencia opcional: compartir el auto o usar bus dos veces por semana reduce tu huella a la mitad.";
      } else {
        simpleResultTitle.textContent = "Tu huella de hoy es BAJA (equivale a 1 arbol absorbiendo CO2)";
        simpleResultDesc.textContent =
          "Usar transporte publico reduce en 65% las emisiones frente a viajar en auto individual.";
      }
      if (voiceFeedbackBox) {
        voiceFeedbackBox.hidden = false;
        voiceTextEl.textContent = `Resultado calculado sin formulas para: "${voiceInput.value}".`;
      }
    });
  }

  if (privacySaveCheck && privacyStatusEl) {
    privacySaveCheck.addEventListener("change", () => {
      privacyStatusEl.textContent = privacySaveCheck.checked
        ? "Estado actual: Tus datos se guardan solo de forma anonima para mostrar tu avance personal."
        : "Estado actual: Modo consulta sin guardar. No se almacenara ningun dato de tus habitos.";
    });
  }
})();
