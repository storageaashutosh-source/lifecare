import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell, CalendarClock, FileText, FolderOpen, Gift, MapPin, MessageCircleQuestion,
  NotebookPen, Plus, Sparkles, Sun,
} from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { Card, Disclaimer, ModuleChip } from '../components/UI'

const MODULE_PATH = { youth: '/youth', elder: '/elder', condition: '/condition', general: '/general' }

export default function Dashboard() {
  const { t, language } = useApp()
  const { user, profile } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const L = (en, ne) => (language === 'ne' ? ne : en)

  useEffect(() => {
    api.dashboard().then(setData).catch((e) => setError(e.message))
  }, [])

  const module = profile?.module || data?.module || 'youth'

  const shortcuts = [
    {
      to: '/assistant',
      icon: Sparkles,
      title: t('dash.askAI'),
      desc: L('Answers from verified sources', 'प्रमाणित स्रोतबाट उत्तर'),
      color: 'bg-brand-50 text-brand-700',
    },
    {
      to: '/documents',
      icon: FileText,
      title: t('dash.upload'),
      desc: L('OCR + simple explanations', 'OCR + सरल व्याख्या'),
      color: 'bg-sky2-50 text-sky2-700',
    },
    {
      to: MODULE_PATH[module] || '/general',
      icon: NotebookPen,
      title: t('dash.topics'),
      desc: L(`Open ${module === 'youth' ? 'YouthCare' : module === 'elder' ? 'ElderCare' : module === 'condition' ? 'ConditionCare' : 'GeneralCare'}`, `मोड्युल खोल्नुहोस्`),
      color: 'bg-violet-50 text-violet-700',
    },
    {
      to: '/general',
      icon: Gift,
      title: L('Wellness rewards', 'स्वास्थ्य पुरस्कार'),
      desc: L('Learn topics and earn points', 'विषय सिक्नुहोस् र अंक कमाउनुहोस्'),
      color: 'bg-amber-50 text-amber-700',
    },
    {
      to: '/directory',
      icon: MapPin,
      title: t('dash.findHelp'),
      desc: L('Helplines & services', 'हेल्पलाइन र सेवा'),
      color: 'bg-amber-50 text-amber-700',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* welcome */}
      <div className="hero-grid rounded-3xl p-8 sm:p-10 text-white">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="pill bg-white/15 border border-white/25">
              <Sun size={13} /> {new Date().toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
              {L('Namaste', 'नमस्ते')}, {user?.full_name || user?.email?.split('@')[0] || L('friend', 'मित्र')} 👋
            </h1>
            <p className="mt-3 text-white/85 max-w-2xl leading-relaxed">
              {data?.welcome || L('Welcome to your personalized health dashboard.', 'तपाईंको व्यक्तिगत स्वास्थ्य ड्यासबोर्डमा स्वागत छ।')}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="pill bg-white text-brand-700">
                {module === 'youth' ? '🌱' : module === 'elder' ? '🌿' : module === 'condition' ? '🩺' : '🌿'} {module === 'youth' ? t('mod.youth') : module === 'elder' ? t('mod.elder') : module === 'condition' ? t('mod.condition') : 'GeneralCare'}
              </span>
              <span className="pill bg-white/15 border border-white/20">
                {language === 'ne' ? 'नेपाली' : 'English'}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/12 border border-white/20 px-5 py-4 text-center">
              <div className="text-2xl font-extrabold">{data?.stats?.documents ?? '—'}</div>
              <div className="text-xs text-white/80 mt-1">{L('Documents', 'कागजात')}</div>
            </div>
            <div className="rounded-2xl bg-white/12 border border-white/20 px-5 py-4 text-center">
              <div className="text-2xl font-extrabold">{data?.stats?.reminders_open ?? '—'}</div>
              <div className="text-xs text-white/80 mt-1">{L('Open reminders', 'खुला रिमाइन्डर')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* shortcuts */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">{t('dash.quick')}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {shortcuts.map((s, i) => (
            <Link key={i} to={s.to}>
              <Card className="p-5 hover:shadow-lift hover:-translate-y-0.5 transition-all h-full">
                <div className={`inline-flex rounded-2xl p-3 ${s.color}`}>
                  <s.icon size={20} />
                </div>
                <div className="mt-3 font-bold text-slate-900">{s.title}</div>
                <div className="text-sm text-slate-500 mt-1">{s.desc}</div>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{error}</div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* reminders */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bell size={18} className="text-brand-600" /> {t('dash.reminders')}
            </h2>
            <Link to="/condition" className="btn-ghost text-sm">
              <Plus size={15} /> {L('Manage', 'व्यवस्थापन')}
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.upcoming_reminders || []).length === 0 && (
              <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">
                {t('dash.noReminders')}
              </div>
            )}
            {(data?.upcoming_reminders || []).map((r) => (
              <div key={r.id} className="flex items-center gap-3.5 rounded-2xl border border-slate-100 px-4 py-3">
                <div className="rounded-xl bg-brand-50 text-brand-700 p-2.5">
                  <CalendarClock size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-800 text-sm truncate">{r.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {new Date(r.due_at).toLocaleString(language === 'ne' ? 'ne-NP' : 'en-US', {
                      weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}
                    {r.notes ? ` · ${r.notes}` : ''}
                  </div>
                </div>
                <span className="pill bg-slate-50 text-slate-500 border border-slate-100">
                  {r.rtype === 'medication' ? L('Medicine', 'औषधि') : r.rtype === 'appointment' ? L('Appointment', 'भेटघाट') : r.rtype === 'followup' ? L('Follow-up', 'फलोअप') : L('Care plan', 'केयर प्लान')}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* documents */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FolderOpen size={18} className="text-sky2-600" /> {t('dash.documents')}
            </h2>
            <Link to="/documents" className="btn-ghost text-sm">
              {L('View all', 'सबै हेर्नुहोस्')}
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.recent_documents || []).length === 0 && (
              <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">
                {L('No documents yet — upload a report or try a sample.', 'अहिले कागजात छैन — रिपोर्ट अपलोड वा नमुना प्रयोग गर्नुहोस्।')}
              </div>
            )}
            {(data?.recent_documents || []).map((d) => (
              <Link
                key={d.id}
                to="/documents"
                className="flex items-center gap-3.5 rounded-2xl border border-slate-100 px-4 py-3 hover:border-sky2-200 transition"
              >
                <div className="rounded-xl bg-sky2-50 text-sky2-700 p-2.5">
                  <FileText size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-800 text-sm truncate">{d.filename}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {new Date(d.created_at).toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US')} · {d.doc_type}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-5 rounded-2xl bg-gradient-to-br from-brand-50 to-sky2-50 border border-brand-100 p-4">
            <div className="flex items-start gap-3">
              <MessageCircleQuestion size={18} className="text-brand-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-800 text-sm">
                  {L('Did you know?', 'के तपाईंलाई थाहा छ?')}
                </div>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  {L(
                    'You can ask the assistant to explain any medical word or report line in simple Nepali or English.',
                    'तपाईं सहायकलाई कुनै पनि चिकित्सा शब्द वा रिपोर्टको लाइन सरल नेपाली वा अंग्रेजीमा बुझाउन सोध्न सक्नुहुन्छ।'
                  )}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Disclaimer className="mt-8" />
    </div>
  )
}
