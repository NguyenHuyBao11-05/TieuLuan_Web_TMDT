import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { cancelOrder, confirmReceived, getOrder } from '../api/orderApi'
import { formatAddress } from '../utils/address'
import { getShippingLabel } from '../utils/shipping'
import BookCover from '../components/BookCover'
import NotFoundPage from './NotFoundPage'
import { useLanguage } from '../context/LanguageContext'

const steps = ['PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED']

function OrderDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { t, formatPrice, formatDate } = useLanguage()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    getOrder(id).then(setOrder).catch(setError)
  }, [id])

  if (!order && error?.status === 404) {
    return <NotFoundPage />
  }

  if (!order) {
    return (
      <div className="page">
        {error ? <div className="alert-error">{t(error.message)}</div> : <div className="empty">{t('loading')}</div>}
      </div>
    )
  }

  const changeOrder = async (question, sendRequest) => {
    if (!window.confirm(question)) {
      return
    }
    setUpdating(true)
    setError(null)
    try {
      setOrder(await sendRequest(order.id))
    } catch (err) {
      setError(err)
      getOrder(id).then(setOrder).catch(() => null)
    } finally {
      setUpdating(false)
    }
  }

  const canReceive = ['PENDING', 'CONFIRMED', 'SHIPPING'].includes(order.status)

  const currentStep = steps.indexOf(order.status)
  const subtotal = order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

  return (
    <div className="page">
      <div className="breadcrumb"><Link to="/orders">{t('myOrders')}</Link> / #{order.id}</div>

      {error && <div className="alert-error">{t(error.message)}</div>}
      {searchParams.get('success') && order.status === 'PENDING' && (
        <div className="alert-success">{t('orderSuccess')}</div>
      )}

      <div className="order-head">
        <div>
          <h1 className="page-title">{t('orderNumber', order.id)}</h1>
          <p className="muted">{t('orderDate')}: {formatDate(order.createdAt)}</p>
        </div>
        <span className={`status status-${order.status.toLowerCase()}`}>{t(`status${order.status}`)}</span>
      </div>

      {order.status !== 'CANCELLED' && (
        <div className="card steps">
          {steps.map((step, index) => (
            <div key={step} className={index <= currentStep ? 'step done' : 'step'}>
              <span className="step-dot">{index + 1}</span>
              <span>{t(`status${step}`)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="cart-layout">
        <div className="card">
          <h2>{t('products')}</h2>
          {order.items.map((item) => {
            const book = { id: item.bookId, title: item.title, author: item.author }
            return (
              <div key={item.bookId} className="cart-item">
                <Link to={`/books/${book.id}`} className="cart-cover">
                  <BookCover book={book} size="small" showDiscount={false} />
                </Link>
                <div className="cart-item-info">
                  <Link to={`/books/${book.id}`} className="cart-item-title">{book.title}</Link>
                  <span className="muted">{formatPrice(item.unitPrice)} x {item.quantity}</span>
                  {order.status === 'DELIVERED' && <Link to={`/books/${book.id}`} state={{ toReviews: true }} className="review-link">{t('writeReview')}</Link>}
                </div>
                <span className="cart-item-total">{formatPrice(item.unitPrice * item.quantity)}</span>
              </div>
            )
          })}
        </div>

        <div className="summary">
          <div className="card">
            <h2>{t('deliverTo')}</h2>
            <p><strong>{order.recipientName}</strong> - {order.phone}</p>
            <p className="muted">{formatAddress(order)}</p>
            {order.note && <p className="muted">{t('noteLabel')}: {order.note}</p>}
            <p className="muted">{t('cod')}</p>
            {order.shippingCode && (
              <p className="muted">
                {t('shippingCode')}: <strong>{order.shippingCode}</strong> ({t(getShippingLabel(order.shippingStatus))})
              </p>
            )}
            {order.expectedDelivery && ['PENDING', 'CONFIRMED', 'SHIPPING'].includes(order.status) && (
              <p className="muted">{t('expectedDelivery', formatDate(order.expectedDelivery))}</p>
            )}
          </div>
          <div className="card mt">
            <div className="summary-row"><span>{t('subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
            <div className="summary-row">
              <span>{t('shippingFee')}</span>
              <span>{order.shippingFee === 0 ? t('free') : formatPrice(order.shippingFee)}</span>
            </div>
            <div className="summary-row summary-total"><span>{t('total')}</span><span>{formatPrice(order.totalAmount)}</span></div>
            {canReceive && (
              <button
                type="button"
                className="button button-block"
                onClick={() => changeOrder(t('receivedConfirm'), confirmReceived)}
                disabled={updating}
              >
                {t('orderReceived')}
              </button>
            )}
            {order.status === 'PENDING' && (
              <button
                type="button"
                className="button button-outline button-block order-cancel"
                onClick={() => changeOrder(t('cancelConfirm'), cancelOrder)}
                disabled={updating}
              >
                {t('cancelOrder')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage
