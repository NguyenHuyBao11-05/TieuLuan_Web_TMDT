import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useLanguage } from '../context/LanguageContext'
import { createOrder } from '../data/orders'
import { getShippingFee } from '../utils/format'

const emptyForm = { recipientName: '', phone: '', addressLine: '', city: '', note: '' }

function validate(form) {
  const errors = {}
  if (!form.recipientName.trim()) errors.recipientName = 'errorRecipientName'
  if (!/^0[35789]\d{8}$/.test(form.phone.trim())) errors.phone = 'errorPhone'
  if (!form.addressLine.trim()) errors.addressLine = 'errorAddressLine'
  if (!form.city.trim()) errors.city = 'errorCity'
  return errors
}

function CheckoutPage() {
  const { cartItems, subtotal, enoughStock, cartLoading, clearCart } = useCart()
  const { user } = useAuth()
  const { t, formatPrice } = useLanguage()
  const [form, setForm] = useState({ ...emptyForm, recipientName: user?.fullName || '', phone: user?.phone || '' })
  const [errors, setErrors] = useState({})
  const [orderId, setOrderId] = useState(null)

  if (orderId) {
    return <Navigate to={`/orders/${orderId}?success=1`} replace />
  }

  if (cartLoading) {
    return <div className="page"><div className="empty">{t('loading')}</div></div>
  }

  if (cartItems.length === 0 || !enoughStock) {
    return <Navigate to="/cart" replace />
  }

  const shippingFee = getShippingFee(subtotal)

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = validate(form)
    setErrors(result)
    if (Object.keys(result).length > 0) {
      return
    }
    const order = createOrder(form, cartItems, shippingFee)
    setOrderId(order.id)
    clearCart()
  }

  return (
    <div className="page">
      <div className="breadcrumb"><Link to="/cart">{t('cart')}</Link> / {t('checkout')}</div>
      <h1 className="page-title">{t('checkout')}</h1>
      <form className="cart-layout" onSubmit={handleSubmit} noValidate>
        <div className="card">
          <h2>{t('shippingInfo')}</h2>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="recipientName">{t('recipientName')}</label>
              <input id="recipientName" name="recipientName" value={form.recipientName} onChange={handleChange} />
              {errors.recipientName && <span className="error-text">{t(errors.recipientName)}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="phone">{t('phone')}</label>
              <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
              {errors.phone && <span className="error-text">{t(errors.phone)}</span>}
            </div>
            <div className="form-field form-field-full">
              <label htmlFor="addressLine">{t('addressLine')}</label>
              <input id="addressLine" name="addressLine" value={form.addressLine} onChange={handleChange} />
              {errors.addressLine && <span className="error-text">{t(errors.addressLine)}</span>}
            </div>
            <div className="form-field form-field-full">
              <label htmlFor="city">{t('city')}</label>
              <input id="city" name="city" value={form.city} onChange={handleChange} />
              {errors.city && <span className="error-text">{t(errors.city)}</span>}
            </div>
            <div className="form-field form-field-full">
              <label htmlFor="note">{t('note')}</label>
              <textarea id="note" name="note" rows="2" value={form.note} onChange={handleChange} />
            </div>
          </div>

          <h2 className="mt">{t('paymentMethod')}</h2>
          <label className="payment-option">
            <input type="radio" checked readOnly />
            {t('cod')}
          </label>
        </div>

        <div className="card summary">
          <h2>{t('orderSummary')}</h2>
          {cartItems.map(({ book, quantity }) => (
            <div key={book.id} className="summary-item">
              <span>{book.title} <span className="muted">x{quantity}</span></span>
              <span>{formatPrice(book.price * quantity)}</span>
            </div>
          ))}
          <div className="summary-row"><span>{t('subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row">
            <span>{t('shippingFee')}</span>
            <span>{shippingFee === 0 ? t('free') : formatPrice(shippingFee)}</span>
          </div>
          <div className="summary-row summary-total"><span>{t('total')}</span><span>{formatPrice(subtotal + shippingFee)}</span></div>
          <button type="submit" className="button button-block">{t('confirmOrder')}</button>
        </div>
      </form>
    </div>
  )
}

export default CheckoutPage
