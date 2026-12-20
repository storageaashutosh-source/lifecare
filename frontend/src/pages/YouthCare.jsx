import { useEffect, useState } from 'react'
import {
  BookOpen, CheckCircle2, HelpCircle, MessageCircleQuestion, Phone,
  RefreshCw, ShieldCheck, Sparkles, XCircle,
} from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { Card, Disclaimer, formatRich, SourceList, TriageBanner } from '../components/UI'

const TABS = [
  { id: 'learn', label_en: 'Health topics', label_ne: 'स्वास्थ्य विषयहरू', icon: BookOpen },
  { id: 'myths', label_en: 'Myth vs Fact', label_ne: 'भ्रम बनाम तथ्य', icon: ShieldCheck },
  { id: 'ask', label_en: 'Anonymous Q&A', label_ne: 'गोप्य प्रश्नोत्तर', icon: MessageCircleQuestion },
  { id: 'help', label_en: 'Get help', label_ne: 'सहयोग पाउनुहोस्', icon: Phone },
]

export default function YouthCare() {
  const { language } = useApp()
  const [tab, setTab] = useState('learn')
  const [topics, setTopics] = useState([])
  const [myths, setMyths] = useState([])
  const [openTopic, setOpenTopic] = useState(null)

  const L = (en, ne) => (language === 'ne' ? ne : en)

  useEffect(() => {
    api.topics('youth', language).then(setTopics).catch(() => {})
    api.mythfacts(language).then(setMyths).catch(() => {})
  }, [language])

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 mod-youth">
      {/* header */}
      <div className="rounded-3xl p-8 sm:p-10 mod-card mod-youth">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="pill bg-white/70 text-sky2-700 border border-sky2-200">
              🌱 YouthCare · {L('Safe · Private · Age-appropriate', 'सुरक्षित · निजी · उमेरअनुकूल')}
            </div>
            <h1 className="mt-4 text-3xl font-extrabold text-slate-900">
              {L('Your space to learn about your health', 'आफ्नो स्वास्थ्यबारे सिक्ने तपाईंको निजी ठाउँ')}
            </h1>
            <p className="mt-3 text-slate-600 max-w-2xl leading-relaxed">
              {L(
                'Scientifically accurate, age-appropriate information about puberty, menstrual health, consent, relationships and wellbeing — with anonymous questions whenever you need them.',
                'किशोरावस्था, मासिक स्वास्थ्य, सहमति, सम्बन्ध र कल्याणबारे वैज्ञानिक र उमेरअनुकूल जानकारी — आवश्यक परेमा गोप्य प्रश्नसहित।'
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="pill bg-white/70 text-slate-700 border border-slate-200"><ShieldCheck size={12} /> {L('Questions are private', 'प्रश्न निजी हुन्छ')}</span>
              <span className="pill bg-white/70 text-slate-700 border border-slate-200">🇳🇵 {L('Nepali + English', 'नेपाली + अंग्रेजी')}</span>
              <span className="pill bg-white/70 text-slate-700 border border-slate-200"><Sparkles size={12} /> {L('Verified sources', 'प्रमाणित स्रोत')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {TABS.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition ${
              tab === tb.id
                ? 'bg-sky2-600 text-white shadow-lift'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-sky2-300'
            }`}
          >
            <tb.icon size={16} /> {language === 'ne' ? tb.label_ne : tb.label_en}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'learn' && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => (
              <Card
                key={topic.id}
                className={`p-5 cursor-pointer transition-all hover:shadow-lift ${openTopic === topic.id ? 'ring-2 ring-sky2-300' : ''}`}
                onClick={() => setOpenTopic(openTopic === topic.id ? null : topic.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold text-slate-900 leading-snug">{topic.title}</h3>
                  <span className="pill bg-sky2-50 text-sky2-700 shrink-0">
                    {openTopic === topic.id ? L('Close', 'बन्द') : L('Read', 'पढ्नुहोस्')}
                  </span>
                </div>
                {openTopic === topic.id ? (
                  <div className="mt-3 fade-up">
                    <p className="text-sm text-slate-600 leading-relaxed">{topic.answer}</p>
                    <SourceList sources={[{ source: topic.source.name, url: topic.source.url }]} />
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500 line-clamp-3">{topic.summary}</p>
                )}
              </Card>
            ))}
          </div>
        )}

        {tab === 'myths' && <MythQuiz myths={myths} L={L} language={language} />}

        {tab === 'ask' && <AnonymousAsk L={L} language={language} />}

        {tab === 'help' && (
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                title: L('Child Helpline', 'बाल हेल्पलाइन'),
                number: '1098',
                desc: L('Free, 24/7 support for children and adolescents in Nepal.', 'नेपालमा बालबालिका र किशोरका लागि निःशुल्क, २४/७ सहयोग।'),
              },
              {
                title: L('Mental Health Line (Patan Hospital)', 'मानसिक स्वास्थ्य लाइन (पाटन अस्पताल)'),
                number: '1166',
                desc: L('Confidential counselling when things feel heavy.', 'मन भारी लाग्दा गोप्य परामर्श।'),
              },
              {
                title: L('FPAN youth-friendly clinics', 'FPAN किशोर-मैत्री क्लिनिक'),
                number: 'fpan.org',
                desc: L('Confidential reproductive health services and counselling across Nepal.', 'नेपालभर गोप्य प्रजनन स्वास्थ्य सेवा र परामर्श।'),
              },
              {
                title: L('Health advice (MoHP)', 'स्वास्थ्य सल्लाह (स्वास्थ्य मन्त्रालय)'),
                number: '1115',
                desc: L('Where to seek care and which hospitals are taking patients.', 'कहाँ उपचार लिने र कुन अस्पतालमा भर्ती हुने।'),
              },
            ].map((h, i) => (
              <Card key={i} className="p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-sky2-50 text-sky2-700 p-3">
                    <Phone size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{h.title}</h3>
                    <div className="text-2xl font-extrabold text-sky2-600 tracking-wide">{h.number}</div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-500 leading-relaxed">{h.desc}</p>
              </Card>
            ))}
            <Card className="p-6 md:col-span-2 bg-sky2-50/50 border-sky2-100">
              <div className="flex items-start gap-3">
                <HelpCircle size={20} className="text-sky2-600 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-700 leading-relaxed">
                  {L(
                    'Remember: asking for help is a responsible, brave choice. Health workers keep your information confidential unless you are in danger. You can ask to speak privately.',
                    'सम्झनुहोस्: सहयोग माग्नु जिम्मेवार र साहसी कदम हो। स्वास्थ्यकर्मीले तपाईं खतरामा नभएसम्म जानकारी गोप्य राख्छन्। तपाईं एक्लै कुरा गर्न माग्न सक्नुहुन्छ।'
                  )}
                </p>
              </div>
            </Card>
          </div>
        )}
      </div>

      <Disclaimer className="mt-8" />
    </div>
  )
}

function MythQuiz({ myths, L, language }) {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState(null)
  const [score, setScore] = useState({ right: 0, total: 0 })
  const [done, setDone] = useState(false)

  const myth = myths[index]

  const answer = (pick) => {
    if (choice) return
    setChoice(pick)
    const correct = (pick === 'myth') === (myth.verdict === 'myth')
    setScore((s) => ({ right: s.right + (correct ? 1 : 0), total: s.total + 1 }))
  }

  const next = () => {
    setChoice(null)
    if (index + 1 >= myths.length) setDone(true)
    else setIndex(index + 1)
  }

  if (!myth) return null

  if (done) {
    return (
      <Card className="p-10 text-center max-w-xl mx-auto">
        <div className="text-5xl">🎉</div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
          {L('Quiz complete!', 'क्विज सम्पूर्ण!')}
        </h2>
        <p className="mt-2 text-slate-600">
          {L('You got', 'तपाईंले')} <b className="text-sky2-600">{score.right}/{score.total}</b> {L('correct!', 'सही उत्तर दिनुभयो!')}
        </p>
        <button
          className="btn-primary mt-6"
          onClick={() => { setIndex(0); setScore({ right: 0, total: 0 }); setDone(false); setChoice(null) }}
        >
          <RefreshCw size={16} /> {L('Play again', 'फेरि खेल्नुहोस्')}
        </button>
      </Card>
    )
  }

  return (
    <Card className="p-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-sm">
        <span className="pill bg-sky2-50 text-sky2-700">
          {L('Question', 'प्रश्न')} {index + 1} / {myths.length}
        </span>
        <span className="text-slate-400">
          {L('Score', 'अंक')}: {score.right}/{score.total}
        </span>
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-900 leading-relaxed">
        “{myth.claim}”
      </h2>
      <p className="mt-2 text-sm text-slate-500">
        {L('Is this a myth or a fact?', 'यो भ्रम हो कि तथ्य?')}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4">
        {[
          { id: 'myth', label: L('Myth', 'भ्रम'), icon: XCircle, color: 'border-red-200 bg-red-50 text-red-700 hover:border-red-400' },
          { id: 'fact', label: L('Fact', 'तथ्य'), icon: CheckCircle2, color: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400' },
        ].map((opt) => {
          const isCorrect = (opt.id === 'myth') === (myth.verdict === 'myth')
          const state = !choice
            ? ''
            : isCorrect
            ? 'ring-2 ring-emerald-400 border-emerald-400'
            : choice === opt.id
            ? 'ring-2 ring-red-300 border-red-300 opacity-70'
            : 'opacity-50'
          return (
            <button
              key={opt.id}
              onClick={() => answer(opt.id)}
              disabled={!!choice}
              className={`rounded-2xl border-2 p-6 transition ${opt.color} ${state}`}
            >
              <opt.icon size={28} className="mx-auto" />
              <div className="mt-2 font-bold">{opt.label}</div>
            </button>
          )
        })}
      </div>

      {choice && (
        <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200 p-5 fade-up">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            {myth.verdict === 'myth' ? <XCircle size={18} className="text-red-500" /> : <CheckCircle2 size={18} className="text-emerald-600" />}
            {myth.verdict === 'myth' ? L('This is a MYTH', 'यो भ्रम हो') : L('This is a FACT', 'यो तथ्य हो')}
          </div>
          <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{myth.truth}</p>
          <div className="mt-3 text-xs text-slate-400">Source: {myth.source}</div>
          <button className="btn-primary mt-4" onClick={next}>
            {index + 1 >= myths.length ? L('See results', 'नतिजा हेर्नुहोस्') : L('Next question', 'अर्को प्रश्न')} →
          </button>
        </div>
      )}
    </Card>
  )
}

function AnonymousAsk({ L, language }) {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [busy, setBusy] = useState(false)

  const suggestions = language === 'ne'
    ? ['पिरियड अनियमित भए के गर्ने?', 'दाना किन हुन्छ?', 'किशोरावस्थामा के खानु राम्रो?']
    : ['Why are my periods irregular?', 'Why do I get pimples?', 'What should I eat as a teenager?']

  const ask = async (q) => {
    const text = (q || question).trim()
    if (!text || busy) return
    setBusy(true)
    setQuestion('')
    setMessages((m) => [...m, { role: 'user', content: text }])
    try {
      const res = await api.ask({ question: text, module: 'youth', language, anonymous: true })
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content: res.answer,
          sources: res.sources,
          triage: res.triage,
          triage_message: res.triage_message,
        },
      ])
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', content: `⚠️ ${e.message}` }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="p-6">
        <div className="flex items-center gap-2.5">
          <div className="rounded-2xl bg-sky2-50 text-sky2-700 p-2.5">
            <MessageCircleQuestion size={19} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">
              {L('Ask anything — anonymously', 'जे पनि सोध्नुहोस् — गोप्य रूपमा')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {L(
                'Your question is answered from verified sources and is NOT saved to your profile.',
                'तपाईंको प्रश्नको उत्तर प्रमाणित स्रोतबाट दिइन्छ र प्रोफाइलमा सुरक्षित हुँदैन।'
              )}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-100 p-4 max-h-[420px] overflow-y-auto space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <div className="text-4xl">💬</div>
              <p className="mt-3 text-sm text-slate-500">
                {L('No question yet. Try one of these, or type your own:', 'अहिले कुनै प्रश्न छैन। यी मध्ये एक सोध्नुहोस्, वा आफ्नो लेख्नुहोस्:')}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="pill bg-white border border-slate-200 text-slate-600 hover:border-sky2-300 hover:text-sky2-700 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-sky2-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <div className="whitespace-pre-wrap">
                  {m.role === 'assistant' ? formatRich(m.content) : m.content}
                </div>
                {m.triage_message && (
                  <div className="mt-2.5">
                    <TriageBanner level={m.triage} message={m.triage_message} />
                  </div>
                )}
                {m.sources && <SourceList sources={m.sources} />}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-400">
                {L('Thinking…', 'सोच्दै…')}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            className="input"
            placeholder={L('Type your question…', 'आफ्नो प्रश्न लेख्नुहोस्…')}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ask()}
          />
          <button className="btn-primary shrink-0" onClick={() => ask()} disabled={busy}>
            {L('Ask', 'सोध्नुहोस्')}
          </button>
        </div>
      </Card>
    </div>
  )
}
