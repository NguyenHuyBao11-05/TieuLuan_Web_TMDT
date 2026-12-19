import { Link, useNavigate } from 'react-router-dom'
import BookCover from '../components/BookCover'
import QuantityInput from '../components/QuantityInput'
import { useCart } from '../context/CartContext'
import { useLanguage } from '../context/LanguageContext'
import { FREE_SHIPPING_FROM, getShippingFee } from '../utils/format'

function CartPage() {
  const { cartItems, cartCount, subtotal, enoughStock, cartLoading, cartError, updateQuantity, removeFromCart } = useCart()
  const { t, formatPrice } = useLanguage()
  const navigate = useNavigate()
  const shippingFee = getShippingFee(subtotal)

  if (cartLoading) {
    return <div className="page"><div className="empty">{t('loading')}</div></div>
  }

  if (cartError) {
    return <div className="page"><div className="alert-error">{t(cartError)}</div></div>
  }

  if (cartItems.length === 0) {
    return (
      <div className="page">
        <h1 className="page-title">{t('cart')}</h1>
        <div className="empty card">
          <p>{t('cartEmpty')}</p>
          <Link to="/books" className="button">{t('continueShopping')}</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1 className="page-title">{t('cartTitle', cartCount)}</h1>
      <div className="cart-layout">
        <div className="card cart-list">
          {cartItems.map(({ book, quantity }) => (
            <div key={book.id} className="cart-item">
              <Link to={`/books/${book.id}`} className="cart-cover">
                <BookCover book={book} size="small" showDiscount={false} />
              </Link>
              <div className="cart-item-info">
                <Link to={`/books/${book.id}`} className="cart-item-title">{book.title}</Link>
                <span className="muted">{book.author}</span>
                <span className="price">{formatPrice(book.price)}</span>
                {quantity > book.stockQuantity && (
                  <span className="error-text">
                    {book.stockQuantity > 0 ? t('inStock', book.stockQuantity) : t('outOfStock')}
                  </span>
                )}
              </div>
              <div className="cart-item-actions">
                <QuantityInput value={quantity} max={book.stockQuantity} onChange={(v) => updateQuantity(book.id, v)} />
                <span className="cart-item-total">{formatPrice(book.price * quantity)}</span>
                <button type="button" className="link-button" onClick={() => removeFromCart(book.id)}>{t('remove')}</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card summary">
          <h2>{t('orderSummary')}</h2>
          <div className="summary-row"><span>{t('subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row">
            <span>{t('shippingFee')}</span>
            <span>{shippingFee === 0 ? t('free') : formatPrice(shippingFee)}</span>
          </div>
          {shippingFee > 0 && (
            <p className="hint">{t('buyMoreForFreeShipping', formatPrice(FREE_SHIPPING_FROM - subtotal))}</p>
          )}
          <div className="summary-row summary-total"><span>{t('total')}</span><span>{formatPrice(subtotal + shippingFee)}</span></div>
          <button type="button" className="button button-block" onClick={() => navigate('/checkout')} disabled={!enoughStock}>{t('goToCheckout')}</button>
          <Link to="/books" className="link-center">{t('continueShopping')}</Link>
        </div>
      </div>
    </div>
  )
}

export default CartPage
