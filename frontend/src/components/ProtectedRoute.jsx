import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, checking } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()

  if (checking) {
    return <div className="page"><div className="empty">{t('loading')}</div></div>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  }

  if (adminOnly && user.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
