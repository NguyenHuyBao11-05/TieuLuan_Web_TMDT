import { useState } from 'react'
import { Link } from 'react-router-dom'

function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) result.email = 'Email không hợp lệ'
    if (!form.password) result.password = 'Vui lòng nhập mật khẩu'
    setErrors(result)
    if (Object.keys(result).length === 0) {
      setMessage('Chức năng đăng nhập đang được kết nối với hệ thống.')
    }
  }

  return (
    <div className="page auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h1 className="page-title">Đăng nhập</h1>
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
        <button type="submit" className="button button-block">Đăng nhập</button>
        {message && <p className="hint">{message}</p>}
        <p className="auth-switch">Chưa có tài khoản? <Link to="/register">Đăng ký</Link></p>
      </form>
    </div>
  )
}

export default LoginPage
