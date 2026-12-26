(() => {
  if (window.__rxStartupSuiteV1) return;
  window.__rxStartupSuiteV1 = true;

  const origFetch = window.fetch.bind(window);
  const LS_PID = "rx_safety_last_patient_id_v1";
  const LS_QUICK_PIN = "rx_quick_pin_v1";
  const LS_COMM_USER = "rx_comm_user";

  const COPY = {
    en: {
      installBtn: "📲 Install App",
      installedBtn: "✓ App Installed",
      iosTitle: "Add RxSafety to Your Home Screen",
      iosSub: "Open RxSafety with 1 tap — just like WhatsApp, with no browser bar.",
      iosSteps: "1. Tap the Share icon (⎋) at the bottom of Safari.\n2. Scroll down and tap 'Add to Home Screen'.\n3. Tap 'Add' — done!",
      androidManual: "Open your browser menu (⋮) and tap 'Install App' or 'Add to Home Screen'.",
      savedTitle: "Patient ID Saved on This Phone!",
      savedSub: "You do NOT need to memorize this ID. Next time you open the app, just enter your 4-digit PIN.",
      savedIdLbl: "Your Saved Patient ID",
      savedPinNote: "Remember only your 4-digit PIN (or save a 1-tap WhatsApp backup below).",
      sendWaBtn: "📲 Save to WhatsApp",
      qrBtn: "🖨️ Show QR Card",
      copyBtn: "📋 Copy ID",
      copiedBtn: "✅ Copied!",
      gotItBtn: "✓ Got It, Continue",
      quickSaved: (id) => `📱 Saved on this phone: ${id}`,
      switchId: "Use another ID",
      pinPh: "4-digit PIN",
      unlockBtn: "🔓 Unlock with PIN",
      rememberPin: "Remember PIN on this phone (1-tap unlock)",
      storiesTitle: "🌟 Trusted by Patients — Community Stories",
      storiesSub: "Real routines & feedback from users who chose to share publicly (private by default).",
      shareStoryBtn: "✍️ Share My Routine / Privacy",
      inviteWaBtn: "📲 Invite Family on WhatsApp",
      showTop10: (n) => `Show Top ${Math.min(10, n)} Stories`,
      showTop3: "Show Top 3",
      emptyStories: "No public stories yet — be the first willing patient or caregiver to share your daily routine or feedback!",
      optModalTitle: "Community Profile & Privacy Choice",
      optModalSub: "Your details stay private by default. Choose whether to inspire other patients on the Top 10 board.",
      optPrivateTitle: "🔒 Keep Private",
      optPrivateDesc: "Counted in total users only. Nothing shown publicly.",
      optPublicTitle: "🌟 Share Publicly",
      optPublicDesc: "Show my first name, routine & feedback to help others.",
      lblName: "Your First Name / Display Name *",
      lblCity: "City / Town (Optional)",
      lblRoutine: "Your Daily Medicine Routine Tip (Optional)",
      phRoutine: "e.g. Morning BP pill at 8 AM after breakfast, Vitamin D on Sundays",
      lblNote: "How has this app helped you? (Optional)",
      phNote: "e.g. Caught a duplicate Paracetamol clash for my father!",
      savePrefBtn: "Save Preference",
      savedPrefOk: "✅ Saved! Thank you.",
      waShareMsg: "Check if your family's daily tablets clash or have cheaper exact-salt substitutes — works by voice & photo in Telugu, Tamil, Hindi & English (Free):",
    },
    hi: {
      installBtn: "📲 ऐप इंस्टॉल करें",
      installedBtn: "✓ ऐप इंस्टॉल है",
      iosTitle: "RxSafety को होम स्क्रीन पर जोड़ें",
      iosSub: "WhatsApp की तरह 1 टैप में खोलें।",
      iosSteps: "1. Safari में नीचे Share (⎋) बटन दबाएं।\n2. 'Add to Home Screen' चुनें।\n3. 'Add' दबाएं — हो गया!",
      androidManual: "ब्राउज़र मेन्यू (⋮) खोलें और 'Install App' या 'Add to Home Screen' चुनें।",
      savedTitle: "पेशेंट ID इस फोन में सेव हो गई!",
      savedSub: "आपको यह ID याद रखने की ज़रूरत नहीं है। अगली बार बस अपना 4-अंकों का PIN डालें।",
      savedIdLbl: "आपकी सेव की गई पेशेंट ID",
      savedPinNote: "बस अपना 4-अंकों का PIN याद रखें।",
      sendWaBtn: "📲 WhatsApp पर सेव करें",
      qrBtn: "🖨️ QR कार्ड देखें",
      copyBtn: "📋 ID कॉपी करें",
      copiedBtn: "✅ कॉपी हो गया!",
      gotItBtn: "✓ ठीक है, आगे बढ़ें",
      quickSaved: (id) => `📱 इस फोन में सेव: ${id}`,
      switchId: "दूसरी ID चुनें",
      pinPh: "4-अंकों का PIN",
      unlockBtn: "🔓 PIN से खोलें",
      rememberPin: "इस फोन में PIN याद रखें (1-टैप अनलॉक)",
      storiesTitle: "🌟 मरीजों के अनुभव — कम्युनिटी स्टोरीज़",
      storiesSub: "उन लोगों के अनुभव जिन्होंने स्वेच्छा से नाम व रूटीन साझा किया है।",
      shareStoryBtn: "✍️ अपना अनुभव / प्राइवेसी",
      inviteWaBtn: "📲 परिवार को WhatsApp करें",
      showTop10: (n) => `टॉप ${Math.min(10, n)} देखें`,
      showTop3: "टॉप 3 दिखाएं",
      emptyStories: "अभी कोई पब्लिक स्टोरी नहीं है — सबसे पहले अपना अनुभव साझा करें!",
      optModalTitle: "कम्युनिटी प्रोफाइल और प्राइवेसी",
      optModalSub: "आपकी जानकारी डिफ़ॉल्ट रूप से प्राइवेट रहती है। चुनें कि क्या आप दूसरों की मदद के लिए साझा करना चाहते हैं।",
      optPrivateTitle: "🔒 प्राइवेट रखें",
      optPrivateDesc: "केवल कुल संख्या में गिने जाएंगे।",
      optPublicTitle: "🌟 पब्लिक शेयर करें",
      optPublicDesc: "नाम, रूटीन और फीडबैक दूसरों को दिखेगा।",
      lblName: "आपका नाम *",
      lblCity: "शहर (वैकल्पिक)",
      lblRoutine: "रोज़ाना दवा का रूटीन (वैकल्पिक)",
      phRoutine: "जैसे सुबह 8 बजे नाश्ते के बाद बीपी की दवा",
      lblNote: "इस ऐप से आपको कैसे मदद मिली? (वैकल्पिक)",
      phNote: "जैसे पापा की दवा में डबल पैरासिटामोल पकड़ में आया!",
      savePrefBtn: "सेव करें",
      savedPrefOk: "✅ सेव हो गया! धन्यवाद।",
      waShareMsg: "अपने परिवार की रोज़ाना दवाओं का टकराव और सस्ता विकल्प फोटो या आवाज़ से जांचें (मुफ्त):",
    },
    te: {
      installBtn: "📲 యాప్ ఇన్‌స్టాల్",
      installedBtn: "✓ యాప్ ఇన్‌స్టాల్ అయింది",
      iosTitle: "RxSafety ను హోమ్ స్క్రీన్‌కు జోడించండి",
      iosSub: "WhatsApp లాగే 1 ట్యాప్‌లో ఓపెన్ చేసుకోండి.",
      iosSteps: "1. Safari లో కింద Share (⎋) నొక్కండి.\n2. 'Add to Home Screen' ఎంచుకోండి.\n3. 'Add' నొక్కండి — అంతే!",
      androidManual: "బ్రౌజర్ మెనూ (⋮) తెరిచి 'Install App' లేదా 'Add to Home Screen' నొక్కండి.",
      savedTitle: "మీ పేషెంట్ ID ఈ ఫోన్‌లో సేవ్ అయింది!",
      savedSub: "ఈ ID ని మీరు గుర్తుంచుకోవాల్సిన అవసరం లేదు. తర్వాతి సారి మీ 4 అంకెల PIN మాత్రమే ఎంటర్ చేయండి.",
      savedIdLbl: "సేవ్ అయిన పేషెంట్ ID",
      savedPinNote: "కేవలం మీ 4 అంకెల PIN మాత్రమే గుర్తుంచుకోండి.",
      sendWaBtn: "📲 WhatsApp లో సేవ్",
      qrBtn: "🖨️ QR కార్డ్ చూడు",
      copyBtn: "📋 ID కాపీ",
      copiedBtn: "✅ కాపీ అయింది!",
      gotItBtn: "✓ సరే, కొనసాగించు",
      quickSaved: (id) => `📱 ఈ ఫోన్‌లో సేవ్ అయింది: ${id}`,
      switchId: "వేరే ID వాడండి",
      pinPh: "4 అంకెల PIN",
      unlockBtn: "🔓 PIN తో ఓపెన్",
      rememberPin: "ఈ ఫోన్‌లో PIN గుర్తుంచుకో (1-ట్యాప్)",
      storiesTitle: "🌟 పేషెంట్ల అనుభవాలు — కమ్యూనిటీ స్టోరీస్",
      storiesSub: "స్వచ్ఛందంగా తమ పేరు మరియు దినచర్యను పంచుకున్న వినియోగదారులు.",
      shareStoryBtn: "✍️ నా అనుభవం / ప్రైవసీ",
      inviteWaBtn: "📲 కుటుంబానికి WhatsApp",
      showTop10: (n) => `టాప్ ${Math.min(10, n)} చూడండి`,
      showTop3: "టాప్ 3 చూపించు",
      emptyStories: "ఇంకా పబ్లిక్ స్టోరీలు లేవు — మొదటి వ్యక్తిగా మీ అనుభవాన్ని పంచుకోండి!",
      optModalTitle: "కమ్యూనిటీ ప్రొఫైల్ & ప్రైవసీ",
      optModalSub: "మీ వివరాలు డిఫాల్ట్‌గా ప్రైవేట్‌గా ఉంటాయి. ఇతరులకు సహాయపడటానికి పంచుకోవాలా వద్దా ఎంచుకోండి.",
      optPrivateTitle: "🔒 ప్రైవేట్‌గా ఉంచు",
      optPrivateDesc: "మొత్తం సంఖ్యలో మాత్రమే లెక్కించబడుతుంది.",
      optPublicTitle: "🌟 పబ్లిక్‌గా పంచుకో",
      optPublicDesc: "నా పేరు, రొటీన్ & ఫీడ్‌బ్యాక్ ఇతరులకు కనిపిస్తాయి.",
      lblName: "మీ పేరు *",
      lblCity: "నగరం / ఊరు (ఐచ్ఛికం)",
      lblRoutine: "మీ రోజువారీ మందుల రొటీన్ (ఐచ్ఛికం)",
      phRoutine: "ఉదా: ఉదయం 8 గంటలకు టిఫిన్ తర్వాత BP మాత్ర",
      lblNote: "ఈ యాప్ మీకు ఎలా సహాయపడింది? (ఐచ్ఛికం)",
      phNote: "ఉదా: నాన్నగారి మందుల్లో డబుల్ పారాసిటమాల్ గుర్తించాము!",
      savePrefBtn: "సేవ్ చేయి",
      savedPrefOk: "✅ సేవ్ అయింది! ధన్యవాదాలు.",
      waShareMsg: "మీ కుటుంబ సభ్యుల మందుల ఘర్షణ & తక్కువ ధర ప్రత్యామ్నాయాలు ఫోటో లేదా వాయిస్‌తో తనిఖీ చేయండి (ఉచితం):",
    },
    ta: {
      installBtn: "📲 செயலியை நிறுவு",
      installedBtn: "✓ செயலி நிறுவப்பட்டது",
      iosTitle: "RxSafety ஐ முகப்புத் திரையில் சேர்க்கவும்",
      iosSub: "WhatsApp போல ஒரே தட்டில் திறக்கலாம்.",
      iosSteps: "1. Safari கீழே உள்ள Share (⎋) ஐத் தட்டவும்.\n2. 'Add to Home Screen' தேர்ந்தெடுக்கவும்.\n3. 'Add' தட்டவும் — முடிந்தது!",
      androidManual: "உலாவி மெனு (⋮) திறந்து 'Install App' அல்லது 'Add to Home Screen' தட்டவும்.",
      savedTitle: "நோயாளி ID இந்த போனில் சேமிக்கப்பட்டது!",
      savedSub: "இந்த ID ஐ நினைவில் வைத்திருக்கத் தேவையில்லை. அடுத்த முறை உங்கள் 4 இலக்க PIN மட்டும் போதும்.",
      savedIdLbl: "சேமிக்கப்பட்ட நோயாளி ID",
      savedPinNote: "உங்கள் 4 இலக்க PIN மட்டும் நினைவில் கொள்ளுங்கள்.",
      sendWaBtn: "📲 WhatsApp இல் சேமி",
      qrBtn: "🖨️ QR அட்டை காட்டு",
      copyBtn: "📋 ID நகலெடு",
      copiedBtn: "✅ நகலெடுக்கப்பட்டது!",
      gotItBtn: "✓ சரி, தொடரவும்",
      quickSaved: (id) => `📱 சேமிக்கப்பட்டது: ${id}`,
      switchId: "வேறு ID",
      pinPh: "4 இலக்க PIN",
      unlockBtn: "🔓 PIN உடன் திற",
      rememberPin: "இந்த போனில் PIN நினைவில் வை",
      storiesTitle: "🌟 பயனர் அனுபவங்கள் — கம்யூனிட்டி",
      storiesSub: "விருப்பத்துடன் தங்கள் அனுபவத்தைப் பகிர்ந்த பயனர்கள்.",
      shareStoryBtn: "✍️ என் அனுபவம் / தனியுரிமை",
      inviteWaBtn: "📲 குடும்பத்திற்கு WhatsApp",
      showTop10: (n) => `முதல் ${Math.min(10, n)} பார்க்க`,
      showTop3: "முதல் 3 காட்டு",
      emptyStories: "இன்னும் பகிரப்பட்ட கதைகள் இல்லை — முதலில் உங்கள் அனுபவத்தைப் பகிரவும்!",
      optModalTitle: "கம்யூனிட்டி & தனியுரிமை விருப்பம்",
      optModalSub: "உங்கள் விவரங்கள் இயல்பாகத் தனியுரிமையாக இருக்கும்.",
      optPrivateTitle: "🔒 தனியுரிமை",
      optPrivateDesc: "மொத்த எண்ணிக்கையில் மட்டுமே சேரும்.",
      optPublicTitle: "🌟 பொதுவில் பகிர்",
      optPublicDesc: "பெயர், அட்டவணை & கருத்து பிறருக்குத் தெரியும்.",
      lblName: "உங்கள் பெயர் *",
      lblCity: "நகரம் (விருப்பம்)",
      lblRoutine: "தினசரி மருந்து அட்டவணை (விருப்பம்)",
      phRoutine: "எ.கா. காலை 8 மணிக்கு உணவுக்குப் பின் BP மாத்திரை",
      lblNote: "இந்த செயலி எப்படி உதவியது? (விருப்பம்)",
      phNote: "எ.கா. அப்பா மாத்திரையில் இரட்டை பாராசிட்டமால் தெரிந்தது!",
      savePrefBtn: "சேமி",
      savedPrefOk: "✅ சேமிக்கப்பட்டது! நன்றி.",
      waShareMsg: "உங்கள் குடும்பத்தின் தினசரி மாத்திரை மோதல்களை புகைப்படம் அல்லது குரலில் சரிபார்க்கவும் (இலவசம்):",
    },
  };

  function getLang() {
    const v = document.getElementById("languageSelect")?.value || "en";
    return COPY[v] ? v : "en";
  }

  function t(key) {
    const l = getLang();
    return (COPY[l] && COPY[l][key]) || COPY.en[key] || key;
  }

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  // ===========================================================================
  // 1. PWA REGISTRATION & 1-TAP HOME-SCREEN INSTALL
  // ===========================================================================
  let deferredInstallPrompt = null;
  const isStandalone = () =>
    window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent || "");

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    refreshInstallButton();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    refreshInstallButton();
  });

  function refreshInstallButton() {
    const btn = document.getElementById("rxsInstallAppBtn");
    if (!btn) return;
    if (isStandalone()) {
      btn.textContent = t("installedBtn");
      btn.disabled = true;
      btn.classList.remove("rxs-install-btn");
    } else {
      btn.textContent = t("installBtn");
      btn.disabled = false;
      btn.classList.add("rxs-install-btn");
    }
  }

  async function triggerInstallFlow() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch (_) {}
      deferredInstallPrompt = null;
      refreshInstallButton();
      return;
    }
    showInfoModal(t("iosTitle"), isIOS() ? t("iosSub") : t("iosSub"), isIOS() ? t("iosSteps") : t("androidManual"));
  }

  function mountInstallButtonInHub() {
    const group = document.querySelector("#rxHubRoot .rxh-sec-group");
    if (!group || document.getElementById("rxsInstallAppBtn")) return;
    const btn = document.createElement("button");
    btn.id = "rxsInstallAppBtn";
    btn.type = "button";
    btn.className = "rxh-btn-sec rxs-install-btn";
    btn.addEventListener("click", triggerInstallFlow);
    group.prepend(btn);
    refreshInstallButton();
  }

  // ===========================================================================
  // 2. PATIENT ID "SAVED!" CONFIRMATION MODAL + PIN-ONLY QUICK UNLOCK
  // ===========================================================================
  function ensureModals() {
    if (!document.getElementById("rxsSavedBackdrop")) {
      const div = document.createElement("div");
      div.id = "rxsSavedBackdrop";
      div.className = "rxs-modal-backdrop hidden";
      div.innerHTML = `
        <div class="rxs-modal" role="dialog" aria-modal="true">
          <div class="rxs-modal-check">✓</div>
          <h3 id="rxsSavedTitle" class="rxs-modal-title"></h3>
          <p id="rxsSavedSub" class="rxs-modal-sub"></p>
          <div class="rxs-id-hero">
            <span id="rxsSavedIdLbl" class="rxs-id-hero-label"></span>
            <strong id="rxsSavedIdVal" class="rxs-id-hero-val"></strong>
            <span id="rxsSavedPinNote" class="rxs-id-hero-note"></span>
          </div>
          <div class="rxs-modal-actions">
            <button id="rxsSavedWaBtn" type="button" class="rxs-mbtn rxs-mbtn-wa"></button>
            <button id="rxsSavedQrBtn" type="button" class="rxs-mbtn"></button>
          </div>
          <div class="rxs-modal-actions" style="grid-template-columns:1fr">
            <button id="rxsSavedCopyBtn" type="button" class="rxs-mbtn"></button>
          </div>
          <button id="rxsSavedDoneBtn" type="button" class="rxs-mbtn rxs-mbtn-primary"></button>
        </div>
      `;
      document.body.appendChild(div);

      div.addEventListener("click", (e) => {
        if (e.target === div) div.classList.add("hidden");
      });
      document.getElementById("rxsSavedDoneBtn").addEventListener("click", () => div.classList.add("hidden"));
      document.getElementById("rxsSavedQrBtn").addEventListener("click", () => {
        div.classList.add("hidden");
        const details = document.getElementById("cloudSyncDetails");
        if (details) details.open = true;
        document.getElementById("showQrCardBtn")?.click();
      });
      document.getElementById("rxsSavedWaBtn").addEventListener("click", () => {
        const waLink = document.getElementById("whatsappMagicLink");
        if (waLink && waLink.href && waLink.href.startsWith("http")) {
          window.open(waLink.href, "_blank", "noopener,noreferrer");
        } else {
          const pid = document.getElementById("rxsSavedIdVal")?.textContent || "";
          const msg = `My RxSafety Patient ID: ${pid} — Open: ${window.location.origin}`;
          window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
        }
      });
      document.getElementById("rxsSavedCopyBtn").addEventListener("click", async () => {
        const pid = document.getElementById("rxsSavedIdVal")?.textContent || "";
        try {
          await navigator.clipboard.writeText(pid);
          document.getElementById("rxsSavedCopyBtn").textContent = t("copiedBtn");
        } catch (_) {}
      });
    }

    if (!document.getElementById("rxsInfoBackdrop")) {
      const info = document.createElement("div");
      info.id = "rxsInfoBackdrop";
      info.className = "rxs-modal-backdrop hidden";
      info.innerHTML = `
        <div class="rxs-modal" role="dialog" aria-modal="true">
          <div class="rxs-modal-check">📲</div>
          <h3 id="rxsInfoTitle" class="rxs-modal-title"></h3>
          <p id="rxsInfoSub" class="rxs-modal-sub"></p>
          <div class="rxs-id-hero" style="text-align:left;white-space:pre-line;font-size:0.9rem;line-height:1.55;color:#0f172a" id="rxsInfoBody"></div>
          <button id="rxsInfoCloseBtn" type="button" class="rxs-mbtn rxs-mbtn-primary"></button>
        </div>
      `;
      document.body.appendChild(info);
      info.addEventListener("click", (e) => {
        if (e.target === info) info.classList.add("hidden");
      });
      document.getElementById("rxsInfoCloseBtn").addEventListener("click", () => info.classList.add("hidden"));
    }
  }

  function showInfoModal(title, sub, body) {
    ensureModals();
    document.getElementById("rxsInfoTitle").textContent = title;
    document.getElementById("rxsInfoSub").textContent = sub;
    document.getElementById("rxsInfoBody").textContent = body;
    document.getElementById("rxsInfoCloseBtn").textContent = t("gotItBtn");
    document.getElementById("rxsInfoBackdrop").classList.remove("hidden");
  }

  function showPatientSavedModal(patientId) {
    ensureModals();
    document.getElementById("rxsSavedTitle").textContent = t("savedTitle");
    document.getElementById("rxsSavedSub").textContent = t("savedSub");
    document.getElementById("rxsSavedIdLbl").textContent = t("savedIdLbl");
    document.getElementById("rxsSavedIdVal").textContent = patientId;
    document.getElementById("rxsSavedPinNote").textContent = t("savedPinNote");
    document.getElementById("rxsSavedWaBtn").textContent = t("sendWaBtn");
    document.getElementById("rxsSavedQrBtn").textContent = t("qrBtn");
    document.getElementById("rxsSavedCopyBtn").textContent = t("copyBtn");
    document.getElementById("rxsSavedDoneBtn").textContent = t("gotItBtn");
    document.getElementById("rxsSavedBackdrop").classList.remove("hidden");
  }

  function enhancePinOnlyUnlock() {
    const loggedOut = document.getElementById("patientLoggedOutView");
    const pidInput = document.getElementById("patientIdInput");
    const pinInput = document.getElementById("patientPinInput");
    const loadBtn = document.getElementById("loadPatientBtn");
    if (!loggedOut || !pidInput || !pinInput || !loadBtn) return;

    const savedPid = (localStorage.getItem(LS_PID) || "").trim();
    const existingBox = document.getElementById("rxsPinBox");
    const legacyRow = pidInput.closest(".patient-login-row, .inline-row, .form-row, div");

    if (!savedPid) {
      if (existingBox) existingBox.remove();
      if (legacyRow) legacyRow.classList.remove("rxs-hide-legacy");
      return;
    }

    if (!existingBox) {
      const box = document.createElement("div");
      box.id = "rxsPinBox";
      box.className = "rxs-pin-box";
      box.innerHTML = `
        <div class="rxs-pin-head">
          <span id="rxsPinSavedBadge" class="rxs-pin-saved-badge"></span>
          <button id="rxsSwitchIdBtn" type="button" class="rxs-pin-switch-link"></button>
        </div>
        <div class="rxs-pin-row">
          <input id="rxsQuickPinInput" class="rxs-pin-input" type="password" inputmode="numeric" maxlength="6" autocomplete="off" />
          <button id="rxsQuickUnlockBtn" type="button" class="rxs-pin-unlock-btn"></button>
        </div>
        <label class="rxs-pin-remember">
          <input id="rxsRememberPinCb" type="checkbox" />
          <span id="rxsRememberPinLbl"></span>
        </label>
      `;
      loggedOut.prepend(box);

      const savedPin = (localStorage.getItem(LS_QUICK_PIN) || "").trim();
      const qPin = document.getElementById("rxsQuickPinInput");
      const remCb = document.getElementById("rxsRememberPinCb");
      if (savedPin) {
        qPin.value = savedPin;
        remCb.checked = true;
      }

      document.getElementById("rxsQuickUnlockBtn").addEventListener("click", () => {
        const pin = (qPin.value || "").trim();
        const curPid = (localStorage.getItem(LS_PID) || "").trim();
        if (!curPid || !pin) return;
        if (remCb.checked) {
          try { localStorage.setItem(LS_QUICK_PIN, pin); } catch (_) {}
        } else {
          try { localStorage.removeItem(LS_QUICK_PIN); } catch (_) {}
        }
        pidInput.value = curPid;
        pinInput.value = pin;
        loadBtn.click();
      });

      qPin.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          document.getElementById("rxsQuickUnlockBtn").click();
        }
      });

      document.getElementById("rxsSwitchIdBtn").addEventListener("click", () => {
        if (legacyRow) legacyRow.classList.toggle("rxs-hide-legacy");
      });
    }

    document.getElementById("rxsPinSavedBadge").textContent = t("quickSaved")(savedPid);
    document.getElementById("rxsSwitchIdBtn").textContent = t("switchId");
    document.getElementById("rxsQuickPinInput").placeholder = t("pinPh");
    document.getElementById("rxsQuickUnlockBtn").textContent = t("unlockBtn");
    document.getElementById("rxsRememberPinLbl").textContent = t("rememberPin");

    if (legacyRow && !legacyRow.dataset.rxsToggled) {
      legacyRow.classList.add("rxs-hide-legacy");
      legacyRow.dataset.rxsToggled = "1";
    }
  }

  // ===========================================================================
  // 3. OPT-IN PUBLIC COMMUNITY STORIES (TOP 3 / TOP 10) + PRIVACY CHOICE
  // ===========================================================================
  const storiesState = {
    items: [],
    totalWilling: 0,
    expanded: false,
    optPublic: false,
  };

  function openWhatsAppInvite() {
    const shareText = `${t("waShareMsg")} ${window.location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
  }

  function ensureStoryModal() {
    if (document.getElementById("rxsStoryBackdrop")) return;
    const wrap = document.createElement("div");
    wrap.id = "rxsStoryBackdrop";
    wrap.className = "rxs-modal-backdrop hidden";
    wrap.innerHTML = `
      <div class="rxs-modal" role="dialog" aria-modal="true">
        <h3 id="rxsOptTitle" class="rxs-modal-title"></h3>
        <p id="rxsOptSub" class="rxs-modal-sub"></p>

        <div class="rxs-privacy-choice">
          <button id="rxsChoicePrivate" type="button" class="rxs-pchoice active">
            <strong id="rxsOptPrivT"></strong>
            <span id="rxsOptPrivD"></span>
          </button>
          <button id="rxsChoicePublic" type="button" class="rxs-pchoice">
            <strong id="rxsOptPubT"></strong>
            <span id="rxsOptPubD"></span>
          </button>
        </div>

        <form id="rxsStoryForm">
          <div class="rxs-field">
            <label id="rxsLblName" for="rxsStName"></label>
            <input id="rxsStName" type="text" required maxlength="80" />
          </div>
          <div class="rxs-field">
            <label id="rxsLblCity" for="rxsStCity"></label>
            <input id="rxsStCity" type="text" maxlength="80" />
          </div>
          <div id="rxsPublicFields">
            <div class="rxs-field">
              <label id="rxsLblRoutine" for="rxsStRoutine"></label>
              <input id="rxsStRoutine" type="text" maxlength="260" />
            </div>
            <div class="rxs-field">
              <label id="rxsLblNote" for="rxsStNote"></label>
              <textarea id="rxsStNote" rows="2" maxlength="400"></textarea>
            </div>
          </div>
          <p id="rxsStoryStatus" style="font-size:0.82rem;font-weight:700;color:#059669;margin:0 0 8px"></p>
          <div class="rxs-modal-actions">
            <button id="rxsStoryCancel" type="button" class="rxs-mbtn">Cancel</button>
            <button id="rxsStorySave" type="submit" class="rxs-mbtn rxs-mbtn-wa"></button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(wrap);

    wrap.addEventListener("click", (e) => {
      if (e.target === wrap) wrap.classList.add("hidden");
    });
    document.getElementById("rxsStoryCancel").addEventListener("click", () => wrap.classList.add("hidden"));

    const setPubChoice = (pub) => {
      storiesState.optPublic = Boolean(pub);
      document.getElementById("rxsChoicePrivate").classList.toggle("active", !storiesState.optPublic);
      document.getElementById("rxsChoicePublic").classList.toggle("active", storiesState.optPublic);
      document.getElementById("rxsPublicFields").style.opacity = storiesState.optPublic ? "1" : "0.45";
    };
    document.getElementById("rxsChoicePrivate").addEventListener("click", () => setPubChoice(false));
    document.getElementById("rxsChoicePublic").addEventListener("click", () => setPubChoice(true));

    document.getElementById("rxsStoryForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = (document.getElementById("rxsStName").value || "").trim();
      if (!name) return;
      const city = (document.getElementById("rxsStCity").value || "").trim();
      const routine = (document.getElementById("rxsStRoutine").value || "").trim();
      const note = (document.getElementById("rxsStNote").value || "").trim();

      let comm = null;
      try { comm = JSON.parse(localStorage.getItem(LS_COMM_USER) || "null"); } catch (_) {}
      const idKey = (comm && (comm.contact || comm.name)) || localStorage.getItem(LS_PID) || `pub_${name}`;

      try {
        const res = await origFetch("/api/community/public-optin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identity_key: String(idKey),
            display_name: name,
            city,
            role: (comm && comm.role) || "patient",
            language: getLang(),
            daily_routine: routine,
            feedback_note: note,
            rating: 5,
            is_public: storiesState.optPublic,
          }),
        });
        if (res.ok) {
          document.getElementById("rxsStoryStatus").textContent = t("savedPrefOk");
          await loadTopPatients();
          setTimeout(() => {
            wrap.classList.add("hidden");
            document.getElementById("rxsStoryStatus").textContent = "";
          }, 900);
        }
      } catch (_) {}
    });
  }

  function openStoryModal(defaultPublic = true) {
    ensureStoryModal();
    let comm = null;
    try { comm = JSON.parse(localStorage.getItem(LS_COMM_USER) || "null"); } catch (_) {}

    document.getElementById("rxsOptTitle").textContent = t("optModalTitle");
    document.getElementById("rxsOptSub").textContent = t("optModalSub");
    document.getElementById("rxsOptPrivT").textContent = t("optPrivateTitle");
    document.getElementById("rxsOptPrivD").textContent = t("optPrivateDesc");
    document.getElementById("rxsOptPubT").textContent = t("optPublicTitle");
    document.getElementById("rxsOptPubD").textContent = t("optPublicDesc");
    document.getElementById("rxsLblName").textContent = t("lblName");
    document.getElementById("rxsLblCity").textContent = t("lblCity");
    document.getElementById("rxsLblRoutine").textContent = t("lblRoutine");
    document.getElementById("rxsStRoutine").placeholder = t("phRoutine");
    document.getElementById("rxsLblNote").textContent = t("lblNote");
    document.getElementById("rxsStNote").placeholder = t("phNote");
    document.getElementById("rxsStorySave").textContent = t("savePrefBtn");

    if (comm?.name && !document.getElementById("rxsStName").value) {
      document.getElementById("rxsStName").value = comm.name;
    }
    if (comm?.city && !document.getElementById("rxsStCity").value) {
      document.getElementById("rxsStCity").value = comm.city;
    }

    if (defaultPublic) {
      document.getElementById("rxsChoicePublic").click();
    } else {
      document.getElementById("rxsChoicePrivate").click();
    }

    document.getElementById("rxsStoryBackdrop").classList.remove("hidden");
  }

  function mountStoriesSection() {
    if (document.getElementById("rxsStoriesCard")) return;
    const anchor = document.getElementById("patientCard") || document.querySelector("main.container");
    if (!anchor) return;

    const card = document.createElement("section");
    card.id = "rxsStoriesCard";
    card.className = "rxs-stories-card no-print";
    card.innerHTML = `
      <div class="rxs-stories-head">
        <div>
          <h3 id="rxsStoriesTitle" class="rxs-stories-title"></h3>
          <p id="rxsStoriesSub" class="rxs-stories-sub"></p>
        </div>
        <div class="rxs-stories-btns">
          <button id="rxsShareStoryBtn" type="button" class="rxs-sbtn rxs-sbtn-primary"></button>
          <button id="rxsInviteWaBtn" type="button" class="rxs-sbtn rxs-sbtn-wa"></button>
        </div>
      </div>
      <div id="rxsStoriesList"></div>
      <div id="rxsStoriesFoot" class="rxs-stories-foot"></div>
    `;

    if (anchor.id === "patientCard") {
      anchor.insertAdjacentElement("afterend", card);
    } else {
      anchor.appendChild(card);
    }

    document.getElementById("rxsShareStoryBtn").addEventListener("click", () => openStoryModal(true));
    document.getElementById("rxsInviteWaBtn").addEventListener("click", openWhatsAppInvite);
    renderStoriesUI();
  }

  function renderStoriesUI() {
    if (!document.getElementById("rxsStoriesCard")) return;
    document.getElementById("rxsStoriesTitle").textContent = t("storiesTitle");
    document.getElementById("rxsStoriesSub").textContent = t("storiesSub");
    document.getElementById("rxsShareStoryBtn").textContent = t("shareStoryBtn");
    document.getElementById("rxsInviteWaBtn").textContent = t("inviteWaBtn");

    const listEl = document.getElementById("rxsStoriesList");
    const footEl = document.getElementById("rxsStoriesFoot");
    if (!storiesState.items.length) {
      listEl.innerHTML = `<div class="rxs-stories-empty">${esc(t("emptyStories"))}</div>`;
      footEl.innerHTML = "";
      return;
    }

    const visible = storiesState.expanded ? storiesState.items.slice(0, 10) : storiesState.items.slice(0, 3);
    listEl.innerHTML = `<div class="rxs-stories-grid">${visible
      .map((it) => {
        const init = (it.display_name || "U").trim().charAt(0).toUpperCase();
        const stars = "★".repeat(Math.max(1, Math.min(5, it.rating || 5)));
        const meta = [it.role, it.city].filter(Boolean).join(" · ");
        return `
          <article class="rxs-story-item">
            <div class="rxs-story-top">
              <div class="rxs-avatar">${esc(init)}</div>
              <div>
                <div class="rxs-story-name">${esc(it.display_name)}</div>
                <div class="rxs-story-meta">${esc(meta || "Community Member")}</div>
              </div>
              <div class="rxs-story-stars">${stars}</div>
            </div>
            ${it.daily_routine ? `<div class="rxs-story-routine">💊 ${esc(it.daily_routine)}</div>` : ""}
            ${it.feedback_note ? `<p class="rxs-story-note">"${esc(it.feedback_note)}"</p>` : ""}
          </article>
        `;
      })
      .join("")}</div>`;

    if (storiesState.items.length > 3) {
      footEl.innerHTML = `<button id="rxsToggleTop10" type="button" class="rxs-sbtn">${esc(
        storiesState.expanded ? t("showTop3") : t("showTop10")(storiesState.items.length)
      )}</button>`;
      document.getElementById("rxsToggleTop10").addEventListener("click", () => {
        storiesState.expanded = !storiesState.expanded;
        renderStoriesUI();
      });
    } else {
      footEl.innerHTML = "";
    }
  }

  async function loadTopPatients() {
    try {
      const res = await origFetch("/api/community/top-patients?limit=10");
      if (!res.ok) return;
      const data = await res.json();
      storiesState.items = Array.isArray(data.items) ? data.items : [];
      storiesState.totalWilling = Number(data.total_willing || 0);
      renderStoriesUI();
    } catch (_) {}
  }

  // ===========================================================================
  // 4. NON-DESTRUCTIVE FETCH HOOK (Patient Created Popup + Registration Opt-in Prompt)
  // ===========================================================================
  window.fetch = async function (input, init) {
    const url = typeof input === "string" ? input : input?.url || "";
    const method = (init && init.method ? init.method : "GET").toUpperCase();
    const resp = await origFetch(input, init);

    try {
      // Patient ID Created -> Show unmistakable "Saved on This Phone!" Confirmation Popup
      if (url.endsWith("/api/patients") && method === "POST" && resp.ok) {
        resp.clone().json().then((data) => {
          const pid = data?.profile?.patient_id;
          if (pid) {
            setTimeout(() => {
              showPatientSavedModal(pid);
              enhancePinOnlyUnlock();
            }, 120);
          }
        }).catch(() => {});
      }

      // Patient deleted -> clean up remembered PIN
      if (url.includes("/api/patients/") && method === "DELETE" && resp.ok) {
        try { localStorage.removeItem(LS_QUICK_PIN); } catch (_) {}
        setTimeout(enhancePinOnlyUnlock, 150);
      }

      // Community Registration completed -> gently offer optional Public Story choice (Private by default)
      if (url.includes("/api/community/register") && method === "POST" && resp.ok) {
        setTimeout(() => openStoryModal(false), 750);
      }
    } catch (_) {}

    return resp;
  };

  document.getElementById("languageSelect")?.addEventListener("change", () => {
    refreshInstallButton();
    enhancePinOnlyUnlock();
    renderStoriesUI();
  });

  function boot() {
    ensureModals();
    enhancePinOnlyUnlock();
    mountStoriesSection();
    loadTopPatients();
    setTimeout(() => {
      mountInstallButtonInHub();
      enhancePinOnlyUnlock();
    }, 650);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
