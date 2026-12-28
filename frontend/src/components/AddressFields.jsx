import { useEffect, useState } from 'react'
import { getProvinces, getWards } from '../api/locationApi'
import { useLanguage } from '../context/LanguageContext'

const textFields = [
  { name: 'recipientName', type: 'text', maxLength: 150 },
  { name: 'phone', type: 'tel', maxLength: 20 },
]

const sortByName = (list) => [...list].sort((a, b) => a.name.localeCompare(b.name, 'vi'))

function AddressFields({ form, errors, onChange }) {
  const { t } = useLanguage()
  const [provinces, setProvinces] = useState([])
  const [wards, setWards] = useState([])
  const [loadError, setLoadError] = useState('')
  const { provinceCode } = form

  useEffect(() => {
    getProvinces()
      .then((data) => setProvinces(sortByName(data)))
      .catch((error) => setLoadError(error.message))
  }, [])

  useEffect(() => {
    let active = true
    if (provinceCode) {
      getWards(provinceCode)
        .then((data) => active && setWards(sortByName(data)))
        .catch((error) => active && setLoadError(error.message))
    }
    return () => {
      active = false
    }
  }, [provinceCode])

  const handleProvinceChange = (event) => {
    const province = provinces.find((item) => item.code === Number(event.target.value))
    setWards([])
    onChange({ ...form, provinceCode: province?.code ?? null, city: province?.name ?? '', wardCode: null, ward: '' })
  }

  const handleWardChange = (event) => {
    const ward = wards.find((item) => item.code === Number(event.target.value))
    onChange({ ...form, wardCode: ward?.code ?? null, ward: ward?.name ?? '' })
  }

  const renderInput = (field) => (
    <div key={field.name} className={field.full ? 'form-field form-field-full' : 'form-field'}>
      <label htmlFor={field.name}>{t(field.name)}</label>
      <input
        id={field.name}
        name={field.name}
        type={field.type}
        maxLength={field.maxLength}
        value={form[field.name]}
        onChange={(event) => onChange({ ...form, [field.name]: event.target.value })}
      />
      {errors[field.name] && <span className="error-text">{t(errors[field.name])}</span>}
    </div>
  )

  return (
    <div className="form-grid">
      {textFields.map(renderInput)}

      <div className="form-field">
        <label htmlFor="provinceCode">{t('city')}</label>
        <select id="provinceCode" value={form.provinceCode || ''} onChange={handleProvinceChange}>
          <option value="">{t('chooseProvince')}</option>
          {provinces.map((province) => <option key={province.code} value={province.code}>{province.name}</option>)}
        </select>
        {errors.provinceCode && <span className="error-text">{t(errors.provinceCode)}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="wardCode">{t('ward')}</label>
        <select
          id="wardCode"
          value={wards.length > 0 && form.wardCode ? form.wardCode : ''}
          disabled={wards.length === 0}
          onChange={handleWardChange}
        >
          <option value="">{t('chooseWard')}</option>
          {wards.map((ward) => <option key={ward.code} value={ward.code}>{ward.name}</option>)}
        </select>
        {errors.wardCode && <span className="error-text">{t(errors.wardCode)}</span>}
      </div>

      {renderInput({ name: 'addressLine', type: 'text', maxLength: 255, full: true })}
      {loadError && <p className="error-text form-field-full">{t(loadError)}</p>}
    </div>
  )
}

export default AddressFields
