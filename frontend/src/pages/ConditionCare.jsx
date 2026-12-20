import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity, Bell, CalendarClock, CheckCircle2, ClipboardList, FileText,
  FolderOpen, NotebookPen, Plus, Sparkles, Trash2, Upload,
} from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { Card, Disclaimer, ModuleChip } from '../components/UI'

const CONDITION_EDUCATION = [
  { id: 'cond-hypertension-management', emoji: '❤️', key: 'hypertension', en: 'Living with hypertension', ne: 'उच्च रक्तचापसँग जीवन' },
  { id: 'cond-diabetes-management', emoji: '🩸', key: 'diabetes', en: 'Living with diabetes', ne: 'मधुमेहसँग जीवन' },
  { id: 'cond-asthma', emoji: '🌬️', key: 'asthma', en: 'Asthma education', ne: 'दमा शिक्षा' },
  { id: 'cond-adherence', emoji: '💊', key: 'adherence', en: 'Medication adherence', ne: 'औषधि नियमितता' },
]

export default function ConditionCare() {
  const { language } = useApp()
  const L = (en, ne) => (language === 'ne' ? ne : en)
  const [docs, setDocs] = useState([])
  const [reminders, setReminders] = useState([])
  const [topics, setTopics] = useState([])
  const [newReminder, setNewReminder] = useState({ title: '', rtype: 'appointment', notes: '' })
  const [questions, setQuestions] = useState([])
  const [openEdu, setOpenEdu] = useState(null)

  const refresh = () => {
    api.documents().then(setDocs).catch(() => {})
    api.reminders().then(setReminders).catch(() => {})
    api.topics('condition', language).then(setTopics).catch(() => {})
  }

  useEffect(refresh, [language])

  const addReminder = async (e) => {
    e.preventDefault()
    if (!newReminder.title.trim()) return
    await api.createReminder({ ...newReminder, due_at: new Date(Date.now() + 86400000).toISOString() })
    setNewReminder({ title: '', rtype: 'appointment', notes: '' })
    refresh()
  }

  const buildQuestions = () => {
    setQuestions([
      L('What is my current condition called, in simple words?', 'मेरो अवस्थालाई सरल शब्दमा के भनिन्छ?'),
      L('What does each of my medicines do, and for how long?', 'मेरो प्रत्येक औषधिले के गर्छ, र कति समयसम्म?'),
      L('What do my latest lab numbers mean?', 'मेरो नयाँ जाँच नतिजाको अर्थ के हो?'),
      L('Which warning signs mean I should come sooner?', 'कुन चेतावनी संकेतमा छिटो फर्कने?'),
      L('What lifestyle changes matter most in my case?', 'मेरो अवस्थामा कुन जीवनशैली परिवर्तन सबैभन्दा महत्त्वपूर्ण छ?'),
      L('Are there cheaper generic options for my medicines?', 'मेरो औषधिका लागि सस्तो जेनेरिक विकल्प छ?'),
    ])
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 mod-condition">
      {/* header */}
      <div className="rounded-3xl p-8 sm:p-10 mod-card mod-condition">
        <div className="pill bg-white/70 text-violet-700 border border-violet-200">
          🩺 ConditionCare · {L('Organized · Informed · In control', 'व्यवस्थित · सूचित · नियन्त्रणमा')}
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">
          {L('Your health record, finally in order', 'तपाईंको स्वास्थ्य अभिलेख, अन्ततः व्यवस्थित')}
        </h1>
        <p className="mt-3 text-slate-600 max-w-2xl leading-relaxed">
          {L(
            'Store reports, organize prescriptions and reminders, understand your results in plain language, and walk into every appointment prepared.',
            'रिपोर्ट सुरक्षित राख्नुहोस्, पर्ची र रिमाइन्डर व्यवस्थित गर्नुहोस्, नतिजा सरल भाषामा बुझ्नुहोस्, र हरेक भेटमा तयारीसहित जानुहोस्।'
          )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/documents" className="mod-btn inline-flex items-center gap-2">
            <Upload size={17} /> {L('Upload report', 'रिपोर्ट अपलोड')}
          </Link>
          <Link to="/assistant" className="btn-secondary">
            <Sparkles size={17} /> {L('Ask the assistant', 'सहायकलाई सोध्नुहोस्')}
          </Link>
        </div>
      </div>

      {/* timeline */}
      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card className="p-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FolderOpen size={18} className="text-violet-600" />
              {L('Medical timeline', 'चिकित्सा समयरेखा')}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {L('Reports and events, newest first.', 'रिपोर्ट र घटनाहरू, नयाँपहिलेको क्रममा।')}
            </p>
            <div className="mt-5 relative border-l-2 border-violet-100 pl-6 space-y-5">
              {docs.length === 0 && (
                <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">
                  {L('No reports yet — upload one or load a sample from Documents.', 'अहिले रिपोर्ट छैन — अपलोड गर्नुहोस् वा कागजात पृष्ठबाट नमुना लोड गर्नुहोस्।')}
                </div>
              )}
              {docs.map((d) => (
                <div key={d.id} className="relative">
                  <div className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full bg-violet-500 border-2 border-white shadow" />
                  <div className="rounded-2xl border border-slate-100 px-4 py-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                        <FileText size={15} className="text-violet-600" /> {d.filename}
                      </div>
                      <span className="pill bg-violet-50 text-violet-700">
                        {d.doc_type === 'prescription' ? L('Prescription', 'पर्ची') : L('Report', 'रिपोर्ट')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {new Date(d.created_at).toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US')} ·{' '}
                      {d.extraction_mode === 'sample' ? L('SAMPLE DATA', 'नमुना डाटा') : d.extraction_mode}
                    </div>
                    <Link to="/documents" className="text-xs text-violet-600 font-semibold mt-2 inline-block hover:underline">
                      {L('Open & explain simply →', 'खोल्नुहोस् र सरल बुझाउनुहोस् →')}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* education */}
          <Card className="p-6 mt-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <NotebookPen size={18} className="text-violet-600" />
              {L('Learn about your condition', 'आफ्नो रोगबारे जान्नुहोस्')}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {CONDITION_EDUCATION.map((edu) => {
                const topic = topics.find((tk) => tk.id === edu.id)
                return (
                  <button
                    key={edu.id}
                    onClick={() => setOpenEdu(openEdu === edu.id ? null : edu.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      openEdu === edu.id ? 'border-violet-300 bg-violet-50/50 ring-2 ring-violet-200' : 'border-slate-100 hover:border-violet-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{edu.emoji}</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {language === 'ne' ? edu.ne : edu.en}
                      </span>
                    </div>
                    {openEdu === edu.id && topic && (
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed fade-up">{topic.answer}</p>
                    )}
                  </button>
                )
              })}
            </div>
          </Card>
        </div>

        {/* right column */}
        <div className="lg:col-span-2 space-y-6">
          {/* reminders */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bell size={18} className="text-violet-600" /> {L('Reminders', 'रिमाइन्डर')}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {L('Reminders repeat only what your doctor approved.', 'रिमाइन्डरले डाक्टरले स्वीकृत कुरा मात्र दोहो्याउँछ।')}
            </p>

            <form onSubmit={addReminder} className="mt-4 space-y-2.5">
              <input
                className="input"
                placeholder={L('e.g. Visit cardiologist', 'जस्तै कार्डियोलोजिस्ट भेट')}
                value={newReminder.title}
                onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
              />
              <div className="flex gap-2.5">
                <select
                  className="input"
                  value={newReminder.rtype}
                  onChange={(e) => setNewReminder({ ...newReminder, rtype: e.target.value })}
                >
                  <option value="appointment">{L('Appointment', 'भेटघाट')}</option>
                  <option value="medication">{L('Medicine', 'औषधि')}</option>
                  <option value="followup">{L('Follow-up', 'फलोअप')}</option>
                  <option value="careplan">{L('Care plan', 'केयर प्लान')}</option>
                </select>
                <button className="btn-primary shrink-0" type="submit">
                  <Plus size={16} /> {L('Add', 'थप्नुहोस्')}
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2.5">
              {reminders.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition ${
                    r.done ? 'border-slate-100 bg-slate-50 opacity-60' : 'border-slate-100'
                  }`}
                >
                  <button
                    onClick={async () => { await api.toggleReminder(r.id); refresh() }}
                    className={`shrink-0 rounded-full p-1.5 ${r.done ? 'text-emerald-600 bg-emerald-50' : 'text-slate-300 hover:text-emerald-600'}`}
                    aria-label="toggle"
                  >
                    <CheckCircle2 size={19} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-semibold truncate ${r.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                      {r.title}
                    </div>
                    <div className="text-xs text-slate-400">
                      {new Date(r.due_at).toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', { month: 'short', day: 'numeric' })}
                      {' · '}
                      {r.rtype === 'medication' ? L('Medicine', 'औषधि') : r.rtype === 'appointment' ? L('Appointment', 'भेटघाट') : r.rtype === 'followup' ? L('Follow-up', 'फलोअप') : L('Care plan', 'केयर प्लान')}
                    </div>
                  </div>
                  <button
                    onClick={async () => { await api.deleteReminder(r.id); refresh() }}
                    className="text-slate-300 hover:text-red-500 p-1"
                    aria-label="delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {reminders.length === 0 && (
                <div className="text-center py-5 text-sm text-slate-400 rounded-xl border border-dashed border-slate-200">
                  {L('No reminders yet.', 'अहिले रिमाइन्डर छैन।')}
                </div>
              )}
            </div>
          </Card>

          {/* questions for doctor */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList size={18} className="text-violet-600" /> {L('Questions for your doctor', 'डाक्टरका लागि प्रश्नहरू')}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {L('Prepare before your visit — better questions, better care.', 'भेटअघि तयारी गर्नुहोस् — राम्रो प्रश्न, राम्रो हेरचाह।')}
            </p>
            <button className="btn-primary mt-4 w-full" onClick={buildQuestions}>
              <Sparkles size={16} /> {L('Generate my question list', 'मेरो प्रश्न सूची बनाउनुहोस्')}
            </button>
            {questions.length > 0 && (
              <ul className="mt-4 space-y-2.5 fade-up">
                {questions.map((q, i) => (
                  <li key={i} className="flex gap-2.5 rounded-xl bg-violet-50/60 border border-violet-100 px-3.5 py-2.5 text-sm text-slate-700">
                    <span className="font-bold text-violet-600 shrink-0">{i + 1}.</span> {q}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* status card */}
          <Card className="p-6 bg-gradient-to-br from-violet-50 to-white border-violet-100">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Activity size={18} className="text-violet-600" /> {L('Your care at a glance', 'एक नजरमा तपाईंको हेरचाह')}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white border border-violet-100 px-4 py-3.5 text-center">
                <div className="text-2xl font-extrabold text-violet-700">{docs.length}</div>
                <div className="text-xs text-slate-500 mt-1">{L('Reports stored', 'रिपोर्ट')}</div>
              </div>
              <div className="rounded-2xl bg-white border border-violet-100 px-4 py-3.5 text-center">
                <div className="text-2xl font-extrabold text-violet-700">{reminders.filter((r) => !r.done).length}</div>
                <div className="text-xs text-slate-500 mt-1">{L('Active reminders', 'सक्रिय रिमाइन्डर')}</div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Disclaimer className="mt-8" />
    </div>
  )
}
