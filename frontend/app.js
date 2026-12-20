const LANG_LOCALE = {
  en: "en-IN",
  hi: "hi-IN",
  te: "te-IN",
  ta: "ta-IN",
};

const state = {
  medicines: [],
  nextId: 1,
  lastImageBlob: null,
  lastImageName: "prescription.jpg",
  cameraStream: null,
  recognition: null,
  isRecording: false,
  lastResponse: null,
  currentAudio: null,
  currentAudioUrl: null,
};

// DOM references
const languageSelect = document.getElementById("languageSelect");
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const openCameraBtn = document.getElementById("openCameraBtn");
const cameraPanel = document.getElementById("cameraPanel");
const cameraVideo = document.getElementById("cameraVideo");
const captureCanvas = document.getElementById("captureCanvas");
const capturePhotoBtn = document.getElementById("capturePhotoBtn");
const closeCameraBtn = document.getElementById("closeCameraBtn");
const previewPanel = document.getElementById("previewPanel");
const previewImage = document.getElementById("previewImage");
const ocrStatus = document.getElementById("ocrStatus");
const reExtractBtn = document.getElementById("reExtractBtn");

const manualInput = document.getElementById("manualInput");
const addManualBtn = document.getElementById("addManualBtn");
const voiceInputBtn = document.getElementById("voiceInputBtn");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const voiceStatus = document.getElementById("voiceStatus");

const chipsContainer = document.getElementById("chipsContainer");
const clearAllBtn = document.getElementById("clearAllBtn");
const verifyBtn = document.getElementById("verifyBtn");
const verifyStatus = document.getElementById("verifyStatus");

const resultsSection = document.getElementById("resultsSection");
const riskBanner = document.getElementById("riskBanner");
const riskBadge = document.getElementById("riskBadge");
const resultHeadline = document.getElementById("resultHeadline");
const resultSummary = document.getElementById("resultSummary");
const summaryMetrics = document.getElementById("summaryMetrics");
const manualReviewBanner = document.getElementById("manualReviewBanner");
const interactionCards = document.getElementById("interactionCards");
const duplicateCards = document.getElementById("duplicateCards");
const questionsCard = document.getElementById("questionsCard");
const questionsList = document.getElementById("questionsList");
const rxnormTableWrap = document.getElementById("rxnormTableWrap");
const ddinterTableWrap = document.getElementById("ddinterTableWrap");
const fdaEvidenceWrap = document.getElementById("fdaEvidenceWrap");
const disclaimerBox = document.getElementById("disclaimerBox");

const readAloudBtn = document.getElementById("readAloudBtn");
const stopAloudBtn = document.getElementById("stopAloudBtn");
const ttsHint = document.getElementById("ttsHint");

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setStatus(el, message, isError = false) {
  el.textContent = message;
  el.classList.toggle("status-error", isError);
}

// ---------------- MEDICINE CHIPS (HUMAN-IN-THE-LOOP) ----------------

function addMedicineItem({ name, dosage = "", frequency = "", needsConfirmation = false, source = "manual" }) {
  const cleaned = name.trim();
  if (!cleaned) return;
  state.medicines.push({
    id: state.nextId++,
    name: cleaned,
    dosage,
    frequency,
    needsConfirmation,
    source,
  });
  renderChips();
}

function addFromCommaText(rawText, { needsConfirmation = false, source = "manual" } = {}) {
  const parts = rawText
    .split(/[,;\n]+|\band\b/i)
    .map((p) => p.trim())
    .filter(Boolean);
  parts.forEach((part) => addMedicineItem({ name: part, needsConfirmation, source }));
}

function renderChips() {
  if (!state.medicines.length) {
    chipsContainer.innerHTML =
      '<p class="empty-note">No medicines added yet. Upload/capture a prescription, dictate, or type above.</p>';
    verifyBtn.disabled = true;
    return;
  }

  verifyBtn.disabled = false;
  chipsContainer.innerHTML = "";

  state.medicines.forEach((item) => {
    const chip = document.createElement("div");
    chip.className = `chip${item.needsConfirmation ? " needs-review" : ""}`;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "chip-input";
    input.value = item.name;
    input.title = "Edit medicine name";
    input.addEventListener("input", (e) => {
      item.name = e.target.value;
    });
    chip.appendChild(input);

    const metaParts = [item.dosage, item.frequency].filter(Boolean);
    if (metaParts.length) {
      const meta = document.createElement("span");
      meta.className = "chip-meta";
      meta.textContent = metaParts.join(" · ");
      chip.appendChild(meta);
    }

    if (item.needsConfirmation) {
      const tag = document.createElement("span");
      tag.className = "chip-tag";
      tag.textContent = item.source === "voice" ? "Voice - Check" : "Review OCR";
      chip.appendChild(tag);

      const confirmBtn = document.createElement("button");
      confirmBtn.type = "button";
      confirmBtn.className = "chip-btn";
      confirmBtn.title = "Mark as verified";
      confirmBtn.textContent = "✓";
      confirmBtn.addEventListener("click", () => {
        item.needsConfirmation = false;
        renderChips();
      });
      chip.appendChild(confirmBtn);
    }

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "chip-btn";
    removeBtn.title = "Remove medicine";
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", () => {
      state.medicines = state.medicines.filter((m) => m.id !== item.id);
      renderChips();
    });
    chip.appendChild(removeBtn);

    chipsContainer.appendChild(chip);
  });
}

// ---------------- FILE UPLOAD & LAPTOP WEBCAM OCR ----------------

async function handleImageSelected(blob, filename) {
  state.lastImageBlob = blob;
  state.lastImageName = filename || "prescription.jpg";

  const objectUrl = URL.createObjectURL(blob);
  previewImage.src = objectUrl;
  previewPanel.classList.remove("hidden");
  reExtractBtn.classList.remove("hidden");

  await runOcrExtraction(blob, state.lastImageName);
}

async function runOcrExtraction(blob, filename) {
  setStatus(ocrStatus, "Reading prescription image with Gemini Vision OCR...");
  reExtractBtn.disabled = true;

  const formData = new FormData();
  formData.append("file", blob, filename);

  try {
    const res = await fetch("/api/extract-prescription", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || "Image upload failed.");
    }
    if (!data.available) {
      throw new Error(data.error || "OCR service unavailable.");
    }

    const extracted = data.extracted_medicines || [];
    if (!extracted.length) {
      setStatus(
        ocrStatus,
        `No medicines detected (${data.image_quality_note || "try a clearer photo or type manually"}).`,
        true
      );
      return;
    }

    extracted.forEach((med) => {
      addMedicineItem({
        name: med.medicine_name || med.raw_text || "",
        dosage: med.dosage || "",
        frequency: med.frequency || "",
        needsConfirmation: Boolean(med.needs_user_confirmation || med.confidence !== "high"),
        source: "ocr",
      });
    });

    const reviewCount = extracted.filter(
      (m) => m.needs_user_confirmation || m.confidence !== "high"
    ).length;
    const note = data.image_quality_note ? ` · ${data.image_quality_note}` : "";
    const reviewMsg = reviewCount
      ? ` (${reviewCount} marked amber for review)`
      : " (all high confidence)";
    setStatus(ocrStatus, `Extracted ${extracted.length} medicine(s)${reviewMsg}${note}`);
  } catch (err) {
    setStatus(ocrStatus, `OCR error: ${err.message}`, true);
  } finally {
    reExtractBtn.disabled = false;
  }
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((track) => track.stop());
    state.cameraStream = null;
  }
  cameraVideo.srcObject = null;
  cameraPanel.classList.add("hidden");
}

openCameraBtn.addEventListener("click", async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStatus(ocrStatus, "Webcam capture is not supported in this browser.", true);
    previewPanel.classList.remove("hidden");
    return;
  }

  try {
    stopCamera();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    state.cameraStream = stream;
    cameraVideo.srcObject = stream;
    cameraPanel.classList.remove("hidden");
    setStatus(ocrStatus, "Hold the prescription steady in good lighting, then click Capture & Extract.");
  } catch (err) {
    previewPanel.classList.remove("hidden");
    setStatus(
      ocrStatus,
      `Could not open camera (${err.message}). Check browser camera permission or upload an image file instead.`,
      true
    );
  }
});

capturePhotoBtn.addEventListener("click", () => {
  if (!state.cameraStream || !cameraVideo.videoWidth) return;

  captureCanvas.width = cameraVideo.videoWidth;
  captureCanvas.height = cameraVideo.videoHeight;
  const ctx = captureCanvas.getContext("2d");
  ctx.drawImage(cameraVideo, 0, 0, captureCanvas.width, captureCanvas.height);

  stopCamera();

  captureCanvas.toBlob(
    (blob) => {
      if (blob) {
        handleImageSelected(blob, "webcam_prescription.jpg");
      }
    },
    "image/jpeg",
    0.92
  );
});

closeCameraBtn.addEventListener("click", stopCamera);
window.addEventListener("beforeunload", () => {
  stopCamera();
  stopSpeaking();
});

fileInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (file) {
    handleImageSelected(file, file.name);
    fileInput.value = "";
  }
});

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  const file = e.dataTransfer?.files?.[0];
  if (file) handleImageSelected(file, file.name);
});

reExtractBtn.addEventListener("click", () => {
  if (state.lastImageBlob) {
    runOcrExtraction(state.lastImageBlob, state.lastImageName);
  }
});

// ---------------- MANUAL & VOICE INPUT ----------------

function handleManualAdd() {
  if (!manualInput.value.trim()) return;
  addFromCommaText(manualInput.value, { needsConfirmation: false, source: "manual" });
  manualInput.value = "";
  manualInput.focus();
}

addManualBtn.addEventListener("click", handleManualAdd);
manualInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleManualAdd();
  }
});

loadSampleBtn.addEventListener("click", () => {
  state.medicines = [];
  ["Ecosprin 75", "Warfarin", "Dolo 650", "Crocin 500"].forEach((name) =>
    addMedicineItem({ name, source: "manual" })
  );
  setStatus(voiceStatus, "Loaded sample prescription (4 medicines). Click Verify Safety below.");
});

clearAllBtn.addEventListener("click", () => {
  stopSpeaking();
  state.medicines = [];
  renderChips();
  resultsSection.classList.add("hidden");
  setStatus(verifyStatus, "");
});

voiceInputBtn.addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setStatus(
      voiceStatus,
      "Voice input requires Chrome or Edge (Web Speech API not supported in this browser).",
      true
    );
    return;
  }

  if (state.isRecording && state.recognition) {
    state.recognition.stop();
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = LANG_LOCALE[languageSelect.value] || "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  state.recognition = recognition;
  state.isRecording = true;
  voiceInputBtn.textContent = "Stop Listening...";
  voiceInputBtn.classList.add("btn-recording");
  setStatus(voiceStatus, `Listening (${recognition.lang})... Speak medicine names clearly.`);

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    setStatus(voiceStatus, `Heard: "${transcript}" — added in amber for quick verification.`);
    addFromCommaText(transcript, { needsConfirmation: true, source: "voice" });
  };

  recognition.onerror = (event) => {
    setStatus(voiceStatus, `Voice recognition error: ${event.error}`, true);
  };

  recognition.onend = () => {
    state.isRecording = false;
    voiceInputBtn.textContent = "Dictate Medicines";
    voiceInputBtn.classList.remove("btn-recording");
  };

  recognition.start();
});

// ---------------- VERIFY SAFETY (GRAPH-RAG + MULTILINGUAL EXPLAINER) ----------------

verifyBtn.addEventListener("click", async () => {
  const meds = state.medicines.map((m) => m.name.trim()).filter(Boolean);
  if (!meds.length) return;

  stopSpeaking();
  verifyBtn.disabled = true;
  verifyBtn.textContent = "Checking Graph-RAG...";
  setStatus(
    verifyStatus,
    "Querying NIH RxNorm, Neo4j DDInter 2.0, OpenFDA labels, and generating grounded explanation..."
  );

  try {
    const res = await fetch("/api/analyze-and-explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        medicines: meds,
        language: languageSelect.value,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || "Safety analysis failed.");
    }

    state.lastResponse = data;
    renderDashboard(data);
    setStatus(verifyStatus, "");
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    setStatus(verifyStatus, `Verification error: ${err.message}`, true);
  } finally {
    verifyBtn.disabled = !state.medicines.length;
    verifyBtn.textContent = "Verify Safety";
  }
});

// ---------------- RENDER GROUNDED RESULTS DASHBOARD ----------------

function renderDashboard(data) {
  const report = data.evidence_report;
  const exp = data.explanation || {};
  const risk = report.overall_risk || "NONE_DETECTED";

  resultsSection.classList.remove("hidden");
  ttsHint.classList.add("hidden");
  riskBanner.className = `risk-banner risk-${risk}`;

  const riskLabelMap = {
    HIGH: "HIGH RISK — MAJOR INTERACTION",
    MODERATE: "MODERATE RISK — REVIEW ADVISED",
    LOW: "LOW RISK — MINOR INTERACTION",
    NONE_DETECTED: "NO INTERACTIONS DETECTED",
  };
  riskBadge.textContent = riskLabelMap[risk] || risk;

  resultHeadline.textContent =
    exp.available && exp.headline
      ? exp.headline
      : `Safety check completed for ${report.summary.total_inputs} medicine(s).`;

  resultSummary.textContent =
    exp.available && exp.risk_summary
      ? exp.risk_summary
      : "Showing deterministic evidence from NIH RxNorm, Neo4j DDInter 2.0, and OpenFDA." +
        (exp.error ? ` (AI explainer note: ${exp.error})` : "");

  const s = report.summary;
  summaryMetrics.innerHTML = [
    `<span class="metric-pill">Major: ${s.major_interactions}</span>`,
    `<span class="metric-pill">Moderate: ${s.moderate_interactions}</span>`,
    `<span class="metric-pill">Duplicate Salts: ${s.duplicate_ingredient_alerts}</span>`,
    `<span class="metric-pill">Resolved Ingredients: ${s.resolved_ingredients}/${s.total_inputs}</span>`,
  ].join("");

  // Manual review banner
  const reviewReasons = [];
  if (exp.available && exp.manual_review_note) {
    reviewReasons.push(exp.manual_review_note);
  }
  if (report.unresolved_medicines?.length) {
    reviewReasons.push(`Unresolved by RxNorm: ${report.unresolved_medicines.join(", ")}`);
  }
  if (report.graph_unmatched_drugs?.length) {
    reviewReasons.push(`Not found in DDInter 2.0 graph: ${report.graph_unmatched_drugs.join(", ")}`);
  }

  if (report.requires_manual_review || reviewReasons.length) {
    manualReviewBanner.classList.remove("hidden");
    manualReviewBanner.innerHTML = `<strong>Manual Pharmacist Review Recommended:</strong> ${escapeHtml(
      reviewReasons.join(" | ") ||
        "One or more medicines used an approximate match and should be confirmed."
    )}`;
  } else {
    manualReviewBanner.classList.add("hidden");
  }

  // Interaction cards (prefer grounded LLM alerts, fall back to deterministic graph edges)
  const alerts =
    exp.available && exp.interaction_alerts?.length
      ? exp.interaction_alerts
      : (report.interactions || [])
          .filter((i) => i.severity === "Major" || i.severity === "Moderate")
          .map((i) => ({
            drugs: `${i.drug_a} + ${i.drug_b}`,
            severity: i.severity,
            plain_explanation: `Verified ${i.severity} drug-drug interaction in ${i.source}.`,
            source_citation: `${i.source} (${i.ddinter_id_a} - ${i.ddinter_id_b})`,
          }));

  if (!alerts.length) {
    interactionCards.innerHTML =
      '<p class="empty-note">No Major or Moderate drug-drug interactions found among resolved medicines.</p>';
  } else {
    interactionCards.innerHTML = alerts
      .map(
        (a) => `
      <div class="finding-card sev-${escapeHtml(a.severity)}">
        <div class="finding-head">
          <strong>${escapeHtml(a.drugs)}</strong>
          <span class="sev-badge sev-${escapeHtml(a.severity)}">${escapeHtml(a.severity)}</span>
        </div>
        <div>${escapeHtml(a.plain_explanation)}</div>
        <div class="finding-source">Source: ${escapeHtml(a.source_citation)}</div>
      </div>`
      )
      .join("");
  }

  // Duplicate active ingredients
  const dups =
    exp.available && exp.duplicate_salt_alerts?.length
      ? exp.duplicate_salt_alerts
      : (report.duplicate_ingredients || []).map((d) => ({
          ingredient: d.ingredient_name,
          matched_medicines: d.matched_inputs,
          plain_explanation: `Multiple medicines contain the same active ingredient (${d.ingredient_name}), increasing overdose risk.`,
        }));

  if (!dups.length) {
    duplicateCards.innerHTML =
      '<p class="empty-note">No duplicate active ingredients detected.</p>';
  } else {
    duplicateCards.innerHTML = dups
      .map(
        (d) => `
      <div class="finding-card sev-Moderate">
        <div class="finding-head">
          <strong>${escapeHtml(d.ingredient)}</strong>
          <span class="sev-badge sev-Moderate">Duplicate Salt</span>
        </div>
        <div><strong>Medicines:</strong> ${escapeHtml((d.matched_medicines || []).join(", "))}</div>
        <div style="margin-top:4px;">${escapeHtml(d.plain_explanation)}</div>
      </div>`
      )
      .join("");
  }

  // Questions for doctor
  if (exp.available && exp.questions_for_doctor?.length) {
    questionsCard.classList.remove("hidden");
    questionsList.innerHTML = exp.questions_for_doctor
      .map((q) => `<li>${escapeHtml(q)}</li>`)
      .join("");
  } else {
    questionsCard.classList.add("hidden");
  }

  // Expandable citations: RxNorm
  rxnormTableWrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Input Medicine</th>
          <th>Active Ingredient</th>
          <th>Match</th>
          <th>RxCUI</th>
        </tr>
      </thead>
      <tbody>
        ${(report.normalized_drugs || [])
          .map(
            (d) => `
          <tr>
            <td>${escapeHtml(d.input_name)}${d.alias_used ? `<br><small>${escapeHtml(d.alias_used)}</small>` : ""}</td>
            <td>${escapeHtml(d.ingredient_name || "Unresolved")}</td>
            <td>${escapeHtml(d.match_method || "none")}</td>
            <td>${
              d.source_url
                ? `<a href="${escapeHtml(d.source_url)}" target="_blank" rel="noopener">${escapeHtml(d.ingredient_rxcui || d.rxcui)}</a>`
                : "—"
            }</td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>`;

  // Expandable citations: DDInter 2.0
  if (!report.interactions?.length) {
    ddinterTableWrap.innerHTML = '<p class="empty-note">No DDInter 2.0 edges returned for this set.</p>';
  } else {
    ddinterTableWrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Drug A</th>
            <th>Drug B</th>
            <th>Severity</th>
            <th>DDInter IDs</th>
          </tr>
        </thead>
        <tbody>
          ${report.interactions
            .map(
              (i) => `
            <tr>
              <td>${escapeHtml(i.drug_a)}</td>
              <td>${escapeHtml(i.drug_b)}</td>
              <td><span class="sev-badge sev-${escapeHtml(i.severity)}">${escapeHtml(i.severity)}</span></td>
              <td>${escapeHtml(i.ddinter_id_a)} / ${escapeHtml(i.ddinter_id_b)}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
  }

  // Expandable citations: OpenFDA
  const foundLabels = (report.fda_evidence || []).filter((f) => f.found);
  if (!foundLabels.length) {
    fdaEvidenceWrap.innerHTML =
      '<p class="empty-note">No OpenFDA label snippets were needed or matched for this prescription.</p>';
  } else {
    fdaEvidenceWrap.innerHTML = foundLabels
      .map(
        (f) => `
      <div class="fda-block">
        <h4>${escapeHtml(f.query.toUpperCase())} ${
          f.source_url
            ? `— <a href="${escapeHtml(f.source_url)}" target="_blank" rel="noopener">OpenFDA Source</a>`
            : ""
        }</h4>
        ${f.boxed_warning ? `<p><strong>Boxed Warning:</strong> ${escapeHtml(f.boxed_warning)}</p>` : ""}
        ${f.drug_interactions ? `<p><strong>Drug Interactions:</strong> ${escapeHtml(f.drug_interactions)}</p>` : ""}
        ${f.warnings_and_cautions ? `<p><strong>Warnings &amp; Cautions:</strong> ${escapeHtml(f.warnings_and_cautions)}</p>` : ""}
      </div>`
      )
      .join("");
  }

  // Medical disclaimer
  disclaimerBox.textContent =
    (exp.available && exp.medical_disclaimer) ||
    "Medical Disclaimer: This tool is for informational support only and does not replace professional medical advice. Never stop prescribed medications without consulting your doctor or pharmacist.";
}

// ---------------- MULTILINGUAL TEXT-TO-SPEECH (/api/tts + FALLBACK) ----------------

function buildSpeechText(data) {
  const exp = data?.explanation;
  if (exp?.available) {
    const parts = [exp.headline, exp.risk_summary];
    (exp.interaction_alerts || []).forEach((a) => parts.push(`${a.drugs}. ${a.plain_explanation}`));
    (exp.duplicate_salt_alerts || []).forEach((d) => parts.push(d.plain_explanation));
    if (exp.manual_review_note) parts.push(exp.manual_review_note);
    if (exp.medical_disclaimer) parts.push(exp.medical_disclaimer);
    return parts.filter(Boolean).join(" ").slice(0, 3400);
  }
  return (resultHeadline.textContent + " " + resultSummary.textContent).slice(0, 3400);
}

function stopSpeaking() {
  if (state.currentAudio) {
    state.currentAudio.pause();
    state.currentAudio.currentTime = 0;
    state.currentAudio = null;
  }
  if (state.currentAudioUrl) {
    URL.revokeObjectURL(state.currentAudioUrl);
    state.currentAudioUrl = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  readAloudBtn.disabled = false;
  readAloudBtn.textContent = "Listen / Read Aloud";
  readAloudBtn.classList.remove("hidden");
  stopAloudBtn.classList.add("hidden");
}

function speakWithBrowserFallback(text, langCode) {
  if (!("speechSynthesis" in window)) return;
  const locale = LANG_LOCALE[langCode] || "en-IN";
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;

  const voices = window.speechSynthesis.getVoices();
  const matchingVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langCode));
  if (matchingVoice) utterance.voice = matchingVoice;

  utterance.onstart = () => {
    readAloudBtn.classList.add("hidden");
    stopAloudBtn.classList.remove("hidden");
  };
  utterance.onend = stopSpeaking;
  utterance.onerror = stopSpeaking;
  window.speechSynthesis.speak(utterance);
}

readAloudBtn.addEventListener("click", async () => {
  if (!state.lastResponse) return;

  stopSpeaking();
  const langCode = state.lastResponse.explanation?.language || languageSelect.value || "en";
  const text = buildSpeechText(state.lastResponse);

  readAloudBtn.disabled = true;
  readAloudBtn.textContent = "Generating Voice...";
  ttsHint.classList.add("hidden");

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language: langCode }),
    });
    if (!res.ok) {
      throw new Error(`TTS server returned ${res.status}`);
    }

    const engine = res.headers.get("X-TTS-Engine") || "backend-tts";
    const audioBlob = await res.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);

    state.currentAudio = audio;
    state.currentAudioUrl = audioUrl;

    audio.onplay = () => {
      readAloudBtn.classList.add("hidden");
      stopAloudBtn.classList.remove("hidden");
      ttsHint.textContent = `Playing audio via ${engine}`;
      ttsHint.classList.remove("hidden");
    };
    audio.onended = stopSpeaking;
    audio.onerror = () => {
      stopSpeaking();
      ttsHint.textContent = "Audio playback failed; trying browser speech fallback.";
      ttsHint.classList.remove("hidden");
      speakWithBrowserFallback(text, langCode);
    };

    await audio.play();
  } catch (err) {
    readAloudBtn.disabled = false;
    readAloudBtn.textContent = "Listen / Read Aloud";
    ttsHint.textContent = `Server TTS unavailable (${err.message}); using browser fallback.`;
    ttsHint.classList.remove("hidden");
    speakWithBrowserFallback(text, langCode);
  }
});

stopAloudBtn.addEventListener("click", stopSpeaking);
if ("speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
}