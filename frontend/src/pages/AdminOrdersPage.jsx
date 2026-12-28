import { useEffect, useState } from 'react'
import { getAdminOrders, updateFromShipping, updateOrderStatus } from '../api/adminApi'
import AdminNav from '../components/AdminNav'
import { useLanguage } from '../context/LanguageContext'
import { getShippingLabel } from '../utils/shipping'

const tabs = ['', 'PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED', 'CANCELLED']
const nextStatus = { PENDING: 'CONFIRMED', CONFIRMED: 'SHIPPING', SHIPPING: 'DELIVERED' }

function AdminOrdersPage() {
  const { t, formatPrice, formatDate } = useLanguage()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const shownOrders = orders.filter((order) => !status || order.status === status)

  useEffect(() => {
    getAdminOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const countOrders = (tab) => orders.filter((order) => !tab || order.status === tab).length

  const changeStatus = (order, newStatus) => {
    if (newStatus === 'CANCELLED' && !window.confirm(t('adminCancelConfirm', order.id))) {
      return
    }
    saveOrder(order, () => updateOrderStatus(order.id, newStatus))
  }

  const saveOrder = async (order, sendRequest) => {
    setUpdatingId(order.id)
    setError('')
    try {
      const updated = await sendRequest()
      setOrders((list) => list.map((item) => (item.id === updated.id ? updated : item)))
    } catch (err) {
      if (err.status === 422 && window.confirm(t('shipWithoutGhn'))) {
        await saveOrder(order, () => updateOrderStatus(order.id, 'SHIPPING', true))
        return
      }
      setError(err.message)
      getAdminOrders().then(setOrders).catch(() => null)
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="page">
      <AdminNav />
      <div className="admin-filter">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={status === tab ? 'chip active' : 'chip'}
            onClick={() => setStatus(tab)}
          >
            {tab ? t(`status${tab}`) : t('all')} ({countOrders(tab)})
          </button>
        ))}
      </div>

      {error && <div className="alert-error">{t(error)}</div>}
      {loading && <div className="empty">{t('loading')}</div>}
      {!loading && shownOrders.length === 0 && <div className="empty card">{t('noOrders')}</div>}

      {shownOrders.length > 0 && (
        <div className="card table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t('adminOrderCode')}</th>
                <th>{t('adminCustomer')}</th>
                <th>{t('adminItems')}</th>
                <th className="text-right">{t('total')}</th>
                <th>{t('adminStatus')}</th>
                <th>{t('adminAction')}</th>
              </tr>
            </thead>
            <tbody>
              {shownOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>#{order.id}</strong>
                    <div className="muted">{formatDate(order.createdAt)}</div>
                  </td>
                  <td>
                    <strong>{order.customerName}</strong>
                    <div className="muted">{order.customerEmail}</div>
                    <div className="field-hint">{order.recipientName} - {order.phone}</div>
                    <div className="field-hint">{order.address}</div>
                  </td>
                  <td>
                    {order.items.map((item) => (
                      <div key={item.bookId}>{item.title} <span className="muted">x{item.quantity}</span></div>
                    ))}
                  </td>
                  <td className="text-right price">{formatPrice(order.totalAmount)}</td>
                  <td>
                    <span className={`status status-${order.status.toLowerCase()}`}>{t(`status${order.status}`)}</span>
                    {order.shippingCode && (
                      <div className="field-hint">GHN: {order.shippingCode}<br />{t(getShippingLabel(order.shippingStatus))}</div>
                    )}
                  </td>
                  <td>
                    <div className="admin-actions">
                      {nextStatus[order.status] && (
                        <button
                          type="button"
                          className="button button-small"
                          disabled={updatingId === order.id}
                          onClick={() => changeStatus(order, nextStatus[order.status])}
                        >
                          {t(`action${nextStatus[order.status]}`)}
                        </button>
                      )}
                      {order.status === 'SHIPPING' && order.shippingCode && (
                        <button
                          type="button"
                          className="button button-outline button-small"
                          disabled={updatingId === order.id}
                          onClick={() => saveOrder(order, () => updateFromShipping(order.id))}
                        >
                          {t('updateFromGhn')}
                        </button>
                      )}
                      {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                        <button
                          type="button"
                          className="button button-outline button-small"
                          disabled={updatingId === order.id}
                          onClick={() => changeStatus(order, 'CANCELLED')}
                        >
                          {t('adminCancel')}
                        </button>
                      )}
                      {!nextStatus[order.status] && <span className="muted">-</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminOrdersPage
