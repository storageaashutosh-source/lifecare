import { Link } from 'react-router-dom'
import {
  ArrowRight, BookOpenCheck, BrainCircuit, CheckCircle2, Database, FileText,
  Globe2, HeartHandshake, Languages, Lock, MessageCircleQuestion, Mic,
  ScanLine, ShieldCheck, Sparkles, Stethoscope, Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card, Disclaimer, ModuleCard, PrivacyPill, SectionTitle } from '../components/UI'

function HeroArt() {
  return (
    <svg viewBox="0 0 520 420" fill="none" className="w-full h-auto" aria-hidden="true">
      <defs>
        <linearGradient id="ha1" x1="60" y1="40" x2="460" y2="380" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e0f4f1" />
          <stop offset="1" stopColor="#dbeafe" />
        </linearGradient>
        <linearGradient id="ha2" x1="140" y1="120" x2="380" y2="320" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0d8483" />
          <stop offset="1" stopColor="#3286f5" />
        </linearGradient>
      </defs>
      <rect x="16" y="16" width="488" height="388" rx="36" fill="url(#ha1)" />
      <circle cx="120" cy="96" r="30" fill="#fff" fillOpacity="0.7" />
      <circle cx="420" cy="330" r="42" fill="#fff" fillOpacity="0.55" />
      <path d="M60 330c40-26 66-26 106 0s66 26 106 0 66-26 106 0 46 20 82 6" stroke="#0d8483" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="130" y="90" width="260" height="230" rx="22" fill="#fff" stroke="#c9e8e4" strokeWidth="2" />
      <rect x="152" y="112" width="120" height="14" rx="7" fill="#0d8483" fillOpacity="0.85" />
      <rect x="152" y="138" width="216" height="10" rx="5" fill="#94a3b8" fillOpacity="0.35" />
      <rect x="152" y="156" width="180" height="10" rx="5" fill="#94a3b8" fillOpacity="0.25" />
      <rect x="152" y="188" width="100" height="76" rx="14" fill="#eefbf9" stroke="#a4ebe4" />
      <path d="M172 232l14-18 12 10 16-24 14 32" stroke="#0d8483" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="268" y="188" width="100" height="76" rx="14" fill="#eef6ff" stroke="#bcdeff" />
      <circle cx="302" cy="218" r="12" fill="#3286f5" fillOpacity="0.8" />
      <path d="M318 240c2-12 12-18 22-16 8 2 12 10 10 18" stroke="#3286f5" strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="152" y="280" width="216" height="18" rx="9" fill="url(#ha2)" />
      <g transform="translate(382 120)">
        <circle cx="0" cy="0" r="36" fill="#fff" stroke="#a4ebe4" strokeWidth="2" />
        <path d="M-14 2c0-10 8-18 14-18s14 8 14 18c0 12-14 22-14 22S-14 14-14 2z" fill="#ef4444" fillOpacity="0.85" />
        <path d="M-8 0h5l2-5 4 10 2-5h7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <g transform="translate(112 300)">
        <circle cx="0" cy="0" r="30" fill="#fff" stroke="#bcdeff" strokeWidth="2" />
        <path d="M-10 8c0-8 4-14 10-14s10 6 10 14" stroke="#3286f5" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <circle cx="0" cy="-8" r="7" fill="#3286f5" fillOpacity="0.85" />
      </g>
    </svg>
  )
}

const FEATURES = [
  { icon: Database, key: 'land.verified', descKey: 'land.verifiedDesc' },
  { icon: Languages, key: 'land.twoLang', descKey: 'land.twoLangDesc' },
  { icon: Lock, key: 'land.privacy', descKey: 'land.privacyDesc' },
  { icon: HeartHandshake, key: 'land.care', descKey: 'land.careDesc' },
]

export default function Landing() {
  const { t, language } = useApp()
  const L = (en, ne) => (language === 'ne' ? ne : en)

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <section className="hero-grid relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="text-white fade-up">
              <div className="pill bg-white/15 text-white border border-white/25 backdrop-blur">
                <Sparkles size={13} /> {t('land.badge')}
              </div>
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.08] tracking-tight">
                {t('land.heroTitle1')}
                <span className="block text-white/95">{t('land.heroTitle2')}</span>
              </h1>
              <p className="mt-5 text-white/85 text-lg leading-relaxed max-w-xl">
                {t('land.heroSub')}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/auth" className="btn-xl bg-white text-brand-700 hover:bg-slate-100 shadow-lift">
                  {t('land.startJourney')} <ArrowRight size={18} />
                </Link>
                <a href="#modules" className="btn-xl bg-white/20 text-white border border-white/45 hover:bg-white/30">
                  {t('land.exploreModules')}
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                <span className="pill bg-white/15 text-white border border-white/20"><Globe2 size={13} /> WHO</span>
                <span className="pill bg-white/15 text-white border border-white/20"><ShieldCheck size={13} /> MoHP Nepal</span>
                <span className="pill bg-white/15 text-white border border-white/20"><Users size={13} /> UNICEF</span>
                <span className="pill bg-white/15 text-white border border-white/20"><Stethoscope size={13} /> FPAN</span>
              </div>
            </div>
            <div className="fade-up" style={{ animationDelay: '0.12s' }}>
              <HeroArt />
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-50 to-transparent" />
      </section>

      {/* ---------- PROBLEM ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <SectionTitle
          center
          eyebrow={L('The challenge', 'चुनौती')}
          title={t('land.problem')}
          sub={t('land.problemSub')}
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { icon: Users, t: t('land.needYouth'), d: t('land.needYouthDesc'), c: 'sky2' },
            { icon: HeartHandshake, t: t('land.needElder'), d: t('land.needElderDesc'), c: 'brand' },
            { icon: FileText, t: t('land.needChronic'), d: t('land.needChronicDesc'), c: 'violet' },
          ].map((x, i) => (
            <Card key={i} className="p-6 hover:shadow-lift transition-shadow fade-up" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className={`inline-flex rounded-2xl p-3 bg-${x.c}-50 text-${x.c}-600`}>
                <x.icon size={22} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{x.t}</h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">{x.d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------- MODULES ---------- */}
      <section id="modules" className="bg-white py-16 border-y border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            center
            eyebrow={L('Three specialized modules', 'तीन विशेष मोड्युल')}
            title={L('Support designed for every stage of life', 'जीवनको हरेक चरणका लागि सहयोग')}
            sub={L(
              'Generic health apps miss the details. Each Aashraya module adapts language, content and tools to the people it serves.',
              'सामान्य स्वास्थ्य एपले विस्तृत कुरा छुटाउँछ। प्रत्येक Aashraya मोड्युलले भाषा, सामग्री र उपकरण प्रयोगकर्ताअनुसार मिलाउँछ।'
            )}
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <ModuleCard module="youth" title={t('mod.youth')} desc={t('mod.youth.desc')}>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {[
                  L('Puberty & menstrual health education', 'किशोरावस्था र मासिक स्वास्थ्य शिक्षा'),
                  L('Consent, boundaries & healthy relationships', 'सहमति, सीमा र स्वस्थ सम्बन्ध'),
                  L('Anonymous questions in private mode', 'गोप्य मोडमा निजी प्रश्न'),
                  L('Myth-versus-fact learning system', 'भ्रम र तथ्य सिकाइ प्रणाली'),
                ].map((f, i) => (
                  <li key={i} className="flex gap-2"><CheckCircle2 size={16} className="mod-text shrink-0 mt-0.5" /> {f}</li>
                ))}
              </ul>
              <Link to="/auth" className="mod-btn mt-5 inline-flex items-center gap-2">
                {L('Explore YouthCare', 'युथकेयर हेर्नुहोस्')} <ArrowRight size={16} />
              </Link>
            </ModuleCard>

            <ModuleCard module="elder" title={t('mod.elder')} desc={t('mod.elder.desc')}>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {[
                  L('Voice-based AI assistant (Nepali & English)', 'आवाजमा आधारित एआई सहायक (नेपाली/अंग्रेजी)'),
                  L('Simple explanations of medical terms', 'चिकित्सा शब्दको सरल व्याख्या'),
                  L('Report upload & plain-language summaries', 'रिपोर्ट अपलोड र सरल सारांश'),
                  L('Large fonts and accessible navigation', 'ठूला अक्षर र सहज नेभिगेसन'),
                ].map((f, i) => (
                  <li key={i} className="flex gap-2"><CheckCircle2 size={16} className="mod-text shrink-0 mt-0.5" /> {f}</li>
                ))}
              </ul>
              <Link to="/auth" className="mod-btn mt-5 inline-flex items-center gap-2">
                {L('Explore ElderCare', 'एल्डरकेयर हेर्नुहोस्')} <ArrowRight size={16} />
              </Link>
            </ModuleCard>

            <ModuleCard module="condition" title={t('mod.condition')} desc={t('mod.condition.desc')}>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {[
                  L('Personal medical history & report storage', 'व्यक्तिगत स्वास्थ्य इतिहास र रिपोर्ट भण्डारण'),
                  L('Prescription & care-plan reminders', 'पर्ची र केयर प्लान रिमाइन्डर'),
                  L('Chronological record organization', 'कालानुक्रमिक अभिलेख व्यवस्थापन'),
                  L('Questions to ask your doctor', 'डाक्टरसँग सोध्ने प्रश्नहरू'),
                ].map((f, i) => (
                  <li key={i} className="flex gap-2"><CheckCircle2 size={16} className="mod-text shrink-0 mt-0.5" /> {f}</li>
                ))}
              </ul>
              <Link to="/auth" className="mod-btn mt-5 inline-flex items-center gap-2">
                {L('Explore ConditionCare', 'कन्डिसनकेयर हेर्नुहोस्')} <ArrowRight size={16} />
              </Link>
            </ModuleCard>
          </div>
        </div>
      </section>

      {/* ---------- WHY / TECH ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <SectionTitle
              eyebrow={L('Responsible AI', 'जिम्मेवार एआई')}
              title={t('land.why')}
              sub={L(
                'Aashraya uses Retrieval-Augmented Generation: every answer is retrieved from a verified healthcare knowledge base first, then explained at the right complexity level — with citations.',
                'Aashraya ले Retrieval-Augmented Generation प्रयोग गर्छ: हरेक उत्तर पहिले प्रमाणित स्वास्थ्य ज्ञान आधारबाट लिइन्छ, त्यसपछि उचित स्तरमा व्याख्या गरिन्छ — स्रोतसहित।'
              )}
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {FEATURES.map((f, i) => (
                <Card key={i} className="p-5">
                  <f.icon size={20} className="text-brand-600" />
                  <div className="mt-3 font-bold text-slate-900">{t(f.key)}</div>
                  <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{t(f.descKey)}</p>
                </Card>
              ))}
            </div>
          </div>

          <Card className="p-7">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <BrainCircuit size={18} className="text-brand-600" />
              {L('How an answer is built', 'उत्तर कसरी बन्छ')}
            </div>
            <div className="mt-5 space-y-4">
              {[
                { icon: MessageCircleQuestion, t: L('1 · You ask in Nepali or English', '१ · तपाईं नेपाली वा अंग्रेजीमा सोध्नुहुन्छ'), d: L('Voice or text, in any module.', 'कुनै पनि मोड्युलमा, आवाज वा पाठ।') },
                { icon: Database, t: L('2 · Verified knowledge retrieval', '२ · प्रमाणित ज्ञान खोज'), d: L('WHO, MoHP Nepal and recognized institutions — no invented facts.', 'WHO, नेपाल स्वास्थ्य मन्त्रालय र मान्यताप्राप्त संस्था — कुनै कल्पित तथ्य होइन।') },
                { icon: BookOpenCheck, t: L('3 · Plain-language answer + citations', '३ · सरल उत्तर + स्रोत'), d: L('Complexity adapts to the selected module.', 'जटिलता रोजिएको मोड्युलअनुसार।') },
                { icon: Stethoscope, t: L('4 · Professional referral when needed', '४ · आवश्यकमा पेशेवर रेफरल'), d: L('Red-flag questions are routed to real care, with Nepal emergency numbers.', 'खतराका प्रश्न वास्तविक हेरचापतर्फ निर्देशित हुन्छन्, नेपालका आपत्कालीन नम्बरसहित।') },
              ].map((s, i) => (
                <div key={i} className="flex gap-3.5">
                  <div className="rounded-xl bg-brand-50 text-brand-700 p-2.5 h-fit">
                    <s.icon size={17} />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">{s.t}</div>
                    <div className="text-sm text-slate-500 mt-0.5">{s.d}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-center">
                <Mic size={18} className="mx-auto text-sky2-600" />
                <div className="mt-1.5 text-xs font-semibold text-slate-700">{L('Voice assistance', 'आवाज सहायता')}</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-center">
                <ScanLine size={18} className="mx-auto text-brand-600" />
                <div className="mt-1.5 text-xs font-semibold text-slate-700">{L('Report OCR & summaries', 'रिपोर्ट OCR र सारांश')}</div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="hero-grid rounded-3xl p-10 sm:p-14 text-center text-white relative overflow-hidden">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{t('land.cta')}</h2>
          <p className="mt-4 text-white/85 max-w-xl mx-auto">{t('land.ctaSub')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/auth" className="btn-xl bg-white text-brand-700 hover:bg-slate-100 shadow-lift">
              {t('nav.getStarted')} <ArrowRight size={18} />
            </Link>
            <Link to="/directory" className="btn-xl bg-white/10 border border-white/30 text-white hover:bg-white/20">
              {t('nav.directory')}
            </Link>
          </div>
          <div className="mt-8 flex justify-center"><PrivacyPill /></div>
        </div>
        <Disclaimer className="mt-8" />
      </section>
    </div>
  )
}
