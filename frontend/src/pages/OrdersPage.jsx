import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../api/orderApi'
import { useLanguage } from '../context/LanguageContext'

const tabs = ['', 'PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED', 'CANCELLED']

function OrdersPage() {
  const { t, formatPrice, formatDate } = useLanguage()
  const [status, setStatus] = useState('')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const shownOrders = orders.filter((order) => !status || order.status === status)

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <h1 className="page-title">{t('myOrders')}</h1>
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={status === tab ? 'tab active' : 'tab'}
            onClick={() => setStatus(tab)}
          >
            {tab ? t(`status${tab}`) : t('all')}
          </button>
        ))}
      </div>

      {loading && <div className="empty">{t('loading')}</div>}
      {error && <div className="alert-error">{t(error)}</div>}
      {!loading && !error && shownOrders.length === 0 && <div className="empty card">{t('noOrders')}</div>}

      {shownOrders.map((order) => {
        const first = order.items[0]
        const more = order.items.length - 1
        return (
          <Link key={order.id} to={`/orders/${order.id}`} className="card order-row">
            <div>
              <strong>{t('orderNumber', order.id)}</strong>
              <p className="muted">{t('orderDate')}: {formatDate(order.createdAt)}</p>
              <p>{first.title}{more > 0 && <span className="muted"> {t('moreProducts', more)}</span>}</p>
            </div>
            <div className="order-row-right">
              <span className={`status status-${order.status.toLowerCase()}`}>{t(`status${order.status}`)}</span>
              <span className="price">{formatPrice(order.totalAmount)}</span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default OrdersPage
