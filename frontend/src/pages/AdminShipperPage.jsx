import { useEffect, useState } from 'react'
import { finishDelivery, getAdminOrders } from '../api/adminApi'
import AdminNav from '../components/AdminNav'
import { useLanguage } from '../context/LanguageContext'
import { useModal } from '../context/ModalContext'
import { isArrived, isLost } from '../utils/shipping'

function AdminShipperPage() {
  const { t, formatPrice } = useLanguage()
  const openModal = useModal()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const shippingOrders = orders.filter((order) => order.status === 'SHIPPING' && !isLost(order))

  useEffect(() => {
    getAdminOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const handleFinish = async (order, success) => {
    const accepted = await openModal({
      title: t(success ? 'deliverySuccess' : 'deliveryFailed'),
      message: t(success ? 'deliverySuccessConfirm' : 'deliveryFailedConfirm', order.id),
    })
    if (!accepted) {
      return
    }
    setUpdatingId(order.id)
    setError('')
    try {
      const updated = await finishDelivery(order.id, success)
      setOrders((list) => list.map((item) => (item.id === updated.id ? updated : item)))
    } catch (err) {
      setError(err.message)
      getAdminOrders().then(setOrders).catch(() => null)
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="page">
      <AdminNav />
      <p className="shipper-note">{t('shipperNote')}</p>

      {error && <div className="alert-error">{t(error)}</div>}
      {loading && <div className="empty">{t('loading')}</div>}
      {!loading && shippingOrders.length === 0 && <div className="empty card">{t('noShippingOrders')}</div>}

      {shippingOrders.map((order) => (
        <div key={order.id} className="card admin-return">
          <h2>{t('orderNumber', order.id)}</h2>
          <p><strong>{order.recipientName}</strong> - {order.phone}</p>
          <p className="muted">{order.address}</p>
          {order.shippingCode && <p className="muted">{t('shippingCode')}: {order.shippingCode}</p>}
          <p>{t('collectMoney')}: <strong className="price">{formatPrice(order.totalAmount - order.walletAmount)}</strong></p>
          {isArrived(order) ? (
            <p className="hint">{t('waitCustomer')}</p>
          ) : (
            <div className="return-actions">
              <button type="button" className="button button-small" disabled={updatingId === order.id} onClick={() => handleFinish(order, true)}>
                {t('deliverySuccess')}
              </button>
              <button type="button" className="button button-outline button-small" disabled={updatingId === order.id} onClick={() => handleFinish(order, false)}>
                {t('deliveryFailed')}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default AdminShipperPage
