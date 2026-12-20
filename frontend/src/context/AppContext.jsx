import { createContext, useContext, useEffect, useState } from 'react'
import { t as translate } from '../lib/i18n'
import { useAuth } from './AuthContext'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const { profile } = useAuth()
  const [language, setLanguage] = useState(localStorage.getItem('lifecare_lang') || 'en')
  const [fontScale, setFontScale] = useState(1)
  const [highContrast, setHighContrast] = useState(false)
  const [largeButtons, setLargeButtons] = useState(false)

  // sync from server profile when available
  useEffect(() => {
    if (profile) {
      if (profile.language) setLanguage(profile.language)
      if (profile.font_scale) setFontScale(profile.font_scale)
      setHighContrast(!!profile.high_contrast)
      setLargeButtons(!!profile.large_buttons)
    }
  }, [profile])

  useEffect(() => {
    localStorage.setItem('lifecare_lang', language)
  }, [language])

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(fontScale))
  }, [fontScale])

  useEffect(() => {
    document.documentElement.classList.toggle('hc', highContrast)
    document.body.classList.toggle('hc', highContrast)
  }, [highContrast])

  useEffect(() => {
    document.body.classList.toggle('lb', largeButtons)
  }, [largeButtons])

  const t = (key) => translate(key, language)

  return (
    <AppContext.Provider
      value={{
        language, setLanguage, t,
        fontScale, setFontScale,
        highContrast, setHighContrast,
        largeButtons, setLargeButtons,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
