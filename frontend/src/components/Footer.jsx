import { Link } from 'react-router-dom'
import { AlertTriangle, HeartPulse, Phone } from 'lucide-react'
import Logo from './Logo'
import { useApp } from '../context/AppContext'

export default function Footer() {
  const { t, language } = useApp()
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <Logo className="h-8 w-8" />
              <div className="font-extrabold text-lg text-slate-900">
                LIFE<span className="text-brand-600">CARE</span>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-500 max-w-md leading-relaxed">
              {language === 'ne'
                ? 'Aashraya ले स्वास्थ्य सूचना असमानता घटाउन र नेपालका अपर्याप्त सेवा प्राप्त समूहका लागि स्वास्थ्य जानकारी सहज बनाउन काम गर्छ।'
                : 'Aashraya works to reduce healthcare information inequality and make health information accessible to underserved population groups in Nepal.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="pill bg-brand-50 text-brand-700"><HeartPulse size={13} /> WHO · MoHP Nepal · UNICEF</span>
              <span className="pill bg-sky2-50 text-sky2-700">Nepali + English</span>
            </div>
          </div>

          <div>
            <div className="text-sm font-bold text-slate-900 mb-3">{t('nav.home')}</div>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link className="hover:text-brand-700" to="/youth">{t('mod.youth')}</Link></li>
              <li><Link className="hover:text-brand-700" to="/elder">{t('mod.elder')}</Link></li>
              <li><Link className="hover:text-brand-700" to="/condition">{t('mod.condition')}</Link></li>
              <li><Link className="hover:text-brand-700" to="/directory">{t('nav.directory')}</Link></li>
            </ul>
          </div>

          <div>
            <div className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
              <Phone size={14} className="text-brand-600" />
              {language === 'ne' ? 'आपत्कालीन नम्बर (नेपाल)' : 'Emergency numbers (Nepal)'}
            </div>
            <ul className="space-y-1.5 text-sm text-slate-600">
              <li>{language === 'ne' ? 'एम्बुलेन्स' : 'Ambulance'}: <b>102</b></li>
              <li>{language === 'ne' ? 'प्रहरी' : 'Police'}: <b>100</b></li>
              <li>{language === 'ne' ? 'दमकल' : 'Fire'}: <b>101</b></li>
              <li>{language === 'ne' ? 'स्वास्थ्य सल्लाह (MoHP)' : 'Health advice (MoHP)'}: <b>1115</b></li>
              <li>{language === 'ne' ? 'मानसिक स्वास्थ्य' : 'Mental health'}: <b>1166</b></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-amber-50 border border-amber-200 p-4 flex gap-3">
          <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
          <p className="text-xs text-amber-800 leading-relaxed">
            {language === 'ne'
              ? 'अस्वीकरण: Aashraya शैक्षिक स्वास्थ्य जानकारी र साक्षरता मञ्च हो। यसले डाक्टरको स्थान लिँदैन, रोगको निदान वा औषधि व्यवस्थापन गर्दैन। यस प्रदर्शनमा प्रयोग भएका सबै डाटा स्पष्ट रूपमा चिन्ह लगाइएका नमुना हुन्। आपत्कालीन अवस्थामा १०२ मा कल गर्नुहोस्।'
              : 'Disclaimer: Aashraya is a healthcare information and literacy platform. It does not replace doctors, diagnose diseases or prescribe medication. All data used in this demonstration are clearly-labelled samples. In an emergency, call 102.'}
          </p>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>© 2026 Aashraya — {t('land.badge')}</div>
          <div className="flex items-center gap-4">
            <Link to="/directory" className="hover:text-brand-700">{t('nav.directory')}</Link>
            <Link to="/profile" className="hover:text-brand-700">{t('prof.title')}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
