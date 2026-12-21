# Aashraya — Intelligent, Inclusive & Accessible Healthcare Support

**AI-assisted healthcare information & literacy platform for Nepal** — built for hackathon demonstration.

> ⚕️ **Responsible-AI notice:** Aashraya provides *educational information only*. It never diagnoses,
> prescribes or changes treatment, always cites its sources, and routes urgent questions to real
> professional care with Nepal's verified emergency numbers.

---

## What it does

Four specialized modules adapt language, content and tools to different audiences:

| Module | Audience | Highlights |
|---|---|---|
| 🌱 **YouthCare** | Adolescents | Age-appropriate health education, myth-vs-fact quiz, **anonymous** Q&A (never linked to profile), consent & relationships content, help hotlines |
| 🌿 **ElderCare** | Elderly citizens | **Voice assistant** (Web Speech API, Nepali + English), medical-term explainer, large fonts & buttons, simplified report summaries |
| 🩺 **ConditionCare** | Chronic conditions | Medical timeline, report storage, prescription & care-plan reminders, "questions for your doctor" generator, condition education |
| 🌿 **GeneralCare** | Everyone | Prevention, nutrition and movement, mental wellbeing, symptom navigation, vaccines and check-ups, first-aid readiness, learning rewards |

Cross-cutting: **Learning rewards** (server-authoritative one-time points, levels, badges and history for educational topics), **AI Health Information Assistant** (RAG with citations + urgency triage), **Medical
Document Management** (upload → extract → plain-language explanation in **Nepali & English**),
**Healthcare Resource Directory** (verified Nepal helplines + clearly-labelled sample facilities),
**Profile & Privacy** (language, accessibility, permission-based caregiver access).

## Quick start

```bash
# 1. Backend (Python 3.11+)
cd backend
pip install -r requirements.txt
python seed.py                       # demo accounts + sample data
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 2. Frontend (Node 18+)
cd frontend
npm install
npm run dev                          # http://localhost:5173 (proxies /api → :8000)
```

### Demo accounts (password `demo1234`)

| Email | Module | Notes |
|---|---|---|
| `youth@demo.lifecare` | YouthCare | English |
| `elder@demo.lifecare` | ElderCare | Nepali, large fonts, voice enabled |
| `care@demo.lifecare` | ConditionCare | 3 SAMPLE documents preloaded + caregiver consent demo |

All demo data is **clearly labelled SAMPLE data** — no real patient information anywhere.

## Deploy to Vercel (production)

This repository includes a Vercel Python Function for the FastAPI API and a Vite static build for the React frontend. The deployed frontend calls the API on the same origin, so the local-only Vite proxy is not needed in production.

### 1. Create a hosted PostgreSQL database

Create a project in [Supabase](https://supabase.com/) (or another managed PostgreSQL provider). In Supabase, open **Project Settings → Database → Connection string → URI** and copy the Transaction Pooler connection string. Convert the scheme to `postgresql+psycopg://` if it is not already. Keep the password private.

The app creates its SQLAlchemy tables on startup. The old checked-in `backend/lifecare.db` SQLite file is only for local development; its contents are not automatically migrated to the hosted database. Demo users can be recreated by running the seed script against a database you control, or you can register fresh accounts through the deployed signup page.

### 2. Import the GitHub repository into Vercel

1. Open [Vercel](https://vercel.com/new) and import `storageaashutosh-source/lifecare`.
2. Keep the repository root as the project root. The committed `vercel.json` builds `frontend/` and routes `/api/*` to the FastAPI function.
3. Add these **Production** environment variables in Vercel (also add Preview if you want preview deployments to work):
   - `LIFECARE_DATABASE_URL`: your hosted PostgreSQL URI, using `postgresql+psycopg://`.
   - `LIFECARE_SECRET_KEY`: a unique random secret, at least 32 characters. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
   - Optional: `LIFECARE_LLM_API_KEY`, `LIFECARE_LLM_BASE_URL`, and `LIFECARE_LLM_MODEL` for the optional LLM polish. The built-in knowledge-base assistant works without them.
4. Deploy. After deployment, visit `https://YOUR-DOMAIN/api/health`; a healthy deployment returns JSON with `"status": "ok"`.
5. Test signup, login, profile, reminders, and document upload with a new account. Do not use real patient records until you have completed a privacy/security review and confirmed the hosting, retention, access-control, and regulatory requirements for the data you intend to store.

### 3. Important production notes

- Production startup intentionally fails if Vercel does not have a hosted PostgreSQL URL and a strong `LIFECARE_SECRET_KEY`. Do not deploy with the local SQLite fallback or demo signing key.
- Password hashes now use a per-account random salt. Existing local demo hashes remain verifiable for compatibility, but the local SQLite file is not automatically copied to Supabase.
- Demo-account shortcuts are hidden in production by default. They remain available locally; set `VITE_ENABLE_DEMO_ACCOUNTS=true` only for a deliberately isolated demo deployment.
- Vercel serverless filesystems are ephemeral. This app stores extracted document text and metadata in the database; it does not provide durable binary file storage. Add private object storage before introducing persistent original-file retention.
- This is a deployment foundation, not a security certification. Add rate limiting, email verification/password reset, database backups, monitoring, and a privacy review before handling real health data.


## GeneralCare and rewards

GeneralCare is the inclusive fourth module for people who do not need a youth-, elder- or chronic-condition-specific experience. It includes six bilingual learning areas: prevention, nutrition and movement, mental wellbeing, symptoms and care navigation, vaccines and routine check-ups, and first-aid/emergency readiness.

The rewards ledger awards 10 points once per user for each of those six educational activities. The server validates the activity key and enforces a unique user/activity constraint. Levels and badges are derived from earned points; the UI shows progress and recent history. Points are educational engagement only: they have no cash value and do not reward medication changes, clinical outcomes, or risky behaviour.

## Supabase project foundation

The Supabase project has the following database foundation applied:
- Supabase Auth user-to-Aashraya profile trigger and identity mapping.
- RLS-enabled profiles, chat messages, documents, reminders and reward events.
- Private `lifecare-documents` Storage bucket with per-user UUID path policies.
- Realtime publication enabled for reminders.
- Authenticated `lifecare-account-summary` Edge Function (JWT verification enabled), which returns the signed-in account's basic profile/preferences.

Migration files are in `supabase/migrations/`; the Edge Function source is in `supabase/functions/lifecare-account-summary/index.ts`.

**Integration status:** the existing FastAPI app still uses its legacy HMAC bearer-token auth and SQLAlchemy models. The Supabase schema/Edge Function are deployed, but the React/FastAPI login, database access, document uploads and reminders have not yet been switched over to Supabase Auth/Data API/Storage/Realtime. Do not point `LIFECARE_DATABASE_URL` at the new Supabase schema yet: the current SQLAlchemy auth model is not compatible with it. The existing FastAPI deployment requires a separate compatible PostgreSQL database until that integration is completed. Existing local SQLite users are not migrated automatically.

## Architecture

```
frontend/                     React 18 + Vite + Tailwind CSS + Lucide icons
  src/pages/                  Landing, Auth, Onboarding, Dashboard, 4 module pages,
                              Assistant, Documents, Directory, Profile
  src/context/                AuthContext (session), AppContext (language & accessibility)
  src/lib/                    api.js (fetch client), i18n.js (EN/NE dictionary)

backend/                      FastAPI + SQLAlchemy (SQLite default, Postgres-ready)
  app/routers/                auth, profile, assistant, documents, reminders, content, dashboard, rewards
  app/services/
    rag.py                    Retrieval engine over verified KB (TF-IDF + tag boosts,
                              module-aware, EN/NE) + answer composition with citations
    triage.py                 Red-flag routing (urgent / soon) → emergency guidance
    simplify.py               Report → plain-language findings, glossary, doctor questions
    ocr.py                    Real text extraction (pypdf for digital PDFs, .txt files);
                              clearly-labelled DEMO OCR for images (no tesseract in sandbox);
                              auto-upgrades to real OCR if pytesseract is installed
    kb/                       health_kb.json (40+ entries), glossary.json (EN/NE terms),
                              mythfacts.json, directory.json, samples.json
  seed.py                     Demo accounts, sample reminders & documents
```

### AI implementation (RAG)

1. **Retrieve** — the question is tokenized (EN + Devanagari stopword handling) and scored against
   the verified knowledge base; module selection boosts relevant entries.
2. **Compose** — the top entry is answered at the module's complexity level (e.g. ElderCare gets a
   "simple explanation" framing), with related topics and **source citations** (WHO, Nepal MoHP,
   UNICEF, FPAN…).
3. **Triage** — every question is screened for red-flag patterns; urgent questions get a banner
   with Nepal emergency numbers (Ambulance 102, Police 100, Health advice 1115, Mental health 1166).
4. **Optional LLM mode** — set `LIFECARE_LLM_API_KEY` (+ `LIFECARE_LLM_MODEL`) to polish answers
   with an OpenAI-compatible model *grounded in the same retrieval*; without a key the platform runs
   in clearly-labelled **Demo AI mode** on the built-in RAG engine. It never invents facts: if
   retrieval finds nothing, it says so and refers to a professional.

### Verified sources

WHO fact sheets & topic pages, Nepal Ministry of Health and Population (MoHP), Health Emergency
Operation Centre (HEOC), UNICEF, Family Planning Association of Nepal (FPAN). Every answer shows
its sources; emergency routing uses **verified national helplines** (100 / 101 / 102 / 103 / 1098 /
1115 / 1145 / 1166 / 1234). Facility listings are **explicitly marked SAMPLE demo data**.

## Security & responsible AI (as implemented)

- PBKDF2 password hashing + HMAC-signed expiring tokens; per-user data isolation on every query
- Youth **anonymous mode**: questions are answered but *not stored* on any profile
- **Caregiver access is permission-based** and revocable (explicit consent flag)
- Disclaimers on every module, the assistant, and document explanations ("no treatment is altered")
- No real patient data in demonstrations; sample documents are watermarked in text
- Uploads: type allowlist + 10 MB cap; documents deletable by owner
- The AI assistant is hard-constrained: knowledge-base answers only, professional referral on
  red flags, explicit "educational information only" framing

## MVP checklist (all implemented)

- [x] Fully functional landing page (problem statement, 3 modules, responsible-AI story)
- [x] Authentication + onboarding (language, module, accessibility: font scale, high contrast,
      large buttons, voice)
- [x] Working YouthCare educational interface (topics, myth-vs-fact quiz, anonymous Q&A, help)
- [x] AI health assistant on verified sources with citations + urgency triage (EN/NE)
- [x] Medical report upload + extraction (real PDF/text extraction; labelled OCR demo for images)
- [x] Simplified report explanations in **Nepali and English** (findings, glossary, questions)
- [x] Appointment / medication / follow-up reminder interface (per module)

## API surface (selected)

| Method & path | Purpose |
|---|---|
| `POST /api/auth/signup` `POST /api/auth/login` `GET /api/auth/me` | Auth |
| `GET/PUT /api/profile` | Language, module, accessibility, caregiver consent |
| `POST /api/assistant/ask` `GET /api/assistant/history` | RAG assistant (bilingual, triage) |
| `POST /api/documents/upload` `GET /api/documents/{id}/simplified` | Upload + plain-language explain |
| `POST /api/documents/sample/{id}` `GET /api/documents/samples` | Clearly-labelled demo documents |
| `GET/POST /api/reminders` `POST /api/reminders/{id}/toggle` | Reminders |
| `GET /api/content/topics|mythfacts|glossary|directory` | Educational content & directory |
| `GET /api/dashboard/summary` | Personalized dashboard data |
| `GET /api/rewards` `POST /api/rewards/{action_key}` | Personal points, badges, levels and history |
| `GET /api/health` | Status + demo-mode notice |

## Environment variables (optional)

| Variable | Default | Meaning |
|---|---|---|
| `LIFECARE_DATABASE_URL` | SQLite file | Any SQLAlchemy URL (Postgres-ready) |
| `LIFECARE_SECRET_KEY` | demo key | Token signing key — change in production |
| `LIFECARE_LLM_API_KEY` | *(empty)* | Enables LLM-polished answers; empty = Demo AI mode |
| `LIFECARE_LLM_BASE_URL` / `LIFECARE_LLM_MODEL` | OpenAI-compatible defaults | LLM endpoint |

---

*Built to demonstrate how technology can reduce healthcare information inequality and make health
information more accessible to underserved population groups in Nepal.*
