"""Educational content: topics, myth-vs-fact, glossary, healthcare directory."""
import json

from fastapi import APIRouter, Depends, HTTPException, Query

from .. import auth, models
from ..config import KB_DIR
from ..services.rag import kb, topic_list

router = APIRouter(prefix="/api/content", tags=["content"])


@router.get("/topics")
def topics(module: str = Query("general"), language: str = Query("en")):
    return topic_list(module, language)


@router.get("/mythfacts")
def mythfacts(language: str = Query("en")):
    lang = "ne" if language == "ne" else "en"
    out = []
    for m in kb.mythfacts:
        out.append(
            {
                "id": m["id"],
                "claim": m["claim"],
                "truth": m["truth_en"] if lang == "en" else m["truth_ne"],
                "verdict": m["verdict"],
                "source": m["source"],
            }
        )
    return out


@router.get("/glossary")
def glossary(language: str = Query("en"), q: str = Query("")):
    results = []
    ql = q.strip().lower()
    for g in kb.glossary:
        if not ql or ql in g["term"].lower() or ql in g["ne"]:
            results.append(
                {
                    "term": g["term"],
                    "ne": g["ne"],
                    "plain": g["plain_en"] if language != "ne" else g["plain_ne"],
                }
            )
    return results[:40]


@router.get("/directory")
def directory(category: str = Query(""), district: str = Query("")):
    with open(KB_DIR / "directory.json", encoding="utf-8") as f:
        data = json.load(f)
    facilities = data["facilities"]
    if category:
        facilities = [f for f in facilities if f["category"] == category]
    if district:
        facilities = [f for f in facilities if district.lower() in f["district"].lower()]
    return {
        "note": data["note"],
        "hotlines": data["hotlines"],
        "facilities": facilities,
        "services_real": data["services_real"],
        "categories": sorted({f["category"] for f in data["facilities"]}),
        "districts": sorted({f["district"] for f in data["facilities"]}),
    }
