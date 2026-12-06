import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { languages } from '../languages/languages'

interface LanguageContextValue {
  languageCode: string
  setLanguageCode: (code: string) => void
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [languageCode, setLanguageCodeState] = useState(() => {
    const saved = localStorage.getItem('ssam_language')
    return languages.some((language) => language.code === saved) ? saved! : 'en'
  })

  useEffect(() => {
    localStorage.setItem('ssam_language', languageCode)
    document.documentElement.lang = languageCode
  }, [languageCode])

  const setLanguageCode = (code: string) => {
    if (languages.some((language) => language.code === code)) {
      setLanguageCodeState(code)
    }
  }

  return (
    <LanguageContext.Provider value={{ languageCode, setLanguageCode }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider')
  }
  return context
}
