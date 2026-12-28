import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getWallet } from '../api/walletApi'
import { useLanguage } from '../context/LanguageContext'

function WalletPage() {
  const { t, formatPrice, formatDate } = useLanguage()
  const [wallet, setWallet] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getWallet()
      .then(setWallet)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <div className="page">
      <h1 className="page-title">{t('myWallet')}</h1>
      {error && <div className="alert-error">{t(error)}</div>}
      {!wallet && !error && <div className="empty">{t('loading')}</div>}

      {wallet && (
        <>
          <div className="card stat-card">
            <span className="muted">{t('walletBalance')}</span>
            <strong>{formatPrice(wallet.balance)}</strong>
            <span className="field-hint">{t('walletHint')}</span>
          </div>

          <div className="card mt">
            <h2>{t('walletHistory')}</h2>
            {wallet.transactions.length === 0 && <p className="muted">{t('walletEmpty')}</p>}
            {wallet.transactions.map((item) => (
              <div key={item.id} className="wallet-row">
                <div>
                  <span>{t(`wallet${item.type}`)}</span>
                  <p className="muted">
                    {formatDate(item.createdAt)} - <Link to={`/orders/${item.orderId}`} className="admin-link">{t('orderNumber', item.orderId)}</Link>
                  </p>
                </div>
                <strong className={item.amount > 0 ? 'amount-in' : 'amount-out'}>
                  {item.amount > 0 && '+'}{formatPrice(item.amount)}
                </strong>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default WalletPage
