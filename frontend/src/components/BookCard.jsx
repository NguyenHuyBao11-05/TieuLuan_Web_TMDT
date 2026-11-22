import { useState } from 'react'
import { Link } from 'react-router-dom'
import BookCover from './BookCover'
import { useCart } from '../context/CartContext'
import { getCategoryById } from '../data/books'
import { formatPrice } from '../utils/format'

function BookCard({ book }) {
  const { addToCart } = useCart()
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    addToCart(book.id)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <article className="book-card">
      <Link to={`/books/${book.id}`}>
        <BookCover book={book} />
      </Link>
      <div className="book-info">
        <span className="book-category">{getCategoryById(book.categoryId).name}</span>
        <Link to={`/books/${book.id}`} className="book-title">{book.title}</Link>
        <span className="book-author">{book.author}</span>
        <span className="book-rating">
          <span className="star">★</span> {book.rating} ({book.ratingCount.toLocaleString('vi-VN')})
        </span>
        <div className="book-price">
          <span className="price">{formatPrice(book.price)}</span>
          <span className="old-price">{formatPrice(book.oldPrice)}</span>
        </div>
        <button type="button" className={added ? 'button add-to-cart added' : 'button add-to-cart'} onClick={handleAdd}>
          {added ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ'}
        </button>
      </div>
    </article>
  )
}

export default BookCard
