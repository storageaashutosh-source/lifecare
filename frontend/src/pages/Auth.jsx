import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { HeartPulse, Lock, Mail, ShieldCheck, Sparkles, User } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/Logo'

const DEMO_ACCOUNTS = [
  { email: 'youth@demo.lifecare', label: 'YouthCare demo', accent: 'sky2' },
  { email: 'elder@demo.lifecare', label: 'ElderCare demo', accent: 'brand' },
  { email: 'care@demo.lifecare', label: 'ConditionCare demo', accent: 'violet' },
  { email: 'general@demo.lifecare', label: 'GeneralCare demo', accent: 'emerald' },
]

export default function Auth() {
  const { t, language } = useApp()
  const { login, signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const L = (en, ne) => (language === 'ne' ? ne : en)
  const redirect = location.state?.from?.pathname || '/onboarding'

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') {
        await login(email, password)
        navigate(email.includes('@demo.lifecare') ? '/dashboard' : redirect)
      } else {
        await signup({ email, password, full_name: fullName, language, module: 'general' })
        navigate('/onboarding')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const fillDemo = (acc) => {
    setMode('login')
    setEmail(acc.email)
    setPassword('demo1234')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid lg:grid-cols-2 gap-10 items-stretch">
        {/* brand panel */}
        <div className="hero-grid rounded-3xl p-10 text-white flex flex-col justify-between min-h-[520px]">
          <div>
            <div className="flex items-center gap-3">
              <Logo className="h-11 w-11" />
              <div className="text-2xl font-extrabold">LIFE<span className="text-white/90">CARE</span></div>
            </div>
            <h2 className="mt-10 text-3xl sm:text-4xl font-extrabold leading-tight">
              {L('Health information that meets you where you are.', 'तपाईं जहाँ हुनुहुन्छ त्यहीँ पुग्ने स्वास्थ्य जानकारी।')}
            </h2>
            <p className="mt-4 text-white/85 leading-relaxed max-w-md">
              {L(
                'Trusted, understandable and private — for everyone across Nepal — from everyday prevention to specialist care.',
                'भरपर्दो, बुझ्नयोग्य र निजी — नेपालभरका किशोर, वृद्ध नागरिक र दीर्घकालीन रोगीहरूका लागि।'
              )}
            </p>
          </div>
          <div className="space-y-3">
            {[
              { icon: ShieldCheck, txt: L('Privacy-first design with anonymous youth mode', 'गोप्य किशोर मोडसहित गोपनीयता-केन्द्रित डिजाइन') },
              { icon: HeartPulse, txt: L('Answers grounded in WHO & MoHP Nepal sources', 'WHO र नेपाल स्वास्थ्य मन्त्रालयका स्रोतमा आधारित उत्तर') },
              { icon: Sparkles, txt: L('Never diagnoses or prescribes — guides to real care', 'कहिल्यै निदान/औषधि गर्दैन — वास्तविक हेरचापतर्फ मार्गदर्शन') },
            ].map((x, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/10 border border-white/20 rounded-2xl px-4 py-3">
                <x.icon size={18} className="shrink-0" />
                <p className="text-sm text-white/90">{x.txt}</p>
              </div>
            ))}
          </div>
        </div>

        {/* form panel */}
        <div className="card p-8 sm:p-10">
          <div className="inline-flex rounded-2xl bg-slate-100 p-1.5">
            {['login', 'signup'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError('') }}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                  mode === m ? 'bg-white text-brand-700 shadow-soft' : 'text-slate-500'
                }`}
              >
                {m === 'login' ? t('auth.login') : t('auth.signup')}
              </button>
            ))}
          </div>

          <h1 className="mt-6 text-2xl font-extrabold text-slate-900">
            {mode === 'login' ? t('auth.login') : t('auth.signup')}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {mode === 'login'
              ? L('Enter your details to continue.', 'जारी राख्न विवरण भर्नुहोस्।')
              : L('It takes less than a minute.', 'यसले एक मिनटभन्दा कम समय लिन्छ।')}
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                  <User size={14} /> {t('auth.fullName')}
                </label>
                <input
                  className="input mt-1.5"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={L('e.g. Sita Sharma', 'जस्तै सीता शर्मा')}
                />
              </div>
            )}
            <div>
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                <Mail size={14} /> {t('auth.email')}
              </label>
              <input
                type="email"
                required
                className="input mt-1.5"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                <Lock size={14} /> {t('auth.password')}
              </label>
              <input
                type="password"
                required
                minLength={6}
                className="input mt-1.5"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5">
                {error}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full btn-xl">
              {busy ? t('common.loading') : mode === 'login' ? t('nav.login') : t('auth.signup')}
            </button>
          </form>

          {(import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_ACCOUNTS === 'true') && (
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="text-xs font-bold text-slate-600 uppercase tracking-wide">
              {t('auth.demoAccounts')}
            </div>
            <div className="mt-2.5 grid gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => fillDemo(acc)}
                  className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm hover:border-brand-300 transition"
                >
                  <span className={`font-semibold text-slate-700`}>{acc.label}</span>
                  <code className="text-xs text-slate-400">{acc.email} · demo1234</code>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">{t('auth.demoHint')}</p>
          </div>

          )}

          <div className="mt-6 rounded-xl bg-brand-50 border border-brand-100 px-4 py-3 flex gap-2.5">
            <ShieldCheck size={16} className="text-brand-600 shrink-0 mt-0.5" />
            <p className="text-xs text-brand-800 leading-relaxed">{t('auth.privacyNote')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
