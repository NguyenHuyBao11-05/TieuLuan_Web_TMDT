import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getOrder } from '../api/orderApi'
import { createReturn, getReturns } from '../api/returnApi'
import NotFoundPage from './NotFoundPage'
import { useLanguage } from '../context/LanguageContext'
import { countReturnable, RETURN_REASONS } from '../utils/returns'

const MAX_IMAGES = 5
const MAX_SIZE = 10 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function ReturnFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t, formatPrice } = useLanguage()
  const [order, setOrder] = useState(null)
  const [returnable, setReturnable] = useState({})
  const [quantities, setQuantities] = useState({})
  const [reason, setReason] = useState('')
  const [description, setDescription] = useState('')
  const [photos, setPhotos] = useState([])
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loadError, setLoadError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const photoUrls = useRef([])

  useEffect(() => {
    Promise.all([getOrder(id), getReturns(id)])
      .then(([orderData, returns]) => {
        setReturnable(countReturnable(orderData, returns))
        setOrder(orderData)
      })
      .catch(setLoadError)
  }, [id])

  useEffect(() => () => photoUrls.current.forEach((url) => URL.revokeObjectURL(url)), [])

  if (loadError?.status === 404) {
    return <NotFoundPage />
  }

  if (!order) {
    return (
      <div className="page">
        {loadError ? <div className="alert-error">{t(loadError.message)}</div> : <div className="empty">{t('loading')}</div>}
      </div>
    )
  }

  const items = order.items.filter((item) => returnable[item.bookId] > 0)
  const refundAmount = items.reduce((sum, item) => sum + item.unitPrice * (quantities[item.bookId] || 0), 0)

  if (!order.canReturn || items.length === 0) {
    return (
      <div className="page">
        <div className="empty card">
          {t(order.canReturn ? 'returnNoItems' : 'returnExpired')}
          <Link to={`/orders/${id}`} className="button">{t('backToOrder')}</Link>
        </div>
      </div>
    )
  }

  const handlePhotos = (event) => {
    const files = [...event.target.files]
    event.target.value = ''
    let error = ''
    if (files.some((file) => !IMAGE_TYPES.includes(file.type))) {
      error = 'errorPhotoType'
    } else if (files.some((file) => file.size > MAX_SIZE)) {
      error = 'errorPhotoSize'
    } else if (photos.length + files.length > MAX_IMAGES) {
      error = 'errorPhotoCount'
    }
    setErrors({ ...errors, photos: error })
    if (error) {
      return
    }
    const added = files.map((file) => ({ file, url: URL.createObjectURL(file) }))
    photoUrls.current.push(...added.map((photo) => photo.url))
    setPhotos([...photos, ...added])
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const result = {}
    if (refundAmount === 0) {
      result.items = 'errorReturnItems'
    }
    if (!reason) {
      result.reason = 'errorReturnReason'
    }
    if (photos.length === 0) {
      result.photos = 'errorPhotoCount'
    }
    setErrors(result)
    setMessage('')
    if (Object.keys(result).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      const data = {
        reason,
        description,
        items: items
          .filter((item) => quantities[item.bookId])
          .map((item) => ({ bookId: item.bookId, quantity: quantities[item.bookId] })),
      }
      await createReturn(id, data, photos.map((photo) => photo.file))
      navigate(`/orders/${id}`, { replace: true })
    } catch (error) {
      setMessage(error.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/orders">{t('myOrders')}</Link> / <Link to={`/orders/${id}`}>#{id}</Link> / {t('returnRequest')}
      </div>
      <h1 className="page-title">{t('returnRequest')}</h1>
      <form className="cart-layout" onSubmit={handleSubmit} noValidate>
        <div className="card">
          <h2>{t('returnChooseBooks')}</h2>
          {items.map((item) => (
            <div key={item.bookId} className="return-item">
              <div>
                <strong>{item.title}</strong>
                <p className="muted">{formatPrice(item.unitPrice)}</p>
              </div>
              <select
                aria-label={item.title}
                value={quantities[item.bookId] || 0}
                onChange={(event) => setQuantities({ ...quantities, [item.bookId]: Number(event.target.value) })}
              >
                <option value={0}>{t('returnNone')}</option>
                {Array.from({ length: returnable[item.bookId] }, (_, index) => (
                  <option key={index + 1} value={index + 1}>{t('returnQuantity', index + 1)}</option>
                ))}
              </select>
            </div>
          ))}
          {errors.items && <p className="error-text">{t(errors.items)}</p>}

          <div className="form-field mt">
            <label htmlFor="reason">{t('returnReason')}</label>
            <select id="reason" value={reason} onChange={(event) => setReason(event.target.value)}>
              <option value="">{t('returnChooseReason')}</option>
              {RETURN_REASONS.map((item) => <option key={item} value={item}>{t(`reason${item}`)}</option>)}
            </select>
            {errors.reason && <span className="error-text">{t(errors.reason)}</span>}
          </div>

          <div className="form-field mt">
            <label htmlFor="description">{t('returnDescription')}</label>
            <textarea id="description" rows="3" maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} />
          </div>

          <div className="form-field mt">
            <label htmlFor="photos">{t('returnPhotos')}</label>
            <span className="field-hint">{t('returnPhotosHint')}</span>
            <div className="photo-list">
              {photos.map((photo) => (
                <div key={photo.url} className="photo">
                  <img src={photo.url} alt={t('returnPhotos')} />
                  <button
                    type="button"
                    className="photo-remove"
                    aria-label={t('remove')}
                    onClick={() => setPhotos(photos.filter((item) => item !== photo))}
                  >
                    x
                  </button>
                </div>
              ))}
              {photos.length < MAX_IMAGES && (
                <label className="photo photo-add">
                  + {t('addPhoto')}
                  <input id="photos" type="file" accept={IMAGE_TYPES.join(',')} multiple onChange={handlePhotos} />
                </label>
              )}
            </div>
            {errors.photos && <span className="error-text">{t(errors.photos)}</span>}
          </div>
        </div>

        <div className="card summary">
          <h2>{t('returnPolicy')}</h2>
          <ul className="policy-list">
            <li>{t('returnPolicyTime')}</li>
            <li>{t('returnPolicyReason')}</li>
            <li>{t('returnPolicyFee')}</li>
            <li>{t('returnPolicyRefund')}</li>
          </ul>
          <div className="summary-row summary-total"><span>{t('refundAmount')}</span><span>{formatPrice(refundAmount)}</span></div>
          {message && <p className="error-text">{t(message)}</p>}
          <button type="submit" className="button button-block" disabled={submitting}>
            {submitting ? t('sending') : t('sendReturn')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ReturnFormPage
