"""Report simplifier: turns extracted medical text into plain-language explanations.
Educational only — it never changes or recommends treatment."""
import re
from typing import List, Tuple

from .rag import kb

# Detection rules: (regex, finding key, label_en, label_ne, plain_en, plain_ne)
FINDING_RULES = [
    (r"hemoglobin[^\n]*?(\d+\.?\d*)\s*g?/?d?l?[^\n]*?(low|decreas)", "hb-low", "Low hemoglobin (anemia)", "हिमोग्लोबिन कम (रक्तअल्पता)",
     "Your red blood cells carry oxygen. A low hemoglobin can explain tiredness and weakness. Foods rich in iron (dal, greens, eggs) help — your doctor may also advise a supplement after checking the cause.",
     "रातो रगत कोशिकाले अक्सिजन बोक्छ। हिमोग्लोबिन कम भए थकान र कमजोरी हुन सक्छ। आइरनयुक्त खाना (दाल, सागपात, अण्डा) सहयोग गर्छ — कारण जाँचेर डाक्टरले सप्लिमेन्ट सल्लाह दिन सक्छन्।"),
    (r"hemoglobin[^\n]*?(\d+\.?\d*)\s*g?/?d?l?[^\n]*?(high|increas)", "hb-high", "High hemoglobin", "हिमोग्लोबिन बढेको",
     "Higher-than-usual hemoglobin can happen with dehydration, smoking or living at high altitude. Your doctor will interpret it with your history.",
     "पानीको कमी, धुम्रपान वा उच्च उचाइमा बस्दा हिमोग्लोबिन बढ्न सक्छ। डाक्टरले तपाईंको इतिहाससँग मिलाएर बुझाउनुहुनेछ।"),
    (r"(fasting )?(blood )?(sugar|glucose)[^\n]*?(\d{2,3})\s*mg/?d?l?[^\n]*?(high|\(ref: 70-100\))", "sugar-high", "High fasting blood sugar", "उपवास रगत चिनी बढेको",
     "Fasting sugar above the usual range suggests the body is struggling to keep sugar normal. Diet, activity and medicines (if prescribed) are the tools — your doctor will decide the plan.",
     "उपवासको चिनी सामान्य दायराभन्दा बढी भए शरीरले चिनी नियन्त्रण गर्न गाह्रो भएको संकेत हो। खानपान, गतिविधि र (लेखिएको भए) औषधिले नियन्त्रण गर्छ — योजना डाक्टरले तय गर्नुहुन्छ।"),
    (r"hba1c[^\n]*?(\d+\.?\d*)\s*%", "hba1c", "HbA1c (3-month sugar average)", "एचबीए-वन-सी (३ महिनाको औसत चिनी)",
     "HbA1c shows the average blood sugar over about 3 months. It is the main number used to monitor diabetes control over time.",
     "एचबीए-वन-सी ले करिब ३ महिनाको औसत रगत चिनी देखाउँछ। मधुमेह नियन्त्रण अनुगमन गर्न यो मुख्य संख्या हो।"),
    (r"(ldl)[^\n]*?(\d{2,3})\s*mg/?d?l?[^\n]*?(high|increas)", "ldl-high", "High LDL cholesterol", "एलडीएल कोलेस्ट्रोल बढेको",
     "LDL is often called 'bad cholesterol'; when high it can slowly narrow blood vessels. Less saturated fat, more activity and (if prescribed) medicine help.",
     "एलडीएललाई 'खराब कोलेस्ट्रोल' भनिन्छ; बढ्दा रक्तनली बिस्तारै साँघुरो हुन्छ। स्याचुरेटेड बोसो कम, गतिविधि बढी र (लेखिएको भए) औषधिले नियन्त्रण गर्छ।"),
    (r"(hdl)[^\n]*?(\d{2,3})\s*mg/?d?l?[^\n]*?(low|decreas)", "hdl-low", "Low HDL cholesterol", "एचडीएल कोलेस्ट्रोल कम",
     "HDL is the 'good cholesterol' that helps clear fat from blood vessels. Regular activity and healthy fats help raise it.",
     "एचडीएल 'राम्रो कोलेस्ट्रोल' हो जसले रक्तनलीबाट बोसो हटाउँछ। नियमित गतिविधि र स्वस्थ बोसोले यसलाई बढाउँछ।"),
    (r"creatinine[^\n]*?(\d+\.?\d*)\s*mg/?d?l?", "creatinine", "Kidney function marker (creatinine)", "मिर्गौला कार्य सूचक (क्रियाटिनिन)",
     "Creatinine reflects how well the kidneys filter. Doctors compare it with the normal range for your age and sex and watch its trend.",
     "क्रियाटिनिनले मिर्गौलाले कति राम्रो फिल्टर गर्छ देखाउँछ। डाक्टरले उमेर/लिङ्गअनुसारको दायरासँग मिलाएर र प्रवृत्ति हेरेर बुझाउँछन्।"),
    (r"(fatty liver|hepatosteatosis)", "fatty-liver", "Fatty liver noted", "कलेजोमा बोसो (फ्याटी लिभर)",
     "Mild fat in the liver is common and often improves with weight management, less sugar/oil and regular activity. Follow-up scans may be advised.",
     "कलेजोमा हल्का बोसो सामान्य हो र तौल व्यवस्थापन, चिनी/तेल कम र नियमित गतिविधिले सुधार हुन्छ। फलोअप स्यान सल्लाह दिइन सक्छ।"),
    (r"(metformin)", "rx-metformin", "Diabetes medicine (Metformin)", "मधुमेह औषधि (मेटफर्मिन)",
     "Metformin helps the body use insulin better and lowers sugar production in the liver. Take it exactly as written — usually with food.",
     "मेटफर्मिनले शरीरलाई इन्सुलिन राम्रोसँग प्रयोग गर्न मद्दत गर्छ र कलेजोबाट चिनी उत्पादन घटाउँछ। लेखेअनुसार — प्रायः खानासँग — लिनुहोस्।"),
    (r"(amlodipine)", "rx-amlodipine", "Blood pressure medicine (Amlodipine)", "रक्तचाप औषधि (एम्लोडिपिन)",
     "Amlodipine relaxes blood vessels so pressure falls. Take it at the same time daily; report swelling of ankles or persistent headache.",
     "एम्लोडिपिनले रक्तनली फराकिलो बनाएर रक्तचाप घटाउँछ। दैनिक एउटै समयमा लिनुहोस्; खुट्टा फोल्नु वा निरन्तर टाउको दुख्नु भए जानकारी दिनुहोस्।"),
    (r"(paracetamol|acetaminophen)", "rx-paracetamol", "Fever/pain medicine (Paracetamol)", "ज्वरो/पीडा औषधि (प्यारासिटामोल)",
     "Paracetamol reduces fever and pain at the correct dose. Never exceed the written maximum; avoid alcohol with it.",
     "प्यारासिटामोलले उचित खुराकमा ज्वरो र पीडा कम गर्छ। लेखिएको अधिकतम नाघ्नु हुँदैन; रक्सीसँग नलिनुहोस्।"),
    (r"(ferrous|iron)", "rx-iron", "Iron supplement", "आइरन सप्लिमेन्ट",
     "Iron replaces low stores and helps hemoglobin recover. Take with vitamin C (amla, citrus) and expect darker stools — that is normal.",
     "आइरनले कम भण्डारण पूरा गरी हिमोग्लोबिन बढाउँछ। भिटामिन सी (अमला, कागती) सँग लिनुहोस्; दिसा गाढा हुनु सामान्य कुरा हो।"),
    (r"(sos|as needed|if fever)", "rx-sos", "Medicine 'as needed' (SOS)", "आवश्यक परेमा मात्र (SOS)",
     "An SOS medicine is taken only when a symptom appears (e.g., fever), up to the written limit — not on a fixed schedule.",
     "SOS औषधि लक्षण आएमा मात्र (जस्तै ज्वरो) लेखिएको सीमाभित्र लिने — निश्चित समयतालिकामा होइन।"),
    (r"(normal study|normal in size)", "rx-normal", "Some findings reported as normal", "केही नतिजा सामान्य भएको",
     "Parts of your report were described as normal, which is reassuring. Keep the report for your records and future comparison.",
     "रिपोर्टका केही भाग सामान्य देखिएको छ — यो राहतको कुरा हो। रिपोर्ट भविष्यको तुलनाका लागि सुरक्षित राख्नुहोस्।"),
]


def _collect(text: str) -> List[Tuple[str, str, str, str]]:
    found = []
    seen = set()
    low = text.lower()
    for pattern, key, lab_en, lab_ne, plain_en, plain_ne in FINDING_RULES:
        if re.search(pattern, low) and key not in seen:
            seen.add(key)
            found.append((lab_en, lab_ne, plain_en, plain_ne))
    return found


GLOSSARY_HINTS = [
    "hemoglobin", "hba1c", "cholesterol", "creatinine", "fasting", "diagnosis",
    "dosage", "biopsy", "inflammation", "ultrasound", "x-ray", "systolic", "referral",
    "discharge", "antibiotic", "chronic", "acute", "benign", "malignant", "pulse",
    "bp", "hypertension", "diabetes", "anemia", "tsh",
]


def simplify(text: str, language: str) -> dict:
    lang = "ne" if language == "ne" else "en"
    findings_raw = _collect(text)
    findings = [
        {
            "label": f[0] if lang == "en" else f[1],
            "explanation": f[2] if lang == "en" else f[3],
        }
        for f in findings_raw
    ]

    glossary = []
    low = text.lower()
    for g in kb.glossary:
        if any(h in low for h in [g["term"].lower().split(" (")[0], g["ne"]]) or g["term"].lower() in low:
            glossary.append(
                {
                    "term": g["term"] if lang == "en" else f'{g["term"]} ({g["ne"]})',
                    "plain": g["plain_en"] if lang == "en" else g["plain_ne"],
                }
            )
        if len(glossary) >= 8:
            break

    n = len(findings)
    if lang == "en":
        summary = (
            f"We read this document and found {n} notable point{'s' if n != 1 else ''} explained below in plain language. "
            "Numbers outside a reference range are not automatically an illness — doctors interpret them with your full history. "
            "This document has NOT been altered and LIFECARE has not changed any treatment."
        )
        questions = [
            "What do these results mean for me in simple words?",
            "Do I need any repeat tests or follow-up visits?",
            "Do any of my medicines need review based on these results?",
            "What lifestyle changes would help most, in my case?",
            "Which warning signs mean I should come back sooner?",
        ]
    else:
        summary = (
            f"यो कागजात पढ्यौं र {n} वटा महत्त्वपूर्ण कुरा तल सरल भाषामा बुझाइएको छ। "
            "दायरा बाहिरको संख्या मात्रैले रोग हुँदैन — डाक्टरले पूरा इतिहाससँग मिलाएर बुझाउँछन्। "
            "यो कागजात परिवर्तन गरिएको छैन र LIFECARE ले कुनै उपचार परिवर्तन गरेको छैन।"
        )
        questions = [
            "यी नतिजाहरूको अर्थ मलाई सरल शब्दमा के हो?",
            "कुनै दोहोरो जाँच वा फलोअप चाहिन्छ?",
            "यी नतिजाका आधारमा मेरो औषधि समीक्षा गर्नुपर्छ?",
            "मेरो अवस्थामा सबैभन्दा उपयोगी जीवनशैली परिवर्तन के हो?",
            "कुन चेतावनी संकेतमा छिटो फेरि भेट्ने?",
        ]

    return {
        "summary": summary,
        "findings": findings,
        "glossary": glossary,
        "questions_for_doctor": questions,
    }
