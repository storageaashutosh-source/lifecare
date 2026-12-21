import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, FileText, Loader2, Printer, ShieldCheck } from 'lucide-react'
import { api } from '../lib/api'
import { Card } from '../components/UI'

function dateLabel(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

export default function ReportAccess() {
  const started = useRef(false)
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (started.current) return
    started.current = true
    const token = window.location.hash.slice(1)
    // Remove the bearer token from the visible URL/history before redeeming it.
    window.history.replaceState(window.history.state, '', window.location.pathname)
    if (!token) {
      setError('No one-time report code was found. Ask the patient to create a new QR code.')
      setLoading(false)
      return
    }
    api.redeemReportAccess(token)
      .then(setReport)
      .catch((e) => setError(e.message || 'This code is invalid, expired, or already used.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-brand-50 p-3 text-brand-700"><ShieldCheck size={24} /></div>
        <div>
          <div className="text-sm font-bold text-brand-700">AASHRAYA · SECURE SHARE</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Patient health report</h1>
        </div>
      </div>

      {loading && (
        <Card className="mt-6 p-10 text-center">
          <Loader2 className="mx-auto animate-spin text-brand-600" size={28} />
          <p className="mt-3 text-sm text-slate-600">Securely redeeming the one-time code…</p>
        </Card>
      )}

      {error && !loading && (
        <Card className="mt-6 p-6">
          <div className="flex items-start gap-3 text-amber-800">
            <AlertTriangle className="shrink-0 mt-0.5" />
            <div>
              <h2 className="font-bold">Report unavailable</h2>
              <p className="mt-1 text-sm">{error}</p>
              <p className="mt-2 text-sm">For privacy, each QR code works once and expires after five minutes. Ask the patient to generate a new one.</p>
            </div>
          </div>
        </Card>
      )}

      {report && (
        <>
          <Card className="mt-6 p-6">
            <div className="flex flex-wrap justify-between gap-3 items-start">
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500 font-bold">Patient</div>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{report.patient.full_name}</h2>
                <p className="mt-1 text-xs text-slate-500">Generated {dateLabel(report.generated_at)}</p>
              </div>
              <button className="btn-primary" onClick={() => window.print()}>
                <Printer size={16} /> Print report
              </button>
            </div>
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{report.report_scope}</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-xl font-extrabold">{report.counts.documents}</div><div className="text-xs text-slate-500">Documents</div></div>
              <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-xl font-extrabold">{report.counts.reminders}</div><div className="text-xs text-slate-500">Reminders</div></div>
              <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-xl font-extrabold">{report.counts.assistant_messages_included}</div><div className="text-xs text-slate-500">Assistant messages</div></div>
            </div>
          </Card>

          <Card className="mt-5 p-6">
            <h2 className="font-bold text-slate-900 flex items-center gap-2"><FileText size={18} /> Medical documents and reports</h2>
            {report.documents.length ? report.documents.map((doc, i) => (
              <section key={i} className="mt-4 rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-semibold text-slate-800">{doc.filename}</h3>
                  <span className="text-xs text-slate-500">{doc.type} · {dateLabel(doc.uploaded_at)}</span>
                </div>
                <div className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{doc.extracted_text || 'No extracted text is available.'}</div>
                <div className="mt-2 text-xs text-slate-400">Extraction: {doc.extraction_mode}</div>
              </section>
            )) : <p className="mt-3 text-sm text-slate-500">No medical documents are stored in this Aashraya account.</p>}
          </Card>

          <Card className="mt-5 p-6">
            <h2 className="font-bold text-slate-900">Care reminders and follow-ups</h2>
            {report.reminders.length ? (
              <div className="mt-3 space-y-2">
                {report.reminders.map((item, i) => (
                  <div key={i} className="rounded-xl border border-slate-100 p-3">
                    <div className="flex justify-between gap-3"><span className="font-semibold text-sm">{item.title}</span><span className="text-xs text-slate-500">{item.completed ? 'Completed' : 'Pending'}</span></div>
                    <p className="mt-1 text-xs text-slate-500">{item.type} · {dateLabel(item.due_at)}</p>
                    {item.notes && <p className="mt-2 text-sm text-slate-600">{item.notes}</p>}
                  </div>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-slate-500">No reminders are stored.</p>}
          </Card>

          <Card className="mt-5 p-6">
            <h2 className="font-bold text-slate-900">Health assistant conversation history</h2>
            <p className="mt-1 text-xs text-slate-500">Up to the latest 100 non-anonymous messages saved to this account.</p>
            {report.health_assistant_history.length ? (
              <div className="mt-3 space-y-3">
                {report.health_assistant_history.map((item, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500"><span className="font-bold uppercase">{item.role} · {item.module}</span><span>{dateLabel(item.created_at)}</span></div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">{item.message}</p>
                  </div>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-slate-500">No saved assistant conversation history.</p>}
          </Card>

          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
            <strong>Clinical safety:</strong> {report.disclaimer} Confirm the patient’s identity and obtain consent before using or storing this information. Do not rely on this report alone for diagnosis or treatment.
          </div>
        </>
      )}
    </div>
  )
}
