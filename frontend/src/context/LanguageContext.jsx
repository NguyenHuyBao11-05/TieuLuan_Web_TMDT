import { createContext, useContext, useEffect, useState } from 'react'
import en from '../i18n/en'
import vi from '../i18n/vi'

const LanguageContext = createContext(null)

const texts = { vi, en }
const locales = { vi: 'vi-VN', en: 'en-GB' }

function loadLanguage() {
  try {
    return localStorage.getItem('language') === 'en' ? 'en' : 'vi'
  } catch {
    return 'vi'
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(loadLanguage)
  const locale = locales[language]

  const t = (key, ...params) => {
    const text = texts[language][key] || key
    return typeof text === 'function' ? text(...params) : text
  }

  const toggleLanguage = () => setLanguage(language === 'vi' ? 'en' : 'vi')

  const pickText = (vietnamese, english) => (language === 'en' && english ? english : vietnamese)

  const formatNumber = (value) => value.toLocaleString(locale)

  const formatPrice = (price) => formatNumber(price) + (language === 'en' ? ' VND' : 'đ')

  const formatDate = (value) => new Date(value).toLocaleDateString(locale)

  useEffect(() => {
    document.documentElement.lang = language
    document.title = texts[language].siteTitle
    try {
      localStorage.setItem('language', language)
    } catch {
      return
    }
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t, pickText, formatNumber, formatPrice, formatDate }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
