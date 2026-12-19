import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../api/authApi'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

function LoginPage() {
  const { user, loginSuccess } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user && !submitting) {
    return <Navigate to={from} replace />
  }

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const result = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) result.email = 'errorEmail'
    if (!form.password) result.password = 'errorPasswordRequired'
    setErrors(result)
    setMessage('')
    if (Object.keys(result).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      const response = await login(form.email.trim(), form.password)
      loginSuccess(response)
      navigate(from, { replace: true })
    } catch (error) {
      setErrors(error.errors)
      setMessage(error.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="page auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h1 className="page-title">{t('login')}</h1>
        {location.state?.from && <p className="hint">{t('loginRequired')}</p>}
        <div className="form-field">
          <label htmlFor="email">{t('email')}</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
          {errors.email && <span className="error-text">{t(errors.email)}</span>}
        </div>
        <div className="form-field">
          <label htmlFor="password">{t('password')}</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} />
          {errors.password && <span className="error-text">{t(errors.password)}</span>}
        </div>
        {message && <p className="error-text">{t(message)}</p>}
        <button type="submit" className="button button-block" disabled={submitting}>
          {submitting ? t('loggingIn') : t('login')}
        </button>
        <p className="auth-switch">
          {t('noAccount')} <Link to="/register" state={location.state}>{t('register')}</Link>
        </p>
      </form>
    </div>
  )
}

export default LoginPage
