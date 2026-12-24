(() => {
  if (window.__rxUnifiedV10) return;
  window.__rxUnifiedV10 = true;

  const origFetch = window.fetch.bind(window);
  const origPlay = HTMLAudioElement.prototype.play;
  const LOCALE = { en: "en-IN", hi: "hi-IN", te: "te-IN", ta: "ta-IN" };

  const COPY = {
    en: {
      ph: "Search 242,631 Indian brands for cheaper exact-salt substitutes (e.g. Augmentin 625, Pan 40, Dolo 650)...",
      show3d: "3D Pill Stage",
      hide3d: "Hide 3D",
      stop: "Stop Audio",
      ready: "VOICE READY",
      speaking: "SPEAKING",
      danger: "CLASH ALERT",
      caution: "CAUTION",
      safe: "VERIFIED SAFE",
      tip: "Tip: Search any Indian brand above for cheaper exact-salt options, or verify your prescription below.",
      subTitle: "Exact-Salt Cheaper Indian Substitutes (242K Database)",
      noSubs: "Already among the lowest-priced exact-salt options in this dosage form.",
      view3dRes: "View Clashes in 3D",
      waBtn: "Alert Family on WhatsApp",
      stageTitle: "\ud83e\uddca 3D Pill Collision & Hologram Stage",
      close: "\u2715 Close",
      cheaperBtn: "\ud83d\udcb0 Cheaper",
      addBtn: "+ Add",
      estSave: (n) => `Est. Save up to \u20b9${n}`,
      saveAmt: (n, p) => `Save \u20b9${n} (${p}%)`,
      sameStr: "\u2705 Same strength match",
      chkStr: "\u26a0\ufe0f Confirm exact mg strength",
      disc: "Indicative per-pack prices from 242K Indian brands. Always confirm exact mg strength & strip count with your pharmacist.",
      bDanger: "DANGER",
      bCaution: "CAUTION",
      bSafe: "SAFE",
      bSel: "SELECTED",
      bPill: "3D PILL",
      tapRisk: "Tap 3D pill if risky",
      hint3d: "Drag to rotate 3D stage \u2022 Click any 3D pill to hear its active salts & risk",
      gameBtn: "242K 3D Safety Game",
      gameStory: "Two Indian brands here hide the same active salt. Click both risky 3D pills to quarantine them!",
      gameCheck: "Check Answer",
      gameNext: "New 242K Case",
      gameExit: "Exit Game",
      subSpeak: (orig, op, alt, ap, sv) => `${orig} is about ${op} rupees. An exact-salt alternative is ${alt} at ${ap} rupees, saving about ${sv} rupees.`,
      subLowest: (orig) => `${orig} is already among the lowest-priced options for its exact active salt.`,
      pillDanger: (n, s, r) => `${n}. Red danger alert! Salts: ${s}. ${r}`,
      pillSafe: (n, s) => `${n} is verified safe. Salts: ${s}.`,
      pillInfo: (n, s) => `${n}. Active salts: ${s}.`,
      winVoice: "Great catch! Red clash neutralized.",
      retryVoice: "Follow the red 3D clash beam \u2014 both brands share the same active salt.",
    },
    hi: {
      ph: "2.42 \u0932\u093e\u0916 \u092d\u093e\u0930\u0924\u0940\u092f \u0926\u0935\u093e\u0913\u0902 \u092e\u0947\u0902 \u0938\u0938\u094d\u0924\u0947 \u0938\u092e\u093e\u0928 \u0938\u0949\u0932\u094d\u091f \u0916\u094b\u091c\u0947\u0902 (Augmentin 625, Pan 40, Dolo 650)...",
      show3d: "3D \u0926\u0935\u093e \u0938\u094d\u091f\u0947\u091c",
      hide3d: "3D \u091b\u093f\u092a\u093e\u090f\u0902",
      stop: "\u0930\u094b\u0915\u0947\u0902",
      ready: "\u0924\u0948\u092f\u093e\u0930",
      speaking: "\u092c\u094b\u0932 \u0930\u0939\u093e \u0939\u0948",
      danger: "\u0916\u0924\u0930\u093e \u091a\u0947\u0924\u093e\u0935\u0928\u0940",
      caution: "\u0938\u093e\u0935\u0927\u093e\u0928\u0940",
      safe: "\u0938\u0941\u0930\u0915\u094d\u0937\u093f\u0924",
      tip: "\u090a\u092a\u0930 \u0915\u094b\u0908 \u092d\u0940 \u092d\u093e\u0930\u0924\u0940\u092f \u0926\u0935\u093e \u0916\u094b\u091c\u0915\u0930 \u0938\u0938\u094d\u0924\u0947 \u0938\u092e\u093e\u0928 \u0938\u0949\u0932\u094d\u091f \u0935\u093f\u0915\u0932\u094d\u092a \u0926\u0947\u0916\u0947\u0902, \u092f\u093e \u0928\u0940\u091a\u0947 \u092a\u0930\u094d\u091a\u093e \u091c\u093e\u0902\u091a\u0947\u0902\u0964",
      subTitle: "\u0938\u092e\u093e\u0928 \u0938\u0949\u0932\u094d\u091f \u0935\u093e\u0932\u0947 \u0938\u0938\u094d\u0924\u0947 \u092d\u093e\u0930\u0924\u0940\u092f \u0935\u093f\u0915\u0932\u094d\u092a (242K)",
      noSubs: "\u0907\u0938\u0938\u0947 \u0938\u0938\u094d\u0924\u093e \u0938\u092e\u093e\u0928 \u0938\u0949\u0932\u094d\u091f \u0935\u093f\u0915\u0932\u094d\u092a \u0928\u0939\u0940\u0902 \u092e\u093f\u0932\u093e\u0964",
      view3dRes: "3D \u092e\u0947\u0902 \u091f\u0915\u0930\u093e\u0935 \u0926\u0947\u0916\u0947\u0902",
      waBtn: "\u092a\u0930\u093f\u0935\u093e\u0930 \u0915\u094b WhatsApp \u092d\u0947\u091c\u0947\u0902",
      stageTitle: "\ud83e\uddca 3D \u0926\u0935\u093e \u091f\u0915\u0930\u093e\u0935 \u0914\u0930 \u0939\u094b\u0932\u094b\u0917\u094d\u0930\u093e\u092e \u0938\u094d\u091f\u0947\u091c",
      close: "\u2715 \u092c\u0902\u0926 \u0915\u0930\u0947\u0902",
      cheaperBtn: "\ud83d\udcb0 \u0938\u0938\u094d\u0924\u0947 \u0935\u093f\u0915\u0932\u094d\u092a",
      addBtn: "+ \u091c\u094b\u0921\u093c\u0947\u0902",
      estSave: (n) => `\u0905\u0928\u0941\u092e\u093e\u0928\u093f\u0924 \u092c\u091a\u0924 \u20b9${n}`,
      saveAmt: (n, p) => `\u20b9${n} \u092c\u091a\u0924 (${p}%)`,
      sameStr: "\u2705 \u0938\u092e\u093e\u0928 \u092e\u093e\u0924\u094d\u0930\u093e (mg)",
      chkStr: "\u26a0\ufe0f \u092b\u093e\u0930\u094d\u092e\u0947\u0938\u093f\u0938\u094d\u091f \u0938\u0947 \u0938\u0939\u0940 mg \u091c\u093e\u0902\u091a\u0947\u0902",
      disc: "2.42 \u0932\u093e\u0916 \u092d\u093e\u0930\u0924\u0940\u092f \u0926\u0935\u093e\u0913\u0902 \u0915\u0947 \u0905\u0928\u0941\u092e\u093e\u0928\u093f\u0924 \u0926\u093e\u092e\u0964 \u0926\u0935\u093e \u092c\u0926\u0932\u0928\u0947 \u0938\u0947 \u092a\u0939\u0932\u0947 \u092b\u093e\u0930\u094d\u092e\u0947\u0938\u093f\u0938\u094d\u091f \u0938\u0947 \u0938\u0939\u0940 mg \u091c\u093e\u0902\u091a\u0947\u0902\u0964",
      bDanger: "\u0916\u0924\u0930\u093e",
      bCaution: "\u0938\u093e\u0935\u0927\u093e\u0928\u0940",
      bSafe: "\u0938\u0941\u0930\u0915\u094d\u0937\u093f\u0924",
      bSel: "\u091a\u0941\u0928\u093e \u0917\u092f\u093e",
      bPill: "3D \u0926\u0935\u093e",
      tapRisk: "\u0916\u0924\u0930\u0928\u093e\u0915 \u0926\u0935\u093e \u092a\u0930 \u0915\u094d\u0932\u093f\u0915 \u0915\u0930\u0947\u0902",
      hint3d: "3D \u0918\u0941\u092e\u093e\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0921\u094d\u0930\u0948\u0917 \u0915\u0930\u0947\u0902 \u2022 3D \u0926\u0935\u093e \u092a\u0930 \u0915\u094d\u0932\u093f\u0915 \u0915\u0930\u0947\u0902",
      gameBtn: "242K 3D \u0917\u0947\u092e",
      gameStory: "\u0926\u094b \u0926\u0935\u093e\u0913\u0902 \u092e\u0947\u0902 \u090f\u0915 \u0939\u0940 \u0938\u0949\u0932\u094d\u091f \u091b\u093f\u092a\u093e \u0939\u0948\u0964 \u0926\u094b\u0928\u094b\u0902 3D \u0926\u0935\u093e\u0913\u0902 \u092a\u0930 \u0915\u094d\u0932\u093f\u0915 \u0915\u0930\u0947\u0902!",
      gameCheck: "\u091c\u093e\u0902\u091a\u0947\u0902",
      gameNext: "\u0928\u092f\u093e 242K \u0915\u0947\u0938",
      gameExit: "\u0917\u0947\u092e \u092c\u0902\u0926",
      subSpeak: (orig, op, alt, ap, sv) => `${orig} \u0932\u0917\u092d\u0917 ${op} \u0930\u0941\u092a\u092f\u0947 \u0915\u0940 \u0939\u0948\u0964 \u0938\u092e\u093e\u0928 \u0938\u0949\u0932\u094d\u091f \u0935\u093e\u0932\u093e \u0935\u093f\u0915\u0932\u094d\u092a ${alt} \u0932\u0917\u092d\u0917 ${ap} \u0930\u0941\u092a\u092f\u0947 \u0915\u093e \u0939\u0948, \u091c\u093f\u0938\u0938\u0947 \u0932\u0917\u092d\u0917 ${sv} \u0930\u0941\u092a\u092f\u0947 \u092c\u091a\u0924\u0947 \u0939\u0948\u0902\u0964`,
      subLowest: (orig) => `${orig} \u092a\u0939\u0932\u0947 \u0938\u0947 \u0939\u0940 \u0938\u092c\u0938\u0947 \u0938\u0938\u094d\u0924\u0947 \u0935\u093f\u0915\u0932\u094d\u092a\u094b\u0902 \u092e\u0947\u0902 \u0939\u0948\u0964`,
      pillDanger: (n, s) => `${n}\u0964 \u0932\u093e\u0932 \u0916\u0924\u0930\u093e! \u0938\u0949\u0932\u094d\u091f: ${s}\u0964`,
      pillSafe: (n, s) => `${n} \u0938\u0941\u0930\u0915\u094d\u0937\u093f\u0924 \u0939\u0948\u0964 \u0938\u0949\u0932\u094d\u091f: ${s}\u0964`,
      pillInfo: (n, s) => `${n}\u0964 \u0938\u0949\u0932\u094d\u091f: ${s}\u0964`,
      winVoice: "\u0936\u093e\u092c\u093e\u0936! \u0906\u092a\u0928\u0947 \u0926\u094b\u0939\u0930\u093e \u0938\u0949\u0932\u094d\u091f \u0938\u0939\u0940 \u092a\u0939\u091a\u093e\u0928\u093e\u0964",
      retryVoice: "\u0932\u093e\u0932 3D \u0932\u0947\u091c\u093c\u0930 \u0926\u0947\u0916\u0947\u0902 \u2014 \u0926\u094b\u0928\u094b\u0902 \u0926\u0935\u093e\u0913\u0902 \u092e\u0947\u0902 \u090f\u0915 \u0939\u0940 \u0938\u0949\u0932\u094d\u091f \u0939\u0948\u0964",
    },
    te: {
      ph: "2.42 \u0c32\u0c15\u0c4d\u0c37\u0c32 \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c32\u0c4b \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c38\u0c2e\u0c3e\u0c28 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c35\u0c46\u0c24\u0c15\u0c02\u0c21\u0c3f (Augmentin 625, Pan 40, Dolo 650)...",
      show3d: "3D \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c38\u0c4d\u0c1f\u0c47\u0c1c\u0c4d",
      hide3d: "3D \u0c26\u0c3e\u0c1a\u0c41",
      stop: "\u0c06\u0c2a\u0c02\u0c21\u0c3f",
      ready: "\u0c38\u0c3f\u0c26\u0c4d\u0c27\u0c02",
      speaking: "\u0c2e\u0c3e\u0c1f\u0c4d\u0c32\u0c3e\u0c21\u0c41\u0c24\u0c4b\u0c02\u0c26\u0c3f",
      danger: "\u0c2a\u0c4d\u0c30\u0c2e\u0c3e\u0c26 \u0c39\u0c46\u0c1a\u0c4d\u0c1a\u0c30\u0c3f\u0c15",
      caution: "\u0c1c\u0c3e\u0c17\u0c4d\u0c30\u0c24\u0c4d\u0c24",
      safe: "\u0c38\u0c41\u0c30\u0c15\u0c4d\u0c37\u0c3f\u0c24\u0c02",
      tip: "\u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c38\u0c2e\u0c3e\u0c28 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c15\u0c4b\u0c38\u0c02 \u0c2a\u0c48\u0c28 \u0c35\u0c46\u0c24\u0c15\u0c02\u0c21\u0c3f, \u0c32\u0c47\u0c26\u0c3e \u0c15\u0c3f\u0c02\u0c26 \u0c2e\u0c40 \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c28\u0c41 \u0c24\u0c28\u0c3f\u0c16\u0c40 \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f.",
      subTitle: "\u0c05\u0c26\u0c47 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c2d\u0c3e\u0c30\u0c24\u0c40\u0c2f \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c41 (242K)",
      noSubs: "\u0c07\u0c02\u0c24\u0c15\u0c28\u0c4d\u0c28\u0c3e \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c38\u0c2e\u0c3e\u0c28 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c2e\u0c02\u0c26\u0c41 \u0c15\u0c28\u0c3f\u0c2a\u0c3f\u0c02\u0c1a\u0c32\u0c47\u0c26\u0c41.",
      view3dRes: "3D \u0c32\u0c4b \u0c18\u0c30\u0c4d\u0c37\u0c23\u0c32\u0c41 \u0c1a\u0c42\u0c21\u0c02\u0c21\u0c3f",
      waBtn: "\u0c15\u0c41\u0c1f\u0c41\u0c02\u0c2c\u0c3e\u0c28\u0c3f\u0c15\u0c3f WhatsApp",
      stageTitle: "\ud83e\uddca 3D \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c18\u0c30\u0c4d\u0c37\u0c23 & \u0c39\u0c4b\u0c32\u0c4b\u0c17\u0c4d\u0c30\u0c3e\u0c2e\u0c4d \u0c38\u0c4d\u0c1f\u0c47\u0c1c\u0c4d",
      close: "\u2715 \u0c2e\u0c42\u0c38\u0c3f\u0c35\u0c47\u0c2f\u0c3f",
      cheaperBtn: "\ud83d\udcb0 \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30",
      addBtn: "+ \u0c1c\u0c4b\u0c21\u0c3f\u0c02\u0c1a\u0c41",
      estSave: (n) => `\u0c38\u0c41\u0c2e\u0c3e\u0c30\u0c41 \u20b9${n} \u0c06\u0c26\u0c3e`,
      saveAmt: (n, p) => `\u20b9${n} \u0c06\u0c26\u0c3e (${p}%)`,
      sameStr: "\u2705 \u0c38\u0c2e\u0c3e\u0c28 \u0c2e\u0c4b\u0c24\u0c3e\u0c26\u0c41 (mg)",
      chkStr: "\u26a0\ufe0f \u0c2b\u0c3e\u0c30\u0c4d\u0c2e\u0c38\u0c3f\u0c38\u0c4d\u0c1f\u0c4d\u200c\u0c24\u0c4b mg \u0c28\u0c3f\u0c30\u0c4d\u0c27\u0c3e\u0c30\u0c3f\u0c02\u0c1a\u0c41\u0c15\u0c4b\u0c02\u0c21\u0c3f",
      disc: "2.42 \u0c32\u0c15\u0c4d\u0c37\u0c32 \u0c2d\u0c3e\u0c30\u0c24\u0c40\u0c2f \u0c2e\u0c02\u0c26\u0c41\u0c32 \u0c38\u0c42\u0c1a\u0c3f\u0c15 \u0c27\u0c30\u0c32\u0c41. \u0c2e\u0c02\u0c26\u0c41 \u0c2e\u0c3e\u0c30\u0c4d\u0c1a\u0c47 \u0c2e\u0c41\u0c02\u0c26\u0c41 \u0c2b\u0c3e\u0c30\u0c4d\u0c2e\u0c38\u0c3f\u0c38\u0c4d\u0c1f\u0c4d\u200c\u0c24\u0c4b \u0c38\u0c30\u0c3f\u0c1a\u0c42\u0c38\u0c41\u0c15\u0c4b\u0c02\u0c21\u0c3f.",
      bDanger: "\u0c2a\u0c4d\u0c30\u0c2e\u0c3e\u0c26\u0c02",
      bCaution: "\u0c1c\u0c3e\u0c17\u0c4d\u0c30\u0c24\u0c4d\u0c24",
      bSafe: "\u0c38\u0c41\u0c30\u0c15\u0c4d\u0c37\u0c3f\u0c24\u0c02",
      bSel: "\u0c0e\u0c02\u0c2a\u0c3f\u0c15",
      bPill: "3D \u0c2e\u0c02\u0c26\u0c41",
      tapRisk: "\u0c2a\u0c4d\u0c30\u0c2e\u0c3e\u0c26 \u0c2e\u0c02\u0c26\u0c41\u0c2a\u0c48 \u0c28\u0c4a\u0c15\u0c4d\u0c15\u0c02\u0c21\u0c3f",
      hint3d: "3D \u0c24\u0c3f\u0c2a\u0c4d\u0c2a\u0c21\u0c3e\u0c28\u0c3f\u0c15\u0c3f \u0c21\u0c4d\u0c30\u0c3e\u0c17\u0c4d \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f \u2022 3D \u0c2e\u0c02\u0c26\u0c41\u0c2a\u0c48 \u0c28\u0c4a\u0c15\u0c4d\u0c15\u0c02\u0c21\u0c3f",
      gameBtn: "242K 3D \u0c17\u0c47\u0c2e\u0c4d",
      gameStory: "\u0c30\u0c46\u0c02\u0c21\u0c41 \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c32\u0c4b \u0c12\u0c15\u0c47 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c09\u0c02\u0c26\u0c3f. \u0c06 \u0c30\u0c46\u0c02\u0c21\u0c41 3D \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c2a\u0c48 \u0c28\u0c4a\u0c15\u0c4d\u0c15\u0c02\u0c21\u0c3f!",
      gameCheck: "\u0c24\u0c28\u0c3f\u0c16\u0c40",
      gameNext: "\u0c15\u0c4a\u0c24\u0c4d\u0c24 242K \u0c15\u0c47\u0c38\u0c41",
      gameExit: "\u0c17\u0c47\u0c2e\u0c4d \u0c2e\u0c42\u0c38\u0c3f\u0c35\u0c47\u0c2f\u0c3f",
      subSpeak: (orig, op, alt, ap, sv) => `${orig} \u0c38\u0c41\u0c2e\u0c3e\u0c30\u0c41 ${op} \u0c30\u0c42\u0c2a\u0c3e\u0c2f\u0c32\u0c41. \u0c05\u0c26\u0c47 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c17\u0c32 ${alt} \u0c38\u0c41\u0c2e\u0c3e\u0c30\u0c41 ${ap} \u0c30\u0c42\u0c2a\u0c3e\u0c2f\u0c32\u0c15\u0c41 \u0c32\u0c2d\u0c3f\u0c38\u0c4d\u0c24\u0c41\u0c02\u0c26\u0c3f, \u0c26\u0c40\u0c28\u0c3f\u0c24\u0c4b \u0c38\u0c41\u0c2e\u0c3e\u0c30\u0c41 ${sv} \u0c30\u0c42\u0c2a\u0c3e\u0c2f\u0c32\u0c41 \u0c06\u0c26\u0c3e \u0c05\u0c35\u0c41\u0c24\u0c3e\u0c2f\u0c3f.`,
      subLowest: (orig) => `${orig} \u0c07\u0c2a\u0c4d\u0c2a\u0c1f\u0c3f\u0c15\u0c47 \u0c24\u0c15\u0c4d\u0c15\u0c41\u0c35 \u0c27\u0c30 \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c32\u0c4b \u0c12\u0c15\u0c1f\u0c3f.`,
      pillDanger: (n, s) => `${n}. \u0c0e\u0c30\u0c41\u0c2a\u0c41 \u0c2a\u0c4d\u0c30\u0c2e\u0c3e\u0c26\u0c02! \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d: ${s}.`,
      pillSafe: (n, s) => `${n} \u0c38\u0c41\u0c30\u0c15\u0c4d\u0c37\u0c3f\u0c24\u0c02. \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d: ${s}.`,
      pillInfo: (n, s) => `${n}. \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d: ${s}.`,
      winVoice: "\u0c05\u0c26\u0c4d\u0c2d\u0c41\u0c24\u0c02! \u0c2e\u0c40\u0c30\u0c41 \u0c12\u0c15\u0c47 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c2a\u0c4d\u0c30\u0c2e\u0c3e\u0c26\u0c3e\u0c28\u0c4d\u0c28\u0c3f \u0c38\u0c30\u0c3f\u0c17\u0c4d\u0c17\u0c3e \u0c17\u0c41\u0c30\u0c4d\u0c24\u0c3f\u0c02\u0c1a\u0c3e\u0c30\u0c41.",
      retryVoice: "\u0c0e\u0c30\u0c41\u0c2a\u0c41 3D \u0c32\u0c47\u0c1c\u0c30\u0c4d \u0c1a\u0c42\u0c21\u0c02\u0c21\u0c3f \u2014 \u0c30\u0c46\u0c02\u0c21\u0c41 \u0c2e\u0c02\u0c26\u0c41\u0c32\u0c32\u0c4b \u0c12\u0c15\u0c47 \u0c38\u0c3e\u0c32\u0c4d\u0c1f\u0c4d \u0c09\u0c02\u0c26\u0c3f.",
    },
    ta: {
      ph: "2.42 \u0bb2\u0b9f\u0bcd\u0b9a\u0bae\u0bcd \u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bb3\u0bbf\u0bb2\u0bcd \u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1 \u0ba4\u0bc7\u0b9f\u0bc1\u0b95 (Augmentin 625, Pan 40, Dolo 650)...",
      show3d: "3D \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0bae\u0bc7\u0b9f\u0bc8",
      hide3d: "3D \u0bae\u0bb1\u0bc8",
      stop: "\u0ba8\u0bbf\u0bb1\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1",
      ready: "\u0ba4\u0baf\u0bbe\u0bb0\u0bcd",
      speaking: "\u0baa\u0bc7\u0b9a\u0bc1\u0b95\u0bbf\u0bb1\u0ba4\u0bc1",
      danger: "\u0b86\u0baa\u0ba4\u0bcd\u0ba4\u0bc1",
      caution: "\u0b95\u0bb5\u0ba9\u0bae\u0bcd",
      safe: "\u0baa\u0bbe\u0ba4\u0bc1\u0b95\u0bbe\u0baa\u0bcd\u0baa\u0bc1",
      tip: "\u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1 \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bb3\u0bc8 \u0bae\u0bc7\u0bb2\u0bc7 \u0ba4\u0bc7\u0b9f\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd, \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0b95\u0bc0\u0bb4\u0bc7 \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bb3\u0bc8 \u0b9a\u0bb0\u0bbf\u0baa\u0bbe\u0bb0\u0bcd\u0b95\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd.",
      subTitle: "\u0b85\u0ba4\u0bc7 \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd \u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1\u0b95\u0bb3\u0bcd (242K)",
      noSubs: "\u0b87\u0ba4\u0bc8 \u0bb5\u0bbf\u0b9f \u0bae\u0bb2\u0bbf\u0bb5\u0bbe\u0ba9 \u0b85\u0ba4\u0bc7 \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0b87\u0bb2\u0bcd\u0bb2\u0bc8.",
      view3dRes: "3D-\u0b87\u0bb2\u0bcd \u0bae\u0bcb\u0ba4\u0bb2\u0bcd\u0b95\u0bb3\u0bc8\u0baa\u0bcd \u0baa\u0bbe\u0bb0\u0bcd",
      waBtn: "\u0b95\u0bc1\u0b9f\u0bc1\u0bae\u0bcd\u0baa\u0bae\u0bcd WhatsApp",
      stageTitle: "\ud83e\uddca 3D \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0bae\u0bcb\u0ba4\u0bb2\u0bcd & \u0bb9\u0bcb\u0bb2\u0bcb\u0b95\u0bbf\u0bb0\u0bbe\u0bae\u0bcd \u0bae\u0bc7\u0b9f\u0bc8",
      close: "\u2715 \u0bae\u0bc2\u0b9f\u0bc1",
      cheaperBtn: "\ud83d\udcb0 \u0bae\u0bb2\u0bbf\u0bb5\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1",
      addBtn: "+ \u0b9a\u0bc7\u0bb0\u0bcd",
      estSave: (n) => `\u0b9a\u0bc1\u0bae\u0bbe\u0bb0\u0bcd \u20b9${n} \u0bae\u0bbf\u0b9a\u0bcd\u0b9a\u0bae\u0bcd`,
      saveAmt: (n, p) => `\u20b9${n} \u0bae\u0bbf\u0b9a\u0bcd\u0b9a\u0bae\u0bcd (${p}%)`,
      sameStr: "\u2705 \u0b92\u0bb0\u0bc7 \u0b85\u0bb3\u0bb5\u0bc1 (mg)",
      chkStr: "\u26a0\ufe0f \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bbe\u0bb3\u0bb0\u0bbf\u0b9f\u0bae\u0bcd mg \u0b9a\u0bb0\u0bbf\u0baa\u0bbe\u0bb0\u0bcd\u0b95\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd",
      disc: "2.42 \u0bb2\u0b9f\u0bcd\u0b9a\u0bae\u0bcd \u0b87\u0ba8\u0bcd\u0ba4\u0bbf\u0baf \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bb3\u0bbf\u0ba9\u0bcd \u0b95\u0bc1\u0bb1\u0bbf\u0baa\u0bcd\u0baa\u0bc1 \u0bb5\u0bbf\u0bb2\u0bc8\u0b95\u0bb3\u0bcd. \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd \u0bae\u0bc1\u0ba9\u0bcd \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bbe\u0bb3\u0bb0\u0bbf\u0b9f\u0bae\u0bcd \u0b89\u0bb1\u0bc1\u0ba4\u0bbf \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0bb5\u0bc1\u0bae\u0bcd.",
      bDanger: "\u0b86\u0baa\u0ba4\u0bcd\u0ba4\u0bc1",
      bCaution: "\u0b95\u0bb5\u0ba9\u0bae\u0bcd",
      bSafe: "\u0baa\u0bbe\u0ba4\u0bc1\u0b95\u0bbe\u0baa\u0bcd\u0baa\u0bc1",
      bSel: "\u0ba4\u0bc7\u0bb0\u0bcd\u0bb5\u0bc1",
      bPill: "3D \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1",
      tapRisk: "\u0b86\u0baa\u0ba4\u0bcd\u0ba4\u0bbe\u0ba9 \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc8 \u0ba4\u0b9f\u0bcd\u0b9f\u0bb5\u0bc1\u0bae\u0bcd",
      hint3d: "3D \u0b9a\u0bc1\u0bb4\u0bb1\u0bcd\u0bb1 \u0b87\u0bb4\u0bc1\u0b95\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd \u2022 3D \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc8 \u0ba4\u0b9f\u0bcd\u0b9f\u0bb5\u0bc1\u0bae\u0bcd",
      gameBtn: "242K 3D \u0bb5\u0bbf\u0bb3\u0bc8\u0baf\u0bbe\u0b9f\u0bcd\u0b9f\u0bc1",
      gameStory: "\u0b87\u0bb0\u0ba3\u0bcd\u0b9f\u0bc1 \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bb3\u0bbf\u0bb2\u0bcd \u0b92\u0bb0\u0bc7 \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd \u0b89\u0bb3\u0bcd\u0bb3\u0ba4\u0bc1. \u0b87\u0bb0\u0ba3\u0bcd\u0b9f\u0bc8\u0baf\u0bc1\u0bae\u0bcd \u0ba4\u0b9f\u0bcd\u0b9f\u0bb5\u0bc1\u0bae\u0bcd!",
      gameCheck: "\u0b9a\u0bb0\u0bbf\u0baa\u0bbe\u0bb0\u0bcd",
      gameNext: "\u0baa\u0bc1\u0ba4\u0bbf\u0baf 242K \u0bb5\u0bb4\u0b95\u0bcd\u0b95\u0bc1",
      gameExit: "\u0bb5\u0bc6\u0bb3\u0bbf\u0baf\u0bc7\u0bb1\u0bc1",
      subSpeak: (orig, op, alt, ap, sv) => `${orig} \u0b9a\u0bc1\u0bae\u0bbe\u0bb0\u0bcd ${op} \u0bb0\u0bc2\u0baa\u0bbe\u0baf\u0bcd. \u0b85\u0ba4\u0bc7 \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd \u0b95\u0bca\u0ba3\u0bcd\u0b9f ${alt} \u0b9a\u0bc1\u0bae\u0bbe\u0bb0\u0bcd ${ap} \u0bb0\u0bc2\u0baa\u0bbe\u0baf\u0bcd, ${sv} \u0bb0\u0bc2\u0baa\u0bbe\u0baf\u0bcd \u0bae\u0bbf\u0b9a\u0bcd\u0b9a\u0bae\u0bcd.`,
      subLowest: (orig) => `${orig} \u0b8f\u0bb1\u0bcd\u0b95\u0ba9\u0bb5\u0bc7 \u0bae\u0bb2\u0bbf\u0bb5\u0bbe\u0ba9 \u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1\u0b95\u0bb3\u0bbf\u0bb2\u0bcd \u0b92\u0ba9\u0bcd\u0bb1\u0bc1.`,
      pillDanger: (n, s) => `${n}. \u0b9a\u0bbf\u0bb5\u0baa\u0bcd\u0baa\u0bc1 \u0b86\u0baa\u0ba4\u0bcd\u0ba4\u0bc1! \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd: ${s}.`,
      pillSafe: (n, s) => `${n} \u0baa\u0bbe\u0ba4\u0bc1\u0b95\u0bbe\u0baa\u0bcd\u0baa\u0bbe\u0ba9\u0ba4\u0bc1. \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd: ${s}.`,
      pillInfo: (n, s) => `${n}. \u0bae\u0bc2\u0bb2\u0baa\u0bcd\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd: ${s}.`,
      winVoice: "\u0b9a\u0bbf\u0bb1\u0baa\u0bcd\u0baa\u0bc1! \u0b86\u0baa\u0ba4\u0bcd\u0ba4\u0bc8 \u0b9a\u0bb0\u0bbf\u0baf\u0bbe\u0b95 \u0b95\u0ba3\u0bcd\u0b9f\u0bc1\u0baa\u0bbf\u0b9f\u0bbf\u0ba4\u0bcd\u0ba4\u0bc0\u0bb0\u0bcd\u0b95\u0bb3\u0bcd.",
      retryVoice: "\u0b9a\u0bbf\u0bb5\u0baa\u0bcd\u0baa\u0bc1 3D \u0bb2\u0bc7\u0b9a\u0bb0\u0bc8 \u0baa\u0bbe\u0bb0\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
    },
  };

  const st = {
    risk: "idle",
    speaking: false,
    seq: 0,
    abort: null,
    audios: new Set(),
    audioCtx: null,
    analyser: null,
    freq: null,
    items: [],
    clashes: [],
    verified: false,
    open3d: false,
    gameOpen: false,
    gameData: null,
    sel: new Set(),
    rev: false,
    score: 0,
    streak: 0,
    burst: 0,
    lastSubData: null,
    lastSubTarget: null,
  };

  const lang = () => {
    const v = document.getElementById("languageSelect")?.value || "en";
    return COPY[v] ? v : "en";
  };
  const t = (k) => (COPY[lang()] && COPY[lang()][k]) || COPY.en[k] || k;
  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const canon = (s) => {
    const v = String(s || "").trim().toLowerCase();
    if (v === "paracetamol") return "acetaminophen";
    if (v === "acetylsalicylic acid") return "aspirin";
    return v;
  };
  const detectForm = (n) => {
    const low = String(n || "").toLowerCase();
    if (/syrup|syp|susp|solution|tonic|liquid|\bml\b/.test(low)) return "syrup";
    if (/inj|vial|insulin|infusion/.test(low)) return "injection";
    if (/inhaler|rotacap|respule|asthalin|spray/.test(low)) return "inhaler";
    if (/drop|eye|ear|nasal/.test(low)) return "drops";
    if (/cap|capsule|dsr|ecosprin av|omeprazole/.test(low)) return "capsule";
    return "tablet";
  };

  HTMLAudioElement.prototype.play = function (...args) {
    try {
      for (const a of st.audios) {
        if (a !== this && a.id !== "rxuSimAudio") {
          try {
            a.pause();
            a.currentTime = 0;
          } catch (_) {}
          st.audios.delete(a);
        }
      }
      if (this.id !== "rxuSimAudio") st.audios.add(this);
      if (!this.__rxuV10) {
        this.__rxuV10 = true;
        this.addEventListener("playing", () => {
          st.speaking = true;
          refreshBadge();
        });
        const off = () => {
          st.audios.delete(this);
          if (!st.audios.size) {
            st.speaking = false;
            refreshBadge();
          }
        };
        this.addEventListener("pause", off);
        this.addEventListener("ended", off);
        this.addEventListener("error", off);
      }
    } catch (_) {}
    return origPlay.apply(this, args);
  };

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!st.audioCtx) {
      st.audioCtx = new AC();
      st.analyser = st.audioCtx.createAnalyser();
      st.analyser.fftSize = 128;
      st.analyser.smoothingTimeConstant = 0.78;
      st.freq = new Uint8Array(st.analyser.frequencyBinCount);
    }
    return st.audioCtx;
  }

  function audioEnergy(sec) {
    if (!st.speaking) return 0;
    if (st.analyser && st.freq && st.audioCtx?.state === "running") {
      st.analyser.getByteFrequencyData(st.freq);
      let s = 0;
      const n = Math.min(28, st.freq.length);
      for (let i = 1; i < n; i++) s += st.freq[i];
      const avg = s / ((n - 1) * 255);
      if (avg > 0.015) return Math.min(1, avg * 2.2);
    }
    return 0.28 + 0.34 * Math.abs(Math.sin(sec * 8.8) * Math.cos(sec * 3.9));
  }

  function stopAudio() {
    st.seq += 1;
    if (st.abort) {
      try {
        st.abort.abort();
      } catch (_) {}
      st.abort = null;
    }
    for (const a of st.audios) {
      try {
        a.pause();
        a.currentTime = 0;
      } catch (_) {}
    }
    st.audios.clear();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const sBtn = document.getElementById("stopAloudBtn");
    if (sBtn && !sBtn.classList.contains("hidden")) sBtn.click();
    st.speaking = false;
    refreshBadge();
  }

  function setRisk(r) {
    st.risk = r || "idle";
    const bar = document.getElementById("rxuBar");
    if (bar) bar.dataset.risk = st.risk;
    refreshBadge();
  }
  function setStatus(msg) {
    const el = document.getElementById("rxuStatusMsg");
    if (el) el.textContent = msg;
  }
  function refreshBadge() {
    const b = document.getElementById("rxuBadge");
    if (!b) return;
    b.textContent = st.speaking ? t("speaking") : t(st.risk === "idle" ? "ready" : st.risk);
  }

  async function speak(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    stopAudio();
    const mySeq = st.seq;
    setStatus(clean);
    const ctrl = new AbortController();
    st.abort = ctrl;
    try {
      const r = await origFetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean.slice(0, 420), language: lang() }),
        signal: ctrl.signal,
      });
      if (mySeq !== st.seq || !r.ok) return;
      const url = URL.createObjectURL(await r.blob());
      if (mySeq !== st.seq) {
        URL.revokeObjectURL(url);
        return;
      }
      const audio = new Audio(url);
      audio.crossOrigin = "anonymous";
      audio.addEventListener("ended", () => URL.revokeObjectURL(url));
      try {
        const ctx = ensureAudio();
        if (ctx) {
          if (ctx.state === "suspended") await ctx.resume();
          if (ctx.state === "running") {
            const src = ctx.createMediaElementSource(audio);
            src.connect(st.analyser);
            st.analyser.connect(ctx.destination);
          }
        }
      } catch (_) {}
      await audio.play();
    } catch (e) {
      if (e?.name === "AbortError" || mySeq !== st.seq) return;
      if ("speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = LOCALE[lang()] || "en-IN";
        u.onstart = () => {
          if (mySeq === st.seq) {
            st.speaking = true;
            refreshBadge();
          }
        };
        u.onend = u.onerror = () => {
          if (mySeq === st.seq) {
            st.speaking = false;
            refreshBadge();
          }
        };
        window.speechSynthesis.speak(u);
      }
    }
  }

  function startOrb() {
    const c = document.getElementById("rxuOrbCanvas");
    if (!c) return;
    const ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = 48 * dpr;
    c.height = 48 * dpr;
    ctx.scale(dpr, dpr);
    const pal = () =>
      st.risk === "danger"
        ? ["#ef4444", "#fb7185", "#fca5a5"]
        : st.risk === "caution"
        ? ["#f59e0b", "#fbbf24", "#fde68a"]
        : st.risk === "safe"
        ? ["#10b981", "#34d399", "#6ee7b7"]
        : ["#2563eb", "#38bdf8", "#818cf8"];
    (function draw(ms) {
      requestAnimationFrame(draw);
      const sec = ms / 1000;
      const en = audioEnergy(sec);
      const [c1, c2, c3] = pal();
      ctx.clearRect(0, 0, 48, 48);
      const g = ctx.createRadialGradient(24, 24, 4, 24, 24, 23);
      g.addColorStop(0, c2 + "bb");
      g.addColorStop(0.55, c1 + "55");
      g.addColorStop(1, "rgba(2,6,23,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(24, 24, 23, 0, Math.PI * 2);
      ctx.fill();
      for (let l = 0; l < 3; l++) {
        ctx.beginPath();
        const br = 9.5 + l * 3 + en * (4 + l * 1.4);
        for (let i = 0; i <= 40; i++) {
          const a = (i / 40) * Math.PI * 2;
          const r =
            br +
            Math.sin(a * (3 + l) + sec * (2.2 + l)) * (1 + en * 3.5) +
            Math.cos(a * 2 - sec * 3) * (0.6 + en * 1.5);
          const x = 24 + Math.cos(a) * r;
          const y = 24 + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = l === 0 ? c3 : l === 1 ? c2 : c1;
        ctx.lineWidth = l === 0 ? 1.8 : 1.2;
        ctx.globalAlpha = 0.85 - l * 0.2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const cr = 7 + en * 2.4 + Math.sin(sec * 2.5) * 0.5;
      const cg = ctx.createRadialGradient(22, 22, 1.5, 24, 24, cr);
      cg.addColorStop(0, "#fff");
      cg.addColorStop(0.45, c3);
      cg.addColorStop(1, c1);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(24, 24, cr, 0, Math.PI * 2);
      ctx.fill();
    })(0);
  }

  function buildSubHtml(data) {
    const items = (data?.items || []).filter((x) => x?.found);
    if (!items.length) return "";
    const tot = Number(data?.total_potential_savings_inr || 0);
    return `<div class="rxu-sub-panel">
      <div class="rxu-sub-head">
        <h3 class="rxu-sub-title">\ud83d\udcb0 ${esc(t("subTitle"))}</h3>
        ${tot > 0 ? `<span class="rxu-sub-savepill">${esc(t("estSave")(tot.toFixed(0)))}</span>` : ""}
      </div>
      ${items
        .map(
          (it) => `<div class="rxu-sub-group">
        <div class="rxu-sub-orig">
          <span class="rxu-sub-oname">${esc(it.matched_brand)} <span style="font-weight:600;color:#64748b">(${esc(it.dosage_form || "tablet")})</span></span>
          <span class="rxu-sub-oprice">${it.price_inr != null ? `\u20b9${it.price_inr.toFixed(2)}` : "-"}</span>
        </div>
        <div class="rxu-sub-salts">${(it.ingredients || []).map((s) => `<span class="rxu-salt-pill">${esc(s)}</span>`).join("")}</div>
        ${
          (it.substitutes || []).length
            ? `<div class="rxu-sub-grid">${it.substitutes
                .map(
                  (s) => `<div class="rxu-sub-card">
          <div class="rxu-sub-cname">${esc(s.display_name)}</div>
          <div class="rxu-sub-prices"><span class="rxu-sub-cprice">\u20b9${Number(s.price_inr).toFixed(2)}</span>${
                    s.savings_inr > 0
                      ? `<span class="rxu-sub-save">${esc(t("saveAmt")(s.savings_inr.toFixed(0), s.savings_pct))}</span>`
                      : ""
                  }</div>
          <div style="font-size:.7rem;color:#64748b">${esc(s.same_strength ? t("sameStr") : t("chkStr"))}</div>
        </div>`
                )
                .join("")}</div>`
            : `<div class="rxu-sub-note">${esc(t("noSubs"))}</div>`
        }
      </div>`
        )
        .join("")}
      <div class="rxu-sub-note">\u2695\ufe0f ${esc(t("disc"))}</div>
    </div>`;
  }

  function renderSubstitutes(data, target) {
    const html = buildSubHtml(data);
    if (target === "results") {
      const rs = document.getElementById("resultsSection");
      if (rs) {
        let holder = document.getElementById("rxuResAddon");
        if (!holder) {
          holder = document.createElement("div");
          holder.id = "rxuResAddon";
          holder.className = "rxu-res-addon";
          const sum = document.getElementById("resultSummary");
          if (sum?.parentElement) sum.parentElement.insertAdjacentElement("afterend", holder);
          else rs.prepend(holder);
        }
        holder.innerHTML = `<div class="rxu-res-bar">
            <button type="button" class="rxu-btn rxu-btn-3d" id="rxuRes3dBtn">\ud83e\uddca ${esc(t("view3dRes"))}</button>
            <button type="button" class="rxu-btn rxu-btn-wa" id="rxuResWaBtn">\ud83d\udcf2 ${esc(t("waBtn"))}</button>
          </div>${html}`;
        holder.querySelector("#rxuRes3dBtn")?.addEventListener("click", () => {
          toggle3D(true);
          document.getElementById("rxuBar")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        holder.querySelector("#rxuResWaBtn")?.addEventListener("click", openWhatsApp);
      }
    } else {
      const h = document.getElementById("rxuTopSub");
      if (h) {
        h.innerHTML = `<div style="display:flex;justify-content:flex-end;margin-bottom:6px"><button type="button" class="rxu-btn rxu-btn-sm" id="rxuCloseSub">${esc(t("close"))}</button></div>${html}`;
        h.classList.toggle("hidden", !html);
        h.querySelector("#rxuCloseSub")?.addEventListener("click", () => h.classList.add("hidden"));
      }
    }
  }

  async function loadSubstitutes(brands, { target = "top", speakOne = false } = {}) {
    if (!brands?.length) return;
    try {
      const r = await origFetch("/api/brands/substitutes/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brands, limit: 4 }),
      });
      if (!r.ok) return;
      const data = await r.json();
      st.lastSubData = data;
      st.lastSubTarget = target;
      renderSubstitutes(data, target);
      if (speakOne && data.items?.[0]?.found) {
        const f = data.items[0];
        const b = f.substitutes?.[0];
        speak(
          b
            ? t("subSpeak")(
                f.matched_brand,
                Math.round(f.price_inr || 0),
                b.display_name,
                Math.round(b.price_inr),
                Math.round(b.savings_inr)
              )
            : t("subLowest")(f.matched_brand)
        );
      }
    } catch (_) {}
  }

  function openWhatsApp() {
    if (!st.items.length) return;
    const reds = st.items.filter((m) => m.status === "danger" || m.status === "caution");
    const greens = st.items.filter((m) => m.status === "safe");
    const lines = [
      "Prescription Safety Check:",
      reds.length
        ? "RED WARNINGS: " + reds.map((m) => `${m.name} (${m.reasons[0] || "Check clash"})`).join(" | ")
        : "Verified Safe: No duplicate salts or major interactions.",
      greens.length ? "Safe Medicines: " + greens.map((m) => m.name).join(", ") : "",
      "Confirm with our doctor/pharmacist before taking.",
    ].filter(Boolean);
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  }

  function addToExistingStep1(brandName) {
    const input = document.querySelector("#drugInput, #medicineInput, #manualDrugInput, main input[type='text']:not(#rxuSInp)");
    if (input) {
      input.value = brandName;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      const addBtn = input.parentElement?.querySelector("button") || document.querySelector("#addDrugBtn, #addMedicineBtn");
      if (addBtn) addBtn.click();
      setStatus(brandName);
    }
  }

  const s3 = {
    ready: false,
    pillEntries: [],
    arcSparks: [],
    theta: 0,
    phi: 0.34,
    rad: 9.2,
    tTheta: 0,
    tPhi: 0.34,
    drag: false,
    moved: false,
  };
  const statusHex = (s, sel) =>
    sel ? 0xc084fc : s === "danger" ? 0xef4444 : s === "caution" ? 0xf59e0b : s === "safe" ? 0x10b981 : 0x38bdf8;

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function labelSprite(title, sub, status, sel) {
    const c = document.createElement("canvas");
    c.width = 520;
    c.height = 148;
    const ctx = c.getContext("2d");
    const bd = sel ? "#c084fc" : status === "danger" ? "#f87171" : status === "caution" ? "#fbbf24" : status === "safe" ? "#34d399" : "#38bdf8";
    const bg = sel ? "#9333ea" : status === "danger" ? "#dc2626" : status === "caution" ? "#d97706" : status === "safe" ? "#059669" : "#0284c7";
    const lb = sel ? t("bSel") : status === "danger" ? t("bDanger") : status === "caution" ? t("bCaution") : status === "safe" ? t("bSafe") : t("bPill");
    ctx.fillStyle = "rgba(6,12,26,.92)";
    rrect(ctx, 8, 8, 504, 132, 20);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = bd;
    ctx.stroke();
    ctx.fillStyle = bg;
    rrect(ctx, 24, 24, 146, 34, 17);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(lb).slice(0, 12), 97, 47);
    ctx.textAlign = "left";
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText(String(title || "").slice(0, 21), 182, 50);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 21px system-ui, sans-serif";
    ctx.fillText(String(sub || "").slice(0, 36), 26, 108);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(2.45, 0.7, 1);
    return sp;
  }

  function make3DMed(form, hex) {
    const g = new THREE.Group();
    const acc = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.16, metalness: 0.08, clearcoat: 1, emissive: hex, emissiveIntensity: 0.18 });
    const wht = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.18, clearcoat: 1 });
    if (form === "capsule") {
      const cap = new THREE.Group();
      const r = 0.27;
      const h = 0.34;
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), acc);
      c1.position.y = h / 2;
      const d1 = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), acc);
      d1.position.y = h;
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), wht);
      c2.position.y = -h / 2;
      const d2 = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), wht);
      d2.position.y = -h;
      cap.add(c1, d1, c2, d2);
      cap.rotation.z = 0.55;
      g.add(cap);
    } else if (form === "syrup") {
      const gl = new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.84, emissive: hex, emissiveIntensity: 0.15 });
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.8, 22), gl);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 20), acc);
      cap.position.y = 0.5;
      g.add(b, cap);
    } else if (form === "inhaler") {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.82, 22), acc);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.26), acc);
      m.position.set(0.24, -0.28, 0);
      g.add(b, m);
    } else {
      const tab = new THREE.Group();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 32), wht);
      const rm = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.058, 14, 32), acc);
      rm.rotation.x = Math.PI / 2;
      const sc = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.048), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      sc.position.y = 0.105;
      tab.add(b, rm, sc);
      tab.rotation.set(0.72, 0, 0.28);
      g.add(tab);
    }
    return g;
  }

  function clearGrp(grp) {
    while (grp?.children.length) grp.remove(grp.children[0]);
  }

  function build3DItems(items, clashes) {
    if (!s3.ready) return;
    clearGrp(s3.pills);
    clearGrp(s3.arcs);
    s3.pillEntries = [];
    s3.arcSparks = [];
    if (!items?.length) return;
    const rad = items.length <= 4 ? 3.6 : Math.min(4.8, 3.1 + items.length * 0.22);
    items.forEach((it, idx) => {
      const a = (idx / items.length) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * rad;
      const z = Math.sin(a) * rad;
      const sel = st.gameOpen && !st.rev && st.sel.has(idx);
      const eff = st.gameOpen && !st.rev ? "idle" : it.status;
      const hex = statusHex(eff, sel);
      const w = new THREE.Group();
      w.position.set(x, sel ? 0.65 : 0, z);
      const ped = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 30), new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }));
      ped.rotation.x = -Math.PI / 2;
      ped.position.y = -0.96;
      w.add(ped);
      const mod = make3DMed(it.form || detectForm(it.name), hex);
      mod.traverse((c) => {
        c.userData.pillIdx = idx;
      });
      w.add(mod);
      const lb = labelSprite(it.name, st.gameOpen && !st.rev ? t("tapRisk") : (it.ingredients || []).join(" + "), eff, sel);
      lb.position.set(0, 1.18, 0);
      lb.userData.pillIdx = idx;
      w.add(lb);
      s3.pills.add(w);
      s3.pillEntries.push({ idx, wrap: w, mod, bx: x, bz: z, ph: idx * 1.1, by: sel ? 0.62 : 0 });
    });
    (clashes || []).forEach((cl) => {
      const a = s3.pillEntries[cl.a];
      const b = s3.pillEntries[cl.b];
      if (!a || !b) return;
      const pA = new THREE.Vector3(a.bx, 0.2, a.bz);
      const pB = new THREE.Vector3(b.bx, 0.2, b.bz);
      const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
      mid.y = 2.45;
      const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
      const col = cl.color || 0xff2d55;
      s3.arcs.add(
        new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.04, 8, false), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 })),
        new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.12, 10, false), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      for (let i = 0; i < 4; i++) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd1d9, blending: THREE.AdditiveBlending }));
        s3.arcs.add(sp);
        s3.arcSparks.push({ mesh: sp, curve, off: i * 0.25 });
      }
    });
  }

  function init3DOnce() {
    if (s3.ready || typeof THREE === "undefined") return;
    const wrap = document.getElementById("rxu3dStage");
    const canvas = document.getElementById("rxu3dCanvas");
    if (!wrap || !canvas) return;
    const w = wrap.clientWidth || 860;
    const h = wrap.clientHeight || 380;
    const ren = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    ren.setSize(w, h, false);
    const sc = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    sc.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 1.4);
    dl.position.set(5, 9, 6);
    sc.add(dl);
    const cl = new THREE.PointLight(0x38bdf8, 2.8, 18);
    cl.position.set(0, 1.4, 0);
    sc.add(cl);
    const gr = new THREE.GridHelper(20, 24, 0x1e3a5f, 0x0d1b33);
    gr.position.y = -1;
    sc.add(gr);
    const cGeo = new THREE.IcosahedronGeometry(0.9, 2);
    const base = new Float32Array(cGeo.attributes.position.array);
    const cMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.72, roughness: 0.18, metalness: 0.45, clearcoat: 1, flatShading: true });
    const core = new THREE.Mesh(cGeo, cMat);
    core.position.y = 0.72;
    sc.add(core);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.022, 10, 60), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending }));
    r1.position.y = 0.72;
    sc.add(r1);
    const pills = new THREE.Group();
    const arcs = new THREE.Group();
    sc.add(pills, arcs);
    Object.assign(s3, {
      ready: true, ren, sc, cam, core, cMat, base, r1, cl, pills, arcs,
      ray: new THREE.Raycaster(), mouse: new THREE.Vector2(),
      tc: new THREE.Color(0x38bdf8), cc: new THREE.Color(0x38bdf8),
    });

    wrap.addEventListener("pointerdown", (e) => {
      s3.drag = true;
      s3.moved = false;
      s3.lx = e.clientX;
      s3.ly = e.clientY;
    });
    window.addEventListener("pointermove", (e) => {
      if (!st.open3d || !s3.drag) return;
      const dx = e.clientX - s3.lx;
      const dy = e.clientY - s3.ly;
      if (Math.abs(dx) + Math.abs(dy) > 3) s3.moved = true;
      s3.lx = e.clientX;
      s3.ly = e.clientY;
      s3.tTheta -= dx * 0.008;
      s3.tPhi = Math.max(0.14, Math.min(1.02, s3.tPhi + dy * 0.006));
    });
    window.addEventListener("pointerup", () => {
      s3.drag = false;
    });
    wrap.addEventListener("click", (e) => {
      if (s3.moved) return;
      const rc = wrap.getBoundingClientRect();
      s3.mouse.x = ((e.clientX - rc.left) / rc.width) * 2 - 1;
      s3.mouse.y = -((e.clientY - rc.top) / rc.height) * 2 + 1;
      s3.ray.setFromCamera(s3.mouse, cam);
      const hits = s3.ray.intersectObjects(pills.children, true);
      if (hits.length && typeof hits[0].object.userData.pillIdx === "number") {
        on3DClick(hits[0].object.userData.pillIdx);
      }
    });
    new ResizeObserver(() => {
      if (!st.open3d) return;
      const nw = wrap.clientWidth || 860;
      const nh = wrap.clientHeight || 380;
      cam.aspect = nw / nh;
      cam.updateProjectionMatrix();
      ren.setSize(nw, nh, false);
    }).observe(wrap);

    const clk = new THREE.Clock();
    (function loop() {
      requestAnimationFrame(loop);
      if (!st.open3d) return;
      const el = clk.getElapsedTime();
      const en = audioEnergy(el);
      s3.tc.setHex(st.risk === "danger" ? 0xef4444 : st.risk === "caution" ? 0xf59e0b : st.risk === "safe" ? 0x10b981 : 0x38bdf8);
      s3.cc.lerp(s3.tc, 0.06);
      cMat.color.copy(s3.cc);
      cMat.emissive.copy(s3.cc);
      cl.color.copy(s3.cc);
      r1.material.color.copy(s3.cc);
      const pos = core.geometry.attributes.position;
      const arr = pos.array;
      const amp = 0.045 + en * 0.24 + st.burst * 0.15;
      if (st.burst > 0.005) st.burst *= 0.93;
      else st.burst = 0;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = base[i];
        const by = base[i + 1];
        const bz = base[i + 2];
        const scf = 1 + Math.sin(bx * 3.4 + el * 3.5) * Math.cos(by * 3.4 - el * 2.8) * amp;
        arr[i] = bx * scf;
        arr[i + 1] = by * scf;
        arr[i + 2] = bz * scf;
      }
      pos.needsUpdate = true;
      core.rotation.y = el * (0.45 + en * 1.2);
      r1.rotation.set(Math.PI / 3 + el * 0.5, el * 0.35, 0);
      if (!s3.drag) s3.tTheta += 0.002;
      s3.theta += (s3.tTheta - s3.theta) * 0.07;
      s3.phi += (s3.tPhi - s3.phi) * 0.07;
      cam.position.set(
        Math.sin(s3.theta) * Math.cos(s3.phi) * s3.rad,
        Math.sin(s3.phi) * s3.rad + 1.1,
        Math.cos(s3.theta) * Math.cos(s3.phi) * s3.rad
      );
      cam.lookAt(0, 0.55, 0);
      s3.pillEntries.forEach((e) => {
        e.mod.rotation.y = el * 0.72 + e.ph;
        e.wrap.position.y = e.by + Math.sin(el * 2 + e.ph) * 0.1;
      });
      s3.arcSparks.forEach((sp) => sp.curve.getPointAt((el * 0.55 + sp.off) % 1, sp.mesh.position));
      ren.render(sc, cam);
    })();
  }

  function on3DClick(idx) {
    if (st.gameOpen && st.gameData) {
      if (st.rev) {
        const m = st.gameData.medicines[idx];
        if (m) speak(m.risky ? t("pillDanger")(m.name, (m.ingredients || []).join(", "), st.gameData.duplicate_salt) : t("pillSafe")(m.name, (m.ingredients || []).join(", ")));
        return;
      }
      if (st.sel.has(idx)) st.sel.delete(idx);
      else st.sel.add(idx);
      renderGame();
      return;
    }
    const it = st.items[idx];
    if (!it) return;
    const salts = (it.ingredients || []).join(", ") || "salt";
    if (it.status === "danger" || it.status === "caution") speak(t("pillDanger")(it.name, salts, (it.reasons || []).join(" ")));
    else if (it.status === "safe") speak(t("pillSafe")(it.name, salts));
    else speak(t("pillInfo")(it.name, salts));
  }

  async function toggle3D(force) {
    st.open3d = typeof force === "boolean" ? force : !st.open3d;
    document.getElementById("rxu3d")?.classList.toggle("hidden", !st.open3d);
    const btn = document.getElementById("rxuBtn3d");
    if (btn) btn.textContent = st.open3d ? `\ud83e\uddca ${t("hide3d")}` : `\ud83e\uddca ${t("show3d")}`;
    if (!st.open3d) return;
    init3DOnce();
    if (!st.items.length && !st.gameOpen) {
      try {
        const d = await (await origFetch("/api/brands/search?q=&limit=4")).json();
        st.items = (d.results || []).slice(0, 4).map((b) => ({
          name: b.display_name,
          ingredients: b.ingredients || [],
          form: detectForm(b.display_name),
          status: "idle",
          reasons: [],
        }));
      } catch (_) {}
    }
    if (st.gameOpen && st.gameData) renderGame();
    else build3DItems(st.items, st.clashes);
  }

  async function loadGame() {
    st.sel.clear();
    st.rev = false;
    setRisk("idle");
    try {
      st.gameData = await (await origFetch("/api/brands/challenge")).json();
      renderGame();
      speak(t("gameStory"));
    } catch (_) {}
  }

  function renderGame() {
    const g = st.gameData;
    const bar = document.getElementById("rxu3dGame");
    if (!g || !bar) return;
    const items = g.medicines.map((m) => ({
      name: m.name,
      ingredients: m.ingredients,
      form: detectForm(m.name),
      status: st.rev ? (m.risky ? "danger" : "safe") : "idle",
    }));
    const rIdxs = g.medicines.map((m, i) => (m.risky ? i : -1)).filter((i) => i >= 0);
    const won = st.rev && rIdxs.length === st.sel.size && rIdxs.every((i) => st.sel.has(i));
    build3DItems(items, st.rev && !won && rIdxs.length >= 2 ? [{ a: rIdxs[0], b: rIdxs[1], label: g.duplicate_salt, color: 0xff2d55 }] : []);
    bar.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
      <strong>\ud83c\udfae ${esc(t("gameBtn"))} \u2014 ${st.score} | ${st.streak} | ${st.sel.size}</strong>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="rxu-btn rxu-btn-sm rxu-btn-primary" id="rxuGChk">${esc(t("gameCheck"))}</button>
        <button type="button" class="rxu-btn rxu-btn-sm rxu-btn-purple" id="rxuGNxt">${esc(t("gameNext"))}</button>
        <button type="button" class="rxu-btn rxu-btn-sm" id="rxuGExt">${esc(t("gameExit"))}</button>
      </div>
    </div><div style="font-size:.82rem">${esc(t("gameStory"))}</div><div id="rxuGFb" class="rxu-3d-fb"></div>`;
    bar.querySelector("#rxuGChk")?.addEventListener("click", () => {
      const exp = new Set(rIdxs);
      const win = exp.size === st.sel.size && [...exp].every((i) => st.sel.has(i));
      st.rev = true;
      st.burst = 1;
      if (win) {
        st.score += 100;
        st.streak += 1;
        setRisk("safe");
      } else {
        st.streak = 0;
        setRisk("danger");
      }
      renderGame();
      const fb = document.getElementById("rxuGFb");
      const pair = g.medicines.filter((m) => m.risky).map((m) => m.name).join(" + ");
      if (fb) {
        fb.className = `rxu-3d-fb show ${win ? "win" : "retry"}`;
        fb.textContent = `${pair} (${g.duplicate_salt})`;
      }
      speak(win ? t("winVoice") : t("retryVoice"));
    });
    bar.querySelector("#rxuGNxt")?.addEventListener("click", loadGame);
    bar.querySelector("#rxuGExt")?.addEventListener("click", () => {
      st.gameOpen = false;
      bar.classList.add("hidden");
      build3DItems(st.items, st.clashes);
    });
  }

  let sTimer = null;
  async function search242K(q) {
    const dd = document.getElementById("rxuDd");
    if (!dd) return;
    try {
      const rows = (await (await origFetch(`/api/brands/search?q=${encodeURIComponent(q)}&limit=10`)).json()).results || [];
      if (!rows.length) {
        dd.classList.remove("open");
        return;
      }
      dd.innerHTML = rows
        .map(
          (it, i) => `<div class="rxu-dd-item">
        <div><div class="rxu-dd-name">${esc(it.display_name)}</div><div class="rxu-dd-sub">${esc((it.ingredients || []).join(" + "))}${it.price_inr != null ? ` \u2022 \u20b9${it.price_inr.toFixed(0)}` : ""}</div></div>
        <div class="rxu-dd-btns">
          <button type="button" class="rxu-btn rxu-btn-sm rxu-btn-emerald" data-si="${i}">${esc(t("cheaperBtn"))}</button>
          <button type="button" class="rxu-btn rxu-btn-sm rxu-btn-primary" data-ai="${i}">${esc(t("addBtn"))}</button>
        </div>
      </div>`
        )
        .join("");
      dd.classList.add("open");
      dd.querySelectorAll("[data-si]").forEach((b) =>
        b.addEventListener("click", () => {
          const pk = rows[Number(b.dataset.si)];
          dd.classList.remove("open");
          loadSubstitutes([pk.display_name], { target: "top", speakOne: true });
        })
      );
      dd.querySelectorAll("[data-ai]").forEach((b) =>
        b.addEventListener("click", () => {
          const pk = rows[Number(b.dataset.ai)];
          dd.classList.remove("open");
          const inp = document.getElementById("rxuSInp");
          if (inp) inp.value = "";
          addToExistingStep1(pk.display_name);
          loadSubstitutes([pk.display_name], { target: "top", speakOne: false });
        })
      );
    } catch (_) {}
  }

  function refreshUI() {
    const inp = document.getElementById("rxuSInp");
    if (inp) inp.placeholder = t("ph");
    const b3 = document.getElementById("rxuBtn3d");
    if (b3) b3.textContent = st.open3d ? `\ud83e\uddca ${t("hide3d")}` : `\ud83e\uddca ${t("show3d")}`;
    const bs = document.getElementById("rxuBtnStop");
    if (bs) bs.textContent = `\u23f9 ${t("stop")}`;
    const h3 = document.getElementById("rxu3dHint");
    if (h3) h3.textContent = t("hint3d");
    const gb = document.getElementById("rxu3dGBtn");
    if (gb) gb.textContent = `\ud83c\udfae ${t("gameBtn")}`;
    const t3 = document.getElementById("rxu3dTitle");
    if (t3) t3.textContent = t("stageTitle");
    const c3 = document.getElementById("rxu3dClose");
    if (c3) c3.textContent = t("close");
    if (!st.verified) setStatus(t("tip"));
    refreshBadge();
    if (st.lastSubData && st.lastSubTarget) {
      const topHidden = st.lastSubTarget === "top" && document.getElementById("rxuTopSub")?.classList.contains("hidden");
      if (!topHidden) renderSubstitutes(st.lastSubData, st.lastSubTarget);
    }
    if (st.open3d) {
      if (st.gameOpen && st.gameData) renderGame();
      else build3DItems(st.items, st.clashes);
    }
  }

  function mount() {
    const main = document.querySelector("main.container") || document.querySelector("main") || document.body;
    if (!main || document.getElementById("rxuBar")) return;
    const bar = document.createElement("section");
    bar.id = "rxuBar";
    bar.className = "rxu-bar";
    bar.dataset.risk = "idle";
    bar.innerHTML = `
      <div class="rxu-row">
        <div class="rxu-orb" id="rxuOrb" title="Tap to stop voice"><canvas id="rxuOrbCanvas"></canvas></div>
        <div class="rxu-swrap"><input id="rxuSInp" class="rxu-sinput" type="text" autocomplete="off"><div id="rxuDd" class="rxu-dd"></div></div>
        <div class="rxu-actions">
          <span id="rxuBadge" class="rxu-badge"></span>
          <button type="button" class="rxu-btn rxu-btn-3d" id="rxuBtn3d"></button>
          <button type="button" class="rxu-btn rxu-btn-danger" id="rxuBtnStop"></button>
        </div>
      </div>
      <div class="rxu-status-line"><span id="rxuStatusMsg"></span></div>
      <div id="rxuTopSub" class="rxu-sub-wrap hidden"></div>
      <div id="rxu3d" class="rxu-3d hidden">
        <div class="rxu-3d-top">
          <strong id="rxu3dTitle" style="font-size:.86rem"></strong>
          <div style="display:flex;gap:7px;flex-wrap:wrap">
            <button type="button" class="rxu-btn rxu-btn-sm rxu-btn-purple" id="rxu3dGBtn"></button>
            <button type="button" class="rxu-btn rxu-btn-sm" id="rxu3dClose"></button>
          </div>
        </div>
        <div id="rxu3dStage" class="rxu-3d-stage"><canvas id="rxu3dCanvas" class="rxu-3d-canvas"></canvas><div id="rxu3dHint" class="rxu-3d-hint"></div></div>
        <div id="rxu3dGame" class="rxu-3d-game hidden"></div>
      </div>
    `;
    main.prepend(bar);

    bar.querySelector("#rxuOrb").addEventListener("click", stopAudio);
    bar.querySelector("#rxuBtn3d").addEventListener("click", () => toggle3D());
    bar.querySelector("#rxu3dClose").addEventListener("click", () => toggle3D(false));
    bar.querySelector("#rxuBtnStop").addEventListener("click", stopAudio);
    bar.querySelector("#rxu3dGBtn").addEventListener("click", () => {
      st.gameOpen = !st.gameOpen;
      document.getElementById("rxu3dGame")?.classList.toggle("hidden", !st.gameOpen);
      if (st.gameOpen) loadGame();
      else build3DItems(st.items, st.clashes);
    });
    const inp = bar.querySelector("#rxuSInp");
    inp.addEventListener("focus", () => search242K(inp.value));
    inp.addEventListener("input", () => {
      clearTimeout(sTimer);
      sTimer = setTimeout(() => search242K(inp.value), 160);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".rxu-swrap")) document.getElementById("rxuDd")?.classList.remove("open");
    });
    document.getElementById("languageSelect")?.addEventListener("change", refreshUI);

    refreshUI();
    startOrb();
  }

  window.fetch = async function (...args) {
    const url = typeof args[0] === "string" ? args[0] : (args[0]?.url || "");
    const resp = await origFetch(...args);
    if (url.includes("/api/analyze-and-explain") && resp.ok) {
      resp
        .clone()
        .json()
        .then((raw) => {
          const list = [raw, raw?.report, raw?.analysis, raw?.safety_report, raw?.result, raw?.data].filter((x) => x && typeof x === "object");
          let drugs = [];
          let dups = [];
          let inters = [];
          for (const c of list) {
            if (!drugs.length && Array.isArray(c.normalized_drugs)) drugs = c.normalized_drugs;
            if (!dups.length && Array.isArray(c.duplicate_ingredients)) dups = c.duplicate_ingredients;
            if (!inters.length && Array.isArray(c.interactions)) inters = c.interactions;
          }
          if (!drugs.length) return;
          const items = drugs.map((d) => {
            const name = String(d.input_name || d.name || "").trim();
            const low = name.toLowerCase();
            const ings = Array.isArray(d.ingredients) && d.ingredients.length ? d.ingredients : d.ingredient_name ? [d.ingredient_name] : [];
            const cIngs = ings.map(canon);
            const reasons = [];
            let status = "safe";
            dups.forEach((dup) => {
              if ((dup.matched_inputs || []).map((x) => String(x).trim().toLowerCase()).includes(low)) {
                status = "danger";
                reasons.push(`Duplicate ${dup.ingredient_name}`);
              }
            });
            inters.forEach((it) => {
              const a = canon(it.drug_a);
              const b = canon(it.drug_b);
              if (cIngs.includes(a) || low.includes(a) || cIngs.includes(b) || low.includes(b)) {
                if (it.severity === "Major") {
                  status = "danger";
                  reasons.push(`Major: ${it.drug_a} + ${it.drug_b}`);
                } else if (it.severity === "Moderate") {
                  if (status !== "danger") status = "caution";
                  reasons.push(`Moderate: ${it.drug_a} + ${it.drug_b}`);
                }
              }
            });
            return { name, ingredients: ings, cIngs, form: detectForm(name), status, reasons: reasons.length ? [...new Set(reasons)] : ["Verified clear."] };
          });
          const clashes = [];
          const seen = new Set();
          const pair = (i, j, label, color) => {
            if (i === j || i < 0 || j < 0) return;
            const k = [i, j].sort((a, b) => a - b).join("-");
            if (!seen.has(k)) {
              seen.add(k);
              clashes.push({ a: i, b: j, label, color });
            }
          };
          dups.forEach((dup) => {
            const m = new Set((dup.matched_inputs || []).map((x) => String(x).trim().toLowerCase()));
            const idxs = items.map((c, i) => (m.has(c.name.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
            for (let p = 0; p < idxs.length; p++) {
              for (let q = p + 1; q < idxs.length; q++) pair(idxs[p], idxs[q], dup.ingredient_name, 0xff2d55);
            }
          });
          inters.forEach((it) => {
            if (it.severity !== "Major" && it.severity !== "Moderate") return;
            const a = canon(it.drug_a);
            const b = canon(it.drug_b);
            const ia = items.map((c, i) => (c.cIngs.includes(a) || c.name.toLowerCase().includes(a) ? i : -1)).filter((i) => i >= 0);
            const ib = items.map((c, i) => (c.cIngs.includes(b) || c.name.toLowerCase().includes(b) ? i : -1)).filter((i) => i >= 0);
            ia.forEach((i) => ib.forEach((j) => pair(i, j, it.severity, it.severity === "Major" ? 0xff2d55 : 0xf59e0b)));
          });
          st.items = items;
          st.clashes = clashes;
          st.verified = true;
          st.burst = 0.9;
          setRisk(items.some((x) => x.status === "danger") ? "danger" : items.some((x) => x.status === "caution") ? "caution" : "safe");
          if (st.open3d && !st.gameOpen) build3DItems(st.items, st.clashes);
          setTimeout(() => loadSubstitutes(items.map((x) => x.name), { target: "results" }), 90);
        })
        .catch(() => {});
    }
    return resp;
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
