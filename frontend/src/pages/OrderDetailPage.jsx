import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import BookCover from '../components/BookCover'
import NotFoundPage from './NotFoundPage'
import { useLanguage } from '../context/LanguageContext'
import { cancelOrder, getOrderById, getOrderTotal } from '../data/orders'

const steps = ['PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED']

function OrderDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { t, formatPrice, formatDate } = useLanguage()
  const [order, setOrder] = useState(() => getOrderById(id))

  if (!order) {
    return <NotFoundPage />
  }

  const handleCancel = () => {
    if (window.confirm(t('cancelConfirm'))) {
      cancelOrder(order.id)
      setOrder(getOrderById(order.id))
    }
  }

  const currentStep = steps.indexOf(order.status)
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="page">
      <div className="breadcrumb"><Link to="/orders">{t('myOrders')}</Link> / #{order.id}</div>

      {searchParams.get('success') && (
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
                  <span className="muted">{formatPrice(item.price)} x {item.quantity}</span>
                </div>
                <span className="cart-item-total">{formatPrice(item.price * item.quantity)}</span>
              </div>
            )
          })}
        </div>

        <div>
          <div className="card summary">
            <h2>{t('deliverTo')}</h2>
            <p><strong>{order.address.recipientName}</strong> - {order.address.phone}</p>
            <p className="muted">{order.address.addressLine}, {order.address.city}</p>
            <p className="muted">{t('cod')}</p>
          </div>
          <div className="card summary mt">
            <div className="summary-row"><span>{t('subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
            <div className="summary-row">
              <span>{t('shippingFee')}</span>
              <span>{order.shippingFee === 0 ? t('free') : formatPrice(order.shippingFee)}</span>
            </div>
            <div className="summary-row summary-total"><span>{t('total')}</span><span>{formatPrice(getOrderTotal(order))}</span></div>
            {order.status === 'PENDING' && (
              <button type="button" className="button button-outline button-block" onClick={handleCancel}>{t('cancelOrder')}</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage
