(() => {
  if (window.__rxStageHubV3) return;
  window.__rxStageHubV3 = true;

  const origFetch = window.fetch.bind(window);

  const LANG_LOCALE = {
    en: "en-IN",
    hi: "hi-IN",
    te: "te-IN",
    ta: "ta-IN",
  };

  const COPY = {
    en: {
      welcomeGuest: "Medicine Safety, Made Effortless",
      welcomeUser: (n) => `Hello, ${n}`,
      welcomeSub: "Tap once to take a photo or speak — your 3D pill check updates automatically.",
      guestBadge: "User Mode · Auto-Saved",
      regBadge: (n) => `Personalized · ${n}`,
      takePhoto: "📷 Take Photo",
      takePhotoSub: "Point camera at prescription or strip",
      uploadPhoto: "🖼️ Choose Photo from Gallery",
      snapCheck: "📸 Capture & Check Now",
      cancelCam: "Cancel",
      camReady: "Hold steady over your prescription, then tap Capture.",
      camScanning: "Reading your prescription photo…",
      talkDoctor: "🎙️ Talk to Doctor",
      talkDoctorSub: "Just speak — no typing needed",
      listeningBtn: "🔴 Listening… Tap to Send",
      listeningSub: "Speak clearly, or tap when finished",
      startVideo: "▶ Optional: Start Live Video Doctor",
      hearGuide: "🔊 Hear Guide",
      biggerText: "A+ Bigger Text",
      endCall: "⏹ Stop Audio",
      statusReady: "Tap Talk to Doctor, or type below (e.g. \"I take Dolo and vitamin tablets\")",
      statusListening: "Listening… speak naturally",
      statusThinking: "Checking safety & updating your 3D hologram…",
      statusSpeaking: "Doctor speaking…",
      statusNoSpeech: "Didn't catch that — tap Talk to Doctor and try again.",
      askPh: "Ask or type tablets (e.g. My name is Ravi, I take Dolo and vitamin tablets)…",
      askBtn: "Send",
      stageTitleGeneric: "🧊 3D Pill Hologram",
      stageTitlePersonal: (n) => `🧊 ${n}'s 3D Pill Stage`,
      modeUser: "👤 User",
      modeStudent: "🎓 Student",
      userMetaGuest: "Synced with your daily medicines, voice & photos",
      userMetaReg: (n) => `Personalized for ${n} · Auto-synced`,
      studentMeta: "Student mode · Resets every chat (no cache)",
      countLbl: (n) => `${n} ${n === 1 ? "tablet" : "tablets"}`,
      riskIdle: "READY",
      riskSafe: "ALL SAFE ✓",
      riskDanger: "⚠ CLASH ALERT",
      riskStudent: "FAST TEST",
      addPh: "Add tablet name…",
      addBtn: "Add",
      hintDrag: "Drag to rotate • Tap any 3D pill to hear salts",
      emptyUser: "Your medicines appear here automatically",
      emptyStudent: "Student stage — resets fresh every chat",
      dailyBarTip: "Synced live with your 3D Pill Hologram above",
      dailyReadBtn: "🔊 Read My Meds",
      dailyCheckBtn: "🛡️ Check All Safety Now",
      dailyNoneSpeech: "You have no daily medicines saved yet. Tap Take Photo or Talk to Doctor to add them.",
      dailyListSpeech: (list) => `Your ongoing daily medicines are: ${list}.`,
    },
    hi: {
      welcomeGuest: "दवा सुरक्षा, बेहद आसान",
      welcomeUser: (n) => `नमस्ते, ${n}`,
      welcomeSub: "एक टैप में फोटो खींचें या बोलें — आपका 3D स्टेज अपने आप अपडेट होगा।",
      guestBadge: "यूज़र मोड · ऑटो-सेव",
      regBadge: (n) => `पर्सनलाइज़्ड · ${n}`,
      takePhoto: "📷 फोटो खींचें",
      takePhotoSub: "प्रिस्क्रिप्शन या दवा के पत्ते पर कैमरा रखें",
      uploadPhoto: "🖼️ गैलरी से फोटो चुनें",
      snapCheck: "📸 फोटो लें और जांचें",
      cancelCam: "रद्द करें",
      camReady: "दवा के पत्ते पर कैमरा रखें और बटन दबाएं।",
      camScanning: "आपकी फोटो पढ़ रहे हैं…",
      talkDoctor: "🎙️ डॉक्टर से बात करें",
      talkDoctorSub: "बस बोलें — लिखने की ज़रूरत नहीं",
      listeningBtn: "🔴 सुन रहे हैं… भेजें",
      listeningSub: "साफ़ बोलें, या समाप्त होने पर टैप करें",
      startVideo: "▶ वैकल्पिक: लाइव वीडियो डॉक्टर",
      hearGuide: "🔊 निर्देश सुनें",
      biggerText: "A+ बड़ा टेक्स्ट",
      endCall: "⏹ आवाज़ रोकें",
      statusReady: "डॉक्टर से बात करें या नीचे लिखें (जैसे \"मैं डोलो और विटामिन ले रहा हूँ\")",
      statusListening: "सुन रहे हैं… आराम से बोलें",
      statusThinking: "सुरक्षा जांच और 3D होलोग्राम अपडेट हो रहा है…",
      statusSpeaking: "डॉक्टर बोल रहे हैं…",
      statusNoSpeech: "आवाज़ साफ़ नहीं आई — फिर से टैप करके बोलें।",
      askPh: "दवाएं बोलें या लिखें (जैसे मेरा नाम रवि है, मैं डोलो और विटामिन लेता हूँ)…",
      askBtn: "भेजें",
      stageTitleGeneric: "🧊 3D दवा होलोग्राम",
      stageTitlePersonal: (n) => `🧊 ${n} का 3D स्टेज`,
      modeUser: "👤 यूज़र",
      modeStudent: "🎓 स्टूडेंट",
      userMetaGuest: "आपकी रोज़ाना दवाओं, आवाज़ और फोटो से सिंक",
      userMetaReg: (n) => `${n} के लिए पर्सनलाइज़्ड · ऑटो-सिंक`,
      studentMeta: "स्टूडेंट मोड · हर चैट पर रीसेट",
      countLbl: (n) => `${n} दवाएं`,
      riskIdle: "तैयार",
      riskSafe: "सुरक्षित ✓",
      riskDanger: "⚠ टकराव खतरा",
      riskStudent: "तेज़ टेस्ट",
      addPh: "दवा जोड़ें…",
      addBtn: "जोड़ें",
      hintDrag: "घुमाने के लिए ड्रैग करें • दवा पर टैप करें",
      emptyUser: "आपकी दवाएं यहाँ अपने आप दिखेंगी",
      emptyStudent: "स्टूडेंट स्टेज — हर चैट पर रीसेट",
      dailyBarTip: "ऊपर 3D होलोग्राम के साथ लाइव सिंक है",
      dailyReadBtn: "🔊 मेरी दवाएं सुनें",
      dailyCheckBtn: "🛡️ अभी पूरी सुरक्षा जांचें",
      dailyNoneSpeech: "अभी कोई रोज़ाना दवा सेव नहीं है। फोटो खींचें या डॉक्टर से बोलें।",
      dailyListSpeech: (list) => `आपकी रोज़ाना दवाएं हैं: ${list}।`,
    },
    te: {
      welcomeGuest: "మందుల భద్రత, అత్యంత సులభంగా",
      welcomeUser: (n) => `నమస్కారం, ${n}`,
      welcomeSub: "ఒక్క ట్యాప్‌తో ఫోటో తీయండి లేదా మాట్లాడండి — 3D స్టేజ్ స్వయంచాలకంగా అప్‌డేట్ అవుతుంది.",
      guestBadge: "యూజర్ మోడ్ · ఆటో-సేవ్",
      regBadge: (n) => `పర్సనలైజ్డ్ · ${n}`,
      takePhoto: "📷 ఫోటో తీయండి",
      takePhotoSub: "ప్రిస్క్రిప్షన్ లేదా మందుల స్ట్రిప్ వైపు కెమెరా చూపండి",
      uploadPhoto: "🖼️ గ్యాలరీ నుండి ఫోటో ఎంచుకోండి",
      snapCheck: "📸 ఫోటో తీసి తనిఖీ చేయండి",
      cancelCam: "రద్దు",
      camReady: "మందుల స్ట్రిప్ వైపు కెమెరా ఉంచి క్యాప్చర్ నొక్కండి.",
      camScanning: "మీ ప్రిస్క్రిప్షన్ ఫోటో చదువుతోంది…",
      talkDoctor: "🎙️ డాక్టర్‌తో మాట్లాడండి",
      talkDoctorSub: "నేరుగా చెప్పండి — టైపింగ్ అవసరం లేదు",
      listeningBtn: "🔴 వింటోంది… పంపండి",
      listeningSub: "స్పష్టంగా చెప్పండి లేదా పూర్తయ్యాక ట్యాప్ చేయండి",
      startVideo: "▶ ఐచ్ఛికం: లైవ్ వీడియో డాక్టర్",
      hearGuide: "🔊 సూచనలు వినండి",
      biggerText: "A+ పెద్ద అక్షరాలు",
      endCall: "⏹ ఆడియో ఆపు",
      statusReady: "డాక్టర్‌తో మాట్లాడండి (ఉదా. \"నేను డోలో మరియు విటమిన్ మాత్రలు వేసుకుంటున్నాను\")",
      statusListening: "వింటోంది… స్పష్టంగా మాట్లాడండి",
      statusThinking: "భద్రత తనిఖీ & 3D హోలోగ్రామ్ అప్‌డేట్ అవుతోంది…",
      statusSpeaking: "డాక్టర్ మాట్లాడుతున్నారు…",
      statusNoSpeech: "మాట స్పష్టంగా వినిపించలేదు — మళ్ళీ ట్యాప్ చేసి చెప్పండి.",
      askPh: "మీ మాత్రలు చెప్పండి లేదా రాయండి (ఉదా. Dolo and vitamin tablets)…",
      askBtn: "పంపు",
      stageTitleGeneric: "🧊 3D మందుల హోలోగ్రామ్",
      stageTitlePersonal: (n) => `🧊 ${n} 3D స్టేజ్`,
      modeUser: "👤 యూజర్",
      modeStudent: "🎓 స్టూడెంట్",
      userMetaGuest: "మీ రోజువారీ మందులు, వాయిస్ & ఫోటోలతో సింక్",
      userMetaReg: (n) => `${n} కోసం పర్సనలైజ్డ్ · ఆటో-సింక్`,
      studentMeta: "స్టూడెంట్ మోడ్ · ప్రతి చాట్‌కు రీసెట్",
      countLbl: (n) => `${n} మాత్రలు`,
      riskIdle: "సిద్ధం",
      riskSafe: "సురక్షితం ✓",
      riskDanger: "⚠ ఘర్షణ ప్రమాదం",
      riskStudent: "వేగవంతం",
      addPh: "మాత్ర పేరు…",
      addBtn: "జోడించు",
      hintDrag: "తిప్పడానికి డ్రాగ్ చేయండి • మాత్రపై ట్యాప్ చేయండి",
      emptyUser: "మీ మందులు ఇక్కడ స్వయంచాలకంగా కనిపిస్తాయి",
      emptyStudent: "స్టూడెంట్ స్టేజ్ — ప్రతి చాట్‌కు కొత్తగా మొదలవుతుంది",
      dailyBarTip: "పైన ఉన్న 3D హోలోగ్రామ్‌తో లైవ్ సింక్ అవుతుంది",
      dailyReadBtn: "🔊 నా మందులు విను",
      dailyCheckBtn: "🛡️ ఇప్పుడే భద్రత తనిఖీ",
      dailyNoneSpeech: "రోజువారీ మందులు ఇంకా సేవ్ కాలేదు. ఫోటో తీయండి లేదా డాక్టర్‌తో మాట్లాడండి.",
      dailyListSpeech: (list) => `మీ రోజువారీ మందులు: ${list}.`,
    },
    ta: {
      welcomeGuest: "மருந்து பாதுகாப்பு, மிக எளிதாக",
      welcomeUser: (n) => `வணக்கம், ${n}`,
      welcomeSub: "ஒரே தட்டில் புகைப்படம் எடுங்கள் அல்லது பேசுங்கள் — 3D மேடை தானாகப் புதுப்பிக்கப்படும்.",
      guestBadge: "பயனர் நிலை · தானியங்கி",
      regBadge: (n) => `தனிப்பயன் · ${n}`,
      takePhoto: "📷 புகைப்படம் எடு",
      takePhotoSub: "மருந்துச் சீட்டு அல்லது அட்டையைக் காட்டவும்",
      uploadPhoto: "🖼️ கேலரியிலிருந்து தேர்ந்தெடு",
      snapCheck: "📸 எடுத்து உடனே சரிபார்",
      cancelCam: "ரத்து",
      camReady: "மருந்து அட்டையைக் காட்டி கிளிக் செய்யவும்.",
      camScanning: "உங்கள் புகைப்படத்தைப் படிக்கிறது…",
      talkDoctor: "🎙️ மருத்துவரிடம் பேசு",
      talkDoctorSub: "நேரடியாகப் பேசுங்கள் — தட்டச்சு தேவையில்லை",
      listeningBtn: "🔴 கேட்கிறது… அனுப்பு",
      listeningSub: "தெளிவாகப் பேசுங்கள் அல்லது முடிந்ததும் தட்டவும்",
      startVideo: "▶ விருப்பத்தேர்வு: நேரடி வீடியோ மருத்துவர்",
      hearGuide: "🔊 வழிகாட்டி கேள்",
      biggerText: "A+ பெரிய எழுத்து",
      endCall: "⏹ ஒலியை நிறுத்து",
      statusReady: "மருத்துவரிடம் பேசுங்கள் (எ.கா. \"நான் டோலோ மற்றும் வைட்டமின் மாத்திரை எடுக்கிறேன்\")",
      statusListening: "கேட்கிறது… தெளிவாகப் பேசுங்கள்",
      statusThinking: "பாதுகாப்பு சரிபார்ப்பு & 3D ஹோலோகிராம் புதுப்பிப்பு…",
      statusSpeaking: "மருத்துவர் பேசுகிறார்…",
      statusNoSpeech: "தெளிவாகக் கேட்கவில்லை — மீண்டும் தட்டிப் பேசுங்கள்.",
      askPh: "உங்கள் மாத்திரைகளைச் சொல்லுங்கள் (எ.கா. Dolo and vitamin tablets)…",
      askBtn: "அனுப்பு",
      stageTitleGeneric: "🧊 3D மருந்து ஹோலோகிராம்",
      stageTitlePersonal: (n) => `🧊 ${n} 3D மேடை`,
      modeUser: "👤 பயனர்",
      modeStudent: "🎓 மாணவர்",
      userMetaGuest: "தினசரி மருந்துகள், குரல் & புகைப்படத்துடன் சிங்க்",
      userMetaReg: (n) => `${n} தனிப்பயன் · தானியங்கி`,
      studentMeta: "மாணவர் நிலை · ஒவ்வொரு அரட்டைக்கும் மீட்டமைப்பு",
      countLbl: (n) => `${n} மாத்திரைகள்`,
      riskIdle: "தயார்",
      riskSafe: "பாதுகாப்பு ✓",
      riskDanger: "⚠ மோதல் எச்சரிக்கை",
      riskStudent: "விரைவு நிலை",
      addPh: "மாத்திரை பெயர்…",
      addBtn: "சேர்",
      hintDrag: "சுழற்ற இழுக்கவும் • மாத்திரையைத் தட்டவும்",
      emptyUser: "உங்கள் மருந்துகள் இங்கே தானாகத் தோன்றும்",
      emptyStudent: "மாணவர் மேடை — ஒவ்வொரு அரட்டைக்கும் புதிதாகத் தொடங்கும்",
      dailyBarTip: "மேலே உள்ள 3D ஹோலோகிராமுடன் நேரடியாக இணைக்கப்பட்டுள்ளது",
      dailyReadBtn: "🔊 என் மருந்துகளைக் கேள்",
      dailyCheckBtn: "🛡️ இப்போது பாதுகாப்பு சரிபார்",
      dailyNoneSpeech: "தினசரி மருந்துகள் இன்னும் சேமிக்கப்படவில்லை. புகைப்படம் எடுக்கவும் அல்லது பேசவும்.",
      dailyListSpeech: (list) => `உங்கள் தினசரி மருந்துகள்: ${list}.`,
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

  function sanitizeKey(raw) {
    return (
      String(raw || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 64) || "guest"
    );
  }

  function saveVoiceProfile(name, userKey) {
    if (!name) return;
    try {
      localStorage.setItem(
        "rx_voice_profile_v1",
        JSON.stringify({ name: name.trim(), userKey: sanitizeKey(userKey || `voice_${name}`) })
      );
    } catch (_) {}
  }

  function getActiveIdentity() {
    let commUser = null;
    try {
      commUser = JSON.parse(localStorage.getItem("rx_comm_user") || "null");
    } catch (_) {}
    const regName = (commUser && typeof commUser.name === "string" && commUser.name.trim()) || "";
    if (regName) {
      const suffix = commUser.contact ? `_${commUser.contact}` : "";
      return { registered: true, displayName: regName, userKey: sanitizeKey(`user_${regName}${suffix}`) };
    }

    let voiceProf = null;
    try {
      voiceProf = JSON.parse(localStorage.getItem("rx_voice_profile_v1") || "null");
    } catch (_) {}
    if (voiceProf && voiceProf.name) {
      return {
        registered: true,
        displayName: voiceProf.name,
        userKey: sanitizeKey(voiceProf.userKey || `voice_${voiceProf.name}`),
      };
    }

    let lastPid = "";
    try {
      lastPid = (localStorage.getItem("rx_safety_last_patient_id_v1") || "").trim();
    } catch (_) {}
    if (lastPid) {
      return { registered: true, displayName: `Patient ${lastPid}`, userKey: sanitizeKey(`pid_${lastPid}`) };
    }

    let guestId = "";
    try {
      guestId = localStorage.getItem("rx_hub_guest_id_v1") || "";
      if (!guestId) {
        guestId = `guest_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("rx_hub_guest_id_v1", guestId);
      }
    } catch (_) {
      guestId = "guest_local";
    }
    return { registered: false, displayName: null, userKey: sanitizeKey(guestId) };
  }

  function localCacheKey(userKey) {
    return `rx_user_pill_cache_v1:${userKey}`;
  }

  function readLocalCache(userKey) {
    try {
      const raw = JSON.parse(localStorage.getItem(localCacheKey(userKey)) || "null");
      if (raw && Array.isArray(raw.tablets)) return raw;
    } catch (_) {}
    return null;
  }

  function writeLocalCache(userKey, payload) {
    try {
      localStorage.setItem(localCacheKey(userKey), JSON.stringify(payload));
    } catch (_) {}
  }

  function clearLocalCache(userKey) {
    try {
      localStorage.removeItem(localCacheKey(userKey));
    } catch (_) {}
  }

  function readExistingUserMedicines() {
    const names = [];
    const seen = new Set();
    const push = (val) => {
      const s = String(val || "").trim();
      if (!s || s.length < 2) return;
      const k = s.toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      names.push(s);
    };

    try {
      const raw = JSON.parse(localStorage.getItem("rx_safety_local_cabinet_v1") || "null");
      if (raw && Array.isArray(raw.active_meds)) {
        raw.active_meds.forEach((m) => push(typeof m === "string" ? m : m?.name));
      }
    } catch (_) {}

    if (!names.length) {
      document.querySelectorAll("#ongoingMedsList .med-chip-name, #ongoingMedsList strong").forEach((el) => {
        push(el.textContent);
      });
    }
    return names;
  }

  const hubState = {
    mode: "user",
    identity: getActiveIdentity(),
    tablets: [],
    collisions: [],
    risk: "idle",
    lastBrand: null,
    isListening: false,
    recognition: null,
    silenceTimer: null,
    pendingTranscript: "",
    camStream: null,
    ttsSeq: 0,
    activeAudio: null,
    lastCabinetMap: new Map(),
  };

  // ===========================================================================
  // LOW-LATENCY SENTENCE-1 PIPELINED TTS + PRE-WARMED VOICES
  // ===========================================================================
  const ttsBlobCache = new Map();

  function prewarmSpeech() {
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
    } catch (_) {}
  }

  function stopHubAudio() {
    hubState.ttsSeq += 1;
    if (hubState.activeAudio) {
      try {
        hubState.activeAudio.pause();
        hubState.activeAudio.src = "";
      } catch (_) {}
      hubState.activeAudio = null;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  async function fetchTtsUrl(text, lang, timeoutMs = 1600) {
    const key = `${lang}|${text.trim()}`;
    if (ttsBlobCache.has(key)) return ttsBlobCache.get(key);

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await origFetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), language: lang }),
        signal: ctrl.signal,
      });
      if (!res.ok) return null;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (ttsBlobCache.size >= 40) {
        const oldestKey = ttsBlobCache.keys().next().value;
        URL.revokeObjectURL(ttsBlobCache.get(oldestKey));
        ttsBlobCache.delete(oldestKey);
      }
      ttsBlobCache.set(key, url);
      return url;
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function playUrlAsync(url, seq) {
    return new Promise((resolve) => {
      if (seq !== hubState.ttsSeq) return resolve(false);
      const audio = new Audio(url);
      hubState.activeAudio = audio;
      audio.onended = () => resolve(true);
      audio.onerror = () => resolve(false);
      audio.play().catch(() => resolve(false));
    });
  }

  function speakBrowserFallback(text, lang, seq) {
    return new Promise((resolve) => {
      if (seq !== hubState.ttsSeq || !("speechSynthesis" in window)) return resolve();
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = LANG_LOCALE[lang] || "en-IN";
        u.rate = 0.98;
        u.onend = () => resolve();
        u.onerror = () => resolve();
        window.speechSynthesis.speak(u);
      } catch (_) {
        resolve();
      }
    });
  }

  async function speakLowLatency(firstSentence, restText, fullFallback) {
    stopHubAudio();
    const seq = hubState.ttsSeq;
    const lang = getLang();
    const s1 = (firstSentence || fullFallback || "").trim();
    const s2 = (restText || "").trim();
    if (!s1) return;

    setLiveStatus("speaking", t("statusSpeaking"));
    const p1 = fetchTtsUrl(s1, lang, 1600);
    const p2 = s2 ? fetchTtsUrl(s2, lang, 3000) : Promise.resolve(null);

    const url1 = await p1;
    if (seq !== hubState.ttsSeq) return;

    if (url1) {
      const ok1 = await playUrlAsync(url1, seq);
      if (seq !== hubState.ttsSeq) return;
      if (!ok1) await speakBrowserFallback(s1, lang, seq);
    } else {
      await speakBrowserFallback(s1, lang, seq);
    }

    if (s2 && seq === hubState.ttsSeq) {
      const url2 = await p2;
      if (seq !== hubState.ttsSeq) return;
      if (url2) {
        const ok2 = await playUrlAsync(url2, seq);
        if (!ok2 && seq === hubState.ttsSeq) await speakBrowserFallback(s2, lang, seq);
      } else {
        await speakBrowserFallback(s2, lang, seq);
      }
    }

    if (seq === hubState.ttsSeq) setLiveStatus("idle", t("statusReady"));
  }

  // ===========================================================================
  // 3D PILL COLLISION & HOLOGRAM ENGINE (Three.js + 2D Fallback)
  // ===========================================================================
  const scene3d = {
    initialized: false,
    useThree: false,
    renderer: null,
    scene: null,
    camera: null,
    pivot: null,
    pillGroup: null,
    arcGroup: null,
    ringOuter: null,
    ringInner: null,
    coreMesh: null,
    pillMeshes: [],
    rotY: 0.25,
    rotX: 0.22,
    dragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    raycaster: null,
    pointer: null,
    canvas2d: null,
    ctx2d: null,
    pulseT: 0,
  };

  function statusColorHex(status, mode) {
    if (mode === "student") return 0xa78bfa;
    if (status === "danger") return 0xef4444;
    if (status === "caution") return 0xf59e0b;
    return 0x10b981;
  }

  function makeLabelSprite(title, sub, status, mode) {
    const c = document.createElement("canvas");
    c.width = 340;
    c.height = 112;
    const ctx = c.getContext("2d");

    const border =
      mode === "student"
        ? "#a78bfa"
        : status === "danger"
        ? "#f87171"
        : status === "caution"
        ? "#fbbf24"
        : "#34d399";

    ctx.fillStyle = "rgba(8, 15, 32, 0.92)";
    ctx.strokeStyle = border;
    ctx.lineWidth = 4;
    const r = 20;
    ctx.beginPath();
    ctx.moveTo(r, 6);
    ctx.lineTo(c.width - r, 6);
    ctx.quadraticCurveTo(c.width - 6, 6, c.width - 6, r);
    ctx.lineTo(c.width - 6, c.height - r);
    ctx.quadraticCurveTo(c.width - 6, c.height - 6, c.width - r, c.height - 6);
    ctx.lineTo(r, c.height - 6);
    ctx.quadraticCurveTo(6, c.height - 6, 6, c.height - r);
    ctx.lineTo(6, r);
    ctx.quadraticCurveTo(6, 6, r, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px -apple-system, system-ui, sans-serif";
    ctx.textAlign = "center";
    const cleanTitle = title.length > 18 ? `${title.slice(0, 17)}…` : title;
    ctx.fillText(cleanTitle, c.width / 2, 48);

    ctx.fillStyle = status === "danger" && mode === "user" ? "#fecaca" : "#cbd5e1";
    ctx.font = "600 19px -apple-system, system-ui, sans-serif";
    const cleanSub = sub.length > 26 ? `${sub.slice(0, 25)}…` : sub;
    ctx.fillText(cleanSub, c.width / 2, 84);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(2.45, 0.8, 1);
    return spr;
  }

  function createPillMesh(form, hexColor) {
    const grp = new THREE.Group();
    const matMain = new THREE.MeshStandardMaterial({
      color: hexColor,
      roughness: 0.24,
      metalness: 0.16,
      emissive: hexColor,
      emissiveIntensity: 0.24,
    });
    const matWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.1 });

    if (form === "capsule") {
      const half1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.44, 18), matMain);
      half1.position.y = 0.22;
      const cap1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), matMain);
      cap1.position.y = 0.44;
      const half2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.44, 18), matWhite);
      half2.position.y = -0.22;
      const cap2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), matWhite);
      cap2.position.y = -0.44;
      grp.add(half1, cap1, half2, cap2);
      grp.rotation.z = 0.55;
    } else if (form === "syrup") {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.72, 18), matMain);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 16), matWhite);
      neck.position.y = 0.46;
      grp.add(body, neck);
    } else {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 24), matMain);
      const score = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.05), matWhite);
      grp.add(disc, score);
      grp.rotation.x = 0.65;
    }
    return grp;
  }

  function initStage3D(container) {
    if (scene3d.initialized) return;
    scene3d.initialized = true;

    const w = container.clientWidth || 360;
    const h = container.clientHeight || 222;

    if (window.THREE) {
      try {
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
        camera.position.set(0, 1.55, 6.2);
        camera.lookAt(0, 0.15, 0);

        scene.add(new THREE.AmbientLight(0xffffff, 0.9));
        const keyLight = new THREE.DirectionalLight(0x93c5fd, 1.2);
        keyLight.position.set(4, 7, 5);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0x38bdf8, 1.0, 20);
        rimLight.position.set(-4, 2, -4);
        scene.add(rimLight);

        const pivot = new THREE.Group();
        scene.add(pivot);

        const ringOuter = new THREE.Mesh(
          new THREE.RingGeometry(2.1, 2.22, 48),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.48 })
        );
        ringOuter.rotation.x = -Math.PI / 2;
        ringOuter.position.y = -0.95;
        pivot.add(ringOuter);

        const ringInner = new THREE.Mesh(
          new THREE.RingGeometry(1.15, 1.24, 40),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
        );
        ringInner.rotation.x = -Math.PI / 2;
        ringInner.position.y = -0.92;
        pivot.add(ringInner);

        // --- HOLO_CENTER_ORB_V2 ---
        const coreMesh = new THREE.Group();
        coreMesh.position.y = 0.08;
        const coreSphereMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.72,
          roughness: 0.18,
          metalness: 0.25,
          transparent: true,
          opacity: 0.9,
        });
        const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.44, 32, 32), coreSphereMat);
        const coreShellMat = new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          wireframe: true,
          transparent: true,
          opacity: 0.55,
        });
        const coreShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.60, 1), coreShellMat);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.65,
        });
        const haloA = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.018, 12, 48), haloMat);
        haloA.rotation.x = Math.PI / 2.6;
        const haloB = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.014, 12, 48), haloMat);
        haloB.rotation.x = -Math.PI / 2.8;
        haloB.rotation.y = Math.PI / 4;
        const coreGlowLight = new THREE.PointLight(0x38bdf8, 1.35, 8);
        coreMesh.add(coreSphere, coreShell, haloA, haloB, coreGlowLight);
        coreMesh.userData = { coreSphereMat, coreShellMat, haloMat, coreShell, haloA, haloB, coreGlowLight };
        pivot.add(coreMesh);

        const pillGroup = new THREE.Group();
        const arcGroup = new THREE.Group();
        pivot.add(pillGroup, arcGroup);

        scene3d.useThree = true;
        scene3d.renderer = renderer;
        scene3d.scene = scene;
        scene3d.camera = camera;
        scene3d.pivot = pivot;
        scene3d.pillGroup = pillGroup;
        scene3d.arcGroup = arcGroup;
        scene3d.ringOuter = ringOuter;
        scene3d.ringInner = ringInner;
        scene3d.coreMesh = coreMesh;
        scene3d.raycaster = new THREE.Raycaster();
        scene3d.pointer = new THREE.Vector2();

        const dom = renderer.domElement;
        dom.addEventListener("pointerdown", (e) => {
          scene3d.dragging = true;
          scene3d.dragMoved = false;
          scene3d.lastX = e.clientX;
          scene3d.lastY = e.clientY;
        });
        window.addEventListener("pointermove", (e) => {
          if (!scene3d.dragging) return;
          const dx = e.clientX - scene3d.lastX;
          const dy = e.clientY - scene3d.lastY;
          if (Math.abs(dx) + Math.abs(dy) > 4) scene3d.dragMoved = true;
          scene3d.rotY += dx * 0.011;
          scene3d.rotX = Math.max(-0.45, Math.min(0.65, scene3d.rotX + dy * 0.008));
          scene3d.lastX = e.clientX;
          scene3d.lastY = e.clientY;
        });
        window.addEventListener("pointerup", () => {
          scene3d.dragging = false;
        });
        dom.addEventListener("click", (e) => {
          if (scene3d.dragMoved || !scene3d.pillMeshes.length) return;
          const rect = dom.getBoundingClientRect();
          scene3d.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          scene3d.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          scene3d.raycaster.setFromCamera(scene3d.pointer, camera);
          const hits = scene3d.raycaster.intersectObjects(scene3d.pillMeshes, true);
          if (hits.length) {
            let obj = hits[0].object;
            while (obj && !obj.userData?.tablet) obj = obj.parent;
            if (obj?.userData?.tablet) announcePill(obj.userData.tablet);
          }
        });

        window.addEventListener("resize", () => {
          const nw = container.clientWidth || 360;
          const nh = container.clientHeight || 222;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        });

        (function animate() {
          requestAnimationFrame(animate);
          scene3d.pulseT += 0.024;
          if (!scene3d.dragging) scene3d.rotY += 0.004;
          pivot.rotation.y = scene3d.rotY;
          pivot.rotation.x = scene3d.rotX;
          ringOuter.rotation.z += 0.005;
          ringInner.rotation.z -= 0.008;
          const cu = coreMesh.userData || {};
          if (cu.coreShell) {
            cu.coreShell.rotation.y += 0.015;
            cu.coreShell.rotation.x += 0.007;
          }
          if (cu.haloA) cu.haloA.rotation.z += 0.016;
          if (cu.haloB) cu.haloB.rotation.z -= 0.012;
          const orbPulse = 1 + Math.sin(scene3d.pulseT * 2.1) * 0.045;
          coreMesh.scale.set(orbPulse, orbPulse, orbPulse);

          scene3d.pillMeshes.forEach((holder, idx) => {
            holder.position.y = holder.userData.baseY + Math.sin(scene3d.pulseT * 1.35 + idx * 1.1) * 0.1;
            if (holder.userData.tablet?.status === "danger" && hubState.mode === "user") {
              const s = 1 + Math.sin(scene3d.pulseT * 4.0 + idx) * 0.085;
              holder.scale.set(s, s, s);
            } else {
              holder.scale.set(1, 1, 1);
            }
          });

          renderer.render(scene, camera);
        })();
        return;
      } catch (_) {
        scene3d.useThree = false;
      }
    }

    const c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    container.innerHTML = "";
    container.appendChild(c);
    scene3d.canvas2d = c;
    scene3d.ctx2d = c.getContext("2d");
    (function draw2d() {
      requestAnimationFrame(draw2d);
      scene3d.pulseT += 0.024;
      render2DFallback();
    })();
  }

  function render2DFallback() {
    const ctx = scene3d.ctx2d;
    const c = scene3d.canvas2d;
    if (!ctx || !c) return;
    ctx.clearRect(0, 0, c.width, c.height);
    const cx = c.width / 2;
    const cy = c.height / 2 + 12;

    ctx.strokeStyle = hubState.risk === "danger" ? "rgba(239,68,68,0.65)" : "rgba(56,189,248,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 44, Math.min(220, cx - 30), 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const items = hubState.tablets;
    if (!items.length) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(hubState.mode === "student" ? t("emptyStudent") : t("emptyUser"), cx, cy);
      return;
    }

    const rx = Math.min(200, cx - 64);
    const ry = 46;
    const pts = items.map((it, idx) => {
      const a = (idx / items.length) * Math.PI * 2 + scene3d.pulseT * 0.4;
      return {
        x: items.length === 1 ? cx : cx + Math.cos(a) * rx,
        y: items.length === 1 ? cy - 8 : cy - 10 + Math.sin(a) * ry,
        it,
      };
    });

    if (hubState.mode === "user") {
      hubState.collisions.forEach((col) => {
        const pa = pts.find((p) => p.it.name === col.a);
        const pb = pts.find((p) => p.it.name === col.b);
        if (pa && pb) {
          ctx.strokeStyle = "rgba(239,68,68,0.88)";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
      });
    }

    pts.forEach((p) => {
      ctx.fillStyle =
        hubState.mode === "student"
          ? "#a78bfa"
          : p.it.status === "danger"
          ? "#ef4444"
          : "#10b981";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.it.name.slice(0, 16), p.x, p.y - 26);
    });
  }

  function rebuildStage3D() {
    if (!scene3d.useThree) return;
    const { pillGroup, arcGroup, camera, ringOuter, coreMesh } = scene3d;

    while (pillGroup.children.length) pillGroup.remove(pillGroup.children[0]);
    while (arcGroup.children.length) arcGroup.remove(arcGroup.children[0]);
    scene3d.pillMeshes = [];

    const items = hubState.tablets;
    const n = items.length;

    const ringColor =
      hubState.mode === "student"
        ? 0x8b5cf6
        : hubState.risk === "danger"
        ? 0xef4444
        : hubState.risk === "safe"
        ? 0x10b981
        : 0x38bdf8;
    ringOuter.material.color.setHex(ringColor);
    const cu = coreMesh.userData || {};
    if (cu.coreSphereMat) {
      cu.coreSphereMat.color.setHex(ringColor);
      cu.coreSphereMat.emissive.setHex(ringColor);
    }
    if (cu.coreShellMat) cu.coreShellMat.color.setHex(ringColor);
    if (cu.haloMat) cu.haloMat.color.setHex(ringColor);
    if (cu.coreGlowLight) cu.coreGlowLight.color.setHex(ringColor);
    coreMesh.visible = true; // Center hologram orb always stays alive

    const radius = n <= 1 ? 1.65 : Math.min(2.85, 1.55 + n * 0.2);
    const camZ = n <= 2 ? 5.8 : Math.min(8.9, 5.5 + n * 0.35);
    camera.position.set(0, 1.55 + Math.min(0.6, n * 0.05), camZ);
    camera.lookAt(0, 0.15, 0);

    const posByName = {};

    items.forEach((tab, idx) => {
      const holder = new THREE.Group();
      const angle = n === 1 ? 0.55 : (idx / n) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = n > 6 ? (idx % 2 === 0 ? 0.35 : -0.18) : 0.12;

      holder.position.set(x, y, z);
      holder.userData = { tablet: tab, baseY: y };

      const hex = statusColorHex(tab.status, hubState.mode);
      const mesh = createPillMesh(tab.dosage_form || "tablet", hex);
      const pillScale = n > 6 ? 0.78 : n > 3 ? 0.9 : 1.06;
      mesh.scale.setScalar(pillScale);
      holder.add(mesh);

      const subText =
        hubState.mode === "student"
          ? (tab.ingredients || []).slice(0, 1).join(", ") || "Student test"
          : tab.status === "danger"
          ? "CLASH ALERT"
          : (tab.ingredients || []).slice(0, 1).join(", ") || "Safe";
      const sprite = makeLabelSprite(tab.name, subText, tab.status, hubState.mode);
      sprite.position.set(0, 0.94 * pillScale, 0);
      if (n > 5) sprite.scale.set(2.0, 0.66, 1);
      holder.add(sprite);

      pillGroup.add(holder);
      scene3d.pillMeshes.push(holder);
      posByName[tab.name] = new THREE.Vector3(x, y, z);
    });

    if (hubState.mode === "user" && hubState.collisions.length) {
      hubState.collisions.forEach((col) => {
        const va = posByName[col.a];
        const vb = posByName[col.b];
        if (!va || !vb) return;
        const mid = va.clone().add(vb).multiplyScalar(0.5);
        mid.y += 1.05;
        const curve = new THREE.QuadraticBezierCurve3(va, mid, vb);
        const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));
        const mat = new THREE.LineBasicMaterial({ color: 0xf87171, linewidth: 2 });
        arcGroup.add(new THREE.Line(geo, mat));
      });
    }
  }

  function announcePill(tab) {
    const salts = (tab.ingredients || []).join(", ");
    const msg =
      hubState.mode === "user" && tab.status === "danger" && tab.alert_reason
        ? `${tab.name}. Warning: ${tab.alert_reason}`
        : `${tab.name}. ${salts ? `Active salt: ${salts}.` : ""}`;
    speakLowLatency(msg, "", msg);
  }

  // ===========================================================================
  // DIRECT INLINE VOICE & PROMPT TURN
  // ===========================================================================
  function setLiveStatus(stateKind, text, latencyMs = null) {
    const dot = document.getElementById("rxhStatusDot");
    const txt = document.getElementById("rxhStatusText");
    const lat = document.getElementById("rxhLatencyTag");
    if (dot) {
      dot.classList.remove("listening", "speaking", "thinking");
      if (stateKind && stateKind !== "idle") dot.classList.add(stateKind);
    }
    if (txt && text) txt.textContent = text;
    if (lat) lat.textContent = latencyMs ? `${latencyMs} ms` : "";
  }

  function showConversationBubbles(userText, docText, isDanger = false) {
    const ub = document.getElementById("rxhUserBubble");
    const db = document.getElementById("rxhDocBubble");
    if (ub) {
      if (userText) {
        ub.textContent = userText;
        ub.classList.remove("hidden");
      } else {
        ub.classList.add("hidden");
      }
    }
    if (db) {
      if (docText) {
        db.textContent = docText;
        db.classList.toggle("danger", Boolean(isDanger));
        db.classList.remove("hidden");
      } else {
        db.classList.add("hidden");
      }
    }
  }

  async function submitDirectTurn(question, { speakReply = true } = {}) {
    const q = (question || "").trim();
    if (!q) return;

    stopHubAudio();
    hubState.identity = getActiveIdentity();
    showConversationBubbles(q, null);
    setLiveStatus("thinking", t("statusThinking"));

    try {
      const res = await origFetch("/api/hub/voice-turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_key: hubState.identity.userKey,
          mode: hubState.mode,
          display_name: hubState.mode === "user" ? hubState.identity.displayName : null,
          question: q,
          language: getLang(),
          last_brand: hubState.lastBrand,
          reset: hubState.mode === "student",
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (hubState.mode === "user" && data.detected_name) {
        saveVoiceProfile(data.detected_name, data.user_key);
        hubState.identity = getActiveIdentity();
      }

      hubState.tablets = data.tablets || [];
      hubState.collisions = hubState.mode === "user" ? data.collisions || [] : [];
      hubState.risk = hubState.mode === "user" ? data.risk || "idle" : "idle";
      if (data.last_brand) hubState.lastBrand = data.last_brand;

      if (hubState.mode === "user") {
        writeLocalCache(data.user_key || hubState.identity.userKey, data);
      }

      renderHubUI();
      showConversationBubbles(q, data.reply, hubState.mode === "user" && hubState.risk === "danger");
      setLiveStatus("idle", t("statusReady"), data.latency_ms);

      if (speakReply && data.reply) {
        speakLowLatency(data.first_sentence, data.rest_text, data.reply);
      }
    } catch (_) {
      setLiveStatus("idle", t("statusReady"));
    }
  }

  function stopDirectListening(sendPending = false) {
    clearTimeout(hubState.silenceTimer);
    hubState.silenceTimer = null;
    const textToSend = sendPending ? hubState.pendingTranscript.trim() : "";
    hubState.pendingTranscript = "";
    hubState.isListening = false;

    if (hubState.recognition) {
      try {
        hubState.recognition.onend = null;
        hubState.recognition.stop();
      } catch (_) {}
      hubState.recognition = null;
    }

    renderTalkBtnState();

    if (textToSend) {
      submitDirectTurn(textToSend, { speakReply: true });
    } else {
      setLiveStatus("idle", t("statusReady"));
    }
  }

  function renderTalkBtnState() {
    const btn = document.getElementById("rxhTalkDocBtn");
    const mainSpan = document.getElementById("rxhTalkDocMain");
    const subSpan = document.getElementById("rxhTalkDocSub");
    if (btn) btn.classList.toggle("listening", hubState.isListening);
    if (mainSpan) mainSpan.textContent = hubState.isListening ? t("listeningBtn") : t("talkDoctor");
    if (subSpan) subSpan.textContent = hubState.isListening ? t("listeningSub") : t("talkDoctorSub");
  }

  function toggleDirectVoiceDoctor() {
    prewarmSpeech();
    if (hubState.isListening) {
      stopDirectListening(true);
      return;
    }

    stopHubAudio();
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const inp = document.getElementById("rxhAskInput");
      if (inp) {
        inp.focus();
        setLiveStatus("idle", t("askPh"));
      }
      return;
    }

    if (hubState.mode === "student") {
      hubState.tablets = [];
      hubState.collisions = [];
      hubState.risk = "idle";
      renderHubUI();
    }

    const rec = new SpeechRec();
    rec.lang = LANG_LOCALE[getLang()] || "en-IN";
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    hubState.recognition = rec;
    hubState.isListening = true;
    hubState.pendingTranscript = "";
    renderTalkBtnState();
    setLiveStatus("listening", t("statusListening"));

    const bumpSilenceSubmit = (ms) => {
      clearTimeout(hubState.silenceTimer);
      hubState.silenceTimer = setTimeout(() => {
        if (hubState.isListening && hubState.pendingTranscript.trim()) {
          stopDirectListening(true);
        }
      }, ms);
    };

    rec.onresult = (event) => {
      let full = "";
      let hasFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript;
        if (event.results[i].isFinal) hasFinal = true;
      }
      hubState.pendingTranscript = full.trim();
      if (hubState.pendingTranscript) {
        showConversationBubbles(hubState.pendingTranscript, null);
        bumpSilenceSubmit(hasFinal ? 700 : 1100);
      }
    };

    rec.onerror = () => {
      stopDirectListening(false);
      setLiveStatus("idle", t("statusNoSpeech"));
    };

    rec.onend = () => {
      if (hubState.isListening) {
        const pending = hubState.pendingTranscript.trim();
        stopDirectListening(Boolean(pending));
        if (!pending) setLiveStatus("idle", t("statusNoSpeech"));
      }
    };

    try {
      rec.start();
    } catch (_) {
      stopDirectListening(false);
    }
  }

  // ===========================================================================
  // DIRECT INLINE CAMERA CAPTURE
  // ===========================================================================
  function closeInlineCamera() {
    if (hubState.camStream) {
      hubState.camStream.getTracks().forEach((tr) => tr.stop());
      hubState.camStream = null;
    }
    const panel = document.getElementById("rxhInlineCam");
    const vid = document.getElementById("rxhCamVideo");
    if (vid) vid.srcObject = null;
    if (panel) panel.classList.add("hidden");
  }

  function pipeFileIntoExistingOcr(file) {
    const fileInput = document.getElementById("fileInput");
    if (!fileInput || !file) return;
    try {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInput.files = dt.files;
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
      setLiveStatus("thinking", t("camScanning"));
    } catch (_) {
      fileInput.click();
    }
  }

  async function startDirectCamera() {
    const panel = document.getElementById("rxhInlineCam");
    const vid = document.getElementById("rxhCamVideo");
    if (!panel || !vid) return;

    if (hubState.camStream) {
      closeInlineCamera();
      return;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        hubState.camStream = stream;
        vid.srcObject = stream;
        panel.classList.remove("hidden");
        await vid.play().catch(() => {});
        setLiveStatus("idle", t("camReady"));
        return;
      } catch (_) {}
    }

    const nativeCam = document.getElementById("rxhNativeCamInput");
    if (nativeCam) {
      nativeCam.value = "";
      nativeCam.click();
    } else {
      document.getElementById("fileInput")?.click();
    }
  }

  function snapInlineCamera() {
    const vid = document.getElementById("rxhCamVideo");
    if (!vid || !vid.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    closeInlineCamera();

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `prescription_${Date.now()}.jpg`, { type: "image/jpeg" });
        pipeFileIntoExistingOcr(file);
      },
      "image/jpeg",
      0.9
    );
  }

  // ===========================================================================
  // USER CACHE HYDRATION + LIVE ONGOING DAILY MEDICINES OBSERVER
  // ===========================================================================
  async function syncStageTablets({ tablets = [], text = null, source = "manual", reset = false } = {}) {
    hubState.identity = getActiveIdentity();
    const { userKey, displayName } = hubState.identity;
    const mode = hubState.mode;

    try {
      const res = await origFetch(`/api/user-pill-cache/${encodeURIComponent(userKey)}/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          display_name: mode === "user" ? displayName : null,
          tablets,
          text,
          reset: mode === "student" ? true : reset,
          source,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      hubState.tablets = data.tablets || [];
      hubState.collisions = mode === "user" ? data.collisions || [] : [];
      hubState.risk = mode === "user" ? data.risk || "idle" : "idle";
      if (mode === "user") writeLocalCache(userKey, data);
      renderHubUI();
    } catch (_) {
      renderHubUI();
    }
  }

  async function removeTabletFromStage(name) {
    if (!name) return;
    if (hubState.mode === "student") {
      hubState.tablets = hubState.tablets.filter((it) => it.name.toLowerCase() !== name.toLowerCase());
      renderHubUI();
      return;
    }
    const { userKey } = hubState.identity;
    try {
      const res = await origFetch(`/api/user-pill-cache/${encodeURIComponent(userKey)}/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        const data = await res.json();
        hubState.tablets = data.tablets || [];
        hubState.collisions = data.collisions || [];
        hubState.risk = data.risk || "idle";
        writeLocalCache(userKey, data);
        renderHubUI();
      }
    } catch (_) {}
  }

  async function loadUserCacheFromServer() {
    hubState.identity = getActiveIdentity();
    if (hubState.mode !== "user") {
      renderHubUI();
      return;
    }

    const { userKey } = hubState.identity;
    const localSaved = readLocalCache(userKey);
    const existingCabinet = readExistingUserMedicines();
    hubState.lastCabinetMap = new Map(existingCabinet.map((n) => [n.toLowerCase(), n]));

    if (localSaved && localSaved.tablets?.length) {
      hubState.tablets = localSaved.tablets;
      hubState.collisions = localSaved.collisions || [];
      hubState.risk = localSaved.risk || "idle";
      renderHubUI();
    }

    let serverTablets = [];
    try {
      const res = await origFetch(`/api/user-pill-cache/${encodeURIComponent(userKey)}`);
      if (res.ok) {
        const data = await res.json();
        serverTablets = data.tablets || [];
        if (serverTablets.length) {
          hubState.tablets = serverTablets;
          hubState.collisions = data.collisions || [];
          hubState.risk = data.risk || "idle";
          writeLocalCache(userKey, data);
          renderHubUI();
        }
      }
    } catch (_) {}

    const existingLower = new Set((hubState.tablets || []).map((x) => x.name.toLowerCase()));
    const missingFromCabinet = existingCabinet.filter((n) => !existingLower.has(n.toLowerCase()));
    const coldSeed =
      !serverTablets.length && localSaved && localSaved.tablets?.length
        ? localSaved.tablets.map((x) => x.name)
        : [];
    const toSync = [...new Set([...coldSeed, ...missingFromCabinet])];

    if (toSync.length) {
      await syncStageTablets({ tablets: toSync, source: "auto-hydrate", reset: false });
    } else {
      renderHubUI();
    }
  }

  function attachOngoingMedsEnhancements() {
    const patientCard = document.getElementById("patientCard");
    const listEl = document.getElementById("ongoingMedsList");
    if (!patientCard || !listEl) return;

    // 1. Add non-destructive Senior Quick-Bar inside Ongoing Daily Medicines
    if (!document.getElementById("rxhDailyBar")) {
      const bar = document.createElement("div");
      bar.id = "rxhDailyBar";
      bar.className = "rxh-daily-bar no-print";
      bar.innerHTML = `
        <span id="rxhDailyTip" class="rxh-daily-tip"></span>
        <div class="rxh-daily-btns">
          <button id="rxhDailyReadBtn" type="button" class="rxh-daily-btn rxh-daily-read"></button>
          <button id="rxhDailyCheckBtn" type="button" class="rxh-daily-btn rxh-daily-check"></button>
        </div>
      `;
      listEl.insertAdjacentElement("beforebegin", bar);

      document.getElementById("rxhDailyReadBtn").addEventListener("click", () => {
        const meds = readExistingUserMedicines();
        const speech = meds.length ? t("dailyListSpeech")(meds.join(", ")) : t("dailyNoneSpeech");
        speakLowLatency(speech, "", speech);
      });

      document.getElementById("rxhDailyCheckBtn").addEventListener("click", () => {
        const vBtn = document.getElementById("verifyBtn");
        if (vBtn && !vBtn.disabled) {
          vBtn.click();
          setTimeout(() => {
            document.getElementById("resultsSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 250);
        } else {
          document.getElementById("rxHubRoot")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    // 2. Live diff sync: adding/stopping daily medicines automatically updates the 3D Pill Hologram
    if (!listEl.dataset.rxhObserved) {
      listEl.dataset.rxhObserved = "1";
      let timer = null;
      const obs = new MutationObserver(() => {
        if (hubState.mode !== "user") return;
        clearTimeout(timer);
        timer = setTimeout(async () => {
          const currentNames = readExistingUserMedicines();
          const currentMap = new Map(currentNames.map((n) => [n.toLowerCase(), n]));
          const prevMap = hubState.lastCabinetMap || new Map();

          const added = [];
          const removed = [];
          currentMap.forEach((orig, k) => {
            if (!prevMap.has(k)) added.push(orig);
          });
          prevMap.forEach((orig, k) => {
            if (!currentMap.has(k)) removed.push(orig);
          });

          hubState.lastCabinetMap = currentMap;

          for (const rmName of removed) {
            await removeTabletFromStage(rmName);
          }
          if (added.length) {
            await syncStageTablets({ tablets: added, source: "daily-cabinet-add", reset: false });
          }
        }, 220);
      });
      obs.observe(listEl, { childList: true, subtree: true });
    }
  }

  async function resetStage() {
    if (hubState.mode === "student") {
      hubState.tablets = [];
      hubState.collisions = [];
      hubState.risk = "idle";
      renderHubUI();
      return;
    }
    const { userKey } = hubState.identity;
    clearLocalCache(userKey);
    try {
      await origFetch(`/api/user-pill-cache/${encodeURIComponent(userKey)}`, { method: "DELETE" });
    } catch (_) {}
    hubState.tablets = [];
    hubState.collisions = [];
    hubState.risk = "idle";
    renderHubUI();
  }

  function switchMode(newMode) {
    if (newMode !== "user" && newMode !== "student") return;
    hubState.mode = newMode;
    if (newMode === "student") {
      hubState.tablets = [];
      hubState.collisions = [];
      hubState.risk = "idle";
      renderHubUI();
    } else {
      loadUserCacheFromServer();
    }
  }

  function openOptionalSimliVideo() {
    const btn =
      document.getElementById("rxuOpenSimli") ||
      document.getElementById("rxuLiveDocBtn") ||
      Array.from(document.querySelectorAll("#rxuBar button, button")).find((b) =>
        /live ai doctor|लाइव ai डॉक्टर|లైవ్ ai డాక్టర్|நேரடி ai/i.test(b.textContent || "")
      );
    if (btn) btn.click();
    setTimeout(() => {
      const startBtn = document.getElementById("rxuSimStart");
      if (startBtn) {
        startBtn.scrollIntoView({ behavior: "smooth", block: "center" });
        startBtn.click();
      }
    }, 180);
  }

  function triggerEndAll() {
    stopDirectListening(false);
    stopHubAudio();
    closeInlineCamera();
    const endBtn = document.getElementById("rxuSimEnd");
    if (endBtn && !endBtn.disabled) {
      try { endBtn.click(); } catch (_) {}
    }
    ["stopGlobalAudioBtn", "stopAloudBtn"].forEach((id) => {
      const b = document.getElementById(id);
      if (b && !b.classList.contains("hidden")) {
        try { b.click(); } catch (_) {}
      }
    });
    const topStop = Array.from(document.querySelectorAll("#rxuBar button")).find((b) =>
      /stop audio/i.test(b.textContent || "")
    );
    if (topStop) {
      try { topStop.click(); } catch (_) {}
    }
  }

  // ===========================================================================
  // MOUNT & RENDER UI (Hub First at Very Top of <main>)
  // ===========================================================================
  function mountHub() {
    if (document.getElementById("rxHubRoot")) return;
    const mainEl = document.querySelector("main.container") || document.querySelector("main");
    if (!mainEl) return;

    const hub = document.createElement("section");
    hub.id = "rxHubRoot";
    hub.className = "rxh-hub no-print";
    hub.innerHTML = `
      <div class="rxh-left">
        <div class="rxh-welcome-row">
          <div>
            <h2 id="rxhWelcomeTitle" class="rxh-welcome-title"></h2>
            <p id="rxhWelcomeSub" class="rxh-welcome-sub"></p>
          </div>
          <span id="rxhPersonPill" class="rxh-person-pill"></span>
        </div>

        <div class="rxh-primary-grid">
          <div class="rxh-action-tile rxh-tile-photo">
            <button id="rxhTakePhotoBtn" type="button" class="rxh-btn-hero rxh-btn-photo-main">
              <span id="rxhTakePhotoMain"></span>
              <span id="rxhTakePhotoSub" class="rxh-btn-hero-sub"></span>
            </button>
            <button id="rxhUploadPhotoBtn" type="button" class="rxh-sub-action"></button>
            <input id="rxhNativeCamInput" type="file" accept="image/*" capture="environment" hidden />
          </div>

          <div class="rxh-action-tile rxh-tile-doctor">
            <button id="rxhTalkDocBtn" type="button" class="rxh-btn-hero rxh-btn-doctor-main">
              <span id="rxhTalkDocMain"></span>
              <span id="rxhTalkDocSub" class="rxh-btn-hero-sub"></span>
            </button>
            <button id="rxhStartVideoBtn" type="button" class="rxh-sub-action"></button>
          </div>
        </div>

        <div id="rxhInlineCam" class="rxh-inline-cam hidden">
          <video id="rxhCamVideo" class="rxh-cam-video" autoplay playsinline muted></video>
          <div class="rxh-cam-bar">
            <button id="rxhCamSnapBtn" type="button" class="rxh-cam-snap"></button>
            <button id="rxhCamCancelBtn" type="button" class="rxh-cam-cancel"></button>
          </div>
        </div>

        <div class="rxh-convo-card">
          <div class="rxh-live-bar">
            <div class="rxh-wave-wrap">
              <span id="rxhStatusDot" class="rxh-dot"></span>
              <span id="rxhStatusText"></span>
            </div>
            <span id="rxhLatencyTag" class="rxh-latency-tag"></span>
          </div>
          <div class="rxh-transcript-box">
            <div id="rxhUserBubble" class="rxh-bubble rxh-bubble-user hidden"></div>
            <div id="rxhDocBubble" class="rxh-bubble rxh-bubble-doc hidden"></div>
          </div>
          <form id="rxhAskForm" class="rxh-ask-form">
            <input id="rxhAskInput" class="rxh-ask-input" type="text" autocomplete="off" />
            <button id="rxhAskSend" type="submit" class="rxh-ask-send"></button>
          </form>
        </div>

        <div class="rxh-secondary-row">
          <div class="rxh-sec-group">
            <button id="rxhHearGuideBtn" type="button" class="rxh-btn-sec"></button>
            <button id="rxhBiggerTextBtn" type="button" class="rxh-btn-sec"></button>
          </div>
          <button id="rxhEndBtn" type="button" class="rxh-btn-sec rxh-btn-end"></button>
        </div>
      </div>

      <aside id="rxhStageCard" class="rxh-stage-card" data-risk="idle">
        <div class="rxh-stage-head">
          <div class="rxh-stage-title-wrap">
            <span id="rxhStageTitle" class="rxh-stage-title"></span>
            <span id="rxhPillCount" class="rxh-pill-count"></span>
          </div>
          <div class="rxh-mode-switch" role="group" aria-label="Stage Mode">
            <button id="rxhModeUser" type="button" class="rxh-mode-btn active" data-mode="user"></button>
            <button id="rxhModeStudent" type="button" class="rxh-mode-btn" data-mode="student"></button>
          </div>
        </div>

        <div class="rxh-stage-meta">
          <span id="rxhStageMetaText"></span>
          <span id="rxhRiskChip" class="rxh-risk-chip"></span>
        </div>

        <div id="rxhCanvasWrap" class="rxh-canvas-wrap">
          <div class="rxh-canvas-hint">
            <span id="rxhHintText"></span>
          </div>
        </div>

        <div id="rxhAlertStrip" class="rxh-alert-strip hidden"></div>

        <div class="rxh-stage-foot">
          <div class="rxh-foot-top">
            <div id="rxhChips" class="rxh-chips"></div>
            <div class="rxh-mini-actions">
              <button id="rxhToggleAddBtn" type="button" class="rxh-icon-btn" title="Add tablet manually">+</button>
              <button id="rxhResetBtn" type="button" class="rxh-icon-btn" title="Reset stage">↺</button>
            </div>
          </div>
          <form id="rxhAddForm" class="rxh-add-row hidden">
            <input id="rxhAddInput" class="rxh-add-input" type="text" autocomplete="off" />
            <button id="rxhAddBtn" type="submit" class="rxh-add-btn"></button>
          </form>
        </div>
      </aside>
    `;

    // Place #rxHubRoot FIRST at the top of <main> so an 80-90yo sees zero clutter on first glance
    mainEl.prepend(hub);

    document.getElementById("rxhTakePhotoBtn").addEventListener("click", startDirectCamera);
    document.getElementById("rxhCamSnapBtn").addEventListener("click", snapInlineCamera);
    document.getElementById("rxhCamCancelBtn").addEventListener("click", closeInlineCamera);
    document.getElementById("rxhNativeCamInput").addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (f) pipeFileIntoExistingOcr(f);
    });
    document.getElementById("rxhUploadPhotoBtn").addEventListener("click", () => {
      document.getElementById("fileInput")?.click();
    });

    document.getElementById("rxhTalkDocBtn").addEventListener("click", toggleDirectVoiceDoctor);
    document.getElementById("rxhStartVideoBtn").addEventListener("click", openOptionalSimliVideo);

    document.getElementById("rxhAskForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("rxhAskInput");
      const val = (inp.value || "").trim();
      if (!val) return;
      inp.value = "";
      submitDirectTurn(val, { speakReply: true });
    });

    document.getElementById("rxhHearGuideBtn").addEventListener("click", () => {
      document.getElementById("hearGuideBtn")?.click();
    });
    document.getElementById("rxhBiggerTextBtn").addEventListener("click", () => {
      document.getElementById("largeTextBtn")?.click();
    });
    document.getElementById("rxhEndBtn").addEventListener("click", triggerEndAll);

    document.getElementById("rxhModeUser").addEventListener("click", () => switchMode("user"));
    document.getElementById("rxhModeStudent").addEventListener("click", () => switchMode("student"));

    document.getElementById("rxhToggleAddBtn").addEventListener("click", () => {
      const form = document.getElementById("rxhAddForm");
      form.classList.toggle("hidden");
      if (!form.classList.contains("hidden")) document.getElementById("rxhAddInput")?.focus();
    });
    document.getElementById("rxhResetBtn").addEventListener("click", resetStage);

    document.getElementById("rxhAddForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const inp = document.getElementById("rxhAddInput");
      const raw = (inp.value || "").trim();
      if (!raw) return;
      const parts = raw.split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
      inp.value = "";
      if (hubState.mode === "student") {
        const existingNames = hubState.tablets.map((x) => x.name);
        await syncStageTablets({ tablets: [...existingNames, ...parts], source: "student-input", reset: true });
      } else {
        await syncStageTablets({ tablets: parts, source: "user-input", reset: false });
      }
    });

    const canvasWrap = document.getElementById("rxhCanvasWrap");
    const hintNode = canvasWrap.querySelector(".rxh-canvas-hint");
    initStage3D(canvasWrap);
    if (hintNode) canvasWrap.appendChild(hintNode);

    attachOngoingMedsEnhancements();
    setLiveStatus("idle", t("statusReady"));
    renderHubUI();
    loadUserCacheFromServer();
    prewarmSpeech();
  }

  function renderHubUI() {
    const hub = document.getElementById("rxHubRoot");
    if (!hub) return;

    hubState.identity = getActiveIdentity();
    const { registered, displayName } = hubState.identity;
    const isUser = hubState.mode === "user";

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText("rxhWelcomeTitle", registered && displayName ? t("welcomeUser")(displayName) : t("welcomeGuest"));
    setText("rxhWelcomeSub", t("welcomeSub"));

    const pill = document.getElementById("rxhPersonPill");
    if (pill) {
      pill.textContent = registered && displayName ? t("regBadge")(displayName) : t("guestBadge");
      pill.classList.toggle("registered", Boolean(registered && displayName));
    }

    setText("rxhTakePhotoMain", t("takePhoto"));
    setText("rxhTakePhotoSub", t("takePhotoSub"));
    setText("rxhUploadPhotoBtn", t("uploadPhoto"));
    setText("rxhCamSnapBtn", t("snapCheck"));
    setText("rxhCamCancelBtn", t("cancelCam"));

    renderTalkBtnState();
    setText("rxhStartVideoBtn", t("startVideo"));

    const askInp = document.getElementById("rxhAskInput");
    if (askInp) askInp.placeholder = t("askPh");
    setText("rxhAskSend", t("askBtn"));

    setText("rxhHearGuideBtn", t("hearGuide"));
    setText("rxhBiggerTextBtn", t("biggerText"));
    setText("rxhEndBtn", t("endCall"));

    setText("rxhDailyTip", t("dailyBarTip"));
    setText("rxhDailyReadBtn", t("dailyReadBtn"));
    setText("rxhDailyCheckBtn", t("dailyCheckBtn"));

    setText(
      "rxhStageTitle",
      isUser && registered && displayName ? t("stageTitlePersonal")(displayName) : t("stageTitleGeneric")
    );
    setText("rxhPillCount", t("countLbl")(hubState.tablets.length));
    setText("rxhModeUser", t("modeUser"));
    setText("rxhModeStudent", t("modeStudent"));

    document.getElementById("rxhModeUser")?.classList.toggle("active", isUser);
    document.getElementById("rxhModeStudent")?.classList.toggle("active", !isUser);

    const card = document.getElementById("rxhStageCard");
    if (card) card.setAttribute("data-risk", isUser ? hubState.risk : "idle");

    setText(
      "rxhStageMetaText",
      !isUser
        ? t("studentMeta")
        : registered && displayName
        ? t("userMetaReg")(displayName)
        : t("userMetaGuest")
    );

    setText(
      "rxhRiskChip",
      !isUser
        ? t("riskStudent")
        : hubState.risk === "danger"
        ? t("riskDanger")
        : hubState.risk === "safe"
        ? t("riskSafe")
        : t("riskIdle")
    );

    setText("rxhHintText", hubState.tablets.length ? t("hintDrag") : isUser ? t("emptyUser") : t("emptyStudent"));

    const addInp = document.getElementById("rxhAddInput");
    if (addInp) addInp.placeholder = t("addPh");
    setText("rxhAddBtn", t("addBtn"));

    const alertStrip = document.getElementById("rxhAlertStrip");
    if (alertStrip) {
      if (isUser && hubState.collisions.length) {
        const first = hubState.collisions[0];
        alertStrip.textContent = `⚠ ${first.a} + ${first.b}: ${first.reason}`;
        alertStrip.classList.remove("hidden");
      } else {
        alertStrip.classList.add("hidden");
        alertStrip.textContent = "";
      }
    }

    const chipsEl = document.getElementById("rxhChips");
    if (chipsEl) {
      chipsEl.innerHTML = "";
      hubState.tablets.forEach((tab) => {
        const chip = document.createElement("span");
        chip.className = `rxh-chip ${isUser ? tab.status || "safe" : ""}`;
        const label = document.createElement("span");
        label.textContent = tab.name;
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "rxh-chip-x";
        rm.textContent = "×";
        rm.title = `Remove ${tab.name}`;
        rm.addEventListener("click", () => removeTabletFromStage(tab.name));
        chip.append(label, rm);
        chipsEl.appendChild(chip);
      });
    }

    rebuildStage3D();
  }

  // ===========================================================================
  // NON-DESTRUCTIVE FETCH HOOKS
  // ===========================================================================
  window.fetch = async function (input, init) {
    const url = typeof input === "string" ? input : input?.url || "";
    const resp = await origFetch(input, init);

    try {
      if (url.includes("/api/doctor/ask") && resp.ok) {
        let reqBody = {};
        if (init && typeof init.body === "string") {
          try { reqBody = JSON.parse(init.body); } catch (_) {}
        }
        resp.clone().json().then((data) => {
          if (!data || data.on_topic === false) return;
          const qText = (reqBody.question || "").trim();
          const lastBrand = (data.last_brand || "").trim();
          if (qText || lastBrand) {
            syncStageTablets({
              tablets: lastBrand ? [lastBrand] : [],
              text: qText,
              source: "simli-chat",
              reset: hubState.mode === "student",
            });
          }
        }).catch(() => {});
      }

      if (
        (url.includes("/api/extract-prescription") ||
          url.includes("/api/analyze-prescription-image") ||
          url.includes("/api/analyze-and-explain")) &&
        resp.ok
      ) {
        resp.clone().json().then((data) => {
          const names = [];
          const pushItem = (x) => {
            const n = typeof x === "string" ? x : x?.name || x?.brand_name || x?.input_name || "";
            if (n && n.trim()) names.push(n.trim());
          };
          if (Array.isArray(data?.medicines)) data.medicines.forEach(pushItem);
          if (Array.isArray(data?.extracted_medicines)) data.extracted_medicines.forEach(pushItem);
          if (Array.isArray(data?.normalized_medicines)) data.normalized_medicines.forEach(pushItem);
          if (names.length) {
            syncStageTablets({
              tablets: names,
              source: "photo-or-check",
              reset: hubState.mode === "student",
            });
            setLiveStatus("idle", `${names.join(", ")} → 3D Stage`);
          }
        }).catch(() => {});
      }

      if (url.includes("/api/community/register") && resp.ok) {
        setTimeout(() => {
          const prevKey = hubState.identity.userKey;
          hubState.identity = getActiveIdentity();
          if (hubState.mode === "user" && hubState.identity.userKey !== prevKey) {
            const currentNames = hubState.tablets.map((x) => x.name);
            if (currentNames.length) {
              syncStageTablets({ tablets: currentNames, source: "register-carryover", reset: false });
            } else {
              loadUserCacheFromServer();
            }
          } else {
            renderHubUI();
          }
        }, 350);
      }
    } catch (_) {}

    return resp;
  };

  document.addEventListener("click", (e) => {
    if (e.target?.closest?.("#addManualBtn")) {
      const inp = document.getElementById("manualInput");
      const val = (inp?.value || "").trim();
      if (val) {
        setTimeout(() => {
          syncStageTablets({ tablets: [val], source: "step1-add", reset: hubState.mode === "student" });
        }, 80);
      }
    }
  });

  document.getElementById("languageSelect")?.addEventListener("change", () => {
    if (!hubState.isListening) setLiveStatus("idle", t("statusReady"));
    renderHubUI();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "rx_comm_user" || e.key === "rx_safety_last_patient_id_v1" || e.key === "rx_voice_profile_v1") {
      loadUserCacheFromServer();
    }
  });

  function boot() {
    mountHub();
    // Keep #rxHubRoot pinned first at the top of <main> even after persona-game.js/community-widget.js prepend
    setTimeout(() => {
      const hub = document.getElementById("rxHubRoot");
      const mainEl = document.querySelector("main.container") || document.querySelector("main");
      if (hub && mainEl && mainEl.firstElementChild !== hub) {
        mainEl.prepend(hub);
      }
      attachOngoingMedsEnhancements();
      renderHubUI();
    }, 500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
