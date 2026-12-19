import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }) {
  const { user, checking } = useAuth()
  const location = useLocation()

  if (checking) {
    return <div className="page"><div className="empty">Đang tải...</div></div>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  }

  return children
}

export default ProtectedRoute
