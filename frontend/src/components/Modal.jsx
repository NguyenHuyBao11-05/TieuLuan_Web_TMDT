import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../context/LanguageContext'

function Modal({ title, message, confirmText, inputLabel, onClose }) {
  const { t } = useLanguage()
  const dialogRef = useRef(null)
  const [text, setText] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) {
      dialog.showModal()
    }
  }, [])

  const handleSubmit = (event) => {
    event.preventDefault()
    onClose(inputLabel ? text.trim() : true)
  }

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      onClose(null)
    }
  }

  return (
    <dialog ref={dialogRef} className="modal" aria-labelledby="modal-title" onCancel={() => onClose(null)} onMouseDown={handleBackdropClick}>
      <form className="modal-body" onSubmit={handleSubmit}>
        <h2 id="modal-title">{title}</h2>
        {message && <p>{message}</p>}
        {inputLabel && (
          <div className="form-field">
            <label htmlFor="modal-input">{inputLabel}</label>
            <textarea id="modal-input" rows={3} maxLength={500} value={text} onChange={(event) => setText(event.target.value)} />
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="button button-outline" onClick={() => onClose(null)}>{t('modalBack')}</button>
          <button type="submit" className="button" disabled={Boolean(inputLabel) && !text.trim()}>{confirmText || title}</button>
        </div>
      </form>
    </dialog>
  )
}

export default Modal
