import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { createOrder } from '../data/orders'
import { formatPrice, getShippingFee } from '../utils/format'

const emptyForm = { recipientName: '', phone: '', addressLine: '', city: '', note: '' }

function validate(form) {
  const errors = {}
  if (!form.recipientName.trim()) errors.recipientName = 'Vui lòng nhập họ tên người nhận'
  if (!/^0[35789]\d{8}$/.test(form.phone.trim())) errors.phone = 'Số điện thoại không hợp lệ (10 số, đầu 03, 05, 07, 08, 09)'
  if (!form.addressLine.trim()) errors.addressLine = 'Vui lòng nhập địa chỉ'
  if (!form.city.trim()) errors.city = 'Vui lòng nhập tỉnh/thành phố'
  return errors
}

function CheckoutPage() {
  const { cartItems, subtotal, clearCart } = useCart()
  const { user } = useAuth()
  const [form, setForm] = useState({ ...emptyForm, recipientName: user?.fullName || '', phone: user?.phone || '' })
  const [errors, setErrors] = useState({})
  const [orderId, setOrderId] = useState(null)

  if (orderId) {
    return <Navigate to={`/orders/${orderId}?success=1`} replace />
  }

  if (cartItems.length === 0) {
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
      <div className="breadcrumb"><Link to="/cart">Giỏ hàng</Link> / Đặt hàng</div>
      <h1 className="page-title">Đặt hàng</h1>
      <form className="cart-layout" onSubmit={handleSubmit} noValidate>
        <div className="card">
          <h2>Thông tin giao hàng</h2>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="recipientName">Họ tên người nhận</label>
              <input id="recipientName" name="recipientName" value={form.recipientName} onChange={handleChange} />
              {errors.recipientName && <span className="error-text">{errors.recipientName}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="phone">Số điện thoại</label>
              <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>
            <div className="form-field form-field-full">
              <label htmlFor="addressLine">Địa chỉ (số nhà, đường, phường/xã)</label>
              <input id="addressLine" name="addressLine" value={form.addressLine} onChange={handleChange} />
              {errors.addressLine && <span className="error-text">{errors.addressLine}</span>}
            </div>
            <div className="form-field form-field-full">
              <label htmlFor="city">Tỉnh/Thành phố</label>
              <input id="city" name="city" value={form.city} onChange={handleChange} />
              {errors.city && <span className="error-text">{errors.city}</span>}
            </div>
            <div className="form-field form-field-full">
              <label htmlFor="note">Ghi chú (không bắt buộc)</label>
              <textarea id="note" name="note" rows="2" value={form.note} onChange={handleChange} />
            </div>
          </div>

          <h2 className="mt">Phương thức thanh toán</h2>
          <label className="payment-option">
            <input type="radio" checked readOnly />
            Thanh toán khi nhận hàng (COD)
          </label>
        </div>

        <div className="card summary">
          <h2>Đơn hàng</h2>
          {cartItems.map(({ book, quantity }) => (
            <div key={book.id} className="summary-item">
              <span>{book.title} <span className="muted">x{quantity}</span></span>
              <span>{formatPrice(book.price * quantity)}</span>
            </div>
          ))}
          <div className="summary-row"><span>Tạm tính</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row">
            <span>Phí vận chuyển</span>
            <span>{shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}</span>
          </div>
          <div className="summary-row summary-total"><span>Tổng cộng</span><span>{formatPrice(subtotal + shippingFee)}</span></div>
          <button type="submit" className="button button-block">Xác nhận đặt hàng</button>
        </div>
      </form>
    </div>
  )
}

export default CheckoutPage
