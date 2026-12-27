import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getStats } from '../api/adminApi'
import AdminNav from '../components/AdminNav'
import { useLanguage } from '../context/LanguageContext'

function AdminDashboardPage() {
  const { t, formatPrice, formatNumber } = useLanguage()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch((err) => setError(err.message))
  }, [])

  const cards = stats
    ? [
        { label: 'statRevenue', value: formatPrice(stats.revenue), note: 'statRevenueNote' },
        { label: 'statOrders', value: formatNumber(stats.totalOrders) },
        { label: 'statPending', value: formatNumber(stats.pendingOrders) },
        { label: 'statCustomers', value: formatNumber(stats.customers) },
      ]
    : []

  return (
    <div className="page">
      <AdminNav />
      {error && <div className="alert-error">{t(error)}</div>}
      {!stats && !error && <div className="empty">{t('loading')}</div>}

      {stats && (
        <>
          <div className="stat-grid">
            {cards.map((card) => (
              <div key={card.label} className="card stat-card">
                <span className="muted">{t(card.label)}</span>
                <strong>{card.value}</strong>
                {card.note && <span className="field-hint">{t(card.note)}</span>}
              </div>
            ))}
          </div>

          <div className="card mt">
            <h2>{t('topBooks')}</h2>
            {stats.topBooks.length === 0 ? (
              <p className="muted">{t('noSales')}</p>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th className="col-index">#</th>
                      <th>{t('bookTitle')}</th>
                      <th className="text-right">{t('soldCount')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topBooks.map((book, index) => (
                      <tr key={book.id}>
                        <td>{index + 1}</td>
                        <td><Link to={`/books/${book.id}`} className="admin-link">{book.title}</Link></td>
                        <td className="text-right">{formatNumber(book.sold)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default AdminDashboardPage
