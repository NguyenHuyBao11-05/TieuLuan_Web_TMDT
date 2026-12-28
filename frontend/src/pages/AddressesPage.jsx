import { useEffect, useState } from 'react'
import { createAddress, deleteAddress, getAddresses, updateAddress } from '../api/addressApi'
import AddressFields from '../components/AddressFields'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useModal } from '../context/ModalContext'
import { formatAddress, newAddressForm, validateAddress } from '../utils/address'

function AddressesPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const openModal = useModal()
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getAddresses()
      .then(setAddresses)
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false))
  }, [])

  const openForm = (data) => {
    setForm(data)
    setErrors({})
    setMessage('')
  }

  const runAction = async (action) => {
    setSaving(true)
    setMessage('')
    try {
      await action()
      setAddresses(await getAddresses())
      setForm(null)
    } catch (error) {
      setErrors(error.errors || {})
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = validateAddress(form)
    setErrors(result)
    if (Object.keys(result).length > 0) {
      return
    }
    runAction(() => (form.id ? updateAddress(form.id, form) : createAddress(form)))
  }

  const handleDelete = async (address) => {
    if (await openModal({ title: t('deleteAddress'), message: t('deleteAddressConfirm') })) {
      runAction(() => deleteAddress(address.id))
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{t('myAddresses')}</h1>
        {!form && (
          <button type="button" className="button" onClick={() => openForm(newAddressForm(user))}>{t('addAddress')}</button>
        )}
      </div>

      {message && <div className="alert-error">{t(message)}</div>}

      {form && (
        <form className="card address-form" onSubmit={handleSubmit} noValidate>
          <h2>{form.id ? t('editAddress') : t('addAddress')}</h2>
          <AddressFields form={form} errors={errors} onChange={setForm} />
          <div className="address-actions">
            <button type="submit" className="button" disabled={saving}>{t('save')}</button>
            <button type="button" className="button button-outline" onClick={() => openForm(null)}>{t('close')}</button>
          </div>
        </form>
      )}

      {loading && <div className="empty">{t('loading')}</div>}
      {!loading && addresses.length === 0 && !form && <div className="empty card">{t('noAddresses')}</div>}

      {addresses.map((address) => (
        <div key={address.id} className="card address-row">
          <div>
            <p>
              <strong>{address.recipientName}</strong> - {address.phone}
              {address.isDefault && <span className="badge address-badge">{t('defaultAddress')}</span>}
            </p>
            <p className="muted">{formatAddress(address)}</p>
            {!address.wardCode && <p className="error-text">{t('oldAddress')}</p>}
          </div>
          <div className="address-actions">
            {!address.isDefault && address.wardCode && (
              <button
                type="button"
                className="link-button"
                disabled={saving}
                onClick={() => runAction(() => updateAddress(address.id, { ...address, isDefault: true }))}
              >
                {t('setDefault')}
              </button>
            )}
            <button type="button" className="link-button" disabled={saving} onClick={() => openForm(address)}>{t('edit')}</button>
            <button type="button" className="link-button" disabled={saving} onClick={() => handleDelete(address)}>{t('remove')}</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default AddressesPage
