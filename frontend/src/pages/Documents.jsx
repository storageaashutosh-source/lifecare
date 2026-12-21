import { useEffect, useRef, useState } from 'react'
import {
  BookOpen, FileText, HelpCircle, Languages, Loader2, QrCode, ScrollText, ShieldCheck, Trash2, Upload, X,
} from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { Card, DemoBadge, Disclaimer } from '../components/UI'

const EXTRACTION_LABELS = {
  'pdf-text': { en: 'PDF text extraction (real)', ne: 'PDF पाठ निकासी (वास्तविक)' },
  'text': { en: 'Text file (real)', ne: 'पाठ फाइल (वास्तविक)' },
  'ocr': { en: 'OCR (real)', ne: 'OCR (वास्तविक)' },
  'ocr-demo': { en: 'OCR demo mode (clearly labelled)', ne: 'OCR डेमो मोड (स्पष्ट)' },
  'sample': { en: 'SAMPLE DATA (clearly labelled)', ne: 'नमुना डाटा (स्पष्ट)' },
}

export default function Documents() {
  const { language, t } = useApp()
  const L = (en, ne) => (language === 'ne' ? ne : en)
  const [docs, setDocs] = useState([])
  const [samples, setSamples] = useState([])
  const [selected, setSelected] = useState(null)
  const [simplified, setSimplified] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [shareConsent, setShareConsent] = useState(false)
  const [share, setShare] = useState(null)
  const [shareBusy, setShareBusy] = useState(false)
  const [shareError, setShareError] = useState('')
  const [shareRevokeBusy, setShareRevokeBusy] = useState(false)
  const fileRef = useRef(null)

  const refresh = () => {
    api.documents().then(setDocs).catch(() => {})
    api.samples().then((s) => setSamples(s.samples || [])).catch(() => {})
  }
  useEffect(refresh, [])

  const upload = async (file) => {
    if (!file) return
    setBusy(true)
    setError('')
    setSimplified(null)
    try {
      const doc = await api.uploadDocument(file)
      setSelected(doc)
      refresh()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const loadSample = async (id) => {
    setBusy(true)
    setError('')
    setSimplified(null)
    try {
      const doc = await api.loadSampleDocument(id)
      setSelected(doc)
      refresh()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const createShareCode = async () => {
    setShareBusy(true)
    setShareError('')
    setShare(null)
    try {
      const result = await api.createReportAccess()
      setShare(result)
    } catch (e) {
      setShareError(e.message)
    } finally {
      setShareBusy(false)
    }
  }

  const revokeShareCode = async () => {
    if (!share?.access_url) {
      setShare(null)
      setShareConsent(false)
      return
    }
    const token = new URL(share.access_url).hash.slice(1)
    setShareRevokeBusy(true)
    setShareError('')
    try {
      await api.revokeReportAccess(token)
      setShare(null)
      setShareConsent(false)
    } catch (e) {
      setShareError(L('Could not revoke the code. It will still expire automatically in five minutes.', 'कोड रद्द गर्न सकिएन। यो पाँच मिनेटमा स्वतः निष्क्रिय हुनेछ।'))
    } finally {
      setShareRevokeBusy(false)
    }
  }

  const explain = async () => {
    if (!selected) return
    setBusy(true)
    try {
      const res = await api.simplified(selected.id, language)
      setSimplified(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="pill bg-sky2-50 text-sky2-700">{t('doc.title')}</div>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900">{t('doc.title')}</h1>
          <p className="mt-2 text-slate-500 max-w-2xl leading-relaxed">{t('doc.uploadHint')}</p>
        </div>
        <div className="flex gap-2">
          <span className="pill bg-white border border-slate-200 text-slate-500">
            <Languages size={12} /> {L('Explains in EN + NE', 'EN + NE व्याख्या')}
          </span>
        </div>
      </div>

      <Card className="mt-6 p-6 border border-brand-100">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-brand-50 p-3 text-brand-700"><QrCode size={22} /></div>
          <div className="flex-1">
            <h2 className="font-bold text-slate-900">{L('One-time QR health report', 'एकपटक प्रयोग हुने QR स्वास्थ्य रिपोर्ट')}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{L('Let a doctor or health professional scan a secure code to view the records saved in your Aashraya account: uploaded reports, reminders and saved assistant history.', 'डाक्टर वा स्वास्थ्यकर्मीलाई सुरक्षित कोड स्क्यान गरी Aashraya खातामा सुरक्षित रिपोर्ट, रिमाइन्डर र सहायक इतिहास हेर्न दिनुहोस्।')}</p>
          </div>
        </div>
        <label className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <input type="checkbox" className="mt-1" checked={shareConsent} onChange={(e) => { setShareConsent(e.target.checked); setShare(null) }} />
          <span>{L('I understand that anyone who scans this QR code can view my complete Aashraya health records. I will show it only to the intended healthcare professional.', 'यो QR स्क्यान गर्ने व्यक्तिले मेरो Aashraya स्वास्थ्य रेकर्ड हेर्न सक्छ भन्ने बुझें। म यो कोड चाहेको स्वास्थ्यकर्मीलाई मात्र देखाउनेछु।')}</span>
        </label>
        <button className="btn-primary mt-4" onClick={createShareCode} disabled={!shareConsent || shareBusy}>
          {shareBusy ? <Loader2 size={16} className="animate-spin" /> : <QrCode size={16} />}
          {L('Generate one-time QR code', 'एकपटक प्रयोग हुने QR बनाउनुहोस्')}
        </button>
        {shareError && <p className="mt-3 text-sm text-red-600">{shareError}</p>}
        {share && (
          <div className="mt-5 flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-slate-200 p-4">
            <img src={share.qr_data_url} alt="One-time health report QR code" className="h-48 w-48 rounded-lg border border-slate-100 bg-white p-2" />
            <div className="text-center sm:text-left">
              <div className="font-bold text-slate-900 flex items-center gap-2"><ShieldCheck size={17} className="text-emerald-600" /> {L('Ready to scan', 'स्क्यान गर्न तयार')}</div>
              <p className="mt-1 text-sm text-slate-600">{L('Valid for five minutes and can be redeemed only once. The code is consumed when opened.', 'पाँच मिनेटसम्म मान्य र एकपटक मात्र प्रयोग गर्न मिल्छ। खोल्नेबित्तिकै कोड प्रयोग भएको मानिन्छ।')}</p>
              <p className="mt-2 text-xs text-slate-500">{L('Expires', 'म्याद समाप्त')}: {new Date(share.expires_at).toLocaleTimeString()}</p>
              <button className="btn-secondary mt-3" onClick={revokeShareCode} disabled={shareRevokeBusy}>{shareRevokeBusy ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}{L('Revoke and close QR', 'रद्द गरेर QR बन्द गर्नुहोस्')}</button>
            </div>
          </div>
        )}
        <p className="mt-3 text-xs text-slate-500">{L('Only data saved in this Aashraya account is included. It does not retrieve records from hospitals or national health systems. Do not use sample/demo records as real medical history.', 'Aashraya खातामा सुरक्षित डाटा मात्र समावेश हुन्छ। अस्पताल वा राष्ट्रिय स्वास्थ्य प्रणालीबाट रेकर्ड ल्याउँदैन। नमुना डाटालाई वास्तविक स्वास्थ्य इतिहास नमान्नुहोस्।')}</p>
      </Card>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        {/* left: upload + list */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Upload size={18} className="text-sky2-600" /> {t('doc.upload')}
            </h2>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="mt-4 w-full rounded-2xl border-2 border-dashed border-sky2-200 bg-sky2-50/40 px-4 py-8 text-center hover:border-sky2-400 transition"
            >
              {busy ? (
                <Loader2 size={26} className="mx-auto text-sky2-500 animate-spin" />
              ) : (
                <Upload size={26} className="mx-auto text-sky2-500" />
              )}
              <div className="mt-2.5 font-semibold text-slate-700 text-sm">
                {L('Click to choose a file', 'फाइल छान्न क्लिक गर्नुहोस्')}
              </div>
              <div className="mt-1 text-xs text-slate-400">PDF · TXT · PNG · JPG · {L('up to 10 MB', '१० MB सम्म')}</div>
            </button>
            <input
              ref={fileRef}
              type="file"
              hidden
              accept=".pdf,.txt,.md,.csv,.log,.png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff"
              onChange={(e) => upload(e.target.files?.[0])}
            />

            <div className="mt-5">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                {t('doc.trySamples')}
              </div>
              <div className="mt-2.5 space-y-2">
                {samples.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => loadSample(s.id)}
                    className="w-full flex items-center gap-3 rounded-2xl border border-slate-100 px-3.5 py-3 text-left hover:border-sky2-200 transition"
                  >
                    <ScrollText size={17} className="text-sky2-600 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-800 truncate">
                        {language === 'ne' ? s.label_ne : s.label}
                      </div>
                      <div className="text-xs text-slate-400">{s.doc_type}</div>
                    </div>
                    <DemoBadge mode="sample" />
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <FileText size={18} className="text-slate-500" /> {L('My documents', 'मेरो कागजात')}
            </h2>
            <div className="mt-3 space-y-2 max-h-[320px] overflow-y-auto">
              {docs.map((d) => (
                <div
                  key={d.id}
                  className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 cursor-pointer transition ${
                    selected?.id === d.id ? 'border-sky2-300 bg-sky2-50/50 ring-2 ring-sky2-100' : 'border-slate-100 hover:border-sky2-200'
                  }`}
                  onClick={() => { setSelected(d); setSimplified(null) }}
                >
                  <FileText size={16} className="text-sky2-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 truncate">{d.filename}</div>
                    <div className="text-xs text-slate-400">
                      {new Date(d.created_at).toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US')}
                    </div>
                  </div>
                  <button
                    className="text-slate-300 hover:text-red-500 p-1"
                    onClick={async (e) => {
                      e.stopPropagation()
                      await api.deleteDocument(d.id)
                      if (selected?.id === d.id) { setSelected(null); setSimplified(null) }
                      refresh()
                    }}
                    aria-label="delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {docs.length === 0 && (
                <div className="text-center py-6 text-sm text-slate-400">
                  {L('No documents yet.', 'अहिले कागजात छैन।')}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* right: viewer */}
        <div className="lg:col-span-3 space-y-6">
          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 flex items-start gap-2">
              <X size={16} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}

          {!selected ? (
            <Card className="p-12 text-center">
              <div className="text-5xl">📄</div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">
                {L('Select or upload a document', 'कागजात चयन वा अपलोड गर्नुहोस्')}
              </h2>
              <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                {L(
                  'Then use “Explain simply” to see findings, glossary and questions for your doctor — in Nepali or English.',
                  'त्यसपछि "सरल भाषामा बुझाउनुहोस्" प्रयोग गरी नतिजा, शब्दावली र डाक्टरका प्रश्न हेर्नुहोस् — नेपाली वा अंग्रेजीमा।'
                )}
              </p>
            </Card>
          ) : (
            <>
              <Card className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{selected.filename}</h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="pill bg-slate-100 text-slate-600">
                        {t('doc.mode')}: {(EXTRACTION_LABELS[selected.extraction_mode] || {})[language] || selected.extraction_mode}
                      </span>
                      {['sample', 'ocr-demo'].includes(selected.extraction_mode) && (
                        <DemoBadge mode={selected.extraction_mode} />
                      )}
                    </div>
                  </div>
                  <button className="btn-primary" onClick={explain} disabled={busy}>
                    {busy ? <Loader2 size={16} className="animate-spin" /> : <ScrollText size={16} />}
                    {t('doc.explain')}
                  </button>
                </div>

                <div className="mt-5">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {t('doc.extracted')}
                  </div>
                  <pre className="mt-2 rounded-2xl bg-slate-50 border border-slate-100 p-4 text-xs text-slate-600 leading-relaxed whitespace-pre-wrap max-h-[280px] overflow-y-auto">
                    {selected.extracted_text}
                  </pre>
                </div>
              </Card>

              {simplified && (
                <Card className="p-6 fade-up">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen size={18} className="text-brand-600" />
                    {t('doc.explain')} — {language === 'ne' ? 'नेपाली' : 'English'}
                  </h2>
                  <p className="mt-3 text-sm text-slate-700 leading-relaxed rounded-2xl bg-brand-50/60 border border-brand-100 p-4">
                    {simplified.summary}
                  </p>

                  {simplified.findings.length > 0 && (
                    <div className="mt-6">
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                        {t('doc.findings')}
                      </div>
                      <div className="mt-3 space-y-3">
                        {simplified.findings.map((f, i) => (
                          <div key={i} className="rounded-2xl border border-slate-100 px-4 py-3.5">
                            <div className="font-bold text-slate-900 text-sm">{f.label}</div>
                            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {simplified.glossary.length > 0 && (
                    <div className="mt-6">
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                        {t('doc.glossary')}
                      </div>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {simplified.glossary.map((g, i) => (
                          <div key={i} className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3">
                            <div className="font-semibold text-slate-800 text-sm">{g.term}</div>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{g.plain}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                      <HelpCircle size={13} /> {t('doc.questions')}
                    </div>
                    <ul className="mt-3 space-y-2">
                      {simplified.questions_for_doctor.map((q, i) => (
                        <li key={i} className="flex gap-2.5 rounded-xl bg-sky2-50/60 border border-sky2-100 px-3.5 py-2.5 text-sm text-slate-700">
                          <span className="font-bold text-sky2-600 shrink-0">{i + 1}.</span> {q}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800 leading-relaxed">
                    {simplified.disclaimer}
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>

      <Disclaimer className="mt-8" />
    </div>
  )
}
