(() => {
  if (window.__rxCommunityV1) return;
  window.__rxCommunityV1 = true;

  const COPY = {
    en: {
      regBtn: "\ud83d\udc64 Free Registration",
      regDone: (n) => `\u2705 Registered: ${n}`,
      fbBtn: "\ud83d\udcac Give Feedback",
      usersPill: (n) => `\ud83d\udc65 ${n} registered`,
      barHint: "Optional free account & multilingual feedback to help improve medicine safety.",
      regTitle: "Free User Registration",
      regSub: "Optional \u2014 register once so we can count active users and tailor safety updates in your language.",
      nameLbl: "Your Name *",
      namePh: "e.g. Ravi Kumar",
      contactLbl: "Email or Mobile Number *",
      contactPh: "e.g. ravi@gmail.com or 9876543210",
      roleLbl: "I am using this as a",
      roles: { patient: "Patient", caregiver: "Caregiver / Family", student: "Student", pharmacist: "Pharmacist / Doctor", other: "Other" },
      cityLbl: "City / Town (Optional)",
      cityPh: "e.g. Vellore, Hyderabad, Chennai",
      consent: "I agree to store my registration details so the developer can track registered users and improve this app.",
      regSubmit: "Complete Registration",
      regOk: "Registered successfully! Thank you for joining.",
      regUpdated: "Profile updated! Welcome back.",
      fbTitle: "Share Your Feedback (English / \u0939\u093f\u0928\u094d\u0926\u0940 / \u0c24\u0c46\u0c32\u0c41\u0c17\u0c41 / \u0ba4\u0bae\u0bbf\u0bb4\u0bcd)",
      fbSub: "Tell us what worked well or what we should improve \u2014 write in your own language.",
      rateLbl: "How helpful was this app? *",
      catLbl: "Feedback Topic",
      cats: { general: "General Feedback", bug: "Report a Problem / Bug", medicine: "Missing Medicine / Salt", feature: "Feature Suggestion", praise: "What You Liked" },
      msgLbl: "Your Message *",
      msgPh: "Write your feedback in English or your preferred language...",
      fbNameLbl: "Your Name (Optional)",
      fbSubmit: "Submit Feedback",
      fbOk: "Thank you! Your feedback has been saved.",
      errFill: "Please fill in the required fields.",
    },
    hi: {
      regBtn: "\ud83d\udc64 \u092e\u0941\u092b\u094d\u0924 \u0930\u091c\u093f\u0938\u094d\u091f\u094d\u0930\u0947\u0936\u0928",
      regDone: (n) => `\u2705 \u0930\u091c\u093f\u0938\u094d\u091f\u0930\u094d\u0921: ${n}`,
      fbBtn: "\ud83d\udcac \u092b\u0940\u0921\u092c\u0948\u0915 \u0926\u0947\u0902",
      usersPill: (n) => `\ud83d\udc65 ${n} \u0930\u091c\u093f\u0938\u094d\u091f\u0930\u094d\u0921 \u092f\u0942\u091c\u093c\u0930`,
      barHint: "\u0926\u0935\u093e \u0938\u0941\u0930\u0915\u094d\u0937\u093e \u0910\u092a \u0915\u094b \u092c\u0947\u0939\u0924\u0930 \u092c\u0928\u093e\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0930\u091c\u093f\u0938\u094d\u091f\u0930 \u0915\u0930\u0947\u0902 \u092f\u093e \u0905\u092a\u0928\u0940 \u0930\u093e\u092f \u0926\u0947\u0902\u0964",
      regTitle: "\u092e\u0941\u092b\u094d\u0924 \u092f\u0942\u091c\u093c\u0930 \u0930\u091c\u093f\u0938\u094d\u091f\u094d\u0930\u0947\u0936\u0928",
      regSub: "\u0935\u0948\u0915\u0932\u094d\u092a\u093f\u0915 \u2014 \u090f\u0915 \u092c\u093e\u0930 \u0930\u091c\u093f\u0938\u094d\u091f\u0930 \u0915\u0930\u0947\u0902 \u0924\u093e\u0915\u093f \u0939\u092e \u0906\u092a\u0915\u0940 \u092d\u093e\u0937\u093e \u092e\u0947\u0902 \u0938\u0947\u0935\u093e \u092c\u0947\u0939\u0924\u0930 \u0915\u0930 \u0938\u0915\u0947\u0902\u0964",
      nameLbl: "\u0906\u092a\u0915\u093e \u0928\u093e\u092e *",
      namePh: "\u091c\u0948\u0938\u0947 \u0930\u0935\u093f \u0915\u0941\u092e\u093e\u0930",
      contactLbl: "\u0908\u092e\u0947\u0932 \u092f\u093e \u092e\u094b\u092c\u093e\u0907\u0932 \u0928\u0902\u092c\u0930 *",
      contactPh: "ravi@gmail.com \u092f\u093e 9876543210",
      roleLbl: "\u0906\u092a \u0915\u094c\u0928 \u0939\u0948\u0902?",
      roles: { patient: "\u092e\u0930\u0940\u091c\u093c (Patient)", caregiver: "\u092a\u0930\u093f\u0935\u093e\u0930 / \u0926\u0947\u0916\u092d\u093e\u0932", student: "\u091b\u093e\u0924\u094d\u0930 (Student)", pharmacist: "\u092b\u093e\u0930\u094d\u092e\u0947\u0938\u093f\u0938\u094d\u091f / \u0921\u0949\u0915\u094d\u091f\u0930", other: "\u0905\u0928\u094d\u092f" },
      cityLbl: "\u0936\u0939\u0930 (\u0935\u0948\u0915\u0932\u094d\u092a\u093f\u0915)",
      cityPh: "\u091c\u0948\u0938\u0947 \u0926\u093f\u0932\u094d\u0932\u0940, \u092e\u0941\u0902\u092c\u0908, \u0935\u0947\u0932\u094d\u0932\u094b\u0930",
      consent: "\u092e\u0948\u0902 \u0910\u092a \u0915\u094b \u092c\u0947\u0939\u0924\u0930 \u092c\u0928\u093e\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0905\u092a\u0928\u093e \u0930\u091c\u093f\u0938\u094d\u091f\u094d\u0930\u0947\u0936\u0928 \u0938\u0947\u0935 \u0915\u0930\u0928\u0947 \u0915\u0940 \u0938\u0939\u092e\u0924\u093f \u0926\u0947\u0924\u093e/\u0926\u0947\u0924\u0940 \u0939\u0942\u0902\u0964",
      regSubmit: "\u0930\u091c\u093f\u0938\u094d\u091f\u0930 \u0915\u0930\u0947\u0902",
      regOk: "\u0930\u091c\u093f\u0938\u094d\u091f\u094d\u0930\u0947\u0936\u0928 \u0938\u092b\u0932 \u0930\u0939\u093e! \u0927\u0928\u094d\u092f\u0935\u093e\u0926\u0964",
      regUpdated: "\u092a\u094d\u0930\u094b\u092b\u093e\u0907\u0932 \u0905\u092a\u0921\u0947\u091f \u0939\u094b \u0917\u092f\u093e!",
      fbTitle: "\u0905\u092a\u0928\u093e \u092b\u0940\u0921\u092c\u0948\u0915 \u0926\u0947\u0902 (\u0939\u093f\u0928\u094d\u0926\u0940 \u092e\u0947\u0902)",
      fbSub: "\u092c\u0924\u093e\u090f\u0902 \u0915\u093f \u0915\u094d\u092f\u093e \u0905\u091a\u094d\u091b\u093e \u0932\u0917\u093e \u092f\u093e \u0915\u094d\u092f\u093e \u0938\u0941\u0927\u093e\u0930 \u0915\u0930\u0928\u093e \u091a\u093e\u0939\u093f\u090f\u0964",
      rateLbl: "\u092f\u0939 \u0910\u092a \u0915\u093f\u0924\u0928\u093e \u0909\u092a\u092f\u094b\u0917\u0940 \u0932\u0917\u093e? *",
      catLbl: "\u0935\u093f\u0937\u092f",
      cats: { general: "\u0938\u093e\u092e\u093e\u0928\u094d\u092f \u0930\u093e\u092f", bug: "\u0938\u092e\u0938\u094d\u092f\u093e / \u092c\u0917", medicine: "\u0926\u0935\u093e \u0928\u0939\u0940\u0902 \u092e\u093f\u0932\u0940", feature: "\u0928\u092f\u093e \u0938\u0941\u091d\u093e\u0935", praise: "\u091c\u094b \u092a\u0938\u0902\u0926 \u0906\u092f\u093e" },
      msgLbl: "\u0906\u092a\u0915\u093e \u0938\u0902\u0926\u0947\u0936 *",
      msgPh: "\u0939\u093f\u0928\u094d\u0926\u0940 \u092f\u093e English \u092e\u0947\u0902 \u0905\u092a\u0928\u093e \u092b\u0940\u0921\u092c\u0948\u0915 \u0932\u093f\u0916\u0947\u0902...",
      fbNameLbl: "\u0906\u092a\u0915\u093e \u0928\u093e\u092e (\u0935\u0948\u0915\u0932\u094d\u092a\u093f\u0915)",
      fbSubmit: "\u092b\u0940\u0921\u092c\u0948\u0915 \u092d\u0947\u091c\u0947\u0902",
      fbOk: "\u0927\u0928\u094d\u092f\u0935\u093e\u0926! \u0906\u092a\u0915\u093e \u092b\u0940\u0921\u092c\u0948\u0915 \u0938\u0947\u0935 \u0939\u094b \u0917\u092f\u093e \u0939\u0948\u0964",
      errFill: "\u0915\u0943\u092a\u092f\u093e \u091c\u093c\u0930\u0942\u0930\u0940 \u091c\u093e\u0928\u0915\u093e\u0930\u0940 \u092d\u0930\u0947\u0902\u0964",
    },
    te: {
      regBtn: "\ud83d\udc64 \u0c09\u0c1a\u0c3f\u0c24 \u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c4d\u0c30\u0c47\u0c37\u0c28\u0c4d",
      regDone: (n) => `\u2705 \u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c30\u0c4d \u0c05\u0c2f\u0c3f\u0c02\u0c26\u0c3f: ${n}`,
      fbBtn: "\ud83d\udcac \u0c2b\u0c40\u0c21\u0c4d\u200c\u0c2c\u0c4d\u0c2f\u0c3e\u0c15\u0c4d \u0c07\u0c35\u0c4d\u0c35\u0c02\u0c21\u0c3f",
      usersPill: (n) => `\ud83d\udc65 ${n} \u0c2e\u0c02\u0c26\u0c3f \u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c30\u0c4d`,
      barHint: "\u0c08 \u0c2f\u0c3e\u0c2a\u0c4d\u200c\u0c28\u0c41 \u0c2e\u0c30\u0c3f\u0c02\u0c24 \u0c2e\u0c46\u0c30\u0c41\u0c17\u0c41\u0c2a\u0c30\u0c1a\u0c21\u0c3e\u0c28\u0c3f\u0c15\u0c3f \u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c30\u0c4d \u0c1a\u0c47\u0c38\u0c41\u0c15\u0c4b\u0c02\u0c21\u0c3f \u0c32\u0c47\u0c26\u0c3e \u0c24\u0c46\u0c32\u0c41\u0c17\u0c41\u0c32\u0c4b \u0c2b\u0c40\u0c21\u0c4d\u200c\u0c2c\u0c4d\u0c2f\u0c3e\u0c15\u0c4d \u0c07\u0c35\u0c4d\u0c35\u0c02\u0c21\u0c3f.",
      regTitle: "\u0c09\u0c1a\u0c3f\u0c24 \u0c2f\u0c42\u0c1c\u0c30\u0c4d \u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c4d\u0c30\u0c47\u0c37\u0c28\u0c4d",
      regSub: "\u0c10\u0c1a\u0c4d\u0c1b\u0c3f\u0c15\u0c02 \u2014 \u0c12\u0c15\u0c38\u0c3e\u0c30\u0c3f \u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c30\u0c4d \u0c1a\u0c47\u0c38\u0c41\u0c15\u0c4b\u0c02\u0c21\u0c3f.",
      nameLbl: "\u0c2e\u0c40 \u0c2a\u0c47\u0c30\u0c41 *",
      namePh: "\u0c09\u0c26\u0c3e: \u0c30\u0c35\u0c3f \u0c15\u0c41\u0c2e\u0c3e\u0c30\u0c4d",
      contactLbl: "\u0c07\u0c2e\u0c46\u0c2f\u0c3f\u0c32\u0c4d \u0c32\u0c47\u0c26\u0c3e \u0c2e\u0c4a\u0c2c\u0c48\u0c32\u0c4d \u0c28\u0c02\u0c2c\u0c30\u0c4d *",
      contactPh: "ravi@gmail.com \u0c32\u0c47\u0c26\u0c3e 9876543210",
      roleLbl: "\u0c2e\u0c40\u0c30\u0c41 \u0c0e\u0c35\u0c30\u0c41?",
      roles: { patient: "\u0c30\u0c4b\u0c17\u0c3f (Patient)", caregiver: "\u0c15\u0c41\u0c1f\u0c41\u0c02\u0c2c \u0c38\u0c2d\u0c4d\u0c2f\u0c41\u0c32\u0c41", student: "\u0c35\u0c3f\u0c26\u0c4d\u0c2f\u0c3e\u0c30\u0c4d\u0c25\u0c3f (Student)", pharmacist: "\u0c2b\u0c3e\u0c30\u0c4d\u0c2e\u0c38\u0c3f\u0c38\u0c4d\u0c1f\u0c4d / \u0c21\u0c3e\u0c15\u0c4d\u0c1f\u0c30\u0c4d", other: "\u0c07\u0c24\u0c30" },
      cityLbl: "\u0c28\u0c17\u0c30\u0c02 / \u0c0a\u0c30\u0c41 (\u0c10\u0c1a\u0c4d\u0c1b\u0c3f\u0c15\u0c02)",
      cityPh: "\u0c09\u0c26\u0c3e: \u0c35\u0c3f\u0c1c\u0c2f\u0c35\u0c3e\u0c21, \u0c2a\u0c32\u0c2e\u0c28\u0c47\u0c30\u0c41, \u0c39\u0c48\u0c26\u0c30\u0c3e\u0c2c\u0c3e\u0c26\u0c4d",
      consent: "\u0c2f\u0c3e\u0c2a\u0c4d \u0c2e\u0c46\u0c30\u0c41\u0c17\u0c41\u0c26\u0c32 \u0c15\u0c4b\u0c38\u0c02 \u0c28\u0c3e \u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c4d\u0c30\u0c47\u0c37\u0c28\u0c4d \u0c35\u0c3f\u0c35\u0c30\u0c3e\u0c32\u0c28\u0c41 \u0c38\u0c47\u0c35\u0c4d \u0c1a\u0c47\u0c2f\u0c21\u0c3e\u0c28\u0c3f\u0c15\u0c3f \u0c05\u0c02\u0c17\u0c40\u0c15\u0c30\u0c3f\u0c38\u0c4d\u0c24\u0c41\u0c28\u0c4d\u0c28\u0c3e\u0c28\u0c41.",
      regSubmit: "\u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c30\u0c4d \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f",
      regOk: "\u0c30\u0c3f\u0c1c\u0c3f\u0c38\u0c4d\u0c1f\u0c4d\u0c30\u0c47\u0c37\u0c28\u0c4d \u0c35\u0c3f\u0c1c\u0c2f\u0c35\u0c02\u0c24\u0c02! \u0c27\u0c28\u0c4d\u0c2f\u0c35\u0c3e\u0c26\u0c3e\u0c32\u0c41.",
      regUpdated: "\u0c2e\u0c40 \u0c35\u0c3f\u0c35\u0c30\u0c3e\u0c32\u0c41 \u0c05\u0c2a\u0c4d\u200c\u0c21\u0c47\u0c1f\u0c4d \u0c05\u0c2f\u0c4d\u0c2f\u0c3e\u0c2f\u0c3f!",
      fbTitle: "\u0c2e\u0c40 \u0c2b\u0c40\u0c21\u0c4d\u200c\u0c2c\u0c4d\u0c2f\u0c3e\u0c15\u0c4d \u0c07\u0c35\u0c4d\u0c35\u0c02\u0c21\u0c3f (\u0c24\u0c46\u0c32\u0c41\u0c17\u0c41\u0c32\u0c4b)",
      fbSub: "\u0c2e\u0c40\u0c15\u0c41 \u0c0f\u0c2e\u0c3f \u0c28\u0c1a\u0c4d\u0c1a\u0c3f\u0c02\u0c26\u0c4b \u0c32\u0c47\u0c26\u0c3e \u0c0f\u0c2e\u0c3f \u0c2e\u0c46\u0c30\u0c41\u0c17\u0c41\u0c2a\u0c30\u0c1a\u0c3e\u0c32\u0c4b \u0c1a\u0c46\u0c2a\u0c4d\u0c2a\u0c02\u0c21\u0c3f.",
      rateLbl: "\u0c08 \u0c2f\u0c3e\u0c2a\u0c4d \u0c0e\u0c02\u0c24 \u0c09\u0c2a\u0c2f\u0c4b\u0c17\u0c15\u0c30\u0c02\u0c17\u0c3e \u0c09\u0c02\u0c26\u0c3f? *",
      catLbl: "\u0c05\u0c02\u0c36\u0c02",
      cats: { general: "\u0c38\u0c3e\u0c27\u0c3e\u0c30\u0c23 \u0c05\u0c2d\u0c3f\u0c2a\u0c4d\u0c30\u0c3e\u0c2f\u0c02", bug: "\u0c38\u0c2e\u0c38\u0c4d\u0c2f / \u0c2c\u0c17\u0c4d", medicine: "\u0c2e\u0c02\u0c26\u0c41 \u0c15\u0c28\u0c3f\u0c2a\u0c3f\u0c02\u0c1a\u0c32\u0c47\u0c26\u0c41", feature: "\u0c15\u0c4a\u0c24\u0c4d\u0c24 \u0c38\u0c42\u0c1a\u0c28", praise: "\u0c28\u0c1a\u0c4d\u0c1a\u0c3f\u0c28 \u0c35\u0c3f\u0c37\u0c2f\u0c02" },
      msgLbl: "\u0c2e\u0c40 \u0c38\u0c02\u0c26\u0c47\u0c36\u0c02 *",
      msgPh: "\u0c24\u0c46\u0c32\u0c41\u0c17\u0c41 \u0c32\u0c47\u0c26\u0c3e English \u0c32\u0c4b \u0c2e\u0c40 \u0c2b\u0c40\u0c21\u0c4d\u200c\u0c2c\u0c4d\u0c2f\u0c3e\u0c15\u0c4d \u0c30\u0c3e\u0c2f\u0c02\u0c21\u0c3f...",
      fbNameLbl: "\u0c2e\u0c40 \u0c2a\u0c47\u0c30\u0c41 (\u0c10\u0c1a\u0c4d\u0c1b\u0c3f\u0c15\u0c02)",
      fbSubmit: "\u0c2b\u0c40\u0c21\u0c4d\u200c\u0c2c\u0c4d\u0c2f\u0c3e\u0c15\u0c4d \u0c2a\u0c02\u0c2a\u0c02\u0c21\u0c3f",
      fbOk: "\u0c27\u0c28\u0c4d\u0c2f\u0c35\u0c3e\u0c26\u0c3e\u0c32\u0c41! \u0c2e\u0c40 \u0c2b\u0c40\u0c21\u0c4d\u200c\u0c2c\u0c4d\u0c2f\u0c3e\u0c15\u0c4d \u0c38\u0c47\u0c35\u0c4d \u0c05\u0c2f\u0c3f\u0c02\u0c26\u0c3f.",
      errFill: "\u0c26\u0c2f\u0c1a\u0c47\u0c38\u0c3f \u0c05\u0c35\u0c38\u0c30\u0c2e\u0c48\u0c28 \u0c35\u0c3f\u0c35\u0c30\u0c3e\u0c32\u0c41 \u0c2a\u0c42\u0c30\u0c4d\u0c24\u0c3f \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f.",
    },
    ta: {
      regBtn: "\ud83d\udc64 \u0b87\u0bb2\u0bb5\u0b9a \u0baa\u0ba4\u0bbf\u0bb5\u0bc1",
      regDone: (n) => `\u2705 \u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1: ${n}`,
      fbBtn: "\ud83d\udcac \u0b95\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1 \u0b9a\u0bca\u0bb2\u0bcd\u0bb2\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd",
      usersPill: (n) => `\ud83d\udc65 ${n} \u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0ba4\u0bb5\u0bb0\u0bcd\u0b95\u0bb3\u0bcd`,
      barHint: "\u0b87\u0ba8\u0bcd\u0ba4 \u0b9a\u0bc6\u0baf\u0bb2\u0bbf\u0baf\u0bc8 \u0bae\u0bc7\u0bae\u0bcd\u0baa\u0b9f\u0bc1\u0ba4\u0bcd\u0ba4 \u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0ba4\u0bae\u0bbf\u0bb4\u0bbf\u0bb2\u0bcd \u0b95\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1 \u0ba4\u0bc6\u0bb0\u0bbf\u0bb5\u0bbf\u0baf\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
      regTitle: "\u0b87\u0bb2\u0bb5\u0b9a \u0baa\u0baf\u0ba9\u0bb0\u0bcd \u0baa\u0ba4\u0bbf\u0bb5\u0bc1",
      regSub: "\u0bb5\u0bbf\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bae\u0bbe\u0ba9\u0ba4\u0bc1 \u2014 \u0b92\u0bb0\u0bc1 \u0bae\u0bc1\u0bb1\u0bc8 \u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
      nameLbl: "\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0baa\u0bc6\u0baf\u0bb0\u0bcd *",
      namePh: "\u0b8e.\u0b95\u0bbe. \u0bb0\u0bb5\u0bbf \u0b95\u0bc1\u0bae\u0bbe\u0bb0\u0bcd",
      contactLbl: "\u0bae\u0bbf\u0ba9\u0bcd\u0ba9\u0b9e\u0bcd\u0b9a\u0bb2\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0bae\u0bca\u0baa\u0bc8\u0bb2\u0bcd \u0b8e\u0ba3\u0bcd *",
      contactPh: "ravi@gmail.com \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 9876543210",
      roleLbl: "\u0ba8\u0bc0\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0baf\u0bbe\u0bb0\u0bcd?",
      roles: { patient: "\u0ba8\u0bcb\u0baf\u0bbe\u0bb3\u0bbf (Patient)", caregiver: "\u0b95\u0bc1\u0b9f\u0bc1\u0bae\u0bcd\u0baa \u0b89\u0bb1\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0ba9\u0bb0\u0bcd", student: "\u0bae\u0bbe\u0ba3\u0bb5\u0bb0\u0bcd (Student)", pharmacist: "\u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bbe\u0bb3\u0bb0\u0bcd / \u0bae\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0bb5\u0bb0\u0bcd", other: "\u0bae\u0bb1\u0bcd\u0bb1\u0bb5\u0bc8" },
      cityLbl: "\u0ba8\u0b95\u0bb0\u0bae\u0bcd (\u0bb5\u0bbf\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bae\u0bcd)",
      cityPh: "\u0b8e.\u0b95\u0bbe. \u0bb5\u0bc7\u0bb2\u0bc2\u0bb0\u0bcd, \u0b9a\u0bc6\u0ba9\u0bcd\u0ba9\u0bc8",
      consent: "\u0b9a\u0bc6\u0baf\u0bb2\u0bbf\u0baf\u0bc8 \u0bae\u0bc7\u0bae\u0bcd\u0baa\u0b9f\u0bc1\u0ba4\u0bcd\u0ba4 \u0b8e\u0ba9\u0ba4\u0bc1 \u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0bb5\u0bbf\u0bb5\u0bb0\u0b99\u0bcd\u0b95\u0bb3\u0bc8 \u0b9a\u0bc7\u0bae\u0bbf\u0b95\u0bcd\u0b95 \u0b9a\u0bae\u0bcd\u0bae\u0ba4\u0bbf\u0b95\u0bcd\u0b95\u0bbf\u0bb1\u0bc7\u0ba9\u0bcd.",
      regSubmit: "\u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd",
      regOk: "\u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0bb5\u0bc6\u0bb1\u0bcd\u0bb1\u0bbf\u0b95\u0bb0\u0bae\u0bbe\u0b95 \u0bae\u0bc1\u0b9f\u0bbf\u0ba8\u0bcd\u0ba4\u0ba4\u0bc1! \u0ba8\u0ba9\u0bcd\u0bb1\u0bbf.",
      regUpdated: "\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0bb5\u0bbf\u0bb5\u0bb0\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0baa\u0bc1\u0ba4\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0b95\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba9!",
      fbTitle: "\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b95\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1 (\u0ba4\u0bae\u0bbf\u0bb4\u0bbf\u0bb2\u0bcd)",
      fbSub: "\u0b8e\u0ba4\u0bc1 \u0baa\u0bbf\u0b9f\u0bbf\u0ba4\u0bcd\u0ba4\u0ba4\u0bc1 \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0b8e\u0ba4\u0bc8 \u0bae\u0bc7\u0bae\u0bcd\u0baa\u0b9f\u0bc1\u0ba4\u0bcd\u0ba4 \u0bb5\u0bc7\u0ba3\u0bcd\u0b9f\u0bc1\u0bae\u0bcd \u0b8e\u0ba9 \u0b8e\u0bb4\u0bc1\u0ba4\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.",
      rateLbl: "\u0b87\u0ba8\u0bcd\u0ba4 \u0b9a\u0bc6\u0baf\u0bb2\u0bbf \u0b8e\u0bb5\u0bcd\u0bb5\u0bb3\u0bb5\u0bc1 \u0baa\u0baf\u0ba9\u0bc1\u0bb3\u0bcd\u0bb3\u0ba4\u0bbe\u0b95 \u0b87\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0ba4\u0bc1? *",
      catLbl: "\u0ba4\u0bb2\u0bc8\u0baa\u0bcd\u0baa\u0bc1",
      cats: { general: "\u0baa\u0bca\u0ba4\u0bc1 \u0b95\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1", bug: "\u0baa\u0bbf\u0bb0\u0b9a\u0bcd\u0b9a\u0bbf\u0ba9\u0bc8 / \u0baa\u0bbf\u0bb4\u0bc8", medicine: "\u0bae\u0bb0\u0bc1\u0ba8\u0bcd\u0ba4\u0bc1 \u0b95\u0bbf\u0b9f\u0bc8\u0b95\u0bcd\u0b95\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8", feature: "\u0baa\u0bc1\u0ba4\u0bbf\u0baf \u0baf\u0bcb\u0b9a\u0ba9\u0bc8", praise: "\u0baa\u0bbf\u0b9f\u0bbf\u0ba4\u0bcd\u0ba4 \u0bb5\u0bbf\u0bb7\u0baf\u0bae\u0bcd" },
      msgLbl: "\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b9a\u0bc6\u0baf\u0bcd\u0ba4\u0bbf *",
      msgPh: "\u0ba4\u0bae\u0bbf\u0bb4\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 English-\u0b87\u0bb2\u0bcd \u0b8e\u0bb4\u0bc1\u0ba4\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd...",
      fbNameLbl: "\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0baa\u0bc6\u0baf\u0bb0\u0bcd (\u0bb5\u0bbf\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bae\u0bcd)",
      fbSubmit: "\u0b95\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc8 \u0b85\u0ba9\u0bc1\u0baa\u0bcd\u0baa\u0bc1",
      fbOk: "\u0ba8\u0ba9\u0bcd\u0bb1\u0bbf! \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b95\u0bb0\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1 \u0b9a\u0bc7\u0bae\u0bbf\u0b95\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1.",
      errFill: "\u0ba4\u0bc7\u0bb5\u0bc8\u0baf\u0bbe\u0ba9 \u0bb5\u0bbf\u0bb5\u0bb0\u0b99\u0bcd\u0b95\u0bb3\u0bc8 \u0ba8\u0bbf\u0bb0\u0baa\u0bcd\u0baa\u0bb5\u0bc1\u0bae\u0bcd.",
    },
  };

  const state = {
    totalUsers: 0,
    rating: 5,
    user: (() => { try { return JSON.parse(localStorage.getItem("rx_comm_user") || "null"); } catch (_) { return null; } })(),
  };

  const getLang = () => {
    const v = document.getElementById("languageSelect")?.value || "en";
    return COPY[v] ? v : "en";
  };
  const t = (k) => (COPY[getLang()] && COPY[getLang()][k]) || COPY.en[k] || k;

  async function refreshPublicStats() {
    try {
      const r = await fetch("/api/community/public-stats");
      if (!r.ok) return;
      const d = await r.json();
      state.totalUsers = Number(d.total_users || 0);
      renderLabels();
    } catch (_) {}
  }

  function renderStars() {
    document.querySelectorAll("#rxcStars .rxc-star").forEach((btn) => {
      const v = Number(btn.dataset.star);
      btn.classList.toggle("on", v <= state.rating);
    });
  }

  function renderLabels() {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set("rxcUsersPill", t("usersPill")(state.totalUsers));
    set("rxcBarHint", t("barHint"));
    const regBtn = document.getElementById("rxcOpenReg");
    if (regBtn) {
      regBtn.textContent = state.user?.name ? t("regDone")(state.user.name) : t("regBtn");
      regBtn.classList.toggle("ghost", Boolean(state.user?.name));
    }
    set("rxcOpenFb", t("fbBtn"));

    // Registration modal
    set("rxcRegTitle", t("regTitle"));
    set("rxcRegSub", t("regSub"));
    set("rxcLblName", t("nameLbl"));
    set("rxcLblContact", t("contactLbl"));
    set("rxcLblRole", t("roleLbl"));
    set("rxcLblCity", t("cityLbl"));
    set("rxcLblConsent", t("consent"));
    set("rxcRegSubmit", t("regSubmit"));
    const rn = document.getElementById("rxcRegName"); if (rn) rn.placeholder = t("namePh");
    const rc = document.getElementById("rxcRegContact"); if (rc) rc.placeholder = t("contactPh");
    const rct = document.getElementById("rxcRegCity"); if (rct) rct.placeholder = t("cityPh");
    const rsel = document.getElementById("rxcRegRole");
    if (rsel) {
      const roles = t("roles");
      Array.from(rsel.options).forEach((o) => { if (roles[o.value]) o.textContent = roles[o.value]; });
    }

    // Feedback modal
    set("rxcFbTitle", t("fbTitle"));
    set("rxcFbSub", t("fbSub"));
    set("rxcLblRate", t("rateLbl"));
    set("rxcLblCat", t("catLbl"));
    set("rxcLblMsg", t("msgLbl"));
    set("rxcLblFbName", t("fbNameLbl"));
    set("rxcFbSubmit", t("fbSubmit"));
    const fm = document.getElementById("rxcFbMsg"); if (fm) fm.placeholder = t("msgPh");
    const fn = document.getElementById("rxcFbName"); if (fn) fn.placeholder = t("namePh");
    const csel = document.getElementById("rxcFbCat");
    if (csel) {
      const cats = t("cats");
      Array.from(csel.options).forEach((o) => { if (cats[o.value]) o.textContent = cats[o.value]; });
    }
  }

  function openModal(id) {
    renderLabels();
    if (id === "rxcFbModal" && state.user?.name) {
      const fn = document.getElementById("rxcFbName");
      if (fn && !fn.value) fn.value = state.user.name;
    }
    if (id === "rxcRegModal" && state.user) {
      const rn = document.getElementById("rxcRegName"); if (rn && !rn.value) rn.value = state.user.name || "";
      const rc = document.getElementById("rxcRegContact"); if (rc && !rc.value) rc.value = state.user.contact || "";
      const rct = document.getElementById("rxcRegCity"); if (rct && !rct.value) rct.value = state.user.city || "";
    }
    document.getElementById(id)?.classList.remove("hidden");
  }
  function closeModal(id) { document.getElementById(id)?.classList.add("hidden"); }

  function mount() {
    if (document.getElementById("rxcBar")) return;
    const main = document.querySelector("main.container") || document.querySelector("main") || document.body;
    if (!main) return;

    const bar = document.createElement("section");
    bar.id = "rxcBar";
    bar.className = "rxc-bar";
    bar.innerHTML = `
      <div class="rxc-left">
        <span id="rxcUsersPill" class="rxc-pill"></span>
        <span id="rxcBarHint"></span>
      </div>
      <div class="rxc-btns">
        <button type="button" id="rxcOpenReg" class="rxc-btn"></button>
        <button type="button" id="rxcOpenFb" class="rxc-btn sec"></button>
      </div>
    `;
    const rxu = document.getElementById("rxuBar");
    if (rxu) rxu.insertAdjacentElement("afterend", bar);
    else main.prepend(bar);

    const modals = document.createElement("div");
    modals.innerHTML = `
      <div id="rxcRegModal" class="rxc-backdrop hidden" role="dialog" aria-modal="true">
        <div class="rxc-modal">
          <div class="rxc-mhead"><h3 id="rxcRegTitle" class="rxc-mtitle"></h3><button type="button" class="rxc-close" data-close="rxcRegModal">\u2715</button></div>
          <p id="rxcRegSub" class="rxc-msub"></p>
          <form id="rxcRegForm">
            <div class="rxc-field"><label id="rxcLblName" for="rxcRegName"></label><input id="rxcRegName" type="text" required maxlength="120"></div>
            <div class="rxc-field"><label id="rxcLblContact" for="rxcRegContact"></label><input id="rxcRegContact" type="text" required maxlength="160"></div>
            <div class="rxc-field"><label id="rxcLblRole" for="rxcRegRole"></label>
              <select id="rxcRegRole"><option value="patient">Patient</option><option value="caregiver">Caregiver</option><option value="student">Student</option><option value="pharmacist">Pharmacist</option><option value="other">Other</option></select>
            </div>
            <div class="rxc-field"><label id="rxcLblCity" for="rxcRegCity"></label><input id="rxcRegCity" type="text" maxlength="80"></div>
            <label class="rxc-check"><input id="rxcRegConsent" type="checkbox" checked required><span id="rxcLblConsent"></span></label>
            <button type="submit" id="rxcRegSubmit" class="rxc-btn" style="width:100%"></button>
            <div id="rxcRegMsg" class="rxc-msg"></div>
          </form>
        </div>
      </div>
      <div id="rxcFbModal" class="rxc-backdrop hidden" role="dialog" aria-modal="true">
        <div class="rxc-modal">
          <div class="rxc-mhead"><h3 id="rxcFbTitle" class="rxc-mtitle"></h3><button type="button" class="rxc-close" data-close="rxcFbModal">\u2715</button></div>
          <p id="rxcFbSub" class="rxc-msub"></p>
          <form id="rxcFbForm">
            <div class="rxc-field"><label id="rxcLblRate"></label>
              <div id="rxcStars" class="rxc-stars">
                <button type="button" class="rxc-star" data-star="1">\u2605</button>
                <button type="button" class="rxc-star" data-star="2">\u2605</button>
                <button type="button" class="rxc-star" data-star="3">\u2605</button>
                <button type="button" class="rxc-star" data-star="4">\u2605</button>
                <button type="button" class="rxc-star" data-star="5">\u2605</button>
              </div>
            </div>
            <div class="rxc-field"><label id="rxcLblCat" for="rxcFbCat"></label>
              <select id="rxcFbCat"><option value="general">General</option><option value="bug">Bug</option><option value="medicine">Medicine</option><option value="feature">Feature</option><option value="praise">Praise</option></select>
            </div>
            <div class="rxc-field"><label id="rxcLblMsg" for="rxcFbMsg"></label><textarea id="rxcFbMsg" required maxlength="1500"></textarea></div>
            <div class="rxc-field"><label id="rxcLblFbName" for="rxcFbName"></label><input id="rxcFbName" type="text" maxlength="120"></div>
            <button type="submit" id="rxcFbSubmit" class="rxc-btn sec" style="width:100%"></button>
            <div id="rxcFbMsgBox" class="rxc-msg"></div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(modals);

    document.getElementById("rxcOpenReg").addEventListener("click", () => {
      document.getElementById("rxcRegMsg").textContent = "";
      openModal("rxcRegModal");
    });
    document.getElementById("rxcOpenFb").addEventListener("click", () => {
      document.getElementById("rxcFbMsgBox").textContent = "";
      openModal("rxcFbModal");
    });
    modals.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
    modals.querySelectorAll(".rxc-backdrop").forEach((bd) => bd.addEventListener("click", (e) => { if (e.target === bd) bd.classList.add("hidden"); }));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal("rxcRegModal"); closeModal("rxcFbModal"); } });

    document.querySelectorAll("#rxcStars .rxc-star").forEach((btn) => btn.addEventListener("click", () => {
      state.rating = Number(btn.dataset.star);
      renderStars();
    }));

    document.getElementById("rxcRegForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const box = document.getElementById("rxcRegMsg");
      const name = document.getElementById("rxcRegName").value.trim();
      const contact = document.getElementById("rxcRegContact").value.trim();
      const role = document.getElementById("rxcRegRole").value;
      const city = document.getElementById("rxcRegCity").value.trim();
      const consent = document.getElementById("rxcRegConsent").checked;
      if (!name || !contact || !consent) { box.className = "rxc-msg err"; box.textContent = t("errFill"); return; }
      try {
        const r = await fetch("/api/community/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, contact, role, language: getLang(), city, consent }),
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.detail || ("HTTP " + r.status));
        state.user = { name, contact, role, city, language: getLang() };
        localStorage.setItem("rx_comm_user", JSON.stringify(state.user));
        state.totalUsers = Number(d.total_users || state.totalUsers + 1);
        box.className = "rxc-msg ok";
        box.textContent = d.is_new ? t("regOk") : t("regUpdated");
        renderLabels();
        setTimeout(() => closeModal("rxcRegModal"), 1100);
      } catch (err) {
        box.className = "rxc-msg err";
        box.textContent = String(err?.message || err);
      }
    });

    // --- FB_DOUBLE_SUBMIT_LOCK_V1 ---
    let fbSubmitting = false;
    document.getElementById("rxcFbForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (fbSubmitting) return;
      const box = document.getElementById("rxcFbMsgBox");
      const submitBtn = document.getElementById("rxcFbSubmit");
      const message = document.getElementById("rxcFbMsg").value.trim();
      const category = document.getElementById("rxcFbCat").value;
      const user_name = document.getElementById("rxcFbName").value.trim() || state.user?.name || "";
      const user_contact = state.user?.contact || "";
      if (message.length < 2) { box.className = "rxc-msg err"; box.textContent = t("errFill"); return; }
      fbSubmitting = true;
      if (submitBtn) submitBtn.disabled = true;
      try {
        const r = await fetch("/api/community/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating: state.rating, category, message, language: getLang(), user_name, user_contact }),
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.detail || ("HTTP " + r.status));
        document.getElementById("rxcFbMsg").value = "";
        box.className = "rxc-msg ok";
        box.textContent = t("fbOk");
        setTimeout(() => {
          closeModal("rxcFbModal");
          fbSubmitting = false;
          if (submitBtn) submitBtn.disabled = false;
        }, 1100);
      } catch (err) {
        fbSubmitting = false;
        if (submitBtn) submitBtn.disabled = false;
        box.className = "rxc-msg err";
        box.textContent = String(err?.message || err);
      }
    });

    document.getElementById("languageSelect")?.addEventListener("change", renderLabels);
    renderStars();
    renderLabels();
    refreshPublicStats();
  }

  const start = () => { setTimeout(mount, 120); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
