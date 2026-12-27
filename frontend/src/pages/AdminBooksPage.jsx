import { useEffect, useState } from 'react'
import { getBooks } from '../api/bookApi'
import { updateBook } from '../api/adminApi'
import AdminNav from '../components/AdminNav'
import BookCover from '../components/BookCover'
import Pagination from '../components/Pagination'
import { useLanguage } from '../context/LanguageContext'

const PAGE_SIZE = 10
const LOW_STOCK = 10

function BookRow({ book, onSaved }) {
  const { t } = useLanguage()
  const [price, setPrice] = useState(String(book.price))
  const [stock, setStock] = useState(String(book.stockQuantity))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const changed = Number(price) !== book.price || Number(stock) !== book.stockQuantity

  const toNumber = (value) => (value === '' ? null : Number(value))

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const updated = await updateBook(book.id, toNumber(price), toNumber(stock))
      onSaved(updated)
      setMessage({ ok: true, text: 'adminSaved' })
    } catch (err) {
      setMessage({ ok: false, text: err.errors?.price || err.errors?.stockQuantity || err.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <tr>
      <td>
        <div className="admin-book">
          <BookCover book={book} size="small" showDiscount={false} />
          <div>
            <strong>{book.title}</strong>
            <div className="muted">{book.author}</div>
          </div>
        </div>
      </td>
      <td>
        <input
          type="number"
          className="admin-input"
          min="1000"
          value={price}
          aria-label={t('adminPrice')}
          onChange={(event) => setPrice(event.target.value)}
        />
      </td>
      <td>
        <input
          type="number"
          className="admin-input admin-input-small"
          min="0"
          value={stock}
          aria-label={t('adminStock')}
          onChange={(event) => setStock(event.target.value)}
        />
        {book.stockQuantity < LOW_STOCK && <div className="error-text">{t('lowStock')}</div>}
      </td>
      <td>
        <button type="button" className="button button-small" disabled={!changed || saving} onClick={handleSave}>
          {t('adminSave')}
        </button>
        {message && <div className={message.ok ? 'success-text admin-message' : 'error-text admin-message'}>{t(message.text)}</div>}
      </td>
    </tr>
  )
}

function AdminBooksPage() {
  const { t } = useLanguage()
  const [keyword, setKeyword] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getBooks({ q: query, page, size: PAGE_SIZE })
      .then(setData)
      .catch((err) => setError(err.message))
  }, [query, page])

  const handleSearch = (event) => {
    event.preventDefault()
    setQuery(keyword.trim())
    setPage(1)
  }

  const handleSaved = (updated) => {
    setData((current) => ({
      ...current,
      content: current.content.map((book) => (book.id === updated.id ? updated : book)),
    }))
  }

  return (
    <div className="page">
      <AdminNav />
      <form className="admin-search" onSubmit={handleSearch}>
        <input
          type="search"
          className="admin-input"
          placeholder={t('searchPlaceholder')}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
        <button type="submit" className="button">{t('search')}</button>
      </form>

      {error && <div className="alert-error">{t(error)}</div>}
      {!data && !error && <div className="empty">{t('loading')}</div>}
      {data && data.content.length === 0 && <div className="empty card">{t('noBooks')}</div>}

      {data && data.content.length > 0 && (
        <>
          <div className="card table-wrap">
            <table className="admin-table admin-table-middle">
              <thead>
                <tr>
                  <th>{t('bookTitle')}</th>
                  <th>{t('adminPrice')}</th>
                  <th>{t('adminStock')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((book) => (
                  <BookRow key={book.id} book={book} onSaved={handleSaved} />
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  )
}

export default AdminBooksPage
