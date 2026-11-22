import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getBookById } from '../data/books'
import { getOrders, getOrderTotal, orderStatuses } from '../data/orders'
import { formatDate, formatPrice } from '../utils/format'

const tabs = [{ value: '', label: 'Tất cả' }, ...Object.entries(orderStatuses).map(([value, label]) => ({ value, label }))]

function OrdersPage() {
  const [status, setStatus] = useState('')
  const orders = getOrders().filter((order) => !status || order.status === status)

  return (
    <div className="page">
      <h1 className="page-title">Đơn hàng của tôi</h1>
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={status === tab.value ? 'tab active' : 'tab'}
            onClick={() => setStatus(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {orders.length === 0 && <div className="empty card">Không có đơn hàng nào.</div>}

      {orders.map((order) => {
        const first = getBookById(order.items[0].bookId)
        const more = order.items.length - 1
        return (
          <Link key={order.id} to={`/orders/${order.id}`} className="card order-row">
            <div>
              <strong>Đơn hàng #{order.id}</strong>
              <p className="muted">Ngày đặt: {formatDate(order.createdAt)}</p>
              <p>{first.title}{more > 0 && <span className="muted"> và {more} sản phẩm khác</span>}</p>
            </div>
            <div className="order-row-right">
              <span className={`status status-${order.status.toLowerCase()}`}>{orderStatuses[order.status]}</span>
              <span className="price">{formatPrice(getOrderTotal(order))}</span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default OrdersPage
