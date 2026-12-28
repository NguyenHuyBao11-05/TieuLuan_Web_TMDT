import { useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useLanguage } from '../context/LanguageContext'
import useCategories from '../hooks/useCategories'

function Header() {
  const { cartCount } = useCart()
  const { user, logout } = useAuth()
  const { language, toggleLanguage, t, translate } = useLanguage()
  const categories = useCategories()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [keyword, setKeyword] = useState(searchParams.get('q') || '')
  const currentCategory = searchParams.get('category')

  const handleSearch = (event) => {
    event.preventDefault()
    const value = keyword.trim()
    navigate(value ? `/books?q=${encodeURIComponent(value)}` : '/books')
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="header">
      <div className="topbar">
        <div className="container topbar-inner">
          <span>{t('shippingNote')}</span>
          <div className="topbar-actions">
            <span className="topbar-right">{t('returnNote')}</span>
            <button type="button" className="language-button" onClick={toggleLanguage} title={t(language === 'vi' ? 'switchToEnglish' : 'switchToVietnamese')} aria-label={t(language === 'vi' ? 'switchToEnglish' : 'switchToVietnamese')}>
              <span className={language === 'vi' ? 'active' : ''}>VI</span>
              <span className={language === 'en' ? 'active' : ''}>EN</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container header-main">
        <Link to="/" className="logo">
          <span className="logo-mark">B</span>
          <span className="logo-text">BookStore</span>
        </Link>

        <form className="search" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder={t('searchPlaceholder')}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
          <button type="submit">{t('search')}</button>
        </form>

        <div className="header-actions">
          {user?.role === 'ADMIN' && <Link to="/admin" className="header-link header-admin">{t('admin')}</Link>}
          <Link to="/orders" className={user?.role === 'CUSTOMER' ? 'header-link header-orders' : 'header-link'}>{t('orders')}</Link>
          {user && <Link to="/wallet" className="header-link">{t('wallet')}</Link>}
          {user ? (
            <>
              <Link to="/addresses" className="header-user" title={t('myAddresses')}>{t('greeting', user.firstName)}</Link>
              <button type="button" className="header-link header-auth header-logout" onClick={handleLogout}>{t('logout')}</button>
            </>
          ) : (
            <Link to="/login" className="header-link header-auth">{t('login')}</Link>
          )}
          <Link to="/cart" className="cart-button">
            {t('cart')}
            <span className="cart-count">{cartCount}</span>
          </Link>
        </div>
      </div>

      <nav className="nav">
        <div className="container nav-inner">
          <NavLink to="/" end className="nav-link">{t('home')}</NavLink>
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/books?category=${category.slug}`}
              className={currentCategory === category.slug ? 'nav-link active' : 'nav-link'}
            >
              {translate(category.name)}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}

export default Header
