(() => {
  if (window.__rxWorkspaceTabsV1) return;
  window.__rxWorkspaceTabsV1 = true;

  const COPY = {
    en: {
      overview: "Choose what you want to do right now — clean, one focus at a time:",
      allBtn: "Show All",
      allBtnActive: "Showing All",
      tabs: {
        quick: { title: "🏠 Quick Check", desc: "Photo, Voice Doctor & 3D Stage" },
        daily: { title: "💊 Daily Meds", desc: "Ongoing pills, PIN & QR Card" },
        full: { title: "🔎 Rx & Substitutes", desc: "242K brands, Health Info & Report" },
        community: { title: "🌟 Community", desc: "Stories, Register & Feedback" },
      },
      medsBadge: (n) => `${n} saved`,
      subBadge: "242K DB",
      liveBadge: "Live",
      storiesBadge: "Top 10",
    },
    hi: {
      overview: "चुनें कि आप अभी क्या करना चाहते हैं — साफ़ और आसान:",
      allBtn: "सब दिखाएं",
      allBtnActive: "सब दिख रहा है",
      tabs: {
        quick: { title: "🏠 क्विक जांच", desc: "फोटो, वॉयस डॉक्टर व 3D स्टेज" },
        daily: { title: "💊 रोज़ाना दवाएं", desc: "मेरी दवाएं, PIN व QR कार्ड" },
        full: { title: "🔎 दवा व सस्ते विकल्प", desc: "242K ब्रांड, स्वास्थ्य व रिपोर्ट" },
        community: { title: "🌟 कम्युनिटी", desc: "अनुभव, रजिस्टर व फीडबैक" },
      },
      medsBadge: (n) => `${n} सेव`,
      subBadge: "242K DB",
      liveBadge: "लाइव",
      storiesBadge: "टॉप 10",
    },
    te: {
      overview: "మీరు ఇప్పుడు ఏమి చేయాలనుకుంటున్నారో ఎంచుకోండి:",
      allBtn: "అన్నీ చూపు",
      allBtnActive: "అన్నీ కనిపిస్తున్నాయి",
      tabs: {
        quick: { title: "🏠 త్వరగా తనిఖీ", desc: "ఫోటో, వాయిస్ డాక్టర్ & 3D స్టేజ్" },
        daily: { title: "💊 రోజువారీ మందులు", desc: "నా మందులు, PIN & QR కార్డ్" },
        full: { title: "🔎 పూర్తి Rx & ప్రత్యామ్నాయాలు", desc: "242K బ్రాండ్లు, ఆరోగ్య వివరాలు" },
        community: { title: "🌟 కమ్యూనిటీ", desc: "అనుభవాలు, రిజిస్టర్ & ఫీడ్‌బ్యాక్" },
      },
      medsBadge: (n) => `${n} సేవ్`,
      subBadge: "242K DB",
      liveBadge: "లైవ్",
      storiesBadge: "టాప్ 10",
    },
    ta: {
      overview: "இப்போது நீங்கள் என்ன செய்ய விரும்புகிறீர்கள் என்பதைத் தேர்ந்தெடுக்கவும்:",
      allBtn: "அனைத்தும் காட்டு",
      allBtnActive: "அனைத்தும் தெரிகிறது",
      tabs: {
        quick: { title: "🏠 விரைவு சரிபார்ப்பு", desc: "புகைப்படம், குரல் மருத்துவர் & 3D" },
        daily: { title: "💊 தினசரி மருந்துகள்", desc: "என் மருந்துகள், PIN & QR அட்டை" },
        full: { title: "🔎 முழு Rx & மாற்றுகள்", desc: "242K மருந்துகள், உடல்நல விவரம்" },
        community: { title: "🌟 கம்யூனிட்டி", desc: "அனுபவங்கள், பதிவு & கருத்து" },
      },
      medsBadge: (n) => `${n} சேமிப்பு`,
      subBadge: "242K DB",
      liveBadge: "நேரடி",
      storiesBadge: "முதல் 10",
    },
  };

  let activeTab = "quick";

  function getLang() {
    const v = document.getElementById("languageSelect")?.value || "en";
    return COPY[v] ? v : "en";
  }

  function t(k) {
    const l = getLang();
    return (COPY[l] && COPY[l][k]) || COPY.en[k] || k;
  }

  function countSavedDailyMeds() {
    try {
      const raw = JSON.parse(localStorage.getItem("rx_safety_local_cabinet_v1") || "null");
      if (raw && Array.isArray(raw.active_meds)) return raw.active_meds.length;
    } catch (_) {}
    return 0;
  }

  function classifySection(el) {
    if (!el || el.id === "rxwNavShell") return "always";
    if (el.id === "rxHubRoot") return "quick";
    if (el.id === "patientCard" || el.id === "historyBar") return "daily";
    if (el.id === "rxsStoriesCard" || el.id === "rxcBar" || el.classList?.contains("rxc-bar")) return "community";
    if (
      el.id === "rxuBar" ||
      el.id === "resultsSection" ||
      el.classList?.contains("voice-guide-bar") ||
      el.querySelector?.("#dropZone, #chipsContainer, #speakProfileBtn")
    ) {
      return "full";
    }
    if (el.id === "metricsPanel" || el.querySelector?.("#toggleDevModeBtn")) return "full";
    return "full";
  }

  function applyTabVisibility() {
    const mainEl = document.querySelector("main.container") || document.querySelector("main");
    if (!mainEl) return;

    const resultsSec = document.getElementById("resultsSection");
    const hasVisibleResults = resultsSec && !resultsSec.classList.contains("hidden");

    Array.from(mainEl.children).forEach((child) => {
      if (child.id === "rxwNavShell") return;
      const bucket = classifySection(child);
      if (activeTab === "all" || bucket === "always") {
        child.classList.remove("rxw-tab-hidden");
        return;
      }
      // Show safety results on whichever check tab is open if results were just generated
      if (child.id === "resultsSection" && hasVisibleResults && (activeTab === "full" || activeTab === "quick")) {
        child.classList.remove("rxw-tab-hidden");
        return;
      }
      child.classList.toggle("rxw-tab-hidden", bucket !== activeTab);
    });

    document.querySelectorAll(".rxw-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === activeTab);
      btn.setAttribute("aria-selected", String(btn.dataset.tab === activeTab));
    });
    const allBtn = document.getElementById("rxwAllBtn");
    if (allBtn) {
      allBtn.classList.toggle("active", activeTab === "all");
      allBtn.textContent = activeTab === "all" ? t("allBtnActive") : t("allBtn");
    }
  }

  function switchWorkspaceTab(tabName, { scrollTop = false } = {}) {
    if (!["quick", "daily", "full", "community", "all"].includes(tabName)) return;
    activeTab = tabName;
    applyTabVisibility();
    if (scrollTop) {
      document.getElementById("rxwNavShell")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  window.__rxSwitchTab = switchWorkspaceTab;

  function renderNavLabels() {
    const nav = document.getElementById("rxwNavShell");
    if (!nav) return;
    document.getElementById("rxwOverviewHint").textContent = t("overview");
    const tabs = t("tabs");
    ["quick", "daily", "full", "community"].forEach((k) => {
      const tt = document.getElementById(`rxwTabTitle_${k}`);
      const td = document.getElementById(`rxwTabDesc_${k}`);
      if (tt) tt.textContent = tabs[k].title;
      if (td) td.textContent = tabs[k].desc;
    });
    const qPill = document.getElementById("rxwTabPill_quick");
    const dPill = document.getElementById("rxwTabPill_daily");
    const fPill = document.getElementById("rxwTabPill_full");
    const cPill = document.getElementById("rxwTabPill_community");
    if (qPill) qPill.textContent = t("liveBadge");
    if (dPill) dPill.textContent = t("medsBadge")(countSavedDailyMeds());
    if (fPill) fPill.textContent = t("subBadge");
    if (cPill) cPill.textContent = t("storiesBadge");
    applyTabVisibility();
  }

  function mountWorkspaceNav() {
    const mainEl = document.querySelector("main.container") || document.querySelector("main");
    if (!mainEl || document.getElementById("rxwNavShell")) return;

    const nav = document.createElement("nav");
    nav.id = "rxwNavShell";
    nav.className = "rxw-nav-shell no-print";
    nav.setAttribute("aria-label", "App Sections");
    nav.innerHTML = `
      <div class="rxw-overview-top">
        <span id="rxwOverviewHint" class="rxw-overview-hint"></span>
        <button id="rxwAllBtn" type="button" class="rxw-all-toggle"></button>
      </div>
      <div class="rxw-tabs" role="tablist">
        <button type="button" role="tab" class="rxw-tab active" data-tab="quick">
          <span class="rxw-tab-head"><span id="rxwTabTitle_quick" class="rxw-tab-title"></span><span id="rxwTabPill_quick" class="rxw-tab-pill"></span></span>
          <span id="rxwTabDesc_quick" class="rxw-tab-desc"></span>
        </button>
        <button type="button" role="tab" class="rxw-tab" data-tab="daily">
          <span class="rxw-tab-head"><span id="rxwTabTitle_daily" class="rxw-tab-title"></span><span id="rxwTabPill_daily" class="rxw-tab-pill"></span></span>
          <span id="rxwTabDesc_daily" class="rxw-tab-desc"></span>
        </button>
        <button type="button" role="tab" class="rxw-tab" data-tab="full">
          <span class="rxw-tab-head"><span id="rxwTabTitle_full" class="rxw-tab-title"></span><span id="rxwTabPill_full" class="rxw-tab-pill"></span></span>
          <span id="rxwTabDesc_full" class="rxw-tab-desc"></span>
        </button>
        <button type="button" role="tab" class="rxw-tab" data-tab="community">
          <span class="rxw-tab-head"><span id="rxwTabTitle_community" class="rxw-tab-title"></span><span id="rxwTabPill_community" class="rxw-tab-pill"></span></span>
          <span id="rxwTabDesc_community" class="rxw-tab-desc"></span>
        </button>
      </div>
    `;

    mainEl.prepend(nav);

    nav.querySelectorAll(".rxw-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchWorkspaceTab(btn.dataset.tab, { scrollTop: false }));
    });
    document.getElementById("rxwAllBtn").addEventListener("click", () => {
      switchWorkspaceTab(activeTab === "all" ? "quick" : "all");
    });

    // Smart cross-tab routing so zero existing buttons ever feel disconnected
    document.addEventListener("click", (e) => {
      if (e.target?.closest?.("#rxhStartVideoBtn")) {
        switchWorkspaceTab("full");
      } else if (e.target?.closest?.("#rxhDailyCheckBtn")) {
        switchWorkspaceTab("full");
      } else if (e.target?.closest?.("#rxhEndBtn")) {
        try { window.__rxStopAppAudio?.(); } catch (_) {}
      }
    }, true);

    document.getElementById("fileInput")?.addEventListener("change", (e) => {
      if (e.target?.files?.length) {
        switchWorkspaceTab("full");
      }
    });

    // Re-apply visibility cleanly whenever dynamic widgets mount or results appear
    const mo = new MutationObserver(() => {
      if (mainEl.firstElementChild !== nav) mainEl.prepend(nav);
      applyTabVisibility();
    });
    mo.observe(mainEl, { childList: true });

    const resSec = document.getElementById("resultsSection");
    if (resSec) {
      const rmo = new MutationObserver(() => applyTabVisibility());
      rmo.observe(resSec, { attributes: true, attributeFilter: ["class"] });
    }

    const medsEl = document.getElementById("ongoingMedsList");
    if (medsEl) {
      const mmo = new MutationObserver(() => renderNavLabels());
      mmo.observe(medsEl, { childList: true, subtree: true });
    }

    document.getElementById("languageSelect")?.addEventListener("change", renderNavLabels);

    // If URL has a Patient ID magic link (?pid=...), open Daily Meds automatically
    if (new URLSearchParams(window.location.search).get("pid")) {
      activeTab = "daily";
    }

    renderNavLabels();
    setTimeout(() => {
      if (mainEl.firstElementChild !== nav) mainEl.prepend(nav);
      applyTabVisibility();
    }, 650);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountWorkspaceNav);
  } else {
    mountWorkspaceNav();
  }
})();
