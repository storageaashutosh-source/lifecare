import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Accessibility, Check, Eye, Languages, LogOut, ShieldCheck, Type, User, Users,
} from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { Card, Disclaimer } from '../components/UI'

export default function Profile() {
  const { t, language, setLanguage, fontScale, setFontScale, highContrast, setHighContrast, largeButtons, setLargeButtons } = useApp()
  const { user, profile, refreshProfile, logout } = useAuth()
  const navigate = useNavigate()
  const [caregiver, setCaregiver] = useState({ name: '', phone: '', consent: false })
  const [saved, setSaved] = useState(false)
  const [module, setModule] = useState('youth')

  const L = (en, ne) => (language === 'ne' ? ne : en)

  useEffect(() => {
    if (profile) {
      setCaregiver({
        name: profile.caregiver_name || '',
        phone: profile.caregiver_phone || '',
        consent: !!profile.caregiver_consent,
      })
      setModule(profile.module || 'youth')
    }
  }, [profile])

  const save = async () => {
    await api.updateProfile({
      language,
      module,
      font_scale: fontScale,
      high_contrast: highContrast,
      large_buttons: largeButtons,
      caregiver_name: caregiver.name,
      caregiver_phone: caregiver.phone,
      caregiver_consent: caregiver.consent,
    })
    await refreshProfile()
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="pill bg-brand-50 text-brand-700">
        <User size={13} /> {t('prof.title')}
      </div>
      <h1 className="mt-3 text-3xl font-extrabold text-slate-900">{t('prof.title')}</h1>

      {/* account */}
      <Card className="mt-8 p-6">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <User size={18} className="text-brand-600" /> {L('Account', 'खाता')}
        </h2>
        <div className="mt-4 grid sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3">
            <div className="text-xs text-slate-400">{L('Name', 'नाम')}</div>
            <div className="font-semibold text-slate-800 mt-0.5">{user?.full_name || '—'}</div>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3">
            <div className="text-xs text-slate-400">{t('auth.email')}</div>
            <div className="font-semibold text-slate-800 mt-0.5">{user?.email}</div>
          </div>
        </div>
      </Card>

      {/* language & module */}
      <Card className="mt-6 p-6">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Languages size={18} className="text-brand-600" /> {L('Language & module', 'भाषा र मोड्युल')}
        </h2>
        <div className="mt-4">
          <label className="text-sm font-semibold text-slate-700">{t('common.language')}</label>
          <div className="mt-2 flex gap-2.5">
            {['en', 'ne'].map((lng) => (
              <button
                key={lng}
                onClick={() => setLanguage(lng)}
                className={`rounded-2xl border-2 px-5 py-2.5 text-sm font-bold transition ${
                  language === lng ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500'
                }`}
              >
                {lng === 'en' ? 'English' : 'नेपाली'}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-5">
          <label className="text-sm font-semibold text-slate-700">{L('Selected module', 'रोजिएको मोड्युल')}</label>
          <div className="mt-2 grid grid-cols-3 gap-2.5">
            {[
              { id: 'youth', label: t('mod.youth'), emoji: '🌱' },
              { id: 'elder', label: t('mod.elder'), emoji: '🌿' },
              { id: 'condition', label: t('mod.condition'), emoji: '🩺' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setModule(m.id)}
                className={`rounded-2xl border-2 px-4 py-3 text-sm font-bold transition ${
                  module === m.id ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500'
                }`}
              >
                <div className="text-xl">{m.emoji}</div>
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* accessibility */}
      <Card className="mt-6 p-6">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Accessibility size={18} className="text-brand-600" /> {t('onb.accessibility')}
        </h2>

        <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-100 p-4">
          <div className="flex items-center justify-between">
            <div className="font-semibold text-slate-800 flex items-center gap-2">
              <Type size={16} className="text-brand-600" /> {t('onb.fontScale')} ({Math.round(fontScale * 100)}%)
            </div>
          </div>
          <input
            type="range"
            min="0.9"
            max="1.4"
            step="0.05"
            value={fontScale}
            onChange={(e) => setFontScale(Number(e.target.value))}
            className="w-full mt-3 accent-brand-600"
          />
        </div>

        <div className="mt-4 space-y-3">
          {[
            { label: t('onb.highContrast'), desc: L('Darker text, stronger borders.', 'गाढा पाठ, बलियो किनारा।'), value: highContrast, set: setHighContrast, icon: Eye },
            { label: t('onb.largeButtons'), desc: L('Bigger buttons and inputs.', 'ठूला बटन र इनपुट।'), value: largeButtons, set: setLargeButtons, icon: Type },
          ].map((row, i) => (
            <div key={i} className="rounded-2xl border border-slate-100 px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <row.icon size={17} className="text-slate-400" />
                <div>
                  <div className="font-semibold text-slate-800 text-sm">{row.label}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{row.desc}</div>
                </div>
              </div>
              <button
                onClick={() => row.set(!row.value)}
                className={`relative h-7 w-12 rounded-full transition ${row.value ? 'bg-brand-600' : 'bg-slate-300'}`}
                aria-pressed={row.value}
              >
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${row.value ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* caregiver */}
      <Card className="mt-6 p-6">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Users size={18} className="text-brand-600" /> {t('prof.caregiver')}
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">{t('prof.caregiverNote')}</p>

        <div className="mt-4 grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-500">{L('Caregiver name', 'केयरगिभर नाम')}</label>
            <input
              className="input mt-1"
              value={caregiver.name}
              onChange={(e) => setCaregiver({ ...caregiver, name: e.target.value })}
              placeholder={L('Optional', 'वैकल्पिक')}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">{L('Caregiver phone', 'केयरगिभर फोन')}</label>
            <input
              className="input mt-1"
              value={caregiver.phone}
              onChange={(e) => setCaregiver({ ...caregiver, phone: e.target.value })}
              placeholder="98XXXXXXXX"
            />
          </div>
        </div>

        <button
          onClick={() => setCaregiver({ ...caregiver, consent: !caregiver.consent })}
          className="mt-4 w-full flex items-center gap-3 rounded-2xl border-2 border-slate-100 px-4 py-3.5 text-left hover:border-brand-200 transition"
        >
          <div className={`rounded-lg p-1.5 ${caregiver.consent ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
            <Check size={15} />
          </div>
          <div className="text-sm font-medium text-slate-700">{t('prof.consent')}</div>
        </button>
      </Card>

      {/* privacy */}
      <Card className="mt-6 p-6">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck size={18} className="text-brand-600" /> {t('prof.privacy')}
        </h2>
        <ul className="mt-4 space-y-3">
          {[
            L('Anonymous youth questions are never linked to your profile.', 'गोप्य किशोर प्रश्न कहिल्यै प्रोफाइलसँग जोडिँदैनन्।'),
            L('Caregiver access is permission-based and revocable at any time.', 'केयरगिभर पहुँच अनुमतिमा आधारित छ र जुनसुकै बेला फिर्ता लिन सकिन्छ।'),
            L('Demonstrations never use real patient information.', 'प्रदर्शनमा कहिल्यै वास्तविक रोगी जानकारी प्रयोग हुँदैन।'),
            L('The AI never diagnoses, prescribes or changes treatment.', 'एआईले कहिल्यै निदान, औषधि वा उपचार परिवर्तन गर्दैन।'),
          ].map((x, i) => (
            <li key={i} className="flex gap-2.5 text-sm text-slate-600 leading-relaxed">
              <ShieldCheck size={16} className="text-brand-600 shrink-0 mt-0.5" /> {x}
            </li>
          ))}
        </ul>
      </Card>

      {/* actions */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button className="btn-primary btn-xl" onClick={save}>
          {saved ? <><Check size={17} /> {L('Saved!', 'सुरक्षित भयो!')}</> : t('common.save')}
        </button>
        <button
          className="btn-secondary"
          onClick={() => { logout(); navigate('/') }}
        >
          <LogOut size={16} /> {t('nav.logout')}
        </button>
      </div>

      <Disclaimer className="mt-8" />
    </div>
  )
}
