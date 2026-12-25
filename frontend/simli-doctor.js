(() => {
  if (window.__rxSimliDoctorV17) return;
  window.__rxSimliDoctorV17 = true;

  const origFetch = window.fetch.bind(window);
  const origPlay = HTMLAudioElement.prototype.play;
  const LOCALE = { en: "en-IN", hi: "hi-IN", te: "te-IN", ta: "ta-IN" };

  const SIM_COPY = {
    en: {
      btnShow: "\ud83c\udfa5 Live AI Doctor",
      btnHide: "\ud83c\udfa5 Hide Video",
      livePill: "LIVE VIDEO",
      standbyPill: "STANDBY (0 MIN USED)",
      ovTitle: "Live Conversational AI Doctor",
      ovSub: "Click Start Live Video, then tap Talk to Doctor, type, or tap a quick question.",
      title: "\ud83c\udfa5 Live AI Video Doctor (2-Way Tablet Q&A)",
      close: "\u2715 Close",
      sub: "Ask about any of 242K Indian tablets, clashes, or cheaper exact-salt substitutes. Unrelated non-medicine questions are politely declined.",
      start: "\u25b6 Start Live Video",
      micIdle: "\ud83c\udfa4 Talk to Doctor",
      micLive: "\ud83d\udd34 Listening (click to send)",
      send: "Ask",
      end: "\u23f9 End Call",
      autoLabel: "Auto-listen after doctor replies (continuous conversation)",
      askPh: "Ask about any tablet (e.g. Dolo 650 and Crocin clash? / Cheaper for Augmentin 625?)...",
      youLbl: "You",
      docLbl: "Doctor",
      chips: [
        { label: "Dolo 650 + Crocin clash?", q: "Can I take Dolo 650 and Crocin together?" },
        { label: "Cheaper for Augmentin 625?", q: "Tell me about Augmentin 625 and cheaper option" },
        { label: "Pan 40 timing?", q: "When should I take Pan 40 tablet?" },
        { label: "Test off-topic (Cricket)", q: "Who won the cricket match yesterday?" },
      ],
      readyLog: "Ready \u2014 start live video or ask a tablet question below.",
      reqToken: "Requesting secure video session...",
      loadingClient: "Loading live video client...",
      connecting: "Connecting photorealistic video stream...",
      liveLog: "Live (up to 3 min idle)! Tap Talk to Doctor, type, or tap a chip below.",
      speaking: "Doctor is replying...",
      listening: "Listening... speak clearly, then pause 3s or click the red button to send.",
      hearingVoice: "Hearing your voice... pause 3s or click the red button to send.",
      transcribing: "Understanding your voice...",
      stopped: "Video stopped (0 Simli minutes running). Text/Voice Q&A still works via Audio Orb.",
      ended: "Video session ended. Click Start Live Video to reconnect.",
      micNoKey: "Open http://localhost:8001 in Google Chrome for browser voice (or add GEMINI_API_KEY / GROQ_API_KEY in .env for universal mic fallback).",
      micDenied: "Microphone blocked \u2014 allow Microphone permission in your browser (or open http://localhost:8001 in Google Chrome).",
      micNoSpeech: "Could not hear clear words \u2014 click Talk to Doctor, speak close to the mic, and pause (or type below).",
      micNoHw: "No microphone detected on this PC \u2014 type your question or tap a quick chip below.",
      avatars: { doctor: "Doctor", zahra: "Zahra", tina: "Tina", anna: "Anna", daniel: "Daniel" },
      greeting: "Hello! I am your medicine safety doctor. Ask me about any Indian tablet, drug clashes, or cheaper exact-salt substitutes.",
    },
    hi: {
      btnShow: "\ud83c\udfa5 \u0932\u093e\u0907\u0935 AI \u0921\u0949\u0915\u094d\u091f\u0930",
      btnHide: "\ud83c\udfa5 \u0935\u0940\u0921\u093f\u092f\u094b \u091b\u093f\u092a\u093e\u090f\u0902",
      livePill: "\u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b",
      standbyPill: "\u0924\u0948\u092f\u093e\u0930 (0 \u092e\u093f\u0928\u091f)",
      ovTitle: "\u0932\u093e\u0907\u0935 AI \u0926\u0935\u093e \u0921\u0949\u0915\u094d\u091f\u0930",
      ovSub: "\u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0921\u0949\u0915\u094d\u091f\u0930 \u0938\u0947 \u091f\u0948\u092c\u0932\u0947\u091f \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u092c\u093e\u0924 \u0915\u0930\u0947\u0902\u0964",
      title: "\ud83c\udfa5 \u0932\u093e\u0907\u0935 AI \u0935\u0940\u0921\u093f\u092f\u094b \u0921\u0949\u0915\u094d\u091f\u0930",
      close: "\u2715 \u092c\u0902\u0926 \u0915\u0930\u0947\u0902",
      sub: "2.42 \u0932\u093e\u0916 \u092d\u093e\u0930\u0924\u0940\u092f \u091f\u0948\u092c\u0932\u0947\u091f, \u091f\u0915\u0930\u093e\u0935 \u092f\u093e \u0938\u0938\u094d\u0924\u0947 \u0935\u093f\u0915\u0932\u094d\u092a \u092a\u0942\u091b\u0947\u0902\u0964 \u0926\u0935\u093e \u0938\u0947 \u0905\u0932\u0917 \u0938\u0935\u093e\u0932\u094b\u0902 \u092a\u0930 \u0921\u0949\u0915\u094d\u091f\u0930 \u092e\u0928\u093e \u0915\u0930\u0947\u0902\u0917\u0940\u0964",
      start: "\u25b6 \u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902",
      micIdle: "\ud83c\udfa4 \u0921\u0949\u0915\u094d\u091f\u0930 \u0938\u0947 \u092c\u094b\u0932\u0915\u0930 \u092a\u0942\u091b\u0947\u0902",
      micLive: "\ud83d\udd34 \u0938\u0941\u0928 \u0930\u0939\u0940 \u0939\u0948\u0902 (\u092d\u0947\u091c\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0926\u092c\u093e\u090f\u0902)",
      send: "\u092a\u0942\u091b\u0947\u0902",
      end: "\u23f9 \u0915\u0949\u0932 \u092c\u0902\u0926 \u0915\u0930\u0947\u0902",
      autoLabel: "\u091c\u0935\u093e\u092c \u0915\u0947 \u092c\u093e\u0926 \u0905\u092a\u0928\u0947 \u0906\u092a \u092b\u093f\u0930 \u0938\u0941\u0928\u0947\u0902",
      askPh: "\u0915\u093f\u0938\u0940 \u092d\u0940 \u091f\u0948\u092c\u0932\u0947\u091f \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u092a\u0942\u091b\u0947\u0902 (Dolo 650, Augmentin 625, Pan 40)...",
      youLbl: "\u0906\u092a",
      docLbl: "\u0921\u0949\u0915\u094d\u091f\u0930",
      chips: [
        { label: "Dolo 650 + Crocin?", q: "Can I take Dolo 650 and Crocin together?" },
        { label: "Augmentin 625 \u0938\u0938\u094d\u0924\u093e \u0935\u093f\u0915\u0932\u094d\u092a?", q: "Augmentin 625 cheaper substitute" },
        { label: "Pan 40 \u0915\u092c \u0932\u0947\u0902?", q: "Pan 40 timing before food" },
        { label: "\u0905\u0932\u0917 \u0938\u0935\u093e\u0932 (Cricket)", q: "Who won the cricket match?" },
      ],
      readyLog: "\u0924\u0948\u092f\u093e\u0930 \u2014 \u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902 \u092f\u093e \u0928\u0940\u091a\u0947 \u092a\u0942\u091b\u0947\u0902\u0964",
      reqToken: "\u0935\u0940\u0921\u093f\u092f\u094b \u0938\u0947\u0936\u0928 \u091c\u094b\u0921\u093c\u093e \u091c\u093e \u0930\u0939\u093e \u0939\u0948...",
      loadingClient: "\u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0932\u094b\u0921 \u0939\u094b \u0930\u0939\u093e \u0939\u0948...",
      connecting: "\u0932\u093e\u0907\u0935 \u0921\u0949\u0915\u094d\u091f\u0930 \u0938\u0947 \u091c\u0941\u0921\u093c \u0930\u0939\u0947 \u0939\u0948\u0902...",
      liveLog: "\u0932\u093e\u0907\u0935! \u092c\u094b\u0932\u0915\u0930 \u092f\u093e \u0932\u093f\u0916\u0915\u0930 \u091f\u0948\u092c\u0932\u0947\u091f \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u092a\u0942\u091b\u0947\u0902\u0964",
      speaking: "\u0921\u0949\u0915\u094d\u091f\u0930 \u091c\u0935\u093e\u092c \u0926\u0947 \u0930\u0939\u0940 \u0939\u0948\u0902...",
      listening: "\u0938\u0941\u0928 \u0930\u0939\u0940 \u0939\u0948\u0902... \u0938\u093e\u092b \u092c\u094b\u0932\u0947\u0902\u0964",
      hearingVoice: "\u0906\u092a\u0915\u0940 \u0906\u0935\u093e\u091c\u093c \u0938\u0941\u0928 \u0930\u0939\u0940 \u0939\u0948\u0902...",
      transcribing: "\u0906\u092a\u0915\u0940 \u0906\u0935\u093e\u091c\u093c \u0938\u092e\u091d \u0930\u0939\u0940 \u0939\u0948\u0902...",
      stopped: "\u0935\u0940\u0921\u093f\u092f\u094b \u092c\u0902\u0926\u0964",
      ended: "\u0935\u0940\u0921\u093f\u092f\u094b \u0938\u0947\u0936\u0928 \u0938\u092e\u093e\u092a\u094d\u0924 \u0939\u0941\u0906\u0964",
      micNoKey: "Google Chrome \u092e\u0947\u0902 \u0916\u094b\u0932\u0947\u0902 \u092f\u093e .env \u092e\u0947\u0902 GEMINI_API_KEY / GROQ_API_KEY \u091c\u094b\u0921\u093c\u0947\u0902\u0964",
      micDenied: "\u092e\u093e\u0907\u0915 \u092c\u094d\u0932\u0949\u0915 \u0939\u0948 \u2014 Chrome \u092e\u0947\u0902 Microphone Allow \u0915\u0930\u0947\u0902\u0964",
      micNoSpeech: "\u0906\u0935\u093e\u091c\u093c \u0938\u093e\u092b \u0928\u0939\u0940\u0902 \u0938\u0941\u0928\u093e\u0908 \u0926\u0940 \u2014 \u0926\u094b\u092c\u093e\u0930\u093e \u092c\u094b\u0932\u0947\u0902 \u092f\u093e \u0928\u0940\u091a\u0947 \u0932\u093f\u0916\u0947\u0902\u0964",
      micNoHw: "\u0915\u094b\u0908 \u092e\u093e\u0907\u0915 \u0928\u0939\u0940\u0902 \u092e\u093f\u0932\u093e \u2014 \u0928\u0940\u091a\u0947 \u0932\u093f\u0916\u0915\u0930 \u092a\u0942\u091b\u0947\u0902\u0964",
      avatars: { doctor: "\u0921\u0949\u0915\u094d\u091f\u0930", zahra: "\u091c\u093c\u0939\u0930\u093e", tina: "\u091f\u0940\u0928\u093e", anna: "\u090f\u0928\u093e", daniel: "\u0921\u0948\u0928\u093f\u092f\u0932" },
      greeting: "\u0928\u092e\u0938\u094d\u0924\u0947! \u092e\u0948\u0902 \u0906\u092a\u0915\u0940 \u0926\u0935\u093e \u0938\u0941\u0930\u0915\u094d\u0937\u093e \u0921\u0949\u0915\u094d\u091f\u0930 \u0939\u0942\u0902\u0964 \u0915\u093f\u0938\u0940 \u092d\u0940 \u092d\u093e\u0930\u0924\u0940\u092f \u091f\u0948\u092c\u0932\u0947\u091f, \u091f\u0915\u0930\u093e\u0935 \u092f\u093e \u0938\u0938\u094d\u0924\u0947 \u0935\u093f\u0915\u0932\u094d\u092a \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u092a\u0942\u091b\u0947\u0902\u0964",
    },
    te: {
      btnShow: "\ud83c\udfa5 \u0c32\u0c48\u0c35\u0c4d AI \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d",
      btnHide: "\ud83c\udfa5 \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c26\u0c3e\u0c1a\u0c41",
      livePill: "\u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b",
      standbyPill: "\u0c38\u0c3f\u0c26\u0c4d\u0c27\u0c02 (0 \u0c28\u0c3f.)",
      ovTitle: "\u0c32\u0c48\u0c35\u0c4d AI \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d",
      ovSub: "\u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c2a\u0c4d\u0c30\u0c3e\u0c30\u0c02\u0c2d\u0c3f\u0c02\u0c1a\u0c3f \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d\u0c32 \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c02\u0c21\u0c3f.",
      title: "\ud83c\udfa5 \u0c32\u0c48\u0c35\u0c4d AI \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d (\u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c38\u0c02\u0c2d\u0c3e\u0c37\u0c23)",
      close: "\u2715 \u0c2e\u0c42\u0c38\u0c3f\u0c35\u0c47\u0c2f\u0c3f",
      sub: "2.42 \u0c32\u0c15\u0c4d\u0c37\u0c32 \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d\u0c32\u0c41, \u0c18\u0c30\u0c4d\u0c37\u0c23\u0c32\u0c41 \u0c32\u0c47\u0c26\u0c3e \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f.",
      start: "\u25b6 \u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c2a\u0c4d\u0c30\u0c3e\u0c30\u0c02\u0c2d\u0c3f\u0c02\u0c1a\u0c41",
      micIdle: "\ud83c\udfa4 \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d\u200c\u0c24\u0c4b \u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c02\u0c21\u0c3f",
      micLive: "\ud83d\udd34 \u0c35\u0c3f\u0c02\u0c1f\u0c41\u0c28\u0c4d\u0c28\u0c3e\u0c30\u0c41 (\u0c2a\u0c02\u0c2a\u0c21\u0c3e\u0c28\u0c3f\u0c15\u0c3f \u0c28\u0c4a\u0c15\u0c4d\u0c15\u0c02\u0c21\u0c3f)",
      send: "\u0c05\u0c21\u0c17\u0c41",
      end: "\u23f9 \u0c15\u0c3e\u0c32\u0c4d \u0c2e\u0c41\u0c17\u0c3f\u0c02\u0c1a\u0c41",
      autoLabel: "\u0c38\u0c2e\u0c3e\u0c27\u0c3e\u0c28\u0c02 \u0c24\u0c30\u0c4d\u0c35\u0c3e\u0c24 \u0c2e\u0c33\u0c4d\u0c33\u0c40 \u0c06\u0c1f\u0c4b\u0c2e\u0c47\u0c1f\u0c3f\u0c15\u0c4d\u200c\u0c17\u0c3e \u0c35\u0c3f\u0c28\u0c02\u0c21\u0c3f",
      askPh: "\u0c0f\u0c26\u0c48\u0c28\u0c3e \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f (Dolo 650, Augmentin 625, Pan 40)...",
      youLbl: "\u0c2e\u0c40\u0c30\u0c41",
      docLbl: "\u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d",
      chips: [
        { label: "Dolo 650 + Crocin?", q: "Can I take Dolo 650 and Crocin together?" },
        { label: "Augmentin 625 \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30?", q: "Augmentin 625 cheaper substitute" },
        { label: "Pan 40 \u0c38\u0c2e\u0c2f\u0c02?", q: "Pan 40 timing before food" },
        { label: "\u0c38\u0c02\u0c2c\u0c02\u0c27\u0c02 \u0c32\u0c47\u0c28\u0c3f (Cricket)", q: "Who won the cricket match?" },
      ],
      readyLog: "\u0c38\u0c3f\u0c26\u0c4d\u0c27\u0c02 \u2014 \u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c2a\u0c4d\u0c30\u0c3e\u0c30\u0c02\u0c2d\u0c3f\u0c02\u0c1a\u0c02\u0c21\u0c3f \u0c32\u0c47\u0c26\u0c3e \u0c15\u0c3f\u0c02\u0c26 \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f.",
      reqToken: "\u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c38\u0c46\u0c37\u0c28\u0c4d \u0c24\u0c40\u0c38\u0c41\u0c15\u0c41\u0c02\u0c1f\u0c4b\u0c02\u0c26\u0c3f...",
      loadingClient: "\u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c32\u0c4b\u0c21\u0c4d \u0c05\u0c35\u0c41\u0c24\u0c4b\u0c02\u0c26\u0c3f...",
      connecting: "\u0c32\u0c48\u0c35\u0c4d \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d\u200c\u0c24\u0c4b \u0c15\u0c28\u0c46\u0c15\u0c4d\u0c1f\u0c4d \u0c05\u0c35\u0c41\u0c24\u0c4b\u0c02\u0c26\u0c3f...",
      liveLog: "\u0c32\u0c48\u0c35\u0c4d! \u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c02\u0c21\u0c3f \u0c32\u0c47\u0c26\u0c3e \u0c15\u0c3f\u0c02\u0c26 \u0c2c\u0c1f\u0c28\u0c4d \u0c28\u0c4a\u0c15\u0c4d\u0c15\u0c02\u0c21\u0c3f.",
      speaking: "\u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d \u0c38\u0c2e\u0c3e\u0c27\u0c3e\u0c28\u0c02 \u0c1a\u0c46\u0c2c\u0c41\u0c24\u0c41\u0c28\u0c4d\u0c28\u0c3e\u0c30\u0c41...",
      listening: "\u0c35\u0c3f\u0c02\u0c1f\u0c41\u0c28\u0c4d\u0c28\u0c3e\u0c30\u0c41... \u0c38\u0c4d\u0c2a\u0c37\u0c4d\u0c1f\u0c02\u0c17\u0c3e \u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c02\u0c21\u0c3f.",
      hearingVoice: "\u0c2e\u0c40 \u0c35\u0c3e\u0c2f\u0c3f\u0c38\u0c4d \u0c35\u0c3f\u0c28\u0c2a\u0c21\u0c41\u0c24\u0c4b\u0c02\u0c26\u0c3f...",
      transcribing: "\u0c2e\u0c40 \u0c35\u0c3e\u0c2f\u0c3f\u0c38\u0c4d \u0c05\u0c30\u0c4d\u0c25\u0c02 \u0c1a\u0c47\u0c38\u0c41\u0c15\u0c41\u0c02\u0c1f\u0c4b\u0c02\u0c26\u0c3f...",
      stopped: "\u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c06\u0c17\u0c3f\u0c02\u0c26\u0c3f.",
      ended: "\u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c38\u0c46\u0c37\u0c28\u0c4d \u0c2e\u0c41\u0c17\u0c3f\u0c38\u0c3f\u0c02\u0c26\u0c3f.",
      micNoKey: "Google Chrome \u0c32\u0c4b \u0c24\u0c46\u0c30\u0c35\u0c02\u0c21\u0c3f \u0c32\u0c47\u0c26\u0c3e .env \u0c32\u0c4b GEMINI_API_KEY / GROQ_API_KEY \u0c1c\u0c4b\u0c21\u0c3f\u0c02\u0c1a\u0c02\u0c21\u0c3f.",
      micDenied: "\u0c2e\u0c48\u0c15\u0c4d \u0c2c\u0c4d\u0c32\u0c3e\u0c15\u0c4d \u0c05\u0c2f\u0c3f\u0c02\u0c26\u0c3f \u2014 Chrome \u0c32\u0c4b Microphone Allow \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f.",
      micNoSpeech: "\u0c35\u0c3e\u0c2f\u0c3f\u0c38\u0c4d \u0c38\u0c4d\u0c2a\u0c37\u0c4d\u0c1f\u0c02\u0c17\u0c3e \u0c35\u0c3f\u0c28\u0c2a\u0c21\u0c32\u0c47\u0c26\u0c41 \u2014 \u0c2e\u0c33\u0c4d\u0c33\u0c40 \u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c02\u0c21\u0c3f \u0c32\u0c47\u0c26\u0c3e \u0c15\u0c3f\u0c02\u0c26 \u0c1f\u0c48\u0c2a\u0c4d \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f.",
      micNoHw: "\u0c2e\u0c48\u0c15\u0c4d \u0c15\u0c28\u0c46\u0c15\u0c4d\u0c1f\u0c4d \u0c15\u0c3e\u0c32\u0c47\u0c26\u0c41 \u2014 \u0c15\u0c3f\u0c02\u0c26 \u0c1f\u0c48\u0c2a\u0c4d \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f.",
      avatars: { doctor: "\u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d", zahra: "\u0c1c\u0c39\u0c4d\u0c30\u0c3e", tina: "\u0c1f\u0c40\u0c28\u0c3e", anna: "\u0c05\u0c28\u0c4d\u0c28\u0c3e", daniel: "\u0c21\u0c3e\u0c28\u0c3f\u0c2f\u0c46\u0c32\u0c4d" },
      greeting: "\u0c28\u0c2e\u0c38\u0c4d\u0c15\u0c3e\u0c30\u0c02! \u0c28\u0c47\u0c28\u0c41 \u0c2e\u0c40 \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c2d\u0c26\u0c4d\u0c30\u0c24\u0c3e \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d. \u0c0f\u0c26\u0c48\u0c28\u0c3e \u0c2d\u0c3e\u0c30\u0c24\u0c40\u0c2f \u0c1f\u0c3e\u0c2c\u0c4d\u0c32\u0c46\u0c1f\u0c4d, \u0c18\u0c30\u0c4d\u0c37\u0c23\u0c32\u0c41 \u0c32\u0c47\u0c26\u0c3e \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c28\u0c28\u0c4d\u0c28\u0c41 \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f.",
    },
    ta: {
      btnShow: "\ud83c\udfa5 \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf AI \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd",
      btnHide: "\ud83c\udfa5 \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0bae\u0bb1\u0bc8",
      livePill: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb",
      standbyPill: "\u0ba4\u0baf\u0bbe\u0bb0\u0bcd (0 \u0ba8\u0bbf.)",
      ovTitle: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf AI \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd",
      ovSub: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bbf \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8\u0b95\u0bb3\u0bcd \u0baa\u0bb1\u0bcd\u0bb1\u0bbf \u0baa\u0bc7\u0b9a\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
      title: "\ud83c\udfa5 \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf AI \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd",
      close: "\u2715 \u0bae\u0bc2\u0b9f\u0bc1",
      sub: "2.42 \u0bb2\u0b9f\u0bcd\u0b9a\u0bae\u0bcd \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8\u0b95\u0bb3\u0bcd, \u0bae\u0bcb\u0ba4\u0bb2\u0bcd\u0b95\u0bb3\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1\u0b95\u0bb3\u0bcd \u0baa\u0bb1\u0bcd\u0bb1\u0bbf \u0b95\u0bc7\u0bb3\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
      start: "\u25b6 \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bc1",
      micIdle: "\ud83c\udfa4 \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bbf\u0b9f\u0bae\u0bcd \u0baa\u0bc7\u0b9a\u0bc1",
      micLive: "\ud83d\udd34 \u0b95\u0bc7\u0b9f\u0bcd\u0b95\u0bbf\u0bb1\u0bbe\u0bb0\u0bcd...",
      send: "\u0b95\u0bc7\u0bb3\u0bcd",
      end: "\u23f9 \u0b85\u0bb4\u0bc8\u0baa\u0bcd\u0baa\u0bc8 \u0bae\u0bc1\u0b9f\u0bbf",
      autoLabel: "\u0baa\u0ba4\u0bbf\u0bb2\u0bc1\u0b95\u0bcd\u0b95\u0bc1\u0baa\u0bcd \u0baa\u0bbf\u0bb1\u0b95\u0bc1 \u0ba4\u0bbe\u0ba9\u0bbe\u0b95 \u0bae\u0bc0\u0ba3\u0bcd\u0b9f\u0bc1\u0bae\u0bcd \u0b95\u0bc7\u0bb3\u0bcd",
      askPh: "\u0b8e\u0ba8\u0bcd\u0ba4 \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8 \u0baa\u0bb1\u0bcd\u0bb1\u0bbf\u0baf\u0bc1\u0bae\u0bcd \u0b95\u0bc7\u0bb3\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd (Dolo 650, Augmentin 625, Pan 40)...",
      youLbl: "\u0ba8\u0bc0\u0b99\u0bcd\u0b95\u0bb3\u0bcd",
      docLbl: "\u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd",
      chips: [
        { label: "Dolo 650 + Crocin?", q: "Can I take Dolo 650 and Crocin together?" },
        { label: "Augmentin 625 \u0bae\u0bb2\u0bbf\u0bb5\u0bc1?", q: "Augmentin 625 cheaper substitute" },
        { label: "Pan 40 \u0ba8\u0bc7\u0bb0\u0bae\u0bcd?", q: "Pan 40 timing before food" },
        { label: "\u0ba4\u0bca\u0b9f\u0bb0\u0bcd\u0baa\u0bbf\u0bb2\u0bcd\u0bb2\u0bbe\u0ba4 (Cricket)", q: "Who won the cricket match?" },
      ],
      readyLog: "\u0ba4\u0baf\u0bbe\u0bb0\u0bcd \u2014 \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd.",
      reqToken: "\u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0b85\u0bae\u0bb0\u0bcd\u0bb5\u0bc1 \u0baa\u0bc6\u0bb1\u0baa\u0bcd\u0baa\u0b9f\u0bc1\u0b95\u0bbf\u0bb1\u0ba4\u0bc1...",
      loadingClient: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0b8f\u0bb1\u0bcd\u0bb1\u0baa\u0bcd\u0baa\u0b9f\u0bc1\u0b95\u0bbf\u0bb1\u0ba4\u0bc1...",
      connecting: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bc1\u0b9f\u0ba9\u0bcd \u0b87\u0ba3\u0bc8\u0b95\u0bcd\u0b95\u0bbf\u0bb1\u0ba4\u0bc1...",
      liveLog: "\u0ba8\u0bc7\u0bb0\u0bb2\u0bc8! \u0baa\u0bc7\u0b9a\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0b95\u0bc0\u0bb4\u0bc7 \u0ba4\u0b9f\u0bcd\u0b9f\u0bb5\u0bc1\u0bae\u0bcd.",
      speaking: "\u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd \u0baa\u0ba4\u0bbf\u0bb2\u0bb3\u0bbf\u0b95\u0bcd\u0b95\u0bbf\u0bb1\u0bbe\u0bb0\u0bcd...",
      listening: "\u0b95\u0bc7\u0b9f\u0bcd\u0b95\u0bbf\u0bb1\u0bbe\u0bb0\u0bcd... \u0ba4\u0bc6\u0bb3\u0bbf\u0bb5\u0bbe\u0b95 \u0baa\u0bc7\u0b9a\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
      hearingVoice: "\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b95\u0bc1\u0bb0\u0bb2\u0bcd \u0b95\u0bc7\u0b9f\u0bcd\u0b95\u0bbf\u0bb1\u0ba4\u0bc1...",
      transcribing: "\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b95\u0bc1\u0bb0\u0bb2\u0bc8\u0baa\u0bcd \u0baa\u0bc1\u0bb0\u0bbf\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bca\u0bb3\u0bcd\u0b95\u0bbf\u0bb1\u0ba4\u0bc1...",
      stopped: "\u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba8\u0bbf\u0bb1\u0bc1\u0ba4\u0bcd\u0ba4\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1.",
      ended: "\u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0b85\u0bae\u0bb0\u0bcd\u0bb5\u0bc1 \u0bae\u0bc1\u0b9f\u0bbf\u0ba8\u0bcd\u0ba4\u0ba4\u0bc1.",
      micNoKey: "Google Chrome-\u0b87\u0bb2\u0bcd \u0ba4\u0bbf\u0bb1\u0b95\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 .env-\u0b87\u0bb2\u0bcd GEMINI_API_KEY / GROQ_API_KEY \u0b9a\u0bc7\u0bb0\u0bcd\u0b95\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd.",
      micDenied: "\u0bae\u0bc8\u0b95\u0bcd \u0ba4\u0b9f\u0bc1\u0b95\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1 \u2014 Chrome-\u0b87\u0bb2\u0bcd Microphone Allow \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0bb5\u0bc1\u0bae\u0bcd.",
      micNoSpeech: "\u0b95\u0bc1\u0bb0\u0bb2\u0bcd \u0b95\u0bc7\u0b9f\u0bcd\u0b95\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8 \u2014 \u0bae\u0bc0\u0ba3\u0bcd\u0b9f\u0bc1\u0bae\u0bcd \u0baa\u0bc7\u0b9a\u0bb5\u0bc1\u0bae\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0b95\u0bc0\u0bb4\u0bc7 \u0ba4\u0b9f\u0bcd\u0b9f\u0b9a\u0bcd\u0b9a\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0bb5\u0bc1\u0bae\u0bcd.",
      micNoHw: "\u0bae\u0bc8\u0b95\u0bcd \u0b87\u0ba3\u0bc8\u0b95\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8 \u2014 \u0b95\u0bc0\u0bb4\u0bc7 \u0ba4\u0b9f\u0bcd\u0b9f\u0b9a\u0bcd\u0b9a\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0bb5\u0bc1\u0bae\u0bcd.",
      avatars: { doctor: "\u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd", zahra: "\u0b9c\u0bb9\u0bcd\u0bb0\u0bbe", tina: "\u0b9f\u0bc0\u0ba9\u0bbe", anna: "\u0b85\u0ba9\u0bcd\u0ba9\u0bbe", daniel: "\u0b9f\u0bbe\u0ba9\u0bbf\u0baf\u0bc7\u0bb2\u0bcd" },
      greeting: "\u0bb5\u0ba3\u0b95\u0bcd\u0b95\u0bae\u0bcd! \u0ba8\u0bbe\u0ba9\u0bcd \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0baa\u0bbe\u0ba4\u0bc1\u0b95\u0bbe\u0baa\u0bcd\u0baa\u0bc1 \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd. \u0b8e\u0ba8\u0bcd\u0ba4 \u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf \u0bae\u0bbe\u0ba4\u0bcd\u0ba4\u0bbf\u0bb0\u0bc8 \u0baa\u0bb1\u0bcd\u0bb1\u0bbf\u0baf\u0bc1\u0bae\u0bcd \u0b95\u0bc7\u0bb3\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
    },
  };

  const sim = {
    open: false,
    client: null,
    connected: false,
    connecting: false,
    sdkPromise: null,
    greetingCache: {},
    greetingPending: {},
    decodeCtx: null,
    suppressLocalUntil: 0,
    sendSeq: 0,
    lastLogKey: "readyLog",
    lastBrand: null,
    listening: false,
    rec: null,
    useDirectMic: false,
    finishDirectMic: null,
    maxRecTimer: null,
    heardBuffer: "",
    finalParts: "",
    silenceTimer: null,
    submittedThisRun: false,
    resumeTimer: null,
    localAudio: null,
  };

  function getLang() {
    const v = document.getElementById("languageSelect")?.value || "en";
    return SIM_COPY[v] ? v : "en";
  }
  function stxt(key) {
    const l = getLang();
    return (SIM_COPY[l] && SIM_COPY[l][key]) || SIM_COPY.en[key] || key;
  }

  function setSimLog(msg, key = null) {
    sim.lastLogKey = key;
    const el = document.getElementById("rxuSimLog");
    if (el) el.textContent = msg;
  }

  function setMicBtnState(active) {
    sim.listening = active;
    const mb = document.getElementById("rxuSimMic");
    if (mb) {
      mb.classList.toggle("rxu-btn-mic-on", active);
      mb.textContent = active ? stxt("micLive") : stxt("micIdle");
    }
  }

  function preloadSimliSdk() {
    if (!sim.sdkPromise) {
      sim.sdkPromise = import("https://esm.sh/simli-client").catch((err) => {
        sim.sdkPromise = null;
        throw err;
      });
    }
    return sim.sdkPromise;
  }

  function prewarmGreetingAudio(lang) {
    const l = SIM_COPY[lang] ? lang : "en";
    if (sim.greetingCache[l] || sim.greetingPending[l]) return;
    const g = SIM_COPY[l].greeting;
    sim.greetingPending[l] = origFetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: g.slice(0, 440), language: l }),
    })
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        if (b && b.size > 400) sim.greetingCache[l] = b;
      })
      .catch(() => {})
      .finally(() => {
        delete sim.greetingPending[l];
      });
  }

  function base64ToAudioBlob(b64) {
    const bin = atob(b64);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: "audio/mpeg" });
  }

  async function fetchTtsBlob(text, lang) {
    const clean = String(text || "").trim();
    if (!clean) return null;
    const r = await origFetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean.slice(0, 440), language: lang }),
    });
    if (!r.ok) throw new Error("TTS HTTP " + r.status);
    return r.blob();
  }

  function appendChat(role, text, offTopic = false) {
    const feed = document.getElementById("rxuSimFeed");
    if (!feed) return;
    const line = document.createElement("div");
    line.className = role === "user" ? "rxu-sim-msg-u" : (offTopic ? "rxu-sim-msg-off" : "rxu-sim-msg-d");
    const who = role === "user" ? stxt("youLbl") : stxt("docLbl");
    line.textContent = `${who}: ${text}`;
    feed.appendChild(line);
    feed.scrollTop = feed.scrollHeight;
  }

  function renderQuickChips() {
    const box = document.getElementById("rxuSimChips");
    if (!box) return;
    const chips = stxt("chips") || [];
    box.innerHTML = "";
    chips.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rxu-sim-chip";
      btn.textContent = c.label;
      btn.addEventListener("click", () => askDoctorQuestion(c.q));
      box.appendChild(btn);
    });
  }

  function refreshSimliLabels() {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set("rxuBtnSimli", sim.open ? stxt("btnHide") : stxt("btnShow"));
    set("rxuSimPill", sim.connected ? stxt("livePill") : stxt("standbyPill"));
    set("rxuSimOvTitle", stxt("ovTitle"));
    set("rxuSimOvSub", stxt("ovSub"));
    set("rxuSimTitle", stxt("title"));
    set("rxuSimClose", stxt("close"));
    set("rxuSimSub", stxt("sub"));
    set("rxuSimStart", stxt("start"));
    set("rxuSimMic", sim.listening ? stxt("micLive") : stxt("micIdle"));
    set("rxuSimSend", stxt("send"));
    set("rxuSimEnd", stxt("end"));
    set("rxuSimAutoTxt", stxt("autoLabel"));
    const inp = document.getElementById("rxuSimInp");
    if (inp) inp.placeholder = stxt("askPh");
    const avMap = stxt("avatars");
    const sel = document.getElementById("rxuSimFace");
    if (sel && avMap) {
      Array.from(sel.options).forEach((opt) => {
        if (avMap[opt.value]) opt.textContent = avMap[opt.value];
      });
    }
    renderQuickChips();
    if (sim.open) prewarmGreetingAudio(getLang());
    if (sim.lastLogKey) setSimLog(stxt(sim.lastLogKey), sim.lastLogKey);
  }

  function setSimLiveUi(live) {
    sim.connected = live;
    const ov = document.getElementById("rxuSimOverlay");
    const pill = document.getElementById("rxuSimPill");
    const startBtn = document.getElementById("rxuSimStart");
    const endBtn = document.getElementById("rxuSimEnd");
    if (ov) ov.classList.toggle("live", live);
    if (pill) {
      pill.classList.toggle("live", live);
      pill.textContent = live ? stxt("livePill") : stxt("standbyPill");
    }
    if (startBtn) startBtn.disabled = live || sim.connecting;
    if (endBtn) endBtn.disabled = !live;
  }

  function stopMic({ submitPending = false } = {}) {
    clearTimeout(sim.resumeTimer);
    clearTimeout(sim.maxRecTimer);
    clearTimeout(sim.silenceTimer);
    sim.maxRecTimer = null;
    sim.silenceTimer = null;

    if (typeof sim.finishDirectMic === "function") {
      const fn = sim.finishDirectMic;
      sim.finishDirectMic = null;
      fn({ submit: submitPending });
      return;
    }

    const pending = submitPending && !sim.submittedThisRun ? sim.heardBuffer.trim() : "";
    const oldRec = sim.rec;
    sim.rec = null;
    sim.heardBuffer = "";
    sim.finalParts = "";
    setMicBtnState(false);
    if (oldRec) {
      oldRec.onresult = null;
      oldRec.onerror = null;
      oldRec.onend = null;
      try { oldRec.stop(); } catch (_) {}
    }
    if (pending) {
      sim.submittedThisRun = true;
      const inp = document.getElementById("rxuSimInp");
      if (inp) inp.value = "";
      askDoctorQuestion(pending);
    }
  }

  function scheduleAutoListen(delayMs) {
    clearTimeout(sim.resumeTimer);
    const autoOn = document.getElementById("rxuSimAuto")?.checked;
    if (!autoOn || !sim.open) return;
    sim.resumeTimer = setTimeout(() => {
      if (sim.open && document.getElementById("rxuSimAuto")?.checked && !sim.listening) {
        startMicQuestion({ isAuto: true });
      }
    }, Math.max(900, delayMs));
  }

  async function blobToPcm16k(blob) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!sim.decodeCtx) sim.decodeCtx = new AC();
    if (sim.decodeCtx.state === "suspended") { try { await sim.decodeCtx.resume(); } catch (_) {} }
    const arrBuf = await blob.arrayBuffer();
    const decoded = await sim.decodeCtx.decodeAudioData(arrBuf.slice(0));
    const targetRate = 16000;
    const length = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offline = new OfflineAudioContext(1, length, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();
    const f32 = rendered.getChannelData(0);
    const pcm16 = new Int16Array(f32.length);
    for (let i = 0; i < f32.length; i++) {
      const s = Math.max(-1, Math.min(1, f32[i]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return { bytes: new Uint8Array(pcm16.buffer), durationMs: Math.ceil(decoded.duration * 1000) };
  }

  function pcm16ToWavBase64(pcmBytes, sampleRate = 16000) {
    const wav = new ArrayBuffer(44 + pcmBytes.length);
    const dv = new DataView(wav);
    const ws = (off, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(off + i, str.charCodeAt(i)); };
    ws(0, "RIFF");
    dv.setUint32(4, 36 + pcmBytes.length, true);
    ws(8, "WAVE");
    ws(12, "fmt ");
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, sampleRate, true);
    dv.setUint32(28, sampleRate * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    ws(36, "data");
    dv.setUint32(40, pcmBytes.length, true);
    new Uint8Array(wav, 44).set(pcmBytes);
    const u8 = new Uint8Array(wav);
    let bin = "";
    for (let i = 0; i < u8.length; i += 8192) {
      bin += String.fromCharCode(...u8.subarray(i, Math.min(i + 8192, u8.length)));
    }
    return btoa(bin);
  }

  function downsampleToPcm16k(floatChunks, inputRate) {
    let totalLen = 0;
    for (const ch of floatChunks) totalLen += ch.length;
    if (!totalLen) return new Uint8Array(0);
    const merged = new Float32Array(totalLen);
    let off = 0;
    for (const ch of floatChunks) { merged.set(ch, off); off += ch.length; }
    let peak = 0;
    for (let i = 0; i < totalLen; i++) {
      const a = Math.abs(merged[i]);
      if (a > peak) peak = a;
    }
    const gain = peak > 0.003 && peak < 0.35 ? Math.min(8, 0.55 / peak) : 1.0;
    const ratio = inputRate / 16000;
    const outLen = Math.max(1, Math.floor(totalLen / ratio));
    const pcm16 = new Int16Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = merged[idx] || 0;
      const s1 = merged[Math.min(idx + 1, totalLen - 1)] || s0;
      const s = Math.max(-1, Math.min(1, (s0 + (s1 - s0) * frac) * gain));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return new Uint8Array(pcm16.buffer);
  }

  async function startDirectMicRecording({ isAuto = false } = {}) {
    if (!navigator.mediaDevices?.getUserMedia) {
      setSimLog(stxt("micNoHw"), "micNoHw");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      const AC = window.AudioContext || window.webkitAudioContext;
      const recCtx = new AC();
      if (recCtx.state === "suspended") await recCtx.resume();
      const src = recCtx.createMediaStreamSource(stream);
      const proc = recCtx.createScriptProcessor(4096, 1, 1);
      const silent = recCtx.createGain();
      silent.gain.value = 0;

      const pcmChunks = [];
      let active = true;
      let heardVoice = false;
      let shownHearing = false;
      let silentMs = 0;
      const sampleRate = recCtx.sampleRate || 48000;

      const finish = async ({ submit = true } = {}) => {
        if (!active) return;
        active = false;
        sim.finishDirectMic = null;
        clearTimeout(sim.maxRecTimer);
        sim.maxRecTimer = null;
        setMicBtnState(false);
        try { proc.onaudioprocess = null; } catch (_) {}
        try { src.disconnect(); proc.disconnect(); silent.disconnect(); } catch (_) {}
        try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
        try { await recCtx.close(); } catch (_) {}

        if (!submit || !pcmChunks.length) return;
        const pcmBytes = downsampleToPcm16k(pcmChunks, sampleRate);
        if (pcmBytes.length < 3200) {
          if (!isAuto) setSimLog(stxt("micNoSpeech"), "micNoSpeech");
          return;
        }
        setSimLog(stxt("transcribing"), "transcribing");
        try {
          const audio_b64 = pcm16ToWavBase64(pcmBytes, 16000);
          const r = await origFetch("/api/doctor/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audio_b64, language: getLang() }),
          });
          if (!r.ok) throw new Error("Transcribe HTTP " + r.status);
          const data = await r.json();
          if (data.ok && (data.text || "").trim()) {
            askDoctorQuestion(data.text.trim());
          } else if (data.reason === "no_stt_key") {
            setSimLog(stxt("micNoKey"), "micNoKey");
          } else if (data.reason && !isAuto) {
            setSimLog(`Voice notice: ${data.reason}`);
          } else {
            if (!isAuto) setSimLog(stxt("micNoSpeech"), "micNoSpeech");
          }
        } catch (err) {
          if (!isAuto) setSimLog(`Voice error: ${err?.message || err}`);
        }
      };

      sim.finishDirectMic = finish;

      proc.onaudioprocess = (ev) => {
        if (!active) return;
        const input = ev.inputBuffer.getChannelData(0);
        const copy = new Float32Array(input.length);
        copy.set(input);
        pcmChunks.push(copy);
        let sum = 0;
        for (let i = 0; i < copy.length; i++) sum += copy[i] * copy[i];
        const rms = Math.sqrt(sum / copy.length);
        if (rms > 0.015) {
          heardVoice = true;
          silentMs = 0;
          if (!shownHearing) {
            shownHearing = true;
            setSimLog(stxt("hearingVoice"), "hearingVoice");
          }
        } else if (heardVoice) {
          silentMs += (copy.length / sampleRate) * 1000;
          if (silentMs >= 3000) finish({ submit: true });
        }
      };

      src.connect(proc);
      proc.connect(silent);
      silent.connect(recCtx.destination);

      sim.maxRecTimer = setTimeout(() => finish({ submit: true }), 60000);
      setMicBtnState(true);
      setSimLog(stxt("listening"), "listening");
    } catch (err) {
      setMicBtnState(false);
      const name = err?.name || "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setSimLog(stxt("micDenied"), "micDenied");
      } else if (name === "NotFoundError") {
        setSimLog(stxt("micNoHw"), "micNoHw");
      } else {
        setSimLog(`Mic error: ${err?.message || err}`);
      }
    }
  }

  async function streamBlobToSimli(blob, { clear = true, seq = null } = {}) {
    if (!sim.connected || !sim.client) return 0;
    const mySeq = seq !== null ? seq : ++sim.sendSeq;
    try {
      const { bytes, durationMs } = await blobToPcm16k(blob);
      if (mySeq !== sim.sendSeq || !sim.connected || !sim.client) return 0;
      if (clear) {
        try {
          if (typeof sim.client.ClearBuffer === "function") sim.client.ClearBuffer();
          else if (typeof sim.client.clearBuffer === "function") sim.client.clearBuffer();
        } catch (_) {}
      }
      const chunkSize = 6000;
      for (let off = 0; off < bytes.length; off += chunkSize) {
        if (mySeq !== sim.sendSeq || !sim.connected || !sim.client) return 0;
        sim.client.sendAudioData(bytes.subarray(off, Math.min(off + chunkSize, bytes.length)));
      }
      return durationMs;
    } catch (err) {
      setSimLog(String(err?.message || err));
      return 0;
    }
  }

  function playLocalBlobOnce(blob, seq) {
    return new Promise((resolve) => {
      if (seq !== sim.sendSeq) { resolve(); return; }
      if (sim.localAudio) { try { sim.localAudio.pause(); } catch (_) {} }
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      sim.localAudio = audio;
      const done = () => {
        URL.revokeObjectURL(url);
        if (sim.localAudio === audio) sim.localAudio = null;
        resolve();
      };
      audio.addEventListener("ended", done, { once: true });
      audio.addEventListener("error", done, { once: true });
      audio.play().catch(done);
    });
  }

  async function playPipelinedReply({ firstBlob, restText, lang, t0 = null, ttsCached = false }) {
    stopMic({ submitPending: false });
    const seq = ++sim.sendSeq;
    const restPromise = restText ? fetchTtsBlob(restText, lang).catch(() => null) : null;
    const firstMs = t0 ? Math.round(performance.now() - t0) : null;
    const badge = firstMs !== null ? ` (${firstMs}ms${ttsCached ? " \u2022 cached" : ""})` : "";
    setSimLog(`${stxt("speaking")}${badge}`, null);

    if (sim.connected && sim.client) {
      const tStart = performance.now();
      const dur1 = await streamBlobToSimli(firstBlob, { clear: true, seq });
      let dur2 = 0;
      if (restPromise) {
        const blob2 = await restPromise;
        if (blob2 && seq === sim.sendSeq && sim.connected && sim.client) {
          dur2 = await streamBlobToSimli(blob2, { clear: false, seq });
        }
      }
      if (seq === sim.sendSeq) {
        const elapsed = performance.now() - tStart;
        scheduleAutoListen(Math.max(0, dur1 + dur2 - elapsed) + 950);
      }
    } else {
      await playLocalBlobOnce(firstBlob, seq);
      if (restPromise && seq === sim.sendSeq) {
        const blob2 = await restPromise;
        if (blob2 && seq === sim.sendSeq) {
          await playLocalBlobOnce(blob2, seq);
        }
      }
      if (seq === sim.sendSeq) scheduleAutoListen(600);
    }
  }

  async function speakDoctorReply(text, { cachedBlob = null, t0 = null } = {}) {
    const clean = String(text || "").trim();
    if (!clean) return;
    stopMic({ submitPending: false });
    setSimLog(stxt("speaking"), "speaking");
    try {
      const blob = cachedBlob || (await fetchTtsBlob(clean, getLang()));
      if (!blob) return;
      await playPipelinedReply({ firstBlob: blob, restText: "", lang: getLang(), t0, ttsCached: Boolean(cachedBlob) });
    } catch (err) {
      setSimLog(String(err?.message || err));
    }
  }

  async function askDoctorQuestion(rawQuestion) {
    const q = String(rawQuestion || "").trim();
    if (!q) return;
    stopMic({ submitPending: false });
    appendChat("user", q);
    const summary = document.getElementById("resultSummary")?.textContent?.trim() || "";
    const lang = getLang();
    const t0 = performance.now();
    try {
      let data = null;
      const rFast = await origFetch("/api/doctor/ask_fast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          language: lang,
          report_summary: summary,
          last_brand: sim.lastBrand,
        }),
      });
      if (rFast.ok) {
        data = await rFast.json();
      } else {
        const r = await origFetch("/api/doctor/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: q,
            language: lang,
            report_summary: summary,
            last_brand: sim.lastBrand,
          }),
        });
        if (!r.ok) throw new Error("Doctor Q&A HTTP " + r.status);
        data = await r.json();
      }
      if (data.last_brand) sim.lastBrand = data.last_brand;
      const reply = data.reply || stxt("greeting");
      appendChat("doctor", reply, data.on_topic === false);

      if (data.audio_first_b64) {
        const firstBlob = base64ToAudioBlob(data.audio_first_b64);
        await playPipelinedReply({
          firstBlob,
          restText: data.rest_text || "",
          lang,
          t0,
          ttsCached: Boolean(data.tts_cached),
        });
      } else {
        await speakDoctorReply(reply, { t0 });
      }
    } catch (err) {
      setSimLog(String(err?.message || err));
    }
  }

  function startMicQuestion({ isAuto = false } = {}) {
    if (sim.listening) {
      stopMic({ submitPending: true });
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (sim.useDirectMic || !SR) {
      startDirectMicRecording({ isAuto });
      return;
    }

    stopMic({ submitPending: false });
    const rec = new SR();
    rec.lang = LOCALE[getLang()] || "en-IN";
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;
    sim.rec = rec;
    sim.heardBuffer = "";
    sim.finalParts = "";
    sim.submittedThisRun = false;

    const armSilenceSend = () => {
      clearTimeout(sim.silenceTimer);
      sim.silenceTimer = setTimeout(() => {
        if (sim.listening && !sim.submittedThisRun && sim.heardBuffer.trim()) {
          stopMic({ submitPending: true });
        }
      }, 3000);
    };

    rec.onstart = () => {
      setMicBtnState(true);
      setSimLog(stxt("listening"), "listening");
    };

    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const piece = (ev.results[i][0]?.transcript || "").trim();
        if (!piece) continue;
        if (ev.results[i].isFinal) {
          sim.finalParts = (sim.finalParts ? sim.finalParts + " " : "") + piece;
        } else {
          interim += (interim ? " " : "") + piece;
        }
      }
      const combined = (sim.finalParts + (interim ? " " + interim : "")).trim();
      if (combined) {
        sim.heardBuffer = combined;
        const inp = document.getElementById("rxuSimInp");
        if (inp) inp.value = combined;
        setSimLog(stxt("hearingVoice"), "hearingVoice");
        armSilenceSend();
      }
    };

    rec.onerror = (ev) => {
      const code = ev?.error || "unknown";
      stopMic({ submitPending: false });
      if (code === "network" || code === "service-not-allowed") {
        sim.useDirectMic = true;
        startDirectMicRecording({ isAuto });
        return;
      }
      if (code === "not-allowed") setSimLog(stxt("micDenied"), "micDenied");
      else if (code === "audio-capture") setSimLog(stxt("micNoHw"), "micNoHw");
      else if (code === "no-speech") { if (!isAuto) setSimLog(stxt("micNoSpeech"), "micNoSpeech"); }
      else if (code !== "aborted") setSimLog(`Mic error (${code})`);
    };

    rec.onend = () => {
      stopMic({ submitPending: true });
    };

    try {
      rec.start();
    } catch (_) {
      sim.useDirectMic = true;
      startDirectMicRecording({ isAuto });
    }
  }

  async function startSimliCall() {
    if (sim.connected || sim.connecting) return;
    sim.connecting = true;
    setSimLiveUi(false);
    setSimLog(stxt("reqToken"), "reqToken");

    const videoEl = document.getElementById("rxuSimVideo");
    const audioEl = document.getElementById("rxuSimAudio");
    const preset = document.getElementById("rxuSimFace")?.value || "doctor";
    const lang = getLang();

    // Warm AudioContext & greeting cache inside user click gesture
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!sim.decodeCtx) sim.decodeCtx = new AC();
      if (sim.decodeCtx.state === "suspended") sim.decodeCtx.resume().catch(() => {});
    } catch (_) {}
    prewarmGreetingAudio(lang);

    try {
      // Run Simli session request and SDK module resolution in parallel
      const [resp, mod] = await Promise.all([
        origFetch("/api/simli/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ face_preset: preset }),
        }),
        preloadSimliSdk(),
      ]);
      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.detail || ("HTTP " + resp.status));
      }
      const data = await resp.json();

      const SimliClient = mod.SimliClient || mod.default?.SimliClient || mod.default;
      const LogLevel = mod.LogLevel || { ERROR: 3 };
      if (!SimliClient) throw new Error("Could not load SimliClient module.");

      const client = new SimliClient(
        data.session_token,
        videoEl,
        audioEl,
        Array.isArray(data.ice_servers) && data.ice_servers.length ? data.ice_servers : null,
        LogLevel.ERROR
      );

      client.on("start", () => {
        sim.connecting = false;
        setSimLiveUi(true);
        setSimLog(stxt("liveLog"), "liveLog");
        try { client.sendAudioData(new Uint8Array(6000)); } catch (_) {}
        const curLang = getLang();
        const g = stxt("greeting");
        appendChat("doctor", g, false);
        setTimeout(() => {
          const cached = sim.greetingCache[curLang] || null;
          speakDoctorReply(g, { cachedBlob: cached });
        }, 160);
      });

      const onEnd = (msg, key = null) => {
        stopMic({ submitPending: false });
        sim.connecting = false;
        sim.client = null;
        setSimLiveUi(false);
        if (msg) setSimLog(msg, key);
      };

      client.on("stop", () => onEnd(stxt("ended"), "ended"));
      client.on("disconnected", () => onEnd(stxt("ended"), "ended"));
      client.on("error", (e) => onEnd(String(e?.message || e || stxt("ended"))));
      client.on("startup_error", (e) => onEnd(String(e?.message || e || stxt("ended"))));

      sim.client = client;
      setSimLog(stxt("connecting"), "connecting");
      await client.start();
    } catch (err) {
      sim.connecting = false;
      sim.client = null;
      setSimLiveUi(false);
      setSimLog(String(err?.message || err));
    }
  }

  async function endSimliCall() {
    stopMic({ submitPending: false });
    sim.sendSeq += 1;
    const c = sim.client;
    sim.client = null;
    sim.connecting = false;
    setSimLiveUi(false);
    if (c) {
      try {
        if (typeof c.stop === "function") await c.stop();
        else if (typeof c.close === "function") await c.close();
      } catch (_) {}
    }
    const v = document.getElementById("rxuSimVideo");
    if (v) v.srcObject = null;
    setSimLog(stxt("stopped"), "stopped");
  }

  window.fetch = async function (...args) {
    const url = typeof args[0] === "string" ? args[0] : (args[0]?.url || "");
    const resp = await origFetch(...args);
    if (sim.connected && url.includes("/api/tts") && resp.ok) {
      sim.suppressLocalUntil = performance.now() + 2500;
      setSimLog(stxt("speaking"), "speaking");
      resp.clone().blob().then((blob) => streamBlobToSimli(blob)).catch(() => {});
    }
    return resp;
  };

  HTMLAudioElement.prototype.play = function (...args) {
    if (sim.connected && this.id !== "rxuSimAudio" && performance.now() < sim.suppressLocalUntil) {
      return Promise.resolve();
    }
    return origPlay.apply(this, args);
  };

  function mountSimliDrawer() {
    const bar = document.getElementById("rxuBar");
    const actions = bar?.querySelector(".rxu-actions");
    if (!bar || !actions || document.getElementById("rxuBtnSimli")) return;

    const toggleBtn = document.createElement("button");
    toggleBtn.id = "rxuBtnSimli";
    toggleBtn.type = "button";
    toggleBtn.className = "rxu-btn rxu-btn-simli";
    actions.insertBefore(toggleBtn, document.getElementById("rxuBtn3d") || actions.firstChild);

    const drawer = document.createElement("div");
    drawer.id = "rxuSimDrawer";
    drawer.className = "rxu-simli-drawer hidden";
    drawer.innerHTML = `
      <div class="rxu-simli-grid">
        <div class="rxu-simli-frame">
          <video id="rxuSimVideo" autoplay playsinline></video>
          <audio id="rxuSimAudio" autoplay></audio>
          <span id="rxuSimPill" class="rxu-simli-pill"></span>
          <div id="rxuSimOverlay" class="rxu-simli-overlay">
            <strong id="rxuSimOvTitle" style="font-size:.95rem;color:#fff"></strong>
            <span id="rxuSimOvSub" style="font-size:.76rem;color:#cbd5e1"></span>
          </div>
        </div>
        <div class="rxu-simli-info">
          <div class="rxu-simli-head">
            <h3 id="rxuSimTitle" class="rxu-simli-title"></h3>
            <button type="button" class="rxu-btn rxu-btn-sm" id="rxuSimClose"></button>
          </div>
          <p id="rxuSimSub" class="rxu-simli-sub"></p>
          <div class="rxu-simli-controls">
            <select id="rxuSimFace" class="rxu-simli-select">
              <option value="doctor">Doctor</option>
              <option value="zahra">Zahra</option>
              <option value="tina">Tina</option>
              <option value="anna">Anna</option>
              <option value="daniel">Daniel</option>
            </select>
            <button type="button" class="rxu-btn rxu-btn-emerald" id="rxuSimStart"></button>
            <button type="button" class="rxu-btn rxu-btn-primary" id="rxuSimMic"></button>
            <button type="button" class="rxu-btn rxu-btn-danger" id="rxuSimEnd" disabled></button>
          </div>
          <div class="rxu-sim-chat">
            <div class="rxu-sim-askrow">
              <input id="rxuSimInp" class="rxu-sim-input" type="text" autocomplete="off">
              <button type="button" class="rxu-btn rxu-btn-primary rxu-btn-sm" id="rxuSimSend"></button>
            </div>
            <div id="rxuSimChips" class="rxu-sim-chips"></div>
            <label class="rxu-sim-auto">
              <input type="checkbox" id="rxuSimAuto">
              <span id="rxuSimAutoTxt"></span>
            </label>
            <div id="rxuSimFeed" class="rxu-sim-feed"></div>
          </div>
          <div id="rxuSimLog" class="rxu-simli-log"></div>
        </div>
      </div>
    `;

    const d3 = document.getElementById("rxu3d");
    if (d3) bar.insertBefore(drawer, d3);
    else bar.appendChild(drawer);

    toggleBtn.addEventListener("click", () => {
      sim.open = !sim.open;
      drawer.classList.toggle("hidden", !sim.open);
      if (sim.open) {
        // Preload Simli SDK + greeting audio immediately (uses 0 Simli minutes)
        preloadSimliSdk().catch(() => {});
        prewarmGreetingAudio(getLang());
      } else {
        stopMic({ submitPending: false });
      }
      refreshSimliLabels();
    });
    drawer.querySelector("#rxuSimClose").addEventListener("click", () => {
      sim.open = false;
      stopMic({ submitPending: false });
      drawer.classList.add("hidden");
      refreshSimliLabels();
    });
    drawer.querySelector("#rxuSimStart").addEventListener("click", startSimliCall);
    drawer.querySelector("#rxuSimEnd").addEventListener("click", endSimliCall);
    drawer.querySelector("#rxuSimMic").addEventListener("click", () => startMicQuestion({ isAuto: false }));

    const sendQ = () => {
      const inp = document.getElementById("rxuSimInp");
      const val = inp?.value?.trim();
      if (!val) return;
      inp.value = "";
      askDoctorQuestion(val);
    };
    drawer.querySelector("#rxuSimSend").addEventListener("click", sendQ);
    drawer.querySelector("#rxuSimInp").addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); sendQ(); }
    });
    document.getElementById("languageSelect")?.addEventListener("change", refreshSimliLabels);
    window.addEventListener("beforeunload", () => { if (sim.connected) endSimliCall(); });

    refreshSimliLabels();
  }

  const waitMount = () => {
    if (document.getElementById("rxuBar")) mountSimliDrawer();
    else setTimeout(waitMount, 100);
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", waitMount) : waitMount();
})();
