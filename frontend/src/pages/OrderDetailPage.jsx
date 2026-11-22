import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import BookCover from '../components/BookCover'
import NotFoundPage from './NotFoundPage'
import { getBookById } from '../data/books'
import { cancelOrder, getOrderById, getOrderTotal, orderStatuses } from '../data/orders'
import { formatDate, formatPrice } from '../utils/format'

const steps = ['PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED']

function OrderDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const [order, setOrder] = useState(() => getOrderById(id))

  if (!order) {
    return <NotFoundPage />
  }

  const handleCancel = () => {
    if (window.confirm('Bạn chắc chắn muốn hủy đơn hàng này?')) {
      cancelOrder(order.id)
      setOrder(getOrderById(order.id))
    }
  }

  const currentStep = steps.indexOf(order.status)
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="page">
      <div className="breadcrumb"><Link to="/orders">Đơn hàng của tôi</Link> / #{order.id}</div>

      {searchParams.get('success') && (
        <div className="alert-success">
          Đặt hàng thành công! Cửa hàng sẽ liên hệ để xác nhận đơn hàng trong thời gian sớm nhất.
        </div>
      )}

      <div className="order-head">
        <div>
          <h1 className="page-title">Đơn hàng #{order.id}</h1>
          <p className="muted">Ngày đặt: {formatDate(order.createdAt)}</p>
        </div>
        <span className={`status status-${order.status.toLowerCase()}`}>{orderStatuses[order.status]}</span>
      </div>

      {order.status !== 'CANCELLED' && (
        <div className="card steps">
          {steps.map((step, index) => (
            <div key={step} className={index <= currentStep ? 'step done' : 'step'}>
              <span className="step-dot">{index + 1}</span>
              <span>{orderStatuses[step]}</span>
            </div>
          ))}
        </div>
      )}

      <div className="cart-layout">
        <div className="card">
          <h2>Sản phẩm</h2>
          {order.items.map((item) => {
            const book = getBookById(item.bookId)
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
            <h2>Giao đến</h2>
            <p><strong>{order.address.recipientName}</strong> - {order.address.phone}</p>
            <p className="muted">{order.address.addressLine}, {order.address.city}</p>
            <p className="muted">Thanh toán khi nhận hàng (COD)</p>
          </div>
          <div className="card summary mt">
            <div className="summary-row"><span>Tạm tính</span><span>{formatPrice(subtotal)}</span></div>
            <div className="summary-row">
              <span>Phí vận chuyển</span>
              <span>{order.shippingFee === 0 ? 'Miễn phí' : formatPrice(order.shippingFee)}</span>
            </div>
            <div className="summary-row summary-total"><span>Tổng cộng</span><span>{formatPrice(getOrderTotal(order))}</span></div>
            {order.status === 'PENDING' && (
              <button type="button" className="button button-outline button-block" onClick={handleCancel}>Hủy đơn hàng</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage
