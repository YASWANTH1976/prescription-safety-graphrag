const LANG_LOCALE = {
  en: "en-IN",
  hi: "hi-IN",
  te: "te-IN",
  ta: "ta-IN",
};

const STORAGE_KEYS = {
  history: "rx_safety_recent_checks_v1",
  localCabinet: "rx_safety_local_cabinet_v1",
  largeText: "rx_safety_large_text_v1",
  autoVoice: "rx_safety_auto_voice_v1",
  language: "rx_safety_language_v1",
  lastPatientId: "rx_safety_last_patient_id_v1",
};

// Cross-standard chemical synonym map (RxNorm <-> DDInter 2.0 naming)
const CANONICAL_EQUIVALENTS = {
  aspirin: "aspirin",
  "acetylsalicylic acid": "aspirin",
  acetaminophen: "acetaminophen",
  paracetamol: "acetaminophen",
  salbutamol: "albuterol",
  albuterol: "albuterol",
  adrenaline: "epinephrine",
  epinephrine: "epinephrine",
};

function canonicalDrugKey(name) {
  const k = String(name || "").trim().toLowerCase();
  return CANONICAL_EQUIVALENTS[k] || k;
}

// Multilingual deterministic keyword matcher so non-literate users can SPEAK their allergies/conditions
const PROFILE_VOICE_KEYWORDS = [
  {
    group: "allergy",
    value: "aspirin_nsaid",
    labelKey: "allergyAspirin",
    words: ["aspirin", "nsaid", "ecosprin", "disprin", "ibuprofen", "brufen", "painkiller", "एस्पिरिन", "इकोस्प्रिन", "आइबुप्रोफेन", "ఆస్పిరిన్", "ఎకోస్ప్రిన్", "ஆஸ்பிரின்"],
  },
  {
    group: "allergy",
    value: "penicillin",
    labelKey: "allergyPenicillin",
    words: ["penicillin", "amoxicillin", "augmentin", "पेनिसिलिन", "పెన్సిలిన్", "பெனிசிலின்"],
  },
  {
    group: "allergy",
    value: "sulfa",
    labelKey: "allergySulfa",
    words: ["sulfa", "सल्फा", "సల్ఫా", "சல்ஃபா", "சல்பா"],
  },
  {
    group: "allergy",
    value: "acetaminophen",
    labelKey: "allergyParacetamol",
    words: ["paracetamol", "acetaminophen", "dolo", "crocin", "पैरासिटामोल", "पारासिटामोल", "डोलो", "పారాసెటమాల్", "డోలో", "பாராசிட்டமால்", "டோலோ"],
  },
  {
    group: "condition",
    value: "pregnancy",
    labelKey: "condPregnancy",
    words: ["pregnant", "pregnancy", "garbh", "गर्भ", "गर्भावस्था", "प्रेग्नेंट", "గర్భం", "గర్భధారణ", "గర్భవతి", "ప్రెగ్నెంట్", "கர்ப்பம்", "கர்ப்பிணி", "பிரக்னன்ட்"],
  },
  {
    group: "condition",
    value: "gi_ulcer_bleed",
    labelKey: "condUlcer",
    words: ["ulcer", "bleeding", "bleed", "stomach", "gastric", "अल्सर", "पेट", "रक्तस्राव", "खून", "అల్సర్", "కడుపు", "రక్తస్రావం", "పుండు", "வயிற்று", "புண்", "அல்சர்", "இரத்தக்கசிவு"],
  },
  {
    group: "condition",
    value: "kidney_disease",
    labelKey: "condKidney",
    words: ["kidney", "renal", "dialysis", "किडनी", "गुर्दे", "గుర్దా", "కిడ్నీ", "మూత్రపిండ", "சிறுநீரகம்", "சிறுநீரக", "கிட்னி"],
  },
  {
    group: "condition",
    value: "liver_disease",
    labelKey: "condLiver",
    words: ["liver", "jaundice", "cirrhosis", "लिवर", "जिगर", "पीलिया", "కాలేయం", "కాలేయ", "లివర్", "కామెర్లు", "கல்லீரல்", "லிவர்", "மஞ்சள் காமாலை"],
  },
  {
    group: "condition",
    value: "asthma",
    labelKey: "condAsthma",
    words: ["asthma", "breathing", "wheezing", "inhaler", "अस्थमा", "दमा", "सांस", "ఆస్తమా", "ఉబ్బసం", "శ్వాస", "ஆஸ்துமா", "மூச்சு", "இளைப்பு"],
  },
];

const UI_TRANSLATIONS = {
  en: {
    appTitle: "Prescription Safety Check",
    appSubtitle: "Check medicine conflicts, duplicate salts, and daily pill timing in your language",
    langLabel: "Choose Language",
    autoVoiceOff: "🔊 Auto-Voice: OFF",
    autoVoiceOn: "🔊 Auto-Voice: ON",
    largeTextBtn: "A+ Large Text",
    normalTextBtn: "A- Normal Text",
    hearGuideBtn: "Tap Here to Hear Instructions",
    guideSpeech: "Welcome. Step 1: Take a photo of your prescription or medicine strip using the camera button, or tap the microphone to speak medicine names. Step 2: If you have allergies or health conditions like ulcer, kidney disease, pregnancy, or asthma, tap Speak Health Info. Step 3: Tap Verify Safety to hear all warnings aloud. No login or PIN is needed on your own phone.",
    dailyCabinetTitle: "My Ongoing Daily Medicines",
    dailyCabinetSubtitle: "Checked automatically against every new prescription — no login or PIN needed on this phone.",
    localModeBadge: "📱 Saved on This Phone",
    cloudDrawerSummary: "🪪 Optional: Sync Across Phones / Pharmacy Patient ID & QR Card",
    patientSubtitle: "Create a pseudonymous Patient ID (no name or phone stored) to carry your medicine list via QR card or WhatsApp Magic Link.",
    patientIdPlaceholder: "Patient ID (e.g. RX-4829-K)",
    pinPlaceholder: "4-digit PIN",
    choosePinPlaceholder: "Choose 4–6 digit PIN",
    loadPatientBtn: "Load Profile",
    newPatientBtn: "Create New Patient ID",
    confirmCreateBtn: "Generate My Patient ID",
    consentText: "I understand only a random Patient ID, language, allergies, health conditions, and medicine list are stored (no name or phone number), and I can delete this profile anytime.",
    noOngoingMeds: "No daily medicines saved yet. After checking a prescription below, just tap 👍 Yes to remember your daily tablets automatically.",
    markStoppedBtn: "Mark Stopped",
    saveNewMedsBtn: "Save Step 2 Meds to Ongoing",
    syncProfileBtn: "Save Allergies & Language",
    showQrCardBtn: "Show QR Card",
    whatsappMagicBtn: "Send 1-Tap WhatsApp Link",
    qrCardNote: "Scan this QR card at any pharmacy or tap the WhatsApp link to open your ongoing medicines in 1 second — no typing or PIN memorization needed.",
    printQrBtn: "Print Wallet QR Card",
    stoppedMedsSummary: "Completed / Stopped Medicines History",
    copyCardBtn: "Copy Patient ID Card",
    lockProfileBtn: "Lock / Switch ID",
    deleteProfileBtn: "Delete Profile Permanently",
    patientCreatedMsg: "Created Patient ID {id}. You can now tap 'Send 1-Tap WhatsApp Link' or 'Show QR Card' so you never have to type it!",
    patientLoadedMsg: "Loaded Patient ID {id} with {n} ongoing active medicine(s).",
    magicLinkLoadedMsg: "Opened Patient ID {id} automatically from Magic Link ({n} ongoing medicines).",
    patientSyncedMsg: "Saved ongoing medicines and profile to Patient ID {id}.",
    patientStoppedMsg: "Marked medicine as stopped.",
    patientDeletedMsg: "Patient ID {id} and all saved medicines were permanently deleted.",
    patientCardCopied: "Patient ID card text copied (PIN is kept private and not copied).",
    confirmDeletePrompt: "Permanently delete Patient ID {id} and all saved medications? This cannot be undone.",
    saveDailyQuestion: "Are you going to take these medicines every day?",
    saveDailyHearBtn: "Hear Question",
    saveDailySpeech: "Are you going to take these new medicines every day? Tap the green thumbs up button for yes, or gray thumbs down for no.",
    saveDailyYes: "Yes, Save as Daily Medicine",
    saveDailyNo: "No, Just Checking",
    savedDailyConfirm: "Saved to your daily medicines! Future prescriptions will automatically check against them.",
    crossAlertTitle: "Cross-Prescription Conflict (New vs. Ongoing Medicines)",
    crossAlertSubtitle: "Today's new prescription conflicts with medicine(s) already saved in your ongoing daily cabinet:",
    crossInterDesc: "NEW medicine ({newM}) conflicts with your ONGOING medicine ({oldM}). Consult your doctor or pharmacist before starting it.",
    crossDupDesc: "NEW medicine ({newM}) has the exact same active salt ({ing}) as your ONGOING medicine ({oldM}) — risk of double dosing.",
    crossBadge: "New vs Ongoing",
    recentTitle: "Recent Checks (Saved on This Device)",
    clearHistoryBtn: "Clear History",
    step1Badge: "Step 1",
    step1Title: "Capture, Upload, or Enter Medicines",
    photoTitle: "Prescription Photo / Medicine Strip",
    dropTitle: "Drop an image here, upload a file, or snap with your camera",
    dropHint: "Supports JPEG, PNG, WEBP up to 10 MB",
    uploadBtn: "Upload Image",
    cameraBtn: "Take Photo (Camera)",
    captureBtn: "Capture & Extract",
    cancelCameraBtn: "Cancel Camera",
    reExtractBtn: "Re-run OCR",
    manualTitle: "Manual Typing & Voice Input",
    manualHint: "Type medicine names (separated by commas) or speak them aloud.",
    manualPlaceholder: "e.g. Ecosprin 75, Warfarin, Dolo 650",
    addBtn: "Add",
    dictateBtn: "Speak Medicines",
    stopListeningBtn: "Stop Listening...",
    sampleBtn: "Load Sample Prescription",
    step2Badge: "Step 2",
    step2Title: "Review Medicines & Personal Health Info",
    step2Hint: "Click any medicine to fix typos or set timing (Morning/Night/SOS). Verify yellow chips before checking.",
    emptyChips: "No new medicines added yet. Upload a photo, speak, or type above.",
    profileTitle: "Optional: Allergies & Health Conditions",
    profileHint: "Tap options below, or tap the microphone to speak your health conditions aloud",
    hearOptionsBtn: "Hear Options",
    speakProfileBtn: "Speak Health Info",
    stopProfileBtn: "Stop Listening...",
    profileOptionsSpeech: "You can say any of these conditions aloud: Aspirin allergy, Penicillin allergy, Sulfa allergy, Paracetamol allergy, Pregnancy, Stomach Ulcer or Bleeding, Kidney Disease, Liver Disease, or Asthma.",
    profileListening: "Listening... Say your allergies or conditions (e.g. stomach ulcer, asthma, kidney disease).",
    profileMatchedPrefix: "Marked:",
    profileNoMatch: "No matching allergy or condition heard. Try saying ulcer, kidney, liver, asthma, pregnancy, or penicillin.",
    allergiesLabel: "Known Drug Allergies",
    conditionsLabel: "Health Conditions",
    allergyAspirin: "Aspirin / NSAID",
    allergyPenicillin: "Penicillin",
    allergySulfa: "Sulfa Drugs",
    allergyParacetamol: "Paracetamol",
    condPregnancy: "Pregnancy",
    condUlcer: "Stomach Ulcer / GI Bleed",
    condKidney: "Kidney Disease",
    condLiver: "Liver Disease",
    condAsthma: "Asthma",
    clearBtn: "Clear List",
    verifyBtn: "Verify Safety",
    checkingBtn: "Checking Safety...",
    readAloudBtn: "Listen / Read Aloud",
    generatingVoiceBtn: "Generating Voice...",
    stopAudioBtn: "Stop Audio",
    patientAlertsTitle: "Personal Allergy & Health Condition Alerts",
    interactionsTitle: "Drug-Drug Interaction Alerts",
    duplicatesTitle: "Duplicate Active Ingredients",
    redFlagTitle: "When to Seek Urgent Medical Help",
    redFlagSubtitle: "If you notice any of these danger signs while taking these medicines, contact a doctor or emergency care immediately:",
    scheduleTitle: "Daily Pill Schedule & Food Guidance",
    scheduleHint: "Simple daily timetable with practical food reminders.",
    exportIcsBtn: "Save Pill Reminders (.ics)",
    slotMorning: "Morning",
    slotAfternoon: "Afternoon",
    slotNight: "Night",
    slotAsNeeded: "As Needed (SOS)",
    slotConfirm: "Confirm Timing with Doctor",
    freqPlaceholder: "Timing...",
    freq100: "1-0-0 (Morning)",
    freq101: "1-0-1 (Morn + Night)",
    freq111: "1-1-1 (3x / Day)",
    freq001: "0-0-1 (Night)",
    freqSOS: "SOS (As Needed)",
    questionsTitle: "Questions to Ask Your Doctor or Pharmacist",
    handoffTitle: "Doctor & Pharmacist Handoff Summary",
    handoffSubtitle: "Standard English clinical format for doctors and pharmacists",
    copyHandoffBtn: "Copy Summary",
    whatsappBtn: "Share on WhatsApp",
    printBtn: "Print / Save PDF",
    downloadJsonBtn: "Download JSON",
    copiedMsg: "Handoff summary copied to clipboard.",
    sourcesTitle: "Clinical Reference Details (For Doctor / Pharmacist)",
    rxnormSummary: "Active Ingredient Matching (NIH RxNorm)",
    ddinterSummary: "Interaction Database Matches (DDInter 2.0)",
    fdaSummary: "Official Drug Label Warnings (OpenFDA)",
    colInput: "Input Medicine",
    colIngredient: "Active Ingredient",
    colMatch: "Match",
    colDrugA: "Medicine A",
    colDrugB: "Medicine B",
    colSeverity: "Severity",
    unresolvedLabel: "Unresolved",
    noDdinter: "No DDInter 2.0 interaction records found for this set.",
    noFda: "No OpenFDA label snippets were needed or matched for this prescription.",
    fdaBoxed: "Boxed Warning",
    fdaInteractions: "Drug Interactions",
    fdaWarnings: "Warnings & Cautions",
    riskHIGH: "HIGH RISK — IMPORTANT ALERT",
    riskMODERATE: "MODERATE RISK — REVIEW ADVISED",
    riskLOW: "LOW RISK — MINOR INTERACTION",
    riskNONE_DETECTED: "NO INTERACTIONS DETECTED",
    sevMajor: "MAJOR",
    sevModerate: "MODERATE",
    sevMinor: "MINOR",
    sevHIGH: "HIGH",
    sevMODERATE: "MODERATE",
    metricMajor: "Major Conflicts",
    metricModerate: "Moderate Conflicts",
    metricDuplicates: "Duplicate Salts",
    metricProfileAlerts: "Personal Alerts",
    metricMatched: "Medicines Checked",
    fallbackHeadline: "Safety check completed for {n} medicine(s).",
    fallbackSummary: "Verified medicine safety alerts are shown below. (Detailed AI summary is temporarily busy; all clinical safety checks completed normally.)",
    fallbackInterMajor: "Major conflict between these two medicines. Consult your doctor or pharmacist before taking them together.",
    fallbackInterModerate: "Moderate conflict detected. Ask your doctor or pharmacist whether monitoring or timing adjustment is needed.",
    fallbackDup: "Multiple medicines contain the same active ingredient ({ing}), which can cause accidental overdose.",
    fallbackDisclaimer: "Medical Disclaimer: This tool is for informational support only and does not replace professional medical advice. Never stop prescribed medicines without consulting your doctor or pharmacist.",
    noInteractions: "No Major or Moderate drug-drug interactions found among matched medicines.",
    noDuplicates: "No duplicate active ingredients detected.",
    duplicateBadge: "Duplicate Salt",
    medicinesLabel: "Medicines",
    sourceLabel: "Source",
    manualReviewPrefix: "Pharmacist Verification Recommended:",
    voiceCheckTag: "Voice - Check",
    ocrCheckTag: "Review OCR",
    sampleLoaded: "Loaded 4 sample medicines with daily timing. Click Verify Safety below.",
    historyLoaded: "Loaded saved prescription from this device. Click Verify Safety below.",
    verifyingStatus: "Checking medicine interactions, duplicate salts, and personal safety rules...",
    ocrReadingStatus: "Reading prescription photo...",
    ocrDoneStatus: "Extracted {n} medicine(s). Please verify before checking.",
    ocrEmptyStatus: "No medicines detected. Try a clearer photo or type them manually.",
    ocrBusyStatus: "Photo reading is temporarily busy. Please try again or type the medicines.",
    cameraReadyStatus: "Hold the prescription steady in good lighting, then click Capture & Extract.",
    cameraErrorStatus: "Could not open camera. Please allow camera permission or upload an image instead.",
    voiceUnsupported: "Voice input requires Chrome or Edge browser.",
    listeningStatus: "Listening... Speak medicine names clearly.",
  },
  hi: {
    appTitle: "दवा सुरक्षा जांच",
    appSubtitle: "अपनी भाषा में दवाओं के टकराव, समान सॉल्ट और दवा लेने का समय जांचें",
    langLabel: "भाषा चुनें",
    autoVoiceOff: "🔊 ऑटो-आवाज़: बंद",
    autoVoiceOn: "🔊 ऑटो-आवाज़: चालू",
    largeTextBtn: "A+ बड़े अक्षर",
    normalTextBtn: "A- सामान्य अक्षर",
    hearGuideBtn: "इस्तेमाल करने का तरीका सुनें",
    guideSpeech: "नमस्ते। चरण 1: कैमरे से अपने प्रिस्क्रिप्शन या दवा की पट्टी की फोटो लें, या माइक बटन दबाकर दवाइयों के नाम बोलें। चरण 2: यदि आपको कोई एलर्जी, अल्सर, किडनी, लिवर, गर्भावस्था या अस्थमा की समस्या है, तो स्वास्थ्य जानकारी बोलें बटन दबाएँ। चरण 3: सुरक्षा जांचें दबाएँ और सभी चेतावनियाँ सुनें। अपने फ़ोन पर किसी लॉगिन या पिन की ज़रूरत नहीं है।",
    dailyCabinetTitle: "मेरी नियमित चल रही दवाइयाँ",
    dailyCabinetSubtitle: "हर नई दवा के साथ अपने-आप जांची जाती हैं — इस फ़ोन पर किसी लॉगिन या पिन की ज़रूरत नहीं।",
    localModeBadge: "📱 इस फ़ोन पर सुरक्षित",
    cloudDrawerSummary: "🪪 वैकल्पिक: दूसरे फ़ोन / फार्मेसी के लिए पेशेंट आईडी और QR कार्ड",
    patientSubtitle: "QR कार्ड या WhatsApp मैजिक लिंक से अपनी दवा सूची कहीं भी खोलने के लिए पेशेंट आईडी बनाएँ (कोई नाम या फ़ोन नंबर नहीं सहेजा जाता)।",
    patientIdPlaceholder: "पेशेंट आईडी (जैसे RX-4829-K)",
    pinPlaceholder: "4 अंकों का पिन",
    choosePinPlaceholder: "4–6 अंकों का पिन चुनें",
    loadPatientBtn: "प्रोफ़ाइल खोलें",
    newPatientBtn: "नई पेशेंट आईडी बनाएँ",
    confirmCreateBtn: "मेरी पेशेंट आईडी बनाएँ",
    consentText: "मैं समझता हूँ कि केवल एक रैंडम आईडी, भाषा, एलर्जी, स्वास्थ्य स्थितियाँ और दवा सूची सुरक्षित रखी जाती है (कोई नाम या फ़ोन नंबर नहीं), और मैं इसे कभी भी हटा सकता हूँ।",
    noOngoingMeds: "अभी कोई नियमित दवा सहेजी नहीं गई है। नीचे जांच के बाद बस 👍 हाँ दबाएँ ताकि आपकी रोज़ की दवाइयाँ याद रहें।",
    markStoppedBtn: "बंद करें",
    saveNewMedsBtn: "नई दवाइयाँ नियमित सूची में जोड़ें",
    syncProfileBtn: "एलर्जी और भाषा सहेजें",
    showQrCardBtn: "QR कार्ड दिखाएँ",
    whatsappMagicBtn: "1-टैप WhatsApp लिंक भेजें",
    qrCardNote: "किसी भी मेडिकल स्टोर पर यह QR कार्ड स्कैन करें या WhatsApp लिंक दबाएँ — बिना कुछ टाइप किए आपकी दवाइयाँ खुल जाएंगी।",
    printQrBtn: "QR कार्ड प्रिंट करें",
    stoppedMedsSummary: "पूरी हो चुकी / बंद की गई दवाइयाँ",
    copyCardBtn: "पेशेंट आईडी कार्ड कॉपी करें",
    lockProfileBtn: "लॉक / आईडी बदलें",
    deleteProfileBtn: "प्रोफ़ाइल स्थायी रूप से हटाएँ",
    patientCreatedMsg: "पेशेंट आईडी {id} बन गई! अब '1-टैप WhatsApp लिंक' भेजें या 'QR कार्ड' सेव करें ताकि कभी टाइप न करना पड़े।",
    patientLoadedMsg: "पेशेंट आईडी {id} खुल गई ({n} नियमित दवाइयाँ)।",
    magicLinkLoadedMsg: "मैजिक लिंक से पेशेंट आईडी {id} अपने-आप खुल गई ({n} नियमित दवाइयाँ)।",
    patientSyncedMsg: "पेशेंट आईडी {id} में नियमित दवाइयाँ और विवरण सुरक्षित हो गए।",
    patientStoppedMsg: "दवा बंद चिह्नित की गई।",
    patientDeletedMsg: "पेशेंट आईडी {id} और सभी सहेजी गई दवाइयाँ स्थायी रूप से हटा दी गईं।",
    patientCardCopied: "पेशेंट आईडी कार्ड कॉपी हो गया (पिन गोपनीय रखा गया है)।",
    confirmDeletePrompt: "क्या आप वाकई पेशेंट आईडी {id} और सभी सहेजी गई दवाइयाँ हटाना चाहते हैं?",
    saveDailyQuestion: "क्या आप ये दवाइयाँ रोज़ लेने वाले हैं?",
    saveDailyHearBtn: "सवाल सुनें",
    saveDailySpeech: "क्या आप ये नई दवाइयाँ रोज़ लेने वाले हैं? हाँ के लिए हरा अंगूठा दबाएँ, या नहीं के लिए दूसरा बटन दबाएँ।",
    saveDailyYes: "हाँ, रोज़ की दवा में सहेजें",
    saveDailyNo: "नहीं, केवल जांच कर रहे हैं",
    savedDailyConfirm: "आपकी रोज़ की दवाइयों में सहेज लिया गया! अगली बार नई दवा अपने-आप इनसे जांची जाएगी।",
    crossAlertTitle: "क्रॉस-प्रिस्क्रिप्शन टकराव (नई बनाम नियमित दवाइयाँ)",
    crossAlertSubtitle: "आज की नई दवा आपकी पहले से चल रही नियमित दवाइयों से टकरा रही है:",
    crossInterDesc: "नई दवा ({newM}) आपकी पहले से चल रही दवा ({oldM}) के साथ टकरा रही है। इसे शुरू करने से पहले डॉक्टर या फार्मासिस्ट से पूछें।",
    crossDupDesc: "नई दवा ({newM}) में वही सक्रिय तत्व ({ing}) है जो आपकी नियमित दवा ({oldM}) में है — अधिक खुराक का खतरा।",
    crossBadge: "नई बनाम नियमित",
    recentTitle: "पिछली जांच (केवल इस डिवाइस पर सुरक्षित)",
    clearHistoryBtn: "इतिहास हटाएँ",
    step1Badge: "चरण 1",
    step1Title: "दवाइयों की फोटो लें, अपलोड करें या लिखें",
    photoTitle: "प्रिस्क्रिप्शन फोटो / दवा की पट्टी",
    dropTitle: "यहाँ फोटो छोड़ें, फ़ाइल अपलोड करें, या कैमरे से फोटो लें",
    dropHint: "JPEG, PNG, WEBP (10 MB तक)",
    uploadBtn: "फोटो अपलोड करें",
    cameraBtn: "फोटो लें (कैमरा)",
    captureBtn: "फोटो खींचें और पढ़ें",
    cancelCameraBtn: "कैमरा बंद करें",
    reExtractBtn: "दोबारा पढ़ें",
    manualTitle: "टाइप करें या बोलकर दवाइयाँ जोड़ें",
    manualHint: "दवाइयों के नाम कॉमा से अलग करके लिखें या बोलकर दर्ज करें।",
    manualPlaceholder: "जैसे: Ecosprin 75, Warfarin, डोलो 650",
    addBtn: "जोड़ें",
    dictateBtn: "बोलकर दवाइयाँ जोड़ें",
    stopListeningBtn: "सुनना बंद करें...",
    sampleBtn: "नमूना प्रिस्क्रिप्शन लोड करें",
    step2Badge: "चरण 2",
    step2Title: "दवाइयाँ और व्यक्तिगत स्वास्थ्य जानकारी जांचें",
    step2Hint: "नाम या समय बदलने के लिए दवा पर क्लिक करें। पीले चिप्स की पहले जांच करें।",
    emptyChips: "अभी कोई नई दवा नहीं जोड़ी गई है। ऊपर से फोटो अपलोड करें, बोलें या टाइप करें।",
    profileTitle: "वैकल्पिक: एलर्जी और स्वास्थ्य स्थितियाँ",
    profileHint: "नीचे विकल्प चुनें या माइक दबाकर अपनी स्वास्थ्य समस्या बोलें",
    hearOptionsBtn: "विकल्प सुनें",
    speakProfileBtn: "स्वास्थ्य जानकारी बोलें",
    stopProfileBtn: "सुनना बंद करें...",
    profileOptionsSpeech: "आप इनमें से कोई भी समस्या बोल सकते हैं: एस्पिरिन एलर्जी, पेनिसिलिन एलर्जी, सल्फा एलर्जी, पैरासिटामोल एलर्जी, गर्भावस्था, पेट का अल्सर, किडनी रोग, लिवर रोग, या अस्थमा।",
    profileListening: "सुन रहा है... अपनी एलर्जी या बीमारी बोलें (जैसे: पेट का अल्सर, अस्थमा, किडनी रोग)।",
    profileMatchedPrefix: "चुना गया:",
    profileNoMatch: "कोई मेल खाती समस्या नहीं सुनी गई। फिर से बोलें जैसे अल्सर, किडनी, लिवर, अस्थमा या गर्भावस्था।",
    allergiesLabel: "दवा से एलर्जी",
    conditionsLabel: "स्वास्थ्य स्थितियाँ",
    allergyAspirin: "एस्पिरिन / NSAID",
    allergyPenicillin: "पेनिसिलिन",
    allergySulfa: "सल्फा दवाइयाँ",
    allergyParacetamol: "पैरासिटामोल",
    condPregnancy: "गर्भावस्था",
    condUlcer: "पेट का अल्सर / रक्तस्राव",
    condKidney: "किडनी रोग",
    condLiver: "लिवर रोग",
    condAsthma: "अस्थमा",
    clearBtn: "सूची साफ़ करें",
    verifyBtn: "सुरक्षा जांचें",
    checkingBtn: "जांच हो रही है...",
    readAloudBtn: "सुनें / बोलकर पढ़ें",
    generatingVoiceBtn: "आवाज़ बन रही है...",
    stopAudioBtn: "ऑडियो रोकें",
    patientAlertsTitle: "व्यक्तिगत एलर्जी और स्वास्थ्य चेतावनी",
    interactionsTitle: "दवाइयों के बीच टकराव (चेतावनी)",
    duplicatesTitle: "समान सक्रिय तत्व (डुप्लिकेट सॉल्ट)",
    redFlagTitle: "तुरंत डॉक्टर या आपातकालीन मदद कब लें",
    redFlagSubtitle: "यदि ये दवाइयाँ लेते समय इनमें से कोई भी लक्षण दिखे, तो तुरंत डॉक्टर से संपर्क करें:",
    scheduleTitle: "दैनिक दवा समय-सारिणी और भोजन सलाह",
    scheduleHint: "दवा लेने का सरल समय और भोजन संबंधी सलाह।",
    exportIcsBtn: "कैलेंडर रिमाइंडर सेव करें (.ics)",
    slotMorning: "सुबह",
    slotAfternoon: "दोपहर",
    slotNight: "रात",
    slotAsNeeded: "ज़रूरत पड़ने पर (SOS)",
    slotConfirm: "डॉक्टर से समय पूछें",
    freqPlaceholder: "समय...",
    freq100: "1-0-0 (सुबह)",
    freq101: "1-0-1 (सुबह + रात)",
    freq111: "1-1-1 (दिन में 3 बार)",
    freq001: "0-0-1 (रात)",
    freqSOS: "SOS (ज़रूरत पर)",
    questionsTitle: "अपने डॉक्टर या फार्मासिस्ट से पूछने के लिए सवाल",
    handoffTitle: "डॉक्टर / फार्मासिस्ट रिपोर्ट सारांश",
    handoffSubtitle: "डॉक्टर या फार्मासिस्ट को दिखाने के लिए मानक अंग्रेज़ी क्लिनिकल सारांश",
    copyHandoffBtn: "सारांश कॉपी करें",
    whatsappBtn: "WhatsApp पर भेजें",
    printBtn: "प्रिंट / PDF सेव करें",
    downloadJsonBtn: "JSON डाउनलोड",
    copiedMsg: "सारांश कॉपी हो गया।",
    sourcesTitle: "क्लिनिकल संदर्भ विवरण (डॉक्टर / फार्मासिस्ट के लिए)",
    rxnormSummary: "सक्रिय तत्व मिलान (NIH RxNorm)",
    ddinterSummary: "टकराव डेटाबेस मिलान (DDInter 2.0)",
    fdaSummary: "आधिकारिक दवा लेबल चेतावनी (OpenFDA)",
    colInput: "दर्ज दवा",
    colIngredient: "सक्रिय तत्व",
    colMatch: "मिलान",
    colDrugA: "दवा A",
    colDrugB: "दवा B",
    colSeverity: "गंभीरता",
    unresolvedLabel: "पहचान नहीं हुई",
    noDdinter: "इस सूची के लिए कोई DDInter 2.0 टकराव रिकॉर्ड नहीं मिला।",
    noFda: "इस प्रिस्क्रिप्शन के लिए कोई OpenFDA लेबल विवरण नहीं मिला।",
    fdaBoxed: "बॉक्स्ड चेतावनी",
    fdaInteractions: "दवा टकराव",
    fdaWarnings: "सावधानियाँ",
    riskHIGH: "उच्च जोखिम — महत्वपूर्ण चेतावनी",
    riskMODERATE: "मध्यम जोखिम — सावधानी आवश्यक",
    riskLOW: "कम जोखिम — हल्का टकराव",
    riskNONE_DETECTED: "कोई टकराव नहीं मिला",
    sevMajor: "गंभीर",
    sevModerate: "मध्यम",
    sevMinor: "हल्का",
    sevHIGH: "उच्च",
    sevMODERATE: "मध्यम",
    metricMajor: "गंभीर टकराव",
    metricModerate: "मध्यम टकराव",
    metricDuplicates: "डुप्लिकेट सॉल्ट",
    metricProfileAlerts: "व्यक्तिगत अलर्ट",
    metricMatched: "जांची गई दवाइयाँ",
    fallbackHeadline: "{n} दवाइयों की सुरक्षा जांच पूरी हो गई है।",
    fallbackSummary: "सत्यापित दवा सुरक्षा चेतावनियाँ नीचे दी गई हैं। (विस्तृत AI व्याख्या अभी व्यस्त है, लेकिन सभी सुरक्षा नियम पूरी तरह जांचे गए हैं।)",
    fallbackInterMajor: "इन दो दवाइयों के बीच गंभीर टकराव पाया गया है। इन्हें साथ लेने से पहले डॉक्टर या फार्मासिस्ट से ज़रूर पूछें।",
    fallbackInterModerate: "इन दवाइयों के बीच मध्यम टकराव है। डॉक्टर से खुराक या समय के बारे में सलाह लें।",
    fallbackDup: "एक से अधिक दवाइयों में एक ही सक्रिय तत्व ({ing}) है, जिससे अधिक खुराक का खतरा हो सकता है।",
    fallbackDisclaimer: "चिकित्सा अस्वीकरण: यह केवल जानकारी के लिए है। अपने डॉक्टर या फार्मासिस्ट से पूछे बिना कोई भी निर्धारित दवा बंद न करें।",
    noInteractions: "पहचानी गई दवाइयों में कोई गंभीर या मध्यम टकराव नहीं मिला।",
    noDuplicates: "कोई समान सक्रिय तत्व (डुप्लिकेट सॉल्ट) नहीं मिला।",
    duplicateBadge: "डुप्लिकेट सॉल्ट",
    medicinesLabel: "दवाइयाँ",
    sourceLabel: "स्रोत",
    manualReviewPrefix: "फार्मासिस्ट से जांच की सलाह:",
    voiceCheckTag: "आवाज़ - जांचें",
    ocrCheckTag: "OCR जांचें",
    sampleLoaded: "4 नमूना दवाइयाँ लोड हो गई हैं। नीचे 'सुरक्षा जांचें' दबाएँ।",
    historyLoaded: "इस डिवाइस से सुरक्षित सूची लोड हो गई। नीचे 'सुरक्षा जांचें' दबाएँ।",
    verifyingStatus: "दवाओं के टकराव, समान सॉल्ट और व्यक्तिगत सुरक्षा नियमों की जांच हो रही है...",
    ocrReadingStatus: "प्रिस्क्रिप्शन फोटो पढ़ी जा रही है...",
    ocrDoneStatus: "{n} दवाइयाँ पहचानी गईं। कृपया जांच से पहले नाम मिला लें।",
    ocrEmptyStatus: "फोटो में दवाइयाँ स्पष्ट नहीं दिखीं। साफ़ फोटो लें या नाम टाइप करें।",
    ocrBusyStatus: "फोटो पढ़ने की सेवा अभी व्यस्त है। कृपया दोबारा प्रयास करें या दवा टाइप करें।",
    cameraReadyStatus: "अच्छी रोशनी में प्रिस्क्रिप्शन स्थिर रखें, फिर 'फोटो खींचें और पढ़ें' दबाएँ।",
    cameraErrorStatus: "कैमरा नहीं खुल सका। कृपया अनुमति दें या फोटो अपलोड करें।",
    voiceUnsupported: "आवाज़ इनपुट के लिए Chrome या Edge ब्राउज़र का उपयोग करें।",
    listeningStatus: "सुन रहा है... दवाइयों के नाम साफ़ बोलें।",
  },
  te: {
    appTitle: "మందుల భద్రతా తనిఖీ",
    appSubtitle: "మీ భాషలో మందుల పరస్పర చర్యలు, ఒకే రకమైన సాల్ట్‌లు మరియు రోజువారీ సమయాన్ని తనిఖీ చేయండి",
    langLabel: "భాషను ఎంచుకోండి",
    autoVoiceOff: "🔊 ఆటో-వాయిస్: ఆఫ్",
    autoVoiceOn: "🔊 ఆటో-వాయిస్: ఆన్",
    largeTextBtn: "A+ పెద్ద అక్షరాలు",
    normalTextBtn: "A- సాధారణ అక్షరాలు",
    hearGuideBtn: "ఎలా వాడాలో వినడానికి ఇక్కడ నొక్కండి",
    guideSpeech: "నమస్కారం. దశ 1: కెమెరా బటన్ నొక్కి మీ ప్రిస్క్రిప్షన్ లేదా మందుల స్ట్రిప్ ఫోటో తీయండి, లేదా మైక్ నొక్కి మందుల పేర్లు చెప్పండి. దశ 2: మీకు అలెర్జీ, కడుపు అల్సర్, కిడ్నీ, కాలేయం, గర్భధారణ లేదా ఆస్తమా ఉంటే ఆరోగ్య వివరాలు చెప్పండి బటన్ నొక్కండి. దశ 3: భద్రతను తనిఖీ చేయండి నొక్కి హెచ్చరికలను వినండి. మీ ఫోన్‌లో లాగిన్ లేదా పిన్ అవసరం లేదు.",
    dailyCabinetTitle: "నా రోజువారీ మందులు",
    dailyCabinetSubtitle: "ప్రతి కొత్త ప్రిస్క్రిప్షన్‌తో ఆటోమేటిక్‌గా తనిఖీ చేయబడతాయి — ఈ ఫోన్‌లో లాగిన్ లేదా పిన్ అవసరం లేదు.",
    localModeBadge: "📱 ఈ ఫోన్‌లో సేవ్ అయింది",
    cloudDrawerSummary: "🪪 ఐచ్ఛికం: ఇతర ఫోన్లు / ఫార్మసీ కోసం పేషెంట్ ఐడీ & QR కార్డ్",
    patientSubtitle: "QR కార్డ్ లేదా WhatsApp మ్యాజిక్ లింక్ ద్వారా ఎక్కడైనా మీ మందుల జాబితా తెరవడానికి పేషెంట్ ఐడీ సృష్టించండి (పేరు లేదా ఫోన్ నంబర్ నిల్వ చేయబడదు).",
    patientIdPlaceholder: "పేషెంట్ ఐడీ (ఉదా: RX-4829-K)",
    pinPlaceholder: "4-అంకెల పిన్",
    choosePinPlaceholder: "4–6 అంకెల పిన్ ఎంచుకోండి",
    loadPatientBtn: "ప్రొఫైల్ తెరవండి",
    newPatientBtn: "కొత్త పేషెంట్ ఐడీ సృష్టించండి",
    confirmCreateBtn: "నా పేషెంట్ ఐడీ రూపొందించండి",
    consentText: "కేవలం రాండమ్ పేషెంట్ ఐడీ, భాష, అలెర్జీలు, ఆరోగ్య పరిస్థితులు మరియు మందుల జాబితా మాత్రమే నిల్వ చేయబడతాయని (పేరు లేదా ఫోన్ నంబర్ కాదు), మరియు ఎప్పుడైనా తొలగించవచ్చని నేను అర్థం చేసుకున్నాను.",
    noOngoingMeds: "ఇంకా రోజువారీ మందులు సేవ్ చేయలేదు. కింద తనిఖీ చేసిన తర్వాత 👍 అవును నొక్కితే మీ రోజువారీ మందులు ఆటోమేటిక్‌గా గుర్తుంటాయి.",
    markStoppedBtn: "ఆపేశాను",
    saveNewMedsBtn: "కొత్త మందులను రోజువారీ జాబితాలో సేవ్ చేయండి",
    syncProfileBtn: "అలెర్జీలు & భాష సేవ్ చేయండి",
    showQrCardBtn: "QR కార్డ్ చూపించు",
    whatsappMagicBtn: "1-ట్యాప్ WhatsApp లింక్ పంపండి",
    qrCardNote: "ఏ ఫార్మసీలోనైనా ఈ QR కార్డ్ స్కాన్ చేయండి లేదా WhatsApp లింక్ నొక్కండి — టైప్ చేయకుండానే మీ మందులు 1 సెకనులో తెరుచుకుంటాయి.",
    printQrBtn: "QR కార్డ్ ప్రింట్ చేయండి",
    stoppedMedsSummary: "పూర్తయిన / ఆపేసిన మందుల చరిత్ర",
    copyCardBtn: "పేషెంట్ ఐడీ కార్డ్ కాపీ",
    lockProfileBtn: "లాక్ / ఐడీ మార్చండి",
    deleteProfileBtn: "ప్రొఫైల్ శాశ్వతంగా తొలగించు",
    patientCreatedMsg: "పేషెంట్ ఐడీ {id} సృష్టించబడింది! ఎప్పుడూ టైప్ చేయకుండా ఉండటానికి '1-ట్యాప్ WhatsApp లింక్' పంపండి లేదా 'QR కార్డ్' సేవ్ చేయండి.",
    patientLoadedMsg: "పేషెంట్ ఐడీ {id} లోడ్ అయింది ({n} రోజువారీ మందులు).",
    magicLinkLoadedMsg: "మ్యాజిక్ లింక్ ద్వారా పేషెంట్ ఐడీ {id} ఆటోమేటిక్‌గా తెరుచుకుంది ({n} రోజువారీ మందులు).",
    patientSyncedMsg: "పేషెంట్ ఐడీ {id} లో మందులు మరియు వివరాలు సేవ్ చేయబడ్డాయి.",
    patientStoppedMsg: "మందు ఆపేసినట్లు గుర్తించబడింది.",
    patientDeletedMsg: "పేషెంట్ ఐడీ {id} మరియు అన్ని మందుల వివరాలు శాశ్వతంగా తొలగించబడ్డాయి.",
    patientCardCopied: "పేషెంట్ ఐడీ కార్డ్ కాపీ చేయబడింది (పిన్ గోప్యంగా ఉంచబడింది).",
    confirmDeletePrompt: "పేషెంట్ ఐడీ {id} మరియు సేవ్ చేసిన అన్ని మందులను శాశ్వతంగా తొలగించాలా?",
    saveDailyQuestion: "మీరు ఈ మందులను ప్రతిరోజూ వేసుకుంటారా?",
    saveDailyHearBtn: "ప్రశ్న వినండి",
    saveDailySpeech: "మీరు ఈ కొత్త మందులను ప్రతిరోజూ వేసుకుంటారా? అవును అయితే ఆకుపచ్చ బటన్ నొక్కండి, లేదంటే బూడిద రంగు బటన్ నొక్కండి.",
    saveDailyYes: "అవును, రోజువారీ మందుగా సేవ్ చేయండి",
    saveDailyNo: "కాదు, కేవలం తనిఖీ మాత్రమే",
    savedDailyConfirm: "మీ రోజువారీ మందులలో సేవ్ చేయబడింది! భవిష్యత్తులో కొత్త మందులు ఆటోమేటిక్‌గా వీటితో తనిఖీ చేయబడతాయి.",
    crossAlertTitle: "క్రాస్-ప్రిస్క్రిప్షన్ హెచ్చరిక (కొత్త vs రోజువారీ మందులు)",
    crossAlertSubtitle: "ఈరోజు కొత్త మందు మీరు ఇప్పటికే వాడుతున్న రోజువారీ మందులతో ప్రమాదకరంగా కలుస్తోంది:",
    crossInterDesc: "కొత్త మందు ({newM}) మీరు ఇప్పటికే వాడుతున్న ({oldM}) మందుతో తీవ్రంగా పరస్పర చర్య జరుపుతోంది. వాడే ముందు డాక్టర్‌ను అడగండి.",
    crossDupDesc: "కొత్త మందు ({newM}) లో మరియు మీరు ఇప్పటికే వాడుతున్న ({oldM}) లో ఒకే పదార్థం ({ing}) ఉంది — మోతాదు ఎక్కువయ్యే ప్రమాదం.",
    crossBadge: "కొత్త vs రోజువారీ",
    recentTitle: "ఇటీవలి తనిఖీలు (ఈ పరికరంలో మాత్రమే భద్రపరచబడ్డాయి)",
    clearHistoryBtn: "చరిత్ర తొలగించు",
    step1Badge: "దశ 1",
    step1Title: "మందులను ఫోటో తీయండి, అప్‌లోడ్ చేయండి లేదా నమోదు చేయండి",
    photoTitle: "ప్రిస్క్రిప్షన్ ఫోటో / మందుల స్ట్రిప్",
    dropTitle: "ఇక్కడ ఫోటో వేయండి, ఫైల్ అప్‌లోడ్ చేయండి లేదా కెమెరాతో ఫోటో తీయండి",
    dropHint: "JPEG, PNG, WEBP (10 MB వరకు)",
    uploadBtn: "ఫోటో అప్‌లోడ్ చేయండి",
    cameraBtn: "ఫోటో తీయండి (కెమెరా)",
    captureBtn: "ఫోటో తీసి చదవండి",
    cancelCameraBtn: "కెమెరా మూసివేయండి",
    reExtractBtn: "మళ్లీ చదవండి",
    manualTitle: "టైప్ చేయండి లేదా మాటతో చెప్పండి",
    manualHint: "మందుల పేర్లను కామాతో వేరు చేసి టైప్ చేయండి లేదా బిగ్గరగా చెప్పండి.",
    manualPlaceholder: "ఉదా: Ecosprin 75, Warfarin, డోలో 650",
    addBtn: "జోడించు",
    dictateBtn: "మాటతో మందులు చెప్పండి",
    stopListeningBtn: "వినడం ఆపండి...",
    sampleBtn: "నమూనా ప్రిస్క్రిప్షన్ లోడ్ చేయండి",
    step2Badge: "దశ 2",
    step2Title: "మందులు & మీ ఆరోగ్య వివరాలను నిర్ధారించండి",
    step2Hint: "పేరు లేదా సమయం మార్చడానికి ఏదైనా మందుపై క్లిక్ చేయండి. పసుపు రంగులో ఉన్నవాటిని ముందుగా సరిచూసుకోండి.",
    emptyChips: "ఇంకా కొత్త మందులు జోడించలేదు. పైనుంచి ఫోటో అప్‌లోడ్ చేయండి, చెప్పండి లేదా టైప్ చేయండి.",
    profileTitle: "ఐచ్ఛికం: అలెర్జీలు & ఆరోగ్య పరిస్థితులు",
    profileHint: "కింది ఎంపికలను తాకండి లేదా మైక్ నొక్కి మీ ఆరోగ్య సమస్యలను మాటతో చెప్పండి",
    hearOptionsBtn: "ఎంపికలు వినండి",
    speakProfileBtn: "ఆరోగ్య వివరాలు చెప్పండి",
    stopProfileBtn: "వినడం ఆపండి...",
    profileOptionsSpeech: "మీరు ఈ సమస్యలను మాటతో చెప్పవచ్చు: ఆస్పిరిన్ అలెర్జీ, పెన్సిలిన్ అలెర్జీ, సల్ఫా అలెర్జీ, పారాసెటమాల్ అలెర్జీ, గర్భధారణ, కడుపు అల్సర్, కిడ్నీ వ్యాధి, కాలేయ వ్యాధి, లేదా ఆస్తమా.",
    profileListening: "వింటోంది... మీ అలెర్జీ లేదా ఆరోగ్య సమస్యను చెప్పండి (ఉదా: కడుపు అల్సర్, ఆస్తమా, కిడ్నీ వ్యాధి).",
    profileMatchedPrefix: "ఎంచుకున్నవి:",
    profileNoMatch: "సరిపోయే ఆరోగ్య సమస్య వినిపించలేదు. అల్సర్, కిడ్నీ, కాలేయం, ఆస్తమా లేదా గర్భధారణ అని చెప్పండి.",
    allergiesLabel: "మందుల అలెర్జీలు",
    conditionsLabel: "ఆరోగ్య పరిస్థితులు",
    allergyAspirin: "ఆస్పిరిన్ / NSAID",
    allergyPenicillin: "పెన్సిలిన్",
    allergySulfa: "సల్ఫా మందులు",
    allergyParacetamol: "పారాసెటమాల్",
    condPregnancy: "గర్భధారణ",
    condUlcer: "కడుపు అల్సర్ / రక్తస్రావం",
    condKidney: "కిడ్నీ వ్యాధి",
    condLiver: "కాలేయ వ్యాధి",
    condAsthma: "ఆస్తమా",
    clearBtn: "జాబితాను తొలగించు",
    verifyBtn: "భద్రతను తనిఖీ చేయండి",
    checkingBtn: "తనిఖీ జరుగుతోంది...",
    readAloudBtn: "వినండి / చదివి వినిపించు",
    generatingVoiceBtn: "వాయిస్ సిద్ధమవుతోంది...",
    stopAudioBtn: "ఆడియో ఆపండి",
    patientAlertsTitle: "వ్యక్తిగత అలెర్జీ & ఆరోగ్య పరిస్థితి హెచ్చరికలు",
    interactionsTitle: "మందుల పరస్పర చర్యల హెచ్చరికలు",
    duplicatesTitle: "ఒకే రకమైన క్రియాశీలక పదార్థాలు",
    redFlagTitle: "అత్యవసరంగా డాక్టర్‌ను ఎప్పుడు సంప్రదించాలి",
    redFlagSubtitle: "ఈ మందులు వాడుతున్నప్పుడు కింది ప్రమాద లక్షణాలు కనిపిస్తే వెంటనే డాక్టర్ లేదా ఆసుపత్రిని సంప్రదించండి:",
    scheduleTitle: "రోజువారీ మందుల సమయం & ఆహార సూచనలు",
    scheduleHint: "మందులు వేసుకునే సమయం మరియు ఆహార జాగ్రత్తలు.",
    exportIcsBtn: "క్యాలెండర్ రిమైండర్ సేవ్ (.ics)",
    slotMorning: "ఉదయం",
    slotAfternoon: "మధ్యాహ్నం",
    slotNight: "రాత్రి",
    slotAsNeeded: "అవసరమైనప్పుడు (SOS)",
    slotConfirm: "డాక్టర్‌తో సమయం నిర్ధారించండి",
    freqPlaceholder: "సమయం...",
    freq100: "1-0-0 (ఉదయం)",
    freq101: "1-0-1 (ఉదయం + రాత్రి)",
    freq111: "1-1-1 (రోజుకు 3 సార్లు)",
    freq001: "0-0-1 (రాత్రి)",
    freqSOS: "SOS (అవసరమైనప్పుడు)",
    questionsTitle: "మీ డాక్టర్ లేదా ఫార్మసిస్ట్‌ను అడగవలసిన ప్రశ్నలు",
    handoffTitle: "డాక్టర్ & ఫార్మసిస్ట్ సారాంశం",
    handoffSubtitle: "డాక్టర్ లేదా ఫార్మసిస్ట్‌కు చూపించడానికి ఆంగ్ల క్లినికల్ సారాంశం",
    copyHandoffBtn: "సారాంశం కాపీ చేయండి",
    whatsappBtn: "WhatsApp లో పంపండి",
    printBtn: "ప్రింట్ / PDF సేవ్",
    downloadJsonBtn: "JSON డౌన్‌లోడ్",
    copiedMsg: "సారాంశం కాపీ చేయబడింది.",
    sourcesTitle: "క్లినికల్ ఆధారాల వివరాలు (డాక్టర్ / ఫార్మసిస్ట్ కోసం)",
    rxnormSummary: "క్రియాశీలక పదార్థాల గుర్తింపు (NIH RxNorm)",
    ddinterSummary: "పరస్పర చర్యల డేటాబేస్ వివరాలు (DDInter 2.0)",
    fdaSummary: "అధికారిక మందుల హెచ్చరికలు (OpenFDA)",
    colInput: "నమోదు చేసిన మందు",
    colIngredient: "క్రియాశీలక పదార్థం",
    colMatch: "సరిపోలిక",
    colDrugA: "మందు A",
    colDrugB: "మందు B",
    colSeverity: "తీవ్రత",
    unresolvedLabel: "గుర్తించబడలేదు",
    noDdinter: "ఈ మందుల జాబితాకు DDInter 2.0 పరస్పర చర్యలు లేవు.",
    noFda: "ఈ ప్రిస్క్రిప్షన్‌కు OpenFDA లేబుల్ వివరాలు అవసరం లేదు.",
    fdaBoxed: "ముఖ్యమైన హెచ్చరిక",
    fdaInteractions: "మందుల పరస్పర చర్యలు",
    fdaWarnings: "జాగ్రత్తలు",
    riskHIGH: "అధిక ప్రమాదం — ముఖ్యమైన హెచ్చరిక",
    riskMODERATE: "మితమైన ప్రమాదం — జాగ్రత్త అవసరం",
    riskLOW: "తక్కువ ప్రమాదం — స్వల్ప పరస్పర చర్య",
    riskNONE_DETECTED: "పరస్పర చర్యలు ఏవీ లేవు",
    sevMajor: "తీవ్రమైనది",
    sevModerate: "మితమైనది",
    sevMinor: "స్వల్పం",
    sevHIGH: "అధికం",
    sevMODERATE: "మితమైనది",
    metricMajor: "తీవ్రమైనవి",
    metricModerate: "మితమైనవి",
    metricDuplicates: "ఒకే పదార్థాలు",
    metricProfileAlerts: "వ్యక్తిగత హెచ్చరికలు",
    metricMatched: "తనిఖీ చేసిన మందులు",
    fallbackHeadline: "{n} మందుల భద్రతా తనిఖీ పూర్తయింది.",
    fallbackSummary: "ధృవీకరించబడిన మందుల భద్రతా హెచ్చరికలు కింద ఉన్నాయి. (వివరణాత్మక AI సేవ తాత్కాలికంగా బిజీగా ఉంది; కానీ అన్ని భద్రతా తనిఖీలు సరిగ్గా పూర్తయ్యాయి.)",
    fallbackInterMajor: "ఈ రెండు మందుల మధ్య తీవ్రమైన పరస్పర చర్య ఉంది. వీటిని కలిపి వాడే ముందు మీ డాక్టర్ లేదా ఫార్మసిస్ట్‌ను తప్పకుండా సంప్రదించండి.",
    fallbackInterModerate: "ఈ మందుల మధ్య మితమైన పరస్పర చర్య గుర్తించబడింది. మోతాదు లేదా సమయ మార్పు కోసం డాక్టర్‌ను అడగండి.",
    fallbackDup: "రెండు లేదా అంతకంటే ఎక్కువ మందులలో ఒకే క్రియాశీలక పదార్థం ({ing}) ఉంది. కలిపి వాడితే మోతాదు ఎక్కువయ్యే ప్రమాదం ఉంది.",
    fallbackDisclaimer: "వైద్య గమనిక: ఇది సమాచారం కోసం మాత్రమే. మీ డాక్టర్ లేదా ఫార్మసిస్ట్‌ను సంప్రదించకుండా సూచించిన మందులను ఆపవద్దు.",
    noInteractions: "గుర్తించిన మందులలో తీవ్రమైన లేదా మితమైన పరస్పర చర్యలు ఏవీ లేవు.",
    noDuplicates: "ఒకే రకమైన క్రియాశీలక పదార్థాలు ఏవీ లేవు.",
    duplicateBadge: "ఒకే పదార్థం",
    medicinesLabel: "మందులు",
    sourceLabel: "ఆధారం",
    manualReviewPrefix: "ఫార్మసిస్ట్ తనిఖీ సూచించబడింది:",
    voiceCheckTag: "వాయిస్ - సరిచూడండి",
    ocrCheckTag: "OCR సరిచూడండి",
    sampleLoaded: "4 నమూనా మందులు లోడ్ అయ్యాయి. కింద 'భద్రతను తనిఖీ చేయండి' నొక్కండి.",
    historyLoaded: "సేవ్ చేసిన ప్రిస్క్రిప్షన్ లోడ్ అయింది. కింద 'భద్రతను తనిఖీ చేయండి' నొక్కండి.",
    verifyingStatus: "మందుల పరస్పర చర్యలు, ఒకే పదార్థాలు మరియు వ్యక్తిగత భద్రతా నియమాలను తనిఖీ చేస్తోంది...",
    ocrReadingStatus: "ప్రిస్క్రిప్షన్ ఫోటోను చదువుతోంది...",
    ocrDoneStatus: "{n} మందులు గుర్తించబడ్డాయి. దయచేసి తనిఖీకి ముందు సరిచూసుకోండి.",
    ocrEmptyStatus: "ఫోటోలో మందులు స్పష్టంగా కనిపించలేదు. స్పష్టమైన ఫోటో తీయండి లేదా టైప్ చేయండి.",
    ocrBusyStatus: "ఫోటో చదివే సేవ తాత్కాలికంగా బిజీగా ఉంది. మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.",
    cameraReadyStatus: "మంచి వెలుతురులో ప్రిస్క్రిప్షన్‌ను స్థిరంగా పట్టుకుని 'ఫోటో తీసి చదవండి' నొక్కండి.",
    cameraErrorStatus: "కెమెరా తెరవలేకపోయాము. దయచేసి అనుమతి ఇవ్వండి లేదా ఫోటో అప్‌లోడ్ చేయండి.",
    voiceUnsupported: "వాయిస్ ఇన్‌పుట్ కోసం Chrome లేదా Edge బ్రౌజర్ ఉపయోగించండి.",
    listeningStatus: "వింటోంది... మందుల పేర్లను స్పష్టంగా చెప్పండి.",
  },
  ta: {
    appTitle: "மருந்து பாதுகாப்பு சரிபார்ப்பு",
    appSubtitle: "உங்கள் மொழியில் மருந்து எதிர்வினைகள், ஒரே மூலப்பொருள் மற்றும் தினசரி நேரத்தைச் சரிபார்க்கவும்",
    langLabel: "மொழியைத் தேர்ந்தெடுக்கவும்",
    autoVoiceOff: "🔊 தானியங்கி குரல்: ஆஃப்",
    autoVoiceOn: "🔊 தானியங்கி குரல்: ஆன்",
    largeTextBtn: "A+ பெரிய எழுத்து",
    normalTextBtn: "A- சாதாரண எழுத்து",
    hearGuideBtn: "பயன்படுத்தும் முறையைக் கேட்க இங்கே தட்டவும்",
    guideSpeech: "வணக்கம். படி 1: கேமரா பொத்தானை அழுத்தி மருந்துச்சீட்டைப் படம் எடுக்கவும், அல்லது மைக் அழுத்தி மருந்துப் பெயர்களைக் கூறவும். படி 2: ஒவ்வாமை, வயிற்றுப் புண், சிறுநீரகம், கல்லீரல், கர்ப்பம் அல்லது ஆஸ்துமா இருந்தால் உடல்நல விவரம் கூறு பொத்தானை அழுத்தவும். படி 3: பாதுகாப்பை சரிபார் என்பதை அழுத்தி எச்சரிக்கைகளைக் கேளுங்கள். உங்கள் தொலைபேசியில் உள்நுழைவு அல்லது PIN தேவையில்லை.",
    dailyCabinetTitle: "எனது தினசரி தொடர் மருந்துகள்",
    dailyCabinetSubtitle: "ஒவ்வொரு புதிய மருந்துச்சீட்டுடனும் தானாகச் சரிபார்க்கப்படும் — இந்தத் தொலைபேசியில் உள்நுழைவு அல்லது PIN தேவையில்லை.",
    localModeBadge: "📱 இந்தத் தொலைபேசியில் சேமிக்கப்பட்டது",
    cloudDrawerSummary: "🪪 விருப்பம்: பிற தொலைபேசி / மருந்தக நோயாளி ஐடி & QR அட்டை",
    patientSubtitle: "QR அட்டை அல்லது WhatsApp மேஜிக் இணைப்பு மூலம் உங்கள் மருந்துப் பட்டியலை எங்கும் திறக்க நோயாளி ஐடி உருவாக்கவும் (பெயர் அல்லது எண் சேமிக்கப்படாது).",
    patientIdPlaceholder: "நோயாளி ஐடி (எ.கா: RX-4829-K)",
    pinPlaceholder: "4-இலக்க PIN",
    choosePinPlaceholder: "4–6 இலக்க PIN தேர்வு",
    loadPatientBtn: "சுயவிவரத்தைத் திற",
    newPatientBtn: "புதிய நோயாளி ஐடி உருவாக்கு",
    confirmCreateBtn: "எனது நோயாளி ஐடி உருவாக்கு",
    consentText: "சீரற்ற நோயாளி ஐடி, மொழி, ஒவ்வாமை, உடல்நல நிலைகள் மற்றும் மருந்துப் பட்டியல் மட்டுமே சேமிக்கப்படும் (பெயர்/எண் இல்லை), எப்போது வேண்டுமானாலும் அழிக்கலாம் என்பதைப் புரிந்துகொள்கிறேன்.",
    noOngoingMeds: "இன்னும் தினசரி மருந்துகள் சேமிக்கப்படவில்லை. கீழே சரிபார்த்த பிறகு 👍 ஆம் என்பதை அழுத்தினால் உங்கள் தினசரி மருந்துகள் தானாக நினைவில் வைக்கப்படும்.",
    markStoppedBtn: "நிறுத்தப்பட்டது",
    saveNewMedsBtn: "புதிய மருந்துகளைத் தொடர் பட்டியலில் சேமி",
    syncProfileBtn: "ஒவ்வாமை & மொழியைச் சேமி",
    showQrCardBtn: "QR அட்டையைக் காட்டு",
    whatsappMagicBtn: "1-தட்டல் WhatsApp இணைப்பு",
    qrCardNote: "எந்த மருந்தகத்திலும் இந்த QR அட்டையை ஸ்கேன் செய்யுங்கள் அல்லது WhatsApp இணைப்பைத் தட்டுங்கள் — தட்டச்சு செய்யாமல் 1 வினாடியில் திறக்கும்.",
    printQrBtn: "QR அட்டையை அச்சிடு",
    stoppedMedsSummary: "நிறைவடைந்த / நிறுத்தப்பட்ட மருந்துகள்",
    copyCardBtn: "நோயாளி ஐடி அட்டை நகலெடு",
    lockProfileBtn: "பூட்டு / ஐடி மாற்று",
    deleteProfileBtn: "சுயவிவரத்தை நிரந்தரமாக அழி",
    patientCreatedMsg: "நோயாளி ஐடி {id} உருவாக்கப்பட்டது! தட்டச்சு செய்யாமல் இருக்க '1-தட்டல் WhatsApp இணைப்பு' அனுப்பவும் அல்லது 'QR அட்டை' சேமிக்கவும்.",
    patientLoadedMsg: "நோயாளி ஐடி {id} திறக்கப்பட்டது ({n} தொடர் மருந்துகள்).",
    magicLinkLoadedMsg: "மேஜிக் இணைப்பு மூலம் நோயாளி ஐடி {id} தானாகத் திறக்கப்பட்டது ({n} தொடர் மருந்துகள்).",
    patientSyncedMsg: "நோயாளி ஐடி {id} இல் தொடர் மருந்துகள் சேமிக்கப்பட்டன.",
    patientStoppedMsg: "மருந்து நிறுத்தப்பட்டதாகக் குறிக்கப்பட்டது.",
    patientDeletedMsg: "நோயாளி ஐடி {id} மற்றும் அனைத்து மருந்துத் தரவுகளும் நிரந்தரமாக அழிக்கப்பட்டன.",
    patientCardCopied: "நோயாளி ஐடி அட்டை நகலெடுக்கப்பட்டது (PIN சேர்க்கப்படவில்லை).",
    confirmDeletePrompt: "நோயாளி ஐடி {id} மற்றும் சேமிக்கப்பட்ட அனைத்து மருந்துகளையும் நிரந்தரமாக அழிக்கவா?",
    saveDailyQuestion: "இந்த மருந்துகளை தினமும் எடுக்கப் போகிறீர்களா?",
    saveDailyHearBtn: "கேள்வியைக் கேள்",
    saveDailySpeech: "இந்தப் புதிய மருந்துகளை தினமும் எடுக்கப் போகிறீர்களா? ஆம் என்றால் பச்சை பொத்தானை அழுத்தவும், இல்லை என்றால் சாம்பல் பொத்தானை அழுத்தவும்.",
    saveDailyYes: "ஆம், தினசரி மருந்தாகச் சேமி",
    saveDailyNo: "இல்லை, சரிபார்ப்பு மட்டும்",
    savedDailyConfirm: "உங்கள் தினசரி மருந்துகளில் சேமிக்கப்பட்டது! அடுத்த முறை புதிய மருந்துகள் தானாகச் சரிபார்க்கப்படும்.",
    crossAlertTitle: "மருந்துச்சீட்டுகளுக்கு இடையேயான எச்சரிக்கை (புதிய vs தொடர் மருந்துகள்)",
    crossAlertSubtitle: "இன்றைய புதிய மருந்து உங்கள் தொடர் தினசரி மருந்துப் பட்டியலுடன் முரண்படுகிறது:",
    crossInterDesc: "புதிய மருந்து ({newM}) உங்கள் தொடர் மருந்து ({oldM}) உடன் முரண்படுகிறது. எடுப்பதற்கு முன் மருத்துவரைக் கேளுங்கள்.",
    crossDupDesc: "புதிய மருந்து ({newM}) மற்றும் உங்கள் தொடர் மருந்து ({oldM}) இரண்டிலும் ஒரே மூலப்பொருள் ({ing}) உள்ளது.",
    crossBadge: "புதிய vs தொடர்",
    recentTitle: "சமீபத்திய சரிபார்ப்புகள் (இந்தச் சாதனத்தில் மட்டும்)",
    clearHistoryBtn: "வரலாற்றை அழி",
    step1Badge: "படி 1",
    step1Title: "மருந்துகளைப் படம் எடுக்கவும், பதிவேற்றவும் அல்லது உள்ளிடவும்",
    photoTitle: "மருந்துச்சீட்டு புகைப்படம் / மருந்து அட்டை",
    dropTitle: "படத்தை இங்கே போடவும், பதிவேற்றவும் அல்லது கேமராவில் படம் எடுக்கவும்",
    dropHint: "JPEG, PNG, WEBP (10 MB வரை)",
    uploadBtn: "படம் பதிவேற்று",
    cameraBtn: "படம் எடு (கேமரா)",
    captureBtn: "படம் எடுத்து படி",
    cancelCameraBtn: "கேமராவை மூடு",
    reExtractBtn: "மீண்டும் படி",
    manualTitle: "தட்டச்சு அல்லது குரல் உள்ளீடு",
    manualHint: "மருந்துப் பெயர்களை கமாவுடன் தட்டச்சு செய்யவும் அல்லது குரலில் கூறவும்.",
    manualPlaceholder: "எ.கா: Ecosprin 75, Warfarin, டோலோ 650",
    addBtn: "சேர்",
    dictateBtn: "குரலில் மருந்துகளைக் கூறு",
    stopListeningBtn: "கேட்பதை நிறுத்து...",
    sampleBtn: "மாதிரி மருந்துச்சீட்டு",
    step2Badge: "படி 2",
    step2Title: "மருந்துகள் & தனிப்பட்ட உடல்நல விவரங்கள்",
    step2Hint: "பெயர் அல்லது நேரத்தை மாற்ற கிளிக் செய்யவும். மஞ்சள் நிறத்தில் உள்ளவற்றைச் சரிபார்க்கவும்.",
    emptyChips: "இன்னும் புதிய மருந்துகள் சேர்க்கப்படவில்லை. மேலே படம் பதிவேற்றவும், கூறவும் அல்லது தட்டச்சு செய்யவும்.",
    profileTitle: "விருப்பம்: ஒவ்வாமைகள் & உடல்நல நிலைகள்",
    profileHint: "கீழே தேர்வு செய்யவும் அல்லது மைக் அழுத்தி உங்கள் உடல்நல நிலையைக் கூறவும்",
    hearOptionsBtn: "விருப்பங்களைக் கேள்",
    speakProfileBtn: "உடல்நல விவரம் கூறு",
    stopProfileBtn: "கேட்பதை நிறுத்து...",
    profileOptionsSpeech: "நீங்கள் இவற்றில் எதையும் குரலில் கூறலாம்: ஆஸ்பிரின் ஒவ்வாமை, பெனிசிலின் ஒவ்வாமை, சல்ஃபா ஒவ்வாமை, பாராசிட்டமால் ஒவ்வாமை, கர்ப்பம், வயிற்றுப் புண், சிறுநீரக நோய், கல்லீரல் நோய், அல்லது ஆஸ்துமா.",
    profileListening: "கேட்கிறது... உங்கள் ஒவ்வாமை அல்லது உடல்நல நிலையைக் கூறுங்கள் (எ.கா: வயிற்றுப் புண், ஆஸ்துமா, சிறுநீரகம்).",
    profileMatchedPrefix: "தேர்ந்தெடுக்கப்பட்டது:",
    profileNoMatch: "பொருத்தமான நிலை கேட்கப்படவில்லை. வயிற்றுப் புண், சிறுநீரகம், கல்லீரல், ஆஸ்துமா அல்லது கர்ப்பம் என்று கூறவும்.",
    allergiesLabel: "மருந்து ஒவ்வாமைகள்",
    conditionsLabel: "உடல்நல நிலைகள்",
    allergyAspirin: "ஆஸ்பிரின் / NSAID",
    allergyPenicillin: "பெனிசிலின்",
    allergySulfa: "சல்ஃபா மருந்துகள்",
    allergyParacetamol: "பாராசிட்டமால்",
    condPregnancy: "கர்ப்பம்",
    condUlcer: "வயிற்றுப் புண் / இரத்தக்கசிவு",
    condKidney: "சிறுநீரக நோய்",
    condLiver: "கல்லீரல் நோய்",
    condAsthma: "ஆஸ்துமா",
    clearBtn: "பட்டியலை அழி",
    verifyBtn: "பாதுகாப்பை சரிபார்",
    checkingBtn: "சரிபார்க்கிறது...",
    readAloudBtn: "கேள் / உரக்கப் படி",
    generatingVoiceBtn: "குரல் உருவாக்கப்படுகிறது...",
    stopAudioBtn: "ஒலியை நிறுத்து",
    patientAlertsTitle: "தனிப்பட்ட ஒவ்வாமை & உடல்நல எச்சரிக்கைகள்",
    interactionsTitle: "மருந்து எதிர்வினை எச்சரிக்கைகள்",
    duplicatesTitle: "ஒரே மூலப்பொருள் கொண்ட மருந்துகள்",
    redFlagTitle: "அவசர மருத்துவ உதவி எப்போது தேவை",
    redFlagSubtitle: "இந்த மருந்துகளை எடுக்கும்போது கீழ்க்கண்ட அறிகுறிகள் தோன்றினால் உடனடியாக மருத்துவரை அணுகவும்:",
    scheduleTitle: "தினசரி மருந்து அட்டவணை & உணவு வழிகாட்டி",
    scheduleHint: "எளிய தினசரி மருந்து நேர அட்டவணை.",
    exportIcsBtn: "நினைவூட்டல் சேமி (.ics)",
    slotMorning: "காலை",
    slotAfternoon: "மதியம்",
    slotNight: "இரவு",
    slotAsNeeded: "தேவைப்படும்போது (SOS)",
    slotConfirm: "மருத்துவரிடம் நேரம் கேட்கவும்",
    freqPlaceholder: "நேரம்...",
    freq100: "1-0-0 (காலை)",
    freq101: "1-0-1 (காலை + இரவு)",
    freq111: "1-1-1 (நாளுக்கு 3 முறை)",
    freq001: "0-0-1 (இரவு)",
    freqSOS: "SOS (தேவைப்படும்போது)",
    questionsTitle: "மருத்துவர் அல்லது மருந்தாளரிடம் கேட்க வேண்டிய கேள்விகள்",
    handoffTitle: "மருத்துவர் & மருந்தாளர் சுருக்கம்",
    handoffSubtitle: "மருத்துவர் அல்லது மருந்தாளருக்குப் பகிர ஆங்கில மருத்துவச் சுருக்கம்",
    copyHandoffBtn: "சுருக்கத்தை நகலெடு",
    whatsappBtn: "WhatsApp-இல் பகிர்",
    printBtn: "அச்சிடு / PDF சேமி",
    downloadJsonBtn: "JSON பதிவிறக்கு",
    copiedMsg: "சுருக்கம் நகலெடுக்கப்பட்டது.",
    sourcesTitle: "மருத்துவ ஆதார விவரங்கள் (மருத்துவர் / மருந்தாளருக்கு)",
    rxnormSummary: "மூலப்பொருள் பொருத்தம் (NIH RxNorm)",
    ddinterSummary: "எதிர்வினை தரவுத்தளம் (DDInter 2.0)",
    fdaSummary: "அதிகாரப்பூர்வ மருந்து எச்சரிக்கைகள் (OpenFDA)",
    colInput: "உள்ளிட்ட மருந்து",
    colIngredient: "மூலப்பொருள்",
    colMatch: "பொருத்தம்",
    colDrugA: "மருந்து A",
    colDrugB: "மருந்து B",
    colSeverity: "தீவிரம்",
    unresolvedLabel: "கண்டறியப்படவில்லை",
    noDdinter: "இந்தப் பட்டியலுக்கு DDInter 2.0 எதிர்வினை பதிவுகள் இல்லை.",
    noFda: "இந்த மருந்துச்சீட்டுக்கு OpenFDA விவரங்கள் தேவையில்லை.",
    fdaBoxed: "முக்கிய எச்சரிக்கை",
    fdaInteractions: "மருந்து எதிர்வினைகள்",
    fdaWarnings: "எச்சரிக்கைகள்",
    riskHIGH: "அதிக ஆபத்து — முக்கிய எச்சரிக்கை",
    riskMODERATE: "மிதமான ஆபத்து — கவனம் தேவை",
    riskLOW: "குறைந்த ஆபத்து — சிறிய எதிர்வினை",
    riskNONE_DETECTED: "எதிர்வினைகள் ஏதுமில்லை",
    sevMajor: "தீவிரம்",
    sevModerate: "மிதமானது",
    sevMinor: "சிறியது",
    sevHIGH: "அதிகம்",
    sevMODERATE: "மிதமானது",
    metricMajor: "தீவிர எதிர்வினை",
    metricModerate: "மிதமானவை",
    metricDuplicates: "ஒரே மூலப்பொருள்",
    metricProfileAlerts: "தனிப்பட்ட எச்சரிக்கை",
    metricMatched: "சரிபார்க்கப்பட்ட மருந்துகள்",
    fallbackHeadline: "{n} மருந்துகளுக்கான பாதுகாப்பு சரிபார்ப்பு முடிந்தது.",
    fallbackSummary: "சரிபார்க்கப்பட்ட பாதுகாப்பு எச்சரிக்கைகள் கீழே உள்ளன. (விரிவான AI சேவை தற்காலிகமாக பிஸியாக உள்ளது; அனைத்து பாதுகாப்பு சரிபார்ப்புகளும் நிறைவடைந்தன.)",
    fallbackInterMajor: "இந்த இரு மருந்துகளுக்கு இடையே தீவிர எதிர்வினை உள்ளது. சேர்த்து எடுப்பதற்கு முன் மருத்துவரை அணுகவும்.",
    fallbackInterModerate: "மிதமான எதிர்வினை கண்டறியப்பட்டது. மருத்துவர் அல்லது மருந்தாளரிடம் ஆலோசிக்கவும்.",
    fallbackDup: "பல மருந்துகளில் ஒரே மூலப்பொருள் ({ing}) உள்ளது; அதிக அளவு ஏற்படும் அபாயம் உள்ளது.",
    fallbackDisclaimer: "மருத்துவ அறிவிப்பு: இது தகவலுக்காக மட்டுமே. மருத்துவர் ஆலோசனையின்றி மருந்துகளை நிறுத்த வேண்டாம்.",
    noInteractions: "கண்டறியப்பட்ட மருந்துகளில் தீவிர அல்லது மிதமான எதிர்வினைகள் இல்லை.",
    noDuplicates: "ஒரே மூலப்பொருள் கொண்ட மருந்துகள் எதுவும் இல்லை.",
    duplicateBadge: "ஒரே மூலப்பொருள்",
    medicinesLabel: "மருந்துகள்",
    sourceLabel: "ஆதாரம்",
    manualReviewPrefix: "மருந்தாளர் சரிபார்ப்பு பரிந்துரைக்கப்படுகிறது:",
    voiceCheckTag: "குரல் - சரிபார்",
    ocrCheckTag: "OCR சரிபார்",
    sampleLoaded: "4 மாதிரி மருந்துகள் ஏற்றப்பட்டன. கீழே 'பாதுகாப்பை சரிபார்' அழுத்தவும்.",
    historyLoaded: "சேமிக்கப்பட்ட மருந்துச்சீட்டு ஏற்றப்பட்டது. கீழே 'பாதுகாப்பை சரிபார்' அழுத்தவும்.",
    verifyingStatus: "மருந்து எதிர்வினைகள், ஒரே மூலப்பொருள் மற்றும் தனிப்பட்ட பாதுகாப்பு விதிகளைச் சரிபார்க்கிறது...",
    ocrReadingStatus: "மருந்துச்சீட்டு படத்தைப் படிக்கிறது...",
    ocrDoneStatus: "{n} மருந்துகள் கண்டறியப்பட்டன. சரிபார்க்கும் முன் பெயர்களை உறுதிசெய்யவும்.",
    ocrEmptyStatus: "படத்தில் மருந்துகள் தெளிவாகத் தெரியவில்லை. தெளிவான படம் எடுக்கவும் அல்லது தட்டச்சு செய்யவும்.",
    ocrBusyStatus: "படம் படிக்கும் சேவை தற்காலிகமாக பிஸியாக உள்ளது. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.",
    cameraReadyStatus: "நல்ல வெளிச்சத்தில் மருந்துச்சீட்டைப் பிடித்து 'படம் எடுத்து படி' அழுத்தவும்.",
    cameraErrorStatus: "கேமராவைத் திறக்க முடியவில்லை. அனுமதி அளிக்கவும் அல்லது படத்தைப் பதிவேற்றவும்.",
    voiceUnsupported: "குரல் உள்ளீட்டிற்கு Chrome அல்லது Edge உலாவியைப் பயன்படுத்தவும்.",
    listeningStatus: "கேட்கிறது... மருந்துப் பெயர்களைத் தெளிவாகக் கூறுங்கள்.",
  },
};

const state = {
  medicines: [],
  nextId: 1,
  localCabinet: { active_meds: [], stopped_meds: [] }, // Zero-Login auto-cabinet
  patient: null, // Optional Cloud Neo4j sync: { id, pin, profile }
  pendingDailySaveMeds: [],
  lastCrossAlerts: [],
  lastCheckOngoingNames: [],
  lastCheckNewNames: [],
  lastImageBlob: null,
  lastImageName: "prescription.jpg",
  cameraStream: null,
  recognition: null,
  isRecording: false,
  profileRecognition: null,
  isRecordingProfile: false,
  isVerifying: false,
  lastResponse: null,
  lastLatencyMs: null,
  voiceStatusKey: null,
  devMode: false,
  largeText: false,
  autoVoice: false,
  currentAudio: null,
  currentAudioUrl: null,
};

// DOM references
const languageSelect = document.getElementById("languageSelect");
const autoVoiceBtn = document.getElementById("autoVoiceBtn");
const largeTextBtn = document.getElementById("largeTextBtn");
const hearGuideBtn = document.getElementById("hearGuideBtn");
const stopGlobalAudioBtn = document.getElementById("stopGlobalAudioBtn");

// Cabinet & Cloud Sync DOM references
const cloudSyncDetails = document.getElementById("cloudSyncDetails");
const patientLoggedOutView = document.getElementById("patientLoggedOutView");
const patientLoggedInView = document.getElementById("patientLoggedInView");
const activePatientIdBadge = document.getElementById("activePatientIdBadge");
const patientIdInput = document.getElementById("patientIdInput");
const patientPinInput = document.getElementById("patientPinInput");
const loadPatientBtn = document.getElementById("loadPatientBtn");
const toggleCreatePatientBtn = document.getElementById("toggleCreatePatientBtn");
const createPatientForm = document.getElementById("createPatientForm");
const newPatientPinInput = document.getElementById("newPatientPinInput");
const patientConsentCheck = document.getElementById("patientConsentCheck");
const createPatientSubmitBtn = document.getElementById("createPatientSubmitBtn");
const ongoingMedsList = document.getElementById("ongoingMedsList");
const stoppedMedsDetails = document.getElementById("stoppedMedsDetails");
const stoppedMedsList = document.getElementById("stoppedMedsList");
const saveNewMedsBtn = document.getElementById("saveNewMedsBtn");
const syncProfileBtn = document.getElementById("syncProfileBtn");
const showQrCardBtn = document.getElementById("showQrCardBtn");
const whatsappMagicLink = document.getElementById("whatsappMagicLink");
const qrCardBox = document.getElementById("qrCardBox");
const patientQrCode = document.getElementById("patientQrCode");
const qrCardPidTitle = document.getElementById("qrCardPidTitle");
const printQrBtn = document.getElementById("printQrBtn");
const copyPatientCardBtn = document.getElementById("copyPatientCardBtn");
const logoutPatientBtn = document.getElementById("logoutPatientBtn");
const deletePatientBtn = document.getElementById("deletePatientBtn");
const patientStatus = document.getElementById("patientStatus");

// One-Tap Layman Save-Daily Prompt DOM
const saveDailyPrompt = document.getElementById("saveDailyPrompt");
const saveDailyMedsPreview = document.getElementById("saveDailyMedsPreview");
const hearSaveDailyBtn = document.getElementById("hearSaveDailyBtn");
const saveDailyYesBtn = document.getElementById("saveDailyYesBtn");
const saveDailyNoBtn = document.getElementById("saveDailyNoBtn");

const historyBar = document.getElementById("historyBar");
const historyItems = document.getElementById("historyItems");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const toggleDevModeBtn = document.getElementById("toggleDevModeBtn");
const metricsPanel = document.getElementById("metricsPanel");
const refreshMetricsBtn = document.getElementById("refreshMetricsBtn");
const metricsBody = document.getElementById("metricsBody");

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
const voiceInputLabel = document.getElementById("voiceInputLabel");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const voiceStatus = document.getElementById("voiceStatus");

const chipsContainer = document.getElementById("chipsContainer");
const hearProfileOptionsBtn = document.getElementById("hearProfileOptionsBtn");
const speakProfileBtn = document.getElementById("speakProfileBtn");
const speakProfileLabel = document.getElementById("speakProfileLabel");
const profileVoiceStatus = document.getElementById("profileVoiceStatus");
const clearAllBtn = document.getElementById("clearAllBtn");
const verifyBtn = document.getElementById("verifyBtn");
const verifyBtnLabel = document.getElementById("verifyBtnLabel");
const verifyStatus = document.getElementById("verifyStatus");

const resultsSection = document.getElementById("resultsSection");
const riskBanner = document.getElementById("riskBanner");
const riskBadge = document.getElementById("riskBadge");
const perfBadge = document.getElementById("perfBadge");
const resultHeadline = document.getElementById("resultHeadline");
const resultSummary = document.getElementById("resultSummary");
const devErrorNote = document.getElementById("devErrorNote");
const summaryMetrics = document.getElementById("summaryMetrics");
const crossAlertCard = document.getElementById("crossAlertCard");
const crossAlertList = document.getElementById("crossAlertList");
const manualReviewBanner = document.getElementById("manualReviewBanner");
const patientAlertsCard = document.getElementById("patientAlertsCard");
const patientAlertsList = document.getElementById("patientAlertsList");
const interactionCards = document.getElementById("interactionCards");
const duplicateCards = document.getElementById("duplicateCards");
const redFlagCard = document.getElementById("redFlagCard");
const redFlagList = document.getElementById("redFlagList");
const scheduleCard = document.getElementById("scheduleCard");
const scheduleGrid = document.getElementById("scheduleGrid");
const exportIcsBtn = document.getElementById("exportIcsBtn");
const questionsCard = document.getElementById("questionsCard");
const questionsList = document.getElementById("questionsList");
const handoffCard = document.getElementById("handoffCard");
const handoffMeta = document.getElementById("handoffMeta");
const hashBadge = document.getElementById("hashBadge");
const handoffPreview = document.getElementById("handoffPreview");
const copyHandoffBtn = document.getElementById("copyHandoffBtn");
const whatsappShareLink = document.getElementById("whatsappShareLink");
const printReportBtn = document.getElementById("printReportBtn");
const downloadJsonBtn = document.getElementById("downloadJsonBtn");
const handoffStatus = document.getElementById("handoffStatus");
const rxnormTableWrap = document.getElementById("rxnormTableWrap");
const ddinterTableWrap = document.getElementById("ddinterTableWrap");
const fdaEvidenceWrap = document.getElementById("fdaEvidenceWrap");
const disclaimerBox = document.getElementById("disclaimerBox");

const readAloudBtn = document.getElementById("readAloudBtn");
const readAloudLabel = document.getElementById("readAloudLabel");
const stopAloudBtn = document.getElementById("stopAloudBtn");
const ttsHint = document.getElementById("ttsHint");

function t(key) {
  const lang = languageSelect.value || "en";
  return (UI_TRANSLATIONS[lang] && UI_TRANSLATIONS[lang][key]) || UI_TRANSLATIONS.en[key] || key;
}

function localizedSeverity(sev) {
  const key = `sev${sev}`;
  return (UI_TRANSLATIONS[languageSelect.value]?.[key]) || sev;
}

function getFreqOptions() {
  return [
    { value: "", label: t("freqPlaceholder") },
    { value: "1-0-0", label: t("freq100") },
    { value: "1-0-1", label: t("freq101") },
    { value: "1-1-1", label: t("freq111") },
    { value: "0-0-1", label: t("freq001") },
    { value: "SOS", label: t("freqSOS") },
  ];
}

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

// ---------------- ZERO-LOGIN LOCAL CABINET + UNIFIED ONGOING MEDS ----------------

function loadLocalCabinet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.localCabinet);
    if (!raw) return { active_meds: [], stopped_meds: [] };
    const parsed = JSON.parse(raw);
    return {
      active_meds: Array.isArray(parsed.active_meds) ? parsed.active_meds : [],
      stopped_meds: Array.isArray(parsed.stopped_meds) ? parsed.stopped_meds : [],
    };
  } catch (_) {
    return { active_meds: [], stopped_meds: [] };
  }
}

function persistLocalCabinet() {
  try {
    localStorage.setItem(STORAGE_KEYS.localCabinet, JSON.stringify(state.localCabinet));
  } catch (_) {}
}

function getActiveOngoingMeds() {
  if (state.patient?.profile?.active_meds) {
    return state.patient.profile.active_meds;
  }
  return state.localCabinet.active_meds || [];
}

function getStoppedOngoingMeds() {
  if (state.patient?.profile?.stopped_meds) {
    return state.patient.profile.stopped_meds;
  }
  return state.localCabinet.stopped_meds || [];
}

function addMedsToLocalCabinet(items) {
  const existing = new Set(
    state.localCabinet.active_meds.map((m) => m.name.trim().toLowerCase())
  );
  items.forEach((m) => {
    const clean = (m.name || "").trim();
    if (!clean || existing.has(clean.toLowerCase())) return;
    existing.add(clean.toLowerCase());
    state.localCabinet.active_meds.unshift({
      med_id: `loc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: clean,
      dosage: m.dosage || "",
      frequency: m.frequency || "",
      status: "active",
    });
  });
  persistLocalCabinet();
  renderPatientCabinet();
}

function stopLocalCabinetMed(medId) {
  const idx = state.localCabinet.active_meds.findIndex((m) => m.med_id === medId);
  if (idx === -1) return;
  const [removed] = state.localCabinet.active_meds.splice(idx, 1);
  removed.status = "stopped";
  state.localCabinet.stopped_meds = [removed, ...state.localCabinet.stopped_meds].slice(0, 20);
  persistLocalCabinet();
  renderPatientCabinet();
  setStatus(patientStatus, t("patientStoppedMsg"));
}

function updateVerifyButtonState() {
  const hasNew = state.medicines.some((m) => m.name.trim());
  const hasOngoing = getActiveOngoingMeds().length > 0;
  verifyBtn.disabled = state.isVerifying || (!hasNew && !hasOngoing);
}

// ---------------- MAGIC LINK & CLIENT-SIDE QR WALLET CARD ----------------

function buildMagicLinkUrl(pid, pin) {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#rx=${encodeURIComponent(pid)}&k=${encodeURIComponent(pin)}`;
}

function updateMagicShareLinks() {
  if (!state.patient) return;
  const magicUrl = buildMagicLinkUrl(state.patient.id, state.patient.pin);
  const msg = `Prescription Safety Check — 1-Tap Medicine Cabinet (${state.patient.id}):\n${magicUrl}\n(Tap this link to open ongoing daily medicines automatically without typing.)`;
  whatsappMagicLink.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  qrCardPidTitle.textContent = `Patient ID: ${state.patient.id}`;

  // Render QR code 100% locally inside browser (PIN never sent to external servers)
  patientQrCode.innerHTML = "";
  if (typeof QRCode !== "undefined") {
    new QRCode(patientQrCode, {
      text: magicUrl,
      width: 170,
      height: 170,
      colorDark: "#0f172a",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M,
    });
  } else {
    patientQrCode.innerHTML = `<p class="empty-note">QR library offline — use 1-Tap WhatsApp Link.</p>`;
  }
}

activePatientIdBadge.addEventListener("click", () => {
  cloudSyncDetails.open = !cloudSyncDetails.open;
  if (cloudSyncDetails.open) {
    cloudSyncDetails.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});

showQrCardBtn.addEventListener("click", () => {
  if (!state.patient) return;
  qrCardBox.classList.toggle("hidden");
  if (!qrCardBox.classList.contains("hidden")) {
    updateMagicShareLinks();
  }
});

printQrBtn.addEventListener("click", () => window.print());

// ---------------- PATIENT CABINET RENDER & CLOUD SYNC ----------------

function renderPatientCabinet() {
  const active = getActiveOngoingMeds();
  const stopped = getStoppedOngoingMeds();

  if (state.patient) {
    patientLoggedOutView.classList.add("hidden");
    patientLoggedInView.classList.remove("hidden");
    activePatientIdBadge.textContent = `☁️ ID: ${state.patient.id}`;
    activePatientIdBadge.classList.remove("mode-local");
    updateMagicShareLinks();
  } else {
    patientLoggedOutView.classList.remove("hidden");
    patientLoggedInView.classList.add("hidden");
    qrCardBox.classList.add("hidden");
    activePatientIdBadge.textContent = t("localModeBadge");
    activePatientIdBadge.classList.add("mode-local");
  }

  if (!active.length) {
    ongoingMedsList.innerHTML = `<p class="empty-note">${escapeHtml(t("noOngoingMeds"))}</p>`;
  } else {
    ongoingMedsList.innerHTML = "";
    active.forEach((med) => {
      const pill = document.createElement("div");
      pill.className = "ongoing-pill";
      const meta = [med.dosage, med.frequency].filter(Boolean).join(" · ");
      pill.innerHTML = `<span>💊 ${escapeHtml(med.name)}${meta ? ` <small>(${escapeHtml(meta)})</small>` : ""}</span>`;

      const stopBtn = document.createElement("button");
      stopBtn.type = "button";
      stopBtn.className = "ongoing-stop-btn";
      stopBtn.textContent = t("markStoppedBtn");
      stopBtn.addEventListener("click", () => {
        if (state.patient) {
          stopOngoingMedicine(med.med_id);
        } else {
          stopLocalCabinetMed(med.med_id);
        }
      });
      pill.appendChild(stopBtn);
      ongoingMedsList.appendChild(pill);
    });
  }

  if (stopped.length) {
    stoppedMedsDetails.classList.remove("hidden");
    stoppedMedsList.innerHTML = stopped
      .map((m) => `<span class="stopped-pill">${escapeHtml(m.name)}</span>`)
      .join("");
  } else {
    stoppedMedsDetails.classList.add("hidden");
  }

  updateVerifyButtonState();
}

function applyLoadedProfileToUi(profile) {
  if (profile.language && UI_TRANSLATIONS[profile.language]) {
    _userOrProfileLockedLang = true;
    languageSelect.value = profile.language;
    try {
      localStorage.setItem(STORAGE_KEYS.language, profile.language);
    } catch (_) {}
  }
  document.querySelectorAll('input[name="allergy"]').forEach((cb) => {
    cb.checked = (profile.allergies || []).includes(cb.value);
  });
  document.querySelectorAll('input[name="condition"]').forEach((cb) => {
    cb.checked = (profile.conditions || []).includes(cb.value);
  });
  try {
    localStorage.setItem(STORAGE_KEYS.lastPatientId, profile.patient_id);
  } catch (_) {}
  applyUiLanguage();
  renderPatientCabinet();
}

toggleCreatePatientBtn.addEventListener("click", () => {
  createPatientForm.classList.toggle("hidden");
  setStatus(patientStatus, "");
});

createPatientSubmitBtn.addEventListener("click", async () => {
  const pin = newPatientPinInput.value.trim();
  const consent = patientConsentCheck.checked;
  if (!consent) {
    setStatus(patientStatus, "Please check the privacy consent box first.", true);
    return;
  }
  if (!/^\d{4,6}$/.test(pin)) {
    setStatus(patientStatus, "PIN must be 4 to 6 digits (numbers only).", true);
    return;
  }

  createPatientSubmitBtn.disabled = true;
  try {
    // Carry over both any saved local daily meds and any Step 2 meds
    const combinedInitial = [
      ...(state.localCabinet.active_meds || []).map((m) => ({
        name: m.name,
        dosage: m.dosage || "",
        frequency: m.frequency || "",
      })),
      ...state.medicines
        .filter((m) => m.name.trim())
        .map((m) => ({ name: m.name.trim(), dosage: m.dosage || "", frequency: m.frequency || "" })),
    ];

    const res = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pin,
        consent_accepted: true,
        language: languageSelect.value || "en",
        allergies: getSelectedProfileValues("allergy"),
        conditions: getSelectedProfileValues("condition"),
        initial_meds: combinedInitial,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Could not create Patient ID.");

    state.patient = { id: data.profile.patient_id, pin, profile: data.profile };
    newPatientPinInput.value = "";
    patientConsentCheck.checked = false;
    createPatientForm.classList.add("hidden");
    cloudSyncDetails.open = true;
    applyLoadedProfileToUi(data.profile);
    setStatus(patientStatus, t("patientCreatedMsg").replace("{id}", data.profile.patient_id));
  } catch (err) {
    setStatus(patientStatus, err.message, true);
  } finally {
    createPatientSubmitBtn.disabled = false;
  }
});

async function loginWithPatientCredentials(pid, pin, { fromMagicLink = false } = {}) {
  loadPatientBtn.disabled = true;
  try {
    const res = await fetch("/api/patients/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patient_id: pid.trim().toUpperCase(), pin: pin.trim() }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Invalid Patient ID or PIN.");

    state.patient = { id: data.profile.patient_id, pin: pin.trim(), profile: data.profile };
    patientPinInput.value = "";
    applyLoadedProfileToUi(data.profile);
    const key = fromMagicLink ? "magicLinkLoadedMsg" : "patientLoadedMsg";
    setStatus(
      patientStatus,
      t(key)
        .replace("{id}", data.profile.patient_id)
        .replace("{n}", (data.profile.active_meds || []).length)
    );
  } catch (err) {
    setStatus(patientStatus, err.message, true);
  } finally {
    loadPatientBtn.disabled = false;
  }
}

loadPatientBtn.addEventListener("click", () => {
  const pid = patientIdInput.value.trim().toUpperCase();
  const pin = patientPinInput.value.trim();
  if (!pid || !pin) {
    setStatus(patientStatus, "Enter both Patient ID and PIN.", true);
    return;
  }
  loginWithPatientCredentials(pid, pin);
});

async function syncPatientChanges({ addMeds = [], stopMedIds = [], successMsgKey = "patientSyncedMsg" }) {
  if (!state.patient) return;
  try {
    const res = await fetch(`/api/patients/${encodeURIComponent(state.patient.id)}/sync`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pin: state.patient.pin,
        language: languageSelect.value || "en",
        allergies: getSelectedProfileValues("allergy"),
        conditions: getSelectedProfileValues("condition"),
        add_meds: addMeds,
        stop_med_ids: stopMedIds,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Could not update profile.");

    state.patient.profile = data.profile;
    renderPatientCabinet();
    setStatus(patientStatus, t(successMsgKey).replace("{id}", data.profile.patient_id));
  } catch (err) {
    setStatus(patientStatus, err.message, true);
  }
}

saveNewMedsBtn.addEventListener("click", () => {
  const validNew = state.medicines
    .filter((m) => m.name.trim())
    .map((m) => ({ name: m.name.trim(), dosage: m.dosage || "", frequency: m.frequency || "" }));
  if (!validNew.length) {
    setStatus(patientStatus, t("emptyChips"), true);
    return;
  }
  syncPatientChanges({ addMeds: validNew, successMsgKey: "patientSyncedMsg" });
});

syncProfileBtn.addEventListener("click", () => {
  syncPatientChanges({ addMeds: [], successMsgKey: "patientSyncedMsg" });
});

async function stopOngoingMedicine(medId) {
  await syncPatientChanges({ stopMedIds: [medId], successMsgKey: "patientStoppedMsg" });
}

copyPatientCardBtn.addEventListener("click", async () => {
  if (!state.patient) return;
  const p = state.patient.profile;
  const activeList = (p.active_meds || []).map((m) => `- ${m.name} ${m.dosage} ${m.frequency}`.trim()).join("\n") || "- None";
  const cardText = [
    `Prescription Safety Patient Card`,
    `Patient ID: ${p.patient_id}`,
    `Language: ${p.language.toUpperCase()}`,
    `Ongoing Medicines:\n${activeList}`,
    `Note: Enter your private PIN in the app to check new prescriptions against this list.`,
  ].join("\n");
  try {
    await navigator.clipboard.writeText(cardText);
    setStatus(patientStatus, t("patientCardCopied"));
  } catch (err) {
    setStatus(patientStatus, err.message, true);
  }
});

logoutPatientBtn.addEventListener("click", () => {
  state.patient = null;
  renderPatientCabinet();
  setStatus(patientStatus, "");
});

deletePatientBtn.addEventListener("click", async () => {
  if (!state.patient) return;
  const pid = state.patient.id;
  if (!window.confirm(t("confirmDeletePrompt").replace("{id}", pid))) return;

  try {
    const res = await fetch(`/api/patients/${encodeURIComponent(pid)}/delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: state.patient.pin }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Could not delete profile.");

    state.patient = null;
    patientIdInput.value = "";
    try {
      localStorage.removeItem(STORAGE_KEYS.lastPatientId);
    } catch (_) {}
    renderPatientCabinet();
    setStatus(patientStatus, t("patientDeletedMsg").replace("{id}", pid));
  } catch (err) {
    setStatus(patientStatus, err.message, true);
  }
});

// ---------------- ONE-TAP LAYMAN "SAVE AS DAILY MEDICINE?" PROMPT ----------------

function maybeShowSaveDailyPrompt(newItems) {
  const activeNames = new Set(getActiveOngoingMeds().map((m) => m.name.trim().toLowerCase()));
  const unsavedNew = (newItems || []).filter((m) => !activeNames.has(m.name.trim().toLowerCase()));
  state.pendingDailySaveMeds = unsavedNew;

  if (!unsavedNew.length) {
    saveDailyPrompt.classList.add("hidden");
    return;
  }

  saveDailyMedsPreview.textContent = unsavedNew.map((m) => `💊 ${m.name}`).join(" · ");
  saveDailyPrompt.classList.remove("hidden");
}

hearSaveDailyBtn.addEventListener("click", () => {
  speakAudioText(t("saveDailySpeech"), languageSelect.value || "en", { isResultBanner: false });
});

saveDailyYesBtn.addEventListener("click", async () => {
  const medsToSave = state.pendingDailySaveMeds || [];
  if (!medsToSave.length) {
    saveDailyPrompt.classList.add("hidden");
    return;
  }

  if (state.patient) {
    await syncPatientChanges({ addMeds: medsToSave, successMsgKey: "savedDailyConfirm" });
  } else {
    addMedsToLocalCabinet(medsToSave);
    setStatus(patientStatus, t("savedDailyConfirm"));
  }

  state.pendingDailySaveMeds = [];
  saveDailyPrompt.classList.add("hidden");
  speakAudioText(t("savedDailyConfirm"), languageSelect.value || "en", { isResultBanner: false });
});

saveDailyNoBtn.addEventListener("click", () => {
  state.pendingDailySaveMeds = [];
  saveDailyPrompt.classList.add("hidden");
});

// ---------------- ACCESSIBILITY MODES (AUTO-VOICE + LARGE TEXT) ----------------

function applyAutoVoiceMode() {
  autoVoiceBtn.classList.toggle("active", state.autoVoice);
  autoVoiceBtn.setAttribute("aria-pressed", String(state.autoVoice));
  autoVoiceBtn.textContent = state.autoVoice ? t("autoVoiceOn") : t("autoVoiceOff");
}

autoVoiceBtn.addEventListener("click", () => {
  state.autoVoice = !state.autoVoice;
  try {
    localStorage.setItem(STORAGE_KEYS.autoVoice, state.autoVoice ? "1" : "0");
  } catch (_) {}
  applyAutoVoiceMode();
});

function applyLargeTextMode() {
  document.documentElement.classList.toggle("large-text", state.largeText);
  largeTextBtn.classList.toggle("active", state.largeText);
  largeTextBtn.setAttribute("aria-pressed", String(state.largeText));
  largeTextBtn.textContent = state.largeText ? t("normalTextBtn") : t("largeTextBtn");
}

largeTextBtn.addEventListener("click", () => {
  state.largeText = !state.largeText;
  try {
    localStorage.setItem(STORAGE_KEYS.largeText, state.largeText ? "1" : "0");
  } catch (_) {}
  applyLargeTextMode();
});

// ---------------- PRIVATE DEVICE HISTORY ----------------

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function saveToHistory(entry) {
  try {
    const existing = loadHistory();
    const signature = entry.medicines.map((m) => m.name.toLowerCase()).sort().join("|");
    const filtered = existing.filter(
      (item) => item.medicines.map((m) => m.name.toLowerCase()).sort().join("|") !== signature
    );
    const updated = [entry, ...filtered].slice(0, 5);
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(updated));
    renderHistoryBar();
  } catch (_) {}
}

function renderHistoryBar() {
  const items = loadHistory();
  if (!items.length) {
    historyBar.classList.add("hidden");
    return;
  }
  historyBar.classList.remove("hidden");
  historyItems.innerHTML = "";
  items.forEach((entry) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "history-pill";
    const names = entry.medicines.map((m) => m.name).slice(0, 3).join(", ");
    const suffix = entry.medicines.length > 3 ? ` +${entry.medicines.length - 3}` : "";
    btn.textContent = `🕒 ${names}${suffix}`;
    btn.addEventListener("click", () => {
      state.medicines = [];
      entry.medicines.forEach((m) => addMedicineItem({ ...m, source: "manual" }));
      document.querySelectorAll('input[name="allergy"]').forEach((cb) => {
        cb.checked = (entry.allergies || []).includes(cb.value);
      });
      document.querySelectorAll('input[name="condition"]').forEach((cb) => {
        cb.checked = (entry.conditions || []).includes(cb.value);
      });
      state.voiceStatusKey = "historyLoaded";
      setStatus(voiceStatus, t("historyLoaded"));
    });
    historyItems.appendChild(btn);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.history);
  } catch (_) {}
  renderHistoryBar();
});

// ---------------- LANGUAGE & DEV MODE ----------------

function applyDevModeVisibility() {
  metricsPanel.classList.toggle("hidden", !state.devMode);
  if (!state.devMode) {
    perfBadge.classList.add("hidden");
    devErrorNote.classList.add("hidden");
  } else if (state.lastResponse) {
    renderDashboard(state.lastResponse, state.lastLatencyMs);
  }
}

function applyUiLanguage() {
  const lang = languageSelect.value || "en";
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.placeholder = t(key);
  });

  applyLargeTextMode();
  applyAutoVoiceMode();

  if (state.isRecording) {
    voiceInputLabel.textContent = t("stopListeningBtn");
  }
  if (state.isRecordingProfile) {
    speakProfileLabel.textContent = t("stopProfileBtn");
  }
  if (state.voiceStatusKey) {
    setStatus(voiceStatus, t(state.voiceStatusKey));
  }

  renderPatientCabinet();
  renderChips();
  if (state.lastResponse) {
    renderDashboard(state.lastResponse, state.lastLatencyMs);
  }
}

let _isAutoLanguageSwitch = false;
let _userOrProfileLockedLang = false;

languageSelect.addEventListener("change", () => {
  stopSpeaking();
  if (!_isAutoLanguageSwitch) {
    _userOrProfileLockedLang = true;
    try {
      localStorage.setItem(STORAGE_KEYS.language, languageSelect.value);
    } catch (_) {}
    const geoToast = document.getElementById("geoLangToast");
    if (geoToast) geoToast.remove();
  }
  applyUiLanguage();
  const hasAny =
    state.medicines.some((m) => m.name.trim()) || getActiveOngoingMeds().length > 0;
  if (
    state.lastResponse &&
    hasAny &&
    state.lastResponse.language !== languageSelect.value &&
    !state.isVerifying
  ) {
    runSafetyCheck({ scrollToResults: false });
  }
});

// ---------------- DEVELOPER / EXAMINER TELEMETRY ----------------

async function loadMetrics() {
  metricsBody.innerHTML = '<p class="empty-note">Loading live server metrics...</p>';
  try {
    const res = await fetch("/api/metrics");
    const m = await res.json();
    const cacheRows = (m.caches || [])
      .map(
        (c) => `
      <tr>
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td>${c.entries} / ${c.maxsize}</td>
        <td>${c.hits}</td>
        <td>${c.misses}</td>
        <td>${c.hit_rate_pct}%</td>
      </tr>`
      )
      .join("");

    metricsBody.innerHTML = `
      <div class="telemetry-grid">
        <div class="telemetry-box"><div class="telemetry-label">Total Requests</div><div class="telemetry-val">${m.total_requests}</div></div>
        <div class="telemetry-box"><div class="telemetry-label">Avg Latency</div><div class="telemetry-val">${m.avg_latency_ms} ms</div></div>
        <div class="telemetry-box"><div class="telemetry-label">P95 Latency</div><div class="telemetry-val">${m.p95_latency_ms} ms</div></div>
        <div class="telemetry-box"><div class="telemetry-label">Rate Limited (429)</div><div class="telemetry-val">${m.rate_limited_requests}</div></div>
        <div class="telemetry-box"><div class="telemetry-label">Server Errors (5xx)</div><div class="telemetry-val">${m.error_requests}</div></div>
      </div>
      <table>
        <thead>
          <tr><th>Cache Pool</th><th>Entries</th><th>Hits</th><th>Misses</th><th>Hit Rate</th></tr>
        </thead>
        <tbody>${cacheRows}</tbody>
      </table>`;
  } catch (err) {
    metricsBody.innerHTML = `<p class="status-text status-error">Failed to fetch metrics: ${escapeHtml(err.message)}</p>`;
  }
}

toggleDevModeBtn.addEventListener("click", () => {
  state.devMode = !state.devMode;
  applyDevModeVisibility();
  if (state.devMode) {
    loadMetrics();
    metricsPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});
refreshMetricsBtn.addEventListener("click", loadMetrics);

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
    chipsContainer.innerHTML = `<p class="empty-note">${escapeHtml(t("emptyChips"))}</p>`;
    updateVerifyButtonState();
    return;
  }

  updateVerifyButtonState();
  chipsContainer.innerHTML = "";
  const freqOptions = getFreqOptions();
  const knownVals = new Set(freqOptions.map((o) => o.value));

  state.medicines.forEach((item) => {
    const chip = document.createElement("div");
    chip.className = `chip${item.needsConfirmation ? " needs-review" : ""}`;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "chip-input";
    input.value = item.name;
    input.addEventListener("input", (e) => {
      item.name = e.target.value;
      updateVerifyButtonState();
    });
    chip.appendChild(input);

    if (item.dosage) {
      const meta = document.createElement("span");
      meta.className = "chip-meta";
      meta.textContent = item.dosage;
      chip.appendChild(meta);
    }

    const freqSelect = document.createElement("select");
    freqSelect.className = "chip-freq";
    freqOptions.forEach((opt) => {
      const option = document.createElement("option");
      option.value = opt.value;
      option.textContent = opt.label;
      freqSelect.appendChild(option);
    });
    if (item.frequency && !knownVals.has(item.frequency)) {
      const customOpt = document.createElement("option");
      customOpt.value = item.frequency;
      customOpt.textContent = item.frequency;
      freqSelect.appendChild(customOpt);
    }
    freqSelect.value = item.frequency || "";
    freqSelect.addEventListener("change", (e) => {
      item.frequency = e.target.value;
    });
    chip.appendChild(freqSelect);

    if (item.needsConfirmation) {
      const tag = document.createElement("span");
      tag.className = "chip-tag";
      tag.textContent = item.source === "voice" ? t("voiceCheckTag") : t("ocrCheckTag");
      chip.appendChild(tag);

      const confirmBtn = document.createElement("button");
      confirmBtn.type = "button";
      confirmBtn.className = "chip-btn";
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
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", () => {
      state.medicines = state.medicines.filter((m) => m.id !== item.id);
      renderChips();
    });
    chip.appendChild(removeBtn);

    chipsContainer.appendChild(chip);
  });
}

function getSelectedProfileValues(inputName) {
  return Array.from(document.querySelectorAll(`input[name="${inputName}"]:checked`)).map(
    (el) => el.value
  );
}

// ---------------- VOICE-ASSISTED HEALTH PROFILE ----------------
// --- PROFILE_VOICE_STOP_FIX_V1 ---
let _profileStopBtn = null;
function ensureProfileStopBtn() {
  if (_profileStopBtn) return _profileStopBtn;
  const btn = document.createElement("button");
  btn.id = "stopProfileAudioBtn";
  btn.type = "button";
  btn.className = "btn btn-small btn-stop-hero hidden";
  btn.textContent = `⏹ ${t("stopAudioBtn")}`;
  btn.addEventListener("click", () => {
    stopProfileVoiceAndAudio();
    setStatus(profileVoiceStatus, "");
  });
  speakProfileBtn.insertAdjacentElement("afterend", btn);
  _profileStopBtn = btn;
  return btn;
}

function setProfileStopVisible(show) {
  const btn = ensureProfileStopBtn();
  btn.textContent = `⏹ ${t("stopAudioBtn")}`;
  btn.classList.toggle("hidden", !show);
}

function isProfileAudioActive() {
  return (
    Boolean(state.isRecordingProfile) ||
    Boolean(window.speechSynthesis && window.speechSynthesis.speaking) ||
    Boolean(stopGlobalAudioBtn && !stopGlobalAudioBtn.classList.contains("hidden"))
  );
}

function stopProfileVoiceAndAudio() {
  state.profileAborted = true;
  if (state.profileRecognition) {
    const rec = state.profileRecognition;
    state.profileRecognition = null;
    try { rec.onresult = null; rec.onerror = null; rec.onend = null; } catch (_) {}
    try { rec.abort(); } catch (_) { try { rec.stop(); } catch (_) {} }
  }
  state.isRecordingProfile = false;
  speakProfileLabel.textContent = t("speakProfileBtn");
  speakProfileBtn.classList.remove("btn-recording");
  setProfileStopVisible(false);
  stopSpeaking();
}

hearProfileOptionsBtn.addEventListener("click", () => {
  if (isProfileAudioActive()) {
    stopProfileVoiceAndAudio();
    return;
  }
  setProfileStopVisible(true);
  speakAudioText(t("profileOptionsSpeech"), languageSelect.value || "en");
});

speakProfileBtn.addEventListener("click", () => {
  // If already listening OR speaking health info, clicking stops immediately
  if (isProfileAudioActive()) {
    stopProfileVoiceAndAudio();
    setStatus(profileVoiceStatus, "");
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setStatus(profileVoiceStatus, t("voiceUnsupported"), true);
    return;
  }

  stopSpeaking();
  const recognition = new SpeechRecognition();
  recognition.lang = LANG_LOCALE[languageSelect.value] || "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  state.profileAborted = false;
  state.profileRecognition = recognition;
  state.isRecordingProfile = true;
  speakProfileLabel.textContent = t("stopProfileBtn");
  speakProfileBtn.classList.add("btn-recording");
  setProfileStopVisible(true);
  setStatus(profileVoiceStatus, `${t("profileListening")} (${recognition.lang})`);

  recognition.onresult = (event) => {
    if (state.profileAborted) return;
    const transcript = (event.results[0][0].transcript || "").trim();
    const lowered = transcript.toLowerCase();
    const matchedLabels = [];

    PROFILE_VOICE_KEYWORDS.forEach((rule) => {
      if (rule.words.some((w) => lowered.includes(w.toLowerCase()))) {
        const cb = document.querySelector(
          `input[name="${rule.group}"][value="${rule.value}"]`
        );
        if (cb) {
          cb.checked = true;
          matchedLabels.push(t(rule.labelKey));
        }
      }
    });

    if (matchedLabels.length) {
      const confirmMsg = `${t("profileMatchedPrefix")} ${matchedLabels.join(", ")}`;
      setStatus(profileVoiceStatus, `"${transcript}" → ${confirmMsg}`);
      setProfileStopVisible(true);
      speakAudioText(confirmMsg, languageSelect.value || "en");
    } else {
      setStatus(profileVoiceStatus, `"${transcript}" — ${t("profileNoMatch")}`, true);
      setProfileStopVisible(true);
      speakAudioText(t("profileNoMatch"), languageSelect.value || "en");
    }
  };

  recognition.onerror = (event) => {
    state.isRecordingProfile = false;
    state.profileRecognition = null;
    speakProfileLabel.textContent = t("speakProfileBtn");
    speakProfileBtn.classList.remove("btn-recording");
    setProfileStopVisible(false);
    if (!state.profileAborted && event.error !== "aborted") {
      setStatus(profileVoiceStatus, `(${event.error})`, true);
    }
  };

  recognition.onend = () => {
    state.isRecordingProfile = false;
    state.profileRecognition = null;
    speakProfileLabel.textContent = t("speakProfileBtn");
    speakProfileBtn.classList.remove("btn-recording");
    if (!window.speechSynthesis?.speaking && stopGlobalAudioBtn?.classList.contains("hidden")) {
      setProfileStopVisible(false);
    }
  };

  try {
    recognition.start();
  } catch (_) {
    stopProfileVoiceAndAudio();
  }
});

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
  setStatus(ocrStatus, t("ocrReadingStatus"));
  reExtractBtn.disabled = true;

  const formData = new FormData();
  formData.append("file", blob, filename);

  try {
    const res = await fetch("/api/extract-prescription", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.detail || t("ocrBusyStatus"));
    if (!data.available) throw new Error(t("ocrBusyStatus"));

    const extracted = data.extracted_medicines || [];
    if (!extracted.length) {
      setStatus(ocrStatus, t("ocrEmptyStatus"), true);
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

    setStatus(ocrStatus, t("ocrDoneStatus").replace("{n}", extracted.length));
  } catch (err) {
    setStatus(ocrStatus, err.message, true);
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
    setStatus(ocrStatus, t("cameraErrorStatus"), true);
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
    setStatus(ocrStatus, t("cameraReadyStatus"));
  } catch (_) {
    previewPanel.classList.remove("hidden");
    setStatus(ocrStatus, t("cameraErrorStatus"), true);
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
      if (blob) handleImageSelected(blob, "webcam_prescription.jpg");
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
  if (state.lastImageBlob) runOcrExtraction(state.lastImageBlob, state.lastImageName);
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
  const sample = [
    { name: "Ecosprin 75", dosage: "75 mg", frequency: "1-0-0" },
    { name: "Warfarin", dosage: "5 mg", frequency: "0-0-1" },
    { name: "Dolo 650", dosage: "650 mg", frequency: "SOS" },
    { name: "Crocin 500", dosage: "500 mg", frequency: "1-0-1" },
  ];
  sample.forEach((m) => addMedicineItem({ ...m, source: "manual" }));
  state.voiceStatusKey = "sampleLoaded";
  setStatus(voiceStatus, t("sampleLoaded"));
});

clearAllBtn.addEventListener("click", () => {
  stopSpeaking();
  state.medicines = [];
  state.lastResponse = null;
  state.lastLatencyMs = null;
  state.lastCrossAlerts = [];
  state.pendingDailySaveMeds = [];
  state.voiceStatusKey = null;
  document.querySelectorAll('input[name="allergy"], input[name="condition"]').forEach((cb) => {
    cb.checked = false;
  });
  renderChips();
  resultsSection.classList.add("hidden");
  saveDailyPrompt.classList.add("hidden");
  setStatus(voiceStatus, "");
  setStatus(profileVoiceStatus, "");
  setStatus(verifyStatus, "");
});

voiceInputBtn.addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    state.voiceStatusKey = null;
    setStatus(voiceStatus, t("voiceUnsupported"), true);
    return;
  }

  if (state.isRecording && state.recognition) {
    state.recognition.stop();
    return;
  }

  stopSpeaking();
  const recognition = new SpeechRecognition();
  recognition.lang = LANG_LOCALE[languageSelect.value] || "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  state.recognition = recognition;
  state.isRecording = true;
  state.voiceStatusKey = null;
  voiceInputLabel.textContent = t("stopListeningBtn");
  voiceInputBtn.classList.add("btn-recording");
  setStatus(voiceStatus, `${t("listeningStatus")} (${recognition.lang})`);

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    setStatus(voiceStatus, `"${transcript}"`);
    addFromCommaText(transcript, { needsConfirmation: true, source: "voice" });
  };

  recognition.onerror = (event) => {
    setStatus(voiceStatus, `(${event.error})`, true);
  };

  recognition.onend = () => {
    state.isRecording = false;
    voiceInputLabel.textContent = t("dictateBtn");
    voiceInputBtn.classList.remove("btn-recording");
  };

  recognition.start();
});

// ---------------- CROSS-PRESCRIPTION CONFLICT DETECTION ----------------

function computeCrossPrescriptionAlerts(report, ongoingNames, newNames) {
  if (!ongoingNames.length || !newNames.length) return [];

  const ongoingSet = new Set(ongoingNames.map((n) => n.trim().toLowerCase()));
  const newSet = new Set(newNames.map((n) => n.trim().toLowerCase()));

  const ingOrigins = new Map();
  (report.normalized_drugs || []).forEach((d) => {
    const ings = Array.isArray(d.ingredients) && d.ingredients.length
      ? d.ingredients
      : d.ingredient_name
        ? [d.ingredient_name]
        : [];
    if (!d.found || !ings.length) return;

    const inputName = String(d.input_name || "").trim();
    const inputLower = inputName.toLowerCase();
    ings.forEach((ing) => {
      const ingKey = canonicalDrugKey(ing);
      if (!ingKey) return;
      if (!ingOrigins.has(ingKey)) {
        ingOrigins.set(ingKey, { ongoing: [], newlyAdded: [] });
      }
      const bucket = ingOrigins.get(ingKey);
      if (ongoingSet.has(inputLower) && !bucket.ongoing.includes(inputName)) {
        bucket.ongoing.push(inputName);
      }
      if (newSet.has(inputLower) && !bucket.newlyAdded.includes(inputName)) {
        bucket.newlyAdded.push(inputName);
      }
    });
  });

  const alerts = [];
  const seenKeys = new Set();
  const pushUnique = (dedupeKey, alert) => {
    if (seenKeys.has(dedupeKey)) return;
    seenKeys.add(dedupeKey);
    alerts.push(alert);
  };

  (report.interactions || []).forEach((inter) => {
    if (inter.severity !== "Major" && inter.severity !== "Moderate") return;
    const keyA = canonicalDrugKey(inter.drug_a);
    const keyB = canonicalDrugKey(inter.drug_b);
    const origA = ingOrigins.get(keyA);
    const origB = ingOrigins.get(keyB);
    if (!origA || !origB) return;

    const pairKey = [keyA, keyB].sort().join("|");
    if (origA.newlyAdded.length && origB.ongoing.length) {
      const newMed = origA.newlyAdded.join(", ");
      const oldMed = origB.ongoing.join(", ");
      pushUnique(`inter|${pairKey}|${newMed.toLowerCase()}|${oldMed.toLowerCase()}`, {
        type: "interaction",
        severity: inter.severity,
        newMed,
        oldMed,
        source: `${inter.source} (${inter.ddinter_id_a} - ${inter.ddinter_id_b})`,
      });
    } else if (origB.newlyAdded.length && origA.ongoing.length) {
      const newMed = origB.newlyAdded.join(", ");
      const oldMed = origA.ongoing.join(", ");
      pushUnique(`inter|${pairKey}|${newMed.toLowerCase()}|${oldMed.toLowerCase()}`, {
        type: "interaction",
        severity: inter.severity,
        newMed,
        oldMed,
        source: `${inter.source} (${inter.ddinter_id_a} - ${inter.ddinter_id_b})`,
      });
    }
  });

  (report.duplicate_ingredients || []).forEach((dup) => {
    const inputs = dup.matched_inputs || [];
    const oldMatches = [...new Set(inputs.filter((x) => ongoingSet.has(x.trim().toLowerCase())))];
    const newMatches = [...new Set(inputs.filter((x) => newSet.has(x.trim().toLowerCase())))];
    if (oldMatches.length && newMatches.length) {
      const ingKey = canonicalDrugKey(dup.ingredient_name || "");
      const newMed = newMatches.join(", ");
      const oldMed = oldMatches.join(", ");
      pushUnique(`dup|${ingKey}|${newMed.toLowerCase()}|${oldMed.toLowerCase()}`, {
        type: "duplicate",
        severity: "Moderate",
        ingredient: dup.ingredient_name,
        newMed,
        oldMed,
        source: "NIH RxNorm Active Ingredient Check",
      });
    }
  });

  return alerts;
}

// ---------------- VERIFY SAFETY (MERGES ONGOING CABINET + TODAY'S NEW MEDS) ----------------

async function runSafetyCheck({ scrollToResults = true } = {}) {
  const newItems = state.medicines
    .filter((m) => m.name.trim())
    .map((m) => ({ name: m.name.trim(), dosage: m.dosage || "", frequency: m.frequency || "" }));

  const ongoingItems = getActiveOngoingMeds().map((m) => ({
    name: m.name.trim(),
    dosage: m.dosage || "",
    frequency: m.frequency || "",
  }));

  const mergedSchedules = [];
  const seenLower = new Set();
  [...ongoingItems, ...newItems].forEach((item) => {
    const key = item.name.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      mergedSchedules.push(item);
    }
  });

  if (!mergedSchedules.length || state.isVerifying) return;

  stopSpeaking();
  state.isVerifying = true;
  verifyBtn.disabled = true;
  verifyBtnLabel.textContent = t("checkingBtn");
  setStatus(verifyStatus, t("verifyingStatus"));

  const allergies = getSelectedProfileValues("allergy");
  const conditions = getSelectedProfileValues("condition");

  const payload = {
    medicines: mergedSchedules.map((m) => m.name),
    language: languageSelect.value,
    allergies,
    conditions,
    medicine_schedules: mergedSchedules,
  };

  try {
    const res = await fetch("/api/analyze-and-explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const latencyMs = res.headers.get("X-Process-Time-Ms");
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Safety check failed.");

    state.lastResponse = data;
    state.lastLatencyMs = latencyMs;
    state.lastCheckOngoingNames = ongoingItems.map((m) => m.name);
    state.lastCheckNewNames = newItems.map((m) => m.name);
    state.lastCrossAlerts = computeCrossPrescriptionAlerts(
      data.evidence_report,
      state.lastCheckOngoingNames,
      state.lastCheckNewNames
    );

    if (newItems.length) {
      saveToHistory({ medicines: newItems, allergies, conditions });
    }
    renderDashboard(data, latencyMs);
    maybeShowSaveDailyPrompt(newItems);
    setStatus(verifyStatus, "");
    if (state.devMode) loadMetrics();
    if (scrollToResults) {
      resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (state.autoVoice) {
      const langCode = languageSelect.value || data.language || "en";
      speakAudioText(buildSpeechText(data), langCode, { isResultBanner: true });
    }
  } catch (err) {
    setStatus(verifyStatus, err.message, true);
  } finally {
    state.isVerifying = false;
    verifyBtnLabel.textContent = t("verifyBtn");
    updateVerifyButtonState();
  }
}

verifyBtn.addEventListener("click", () => runSafetyCheck({ scrollToResults: true }));

// ---------------- RENDER GROUNDED RESULTS DASHBOARD ----------------

function renderDashboard(data, latencyMs) {
  const report = data.evidence_report;
  const exp = data.explanation || {};
  const patientAlerts = data.patient_alerts || report.patient_alerts || [];
  const redFlags = data.red_flag_warnings || [];
  const dailySchedule = data.daily_schedule || null;
  const handoff = data.handoff_receipt || null;
  const risk = report.overall_risk || "NONE_DETECTED";
  const crossAlerts = computeCrossPrescriptionAlerts(
    report,
    state.lastCheckOngoingNames,
    state.lastCheckNewNames
  );
  state.lastCrossAlerts = crossAlerts;

  resultsSection.classList.remove("hidden");
  ttsHint.classList.add("hidden");
  riskBanner.className = `risk-banner risk-${risk}`;
  riskBadge.textContent = t(`risk${risk}`);

  if (state.devMode && latencyMs) {
    const cacheTag = data.cache_hit
      ? "Full Cache Hit"
      : data.evidence_cache_hit
      ? "Graph Cache Hit"
      : "Live Graph-RAG";
    perfBadge.textContent = `${cacheTag} · ${latencyMs} ms`;
    perfBadge.classList.remove("hidden");
  } else {
    perfBadge.classList.add("hidden");
  }

  resultHeadline.textContent =
    exp.available && exp.headline
      ? exp.headline
      : t("fallbackHeadline").replace("{n}", report.summary.total_inputs);

  resultSummary.textContent =
    exp.available && exp.risk_summary ? exp.risk_summary : t("fallbackSummary");

  const debugErr = exp.debug_error || exp.error;
  if (state.devMode && !exp.available && debugErr) {
    devErrorNote.textContent = `[Developer Debug] LLM Explainer Fallback: ${debugErr}`;
    devErrorNote.classList.remove("hidden");
  } else {
    devErrorNote.classList.add("hidden");
  }

  const s = report.summary;
  const matchedCount =
    typeof s.matched_medicines === "number"
      ? s.matched_medicines
      : (report.normalized_drugs || []).filter((d) => d.found).length;

  summaryMetrics.innerHTML = [
    `<span class="metric-pill">${escapeHtml(t("metricMajor"))}: ${s.major_interactions}</span>`,
    `<span class="metric-pill">${escapeHtml(t("metricModerate"))}: ${s.moderate_interactions}</span>`,
    `<span class="metric-pill">${escapeHtml(t("metricDuplicates"))}: ${s.duplicate_ingredient_alerts}</span>`,
    `<span class="metric-pill">${escapeHtml(t("metricProfileAlerts"))}: ${patientAlerts.length}</span>`,
    `<span class="metric-pill">${escapeHtml(t("metricMatched"))}: ${matchedCount}/${s.total_inputs}</span>`,
  ].join("");

  if (crossAlerts.length) {
    crossAlertCard.classList.remove("hidden");
    crossAlertList.innerHTML = crossAlerts
      .map((ca) => {
        const desc =
          ca.type === "interaction"
            ? t("crossInterDesc").replace("{newM}", ca.newMed).replace("{oldM}", ca.oldMed)
            : t("crossDupDesc")
                .replace("{newM}", ca.newMed)
                .replace("{oldM}", ca.oldMed)
                .replace("{ing}", ca.ingredient || "");
        return `
          <div class="finding-card sev-${escapeHtml(ca.severity)}">
            <div class="finding-head">
              <strong>${escapeHtml(ca.newMed)} ⚡ ${escapeHtml(ca.oldMed)}</strong>
              <span class="sev-badge sev-${escapeHtml(ca.severity)}">${escapeHtml(t("crossBadge"))} · ${escapeHtml(localizedSeverity(ca.severity))}</span>
            </div>
            <div>${escapeHtml(desc)}</div>
            <div class="finding-source">${escapeHtml(t("sourceLabel"))}: ${escapeHtml(ca.source)}</div>
          </div>`;
      })
      .join("");
  } else {
    crossAlertCard.classList.add("hidden");
  }

  const reviewReasons = [];
  if (exp.available && exp.manual_review_note) reviewReasons.push(exp.manual_review_note);
  if (report.unresolved_medicines?.length) reviewReasons.push(report.unresolved_medicines.join(", "));
  if (report.graph_unmatched_drugs?.length) reviewReasons.push(report.graph_unmatched_drugs.join(", "));

  if (report.requires_manual_review || reviewReasons.length) {
    manualReviewBanner.classList.remove("hidden");
    manualReviewBanner.innerHTML = `<strong>${escapeHtml(t("manualReviewPrefix"))}</strong> ${escapeHtml(
      reviewReasons.join(" | ")
    )}`;
  } else {
    manualReviewBanner.classList.add("hidden");
  }

  if (patientAlerts.length) {
    patientAlertsCard.classList.remove("hidden");
    patientAlertsList.innerHTML = patientAlerts
      .map(
        (a) => `
      <div class="finding-card sev-${escapeHtml(a.severity)}">
        <div class="finding-head">
          <strong>${escapeHtml(a.title)} — ${escapeHtml(a.medicine)} (${escapeHtml(a.ingredient)})</strong>
          <span class="sev-badge sev-${escapeHtml(a.severity)}">${escapeHtml(localizedSeverity(a.severity))}</span>
        </div>
        <div>${escapeHtml(a.reason)}</div>
        <div class="finding-source">${escapeHtml(t("sourceLabel"))}: ${escapeHtml(a.source)}</div>
      </div>`
      )
      .join("");
  } else {
    patientAlertsCard.classList.add("hidden");
  }

  const alerts =
    exp.available && exp.interaction_alerts?.length
      ? exp.interaction_alerts
      : (report.interactions || [])
          .filter((i) => i.severity === "Major" || i.severity === "Moderate")
          .map((i) => ({
            drugs: `${i.drug_a} + ${i.drug_b}`,
            severity: i.severity,
            plain_explanation:
              i.severity === "Major" ? t("fallbackInterMajor") : t("fallbackInterModerate"),
            source_citation: `${i.source} (${i.ddinter_id_a} - ${i.ddinter_id_b})`,
          }));

  if (!alerts.length) {
    interactionCards.innerHTML = `<p class="empty-note">${escapeHtml(t("noInteractions"))}</p>`;
  } else {
    interactionCards.innerHTML = alerts
      .map(
        (a) => `
      <div class="finding-card sev-${escapeHtml(a.severity)}">
        <div class="finding-head">
          <strong>${escapeHtml(a.drugs)}</strong>
          <span class="sev-badge sev-${escapeHtml(a.severity)}">${escapeHtml(localizedSeverity(a.severity))}</span>
        </div>
        <div>${escapeHtml(a.plain_explanation)}</div>
        <div class="finding-source">${escapeHtml(t("sourceLabel"))}: ${escapeHtml(a.source_citation)}</div>
      </div>`
      )
      .join("");
  }

  const dups =
    exp.available && exp.duplicate_salt_alerts?.length
      ? exp.duplicate_salt_alerts
      : (report.duplicate_ingredients || []).map((d) => ({
          ingredient: d.ingredient_name,
          matched_medicines: d.matched_inputs,
          plain_explanation: t("fallbackDup").replace("{ing}", d.ingredient_name),
        }));

  if (!dups.length) {
    duplicateCards.innerHTML = `<p class="empty-note">${escapeHtml(t("noDuplicates"))}</p>`;
  } else {
    duplicateCards.innerHTML = dups
      .map(
        (d) => `
      <div class="finding-card sev-Moderate">
        <div class="finding-head">
          <strong>${escapeHtml(d.ingredient)}</strong>
          <span class="sev-badge sev-Moderate">${escapeHtml(t("duplicateBadge"))}</span>
        </div>
        <div><strong>${escapeHtml(t("medicinesLabel"))}:</strong> ${escapeHtml((d.matched_medicines || []).join(", "))}</div>
        <div style="margin-top:4px;">${escapeHtml(d.plain_explanation)}</div>
      </div>`
      )
      .join("");
  }

  if (redFlags.length) {
    redFlagCard.classList.remove("hidden");
    redFlagList.innerHTML = redFlags
      .map(
        (rf) => `
      <div class="red-flag-block">
        <strong>${escapeHtml(rf.title)}</strong>
        <ul>
          ${(rf.symptoms || []).map((sym) => `<li>${escapeHtml(sym)}</li>`).join("")}
        </ul>
      </div>`
      )
      .join("");
  } else {
    redFlagCard.classList.add("hidden");
  }

  if (dailySchedule) {
    const slotDefs = [
      { key: "morning", icon: "🌅", label: t("slotMorning") },
      { key: "afternoon", icon: "☀️", label: t("slotAfternoon") },
      { key: "night", icon: "🌙", label: t("slotNight") },
      { key: "as_needed", icon: "🆘", label: t("slotAsNeeded") },
      { key: "confirm_with_doctor", icon: "👨‍⚕️", label: t("slotConfirm") },
    ];
    const activeSlots = slotDefs.filter((sDef) => (dailySchedule[sDef.key] || []).length > 0);
    if (activeSlots.length) {
      scheduleCard.classList.remove("hidden");
      scheduleGrid.innerHTML = activeSlots
        .map(
          (sDef) => `
        <div class="slot-col">
          <div class="slot-title"><span aria-hidden="true">${sDef.icon}</span> ${escapeHtml(sDef.label)}</div>
          ${dailySchedule[sDef.key]
            .map(
              (item) => `
            <div class="slot-item">
              <div><strong>💊 ${escapeHtml(item.medicine)}</strong> ${item.dosage ? `(${escapeHtml(item.dosage)})` : ""}</div>
              <div class="chip-meta">${escapeHtml(item.ingredient)} · ${escapeHtml(item.frequency)}</div>
              <div class="slot-tip">🍽️ ${escapeHtml(item.food_tip)}</div>
            </div>`
            )
            .join("")}
        </div>`
        )
        .join("");
    } else {
      scheduleCard.classList.add("hidden");
    }
  } else {
    scheduleCard.classList.add("hidden");
  }

  if (exp.available && exp.questions_for_doctor?.length) {
    questionsCard.classList.remove("hidden");
    questionsList.innerHTML = exp.questions_for_doctor
      .map((q) => `<li>${escapeHtml(q)}</li>`)
      .join("");
  } else {
    questionsCard.classList.add("hidden");
  }

  if (handoff) {
    handoffCard.classList.remove("hidden");
    const localTime = new Date(handoff.timestamp_utc).toLocaleString();
    handoffMeta.textContent = `${t("handoffSubtitle")} · ${localTime}`;
    hashBadge.textContent = `SHA-256: ${handoff.short_id}`;
    const pidHeader = state.patient ? `Patient ID: ${state.patient.id}\n` : "";
    const fullHandoff = pidHeader + handoff.shareable_text;
    handoffPreview.textContent = fullHandoff;
    whatsappShareLink.href = `https://wa.me/?text=${encodeURIComponent(fullHandoff)}`;
    setStatus(handoffStatus, "");
  } else {
    handoffCard.classList.add("hidden");
  }

  rxnormTableWrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>${escapeHtml(t("colInput"))}</th>
          <th>${escapeHtml(t("colIngredient"))}</th>
          <th>${escapeHtml(t("colMatch"))}</th>
          <th>RxCUI</th>
        </tr>
      </thead>
      <tbody>
        ${(report.normalized_drugs || [])
          .map(
            (d) => `
          <tr>
            <td>${escapeHtml(d.input_name)}${d.alias_used ? `<br><small>${escapeHtml(d.alias_used)}</small>` : ""}</td>
            <td>${escapeHtml(d.ingredient_name || t("unresolvedLabel"))}</td>
            <td>${escapeHtml(d.match_method || "—")}</td>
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

  if (!report.interactions?.length) {
    ddinterTableWrap.innerHTML = `<p class="empty-note">${escapeHtml(t("noDdinter"))}</p>`;
  } else {
    ddinterTableWrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>${escapeHtml(t("colDrugA"))}</th>
            <th>${escapeHtml(t("colDrugB"))}</th>
            <th>${escapeHtml(t("colSeverity"))}</th>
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
              <td><span class="sev-badge sev-${escapeHtml(i.severity)}">${escapeHtml(localizedSeverity(i.severity))}</span></td>
              <td>${escapeHtml(i.ddinter_id_a)} / ${escapeHtml(i.ddinter_id_b)}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
  }

  const foundLabels = (report.fda_evidence || []).filter((f) => f.found);
  if (!foundLabels.length) {
    fdaEvidenceWrap.innerHTML = `<p class="empty-note">${escapeHtml(t("noFda"))}</p>`;
  } else {
    fdaEvidenceWrap.innerHTML = foundLabels
      .map(
        (f) => `
      <div class="fda-block">
        <h4>${escapeHtml(f.query.toUpperCase())} ${
          f.source_url
            ? `— <a href="${escapeHtml(f.source_url)}" target="_blank" rel="noopener">OpenFDA</a>`
            : ""
        }</h4>
        ${f.boxed_warning ? `<p><strong>${escapeHtml(t("fdaBoxed"))}:</strong> ${escapeHtml(f.boxed_warning)}</p>` : ""}
        ${f.drug_interactions ? `<p><strong>${escapeHtml(t("fdaInteractions"))}:</strong> ${escapeHtml(f.drug_interactions)}</p>` : ""}
        ${f.warnings_and_cautions ? `<p><strong>${escapeHtml(t("fdaWarnings"))}:</strong> ${escapeHtml(f.warnings_and_cautions)}</p>` : ""}
      </div>`
      )
      .join("");
  }

  disclaimerBox.textContent =
    (exp.available && exp.medical_disclaimer) || t("fallbackDisclaimer");
}

// ---------------- CALENDAR (.ICS) PILL REMINDERS EXPORT ----------------

function formatIcsDate(dateObj, hours, minutes) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    dateObj.getFullYear() +
    pad(dateObj.getMonth() + 1) +
    pad(dateObj.getDate()) +
    "T" +
    pad(hours) +
    pad(minutes) +
    "00"
  );
}

exportIcsBtn.addEventListener("click", () => {
  const schedule = state.lastResponse?.daily_schedule;
  if (!schedule) return;

  const slotTimes = [
    { key: "morning", label: t("slotMorning"), h: 8, m: 0 },
    { key: "afternoon", label: t("slotAfternoon"), h: 13, m: 30 },
    { key: "night", label: t("slotNight"), h: 21, m: 0 },
  ];

  const startDay = new Date();
  startDay.setDate(startDay.getDate() + 1);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Prescription Safety Check//Daily Pill Reminders//EN",
  ];

  slotTimes.forEach((slot) => {
    const items = schedule[slot.key] || [];
    if (!items.length) return;

    const dtStart = formatIcsDate(startDay, slot.h, slot.m);
    const dtEnd = formatIcsDate(startDay, slot.h, slot.m + 15);
    const summary = `${slot.label}: ${items.map((i) => i.medicine).join(", ")}`;
    const desc = items
      .map((i) => `${i.medicine}${i.dosage ? " (" + i.dosage + ")" : ""} - ${i.food_tip}`)
      .join("\\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:rx-${slot.key}-${Date.now()}@prescription-safety.local`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      "RRULE:FREQ=DAILY;COUNT=7",
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      "END:VEVENT"
    );
  });

  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "daily-pill-schedule.ics";
  a.click();
  URL.revokeObjectURL(url);
});

copyHandoffBtn.addEventListener("click", async () => {
  const text = handoffPreview.textContent;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    setStatus(handoffStatus, t("copiedMsg"));
  } catch (err) {
    setStatus(handoffStatus, err.message, true);
  }
});

printReportBtn.addEventListener("click", () => window.print());

downloadJsonBtn.addEventListener("click", () => {
  if (!state.lastResponse) return;
  const shortId = state.lastResponse.handoff_receipt?.short_id || "report";
  const blob = new Blob([JSON.stringify(state.lastResponse, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `prescription-safety-${shortId}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// ---------------- UNIFIED MULTILINGUAL VOICE ENGINE (FAST 2-STAGE STREAMING + CACHE) ----------------

let speechSessionId = 0;
let activeAudioResolver = null;
const audioBlobCache = new Map();

function buildSpeechText(data) {
  const exp = data?.explanation;
  const parts = [];
  if (exp?.available) {
    parts.push(exp.headline, exp.risk_summary);
  } else {
    parts.push(resultHeadline.textContent, resultSummary.textContent);
  }
  (state.lastCrossAlerts || []).forEach((ca) => {
    const desc =
      ca.type === "interaction"
        ? t("crossInterDesc").replace("{newM}", ca.newMed).replace("{oldM}", ca.oldMed)
        : t("crossDupDesc")
            .replace("{newM}", ca.newMed)
            .replace("{oldM}", ca.oldMed)
            .replace("{ing}", ca.ingredient || "");
    parts.push(desc);
  });
  if (exp?.available) {
    (exp.interaction_alerts || []).forEach((a) => parts.push(`${a.drugs}. ${a.plain_explanation}`));
    (exp.duplicate_salt_alerts || []).forEach((d) => parts.push(d.plain_explanation));
    if (exp.manual_review_note) parts.push(exp.manual_review_note);
  }
  (data?.patient_alerts || []).forEach((a) => parts.push(`${a.title}. ${a.reason}`));
  (data?.red_flag_warnings || []).forEach((rf) => {
    parts.push(rf.title);
    if (rf.symptoms?.length) parts.push(rf.symptoms.slice(0, 2).join(". "));
  });
  parts.push(disclaimerBox.textContent);
  return parts.filter(Boolean).join(" ").slice(0, 3400);
}

function splitIntoSpeechChunks(rawText) {
  const clean = String(rawText || "").replace(/\s+/g, " ").trim().slice(0, 3400);
  if (!clean) return [];
  if (clean.length <= 240) return [clean];

  const sentences = (clean.match(/[^.।!?]+[.।!?]*\s*/g) || [clean])
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    const cut = clean.lastIndexOf(" ", 220);
    const idx = cut > 80 ? cut : 220;
    return [clean.slice(0, idx).trim(), clean.slice(idx).trim()].filter(Boolean);
  }

  const chunks = [];
  let current = "";
  for (const sentence of sentences) {
    const limit = chunks.length === 0 ? 220 : 950;
    if (current && current.length + 1 + sentence.length > limit) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function fetchTtsBlob(chunkText, langCode) {
  const cacheKey = `${langCode}::${chunkText}`;
  if (audioBlobCache.has(cacheKey)) return audioBlobCache.get(cacheKey);

  const res = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: chunkText, language: langCode }),
  });
  if (!res.ok) throw new Error(`TTS returned ${res.status}`);

  const engine = res.headers.get("X-TTS-Engine") || "backend-tts";
  const blob = await res.blob();
  const entry = { blob, engine };

  if (audioBlobCache.size >= 40) {
    const oldestKey = audioBlobCache.keys().next().value;
    audioBlobCache.delete(oldestKey);
  }
  audioBlobCache.set(cacheKey, entry);
  return entry;
}

function setAudioPlayingUi(isPlaying, isResultBanner = false) {
  stopGlobalAudioBtn.classList.toggle("hidden", !isPlaying);
  if (isResultBanner) {
    readAloudBtn.classList.toggle("hidden", isPlaying);
    stopAloudBtn.classList.toggle("hidden", !isPlaying);
  } else if (!isPlaying) {
    readAloudBtn.classList.remove("hidden");
    stopAloudBtn.classList.add("hidden");
  }
}

function stopSpeaking() {
  speechSessionId += 1;
  if (activeAudioResolver) {
    const resolveNow = activeAudioResolver;
    activeAudioResolver = null;
    resolveNow("cancelled");
  }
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
  readAloudLabel.textContent = t("readAloudBtn");
  hearGuideBtn.disabled = false;
  hearProfileOptionsBtn.disabled = false;
  if (state.isRecordingProfile && state.profileRecognition) {
    state.profileAborted = true;
    const rec = state.profileRecognition;
    state.profileRecognition = null;
    try { rec.abort(); } catch (_) { try { rec.stop(); } catch (_) {} }
    state.isRecordingProfile = false;
    speakProfileLabel.textContent = t("speakProfileBtn");
    speakProfileBtn.classList.remove("btn-recording");
  }
  if (typeof setProfileStopVisible === "function") setProfileStopVisible(false);
  setAudioPlayingUi(false, true);
}
window.__rxStopAppAudio = stopSpeaking;

function speakWithBrowserFallback(text, langCode, isResultBanner = false) {
  if (!("speechSynthesis" in window)) return;
  const locale = LANG_LOCALE[langCode] || "en-IN";
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;

  const voices = window.speechSynthesis.getVoices();
  const matchingVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langCode));
  if (matchingVoice) utterance.voice = matchingVoice;

  utterance.onstart = () => setAudioPlayingUi(true, isResultBanner);
  utterance.onend = stopSpeaking;
  utterance.onerror = stopSpeaking;
  window.speechSynthesis.speak(utterance);
}

function playAudioBlob(blob, mySession, { isResultBanner, engine }) {
  return new Promise((resolve, reject) => {
    if (mySession !== speechSessionId) {
      resolve("cancelled");
      return;
    }

    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    state.currentAudio = audio;
    state.currentAudioUrl = audioUrl;
    activeAudioResolver = resolve;

    const cleanup = () => {
      if (activeAudioResolver === resolve) activeAudioResolver = null;
      if (state.currentAudio === audio) state.currentAudio = null;
      if (state.currentAudioUrl === audioUrl) state.currentAudioUrl = null;
      URL.revokeObjectURL(audioUrl);
    };

    audio.onplay = () => {
      if (mySession !== speechSessionId) {
        audio.pause();
        cleanup();
        resolve("cancelled");
        return;
      }
      readAloudBtn.disabled = false;
      readAloudLabel.textContent = t("readAloudBtn");
      hearGuideBtn.disabled = false;
      hearProfileOptionsBtn.disabled = false;
      setAudioPlayingUi(true, isResultBanner);
      if (isResultBanner && state.devMode && engine) {
        ttsHint.textContent = `Audio engine: ${engine}`;
        ttsHint.classList.remove("hidden");
      }
    };

    audio.onended = () => {
      cleanup();
      resolve("ended");
    };

    audio.onerror = () => {
      cleanup();
      reject(new Error("Audio playback error"));
    };

    audio.play().catch((err) => {
      cleanup();
      reject(err);
    });
  });
}

async function speakAudioText(text, langCode, { isResultBanner = false } = {}) {
  const chunks = splitIntoSpeechChunks(text);
  if (!chunks.length) return;

  stopSpeaking();
  const mySession = speechSessionId;

  if (isResultBanner) {
    readAloudBtn.disabled = true;
    readAloudLabel.textContent = t("generatingVoiceBtn");
  } else {
    hearGuideBtn.disabled = true;
  }
  ttsHint.classList.add("hidden");

  try {
    let nextPromise = fetchTtsBlob(chunks[0], langCode);

    for (let i = 0; i < chunks.length; i++) {
      const currentEntry = await nextPromise;
      if (mySession !== speechSessionId) return;

      if (i + 1 < chunks.length) {
        nextPromise = fetchTtsBlob(chunks[i + 1], langCode).catch(() => null);
      }

      if (!currentEntry) {
        speakWithBrowserFallback(chunks.slice(i).join(" "), langCode, isResultBanner);
        return;
      }

      const outcome = await playAudioBlob(currentEntry.blob, mySession, {
        isResultBanner,
        engine: currentEntry.engine,
      });
      if (outcome === "cancelled" || mySession !== speechSessionId) return;
    }

    if (mySession === speechSessionId) stopSpeaking();
  } catch (_) {
    if (mySession !== speechSessionId) return;
    readAloudBtn.disabled = false;
    readAloudLabel.textContent = t("readAloudBtn");
    hearGuideBtn.disabled = false;
    hearProfileOptionsBtn.disabled = false;
    speakWithBrowserFallback(chunks.join(" "), langCode, isResultBanner);
  }
}

hearGuideBtn.addEventListener("click", () => {
  speakAudioText(t("guideSpeech"), languageSelect.value || "en", { isResultBanner: false });
});

readAloudBtn.addEventListener("click", () => {
  if (!state.lastResponse) return;
  const langCode = languageSelect.value || state.lastResponse.language || "en";
  speakAudioText(buildSpeechText(state.lastResponse), langCode, { isResultBanner: true });
});

stopAloudBtn.addEventListener("click", stopSpeaking);
stopGlobalAudioBtn.addEventListener("click", stopSpeaking);

if ("speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
}

// ---------------- STARTUP INITIALIZATION & MAGIC LINK AUTO-LOGIN ----------------

state.localCabinet = loadLocalCabinet();

try {
  state.largeText = localStorage.getItem(STORAGE_KEYS.largeText) === "1";
  state.autoVoice = localStorage.getItem(STORAGE_KEYS.autoVoice) === "1";
  const savedLang = localStorage.getItem(STORAGE_KEYS.language);
  if (savedLang && UI_TRANSLATIONS[savedLang]) {
    languageSelect.value = savedLang;
    _userOrProfileLockedLang = true;
  }
  const savedPid = localStorage.getItem(STORAGE_KEYS.lastPatientId);
  if (savedPid) {
    patientIdInput.value = savedPid;
  }
} catch (_) {}

applyUiLanguage();
applyDevModeVisibility();
renderHistoryBar();

// --- GEO_LANG_AUTO_DETECT ---
function _showGeoLangToast(lang, region) {
  const existing = document.getElementById("geoLangToast");
  if (existing) existing.remove();
  const labels = {
    te: "\u0C24\u0C46\u0C32\u0C41\u0C17\u0C41",
    ta: "\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD",
    hi: "\u0939\u093F\u0928\u094D\u0926\u0940",
  };
  const langName = labels[lang] || lang.toUpperCase();
  const toast = document.createElement("div");
  toast.id = "geoLangToast";
  toast.setAttribute("role", "status");
  Object.assign(toast.style, {
    position: "fixed", bottom: "16px", left: "50%", transform: "translateX(-50%)",
    zIndex: "9999", display: "flex", alignItems: "center", gap: "10px",
    padding: "10px 14px", borderRadius: "999px", background: "#0f172a", color: "#f8fafc",
    fontSize: "14px", boxShadow: "0 10px 25px rgba(0,0,0,0.3)", maxWidth: "92vw",
    border: "1px solid rgba(148,163,184,0.35)"
  });
  const msg = document.createElement("span");
  msg.textContent = langName;
  const enBtn = document.createElement("button");
  enBtn.type = "button";
  enBtn.textContent = "English";
  Object.assign(enBtn.style, {
    background: "#38bdf8", color: "#0f172a", border: "none", borderRadius: "999px",
    padding: "4px 10px", fontWeight: "700", cursor: "pointer", fontSize: "13px"
  });
  enBtn.addEventListener("click", () => {
    languageSelect.value = "en";
    languageSelect.dispatchEvent(new Event("change", { bubbles: true }));
    toast.remove();
  });
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "\u2715";
  closeBtn.setAttribute("aria-label", "Dismiss");
  Object.assign(closeBtn.style, {
    background: "transparent", color: "#cbd5e1", border: "none",
    cursor: "pointer", fontSize: "14px", padding: "0 4px"
  });
  closeBtn.addEventListener("click", () => toast.remove());
  toast.append(msg, enBtn, closeBtn);
  document.body.appendChild(toast);
  setTimeout(() => { if (toast.isConnected) toast.remove(); }, 12000);
}

function _applyAutoDetectedLanguage(lang, region) {
  if (!lang || !UI_TRANSLATIONS[lang] || languageSelect.value === lang) return;
  _isAutoLanguageSwitch = true;
  try {
    languageSelect.value = lang;
    languageSelect.dispatchEvent(new Event("change", { bubbles: true }));
  } finally {
    _isAutoLanguageSwitch = false;
  }
  if (lang !== "en") _showGeoLangToast(lang, region);
}

(async function autoDetectRegionalLanguage() {
  const params = new URLSearchParams(window.location.search);
  const debugIp = params.get("debug_ip");
  const debugRegion = params.get("debug_region");
  const isDebug = Boolean(debugIp || debugRegion);
  if (!isDebug && _userOrProfileLockedLang) return;
  if (!isDebug && (window.location.hash || "").startsWith("#rx=")) return;

  if (!isDebug) {
    const browserLangs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages : [navigator.language];
    for (const raw of browserLangs) {
      const code = String(raw || "").toLowerCase().split("-")[0];
      if (code && code !== "en" && UI_TRANSLATIONS[code]) {
        _applyAutoDetectedLanguage(code, null);
        return;
      }
    }
  }

  const STATE_MAP = {
    "andhra pradesh": "te", "telangana": "te",
    "tamil nadu": "ta", "puducherry": "ta", "pondicherry": "ta",
    "uttar pradesh": "hi", "bihar": "hi", "madhya pradesh": "hi",
    "rajasthan": "hi", "delhi": "hi", "nct of delhi": "hi",
    "national capital territory of delhi": "hi", "haryana": "hi",
    "jharkhand": "hi", "chhattisgarh": "hi", "uttarakhand": "hi",
    "himachal pradesh": "hi", "chandigarh": "hi",
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const qs = new URLSearchParams();
    if (debugIp) qs.set("debug_ip", debugIp);
    if (debugRegion) qs.set("debug_region", debugRegion);
    const url = qs.toString() ? `/api/detect-language?${qs}` : "/api/detect-language";
    const res = await fetch(url, { signal: ctrl.signal });
    let data = res.ok ? await res.json() : null;
    if (!isDebug && (!data || data.source === "fallback" || (!data.region && data.lang === "en"))) {
      try {
        const gRes = await fetch("https://get.geojs.io/v1/ip/geo.json", { signal: ctrl.signal });
        if (gRes.ok) {
          const g = await gRes.json();
          const cc = String(g.country_code || "").toUpperCase();
          const reg = String(g.region || "").trim();
          const mapped = cc === "IN" ? (STATE_MAP[reg.toLowerCase()] || "en") : "en";
          data = { lang: mapped, region: reg || null, source: "geojs-client" };
        }
      } catch (_) {}
    }
    if (!isDebug && _userOrProfileLockedLang) return;
    if (data && data.lang && UI_TRANSLATIONS[data.lang]) {
      _applyAutoDetectedLanguage(data.lang, data.region || null);
    }
  } catch (_) {
  } finally {
    clearTimeout(timer);
  }
})();

// Auto-unlock profile if opened via a 1-Tap WhatsApp Magic Link or QR Card (#rx=...&k=...)
(function handleMagicHashLogin() {
  const hash = window.location.hash || "";
  if (!hash.startsWith("#")) return;
  const params = new URLSearchParams(hash.slice(1));
  const rx = params.get("rx");
  const k = params.get("k");
  if (rx && k) {
    // Strip PIN from address bar immediately for privacy
    try {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch (_) {}
    patientIdInput.value = rx.toUpperCase();
    loginWithPatientCredentials(rx, k, { fromMagicLink: true });
  }
})();