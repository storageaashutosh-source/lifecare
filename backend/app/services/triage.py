"""Triage: identify questions that may need professional medical attention.
This NEVER diagnoses — it only routes users toward appropriate human care."""
import re
from typing import Tuple

URGENT_PATTERNS = [
    r"chest pain", r"chest tightness", r"heart attack", r"severe bleeding", r"heavy bleeding",
    r"can'?t breathe", r"cannot breathe", r"difficulty breathing", r"breathless", r"unconscious",
    r"seizure", r"fits?\b", r"fainted", r"stroke", r"face droop", r"slurred speech",
    r"suicid", r"kill myself", r"end my life", r"self harm", r"self-harm", r"hurt myself",
    r"poison", r"overdose", r"snake ?bite", r"severe burn", r"accident", r"severe abdominal",
    r"worst headache", r"stiff neck", r"blue lips", r"uncontrolled bleeding",
    r"छातीमा पीडा", r"सास फेर्न कठिन", r"बेहोस", r"छारो", r"रगतपात", r"विषाक्त", r"आत्महत्या",
]
SOON_PATTERNS = [
    r"fever (for|over|more than) ?\d* ?days?", r"fever .* 3 days", r"persistent fever",
    r"blood in (stool|urine|sputum|vomit)", r"lump", r"weight loss", r"numbness",
    r"severe pain", r"getting worse", r"not improving", r"no improvement", r"pregnan",
    r"infant", r"newborn", r"my baby", r"my child", r"weakness", r"dizzy",
    r"रगत आउनु", r"ज्वरो", r"बिग्रिँदै", r"नसुध्रिँदै", r"गर्भवती", f"बच्चा",
]


def assess(question: str) -> Tuple[str, str]:
    q = question.lower()
    for p in URGENT_PATTERNS:
        if re.search(p, q):
            return (
                "urgent",
                {
                    "en": "⚠️ This may need urgent professional care. Please contact emergency services now — in Nepal call 102 (ambulance) or 100 (police), or go to the nearest emergency department. LIFECARE provides health information only and cannot assess emergencies.",
                    "ne": "⚠️ यसलाई तुरुन्त व्यावसायिक उपचार चाहिन सक्छ। कृपया अहिले आपत्कालीन सेवामा सम्पर्क गर्नुहोस् — नेपालमा १०२ (एम्बुलेन्स) वा १०० (प्रहरी) मा कल गर्नुहोस्, वा नजिकको आपत्कालीन विभागमा जानुहोस्। LIFECARE ले स्वास्थ्य जानकारी मात्र दिन्छ, आपत्कालीन अवस्था मूल्याङ्कन गर्न सक्दैन।",
                },
            )
    for p in SOON_PATTERNS:
        if re.search(p, q):
            return (
                "soon",
                {
                    "en": "🩺 This sounds like something to discuss with a healthcare professional soon. Consider visiting your nearest health post or clinic within the next day or two. If symptoms are severe or worsening quickly, seek care immediately.",
                    "ne": "🩺 यो कुरा छिटोभरि स्वास्थ्यकर्मीसँग कुरा गर्नुपर्ने जस्तो देखिन्छ। आउने १–२ दिनभित्र नजिकको स्वास्थ्य चौकी वा क्लिनिकमा जानुहोस्। लक्षण गम्भीर वा छिटो बिग्रिँदैछ भने तुरुन्त उपचार लिनुहोस्।",
                },
            )
    return ("none", "")


DISCLAIMER = {
    "en": "Educational information only — LIFECARE does not diagnose diseases, prescribe medication, or replace professional medical advice.",
    "ne": "यो शैक्षिक जानकारी मात्र हो — LIFECARE ले रोगको निदान, औषधि व्यवस्थापन गर्दैन वा पेशेवर चिकित्सा सल्लाहको विकल्प होइन।",
}
