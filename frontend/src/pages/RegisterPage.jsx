import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { register } from '../api/authApi'
import { useAuth } from '../context/AuthContext'

const emptyForm = { lastName: '', firstName: '', email: '', phone: '', password: '', confirmPassword: '' }

const namePattern = /^[\p{L}\p{M} ]+$/u
const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/
const phonePattern = /^0[35789]\d{8}$/
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,100}$/

const fields = [
  { name: 'lastName', label: 'Họ', type: 'text', placeholder: 'Nguyễn Văn' },
  { name: 'firstName', label: 'Tên', type: 'text', placeholder: 'An' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Số điện thoại (không bắt buộc)', type: 'tel' },
  { name: 'password', label: 'Mật khẩu', type: 'password', hint: 'Ít nhất 8 ký tự, gồm chữ thường, chữ hoa, chữ số và ký tự đặc biệt' },
  { name: 'confirmPassword', label: 'Nhập lại mật khẩu', type: 'password' },
]

function validate(form) {
  const errors = {}
  if (!form.lastName.trim()) errors.lastName = 'Vui lòng nhập họ'
  else if (!namePattern.test(form.lastName.trim())) errors.lastName = 'Họ chỉ gồm chữ cái, không có số hoặc ký tự đặc biệt'
  if (!form.firstName.trim()) errors.firstName = 'Vui lòng nhập tên'
  else if (!namePattern.test(form.firstName.trim())) errors.firstName = 'Tên chỉ gồm chữ cái, không có số hoặc ký tự đặc biệt'
  if (!emailPattern.test(form.email.trim())) errors.email = 'Email không hợp lệ'
  if (form.phone.trim() && !phonePattern.test(form.phone.trim())) errors.phone = 'Số điện thoại không hợp lệ (10 số, đầu 03, 05, 07, 08, 09)'
  if (!passwordPattern.test(form.password)) errors.password = 'Mật khẩu phải từ 8 ký tự, có chữ thường, chữ hoa, chữ số và ký tự đặc biệt'
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Mật khẩu nhập lại không khớp'
  return errors
}

function RegisterPage() {
  const { user, loginSuccess } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const [form, setForm] = useState(emptyForm)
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
    const result = validate(form)
    setErrors(result)
    setMessage('')
    if (Object.keys(result).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      const response = await register({
        lastName: form.lastName.trim().replace(/\s+/g, ' '),
        firstName: form.firstName.trim().replace(/\s+/g, ' '),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
      })
      loginSuccess(response)
      navigate(from, { replace: true })
    } catch (error) {
      if (error.status === 409) {
        setErrors({ email: error.message })
      } else {
        setErrors(error.errors)
        setMessage(error.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <div className="page auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h1 className="page-title">Đăng ký tài khoản</h1>
        {fields.map((field) => (
          <div key={field.name} className="form-field">
            <label htmlFor={field.name}>{field.label}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              placeholder={field.placeholder}
              value={form[field.name]}
              onChange={handleChange}
            />
            {errors[field.name] ? (
              <span className="error-text">{errors[field.name]}</span>
            ) : (
              field.hint && <span className="field-hint">{field.hint}</span>
            )}
          </div>
        ))}
        {message && <p className="error-text">{message}</p>}
        <button type="submit" className="button button-block" disabled={submitting}>
          {submitting ? 'Đang đăng ký...' : 'Đăng ký'}
        </button>
        <p className="auth-switch">
          Đã có tài khoản? <Link to="/login" state={location.state}>Đăng nhập</Link>
        </p>
      </form>
    </div>
  )
}

export default RegisterPage
