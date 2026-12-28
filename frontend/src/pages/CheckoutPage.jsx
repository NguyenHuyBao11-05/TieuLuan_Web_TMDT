import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { createAddress, getAddresses } from '../api/addressApi'
import { createOrder } from '../api/orderApi'
import { getShippingFee } from '../api/shippingApi'
import AddressFields from '../components/AddressFields'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useLanguage } from '../context/LanguageContext'
import { formatAddress, newAddressForm, validateAddress } from '../utils/address'

function CheckoutPage() {
  const { cartItems, cartCount, subtotal, enoughStock, cartLoading, submitCart } = useCart()
  const { user } = useAuth()
  const { t, formatPrice, formatDate } = useLanguage()
  const [addresses, setAddresses] = useState(null)
  const [addressId, setAddressId] = useState(null)
  const [form, setForm] = useState(() => newAddressForm(user))
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [orderId, setOrderId] = useState(null)
  const [shipping, setShipping] = useState(null)
  const [feeLoading, setFeeLoading] = useState(false)
  const [feeRequest, setFeeRequest] = useState(0)

  const { ward, city } = addressId ? addresses.find((address) => address.id === addressId) : form

  useEffect(() => {
    getAddresses()
      .then((data) => {
        setAddresses(data)
        setAddressId(data.find((address) => address.wardCode)?.id ?? null)
      })
      .catch((error) => {
        setAddresses([])
        setMessage(error.message)
      })
  }, [])

  useEffect(() => {
    setShipping(null)
    if (!ward || !city || cartCount === 0) {
      return
    }
    let active = true
    setFeeLoading(true)
    getShippingFee(ward, city)
      .then((data) => active && setShipping(data))
      .catch((error) => active && setMessage(error.message))
      .finally(() => active && setFeeLoading(false))
    return () => {
      active = false
      setFeeLoading(false)
    }
  }, [ward, city, cartCount, feeRequest])

  if (orderId) {
    return <Navigate to={`/orders/${orderId}?success=1`} replace />
  }

  if (cartLoading || !addresses) {
    return <div className="page"><div className="empty">{t('loading')}</div></div>
  }

  if (cartItems.length === 0 || !enoughStock) {
    return <Navigate to="/cart" replace />
  }

  const saveNewAddress = async () => {
    const address = await createAddress(form)
    setAddresses([...addresses, address])
    setAddressId(address.id)
    return address.id
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const result = addressId ? {} : validateAddress(form)
    setErrors(result)
    setMessage('')
    if (Object.keys(result).length > 0) {
      return
    }
    if (!shipping) {
      setFeeRequest(feeRequest + 1)
      return
    }

    setSubmitting(true)
    try {
      const selectedId = addressId || (await saveNewAddress())
      const order = await submitCart(() => createOrder(selectedId, note, shipping.fee))
      setOrderId(order.id)
    } catch (error) {
      setErrors(error.errors || {})
      setMessage(error.message)
      setSubmitting(false)
      setFeeRequest(feeRequest + 1)
    }
  }

  return (
    <div className="page">
      <div className="breadcrumb"><Link to="/cart">{t('cart')}</Link> / {t('checkout')}</div>
      <h1 className="page-title">{t('checkout')}</h1>
      <form className="cart-layout" onSubmit={handleSubmit} noValidate>
        <div className="card">
          <h2>{t('shippingInfo')}</h2>
          {addresses.map((address) => (
            <label key={address.id} className={addressId === address.id ? 'address-option selected' : 'address-option'}>
              <input
                type="radio"
                name="address"
                checked={addressId === address.id}
                disabled={!address.wardCode}
                onChange={() => setAddressId(address.id)}
              />
              <span>
                <strong>{address.recipientName}</strong> - {address.phone}
                {address.isDefault && <span className="badge address-badge">{t('defaultAddress')}</span>}
                <span className="muted address-text">{formatAddress(address)}</span>
                {!address.wardCode && <Link to="/addresses" className="error-text address-text">{t('oldAddress')}</Link>}
              </span>
            </label>
          ))}
          {addresses.length > 0 && (
            <label className={addressId ? 'address-option' : 'address-option selected'}>
              <input type="radio" name="address" checked={!addressId} onChange={() => setAddressId(null)} />
              {t('otherAddress')}
            </label>
          )}
          {!addressId && <AddressFields form={form} errors={errors} onChange={setForm} />}

          <div className="form-field mt">
            <label htmlFor="note">{t('note')}</label>
            <textarea id="note" rows="2" maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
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
            <span>{shipping ? formatPrice(shipping.fee) : t(feeLoading ? 'calculatingFee' : 'feeNeedsAddress')}</span>
          </div>
          {shipping?.expectedDelivery && <p className="hint">{t('expectedDelivery', formatDate(shipping.expectedDelivery))}</p>}
          {shipping?.defaultFee && <p className="hint">{t('defaultFee')}</p>}
          <div className="summary-row summary-total"><span>{t('total')}</span><span>{formatPrice(subtotal + (shipping?.fee ?? 0))}</span></div>
          {message && <p className="error-text">{t(message)}</p>}
          <button type="submit" className="button button-block" disabled={submitting || feeLoading}>
            {submitting ? t('placingOrder') : t('confirmOrder')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CheckoutPage
