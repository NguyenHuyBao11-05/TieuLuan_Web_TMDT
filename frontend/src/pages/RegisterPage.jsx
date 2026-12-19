import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { register } from '../api/authApi'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

const emptyForm = { lastName: '', firstName: '', email: '', phone: '', password: '', confirmPassword: '' }

const namePattern = /^[\p{L}\p{M} ]+$/u
const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/
const phonePattern = /^0[35789]\d{8}$/
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,100}$/

const fields = [
  { name: 'lastName', label: 'lastName', type: 'text', placeholder: 'Nguyễn Văn' },
  { name: 'firstName', label: 'firstName', type: 'text', placeholder: 'An' },
  { name: 'email', label: 'email', type: 'email' },
  { name: 'phone', label: 'phoneOptional', type: 'tel' },
  { name: 'password', label: 'password', type: 'password', hint: 'passwordHint' },
  { name: 'confirmPassword', label: 'confirmPassword', type: 'password' },
]

function validate(form) {
  const errors = {}
  if (!form.lastName.trim()) errors.lastName = 'errorLastNameRequired'
  else if (!namePattern.test(form.lastName.trim())) errors.lastName = 'errorLastNameInvalid'
  if (!form.firstName.trim()) errors.firstName = 'errorFirstNameRequired'
  else if (!namePattern.test(form.firstName.trim())) errors.firstName = 'errorFirstNameInvalid'
  if (!emailPattern.test(form.email.trim())) errors.email = 'errorEmail'
  if (form.phone.trim() && !phonePattern.test(form.phone.trim())) errors.phone = 'errorPhone'
  if (!passwordPattern.test(form.password)) errors.password = 'errorPassword'
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'errorConfirmPassword'
  return errors
}

function RegisterPage() {
  const { user, loginSuccess } = useAuth()
  const { t } = useLanguage()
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
        <h1 className="page-title">{t('registerTitle')}</h1>
        {fields.map((field) => (
          <div key={field.name} className="form-field">
            <label htmlFor={field.name}>{t(field.label)}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              placeholder={field.placeholder}
              value={form[field.name]}
              onChange={handleChange}
            />
            {errors[field.name] ? (
              <span className="error-text">{t(errors[field.name])}</span>
            ) : (
              field.hint && <span className="field-hint">{t(field.hint)}</span>
            )}
          </div>
        ))}
        {message && <p className="error-text">{t(message)}</p>}
        <button type="submit" className="button button-block" disabled={submitting}>
          {submitting ? t('registering') : t('register')}
        </button>
        <p className="auth-switch">
          {t('haveAccount')} <Link to="/login" state={location.state}>{t('login')}</Link>
        </p>
      </form>
    </div>
  )
}

export default RegisterPage
