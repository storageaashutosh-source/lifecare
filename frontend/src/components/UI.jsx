import { AlertTriangle, BadgeCheck, BookOpen, Info, Languages, ShieldCheck, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'

export function formatRich(text = '') {
  // renders **bold** segments; keeps everything else as plain text
  return String(text).split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}

export function Card({ className = '', children, ...rest }) {
  return (
    <div className={`card ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function SectionTitle({ eyebrow, title, sub, center = false }) {
  return (
    <div className={`max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && (
        <div className="pill bg-brand-50 text-brand-700 mb-3 inline-flex">
          <Sparkles size={13} /> {eyebrow}
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">{title}</h2>
      {sub && <p className="mt-3 text-slate-500 leading-relaxed">{sub}</p>}
    </div>
  )
}

export function Disclaimer({ className = '' }) {
  const { language } = useApp()
  return (
    <div className={`rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex gap-2.5 ${className}`}>
      <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
      <p className="text-xs text-slate-500 leading-relaxed">
        {language === 'ne'
          ? 'शैक्षिक जानकारी मात्र — यो निदान वा चिकित्सा सल्लाह होइन। LIFECARE ले उपचार परिवर्तन गर्दैन।'
          : 'Educational information only — this is not a diagnosis or medical advice. LIFECARE never changes treatment.'}
      </p>
    </div>
  )
}

export function DemoBadge({ mode }) {
  const { language } = useApp()
  const labels = {
    'sample': language === 'ne' ? 'नमुना डाटा' : 'SAMPLE DATA',
    'ocr-demo': language === 'ne' ? 'OCR डेमो मोड' : 'OCR DEMO MODE',
    'demo-ai': language === 'ne' ? 'डेमो एआई' : 'DEMO AI',
  }
  return (
    <span className="pill bg-amber-100 text-amber-800 border border-amber-200">
      <BadgeCheck size={12} /> {labels[mode] || mode}
    </span>
  )
}

export function TriageBanner({ level, message }) {
  if (!level || level === 'none') return null
  const urgent = level === 'urgent'
  return (
    <div
      className={`rounded-2xl border p-4 flex gap-3 ${
        urgent ? 'bg-red-50 border-red-200 text-red-800' : 'bg-amber-50 border-amber-200 text-amber-800'
      }`}
    >
      <AlertTriangle className="shrink-0 mt-0.5" size={18} />
      <p className="text-sm leading-relaxed font-medium">{message}</p>
    </div>
  )
}

export function SourceList({ sources }) {
  const { language } = useApp()
  if (!sources?.length) return null
  return (
    <div className="mt-3">
      <div className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
        <BookOpen size={13} /> {language === 'ne' ? 'स्रोतहरू' : 'Sources'}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {sources.map((s, i) => (
          <a
            key={i}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="pill bg-slate-50 text-slate-600 border border-slate-200 hover:border-brand-300 hover:text-brand-700 transition"
            title={s.url}
          >
            <BadgeCheck size={12} className="text-brand-600" />
            {s.source}
          </a>
        ))}
      </div>
    </div>
  )
}

export function LanguagePill() {
  const { language } = useApp()
  return (
    <span className="pill bg-white/80 text-slate-700 border border-slate-200">
      <Languages size={12} /> {language === 'ne' ? 'नेपाली' : 'English'}
    </span>
  )
}

export function PrivacyPill() {
  const { language } = useApp()
  return (
    <span className="pill bg-white/80 text-slate-700 border border-slate-200">
      <ShieldCheck size={12} /> {language === 'ne' ? 'गोपनीयता पहिले' : 'Privacy first'}
    </span>
  )
}

const MODULE_META = {
  youth: { mod: 'mod-youth', emoji: '🌱', accent: 'sky2' },
  elder: { mod: 'mod-elder', emoji: '🌿', accent: 'brand' },
  condition: { mod: 'mod-condition', emoji: '🩺', accent: 'violet' },
}

export function ModuleCard({ module, title, desc, children, className = '' }) {
  const meta = MODULE_META[module] || MODULE_META.youth
  return (
    <div className={`mod-card ${meta.mod} rounded-3xl p-6 ${className}`}>
      <div className="text-3xl">{meta.emoji}</div>
      <h3 className="mt-3 text-xl font-extrabold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
      {children}
    </div>
  )
}

export function ModuleChip({ module }) {
  const meta = MODULE_META[module] || MODULE_META.youth
  return (
    <span className={`pill ${meta.mod} mod-card mod-text`}>
      {meta.emoji} {module === 'youth' ? 'YouthCare' : module === 'elder' ? 'ElderCare' : 'ConditionCare'}
    </span>
  )
}
