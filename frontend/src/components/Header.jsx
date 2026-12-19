import { useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import useCategories from '../hooks/useCategories'

function Header() {
  const { cartCount } = useCart()
  const { user, logout } = useAuth()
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
          <span>Miễn phí giao hàng cho đơn từ 300.000đ</span>
          <span className="topbar-right">Đổi trả trong 7 ngày</span>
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
            placeholder="Tìm theo tên sách, tác giả..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
          <button type="submit">Tìm</button>
        </form>

        <div className="header-actions">
          <Link to="/orders" className="header-link">Đơn hàng</Link>
          {user ? (
            <>
              <span className="header-user">Chào, {user.firstName}</span>
              <button type="button" className="header-link header-auth header-logout" onClick={handleLogout}>Đăng xuất</button>
            </>
          ) : (
            <Link to="/login" className="header-link header-auth">Đăng nhập</Link>
          )}
          <Link to="/cart" className="cart-button">
            Giỏ hàng
            <span className="cart-count">{cartCount}</span>
          </Link>
        </div>
      </div>

      <nav className="nav">
        <div className="container nav-inner">
          <NavLink to="/" end className="nav-link">Trang chủ</NavLink>
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/books?category=${category.slug}`}
              className={currentCategory === category.slug ? 'nav-link active' : 'nav-link'}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}

export default Header
