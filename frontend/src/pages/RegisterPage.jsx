import { useState } from 'react'
import { Link } from 'react-router-dom'

const emptyForm = { fullName: '', email: '', phone: '', password: '', confirmPassword: '' }

function validate(form) {
  const errors = {}
  if (!form.fullName.trim()) errors.fullName = 'Vui lòng nhập họ tên'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Email không hợp lệ'
  if (form.phone && !/^0\d{9}$/.test(form.phone)) errors.phone = 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0'
  if (form.password.length < 6) errors.password = 'Mật khẩu có ít nhất 6 ký tự'
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Mật khẩu nhập lại không khớp'
  return errors
}

function RegisterPage() {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = validate(form)
    setErrors(result)
    if (Object.keys(result).length === 0) {
      setMessage('Chức năng đăng ký đang được kết nối với hệ thống.')
    }
  }

  const fields = [
    { name: 'fullName', label: 'Họ tên', type: 'text' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Số điện thoại (không bắt buộc)', type: 'tel' },
    { name: 'password', label: 'Mật khẩu', type: 'password' },
    { name: 'confirmPassword', label: 'Nhập lại mật khẩu', type: 'password' },
  ]

  return (
    <div className="page auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h1 className="page-title">Đăng ký tài khoản</h1>
        {fields.map((field) => (
          <div key={field.name} className="form-field">
            <label htmlFor={field.name}>{field.label}</label>
            <input id={field.name} name={field.name} type={field.type} value={form[field.name]} onChange={handleChange} />
            {errors[field.name] && <span className="error-text">{errors[field.name]}</span>}
          </div>
        ))}
        <button type="submit" className="button button-block">Đăng ký</button>
        {message && <p className="hint">{message}</p>}
        <p className="auth-switch">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
      </form>
    </div>
  )
}

export default RegisterPage
