import { useEffect, useState } from 'react'
import { Clock, ExternalLink, Globe2, MapPin, Phone, ShieldAlert } from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../context/AppContext'
import { Card, DemoBadge, SectionTitle } from '../components/UI'

export default function Directory() {
  const { language, t } = useApp()
  const L = (en, ne) => (language === 'ne' ? ne : en)
  const [data, setData] = useState(null)
  const [category, setCategory] = useState('')
  const [district, setDistrict] = useState('')

  useEffect(() => {
    api.directory(category, district).then(setData).catch(() => {})
  }, [category, district])

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <SectionTitle
        eyebrow={L('Verified national helplines + sample directory', 'प्रमाणित राष्ट्रिय हेल्पलाइन + नमुना निर्देशिका')}
        title={t('dir.title')}
        sub={L(
          'Real emergency numbers for Nepal, clearly-labelled sample facilities for demonstration, and links to trusted health services.',
          'नेपालका वास्तविक आपत्कालीन नम्बर, प्रदर्शनका लागि स्पष्ट नमुना संस्था, र विश्वासिलो स्वास्थ्य सेवाका लिंक।'
        )}
      />

      {/* hotlines */}
      <div className="mt-10">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Phone size={19} className="text-brand-600" /> {t('dir.hotlines')}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.hotlines || []).map((h, i) => (
            <Card key={i} className="p-5 hover:shadow-lift transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-bold text-slate-900 leading-snug">
                    {language === 'ne' ? h.name_ne : h.name}
                  </div>
                  <div className="text-3xl font-extrabold text-brand-600 tracking-wide mt-1">{h.phone}</div>
                </div>
                <div className="rounded-2xl bg-brand-50 text-brand-700 p-2.5">
                  <Phone size={17} />
                </div>
              </div>
              <p className="mt-2.5 text-sm text-slate-500 leading-relaxed">
                {language === 'ne' ? h.description_ne : h.description}
              </p>
              <div className="mt-3 text-xs text-slate-400 flex items-center gap-1.5">
                <Clock size={12} /> {h.available}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* facilities */}
      <div className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MapPin size={19} className="text-sky2-600" /> {t('dir.facilities')}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            <select className="input w-auto text-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">{t('dir.all')} — {L('All types', 'सबै प्रकार')}</option>
              {(data?.categories || []).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select className="input w-auto text-sm" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">{L('All districts', 'सबै जिल्ला')}</option>
              {(data?.districts || []).map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex gap-2.5">
          <ShieldAlert size={17} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">{t('dir.sampleNotice')}</p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.facilities || []).map((f, i) => (
            <Card key={i} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-slate-900 leading-snug">
                  {language === 'ne' ? f.name_ne : f.name}
                </h3>
                <DemoBadge mode="sample" />
              </div>
              <div className="mt-3 space-y-1.5 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-slate-400" /> {f.district}
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-slate-400" /> {f.phone}
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-slate-400" /> {f.hours}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {f.services.map((s) => (
                  <span key={s} className="pill bg-slate-50 text-slate-500 border border-slate-100">{s}</span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* real services */}
      <div className="mt-12">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Globe2 size={19} className="text-emerald-600" /> {t('dir.services')}
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {(data?.services_real || []).map((s, i) => (
            <Card key={i} className="p-5 hover:shadow-lift transition-shadow">
              <h3 className="font-bold text-slate-900 leading-snug">
                {language === 'ne' ? s.name_ne : s.name}
              </h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                {language === 'ne' ? s.description_ne : s.description}
              </p>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3.5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                {s.url.replace('https://', '')} <ExternalLink size={13} />
              </a>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
