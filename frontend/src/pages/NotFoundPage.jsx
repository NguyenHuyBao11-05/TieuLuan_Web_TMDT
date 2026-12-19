import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

function NotFoundPage() {
  const { t } = useLanguage()

  return (
    <div className="page empty card">
      <h1 className="page-title">{t('notFoundTitle')}</h1>
      <p className="muted">{t('notFoundText')}</p>
      <Link to="/" className="button">{t('backHome')}</Link>
    </div>
  )
}

export default NotFoundPage
