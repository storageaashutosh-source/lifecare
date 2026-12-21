import { useEffect, useRef, useState } from 'react'
import { Lock, Send, Sparkles, Stethoscope } from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { Card, DemoBadge, Disclaimer, formatRich, SourceList, TriageBanner } from '../components/UI'

const SUGGESTIONS = {
  en: [
    'What does high blood pressure mean?',
    'How do I organize my medical records?',
    'What is a normal menstrual cycle?',
    'When should I go to emergency?',
    'Explain my prescription: OD, BD, SOS',
    'How is dengue prevented?',
  ],
  ne: [
    'उच्च रक्तचाप के हो?',
    'औषधि पर्ची कसरी बुझ्ने?',
    'मासिकधर्मको सामान्य चक्र के हो?',
    'डेंगुबाट कसरी बच्ने?',
    'मधुमेहमा के खानु राम्रो?',
    'कहिले आपत्कालीनमा जाने?',
  ],
}

export default function Assistant() {
  const { language, t } = useApp()
  const { profile } = useAuth()
  const [module, setModule] = useState(profile?.module || 'general')
  const [anonymous, setAnonymous] = useState(false)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [busy, setBusy] = useState(false)
  const [historyLoaded, setHistoryLoaded] = useState(false)
  const bottomRef = useRef(null)

  const L = (en, ne) => (language === 'ne' ? ne : en)

  useEffect(() => {
    if (profile?.module) setModule(profile.module)
  }, [profile])

  useEffect(() => {
    if (historyLoaded) return
    api
      .history()
      .then((h) => {
        if (h?.length) {
          setMessages(
            h.map((m) => ({
              role: m.role,
              content: m.content,
              sources: m.sources,
              triage: m.triage,
              triage_message: '',
            }))
          )
        }
        setHistoryLoaded(true)
      })
      .catch(() => setHistoryLoaded(true))
  }, [historyLoaded])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  const ask = async (text) => {
    const q = (text || question).trim()
    if (!q || busy || !historyLoaded) return
    setBusy(true)
    setQuestion('')
    setMessages((m) => [...m, { role: 'user', content: q }])
    try {
      const res = await api.ask({ question: q, module, language, anonymous })
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content: res.answer,
          sources: res.sources,
          triage: res.triage,
          triage_message: res.triage_message,
          disclaimer: res.disclaimer,
          demo_mode: res.demo_mode,
        },
      ])
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', content: `⚠️ ${e.message}` }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      {/* header */}
      <div className="text-center">
        <div className="pill bg-brand-50 text-brand-700 mx-auto">
          <Sparkles size={13} /> {L('Aashraya · Health Support', 'आश्रय · स्वास्थ्य सहायता')}
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">{t('ai.title')}</h1>
        <p className="mt-2.5 text-slate-500 max-w-xl mx-auto leading-relaxed">{t('ai.subtitle')}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <DemoBadge mode="demo-ai" />
          <span className="pill bg-white text-slate-600 border border-slate-200">
            <Stethoscope size={12} /> {L('RAG over verified sources', 'प्रमाणित स्रोतमा आधारित RAG')}
          </span>
          <span className="pill bg-white text-slate-600 border border-slate-200">
            <Lock size={12} /> {L('Privacy mode available', 'गोप्य मोड उपलब्ध')}
          </span>
        </div>
      </div>

      {/* controls */}
      <Card className="mt-8 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              {L('Answer style', 'उत्तर शैली')}
            </label>
            <div className="mt-1.5 flex rounded-xl border border-slate-200 p-0.5">
              {[
                { id: 'general', label: L('General', 'सामान्य') },
                { id: 'youth', label: t('mod.youth') },
                { id: 'elder', label: t('mod.elder') },
                { id: 'condition', label: t('mod.condition') },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setModule(m.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    module === m.id ? 'bg-brand-600 text-white' : 'text-slate-500 hover:text-brand-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 ml-auto cursor-pointer select-none">
            <button
              type="button"
              onClick={() => setAnonymous(!anonymous)}
              className={`relative h-7 w-12 rounded-full transition ${anonymous ? 'bg-brand-600' : 'bg-slate-300'}`}
              aria-pressed={anonymous}
            >
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${anonymous ? 'left-6' : 'left-1'}`} />
            </button>
            <span className="text-sm text-slate-600 font-medium">{t('ai.anonymous')}</span>
          </label>
        </div>
      </Card>

      {/* chat */}
      <Card className="mt-5 overflow-hidden">
        <div className="p-5 space-y-5 min-h-[380px] max-h-[560px] overflow-y-auto bg-slate-50/50">
          {messages.length === 0 && (
            <div className="text-center py-10">
              <div className="text-5xl">🩺</div>
              <p className="mt-4 text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
                {L(
                  "I'm Aashraya. Ask me a health question and I'll help explain what reliable sources say.",
                  'म आश्रय हुँ। स्वास्थ्यबारे प्रश्न सोध्नुहोस्, म भरपर्दा स्रोतका आधारमा बुझाउन मद्दत गर्छु।'
                )}
              </p>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-5 py-4 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-brand-600 text-white shadow-soft'
                    : 'bg-white border border-slate-200 text-slate-700 shadow-soft'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2">
                    <div className="rounded-full bg-brand-50 text-brand-700 p-1">
                      <Sparkles size={12} />
                    </div>
                    <span className="text-xs font-bold text-brand-700">Aashraya {L('Health Companion', 'स्वास्थ्य साथी')}</span>
                    {m.demo_mode && <DemoBadge mode="demo-ai" />}
                  </div>
                )}
                <div className="whitespace-pre-wrap">
                  {m.role === 'assistant' ? formatRich(m.content) : m.content}
                </div>

                {m.triage_message && (
                  <div className="mt-3">
                    <TriageBanner level={m.triage} message={m.triage_message} />
                  </div>
                )}
                {m.sources?.length > 0 && <SourceList sources={m.sources} />}
                {m.disclaimer && (
                  <div className="mt-3 text-[11px] text-slate-400 border-t border-slate-100 pt-2">
                    {m.disclaimer}
                  </div>
                )}
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm text-slate-400 shadow-soft">
                {L('Aashraya is thinking…', 'आश्रयले सोच्दैछ…')}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* suggestions */}
        <div className="px-5 pt-4 border-t border-slate-100 bg-white">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            {t('ai.suggestions')}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {(SUGGESTIONS[language] || SUGGESTIONS.en).map((s) => (
              <button
                key={s}
                onClick={() => ask(s)}
                className="pill bg-slate-50 border border-slate-200 text-slate-600 hover:border-brand-300 hover:text-brand-700 transition"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* input */}
        <div className="p-5 border-t border-slate-100 bg-white">
          <div className="flex gap-2.5">
            <input
              className="input text-base"
              placeholder={t('ai.placeholder')}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && ask()}
              disabled={!historyLoaded}
            />
            <button className="btn-primary shrink-0" onClick={() => ask()} disabled={busy || !historyLoaded}>
              <Send size={17} /> {t('common.ask')}
            </button>
          </div>
          <p className="mt-2.5 text-xs text-slate-400 flex items-center gap-1.5">
            <Lock size={11} /> {t('ai.disclaimer')}
          </p>
        </div>
      </Card>

      <Disclaimer className="mt-6" />
    </div>
  )
}
