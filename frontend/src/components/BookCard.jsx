import { useState } from 'react'
import { Link } from 'react-router-dom'
import BookCover from './BookCover'
import { useCart } from '../context/CartContext'
import { useLanguage } from '../context/LanguageContext'

function BookCard({ book }) {
  const { addToCart } = useCart()
  const { t, pickText, formatNumber, formatPrice } = useLanguage()
  const [added, setAdded] = useState(false)
  const category = book.categories[0]
  const outOfStock = book.stockQuantity <= 0

  const handleAdd = () => {
    addToCart(book)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  let buttonText = t('addToCart')
  if (added) buttonText = t('added')
  if (outOfStock) buttonText = t('outOfStock')

  return (
    <article className="book-card">
      <Link to={`/books/${book.id}`}>
        <BookCover book={book} />
      </Link>
      <div className="book-info">
        {category && <span className="book-category">{pickText(category.name, category.nameEn)}</span>}
        <Link to={`/books/${book.id}`} className="book-title">{book.title}</Link>
        <span className="book-author">{book.author}</span>
        <span className="book-rating">
          <span className="star">★</span> {book.averageRating} ({formatNumber(book.ratingCount)})
        </span>
        <div className="book-price">
          <span className="price">{formatPrice(book.price)}</span>
          {book.originalPrice > book.price && <span className="old-price">{formatPrice(book.originalPrice)}</span>}
        </div>
        <button
          type="button"
          className={added ? 'button add-to-cart added' : 'button add-to-cart'}
          onClick={handleAdd}
          disabled={outOfStock}
        >
          {buttonText}
        </button>
      </div>
    </article>
  )
}

export default BookCard
