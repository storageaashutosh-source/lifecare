import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Accessibility, ArrowLeft, ArrowRight, Check, Mic, Type } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import { ModuleCard } from '../components/UI'

export default function Onboarding() {
  const { t, language, setLanguage, fontScale, setFontScale, highContrast, setHighContrast, largeButtons, setLargeButtons } = useApp()
  const { refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [module, setModule] = useState('general')
  const [voice, setVoice] = useState(false)
  const [busy, setBusy] = useState(false)

  const L = (en, ne) => (language === 'ne' ? ne : en)

  const finish = async () => {
    setBusy(true)
    try {
      await api.updateProfile({
        language,
        module,
        font_scale: fontScale,
        high_contrast: highContrast,
        large_buttons: largeButtons,
        voice_enabled: voice,
      })
      await refreshProfile()
      navigate('/dashboard')
    } finally {
      setBusy(false)
    }
  }

  const steps = [
    {
      icon: Type,
      title: t('onb.chooseLanguage'),
      content: (
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: 'en', label: 'English', sub: 'EN' },
            { id: 'ne', label: 'नेपाली', sub: 'NE' },
          ].map((lng) => (
            <button
              key={lng.id}
              onClick={() => setLanguage(lng.id)}
              className={`rounded-2xl border-2 p-6 text-center transition ${
                language === lng.id
                  ? 'border-brand-500 bg-brand-50 shadow-soft'
                  : 'border-slate-200 hover:border-brand-200'
              }`}
            >
              <div className="text-lg font-extrabold text-slate-900">{lng.label}</div>
              <div className="mt-1 text-xs text-slate-500">{lng.sub}</div>
              {language === lng.id && (
                <div className="mt-3 mx-auto w-fit rounded-full bg-brand-600 text-white p-1">
                  <Check size={14} />
                </div>
              )}
            </button>
          ))}
        </div>
      ),
    },
    {
      icon: Accessibility,
      title: t('onb.chooseModule'),
      content: (
        <div className="grid gap-4">
          {[
            { id: 'youth', title: t('mod.youth'), desc: t('mod.youth.desc') },
            { id: 'elder', title: t('mod.elder'), desc: t('mod.elder.desc') },
            { id: 'condition', title: t('mod.condition'), desc: t('mod.condition.desc') },\n            { id: 'general', title: 'GeneralCare', desc: L('Everyday health and wellbeing for everyone.', 'सबैका लागि दैनिक स्वास्थ्य र कल्याण।') },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setModule(m.id)}
              className={`text-left rounded-2xl border-2 p-2 transition ${
                module === m.id ? 'border-brand-500 shadow-soft' : 'border-transparent'
              }`}
            >
              <ModuleCard module={m.id} title={m.title} desc={m.desc} />
            </button>
          ))}
        </div>
      ),
    },
    {
      icon: Mic,
      title: t('onb.accessibility'),
      content: (
        <div className="space-y-5">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-2">
                  <Type size={16} className="text-brand-600" /> {t('onb.fontScale')}
                </div>
                <div className="text-sm text-slate-500 mt-1">
                  {L('Make text comfortable to read.', 'पाठ सहज बनाउनुहोस्।')} ({Math.round(fontScale * 100)}%)
                </div>
              </div>
            </div>
            <input
              type="range"
              min="0.9"
              max="1.4"
              step="0.05"
              value={fontScale}
              onChange={(e) => setFontScale(Number(e.target.value))}
              className="w-full mt-4 accent-brand-600"
            />
            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>90%</span><span>115%</span><span>140%</span>
            </div>
          </div>

          {[
            { label: t('onb.highContrast'), value: highContrast, set: setHighContrast, desc: L('Darker text and stronger borders.', 'गाढा पाठ र बलियो किनारा।') },
            { label: t('onb.largeButtons'), value: largeButtons, set: setLargeButtons, desc: L('Bigger tap targets for easier use.', 'सहज प्रयोगका लागि ठूला बटन।') },
            { label: t('onb.voice'), value: voice, set: setVoice, desc: L('Ask questions by voice in ElderCare.', 'एल्डरकेयरमा आवाजमा प्रश्न सोध्नुहोस्।') },
          ].map((row, i) => (
            <div key={i} className="card p-5 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-slate-900">{row.label}</div>
                <div className="text-sm text-slate-500 mt-0.5">{row.desc}</div>
              </div>
              <button
                onClick={() => row.set(!row.value)}
                className={`relative h-8 w-14 rounded-full transition ${row.value ? 'bg-brand-600' : 'bg-slate-300'}`}
                aria-pressed={row.value}
              >
                <span
                  className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
                    row.value ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      ),
    },
  ]

  const current = steps[step]

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <div className="pill bg-brand-50 text-brand-700 mx-auto">
          {t('onb.step')} {step + 1} / {steps.length}
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">{t('onb.title')}</h1>
        <div className="mt-6 flex items-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition ${i <= step ? 'bg-brand-600' : 'bg-slate-200'}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <current.icon size={20} className="text-brand-600" />
          {current.title}
        </h2>
        <div className="mt-5 fade-up" key={step}>
          {current.content}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button
          className="btn-ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          <ArrowLeft size={16} /> {t('common.back')}
        </button>
        {step < steps.length - 1 ? (
          <button className="btn-primary" onClick={() => setStep((s) => s + 1)}>
            {t('common.next')} <ArrowRight size={16} />
          </button>
        ) : (
          <button className="btn-primary" onClick={finish} disabled={busy}>
            {busy ? t('common.loading') : t('onb.finish')} <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
