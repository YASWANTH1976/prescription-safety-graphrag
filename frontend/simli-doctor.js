(() => {
  if (window.__rxSimliDoctorLoaded) return;
  window.__rxSimliDoctorLoaded = true;

  const origFetch = window.fetch.bind(window);
  const origPlay = HTMLAudioElement.prototype.play;

  const SIM_COPY = {
    en: {
      btnShow: "\ud83c\udfa5 Live AI Doctor",
      btnHide: "\ud83c\udfa5 Hide Video",
      livePill: "LIVE VIDEO",
      standbyPill: "STANDBY (0 MIN USED)",
      ovTitle: "Photorealistic AI Care Doctor",
      ovSub: "Click Start Live Video to connect in English, Hindi, Telugu, or Tamil.",
      title: "\ud83c\udfa5 Live AI Video Doctor",
      close: "\u2715 Close",
      sub: "Click-to-start only (auto-stops after 45s idle). While live, clicking Listen / Read Aloud, Cheaper Substitutes, or any 3D Pill speaks directly through the live video doctor with zero double voice.",
      start: "\u25b6 Start Live Video",
      greetBtn: "\ud83d\udde3 Greet / Explain Report",
      end: "\u23f9 End Call",
      readyLog: "Ready \u2014 click Start Live Video when you want to speak face-to-face.",
      reqToken: "Requesting secure video session...",
      loadingClient: "Loading live video client...",
      connecting: "Connecting photorealistic video stream...",
      liveLog: "Live! Click Explain Report, Cheaper Substitutes, or Read Aloud in your language.",
      speaking: "Speaking in English...",
      stopped: "Video stopped. Audio Orb remains active with 0 video minutes used.",
      ended: "Session ended (free minutes paused).",
      needStart: "Click Start Live Video first.",
      avatars: { doctor: "Doctor", zahra: "Zahra", tina: "Tina", anna: "Anna", daniel: "Daniel" },
      greeting: "Hello! I am your live AI medicine safety guide. Verify your prescription or search any Indian brand and I will explain clashes and cheaper exact-salt options clearly.",
    },
    hi: {
      btnShow: "\ud83c\udfa5 \u0932\u093e\u0907\u0935 AI \u0921\u0949\u0915\u094d\u091f\u0930",
      btnHide: "\ud83c\udfa5 \u0935\u0940\u0921\u093f\u092f\u094b \u091b\u093f\u092a\u093e\u090f\u0902",
      livePill: "\u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b",
      standbyPill: "\u0924\u0948\u092f\u093e\u0930 (0 \u092e\u093f\u0928\u091f)",
      ovTitle: "\u0932\u093e\u0907\u0935 AI \u0926\u0935\u093e \u0921\u0949\u0915\u094d\u091f\u0930",
      ovSub: "\u0939\u093f\u0902\u0926\u0940 \u092e\u0947\u0902 \u092c\u093e\u0924 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902\u0964",
      title: "\ud83c\udfa5 \u0932\u093e\u0907\u0935 AI \u0935\u0940\u0921\u093f\u092f\u094b \u0921\u0949\u0915\u094d\u091f\u0930",
      close: "\u2715 \u092c\u0902\u0926 \u0915\u0930\u0947\u0902",
      sub: "\u0915\u094d\u0932\u093f\u0915 \u0915\u0930\u0915\u0947 \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902 (45 \u0938\u0947\u0915\u0902\u0921 \u0936\u093e\u0902\u0924 \u0930\u0939\u0928\u0947 \u092a\u0930 \u0905\u092a\u0928\u0947 \u0906\u092a \u092c\u0902\u0926 \u0939\u094b \u091c\u093e\u0924\u093e \u0939\u0948)\u0964 \u0932\u093e\u0907\u0935 \u0939\u094b\u0928\u0947 \u092a\u0930 \u0938\u0941\u0928\u0947\u0902, \u0938\u0938\u094d\u0924\u0947 \u0935\u093f\u0915\u0932\u094d\u092a \u092f\u093e 3D \u0926\u0935\u093e \u092a\u0930 \u0915\u094d\u0932\u093f\u0915 \u0915\u0930\u0928\u0947 \u0938\u0947 \u0921\u0949\u0915\u094d\u091f\u0930 \u0939\u093f\u0902\u0926\u0940 \u092e\u0947\u0902 \u0938\u092e\u091d\u093e\u090f\u0902\u0917\u0940\u0964",
      start: "\u25b6 \u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902",
      greetBtn: "\ud83d\udde3 \u0930\u093f\u092a\u094b\u0930\u094d\u091f \u0938\u092e\u091d\u093e\u090f\u0902",
      end: "\u23f9 \u0915\u0949\u0932 \u092c\u0902\u0926 \u0915\u0930\u0947\u0902",
      readyLog: "\u0924\u0948\u092f\u093e\u0930 \u2014 \u0938\u0940\u0927\u0947 \u092c\u093e\u0924 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902\u0964",
      reqToken: "\u0938\u0941\u0930\u0915\u094d\u0937\u093f\u0924 \u0935\u0940\u0921\u093f\u092f\u094b \u0938\u0947\u0936\u0928 \u091c\u094b\u0921\u093c\u093e \u091c\u093e \u0930\u0939\u093e \u0939\u0948...",
      loadingClient: "\u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0932\u094b\u0921 \u0939\u094b \u0930\u0939\u093e \u0939\u0948...",
      connecting: "\u0932\u093e\u0907\u0935 \u0921\u0949\u0915\u094d\u091f\u0930 \u0938\u0947 \u091c\u0941\u0921\u093c \u0930\u0939\u0947 \u0939\u0948\u0902...",
      liveLog: "\u0932\u093e\u0907\u0935! \u0930\u093f\u092a\u094b\u0930\u094d\u091f \u0938\u092e\u091d\u093e\u090f\u0902 \u092f\u093e \u0938\u0938\u094d\u0924\u0947 \u0935\u093f\u0915\u0932\u094d\u092a \u092a\u0930 \u0915\u094d\u0932\u093f\u0915 \u0915\u0930\u0947\u0902\u0964",
      speaking: "\u0939\u093f\u0902\u0926\u0940 \u092e\u0947\u0902 \u092c\u094b\u0932 \u0930\u0939\u0940 \u0939\u0948\u0902...",
      stopped: "\u0935\u0940\u0921\u093f\u092f\u094b \u092c\u0902\u0926\u0964 \u0911\u0921\u093f\u092f\u094b \u0917\u093e\u0907\u0921 \u091a\u093e\u0932\u0942 \u0939\u0948\u0964",
      ended: "\u0938\u0947\u0936\u0928 \u0938\u092e\u093e\u092a\u094d\u0924 \u0939\u0941\u0906\u0964",
      needStart: "\u092a\u0939\u0932\u0947 \u0932\u093e\u0907\u0935 \u0935\u0940\u0921\u093f\u092f\u094b \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902\u0964",
      avatars: { doctor: "\u0921\u0949\u0915\u094d\u091f\u0930", zahra: "\u091c\u093c\u0939\u0930\u093e", tina: "\u091f\u0940\u0928\u093e", anna: "\u090f\u0928\u093e", daniel: "\u0921\u0948\u0928\u093f\u092f\u0932" },
      greeting: "\u0928\u092e\u0938\u094d\u0924\u0947! \u092e\u0948\u0902 \u0906\u092a\u0915\u0940 \u0932\u093e\u0907\u0935 AI \u0926\u0935\u093e \u0938\u0941\u0930\u0915\u094d\u0937\u093e \u0917\u093e\u0907\u0921 \u0939\u0942\u0902\u0964 \u0905\u092a\u0928\u093e \u092a\u0930\u094d\u091a\u093e \u091c\u093e\u0902\u091a\u0947\u0902 \u092f\u093e \u0915\u094b\u0908 \u092d\u093e\u0930\u0924\u0940\u092f \u0926\u0935\u093e \u0916\u094b\u091c\u0947\u0902, \u092e\u0948\u0902 \u0916\u0924\u0930\u093e \u0914\u0930 \u0938\u0938\u094d\u0924\u0947 \u0935\u093f\u0915\u0932\u094d\u092a \u0938\u092e\u091d\u093e\u090a\u0902\u0917\u0940\u0964",
    },
    te: {
      btnShow: "\ud83c\udfa5 \u0c32\u0c48\u0c35\u0c4d AI \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d",
      btnHide: "\ud83c\udfa5 \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c26\u0c3e\u0c1a\u0c41",
      livePill: "\u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b",
      standbyPill: "\u0c38\u0c3f\u0c26\u0c4d\u0c27\u0c02\u0c17\u0c3e \u0c09\u0c02\u0c26\u0c3f (0 \u0c28\u0c3f.)",
      ovTitle: "\u0c32\u0c48\u0c35\u0c4d AI \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d",
      ovSub: "\u0c24\u0c46\u0c32\u0c41\u0c17\u0c41\u0c32\u0c4b \u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c1f\u0c3e\u0c28\u0c3f\u0c15\u0c3f \u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c2a\u0c4d\u0c30\u0c3e\u0c30\u0c02\u0c2d\u0c3f\u0c02\u0c1a\u0c02\u0c21\u0c3f.",
      title: "\ud83c\udfa5 \u0c32\u0c48\u0c35\u0c4d AI \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d",
      close: "\u2715 \u0c2e\u0c42\u0c38\u0c3f\u0c35\u0c47\u0c2f\u0c3f",
      sub: "\u0c15\u0c4d\u0c32\u0c3f\u0c15\u0c4d \u0c1a\u0c47\u0c38\u0c3f \u0c2a\u0c4d\u0c30\u0c3e\u0c30\u0c02\u0c2d\u0c3f\u0c02\u0c1a\u0c02\u0c21\u0c3f (45 \u0c38\u0c46\u0c15\u0c28\u0c4d\u0c32 \u0c24\u0c30\u0c4d\u0c35\u0c3e\u0c24 \u0c06\u0c1f\u0c4b\u0c2e\u0c47\u0c1f\u0c3f\u0c15\u0c4d\u200c\u0c17\u0c3e \u0c06\u0c17\u0c41\u0c24\u0c41\u0c02\u0c26\u0c3f). \u0c32\u0c48\u0c35\u0c4d\u200c\u0c32\u0c4b \u0c09\u0c28\u0c4d\u0c28\u0c2a\u0c4d\u0c2a\u0c41\u0c21\u0c41 \u0c35\u0c3f\u0c28\u0c02\u0c21\u0c3f, \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c32\u0c47\u0c26\u0c3e 3D \u0c2e\u0c02\u0c26\u0c41\u0c2a\u0c48 \u0c28\u0c4a\u0c15\u0c4d\u0c15\u0c3f\u0c24\u0c47 \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d \u0c24\u0c46\u0c32\u0c41\u0c17\u0c41\u0c32\u0c4b \u0c35\u0c3f\u0c35\u0c30\u0c3f\u0c38\u0c4d\u0c24\u0c3e\u0c30\u0c41.",
      start: "\u25b6 \u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c2a\u0c4d\u0c30\u0c3e\u0c30\u0c02\u0c2d\u0c3f\u0c02\u0c1a\u0c41",
      greetBtn: "\ud83d\udde3 \u0c35\u0c3f\u0c35\u0c30\u0c23 \u0c35\u0c3f\u0c28\u0c02\u0c21\u0c3f",
      end: "\u23f9 \u0c15\u0c3e\u0c32\u0c4d \u0c2e\u0c41\u0c17\u0c3f\u0c02\u0c1a\u0c41",
      readyLog: "\u0c38\u0c3f\u0c26\u0c4d\u0c27\u0c02 \u2014 \u0c2e\u0c41\u0c16\u0c3e\u0c2e\u0c41\u0c16\u0c3f \u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c1f\u0c3e\u0c28\u0c3f\u0c15\u0c3f \u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c2a\u0c4d\u0c30\u0c3e\u0c30\u0c02\u0c2d\u0c3f\u0c02\u0c1a\u0c02\u0c21\u0c3f.",
      reqToken: "\u0c38\u0c41\u0c30\u0c15\u0c4d\u0c37\u0c3f\u0c24 \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c38\u0c46\u0c37\u0c28\u0c4d \u0c24\u0c40\u0c38\u0c41\u0c15\u0c41\u0c02\u0c1f\u0c4b\u0c02\u0c26\u0c3f...",
      loadingClient: "\u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c32\u0c4b\u0c21\u0c4d \u0c05\u0c35\u0c41\u0c24\u0c4b\u0c02\u0c26\u0c3f...",
      connecting: "\u0c32\u0c48\u0c35\u0c4d \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d\u200c\u0c24\u0c4b \u0c15\u0c28\u0c46\u0c15\u0c4d\u0c1f\u0c4d \u0c05\u0c35\u0c41\u0c24\u0c4b\u0c02\u0c26\u0c3f...",
      liveLog: "\u0c32\u0c48\u0c35\u0c4d! \u0c35\u0c3f\u0c35\u0c30\u0c23 \u0c35\u0c3f\u0c28\u0c02\u0c21\u0c3f \u0c32\u0c47\u0c26\u0c3e \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c2a\u0c48 \u0c28\u0c4a\u0c15\u0c4d\u0c15\u0c02\u0c21\u0c3f.",
      speaking: "\u0c24\u0c46\u0c32\u0c41\u0c17\u0c41\u0c32\u0c4b \u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c41\u0c24\u0c41\u0c28\u0c4d\u0c28\u0c3e\u0c30\u0c41...",
      stopped: "\u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c06\u0c17\u0c3f\u0c02\u0c26\u0c3f. \u0c06\u0c21\u0c3f\u0c2f\u0c4b \u0c17\u0c48\u0c21\u0c4d \u0c38\u0c3f\u0c26\u0c4d\u0c27\u0c02\u0c17\u0c3e \u0c09\u0c02\u0c26\u0c3f.",
      ended: "\u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c38\u0c46\u0c37\u0c28\u0c4d \u0c2e\u0c41\u0c17\u0c3f\u0c38\u0c3f\u0c02\u0c26\u0c3f.",
      needStart: "\u0c2e\u0c41\u0c02\u0c26\u0c41\u0c17\u0c3e \u0c32\u0c48\u0c35\u0c4d \u0c35\u0c40\u0c21\u0c3f\u0c2f\u0c4b \u0c2a\u0c4d\u0c30\u0c3e\u0c30\u0c02\u0c2d\u0c3f\u0c02\u0c1a\u0c02\u0c21\u0c3f.",
      avatars: { doctor: "\u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d", zahra: "\u0c1c\u0c39\u0c4d\u0c30\u0c3e", tina: "\u0c1f\u0c40\u0c28\u0c3e", anna: "\u0c05\u0c28\u0c4d\u0c28\u0c3e", daniel: "\u0c21\u0c3e\u0c28\u0c3f\u0c2f\u0c46\u0c32\u0c4d" },
      greeting: "\u0c28\u0c2e\u0c38\u0c4d\u0c15\u0c3e\u0c30\u0c02! \u0c28\u0c47\u0c28\u0c41 \u0c2e\u0c40 \u0c32\u0c48\u0c35\u0c4d AI \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c2d\u0c26\u0c4d\u0c30\u0c24\u0c3e \u0c17\u0c48\u0c21\u0c4d. \u0c2e\u0c40 \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c28\u0c41 \u0c24\u0c28\u0c3f\u0c16\u0c40 \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f \u0c32\u0c47\u0c26\u0c3e \u0c0f\u0c26\u0c48\u0c28\u0c3e \u0c2d\u0c3e\u0c30\u0c24\u0c40\u0c2f \u0c2e\u0c02\u0c26\u0c41\u0c28\u0c41 \u0c35\u0c46\u0c24\u0c15\u0c02\u0c21\u0c3f.",
    },
    ta: {
      btnShow: "\ud83c\udfa5 \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf AI \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd",
      btnHide: "\ud83c\udfa5 \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0bae\u0bb1\u0bc8",
      livePill: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb",
      standbyPill: "\u0ba4\u0baf\u0bbe\u0bb0\u0bcd (0 \u0ba8\u0bbf\u0bae\u0bbf\u0b9f\u0bae\u0bcd)",
      ovTitle: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf AI \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd",
      ovSub: "\u0ba4\u0bae\u0bbf\u0bb4\u0bbf\u0bb2\u0bcd \u0baa\u0bc7\u0b9a \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd.",
      title: "\ud83c\udfa5 \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf AI \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd",
      close: "\u2715 \u0bae\u0bc2\u0b9f\u0bc1",
      sub: "\u0b95\u0bbf\u0bb3\u0bbf\u0b95\u0bcd \u0b9a\u0bc6\u0baf\u0bcd\u0ba4\u0bc1 \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd (45 \u0bb5\u0bbf\u0ba9\u0bbe\u0b9f\u0bbf\u0b95\u0bb3\u0bcd \u0b85\u0bae\u0bc8\u0ba4\u0bbf\u0baf\u0bbe\u0b95 \u0b87\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bbe\u0bb2\u0bcd \u0ba4\u0bbe\u0ba9\u0bbe\u0b95\u0bb5\u0bc7 \u0ba8\u0bbf\u0ba9\u0bcd\u0bb1\u0bc1\u0bb5\u0bbf\u0b9f\u0bc1\u0bae\u0bcd). \u0ba8\u0bc7\u0bb0\u0bb2\u0bc8\u0baf\u0bbf\u0bb2\u0bcd \u0b87\u0bb0\u0bc1\u0b95\u0bcd\u0b95\u0bc1\u0bae\u0bcd\u0baa\u0bcb\u0ba4\u0bc1 \u0b95\u0bc7\u0bb3\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd, \u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1 \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 3D \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc8\u0ba4\u0bcd \u0ba4\u0b9f\u0bcd\u0b9f\u0bbf\u0ba9\u0bbe\u0bb2\u0bcd \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd \u0ba4\u0bae\u0bbf\u0bb4\u0bbf\u0bb2\u0bcd \u0bb5\u0bbf\u0bb3\u0b95\u0bcd\u0b95\u0bc1\u0bb5\u0bbe\u0bb0\u0bcd.",
      start: "\u25b6 \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bc1",
      greetBtn: "\ud83d\udde3 \u0b85\u0bb1\u0bbf\u0b95\u0bcd\u0b95\u0bc8 \u0bb5\u0bbf\u0bb3\u0b95\u0bcd\u0b95\u0bc1",
      end: "\u23f9 \u0b85\u0bb4\u0bc8\u0baa\u0bcd\u0baa\u0bc8 \u0bae\u0bc1\u0b9f\u0bbf",
      readyLog: "\u0ba4\u0baf\u0bbe\u0bb0\u0bcd \u2014 \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf\u0baf\u0bbe\u0b95 \u0baa\u0bc7\u0b9a \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd.",
      reqToken: "\u0baa\u0bbe\u0ba4\u0bc1\u0b95\u0bbe\u0baa\u0bcd\u0baa\u0bbe\u0ba9 \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0b85\u0bae\u0bb0\u0bcd\u0bb5\u0bc1 \u0baa\u0bc6\u0bb1\u0baa\u0bcd\u0baa\u0b9f\u0bc1\u0b95\u0bbf\u0bb1\u0ba4\u0bc1...",
      loadingClient: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0b8f\u0bb1\u0bcd\u0bb1\u0baa\u0bcd\u0baa\u0b9f\u0bc1\u0b95\u0bbf\u0bb1\u0ba4\u0bc1...",
      connecting: "\u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bc1\u0b9f\u0ba9\u0bcd \u0b87\u0ba3\u0bc8\u0b95\u0bcd\u0b95\u0bbf\u0bb1\u0ba4\u0bc1...",
      liveLog: "\u0ba8\u0bc7\u0bb0\u0bb2\u0bc8! \u0b85\u0bb1\u0bbf\u0b95\u0bcd\u0b95\u0bc8 \u0bb5\u0bbf\u0bb3\u0b95\u0bcd\u0b95\u0bc1 \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1 \u0ba4\u0b9f\u0bcd\u0b9f\u0bb5\u0bc1\u0bae\u0bcd.",
      speaking: "\u0ba4\u0bae\u0bbf\u0bb4\u0bbf\u0bb2\u0bcd \u0baa\u0bc7\u0b9a\u0bc1\u0b95\u0bbf\u0bb1\u0bbe\u0bb0\u0bcd...",
      stopped: "\u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba8\u0bbf\u0bb1\u0bc1\u0ba4\u0bcd\u0ba4\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1. \u0b92\u0bb2\u0bbf \u0bb5\u0bb4\u0bbf\u0b95\u0bbe\u0b9f\u0bcd\u0b9f\u0bbf \u0ba4\u0baf\u0bbe\u0bb0\u0bbe\u0b95 \u0b89\u0bb3\u0bcd\u0bb3\u0ba4\u0bc1.",
      ended: "\u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0b85\u0bae\u0bb0\u0bcd\u0bb5\u0bc1 \u0bae\u0bc1\u0b9f\u0bbf\u0ba8\u0bcd\u0ba4\u0ba4\u0bc1.",
      needStart: "\u0bae\u0bc1\u0ba4\u0bb2\u0bbf\u0bb2\u0bcd \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf \u0bb5\u0bc0\u0b9f\u0bbf\u0baf\u0bcb \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd.",
      avatars: { doctor: "\u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd", zahra: "\u0b9c\u0bb9\u0bcd\u0bb0\u0bbe", tina: "\u0b9f\u0bc0\u0ba9\u0bbe", anna: "\u0b85\u0ba9\u0bcd\u0ba9\u0bbe", daniel: "\u0b9f\u0bbe\u0ba9\u0bbf\u0baf\u0bc7\u0bb2\u0bcd" },
      greeting: "\u0bb5\u0ba3\u0b95\u0bcd\u0b95\u0bae\u0bcd! \u0ba8\u0bbe\u0ba9\u0bcd \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0ba8\u0bc7\u0bb0\u0b9f\u0bbf AI \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0baa\u0bbe\u0ba4\u0bc1\u0b95\u0bbe\u0baa\u0bcd\u0baa\u0bc1 \u0bb5\u0bb4\u0bbf\u0b95\u0bbe\u0b9f\u0bcd\u0b9f\u0bbf. \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bb3\u0bc8 \u0b9a\u0bb0\u0bbf\u0baa\u0bbe\u0bb0\u0bcd\u0b95\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd.",
    },
  };

  const sim = {
    open: false,
    client: null,
    connected: false,
    connecting: false,
    decodeCtx: null,
    suppressLocalUntil: 0,
    sendSeq: 0,
    lastLogKey: "readyLog",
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
    set("rxuSimGreet", stxt("greetBtn"));
    set("rxuSimEnd", stxt("end"));
    const avMap = stxt("avatars");
    const sel = document.getElementById("rxuSimFace");
    if (sel && avMap) {
      Array.from(sel.options).forEach((opt) => {
        if (avMap[opt.value]) opt.textContent = avMap[opt.value];
      });
    }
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
    return new Uint8Array(pcm16.buffer);
  }

  async function streamBlobToSimli(blob) {
    if (!sim.connected || !sim.client) return false;
    const seq = ++sim.sendSeq;
    try {
      const pcm = await blobToPcm16k(blob);
      if (seq !== sim.sendSeq || !sim.connected || !sim.client) return false;
      try {
        if (typeof sim.client.ClearBuffer === "function") sim.client.ClearBuffer();
        else if (typeof sim.client.clearBuffer === "function") sim.client.clearBuffer();
      } catch (_) {}
      const chunkSize = 6000;
      for (let off = 0; off < pcm.length; off += chunkSize) {
        if (seq !== sim.sendSeq || !sim.connected || !sim.client) return false;
        sim.client.sendAudioData(pcm.subarray(off, Math.min(off + chunkSize, pcm.length)));
      }
      return true;
    } catch (err) {
      setSimLog(String(err?.message || err));
      return false;
    }
  }

  async function speakViaSimli(text) {
    const clean = String(text || "").trim();
    if (!clean || !sim.connected) return;
    setSimLog(stxt("speaking"), "speaking");
    try {
      const r = await origFetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean.slice(0, 420), language: getLang() }),
      });
      if (!r.ok) throw new Error("TTS HTTP " + r.status);
      await streamBlobToSimli(await r.blob());
    } catch (err) {
      setSimLog(String(err?.message || err));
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

    try {
      const r = await origFetch("/api/simli/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ face_preset: preset }),
      });
      if (!r.ok) {
        const errData = await r.json().catch(() => ({}));
        throw new Error(errData.detail || ("HTTP " + r.status));
      }
      const data = await r.json();
      setSimLog(stxt("loadingClient"), "loadingClient");

      const mod = await import("https://esm.sh/simli-client");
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
        setTimeout(() => speakViaSimli(stxt("greeting")), 350);
      });

      const onEnd = (msg, key = null) => {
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
            <button type="button" class="rxu-btn rxu-btn-primary" id="rxuSimGreet"></button>
            <button type="button" class="rxu-btn rxu-btn-danger" id="rxuSimEnd" disabled></button>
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
      refreshSimliLabels();
    });
    drawer.querySelector("#rxuSimClose").addEventListener("click", () => {
      sim.open = false;
      drawer.classList.add("hidden");
      refreshSimliLabels();
    });
    drawer.querySelector("#rxuSimStart").addEventListener("click", startSimliCall);
    drawer.querySelector("#rxuSimEnd").addEventListener("click", endSimliCall);
    drawer.querySelector("#rxuSimGreet").addEventListener("click", () => {
      if (!sim.connected) { setSimLog(stxt("needStart"), "needStart"); return; }
      const summary = document.getElementById("resultSummary")?.textContent?.trim();
      speakViaSimli(summary || stxt("greeting"));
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
