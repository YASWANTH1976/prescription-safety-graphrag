(() => {
  if (window.__rxStageHubV1) return;
  window.__rxStageHubV1 = true;

  const COPY = {
    en: {
      welcomeGuest: "Check Medicines in 1 Tap — No Typing Needed",
      welcomeUser: (n) => `Welcome, ${n} — Your Personal Medicine Hub`,
      welcomeSub: "Snap a prescription photo or talk to the AI doctor right from here.",
      guestBadge: "Guest · User Cache",
      regBadge: (n) => `Personalized: ${n}`,
      photoCardTitle: "Prescription Photo / Strip",
      photoTag: "No Reading Needed",
      photoDesc: "Take a quick photo or pick from gallery to check clashes automatically.",
      takePhoto: "📷 Take Photo",
      uploadPhoto: "🖼️ Upload Photo",
      doctorCardTitle: "AI Medicine Doctor",
      doctorTag: "Live Video Optional",
      doctorDesc: "Speak or chat about any Indian tablet. Live video avatar is optional.",
      talkDoctor: "🎙️ Talk to Doctor",
      startVideo: "▶ Start Live Video",
      speakMeds: "🎤 Speak Meds",
      hearGuide: "🔊 Hear Guide",
      endCall: "⏹ End / Stop",
      stageTitleGeneric: "🧊 3D Pill Hologram",
      stageTitlePersonal: (n) => `🧊 ${n}'s 3D Pill Hologram`,
      modeUser: "👤 User",
      modeStudent: "🎓 Student",
      userMetaGuest: "User cache active · Remembers tablets across chats",
      userMetaReg: (n) => `Personalized for ${n} · Synced pill cache`,
      studentMeta: "Student mode · Resets every chat (no cache, fast)",
      countLbl: (n) => `${n} ${n === 1 ? "tablet" : "tablets"}`,
      riskIdle: "READY",
      riskSafe: "SAFE",
      riskDanger: "CLASH ALERT",
      riskStudent: "LIGHTWEIGHT",
      addPh: "Forgot a tablet? Add name (e.g. Dolo 650)...",
      addBtn: "+ Add",
      resetBtn: "↺ Reset",
      hintDrag: "Drag to rotate • Tap any 3D pill",
      emptyUser: "Add or capture tablets — cached automatically for you",
      emptyStudent: "Student test stage — resets fresh on each chat",
      toggleVidHide: "🙈 Hide Optional Video",
      toggleVidShow: "🎥 Show Optional Live Video",
    },
    hi: {
      welcomeGuest: "1 टैप में दवा जांचें — टाइप करने की ज़रूरत नहीं",
      welcomeUser: (n) => `नमस्ते ${n} — आपका पर्सनल दवा हब`,
      welcomeSub: "यहीं से प्रिस्क्रिप्शन की फोटो लें या AI डॉक्टर से बात करें।",
      guestBadge: "यूज़र कैश सक्रिय",
      regBadge: (n) => `पर्सनलाइज़्ड: ${n}`,
      photoCardTitle: "प्रिस्क्रिप्शन फोटो / पत्ता",
      photoTag: "आसान तरीका",
      photoDesc: "दवा की फोटो खींचें या अपलोड करें और तुरंत खतरा जांचें।",
      takePhoto: "📷 फोटो खींचें",
      uploadPhoto: "🖼️ फोटो अपलोड",
      doctorCardTitle: "AI दवा डॉक्टर",
      doctorTag: "वीडियो वैकल्पिक",
      doctorDesc: "किसी भी भारतीय दवा के बारे में पूछें। लाइव वीडियो वैकल्पिक है।",
      talkDoctor: "🎙️ डॉक्टर से बात करें",
      startVideo: "▶ लाइव वीडियो",
      speakMeds: "🎤 बोलकर लिखें",
      hearGuide: "🔊 निर्देश सुनें",
      endCall: "⏹ रोकें / समाप्त",
      stageTitleGeneric: "🧊 3D दवा होलोग्राम",
      stageTitlePersonal: (n) => `🧊 ${n} का 3D होलोग्राम`,
      modeUser: "👤 यूज़र",
      modeStudent: "🎓 स्टूडेंट",
      userMetaGuest: "यूज़र कैश सक्रिय · पिछली दवाएं याद रहती हैं",
      userMetaReg: (n) => `${n} के लिए पर्सनलाइज़्ड · कैश सक्रिय`,
      studentMeta: "स्टूडेंट मोड · हर चैट पर रीसेट (बिना कैश)",
      countLbl: (n) => `${n} दवाएं`,
      riskIdle: "तैयार",
      riskSafe: "सुरक्षित",
      riskDanger: "टकराव खतरा",
      riskStudent: "हल्का मोड",
      addPh: "भूली हुई दवा जोड़ें (जैसे Dolo 650)...",
      addBtn: "+ जोड़ें",
      resetBtn: "↺ रीसेट",
      hintDrag: "घुमाने के लिए ड्रैग करें • दवा पर टैप करें",
      emptyUser: "दवा जोड़ें या फोटो लें — आपके लिए सेव रहेगी",
      emptyStudent: "स्टूडेंट मोड — हर नई चैट पर रीसेट होता है",
      toggleVidHide: "🙈 वीडियो छिपाएं",
      toggleVidShow: "🎥 लाइव वीडियो दिखाएं",
    },
    te: {
      welcomeGuest: "1 ట్యాప్‌లో మందుల భద్రత — టైపింగ్ అవసరం లేదు",
      welcomeUser: (n) => `స్వాగతం ${n} — మీ వ్యక్తిగత మందుల హబ్`,
      welcomeSub: "ఇక్కడి నుండే ప్రిస్క్రిప్షన్ ఫోటో తీయండి లేదా AI డాక్టర్‌తో మాట్లాడండి.",
      guestBadge: "యూజర్ క్యాష్ యాక్టివ్",
      regBadge: (n) => `పర్సనలైజ్డ్: ${n}`,
      photoCardTitle: "ప్రిస్క్రిప్షన్ ఫోటో / స్ట్రిప్",
      photoTag: "చదవాల్సిన పని లేదు",
      photoDesc: "మందుల ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి — వెంటనే భద్రత తనిఖీ అవుతుంది.",
      takePhoto: "📷 ఫోటో తీయండి",
      uploadPhoto: "🖼️ ఫోటో అప్‌లోడ్",
      doctorCardTitle: "AI మందుల డాక్టర్",
      doctorTag: "లైవ్ వీడియో ఐచ్ఛికం",
      doctorDesc: "ఏ భారతీయ మాత్ర గురించైనా అడగండి. లైవ్ వీడియో ఐచ్ఛికం.",
      talkDoctor: "🎙️ డాక్టర్‌తో మాట్లాడండి",
      startVideo: "▶ లైవ్ వీడియో",
      speakMeds: "🎤 మందులు చెప్పండి",
      hearGuide: "🔊 సూచనలు వినండి",
      endCall: "⏹ ఆపు / ముగించు",
      stageTitleGeneric: "🧊 3D మందుల హోలోగ్రామ్",
      stageTitlePersonal: (n) => `🧊 ${n} 3D హోలోగ్రామ్`,
      modeUser: "👤 యూజర్",
      modeStudent: "🎓 స్టూడెంట్",
      userMetaGuest: "యూజర్ క్యాష్ · మునుపటి మాత్రలు గుర్తుంటాయి",
      userMetaReg: (n) => `${n} కోసం పర్సనలైజ్డ్ · క్యాష్ యాక్టివ్`,
      studentMeta: "స్టూడెంట్ మోడ్ · ప్రతి చాట్‌కు రీసెట్ (క్యాష్ లేదు)",
      countLbl: (n) => `${n} మాత్రలు`,
      riskIdle: "సిద్ధం",
      riskSafe: "సురక్షితం",
      riskDanger: "ఘర్షణ ప్రమాదం",
      riskStudent: "వేగవంతం",
      addPh: "మర్చిపోయిన మాత్ర పేరు (ఉదా. Dolo 650)...",
      addBtn: "+ జోడించు",
      resetBtn: "↺ రీసెట్",
      hintDrag: "తిప్పడానికి డ్రాగ్ చేయండి • మాత్రపై ట్యాప్ చేయండి",
      emptyUser: "మాత్రలు జోడించండి లేదా ఫోటో తీయండి — మీ కోసం సేవ్ అవుతుంది",
      emptyStudent: "స్టూడెంట్ టెస్ట్ స్టేజ్ — ప్రతి చాట్‌కు కొత్తగా మొదలవుతుంది",
      toggleVidHide: "🙈 వీడియో దాచు",
      toggleVidShow: "🎥 లైవ్ వీడియో చూపు",
    },
    ta: {
      welcomeGuest: "1 தட்டில் மருந்து பாதுகாப்பு — தட்டச்சு தேவையில்லை",
      welcomeUser: (n) => `வணக்கம் ${n} — உங்கள் தனிப்பட்ட மருந்து மையம்`,
      welcomeSub: "இங்கிருந்தே மருந்துச் சீட்டைப் புகைப்படம் எடுக்கவும் அல்லது AI மருத்துவரிடம் பேசவும்.",
      guestBadge: "பயனர் கேஷ் செயல்பாட்டில்",
      regBadge: (n) => `தனிப்பயன்: ${n}`,
      photoCardTitle: "மருந்துச் சீட்டு புகைப்படம்",
      photoTag: "படிக்கத் தேவையில்லை",
      photoDesc: "புகைப்படம் எடுக்கவும் அல்லது பதிவேற்றவும் — உடனே பாதுகாப்பு சரிபார்க்கப்படும்.",
      takePhoto: "📷 புகைப்படம் எடு",
      uploadPhoto: "🖼️ பதிவேற்று",
      doctorCardTitle: "AI மருந்து மருத்துவர்",
      doctorTag: "வீடியோ விருப்பத்தேர்வு",
      doctorDesc: "எந்த இந்திய மாத்திரை பற்றியும் கேளுங்கள். நேரடி வீடியோ விருப்பத்தேர்வு.",
      talkDoctor: "🎙️ மருத்துவரிடம் பேசு",
      startVideo: "▶ நேரடி வீடியோ",
      speakMeds: "🎤 மருந்து சொல்",
      hearGuide: "🔊 வழிகாட்டி கேள்",
      endCall: "⏹ நிறுத்து / முடி",
      stageTitleGeneric: "🧊 3D மருந்து ஹோலோகிராம்",
      stageTitlePersonal: (n) => `🧊 ${n} 3D ஹோலோகிராம்`,
      modeUser: "👤 பயனர்",
      modeStudent: "🎓 மாணவர்",
      userMetaGuest: "பயனர் கேஷ் · முந்தைய மாத்திரைகள் சேமிக்கப்படும்",
      userMetaReg: (n) => `${n} தனிப்பயன் · கேஷ் செயல்பாட்டில்`,
      studentMeta: "மாணவர் நிலை · ஒவ்வொரு அரட்டைக்கும் மீட்டமைப்பு",
      countLbl: (n) => `${n} மாத்திரைகள்`,
      riskIdle: "தயார்",
      riskSafe: "பாதுகாப்பு",
      riskDanger: "மோதல் எச்சரிக்கை",
      riskStudent: "விரைவு நிலை",
      addPh: "மறந்த மாத்திரை சேர்க்க (எ.கா. Dolo 650)...",
      addBtn: "+ சேர்",
      resetBtn: "↺ மீட்டமை",
      hintDrag: "சுழற்ற இழுக்கவும் • மாத்திரையைத் தட்டவும்",
      emptyUser: "மாத்திரை சேர்க்கவும் அல்லது புகைப்படம் எடுக்கவும் — சேமிக்கப்படும்",
      emptyStudent: "மாணவர் சோதனை மேடை — ஒவ்வொரு அரட்டைக்கும் புதிதாகத் தொடங்கும்",
      toggleVidHide: "🙈 வீடியோ மறை",
      toggleVidShow: "🎥 நேரடி வீடியோ காட்டு",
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

  function getActiveIdentity() {
    let commUser = null;
    try {
      commUser = JSON.parse(localStorage.getItem("rx_comm_user") || "null");
    } catch (_) {}

    let lastPid = "";
    try {
      lastPid = (localStorage.getItem("rx_safety_last_patient_id_v1") || "").trim();
    } catch (_) {}

    const name = (commUser && typeof commUser.name === "string" && commUser.name.trim()) || "";
    if (name) {
      const suffix = commUser.contact ? `_${commUser.contact}` : "";
      return {
        registered: true,
        displayName: name,
        userKey: sanitizeKey(`user_${name}${suffix}`),
      };
    }
    if (lastPid) {
      return {
        registered: true,
        displayName: `Patient ${lastPid}`,
        userKey: sanitizeKey(`pid_${lastPid}`),
      };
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
    return {
      registered: false,
      displayName: null,
      userKey: sanitizeKey(guestId),
    };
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

  function readLocalCabinetNames() {
    try {
      const raw = JSON.parse(localStorage.getItem("rx_safety_local_cabinet_v1") || "null");
      if (raw && Array.isArray(raw.active_meds)) {
        return raw.active_meds
          .map((m) => (typeof m === "string" ? m : m?.name || ""))
          .map((s) => s.trim())
          .filter(Boolean);
      }
    } catch (_) {}
    return [];
  }

  // Hub State (default mode is ALWAYS "user")
  const hubState = {
    mode: "user",
    identity: getActiveIdentity(),
    tablets: [],
    collisions: [],
    risk: "idle",
    syncing: false,
    videoCollapsed: false,
  };

  // ===========================================================================
  // 3D PILL COLLISION & HOLOGRAM ENGINE (Three.js + 2D Canvas fallback)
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
    arcCurves: [],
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
    c.width = 320;
    c.height = 104;
    const ctx = c.getContext("2d");

    const border =
      mode === "student"
        ? "#a78bfa"
        : status === "danger"
        ? "#f87171"
        : status === "caution"
        ? "#fbbf24"
        : "#34d399";

    ctx.fillStyle = "rgba(8, 15, 32, 0.88)";
    ctx.strokeStyle = border;
    ctx.lineWidth = 4;
    const r = 18;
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

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 28px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    const cleanTitle = title.length > 18 ? `${title.slice(0, 17)}…` : title;
    ctx.fillText(cleanTitle, c.width / 2, 46);

    ctx.fillStyle = status === "danger" && mode === "user" ? "#fecaca" : "#94a3b8";
    ctx.font = "600 18px system-ui, -apple-system, sans-serif";
    const cleanSub = sub.length > 26 ? `${sub.slice(0, 25)}…` : sub;
    ctx.fillText(cleanSub, c.width / 2, 78);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(2.35, 0.76, 1);
    return spr;
  }

  function createPillMesh(form, hexColor) {
    const grp = new THREE.Group();
    const matMain = new THREE.MeshStandardMaterial({
      color: hexColor,
      roughness: 0.25,
      metalness: 0.15,
      emissive: hexColor,
      emissiveIntensity: 0.22,
    });
    const matWhite = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.3,
      metalness: 0.1,
    });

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
      // Classic beveled tablet disc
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
    const h = container.clientHeight || 192;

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

        scene.add(new THREE.AmbientLight(0xffffff, 0.85));
        const keyLight = new THREE.DirectionalLight(0x93c5fd, 1.15);
        keyLight.position.set(4, 7, 5);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0x38bdf8, 1.0, 20);
        rimLight.position.set(-4, 2, -4);
        scene.add(rimLight);

        const pivot = new THREE.Group();
        scene.add(pivot);

        // Hologram projector base rings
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

        const coreMesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.42, 1),
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            wireframe: true,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.65,
          })
        );
        coreMesh.position.y = 0.05;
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

        const onResize = () => {
          const nw = container.clientWidth || 360;
          const nh = container.clientHeight || 192;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };
        window.addEventListener("resize", onResize);

        (function animate() {
          requestAnimationFrame(animate);
          scene3d.pulseT += 0.025;
          if (!scene3d.dragging) scene3d.rotY += 0.0045;
          pivot.rotation.y = scene3d.rotY;
          pivot.rotation.x = scene3d.rotX;
          ringOuter.rotation.z += 0.006;
          ringInner.rotation.z -= 0.009;
          coreMesh.rotation.y += 0.015;
          coreMesh.rotation.x += 0.008;

          scene3d.pillMeshes.forEach((holder, idx) => {
            holder.position.y = holder.userData.baseY + Math.sin(scene3d.pulseT * 1.4 + idx * 1.1) * 0.11;
            if (holder.userData.tablet?.status === "danger" && hubState.mode === "user") {
              const s = 1 + Math.sin(scene3d.pulseT * 4 + idx) * 0.08;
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

    // Graceful 2D Canvas hologram fallback if WebGL is unavailable
    const c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    container.innerHTML = "";
    container.appendChild(c);
    scene3d.canvas2d = c;
    scene3d.ctx2d = c.getContext("2d");
    (function draw2d() {
      requestAnimationFrame(draw2d);
      scene3d.pulseT += 0.025;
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

    // Hologram ellipse
    ctx.strokeStyle = hubState.risk === "danger" ? "rgba(239,68,68,0.65)" : "rgba(56,189,248,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 44, Math.min(220, cx - 30), 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const items = hubState.tablets;
    if (!items.length) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 22px system-ui, sans-serif";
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
          ctx.strokeStyle = "rgba(239,68,68,0.85)";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
      });
    }

    pts.forEach((p) => {
      const color =
        hubState.mode === "student"
          ? "#a78bfa"
          : p.it.status === "danger"
          ? "#ef4444"
          : "#10b981";
      ctx.fillStyle = color;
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

    // Color hologram core by mode & risk
    const ringColor =
      hubState.mode === "student"
        ? 0x8b5cf6
        : hubState.risk === "danger"
        ? 0xef4444
        : hubState.risk === "safe"
        ? 0x10b981
        : 0x38bdf8;
    ringOuter.material.color.setHex(ringColor);
    coreMesh.material.color.setHex(ringColor);
    coreMesh.material.emissive.setHex(ringColor);
    coreMesh.visible = n === 0;

    // Dynamically adjust orbit radius & camera distance for N tablets
    const radius = n <= 1 ? 0 : Math.min(2.65, 1.35 + n * 0.22);
    const camZ = n <= 2 ? 5.6 : Math.min(8.6, 5.4 + n * 0.34);
    camera.position.set(0, 1.55 + Math.min(0.6, n * 0.05), camZ);
    camera.lookAt(0, 0.15, 0);

    const posByName = {};

    items.forEach((tab, idx) => {
      const holder = new THREE.Group();
      const angle = n === 1 ? 0 : (idx / n) * Math.PI * 2;
      const x = n === 1 ? 0 : Math.cos(angle) * radius;
      const z = n === 1 ? 0 : Math.sin(angle) * radius;
      const y = n > 6 ? (idx % 2 === 0 ? 0.35 : -0.18) : 0.12;

      holder.position.set(x, y, z);
      holder.userData = { tablet: tab, baseY: y };

      const hex = statusColorHex(tab.status, hubState.mode);
      const mesh = createPillMesh(tab.dosage_form || "tablet", hex);
      const pillScale = n > 6 ? 0.78 : n > 3 ? 0.9 : 1.05;
      mesh.scale.setScalar(pillScale);
      holder.add(mesh);

      const subText =
        hubState.mode === "student"
          ? (tab.ingredients || []).slice(0, 1).join(", ") || "Student test"
          : tab.status === "danger"
          ? "CLASH ALERT"
          : (tab.ingredients || []).slice(0, 1).join(", ") || "Safe";
      const sprite = makeLabelSprite(tab.name, subText, tab.status, hubState.mode);
      sprite.position.set(0, 0.92 * pillScale, 0);
      if (n > 5) sprite.scale.set(1.95, 0.63, 1);
      holder.add(sprite);

      pillGroup.add(holder);
      scene3d.pillMeshes.push(holder);
      posByName[tab.name] = new THREE.Vector3(x, y, z);
    });

    // Collision arcs ONLY in User mode (Student mode stays lightweight)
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
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(msg);
        u.lang =
          getLang() === "hi"
            ? "hi-IN"
            : getLang() === "te"
            ? "te-IN"
            : getLang() === "ta"
            ? "ta-IN"
            : "en-IN";
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  // ===========================================================================
  // BACKEND SYNC (User Mode = persistent cache folder | Student Mode = stateless)
  // ===========================================================================
  async function loadUserCacheFromServer() {
    hubState.identity = getActiveIdentity();
    if (hubState.mode !== "user") {
      renderHubUI();
      return;
    }

    const { userKey, displayName } = hubState.identity;
    const localSaved = readLocalCache(userKey);
    if (localSaved && localSaved.tablets?.length) {
      hubState.tablets = localSaved.tablets;
      hubState.collisions = localSaved.collisions || [];
      hubState.risk = localSaved.risk || "idle";
      renderHubUI();
    }

    try {
      const res = await origFetch(`/api/user-pill-cache/${encodeURIComponent(userKey)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.tablets && data.tablets.length) {
          hubState.tablets = data.tablets;
          hubState.collisions = data.collisions || [];
          hubState.risk = data.risk || "idle";
          writeLocalCache(userKey, data);
          renderHubUI();
          return;
        }
      }
    } catch (_) {}

    // If server cache folder was cold (e.g. after Render restart), re-seed from localStorage or local cabinet
    const seedNames =
      localSaved && localSaved.tablets?.length
        ? localSaved.tablets.map((x) => x.name)
        : readLocalCabinetNames();

    if (seedNames.length) {
      await syncStageTablets({ tablets: seedNames, source: "hydrate", reset: false });
    } else {
      renderHubUI();
    }
  }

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

      // In student mode, if a chat had no tablet mentions and was an off-topic/greeting turn, keep clean reset if requested
      hubState.tablets = data.tablets || [];
      hubState.collisions = mode === "user" ? data.collisions || [] : [];
      hubState.risk = mode === "user" ? data.risk || "idle" : "idle";

      if (mode === "user") {
        writeLocalCache(userKey, data);
      }
      renderHubUI();
    } catch (_) {
      renderHubUI();
    }
  }

  async function removeTabletFromStage(name) {
    if (!name) return;
    if (hubState.mode === "student") {
      hubState.tablets = hubState.tablets.filter((it) => it.name !== name);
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
      // Student mode: instant stateless reset, no cache read/write
      hubState.tablets = [];
      hubState.collisions = [];
      hubState.risk = "idle";
      renderHubUI();
    } else {
      loadUserCacheFromServer();
    }
  }

  // ===========================================================================
  // UI MOUNTING & ACTION WIRING (Zero Breaking Changes to Existing Components)
  // ===========================================================================
  function findSimliOpenButton() {
    const candidates = Array.from(document.querySelectorAll("#rxuBar button, button"));
    return (
      document.getElementById("rxuOpenSimli") ||
      document.getElementById("rxuLiveDocBtn") ||
      candidates.find((b) => /live ai doctor|लाइव ai डॉक्टर|లైవ్ ai డాక్టర్|நேரடி ai/i.test(b.textContent || ""))
    );
  }

  function openDoctorDrawer({ startVideo = false } = {}) {
    const btn = findSimliOpenButton();
    const drawer =
      document.getElementById("rxuSimDrawer") ||
      document.getElementById("rxuSimPanel") ||
      document.querySelector("[id*='Sim'][class*='open'], [id*='rxuSim']");

    // In student mode, opening a fresh doctor chat resets the 3D stage cleanly
    if (hubState.mode === "student") {
      hubState.tablets = [];
      hubState.collisions = [];
      renderHubUI();
    }

    if (btn && (!drawer || drawer.classList.contains("hidden") || drawer.style.display === "none")) {
      btn.click();
    }
    setTimeout(() => {
      enhanceSimliDrawerControls();
      const target = startVideo
        ? document.getElementById("rxuSimStart")
        : document.getElementById("rxuSimMic");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        if (startVideo) target.click();
      }
    }, 180);
  }

  function enhanceSimliDrawerControls() {
    const startBtn = document.getElementById("rxuSimStart");
    const endBtn = document.getElementById("rxuSimEnd");
    const micBtn = document.getElementById("rxuSimMic");
    if (!startBtn && !micBtn) return;

    // Visual hierarchy: Start Live Video & Talk to Doctor highlighted; End Call secondary
    if (endBtn) {
      endBtn.style.opacity = "0.85";
      endBtn.style.fontWeight = "600";
    }
    if (micBtn) {
      micBtn.style.boxShadow = "0 4px 14px rgba(37, 99, 235, 0.28)";
    }

    // Bind student-mode reset when closing or ending call
    if (endBtn && !endBtn.dataset.rxhBound) {
      endBtn.dataset.rxhBound = "1";
      endBtn.addEventListener("click", () => {
        if (hubState.mode === "student") {
          hubState.tablets = [];
          hubState.collisions = [];
          renderHubUI();
        }
      });
    }

    // Add optional Video collapse toggle + Photo Capture shortcut inside Simli drawer once
    const drawer = (startBtn || micBtn).closest("div[id], section") || (startBtn || micBtn).parentElement;
    if (drawer && !drawer.querySelector("#rxhSimliOptBar")) {
      const bar = document.createElement("div");
      bar.id = "rxhSimliOptBar";
      bar.className = "rxh-simli-opt-bar";

      const photoShortcut = document.createElement("button");
      photoShortcut.type = "button";
      photoShortcut.className = "rxh-simli-photo-btn";
      photoShortcut.textContent = `${t("takePhoto")} / ${t("uploadPhoto")}`;
      photoShortcut.addEventListener("click", () => triggerPhotoCapture());

      const vidToggle = document.createElement("button");
      vidToggle.type = "button";
      vidToggle.id = "rxhVidToggleBtn";
      vidToggle.className = "rxh-simli-vidtoggle";
      vidToggle.textContent = hubState.videoCollapsed ? t("toggleVidShow") : t("toggleVidHide");
      vidToggle.addEventListener("click", () => {
        hubState.videoCollapsed = !hubState.videoCollapsed;
        drawer.classList.toggle("rxh-simli-video-collapsed", hubState.videoCollapsed);
        vidToggle.textContent = hubState.videoCollapsed ? t("toggleVidShow") : t("toggleVidHide");
      });

      bar.append(photoShortcut, vidToggle);
      (startBtn || micBtn).parentElement?.appendChild(bar);
    }
  }

  function triggerPhotoCapture() {
    const camBtn = document.getElementById("openCameraBtn");
    const dropZone = document.getElementById("dropZone");
    if (camBtn) {
      camBtn.click();
      setTimeout(() => {
        const panel = document.getElementById("cameraPanel");
        (panel && !panel.classList.contains("hidden") ? panel : dropZone)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 120);
    } else {
      document.getElementById("fileInput")?.click();
    }
  }

  function triggerPhotoUpload() {
    const fileInput = document.getElementById("fileInput");
    if (fileInput) {
      fileInput.click();
    }
  }

  function triggerEndOrStop() {
    const endBtn = document.getElementById("rxuSimEnd");
    if (endBtn && !endBtn.disabled) {
      try { endBtn.click(); } catch (_) {}
    }
    const stopBtns = ["stopGlobalAudioBtn", "stopAloudBtn"];
    stopBtns.forEach((id) => {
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
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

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
          <div class="rxh-cta-box rxh-cta-photo">
            <div class="rxh-cta-head">
              <span id="rxhPhotoTitle" class="rxh-cta-label"></span>
              <span id="rxhPhotoTag" class="rxh-cta-tag"></span>
            </div>
            <p id="rxhPhotoDesc" class="rxh-cta-desc"></p>
            <div class="rxh-cta-btns">
              <button id="rxhTakePhotoBtn" type="button" class="rxh-btn-hero rxh-btn-photo-main"></button>
              <button id="rxhUploadPhotoBtn" type="button" class="rxh-btn-hero rxh-btn-upload-alt"></button>
            </div>
          </div>

          <div class="rxh-cta-box rxh-cta-doctor">
            <div class="rxh-cta-head">
              <span id="rxhDoctorTitle" class="rxh-cta-label"></span>
              <span id="rxhDoctorTag" class="rxh-cta-tag"></span>
            </div>
            <p id="rxhDoctorDesc" class="rxh-cta-desc"></p>
            <div class="rxh-cta-btns">
              <button id="rxhTalkDocBtn" type="button" class="rxh-btn-hero rxh-btn-doctor-main"></button>
              <button id="rxhStartVideoBtn" type="button" class="rxh-btn-hero rxh-btn-video-opt"></button>
            </div>
          </div>
        </div>

        <div class="rxh-secondary-row">
          <div class="rxh-sec-group">
            <button id="rxhSpeakMedsBtn" type="button" class="rxh-btn-sec"></button>
            <button id="rxhHearGuideBtn" type="button" class="rxh-btn-sec"></button>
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
          <div id="rxhChips" class="rxh-chips"></div>
          <form id="rxhAddForm" class="rxh-add-row">
            <input id="rxhAddInput" class="rxh-add-input" type="text" autocomplete="off" />
            <button id="rxhAddBtn" type="submit" class="rxh-add-btn"></button>
            <button id="rxhResetBtn" type="button" class="rxh-reset-btn"></button>
          </form>
        </div>
      </aside>
    `;

    // Place right below #rxuBar if already mounted, else at very top of <main>
    const rxuBar = document.getElementById("rxuBar");
    if (rxuBar && rxuBar.parentElement === mainEl) {
      rxuBar.insertAdjacentElement("afterend", hub);
    } else {
      mainEl.prepend(hub);
    }

    // Wire Primary & Secondary Actions
    document.getElementById("rxhTakePhotoBtn").addEventListener("click", triggerPhotoCapture);
    document.getElementById("rxhUploadPhotoBtn").addEventListener("click", triggerPhotoUpload);
    document.getElementById("rxhTalkDocBtn").addEventListener("click", () => openDoctorDrawer({ startVideo: false }));
    document.getElementById("rxhStartVideoBtn").addEventListener("click", () => openDoctorDrawer({ startVideo: true }));
    document.getElementById("rxhSpeakMedsBtn").addEventListener("click", () => {
      const vBtn = document.getElementById("voiceInputBtn");
      if (vBtn) {
        vBtn.scrollIntoView({ behavior: "smooth", block: "center" });
        vBtn.click();
      }
    });
    document.getElementById("rxhHearGuideBtn").addEventListener("click", () => {
      document.getElementById("hearGuideBtn")?.click();
    });
    document.getElementById("rxhEndBtn").addEventListener("click", triggerEndOrStop);

    // Wire Mode Toggle
    document.getElementById("rxhModeUser").addEventListener("click", () => switchMode("user"));
    document.getElementById("rxhModeStudent").addEventListener("click", () => switchMode("student"));

    // Wire Quick Tablet Add & Reset
    document.getElementById("rxhAddForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const inp = document.getElementById("rxhAddInput");
      const raw = (inp.value || "").trim();
      if (!raw) return;
      const parts = raw.split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
      inp.value = "";
      if (hubState.mode === "student") {
        // In student mode, add to current active test session without caching to disk
        const existingNames = hubState.tablets.map((x) => x.name);
        await syncStageTablets({ tablets: [...existingNames, ...parts], source: "student-input", reset: true });
      } else {
        await syncStageTablets({ tablets: parts, source: "user-input", reset: false });
      }
    });
    document.getElementById("rxhResetBtn").addEventListener("click", resetStage);

    // Initialize Three.js Canvas
    const canvasWrap = document.getElementById("rxhCanvasWrap");
    const hintNode = canvasWrap.querySelector(".rxh-canvas-hint");
    initStage3D(canvasWrap);
    if (hintNode) canvasWrap.appendChild(hintNode);

    renderHubUI();
    loadUserCacheFromServer();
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

    setText("rxhPhotoTitle", t("photoCardTitle"));
    setText("rxhPhotoTag", t("photoTag"));
    setText("rxhPhotoDesc", t("photoDesc"));
    setText("rxhTakePhotoBtn", t("takePhoto"));
    setText("rxhUploadPhotoBtn", t("uploadPhoto"));

    setText("rxhDoctorTitle", t("doctorCardTitle"));
    setText("rxhDoctorTag", t("doctorTag"));
    setText("rxhDoctorDesc", t("doctorDesc"));
    setText("rxhTalkDocBtn", t("talkDoctor"));
    setText("rxhStartVideoBtn", t("startVideo"));

    setText("rxhSpeakMedsBtn", t("speakMeds"));
    setText("rxhHearGuideBtn", t("hearGuide"));
    setText("rxhEndBtn", t("endCall"));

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
    setText("rxhResetBtn", t("resetBtn"));

    // Alert strip (User mode collisions only)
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

    // Dynamic N tablet chips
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
  // NON-DESTRUCTIVE FETCH HOOKS (Auto-sync Chat, Photo OCR, & Registration)
  // ===========================================================================
  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = typeof input === "string" ? input : input?.url || "";
    const resp = await origFetch(input, init);

    try {
      // 1. Live AI Doctor Q&A -> Merge in User Mode | Reset per chat in Student Mode
      if (url.includes("/api/doctor/ask") && resp.ok) {
        let reqBody = {};
        if (init && typeof init.body === "string") {
          try { reqBody = JSON.parse(init.body); } catch (_) {}
        }
        const clone = resp.clone();
        clone.json().then((data) => {
          if (!data || data.on_topic === false) return;
          const qText = (reqBody.question || "").trim();
          const lastBrand = (data.last_brand || "").trim();
          const tabs = lastBrand ? [lastBrand] : [];
          if (qText || tabs.length) {
            syncStageTablets({
              tablets: tabs,
              text: qText,
              source: "doctor-chat",
              reset: hubState.mode === "student",
            });
          }
        }).catch(() => {});
      }

      // 2. Prescription Photo OCR / Full Safety Check -> Sync extracted medicines onto 3D stage
      if (
        (url.includes("/api/extract-prescription") ||
          url.includes("/api/analyze-prescription-image") ||
          url.includes("/api/analyze-and-explain")) &&
        resp.ok
      ) {
        const clone = resp.clone();
        clone.json().then((data) => {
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
              source: "prescription-check",
              reset: hubState.mode === "student",
            });
          }
        }).catch(() => {});
      }

      // 3. Community Registration -> Immediately personalize hologram & load/create user cache
      if (url.includes("/api/community/register") && resp.ok) {
        setTimeout(() => {
          const prevKey = hubState.identity.userKey;
          hubState.identity = getActiveIdentity();
          if (hubState.mode === "user" && hubState.identity.userKey !== prevKey) {
            // Carry over any tablets already on stage into the newly registered personal cache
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

  // Sync language changes cleanly
  document.getElementById("languageSelect")?.addEventListener("change", () => {
    renderHubUI();
    const vt = document.getElementById("rxhVidToggleBtn");
    if (vt) vt.textContent = hubState.videoCollapsed ? t("toggleVidShow") : t("toggleVidHide");
  });

  // Sync if user registers/logs in from another tab or modal
  window.addEventListener("storage", (e) => {
    if (e.key === "rx_comm_user" || e.key === "rx_safety_last_patient_id_v1") {
      loadUserCacheFromServer();
    }
  });

  // Boot safely after persona-game.js & community-widget.js mount
  function boot() {
    mountHub();
    // Ensure hub sits right under #rxuBar if persona-game.js mounted slightly later
    setTimeout(() => {
      const hub = document.getElementById("rxHubRoot");
      const rxuBar = document.getElementById("rxuBar");
      const mainEl = document.querySelector("main.container") || document.querySelector("main");
      if (hub && rxuBar && mainEl && rxuBar.parentElement === mainEl) {
        rxuBar.insertAdjacentElement("afterend", hub);
      }
      enhanceSimliDrawerControls();
    }, 450);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
