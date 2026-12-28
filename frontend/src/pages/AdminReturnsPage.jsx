import { useEffect, useState } from 'react'
import { approveReturn, getAdminReturns, refundReturn, rejectReturn, updateReturnFromShipping } from '../api/adminApi'
import AdminNav from '../components/AdminNav'
import PrivateImage from '../components/PrivateImage'
import { useLanguage } from '../context/LanguageContext'
import { useModal } from '../context/ModalContext'
import { returnStatusClass } from '../utils/returns'
import { getShippingLabel } from '../utils/shipping'

const tabs = ['', 'PENDING', 'APPROVED', 'REFUNDED', 'REJECTED', 'CANCELLED']

function AdminReturnsPage() {
  const { t, formatPrice, formatDate } = useLanguage()
  const openModal = useModal()
  const [returns, setReturns] = useState([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [restoreStock, setRestoreStock] = useState({})
  const shownReturns = returns.filter((item) => !status || item.status === status)

  useEffect(() => {
    getAdminReturns()
      .then(setReturns)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const countReturns = (tab) => returns.filter((item) => !tab || item.status === tab).length

  const saveReturn = async (id, sendRequest) => {
    setUpdatingId(id)
    setError('')
    try {
      const updated = await sendRequest()
      setReturns((list) => list.map((item) => (item.id === updated.id ? updated : item)))
    } catch (err) {
      if (err.status === 422 && (await openModal({ title: t('ghnFailedTitle'), message: t('returnWithoutGhn'), confirmText: t('modalContinue') }))) {
        await saveReturn(id, () => approveReturn(id, true))
        return
      }
      setError(err.errors?.reason || err.message)
      getAdminReturns().then(setReturns).catch(() => null)
    } finally {
      setUpdatingId(null)
    }
  }

  const handleReject = async (item) => {
    const reason = await openModal({ title: t('rejectReturn'), inputLabel: t('rejectPrompt', item.id) })
    if (reason) {
      saveReturn(item.id, () => rejectReturn(item.id, reason))
    }
  }

  const handleRefund = async (item) => {
    if (await openModal({ title: t('refundReturn'), message: t('refundConfirm', formatPrice(item.refundAmount)) })) {
      saveReturn(item.id, () => refundReturn(item.id, Boolean(restoreStock[item.id])))
    }
  }

  return (
    <div className="page">
      <AdminNav />
      <div className="admin-filter">
        {tabs.map((tab) => (
          <button key={tab} type="button" className={status === tab ? 'chip active' : 'chip'} onClick={() => setStatus(tab)}>
            {tab ? t(`return${tab}`) : t('all')} ({countReturns(tab)})
          </button>
        ))}
      </div>

      {error && <div className="alert-error">{t(error)}</div>}
      {loading && <div className="empty">{t('loading')}</div>}
      {!loading && shownReturns.length === 0 && <div className="empty card">{t('noReturns')}</div>}

      {shownReturns.map((item) => (
        <div key={item.id} className="card admin-return">
          <div className="return-head">
            <h2>{t('returnNumber', item.id)} - {t('orderNumber', item.orderId)}</h2>
            <span className={`status ${returnStatusClass[item.status]}`}>{t(`return${item.status}`)}</span>
          </div>
          <p className="muted">{formatDate(item.createdAt)} - {item.customerName} - {item.customerEmail} - {item.phone}</p>
          {item.items.map((book) => (
            <p key={book.bookId}>{book.title} <span className="muted">x{book.quantity}</span></p>
          ))}
          <p>{t('returnReason')}: <strong>{t(`reason${item.reason}`)}</strong></p>
          {item.description && <p className="muted">{item.description}</p>}
          <div className="photo-list">
            {item.images.map((image) => <PrivateImage key={image} fileName={image} alt={t('returnPhotos')} />)}
          </div>
          <p>{t('refundAmount')}: <strong className="price">{formatPrice(item.refundAmount)}</strong></p>
          {item.shippingCode && <p className="field-hint">GHN: {item.shippingCode} - {t(getShippingLabel(item.shippingStatus))}</p>}
          {item.customerShippingCode && <p className="field-hint">{t('customerShippingCode')}: {item.customerShippingCode}</p>}
          {item.status === 'APPROVED' && !item.shippingCode && !item.customerShippingCode && (
            <p className="field-hint">{t('waitingCustomerShip')}</p>
          )}
          {item.rejectReason && <p className="error-text">{t('rejectReason')}: {item.rejectReason}</p>}

          {item.status === 'APPROVED' && (
            <label className="check-row">
              <input
                type="checkbox"
                checked={Boolean(restoreStock[item.id])}
                onChange={(event) => setRestoreStock({ ...restoreStock, [item.id]: event.target.checked })}
              />
              {t('restoreStock')}
            </label>
          )}
          {(item.status === 'PENDING' || item.status === 'APPROVED') && (
            <div className="return-actions">
              {item.status === 'PENDING' && (
                <button type="button" className="button button-small" disabled={updatingId === item.id} onClick={() => saveReturn(item.id, () => approveReturn(item.id))}>
                  {t('approveReturn')}
                </button>
              )}
              {item.status === 'APPROVED' && (
                <button type="button" className="button button-small" disabled={updatingId === item.id} onClick={() => handleRefund(item)}>
                  {t('refundReturn')}
                </button>
              )}
              {item.status === 'APPROVED' && item.shippingCode && (
                <button type="button" className="button button-outline button-small" disabled={updatingId === item.id} onClick={() => saveReturn(item.id, () => updateReturnFromShipping(item.id))}>
                  {t('updateFromGhn')}
                </button>
              )}
              <button type="button" className="button button-outline button-small" disabled={updatingId === item.id} onClick={() => handleReject(item)}>
                {t('rejectReturn')}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default AdminReturnsPage
