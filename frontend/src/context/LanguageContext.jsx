import { createContext, useContext, useEffect, useState } from 'react'
import { loadTranslations, requestTranslation, resetRequestedTexts, saveTranslations } from '../i18n/translator'
import vi from '../i18n/vi'

const LanguageContext = createContext(null)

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
  const [translations, setTranslations] = useState(loadTranslations)
  const locale = locales[language]

  const addTranslations = (data) => setTranslations((current) => ({ ...current, ...data }))

  const translate = (text) => {
    if (language === 'vi' || !text) {
      return text
    }
    if (!translations[text]) {
      requestTranslation(text, addTranslations)
    }
    return translations[text] || text
  }

  const t = (key, ...params) =>
    params.reduce((text, param, index) => text.replace(`{${index}}`, () => param), translate(vi[key] || key))

  const toggleLanguage = () => {
    resetRequestedTexts()
    setLanguage(language === 'vi' ? 'en' : 'vi')
  }

  const formatNumber = (value) => value.toLocaleString(locale)

  const formatPrice = (price) => formatNumber(price) + (language === 'en' ? ' VND' : 'đ')

  const formatDate = (value) => new Date(value).toLocaleDateString(locale)

  const siteTitle = t('siteTitle')

  useEffect(() => {
    document.title = siteTitle
  }, [siteTitle])

  useEffect(() => {
    saveTranslations(translations)
  }, [translations])

  useEffect(() => {
    document.documentElement.lang = language
    if (language === 'en') {
      const saved = loadTranslations()
      Object.values(vi)
        .filter((text) => !saved[text])
        .forEach((text) => requestTranslation(text, addTranslations))
    }
    try {
      localStorage.setItem('language', language)
    } catch {
      return
    }
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t, translate, formatNumber, formatPrice, formatDate }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
