import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import useCategories from '../hooks/useCategories'

function Footer() {
  const { t, translate } = useLanguage()
  const categories = useCategories()

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo logo-footer">
            <span className="logo-mark">B</span>
            <span className="logo-text">BookStore</span>
          </Link>
          <p className="footer-text">{t('footerText')}</p>
        </div>
        <div>
          <h3>{t('footerCategories')}</h3>
          {categories.slice(0, 4).map((category) => (
            <Link key={category.id} to={`/books?category=${category.slug}`}>
              {translate(category.name)}
            </Link>
          ))}
        </div>
        <div>
          <h3>{t('support')}</h3>
          <span>{t('buyingGuide')}</span>
          <span>{t('returnPolicy')}</span>
          <span>{t('shippingMethods')}</span>
        </div>
        <div>
          <h3>{t('account')}</h3>
          <Link to="/login">{t('login')}</Link>
          <Link to="/register">{t('register')}</Link>
          <Link to="/orders">{t('myOrders')}</Link>
          <Link to="/addresses">{t('myAddresses')}</Link>
          <Link to="/wallet">{t('myWallet')}</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">{t('footerBottom')}</div>
      </div>
    </footer>
  )
}

export default Footer
