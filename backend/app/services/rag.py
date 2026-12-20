"""RAG engine: retrieval over the verified LIFECARE knowledge base.

Demo mode (no LLM key): retrieval + structured composition with citations.
LLM mode: retrieval is still used for grounding; an OpenAI-compatible model
polishes the answer while staying inside retrieved evidence.
"""
import json
import math
import re
from collections import Counter
from typing import List, Optional

from ..config import KB_DIR

STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "am", "i", "me", "my",
    "you", "your", "he", "she", "it", "we", "they", "of", "in", "on", "at", "to", "for",
    "and", "or", "but", "if", "so", "do", "does", "did", "can", "could", "would", "should",
    "will", "shall", "may", "might", "must", "have", "has", "had", "not", "no", "yes",
    "what", "when", "where", "which", "who", "whom", "how", "why", "this", "that", "these",
    "those", "there", "here", "with", "from", "by", "as", "about", "into", "than", "then",
    "also", "just", "very", "please", "tell", "explain", "need", "want", "know", "hai",
    "cha", "chha", "ho", "k", "ka", "ke", "ki", "ko", "la", "ma", "le", "bata", "ra",
    # Devanagari function words (Nepali)
    "के", "हो", "छ", "यो", "त्यो", "मा", "ले", "को", "का", "की", "लाई", "नै", "पनि",
    "र", "रहेछ", "हुन्छ", "हुन्", "गर्छ", "गर्छन्", "भन्ने", "भए", "भएको", "भने",
    "भनेर", "हुन", "गर्न", "गर्ने", "गर्दा", "छन्", "छैन", "छैनन्", "आदि", "अझै",
    "सँग", "संग", "बाट", "भित्र", "माथि", "तल", "अनुसार", "जस्तै", "तथा", "वा",
    "कुनै", "कसै", "सबै", "हामी", "तपाईं", "मलाई", "उनी", "यस", "यसले", "यसको",
}

TOKEN_RE = re.compile(r"[a-zA-Z\u0900-\u097F]{2,}")


def tokenize(text: str) -> List[str]:
    return [t for t in TOKEN_RE.findall(text.lower()) if t not in STOPWORDS]


class KnowledgeBase:
    def __init__(self) -> None:
        with open(KB_DIR / "health_kb.json", encoding="utf-8") as f:
            self.entries = json.load(f)
        with open(KB_DIR / "glossary.json", encoding="utf-8") as f:
            self.glossary = json.load(f)
        with open(KB_DIR / "mythfacts.json", encoding="utf-8") as f:
            self.mythfacts = json.load(f)
        self._index()

    def _index(self) -> None:
        self.doc_tokens: List[Counter] = []
        df: Counter = Counter()
        for e in self.entries:
            text = " ".join(
                [
                    e["id"],
                    " ".join(e.get("tags", [])),
                    e["en"]["title"], e["en"]["answer"], e["en"].get("simple", ""),
                    e["ne"]["title"], e["ne"]["answer"], e["ne"].get("simple", ""),
                ]
            )
            tokens = tokenize(text)
            counts = Counter(tokens)
            self.doc_tokens.append(counts)
            df.update(counts.keys())
        n = len(self.entries)
        self.idf = {t: math.log((n + 1) / (df[t] + 1)) + 1.0 for t in df}

    def retrieve(self, query: str, modules: Optional[List[str]] = None, top_k: int = 3):
        q_tokens = tokenize(query)
        if not q_tokens:
            return []
        scored = []
        for i, counts in enumerate(self.doc_tokens):
            score = 0.0
            for t in q_tokens:
                if t in counts:
                    score += (1 + math.log(counts[t])) * self.idf.get(t, 1.0)
            e = self.entries[i]
            if modules:
                overlap = set(modules) & set(e.get("modules", []))
                if not overlap:
                    continue
                score += 1.5 * len(overlap)  # module relevance boost
            # phrase/substring boost for multi-word medical terms
            low_q = query.lower()
            for tag in e.get("tags", []):
                if len(tag) > 3 and tag.lower() in low_q:
                    score += 5.0
            if score > 0:
                scored.append((score, e))
        scored.sort(key=lambda x: x[0], reverse=True)
        return scored[:top_k]


kb = KnowledgeBase()

COMPLEXITY_PREFIX = {
    "elder": {
        "en": "Here is a simple explanation:\n\n",
        "ne": "यो सरल भाषामा बुझाउँछु:\n\n",
    },
    "youth": {
        "en": "Here is a clear, age-appropriate answer:\n\n",
        "ne": "यो स्पष्ट, उमेरअनुकूल उत्तर हो:\n\n",
    },
    "condition": {
        "en": "Here is an educational overview:\n\n",
        "ne": "यो शैक्षिक जानकारी हो:\n\n",
    },
    "general": {
        "en": "",
        "ne": "",
    },
}


def compose_answer(question: str, language: str, module: str) -> dict:
    modules = [module] if module in {"youth", "elder", "condition"} else None
    hits = kb.retrieve(question, modules=modules, top_k=3)
    if not hits:
        hits = kb.retrieve(question, modules=None, top_k=3)

    lang = "ne" if language == "ne" else "en"
    if not hits:
        fallback = {
            "en": "I could not find this in my verified knowledge base, so I will not guess. Please ask a healthcare professional for this question. You can also browse the health topics in your dashboard, or call the Health Emergency Operation Centre at 1115 for guidance on where to seek care in Nepal.",
            "ne": "यो प्रश्न मेरो प्रमाणित ज्ञान आधारमा भेटिएन, त्यसैले म अनुमान गर्दिनँ। कृपया यो प्रश्न स्वास्थ्यकर्मीसँग सोध्नुहोस्। तपाईं ड्यासबोर्डमा स्वास्थ्य विषयहरू हेर्न सक्नुहुन्छ, वा नेपालमा कहाँ उपचार लिने जानकारीका लागि १११५ (स्वास्थ्य आपत्कालीन सञ्चालन केन्द्र) मा कल गर्न सक्नुहुन्छ।",
        }[lang]
        return {"answer": fallback, "sources": [], "related": []}

    best = hits[0][1]
    prefix = COMPLEXITY_PREFIX.get(module, COMPLEXITY_PREFIX["general"])[lang]
    body = best[lang]["simple"] if module == "elder" and best[lang].get("simple") else best[lang]["answer"]
    if module == "elder" and best[lang].get("simple"):
        body = best[lang]["answer"]  # give full but simple-prefixed answer for elders

    parts = [prefix + f"**{best[lang]['title']}**\n\n{body}"]

    related = []
    for _, e in hits[1:]:
        related.append(e[lang]["title"])
    if related:
        rel_line = {"en": "\n\n**Related information:** ", "ne": "\n\n**सम्बन्धित जानकारी:** "}[lang] + " · ".join(related)
        parts.append(rel_line)

    sources = [
        {
            "title": e[lang]["title"],
            "source": e["source"]["name"],
            "url": e["source"]["url"],
            "score": round(float(score), 2),
        }
        for score, e in hits
    ]
    return {"answer": "".join(parts), "sources": sources, "related": related}


def glossary_lookup(term: str, language: str) -> Optional[dict]:
    t = term.strip().lower()
    for g in kb.glossary:
        if t in g["term"].lower() or t == g["ne"] or t in g["ne"]:
            return g
    return None


def topic_list(module: str, language: str) -> List[dict]:
    out = []
    for e in kb.entries:
        if module in e.get("modules", []) or module == "general":
            lang = "ne" if language == "ne" else "en"
            out.append(
                {
                    "id": e["id"],
                    "title": e[lang]["title"],
                    "summary": e[lang].get("simple", e[lang]["answer"][:160] + "…"),
                    "answer": e[lang]["answer"],
                    "source": e["source"],
                }
            )
    return out


def myth_fact_list(language: str) -> List[dict]:
    lang = "ne" if language == "ne" else "en"
    return [
        {
            "id": m["id"],
            "claim": m["claim"],
            "truth": m["truth_en"] if lang == "en" else m["truth_ne"],
            "verdict": m["verdict"],
            "source": m["source"],
        }
        for m in kb.mythfacts
    ]
