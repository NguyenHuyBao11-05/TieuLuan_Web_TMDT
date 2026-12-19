import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../api/authApi'
import { useAuth } from '../context/AuthContext'

function LoginPage() {
  const { user, loginSuccess } = useAuth()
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
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) result.email = 'Email không hợp lệ'
    if (!form.password) result.password = 'Vui lòng nhập mật khẩu'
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
        <h1 className="page-title">Đăng nhập</h1>
        {location.state?.from && <p className="hint">Vui lòng đăng nhập để tiếp tục.</p>}
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>
        <div className="form-field">
          <label htmlFor="password">Mật khẩu</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} />
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>
        {message && <p className="error-text">{message}</p>}
        <button type="submit" className="button button-block" disabled={submitting}>
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
        <p className="auth-switch">
          Chưa có tài khoản? <Link to="/register" state={location.state}>Đăng ký</Link>
        </p>
      </form>
    </div>
  )
}

export default LoginPage
