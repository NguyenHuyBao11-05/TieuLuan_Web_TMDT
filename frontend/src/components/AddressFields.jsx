import { useLanguage } from '../context/LanguageContext'

const fields = [
  { name: 'recipientName', type: 'text', maxLength: 150 },
  { name: 'phone', type: 'tel', maxLength: 20 },
  { name: 'addressLine', type: 'text', maxLength: 255, full: true },
  { name: 'city', type: 'text', maxLength: 100, full: true },
]

function AddressFields({ form, errors, onChange }) {
  const { t } = useLanguage()

  return (
    <div className="form-grid">
      {fields.map((field) => (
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
      ))}
    </div>
  )
}

export default AddressFields
