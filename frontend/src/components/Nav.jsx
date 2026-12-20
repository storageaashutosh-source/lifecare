import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, BookOpenText, FileText, HeartPulse, Home, LayoutDashboard,
  LogOut, MapPin, Menu, Sparkles, User, X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'

export default function Nav() {
  const { user, logout } = useAuth()
  const { language, setLanguage, t } = useApp()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  // close mobile menu on navigation
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setOpen(false)
  }

  const links = user
    ? [
        { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
        { to: '/assistant', label: t('nav.assistant'), icon: Sparkles },
        { to: '/general', label: 'GeneralCare', icon: HeartPulse },
        { to: '/documents', label: t('nav.documents'), icon: FileText },
        { to: '/directory', label: t('nav.directory'), icon: MapPin },
        { to: '/profile', label: t('nav.profile'), icon: User },
      ]
    : [
        { to: '/', label: t('nav.home'), icon: Home },
        { to: '/directory', label: t('nav.directory'), icon: MapPin },
      ]

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur border-b border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <Logo className="h-9 w-9" />
            <div className="leading-tight">
              <div className="text-lg font-extrabold tracking-tight text-slate-900">
                LIFE<span className="text-brand-600">CARE</span>
              </div>
              <div className="text-[10px] font-medium text-slate-500 -mt-0.5 hidden sm:block">
                Bridging the Healthcare Information Gap
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:text-brand-700 hover:bg-slate-50'
                  }`
                }
              >
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 p-0.5 text-xs font-semibold">
              {['en', 'ne'].map((lng) => (
                <button
                  key={lng}
                  onClick={() => setLanguage(lng)}
                  className={`rounded-lg px-2.5 py-1.5 transition ${
                    language === lng ? 'bg-brand-600 text-white' : 'text-slate-500 hover:text-brand-700'
                  }`}
                  aria-label={`Switch language to ${lng}`}
                >
                  {lng === 'en' ? 'EN' : 'ने'}
                </button>
              ))}
            </div>

            {user ? (
              <button
                onClick={() => { logout(); navigate('/') }}
                className="btn-ghost hidden sm:inline-flex text-sm"
              >
                <LogOut size={16} /> {t('nav.logout')}
              </button>
            ) : (
              <Link to="/auth" className="btn-primary hidden sm:inline-flex text-sm">
                {t('nav.getStarted')}
              </Link>
            )}

            <button
              className="lg:hidden btn-ghost p-2"
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 pb-4 pt-2 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600'
                }`
              }
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}
          {user ? (
            <button
              onClick={() => { logout(); navigate('/') }}
              className="w-full text-left flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600"
            >
              <LogOut size={16} /> {t('nav.logout')}
            </button>
          ) : (
            <Link to="/auth" className="btn-primary w-full">
              {t('nav.getStarted')}
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
