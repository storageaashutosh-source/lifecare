import { useEffect, useState } from 'react'
import { Activity, BookOpen, Brain, CheckCircle2, Gift, Heart, Leaf, ShieldCheck, Sparkles } from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { Card, Disclaimer } from '../components/UI'

const TOPICS = [
  { id: 'prevention', icon: ShieldCheck, title: 'Prevention & everyday health', titleNe: 'रोकथाम र दैनिक स्वास्थ्य', summary: 'Build practical habits: hand hygiene, safer food and water, sleep, and routine preventive care.', summaryNe: 'हातको सरसफाइ, सुरक्षित खाना र पानी, निद्रा र नियमित रोकथाम सेवाका उपयोगी बानी बनाउनुहोस्।', points: 10 },
  { id: 'nutrition', icon: Leaf, title: 'Nutrition & movement', titleNe: 'पोषण र शारीरिक गतिविधि', summary: 'Learn about balanced meals, hydration, and movement that fits your ability and circumstances.', summaryNe: 'सन्तुलित खाना, पानीको पर्याप्त सेवन र आफ्नो क्षमता अनुसारको गतिविधिबारे सिक्नुहोस्।', points: 10 },
  { id: 'wellbeing', icon: Brain, title: 'Mental wellbeing', titleNe: 'मानसिक स्वास्थ्य', summary: 'Explore stress management, supportive relationships, rest, and when to seek professional support.', summaryNe: 'तनाव व्यवस्थापन, सहयोगी सम्बन्ध, आराम र कहिले विशेषज्ञको सहयोग लिने भन्नेबारे जान्नुहोस्।', points: 10 },
  { id: 'symptoms', icon: Activity, title: 'Symptoms & care navigation', titleNe: 'लक्षण र उपचार सेवा खोज्ने तरिका', summary: 'Understand how to describe symptoms and choose an appropriate health service. Sudden severe symptoms need urgent care.', summaryNe: 'लक्षण कसरी बताउने र उपयुक्त स्वास्थ्य सेवा कसरी खोज्ने बुझ्नुहोस्। अचानक गम्भीर लक्षण भए तुरुन्त सेवा लिनुहोस्।', points: 10 },
  { id: 'checkups', icon: Heart, title: 'Vaccines & routine check-ups', titleNe: 'खोप र नियमित स्वास्थ्य जाँच', summary: 'Keep a record of recommended vaccines and check-ups, and confirm your schedule with a qualified health worker.', summaryNe: 'सिफारिस गरिएका खोप र जाँचको अभिलेख राख्नुहोस् र तालिका स्वास्थ्यकर्मीसँग पुष्टि गर्नुहोस्।', points: 10 },
  { id: 'firstaid', icon: Sparkles, title: 'First aid & emergency readiness', titleNe: 'प्राथमिक उपचार र आपतकालीन तयारी', summary: 'Learn basic first-aid principles, keep emergency contacts handy, and seek emergency help for life-threatening situations.', summaryNe: 'प्राथमिक उपचारका आधारभूत कुरा सिक्नुहोस्, आपतकालीन सम्पर्क राख्नुहोस् र ज्यान जोखिममा हुँदा तुरुन्त सहायता लिनुहोस्।', points: 10 },
]

export default function GeneralCare() {
  const { language } = useApp()
  const [completed, setCompleted] = useState([])
  const [balance, setBalance] = useState(0)
  const [history, setHistory] = useState([])
  const [level, setLevel] = useState('Newcomer')
  const [badges, setBadges] = useState([])
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState('')

  const L = (en, ne) => language === 'ne' ? ne : en
  useEffect(() => {
    api.rewards().then((data) => { setBalance(data.balance); setCompleted(data.completed || []); setHistory(data.history || []); setLevel(data.level?.name || 'Newcomer'); setBadges(data.badges || []) }).catch(() => {})
  }, [])

  const complete = async (id) => {
    if (completed.includes(id) || busy) return
    setBusy(id)
    setNotice('')
    try {
      const result = await api.earnReward(id)
      setBalance(result.balance)
      setHistory(result.history || [])
      setLevel(result.level?.name || 'Newcomer')
      setBadges(result.badges || [])
      setCompleted((items) => [...items, id])
      setNotice(result.awarded ? L(`Nice work! +${result.awarded} points added to your rewards.`, `राम्रो काम! तपाईंको पुरस्कारमा ${result.awarded} अंक थपियो।`) : L('This topic is already in your learning history.', 'यो विषय तपाईंको सिकाइ इतिहासमा पहिले नै छ।'))
    } catch (error) {
      setNotice(error.message)
    } finally { setBusy('') }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-emerald-50 via-teal-50 to-sky-50 border border-emerald-100">
        <div className="pill bg-white text-emerald-700 border border-emerald-100">🌿 GeneralCare · {L('Health for everyone', 'सबैका लागि स्वास्थ्य')}</div>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">{L('Everyday health, made easier.', 'दैनिक स्वास्थ्यलाई सहज बनाऔँ।')}</h1>
        <p className="mt-3 max-w-2xl text-slate-600 leading-relaxed">{L('A welcoming space for prevention, nutrition, movement, mental wellbeing, check-ups, and knowing when to seek care.', 'रोकथाम, पोषण, गतिविधि, मानसिक स्वास्थ्य, नियमित जाँच र उपचार कहिले खोज्ने भन्नेबारे सबैका लागि उपयोगी जानकारी।')}</p>
      </div>

      <Card className="mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3"><div className="rounded-2xl bg-amber-50 text-amber-700 p-3"><Gift size={24} /></div><div><div className="font-bold text-slate-900">{L('Your wellness rewards', 'तपाईंका स्वास्थ्य पुरस्कार')}</div><div className="text-sm text-slate-500">{L('Earn points by learning. Each topic can be completed once.', 'सिकेर अंक कमाउनुहोस्। प्रत्येक विषय एक पटक पूरा गर्न सकिन्छ।')}</div></div></div>
          <div className="text-right"><div className="text-3xl font-extrabold text-emerald-700 tabular-nums">{balance}</div><div className="text-xs font-semibold text-slate-500">{L('POINTS', 'अंक')}</div></div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.min(100, completed.length / TOPICS.length * 100)}%` }} /></div>
        <div className="mt-2 text-xs text-slate-500">{completed.length} / {TOPICS.length} {L('topics completed', 'विषय पूरा')}</div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="pill bg-emerald-50 text-emerald-800">{L('Level', 'स्तर')}: {completed.length >= 6 ? 'Knowledge Champion' : completed.length >= 4 ? 'Wellness Learner' : completed.length >= 2 ? 'Health Explorer' : 'Newcomer'}</span>
          {completed.length >= 1 && <span className="pill bg-amber-50 text-amber-800">🏅 {L('First Step', 'पहिलो कदम')}</span>}
          {completed.length >= 2 && <span className="pill bg-amber-50 text-amber-800">🏅 {L('Curious Mind', 'जिज्ञासु मन')}</span>}
          {completed.length >= 4 && <span className="pill bg-amber-50 text-amber-800">🏅 {L('Wellness Learner', 'स्वास्थ्य विद्यार्थी')}</span>}
          {completed.length >= 6 && <span className="pill bg-amber-50 text-amber-800">🏅 {L('Knowledge Champion', 'ज्ञान च्याम्पियन')}</span>}
        </div>
        {notice && <p role="status" className="mt-3 text-sm font-medium text-emerald-700">{notice}</p>}
      </Card>

      <div className="mt-8 flex items-center gap-2"><BookOpen size={19} className="text-emerald-700" /><h2 className="text-xl font-bold text-slate-900">{L('Explore health topics', 'स्वास्थ्य विषयहरू हेर्नुहोस्')}</h2></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((topic) => { const Icon = topic.icon; const done = completed.includes(topic.id); return (
          <Card key={topic.id} className="p-5">
            <div className="flex items-start justify-between"><div className="rounded-2xl bg-emerald-50 text-emerald-700 p-3"><Icon size={21} /></div>{done && <span className="pill bg-emerald-50 text-emerald-700"><CheckCircle2 size={13} /> {L('Completed', 'पूरा')}</span>}</div>
            <h3 className="mt-4 font-bold text-slate-900">{L(topic.title, topic.titleNe)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{L(topic.summary, topic.summaryNe)}</p>
            <button disabled={done || !!busy} onClick={() => complete(topic.id)} className="btn-primary mt-5 w-full justify-center disabled:opacity-60">{done ? L('Points earned', 'अंक प्राप्त') : busy === topic.id ? L('Saving…', 'सुरक्षित गर्दै…') : L('Mark as learned · +10 points', 'सिकेको चिन्ह लगाउनुहोस् · +१० अंक')}</button>
          </Card>
        )})}
      </div>
      <Card className="mt-8 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">{L('Your achievements', 'तपाईंका उपलब्धिहरू')}</h2>
            <p className="mt-1 text-sm text-slate-500">{L('Progress is saved to your account.', 'प्रगति तपाईंको खातामा सुरक्षित हुन्छ।')}</p>
          </div>
          <span className="pill bg-emerald-50 text-emerald-800">{level}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {badges.length ? badges.map((badge) => <span key={badge.id} className="pill bg-amber-50 text-amber-800">🏅 {badge.name}</span>) : <span className="text-sm text-slate-500">{L('Complete a topic to unlock your first badge.', 'पहिलो ब्याज पाउन एउटा विषय पूरा गर्नुहोस्।')}</span>}
        </div>
        <h3 className="mt-5 text-sm font-bold text-slate-800">{L('Recent points history', 'हालैको अंक इतिहास')}</h3>
        {history.length ? <div className="mt-2 divide-y divide-slate-100">{history.slice(0, 8).map((event) => <div key={event.action_key} className="flex items-center justify-between gap-3 py-2 text-sm"><span className="capitalize text-slate-600">{event.action_key}</span><span className="font-bold text-emerald-700">+{event.points}</span></div>)}</div> : <p className="mt-2 text-sm text-slate-500">{L('Your completed learning topics will appear here.', 'तपाईंले पूरा गरेका सिकाइ विषय यहाँ देखिनेछन्।')}</p>}
      </Card>
      <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900"><strong>{L('A note about rewards:', 'पुरस्कारबारे जानकारी:')}</strong> {L('Points are for learning and engagement only. They are not medical advice, cannot be exchanged for healthcare, and never replace professional care.', 'अंक सिकाइ र सहभागिताका लागि मात्र हुन्। यी चिकित्सा सल्लाह होइनन्, स्वास्थ्य सेवासँग साट्न मिल्दैन र विशेषज्ञ उपचारको विकल्प होइनन्।')}</div>
      <Disclaimer className="mt-8" />
    </div>
  )
}
