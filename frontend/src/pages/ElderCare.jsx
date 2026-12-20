import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpenText, CalendarClock, FileText, Languages, Mic, MicOff, Search,
  Send, Sparkles, Volume2, VolumeX,
} from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { Card, Disclaimer, formatRich, SourceList, TriageBanner } from '../components/UI'

export default function ElderCare() {
  const { language, t } = useApp()
  const L = (en, ne) => (language === 'ne' ? ne : en)

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 mod-elder">
      {/* header */}
      <div className="rounded-3xl p-8 sm:p-10 mod-card mod-elder">
        <div className="pill bg-white/70 text-brand-700 border border-brand-200">
          🌿 ElderCare · {L('Simple · Voice-enabled · Accessible', 'सरल · आवाजयोग्य · पहुँचयोग्य')}
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900">
          {L('Health help that speaks your language', 'तपाईंको भाषा बोल्ने स्वास्थ्य सहायता')}
        </h1>
        <p className="mt-3 text-slate-700 text-lg max-w-2xl leading-relaxed">
          {L(
            'Ask by voice or touch, understand medical words and reports in simple language, and keep your appointments in one place.',
            'आवाज वा स्पर्शले सोध्नुहोस्, चिकित्सा शब्द र रिपोर्ट सरल भाषामा बुझ्नुहोस्, र भेटघाट एकै ठाउँमा राख्नुहोस्।'
          )}
        </p>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { to: '/assistant', icon: Sparkles, label: L('Ask assistant', 'सहायकलाई सोध्नुहोस्') },
            { to: '/documents', icon: FileText, label: L('My reports', 'मेरो रिपोर्ट') },
            { to: '/dashboard', icon: CalendarClock, label: L('Reminders', 'रिमाइन्डर') },
            { to: '/directory', icon: Languages, label: L('Helplines', 'हेल्पलाइन') },
          ].map((x, i) => (
            <Link key={i} to={x.to} className="mod-btn text-center flex items-center justify-center gap-2">
              <x.icon size={18} /> {x.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <VoiceAssistant L={L} language={language} />
        <TermExplainer L={L} language={language} />
      </div>

      <div className="mt-8">
        <EverydayTips L={L} language={language} />
      </div>

      <Disclaimer className="mt-8" />
    </div>
  )
}

function VoiceAssistant({ L, language }) {
  const [listening, setListening] = useState(false)
  const [supported, setSupported] = useState(true)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)
  const [busy, setBusy] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const recognitionRef = useRef(null)

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setSupported(false)
      return
    }
    const rec = new SR()
    rec.lang = language === 'ne' ? 'ne-NP' : 'en-US'
    rec.interimResults = false
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript
      setQuestion(text)
      setListening(false)
      ask(text)
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    recognitionRef.current = rec
    return () => rec.abort?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language])

  const toggleMic = () => {
    if (!recognitionRef.current) return
    if (listening) {
      recognitionRef.current.stop()
      setListening(false)
    } else {
      try {
        recognitionRef.current.lang = language === 'ne' ? 'ne-NP' : 'en-US'
        recognitionRef.current.start()
        setListening(true)
      } catch {
        setListening(false)
      }
    }
  }

  const ask = async (text) => {
    const q = (text || question).trim()
    if (!q || busy) return
    setBusy(true)
    setQuestion(q)
    try {
      const res = await api.ask({ question: q, module: 'elder', language })
      setAnswer(res)
    } catch (e) {
      setAnswer({ answer: `⚠️ ${e.message}`, sources: [], triage: 'none', triage_message: '' })
    } finally {
      setBusy(false)
    }
  }

  const speak = () => {
    if (!answer || !window.speechSynthesis) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utter = new SpeechSynthesisUtterance(answer.answer.replace(/\*\*/g, ''))
    utter.lang = language === 'ne' ? 'ne-NP' : 'en-US'
    utter.rate = 0.92
    utter.onend = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  return (
    <Card className="p-7">
      <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
        <Mic size={20} className="text-brand-600" />
        {L('Voice health assistant', 'आवाज स्वास्थ्य सहायक')}
      </h2>
      <p className="mt-1.5 text-sm text-slate-500">
        {L(
          'Press the microphone and ask in Nepali or English — or type below.',
          'माइक्रोफोन थिच्नुहोस् र नेपाली वा अंग्रेजीमा सोध्नुहोस् — वा तल लेख्नुहोस्।'
        )}
      </p>

      <div className="mt-6 flex flex-col items-center">
        <button
          onClick={toggleMic}
          disabled={!supported}
          className={`rounded-full p-8 transition-all shadow-lift ${
            listening
              ? 'bg-red-500 text-white animate-pulse'
              : supported
              ? 'bg-brand-600 text-white hover:bg-brand-700'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
          aria-label={listening ? 'Stop listening' : 'Start listening'}
        >
          {listening ? <MicOff size={36} /> : <Mic size={36} />}
        </button>
        <div className="mt-3 text-sm font-semibold text-slate-600">
          {listening
            ? L('Listening… please speak', 'सुन्दैछ… बोल्नुहोस्')
            : supported
            ? L('Tap to speak', 'बोल्न थिच्नुहोस्')
            : L('Voice input not supported in this browser — please type below', 'यो ब्राउजरमा आवाज सपोर्ट छैन — कृपया तल लेख्नुहोस्')}
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <input
          className="input text-base"
          placeholder={L('Or type your question here…', 'वा यहाँ आफ्नो प्रश्न लेख्नुहोस्…')}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && ask()}
        />
        <button className="btn-primary shrink-0" onClick={() => ask()} disabled={busy}>
          <Send size={17} /> {L('Ask', 'सोध्नुहोस्')}
        </button>
      </div>

      {busy && <div className="mt-4 text-sm text-slate-400">{L('Getting a simple answer…', 'सरल उत्तर ल्याउँदै…')}</div>}

      {answer && (
        <div className="mt-5 rounded-2xl bg-brand-50/60 border border-brand-100 p-5 fade-up">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Sparkles size={17} className="text-brand-600" />
              {L('Answer', 'उत्तर')}
            </div>
            {window.speechSynthesis && (
              <button className="btn-ghost text-sm" onClick={speak}>
                {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
                {speaking ? L('Stop', 'रोक्नुहोस्') : L('Listen', 'सुन्नुहोस्')}
              </button>
            )}
          </div>
          <div className="mt-2.5 text-[0.95rem] text-slate-700 leading-relaxed whitespace-pre-wrap">
            {formatRich(answer.answer)}
          </div>
          {answer.triage_message && (
            <div className="mt-3">
              <TriageBanner level={answer.triage} message={answer.triage_message} />
            </div>
          )}
          <SourceList sources={answer.sources} />
          <div className="mt-3 text-xs text-slate-400">{answer.disclaimer}</div>
        </div>
      )}
    </Card>
  )
}

function TermExplainer({ L, language }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [all, setAll] = useState([])

  useEffect(() => {
    api.glossary(language).then(setAll).catch(() => {})
  }, [language])

  useEffect(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      setResults(all.slice(0, 6))
      return
    }
    setResults(all.filter((g) => g.term.toLowerCase().includes(q) || g.ne.includes(q) || g.plain.toLowerCase().includes(q)).slice(0, 8))
  }, [query, all])

  return (
    <Card className="p-7">
      <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
        <BookOpenText size={20} className="text-brand-600" />
        {L('Medical words, simply explained', 'चिकित्सा शब्द, सरल भाषामा')}
      </h2>
      <p className="mt-1.5 text-sm text-slate-500">
        {L('Search any medical word — from prescriptions, reports or the doctor.', 'कुनै पनि चिकित्सा शब्द खोज्नुहोस् — पर्ची, रिपोर्ट वा डाक्टरकोबाट।')}
      </p>

      <div className="relative mt-5">
        <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input pl-11 text-base"
          placeholder={L('e.g. hypertension, creatinine, OD…', 'जस्तै उच्च रक्तचाप, क्रियाटिनिन, OD…')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="mt-5 space-y-3 max-h-[380px] overflow-y-auto pr-1">
        {results.map((g, i) => (
          <div key={i} className="rounded-2xl border border-slate-100 px-4 py-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-bold text-slate-900">{g.term}</div>
              <div className="text-sm text-brand-700">{g.ne}</div>
            </div>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{g.plain}</p>
          </div>
        ))}
        {results.length === 0 && (
          <div className="text-center py-8 text-sm text-slate-400">
            {L('No matching word — try the AI assistant for a full explanation.', 'मिल्दो शब्द भेटिएन — पूर्ण व्याख्याका लागि एआई सहायक प्रयोग गर्नुहोस्।')}
          </div>
        )}
      </div>
    </Card>
  )
}

function EverydayTips({ L, language }) {
  const tips = [
    {
      icon: '💊',
      title: L('Take medicine at the same time daily', 'औषधि दैनिक एउटै समयमा'),
      desc: L('Use a pill box and phone alarms. Never stop because you feel fine.', 'पिल बक्स र फोन अलार्म प्रयोग गर्नुहोस्। राम्रो लागेर नछोड्नुहोस्।'),
    },
    {
      icon: '🧂',
      title: L('A little less salt, a little more vegetables', 'नुन थोरै, तरकारी बढी'),
      desc: L('Helps blood pressure and the heart. Dal, greens and fruit are friends.', 'रक्तचाप र मुटुलाई सहयोग गर्छ। दाल, सागपात र फलफूल राम्रो।'),
    },
    {
      icon: '🚶',
      title: L('A gentle daily walk', 'दैनिक हल्का हिँडडुल'),
      desc: L('Even 20–30 minutes supports balance, sugar and mood.', '२०–३० मिनेटले पनि सन्तुलन, चिनी र मनलाई सहयोग गर्छ।'),
    },
    {
      icon: '📋',
      title: L('Bring everything to your visit', 'भेटमा सबै कुरा लैजानुहोस्'),
      desc: L('Medicine boxes, reports and your top 3 questions.', 'औषधिका बक्स, रिपोर्ट र आफ्ना ३ प्रमुख प्रश्न।'),
    },
  ]
  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900">
        {L('Everyday health tips', 'दैनिक स्वास्थ्य सुझाव')}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tips.map((tip, i) => (
          <Card key={i} className="p-5">
            <div className="text-3xl">{tip.icon}</div>
            <div className="mt-3 font-bold text-slate-900 leading-snug">{tip.title}</div>
            <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{tip.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
