import { useState } from 'react'
import { cancelReturn, saveReturnShippingCode } from '../api/returnApi'
import { useLanguage } from '../context/LanguageContext'
import { useModal } from '../context/ModalContext'
import { returnStatusClass } from '../utils/returns'
import { getShippingLabel } from '../utils/shipping'
import PrivateImage from './PrivateImage'

function ReturnCard({ request, onChange }) {
  const { t, formatPrice, formatDate } = useLanguage()
  const openModal = useModal()
  const [code, setCode] = useState(request.customerShippingCode || '')
  const [message, setMessage] = useState('')
  const [updating, setUpdating] = useState(false)

  const update = async (sendRequest) => {
    setUpdating(true)
    setMessage('')
    try {
      await sendRequest()
    } catch (error) {
      setMessage(error.errors?.shippingCode || error.message)
    } finally {
      setUpdating(false)
      onChange()
    }
  }

  const handleCancel = async () => {
    if (await openModal({ title: t('returnCancel'), message: t('returnCancelConfirm') })) {
      update(() => cancelReturn(request.id))
    }
  }

  const handleSaveCode = (event) => {
    event.preventDefault()
    update(() => saveReturnShippingCode(request.id, code))
  }

  return (
    <div className="card mt">
      <div className="return-head">
        <h2>{t('returnNumber', request.id)}</h2>
        <span className={`status ${returnStatusClass[request.status]}`}>{t(`return${request.status}`)}</span>
      </div>
      <p className="muted">{t('returnDate')}: {formatDate(request.createdAt)}</p>
      <p>{t('returnReason')}: {t(`reason${request.reason}`)}</p>
      {request.description && <p className="muted">{request.description}</p>}
      {request.items.map((item) => (
        <p key={item.bookId}>{item.title} <span className="muted">x{item.quantity}</span></p>
      ))}
      <div className="photo-list">
        {request.images.map((image) => <PrivateImage key={image} fileName={image} alt={t('returnPhotos')} />)}
      </div>
      <p>{t('refundAmount')}: <strong className="price">{formatPrice(request.refundAmount)}</strong></p>

      {request.status === 'PENDING' && <p className="hint">{t('returnPendingHint')}</p>}
      {request.status === 'REFUNDED' && <p className="hint">{t('returnRefundedHint')}</p>}
      {request.status === 'REJECTED' && <p className="error-text">{t('rejectReason')}: {request.rejectReason}</p>}
      {request.status === 'APPROVED' && request.shippingCode && (
        <p className="hint">{t('returnGhnHint', request.shippingCode)} ({t(getShippingLabel(request.shippingStatus))})</p>
      )}
      {request.status === 'APPROVED' && !request.shippingCode && (
        <form className="return-code" onSubmit={handleSaveCode}>
          <div className="form-field">
            <label htmlFor={`code-${request.id}`}>{t('returnSelfShip')}</label>
            <input
              id={`code-${request.id}`}
              value={code}
              maxLength={50}
              placeholder={t('returnCodePlaceholder')}
              onChange={(event) => setCode(event.target.value)}
            />
          </div>
          <button type="submit" className="button button-small" disabled={updating || !code.trim()}>{t('save')}</button>
        </form>
      )}
      {message && <p className="error-text">{t(message)}</p>}
      {request.status === 'PENDING' && (
        <button type="button" className="button button-outline button-small mt" disabled={updating} onClick={handleCancel}>
          {t('returnCancel')}
        </button>
      )}
    </div>
  )
}

export default ReturnCard
