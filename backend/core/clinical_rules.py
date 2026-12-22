import hashlib
import json
import re
from datetime import datetime, timezone

DRUG_CLASSES: dict[str, set[str]] = {
    "nsaid": {
        "ibuprofen",
        "naproxen",
        "diclofenac",
        "aceclofenac",
        "ketorolac",
        "indomethacin",
        "piroxicam",
        "mefenamic acid",
        "aspirin",
        "acetylsalicylic acid",
    },
    "anticoagulant": {
        "warfarin",
        "rivaroxaban",
        "apixaban",
        "dabigatran",
        "enoxaparin",
        "heparin",
    },
    "penicillin": {
        "amoxicillin",
        "ampicillin",
        "penicillin g",
        "penicillin v",
        "piperacillin",
        "amoxicillin / clavulanate",
    },
    "sulfa": {
        "sulfamethoxazole",
        "sulfasalazine",
        "sulfadiazine",
    },
    "acetaminophen": {
        "acetaminophen",
        "paracetamol",
    },
    "statin": {
        "atorvastatin",
        "rosuvastatin",
        "simvastatin",
        "pravastatin",
    },
    "ace_arb": {
        "telmisartan",
        "losartan",
        "valsartan",
        "olmesartan",
        "enalapril",
        "ramipril",
        "lisinopril",
    },
    "ppi": {
        "pantoprazole",
        "omeprazole",
        "rabeprazole",
        "esomeprazole",
        "lansoprazole",
    },
}

SOURCE_LABELS: dict[str, dict[str, str]] = {
    "allergy": {
        "en": "Clinical Allergy Safety Check",
        "hi": "एलर्जी सुरक्षा जांच",
        "te": "అలెర్జీ భద్రతా నియమం",
        "ta": "ஒவ்வாமை பாதுகாப்பு விதி",
    },
    "condition": {
        "en": "Health Condition Safety Check",
        "hi": "स्वास्थ्य स्थिति सुरक्षा जांच",
        "te": "ఆరోగ్య పరిస్థితి భద్రతా నియమం",
        "ta": "உடல்நல பாதுகாப்பு விதி",
    },
}

UNRESOLVED_LABEL: dict[str, str] = {
    "en": "Unresolved",
    "hi": "पहचान नहीं हुई",
    "te": "గుర్తించబడలేదు",
    "ta": "கண்டறியப்படவில்லை",
}

ALLERGY_RULES: dict[str, dict] = {
    "aspirin_nsaid": {
        "classes": {"nsaid"},
        "severity": "HIGH",
        "title": {
            "en": "Aspirin / NSAID Allergy Conflict",
            "hi": "एस्पिरिन / NSAID एलर्जी चेतावनी",
            "te": "ఆస్పిరిన్ / NSAID అలెర్జీ ప్రమాదం",
            "ta": "ஆஸ்பிரின் / NSAID ஒவ்வாமை எச்சரிக்கை",
        },
        "reason": {
            "en": "You marked an Aspirin/NSAID allergy. This medicine belongs to that group and may trigger a serious allergic reaction.",
            "hi": "आपने एस्पिरिन/NSAID एलर्जी चुनी है। यह दवा इसी समूह की है और गंभीर एलर्जी कर सकती है।",
            "te": "మీరు ఆస్పిరిన్/NSAID అలెర్జీ ఉందని ఎంచుకున్నారు. ఈ మందు అదే వర్గానికి చెందినది కాబట్టి తీవ్రమైన అలెర్జీ రావచ్చు.",
            "ta": "நீங்கள் ஆஸ்பிரின்/NSAID ஒவ்வாமை உள்ளதாகக் குறிப்பிட்டுள்ளீர்கள். இந்த மருந்து அந்த வகையைச் சேர்ந்தது; கடுமையான ஒவ்வாமை ஏற்படலாம்.",
        },
    },
    "penicillin": {
        "classes": {"penicillin"},
        "severity": "HIGH",
        "title": {
            "en": "Penicillin Allergy Conflict",
            "hi": "पेनिसिलिन एलर्जी चेतावनी",
            "te": "పెన్సిలిన్ అలెర్జీ ప్రమాదం",
            "ta": "பெனிசிலின் ஒவ்வாமை எச்சரிக்கை",
        },
        "reason": {
            "en": "You marked a Penicillin allergy. Penicillin antibiotics can cause severe allergic reactions.",
            "hi": "आपने पेनिसिलिन एलर्जी चुनी है। पेनिसिलिन एंटीबायोटिक गंभीर एलर्जी पैदा कर सकते हैं।",
            "te": "మీరు పెన్సిలిన్ అలెర్జీ ఉందని ఎంచుకున్నారు. పెన్సిలిన్ యాంటీబయాటిక్స్ తీవ్రమైన అలెర్జీని కలిగించవచ్చు.",
            "ta": "நீங்கள் பெனிசிலின் ஒவ்வாமை உள்ளதாகக் குறிப்பிட்டுள்ளீர்கள். இந்த ஆன்டிபயாடிக் கடுமையான ஒவ்வாமையை ஏற்படுத்தலாம்.",
        },
    },
    "sulfa": {
        "classes": {"sulfa"},
        "severity": "HIGH",
        "title": {
            "en": "Sulfa Drug Allergy Conflict",
            "hi": "सल्फा दवा एलर्जी चेतावनी",
            "te": "సల్ఫా మందుల అలెర్జీ ప్రమాదం",
            "ta": "சல்ஃபா மருந்து ஒவ்வாமை எச்சரிக்கை",
        },
        "reason": {
            "en": "You marked a Sulfa allergy. Sulfonamide medicines may cause serious skin or allergic reactions.",
            "hi": "आपने सल्फा एलर्जी चुनी है। सल्फा दवाइयाँ गंभीर त्वचा या एलर्जी प्रतिक्रिया कर सकती हैं।",
            "te": "మీరు సల్ఫా అలెర్జీ ఉందని ఎంచుకున్నారు. సల్ఫా మందులు తీవ్రమైన చర్మ లేదా అలెర్జీ సమస్యలను కలిగించవచ్చు.",
            "ta": "நீங்கள் சல்ஃபா ஒவ்வாமை உள்ளதாகக் குறிப்பிட்டுள்ளீர்கள். சல்ஃபா மருந்துகள் கடுமையான ஒவ்வாமையை ஏற்படுத்தலாம்.",
        },
    },
    "acetaminophen": {
        "classes": {"acetaminophen"},
        "severity": "HIGH",
        "title": {
            "en": "Paracetamol / Acetaminophen Allergy Conflict",
            "hi": "पैरासिटामोल एलर्जी चेतावनी",
            "te": "పారాసెటమాల్ అలెర్జీ ప్రమాదం",
            "ta": "பாராசிட்டமால் ஒவ்வாமை எச்சரிக்கை",
        },
        "reason": {
            "en": "You marked a Paracetamol/Acetaminophen allergy. Avoid taking this medicine without consulting your doctor.",
            "hi": "आपने पैरासिटामोल एलर्जी चुनी है। डॉक्टर से पूछे बिना यह दवा न लें।",
            "te": "మీరు పారాసెటమాల్ అలెర్జీ ఉందని ఎంచుకున్నారు. డాక్టర్ సలహా లేకుండా ఈ మందును తీసుకోవద్దు.",
            "ta": "நீங்கள் பாராசிட்டமால் ஒவ்வாமை உள்ளதாகக் குறிப்பிட்டுள்ளீர்கள். மருத்துவர் ஆலோசனையின்றி இதை எடுக்க வேண்டாம்.",
        },
    },
}

CONDITION_RULES: dict[str, list[dict]] = {
    "pregnancy": [
        {
            "classes": {"anticoagulant"},
            "drugs": {"warfarin"},
            "severity": "HIGH",
            "title": {
                "en": "Pregnancy Contraindication (Warfarin)",
                "hi": "गर्भावस्था में गंभीर जोखिम (Warfarin)",
                "te": "గర్భధారణ సమయంలో తీవ్ర ప్రమాదం (Warfarin)",
                "ta": "கர்ப்ப காலத்தில் தீவிர ஆபத்து (Warfarin)",
            },
            "reason": {
                "en": "Warfarin carries serious risk to an unborn baby during pregnancy. Consult your doctor immediately.",
                "hi": "गर्भावस्था के दौरान Warfarin शिशु के लिए गंभीर जोखिम पैदा कर सकता है। तुरंत डॉक्टर से मिलें।",
                "te": "గర్భధారణ సమయంలో Warfarin కడుపులోని బిడ్డకు తీవ్ర ప్రమాదం కలిగించవచ్చు. వెంటనే డాక్టర్‌ను సంప్రదించండి.",
                "ta": "கர்ப்ப காலத்தில் Warfarin குழந்தைக்கு கடுமையான ஆபத்தை ஏற்படுத்தலாம். உடனடியாக மருத்துவரை அணுகவும்.",
            },
        },
        {
            "classes": {"nsaid", "ace_arb", "statin"},
            "severity": "HIGH",
            "title": {
                "en": "Pregnancy Caution / Contraindication",
                "hi": "गर्भावस्था सावधानी चेतावनी",
                "te": "గర్భధారణ జాగ్రత్త హెచ్చరిక",
                "ta": "கர்ப்ப கால எச்சரிக்கை",
            },
            "reason": {
                "en": "NSAIDs, certain BP drugs, and statins can be unsafe during pregnancy. Confirm with your obstetrician first.",
                "hi": "NSAID, कुछ बीपी दवाइयाँ और स्टैटिन गर्भावस्था में असुरक्षित हो सकती हैं। पहले डॉक्टर से पुष्टि करें।",
                "te": "NSAIDలు, కొన్ని బీపీ మందులు మరియు స్టాటిన్లు గర్భధారణ సమయంలో సురక్షితం కాకపోవచ్చు. ముందుగా డాక్టర్‌ను అడగండి.",
                "ta": "NSAID, சில இரத்த அழுத்த மருந்துகள் மற்றும் ஸ்டேடின்கள் கர்ப்ப காலத்தில் பாதுகாப்பற்றதாக இருக்கலாம். மருத்துவரிடம் சரிபார்க்கவும்.",
            },
        },
    ],
    "gi_ulcer_bleed": [
        {
            "classes": {"nsaid", "anticoagulant"},
            "severity": "HIGH",
            "title": {
                "en": "Stomach Ulcer / GI Bleeding Risk",
                "hi": "पेट के अल्सर / रक्तस्राव का खतरा",
                "te": "కడుపు అల్సర్ / రక్తస్రావం ప్రమాదం",
                "ta": "வயிற்றுப் புண் / இரத்தக்கசிவு ஆபத்து",
            },
            "reason": {
                "en": "NSAIDs and blood thinners strongly increase the risk of serious stomach bleeding if you have ulcers or prior GI bleeding.",
                "hi": "यदि आपको पेट का अल्सर या रक्तस्राव रहा है, तो दर्द निवारक और खून पतला करने वाली दवाइयाँ गंभीर रक्तस्राव का खतरा बढ़ाती हैं।",
                "te": "కడుపులో అల్సర్ లేదా రక్తస్రావం సమస్య ఉన్నవారికి నొప్పి మందులు (NSAIDs) మరియు రక్తాన్ని పలుచగా చేసే మందులు తీవ్ర రక్తస్రావం ప్రమాదాన్ని పెంచుతాయి.",
                "ta": "வயிற்றுப் புண் அல்லது இரத்தக்கசிவு வரலாறு இருந்தால், வலி நிவாரணிகள் மற்றும் இரத்த மெலிவு மருந்துகள் தீவிர இரத்தக்கசிவு அபாயத்தை அதிகரிக்கும்.",
            },
        },
    ],
    "kidney_disease": [
        {
            "classes": {"nsaid"},
            "severity": "HIGH",
            "title": {
                "en": "Kidney Disease Precaution (NSAID)",
                "hi": "किडनी रोग सावधानी (NSAID)",
                "te": "కిడ్నీ వ్యాధి జాగ్రత్త (NSAID)",
                "ta": "சிறுநீரக நோய் எச்சரிக்கை (NSAID)",
            },
            "reason": {
                "en": "NSAID painkillers reduce blood flow to the kidneys and can worsen kidney disease.",
                "hi": "NSAID दर्द की दवाइयाँ किडनी पर दबाव डालती हैं और किडनी की समस्या बढ़ा सकती हैं।",
                "te": "NSAID నొప్పి మందులు కిడ్నీలకు రక్త ప్రసరణను తగ్గించి కిడ్నీ సమస్యను పెంచవచ్చు.",
                "ta": "NSAID வலி நிவாரணிகள் சிறுநீரக செயல்பாட்டை பாதிக்கலாம்.",
            },
        },
        {
            "drugs": {"metformin"},
            "severity": "MODERATE",
            "title": {
                "en": "Kidney Function Check Needed (Metformin)",
                "hi": "किडनी जांच आवश्यक (Metformin)",
                "te": "కిడ్నీ పరీక్ష అవసరం (Metformin)",
                "ta": "சிறுநீரக பரிசோதனை தேவை (Metformin)",
            },
            "reason": {
                "en": "Metformin dosing depends on recent kidney lab results (eGFR). Confirm safe dosing with your doctor.",
                "hi": "Metformin की सुरक्षित खुराक किडनी की रिपोर्ट (eGFR) पर निर्भर करती है। डॉक्टर से जांच कराएँ।",
                "te": "Metformin మోతాదు మీ కిడ్నీ రిపోర్ట్ (eGFR) పై ఆధారపడి ఉంటుంది. మీ డాక్టర్‌తో నిర్ధారించుకోండి.",
                "ta": "Metformin அளவு சிறுநீரக பரிசோதனை (eGFR) முடிவைப் பொறுத்தது. மருத்துவரிடம் உறுதிசெய்யவும்.",
            },
        },
    ],
    "liver_disease": [
        {
            "classes": {"acetaminophen"},
            "severity": "MODERATE",
            "title": {
                "en": "Liver Disease Precaution (Paracetamol)",
                "hi": "लिवर रोग सावधानी (पैरासिटामोल)",
                "te": "కాలేయ వ్యాధి జాగ్రత్త (పారాసెటమాల్)",
                "ta": "கல்லீரல் நோய் எச்சரிக்கை (பாராசிட்டமால்)",
            },
            "reason": {
                "en": "Paracetamol is processed by the liver; lower daily limits apply in liver disease. Avoid combining multiple fever strips.",
                "hi": "पैरासिटामोल लिवर में प्रोसेस होता है; लिवर की बीमारी में कम खुराक लेनी होती है। एक से अधिक बुखार की दवा न मिलाएँ।",
                "te": "పారాసెటమాల్ కాలేయంపై ప్రభావం చూపుతుంది; కాలేయ సమస్య ఉన్నవారు తక్కువ మోతాదు మాత్రమే వాడాలి. రెండు జ్వరం మందులు కలిపి వేసుకోవద్దు.",
                "ta": "பாராசிட்டமால் கல்லீரலில் செயல்படுகிறது; கல்லீரல் பிரச்சனை உள்ளவர்கள் குறைந்த அளவே எடுக்க வேண்டும்.",
            },
        },
        {
            "classes": {"statin"},
            "severity": "MODERATE",
            "title": {
                "en": "Liver Monitoring Required (Statin)",
                "hi": "लिवर निगरानी आवश्यक (स्टैटिन)",
                "te": "కాలేయ పరీక్ష అవసరం (స్టాటిన్)",
                "ta": "கல்லீரல் கண்காணிப்பு தேவை (ஸ்டேடின்)",
            },
            "reason": {
                "en": "Statins require periodic liver-function monitoring in patients with liver conditions.",
                "hi": "लिवर की बीमारी में स्टैटिन दवाइयों के साथ नियमित लिवर जांच ज़रूरी है।",
                "te": "కాలేయ సమస్య ఉన్నవారు స్టాటిన్ మందులు వాడేటప్పుడు డాక్టర్ పర్యవేక్షణలో ఉండాలి.",
                "ta": "கல்லீரல் பிரச்சனை உள்ளவர்களுக்கு ஸ்டேடின் மருந்துகளுடன் கல்லீரல் பரிசோதனை தேவை.",
            },
        },
    ],
    "asthma": [
        {
            "classes": {"nsaid"},
            "severity": "MODERATE",
            "title": {
                "en": "Asthma Precaution (Aspirin / NSAID)",
                "hi": "अस्थमा सावधानी (एस्पिरिन / NSAID)",
                "te": "ఆస్తమా జాగ్రత్త (ఆస్పిరిన్ / NSAID)",
                "ta": "ஆஸ்துமா எச்சரிக்கை (ஆஸ்பிரின் / NSAID)",
            },
            "reason": {
                "en": "Aspirin and NSAIDs can trigger breathing tightness in some asthma patients.",
                "hi": "कुछ अस्थमा रोगियों में एस्पिरिन और NSAID सांस लेने में दिक्कत बढ़ा सकते हैं।",
                "te": "కొందరు ఆస్తమా రోగులలో ఆస్పిరిన్ మరియు NSAID మందులు శ్వాస ఇబ్బందిని పెంచవచ్చు.",
                "ta": "சில ஆஸ்துமா நோயாளிகளுக்கு ஆஸ்பிரின் மற்றும் NSAID மூச்சுத்திணறலைத் தூண்டலாம்.",
            },
        },
    ],
}

# Deterministic home red-flag symptom warnings (FDA patient counseling aligned)
RED_FLAG_LIBRARY: dict[str, dict] = {
    "bleeding": {
        "title": {
            "en": "Serious Bleeding Warning Signs (Seek Urgent Care)",
            "hi": "गंभीर रक्तस्राव के खतरे के संकेत (तुरंत डॉक्टर से मिलें)",
            "te": "తీవ్ర రక్తస్రావం ప్రమాద సంకేతాలు (వెంటనే డాక్టర్‌ను సంప్రదించండి)",
            "ta": "தீவிர இரத்தக்கசிவு எச்சரிக்கை அறிகுறிகள் (உடனடி மருத்துவ உதவி)",
        },
        "symptoms": {
            "en": [
                "Black/tarry stools, red blood in stool, or pink/brown urine",
                "Vomiting blood (or dark coffee-ground material) or coughing up blood",
                "Unusual large bruises, nosebleeds lasting >10 minutes, or cuts that will not stop bleeding",
                "Sudden severe headache, dizziness, weakness, or vision changes",
            ],
            "hi": [
                "काला/गहरा मल, मल में खून, या गुलाबी/भूरा पेशाब",
                "खून की उल्टी (या कॉफ़ी के रंग की उल्टी) या खांसी में खून आना",
                "बिना कारण बड़े नीले निशान, 10 मिनट से अधिक नाक से खून, या चोट का खून न रुकना",
                "अचानक तेज़ सिरदर्द, चक्कर आना, कमज़ोरी या देखने में दिक्कत",
            ],
            "te": [
                "నల్లటి మలం, మలంలో రక్తం లేదా గులాబీ/గోధుమ రంగు మూత్రం",
                "రక్తపు వాంతులు (లేదా కాఫీ పొడి రంగు వాంతి) లేదా దగ్గులో రక్తం రావడం",
                "కారణం లేకుండా పెద్ద గాయపు మచ్చలు, 10 నిమిషాలకు పైగా ముక్కు నుండి రక్తం, లేదా గాయం నుండి రక్తం ఆగకపోవడం",
                "అకస్మాత్తుగా తీవ్రమైన తలనొప్పి, తలతిరగడం, బలహీనత లేదా చూపులో మార్పు",
            ],
            "ta": [
                "கருப்பு நிற மலம், மலத்தில் இரத்தம் அல்லது இளஞ்சிவப்பு/பழுப்பு நிற சிறுநீர்",
                "இரத்த வாந்தி (அல்லது காபி தூள் நிற வாந்தி) அல்லது இருமலில் இரத்தம் வருதல்",
                "காரணமின்றி பெரிய சிராய்ப்புகள், 10 நிமிடத்திற்கு மேல் மூக்கிலிருந்து இரத்தம், அல்லது நிற்காத இரத்தக்கசிவு",
                "திடீர் கடுமையான தலைவலி, மயக்கம், பலவீனம் அல்லது பார்வை மாற்றம்",
            ],
        },
    },
    "liver": {
        "title": {
            "en": "Liver Overload Warning Signs (Paracetamol / Acetaminophen)",
            "hi": "लिवर पर असर के चेतावनी संकेत (पैरासिटामोल)",
            "te": "కాలేయ ప్రమాద సంకేతాలు (పారాసెటమాల్ అధిక మోతాదు)",
            "ta": "கல்லீரல் பாதிப்பு எச்சரிக்கை அறிகுறிகள் (பாராசிட்டமால்)",
        },
        "symptoms": {
            "en": [
                "Yellowing of the eyes or skin (jaundice) or unusually dark urine",
                "Severe pain or swelling in the upper-right stomach area",
                "Persistent nausea, vomiting, or sudden loss of appetite",
            ],
            "hi": [
                "आँखों या त्वचा का पीला पड़ना (पीलिया) या गहरा पीला पेशाब",
                "पेट के ऊपरी दाहिने हिस्से में तेज़ दर्द या सूजन",
                "लगातार जी मिचलाना, उल्टी या अचानक भूख बंद होना",
            ],
            "te": [
                "కళ్ళు లేదా చర్మం పసుపు రంగులోకి మారడం (కామెర్లు) లేదా ముదురు రంగు మూత్రం",
                "కడుపు పైభాగంలో కుడివైపు తీవ్రమైన నొప్పి లేదా వాపు",
                "నిరంతర వికారం, వాంతులు లేదా అకస్మాత్తుగా ఆకలి తగ్గిపోవడం",
            ],
            "ta": [
                "கண்கள் அல்லது தோல் மஞ்சளாக மாறுதல் (மஞ்சள் காமாலை) அல்லது அடர் நிற சிறுநீர்",
                "வயிற்றின் மேல் வலது பகுதியில் கடுமையான வலி அல்லது வீக்கம்",
                "தொடர் குமட்டல், வாந்தி அல்லது திடீர் பசியின்மை",
            ],
        },
    },
    "allergy": {
        "title": {
            "en": "Severe Allergic Reaction Warning Signs (Emergency)",
            "hi": "गंभीर एलर्जी प्रतिक्रिया के संकेत (आपातकालीन)",
            "te": "తీవ్ర అలెర్జీ ప్రతిచర్య సంకేతాలు (అత్యవసరం)",
            "ta": "தீவிர ஒவ்வாமை எச்சரிக்கை அறிகுறிகள் (அவசரம்)",
        },
        "symptoms": {
            "en": [
                "Swelling of the face, lips, tongue, or throat",
                "Difficulty breathing, wheezing, or chest tightness",
                "Sudden widespread skin rash, hives, or severe dizziness",
            ],
            "hi": [
                "चेहरे, होंठ, जीभ या गले में सूजन",
                "सांस लेने में कठिनाई, घरघराहट या सीने में जकड़न",
                "अचानक पूरे शरीर पर चकत्ते, खुजली या तेज़ चक्कर आना",
            ],
            "te": [
                "ముఖం, పెదాలు, నాలుక లేదా గొంతు వాపు",
                "శ్వాస తీసుకోవడంలో ఇబ్బంది, పిల్లికూతలు లేదా ఛాతీ బిగుతు",
                "అకస్మాత్తుగా శరీరంపై దద్దుర్లు, దురద లేదా తీవ్ర తలతిరగడం",
            ],
            "ta": [
                "முகம், உதடுகள், நாக்கு அல்லது தொண்டை வீக்கம்",
                "மூச்சு விடுவதில் சிரமம், இளைப்பு அல்லது நெஞ்சு இறுக்கம்",
                "திடீர் தோல் தடிப்பு, அரிப்பு அல்லது தீவிர மயக்கம்",
            ],
        },
    },
}

FOOD_TIMING_GUIDANCE: dict[str, dict[str, str]] = {
    "pantoprazole": {
        "en": "Take 30 minutes before breakfast (empty stomach).",
        "hi": "नाश्ते से 30 मिनट पहले (खाली पेट) लें।",
        "te": "ఉదయం అల్పాహారానికి 30 నిమిషాల ముందు (ఖాళీ కడుపుతో) వేసుకోండి.",
        "ta": "காலை உணவுக்கு 30 நிமிடங்களுக்கு முன் (வெறும் வயிற்றில்) எடுத்துக்கொள்ளவும்.",
    },
    "omeprazole": {
        "en": "Take 30 minutes before breakfast (empty stomach).",
        "hi": "नाश्ते से 30 मिनट पहले (खाली पेट) लें।",
        "te": "ఉదయం అల్పాహారానికి 30 నిమిషాల ముందు (ఖాళీ కడుపుతో) వేసుకోండి.",
        "ta": "காலை உணவுக்கு 30 நிமிடங்களுக்கு முன் (வெறும் வயிற்றில்) எடுத்துக்கொள்ளவும்.",
    },
    "rabeprazole": {
        "en": "Take 30 minutes before breakfast (empty stomach).",
        "hi": "नाश्ते से 30 मिनट पहले (खाली पेट) लें।",
        "te": "ఉదయం అల్పాహారానికి 30 నిమిషాల ముందు (ఖాళీ కడుపుతో) వేసుకోండి.",
        "ta": "காலை உணவுக்கு 30 நிமிடங்களுக்கு முன் (வெறும் வயிற்றில்) எடுத்துக்கொள்ளவும்.",
    },
    "levothyroxine": {
        "en": "Take early morning on an empty stomach, 30–60 minutes before food or tea.",
        "hi": "सुबह खाली पेट लें, भोजन या चाय से 30–60 मिनट पहले।",
        "te": "ఉదయం ఖాళీ కడుపుతో, ఆహారం లేదా టీకి 30–60 నిమిషాల ముందు వేసుకోండి.",
        "ta": "காலையில் வெறும் வயிற்றில், உணவு அல்லது தேநீருக்கு 30–60 நிமிடங்களுக்கு முன் எடுக்கவும்.",
    },
    "ibuprofen": {
        "en": "Take after food with water to protect your stomach.",
        "hi": "पेट की सुरक्षा के लिए भोजन के बाद पानी के साथ लें।",
        "te": "కడుపు మంట రాకుండా భోజనం తర్వాత నీటితో వేసుకోండి.",
        "ta": "வயிற்று எரிச்சலைத் தவிர்க்க உணவுக்குப் பின் தண்ணீருடன் எடுக்கவும்.",
    },
    "aspirin": {
        "en": "Take after food with water unless your doctor advised otherwise.",
        "hi": "डॉक्टर की अन्य सलाह न हो तो भोजन के बाद पानी के साथ लें।",
        "te": "డాక్టర్ వేరే విధంగా చెప్పకపోతే భోజనం తర్వాత నీటితో వేసుకోండి.",
        "ta": "மருத்துவர் வேறு விதமாகச் சொல்லாவிட்டால் உணவுக்குப் பின் தண்ணீருடன் எடுக்கவும்.",
    },
    "acetylsalicylic acid": {
        "en": "Take after food with water unless your doctor advised otherwise.",
        "hi": "डॉक्टर की अन्य सलाह न हो तो भोजन के बाद पानी के साथ लें।",
        "te": "డాక్టర్ వేరే విధంగా చెప్పకపోతే భోజనం తర్వాత నీటితో వేసుకోండి.",
        "ta": "மருத்துவர் வேறு விதமாகச் சொல்லாவிட்டால் உணவுக்குப் பின் தண்ணீருடன் எடுக்கவும்.",
    },
    "diclofenac": {
        "en": "Take after food to reduce stomach irritation.",
        "hi": "पेट में जलन से बचने के लिए भोजन के बाद लें।",
        "te": "కడుపు మంట తగ్గడానికి భోజనం తర్వాత వేసుకోండి.",
        "ta": "வயிற்று எரிச்சலைக் குறைக்க உணவுக்குப் பின் எடுக்கவும்.",
    },
    "metformin": {
        "en": "Take with or right after meals to reduce stomach upset.",
        "hi": "पेट की परेशानी से बचने के लिए भोजन के साथ या तुरंत बाद लें।",
        "te": "కడుపు నొప్పి రాకుండా భోజనంతో పాటు లేదా వెంటనే వేసుకోండి.",
        "ta": "வயிற்று உபாதையைத் தவிர்க்க உணவுடன் அல்லது உடனடியாகப் பின் எடுக்கவும்.",
    },
    "warfarin": {
        "en": "Take at the same time every day and keep leafy-green (Vitamin K) intake consistent.",
        "hi": "रोज़ एक ही समय पर लें और हरी पत्तेदार सब्ज़ियों (विटामिन K) की मात्रा संतुलित रखें।",
        "te": "ప్రతిరోజూ ఒకే సమయానికి వేసుకోండి; ఆకుకూరలు (విటమిన్ K) తీసుకునే పరిమాణాన్ని స్థిరంగా ఉంచండి.",
        "ta": "தினமும் ஒரே நேரத்தில் எடுக்கவும்; கீரைகள் (வைட்டமின் K) அளவை ஒரே சீராக வைத்திருக்கவும்.",
    },
    "atorvastatin": {
        "en": "Take at the same time every day, commonly in the evening.",
        "hi": "रोज़ एक ही समय पर लें, आमतौर पर शाम को।",
        "te": "ప్రతిరోజూ ఒకే సమయానికి (సాధారణంగా రాత్రి) వేసుకోండి.",
        "ta": "தினமும் ஒரே நேரத்தில் (பொதுவாக இரவில்) எடுக்கவும்.",
    },
}

DEFAULT_FOOD_TIP: dict[str, str] = {
    "en": "Follow your doctor's exact timing instructions.",
    "hi": "अपने डॉक्टर द्वारा बताए गए समय के अनुसार लें।",
    "te": "మీ డాక్టర్ సూచించిన సమయం ప్రకారం వేసుకోండి.",
    "ta": "உங்கள் மருத்துவர் கூறிய நேரத்தைப் பின்பற்றவும்.",
}

_TRIPLET_RE = re.compile(r"\b([0-2])\s*-\s*([0-2])\s*-\s*([0-2])\b")


def _pick_lang(text_map: dict, language: str):
    lang = (language or "en").lower().strip()
    return text_map.get(lang) or text_map["en"]


def _matches_rule(ingredient: str, rule: dict) -> bool:
    if ingredient in rule.get("drugs", set()):
        return True
    for cls_name in rule.get("classes", set()):
        if ingredient in DRUG_CLASSES.get(cls_name, set()):
            return True
    return False


def evaluate_patient_guardrails(
    normalized_drugs: list[dict],
    allergies: list[str] | None = None,
    conditions: list[str] | None = None,
    language: str = "en",
) -> list[dict]:
    """Run deterministic allergy and medical-condition checks in the user's selected language."""
    alerts: list[dict] = []
    seen: set[tuple[str, str, str]] = set()

    clean_allergies = {a.strip().lower() for a in (allergies or []) if a.strip()}
    clean_conditions = {c.strip().lower() for c in (conditions or []) if c.strip()}

    for drug in normalized_drugs:
        if not drug.get("found") or not drug.get("ingredient_name"):
            continue
        ing = drug["ingredient_name"].strip().lower()
        display_name = drug["input_name"]

        for allergy_key in clean_allergies:
            rule = ALLERGY_RULES.get(allergy_key)
            if rule and _matches_rule(ing, rule):
                sig = ("allergy", allergy_key, ing)
                if sig not in seen:
                    seen.add(sig)
                    alerts.append(
                        {
                            "category": "allergy",
                            "profile_flag": allergy_key,
                            "medicine": display_name,
                            "ingredient": drug["ingredient_name"],
                            "severity": rule["severity"],
                            "title": _pick_lang(rule["title"], language),
                            "title_en": rule["title"]["en"],
                            "reason": _pick_lang(rule["reason"], language),
                            "source": _pick_lang(SOURCE_LABELS["allergy"], language),
                        }
                    )

        for cond_key in clean_conditions:
            for rule in CONDITION_RULES.get(cond_key, []):
                if _matches_rule(ing, rule):
                    sig = ("condition", cond_key, ing)
                    if sig not in seen:
                        seen.add(sig)
                        alerts.append(
                            {
                                "category": "condition",
                                "profile_flag": cond_key,
                                "medicine": display_name,
                                "ingredient": drug["ingredient_name"],
                                "severity": rule["severity"],
                                "title": _pick_lang(rule["title"], language),
                                "title_en": rule["title"]["en"],
                                "reason": _pick_lang(rule["reason"], language),
                                "source": _pick_lang(SOURCE_LABELS["condition"], language),
                            }
                        )

    return alerts


def evaluate_red_flag_symptoms(
    normalized_drugs: list[dict],
    duplicate_ingredients: list[dict],
    patient_alerts: list[dict],
    language: str = "en",
) -> list[dict]:
    """Return localized home warning signs patients should watch for based on active risks."""
    ingredients = {
        (d.get("ingredient_name") or "").strip().lower()
        for d in normalized_drugs
        if d.get("found")
    }
    triggered_keys: list[str] = []

    has_anticoag = bool(ingredients & DRUG_CLASSES["anticoagulant"])
    has_gi_bleed_alert = any(a.get("profile_flag") == "gi_ulcer_bleed" for a in patient_alerts)
    if has_anticoag or has_gi_bleed_alert:
        triggered_keys.append("bleeding")

    has_dup_paracetamol = any(
        (d.get("ingredient_name") or "").strip().lower() in DRUG_CLASSES["acetaminophen"]
        for d in duplicate_ingredients
    )
    has_liver_alert = any(a.get("profile_flag") == "liver_disease" for a in patient_alerts)
    if has_dup_paracetamol or has_liver_alert:
        triggered_keys.append("liver")

    if any(a.get("category") == "allergy" for a in patient_alerts):
        triggered_keys.append("allergy")

    return [
        {
            "key": key,
            "title": _pick_lang(RED_FLAG_LIBRARY[key]["title"], language),
            "symptoms": _pick_lang(RED_FLAG_LIBRARY[key]["symptoms"], language),
        }
        for key in triggered_keys
    ]


def parse_frequency_slots(frequency: str) -> list[str]:
    """Translate Indian prescription notation (1-0-1, OD, BD, TDS, HS, SOS) into daily slots."""
    raw = (frequency or "").strip().lower()
    if not raw:
        return ["confirm_with_doctor"]

    match = _TRIPLET_RE.search(raw)
    if match:
        slots = []
        if int(match.group(1)) > 0:
            slots.append("morning")
        if int(match.group(2)) > 0:
            slots.append("afternoon")
        if int(match.group(3)) > 0:
            slots.append("night")
        return slots or ["as_needed"]

    if any(k in raw for k in ("sos", "as needed", "prn", "if fever", "if pain")):
        return ["as_needed"]
    if any(k in raw for k in ("tds", "tid", "thrice", "three times")):
        return ["morning", "afternoon", "night"]
    if any(k in raw for k in ("bd", "bid", "twice", "two times")):
        return ["morning", "night"]
    if any(k in raw for k in ("hs", "bedtime", "night", "at night")):
        return ["night"]
    if any(k in raw for k in ("od", "once daily", "morning", "breakfast")):
        return ["morning"]

    return ["confirm_with_doctor"]


def build_daily_schedule(
    normalized_drugs: list[dict],
    medicine_schedules: list[dict] | None = None,
    language: str = "en",
) -> dict:
    """Build a localized Morning / Afternoon / Night / SOS visual pill schedule."""
    schedule_lookup: dict[str, dict] = {}
    for item in medicine_schedules or []:
        name_key = (item.get("name") or "").strip().lower()
        if name_key:
            schedule_lookup[name_key] = item

    buckets: dict[str, list[dict]] = {
        "morning": [],
        "afternoon": [],
        "night": [],
        "as_needed": [],
        "confirm_with_doctor": [],
    }

    for drug in normalized_drugs:
        input_name = drug.get("input_name", "")
        meta = schedule_lookup.get(input_name.strip().lower(), {})
        dosage = meta.get("dosage", "")
        frequency = meta.get("frequency", "")
        ing = (drug.get("ingredient_name") or "").strip().lower()

        tip_map = FOOD_TIMING_GUIDANCE.get(ing)
        food_tip = (
            _pick_lang(tip_map, language)
            if tip_map
            else _pick_lang(DEFAULT_FOOD_TIP, language)
        )
        slots = parse_frequency_slots(frequency)

        entry = {
            "medicine": input_name,
            "ingredient": drug.get("ingredient_name") or _pick_lang(UNRESOLVED_LABEL, language),
            "dosage": dosage,
            "frequency": frequency or "—",
            "food_tip": food_tip,
        }
        for slot in slots:
            buckets[slot].append(entry)

    return buckets


def build_handoff_receipt(
    medicines: list[str],
    evidence_report: dict,
    patient_alerts: list[dict],
) -> dict:
    """Create a SHA-256 tamper-evident clinical handoff summary (English clinical format)."""
    timestamp_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    canonical_payload = {
        "timestamp_utc": timestamp_utc,
        "medicines": medicines,
        "overall_risk": evidence_report.get("overall_risk"),
        "interactions": [
            {
                "drug_a": i.get("drug_a"),
                "drug_b": i.get("drug_b"),
                "severity": i.get("severity"),
            }
            for i in evidence_report.get("interactions", [])
        ],
        "duplicate_ingredients": [
            d.get("ingredient_name")
            for d in evidence_report.get("duplicate_ingredients", [])
        ],
        "patient_alerts": [
            {
                "title": a.get("title_en") or a.get("title"),
                "medicine": a.get("medicine"),
                "severity": a.get("severity"),
            }
            for a in patient_alerts
        ],
    }

    encoded = json.dumps(canonical_payload, sort_keys=True, ensure_ascii=False).encode("utf-8")
    verification_hash = hashlib.sha256(encoded).hexdigest()

    lines = [
        "Prescription Safety Clinical Handoff (For Doctor / Pharmacist)",
        f"Checked At (UTC): {timestamp_utc}",
        f"Overall Risk: {evidence_report.get('overall_risk', 'UNKNOWN')}",
        f"Medicines ({len(medicines)}): {', '.join(medicines)}",
    ]

    major_mod = [
        i
        for i in evidence_report.get("interactions", [])
        if i.get("severity") in ("Major", "Moderate")
    ]
    if major_mod:
        lines.append("Drug Interactions (DDInter 2.0):")
        for inter in major_mod:
            lines.append(f" - {inter['drug_a']} + {inter['drug_b']} [{inter['severity']}]")

    dups = evidence_report.get("duplicate_ingredients", [])
    if dups:
        lines.append("Duplicate Active Ingredients:")
        for dup in dups:
            lines.append(
                f" - {dup['ingredient_name']}: {', '.join(dup.get('matched_inputs', []))}"
            )

    if patient_alerts:
        lines.append("Patient Safety Profile Alerts:")
        for alert in patient_alerts:
            title_en = alert.get("title_en") or alert.get("title")
            lines.append(f" - [{alert['severity']}] {alert['medicine']}: {title_en}")

    if evidence_report.get("unresolved_medicines"):
        lines.append(
            f"Unresolved (Verify with Pharmacist): {', '.join(evidence_report['unresolved_medicines'])}"
        )

    lines.append(f"Integrity Hash (SHA-256): {verification_hash[:16]}")
    lines.append("Note: Informational check only. Confirm with a doctor or pharmacist before changing doses.")

    return {
        "timestamp_utc": timestamp_utc,
        "verification_hash": verification_hash,
        "short_id": verification_hash[:12].upper(),
        "shareable_text": "\n".join(lines),
    }