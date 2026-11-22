import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BookCover from '../components/BookCover'
import BookSection from '../components/BookSection'
import QuantityInput from '../components/QuantityInput'
import NotFoundPage from './NotFoundPage'
import { useCart } from '../context/CartContext'
import { getBookById, getCategoryById, getRelatedBooks, getReviewsByBookId } from '../data/books'
import { formatDate, formatPrice } from '../utils/format'

function Stars({ value }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(value) ? 'star' : 'star-empty'}>★</span>
      ))}
    </span>
  )
}

function BookDetailPage() {
  const { id } = useParams()
  const book = getBookById(id)
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')

  if (!book) {
    return <NotFoundPage />
  }

  const category = getCategoryById(book.categoryId)
  const reviews = getReviewsByBookId(book.id)

  const handleAdd = () => {
    addToCart(book.id, quantity)
    setMessage(`Đã thêm ${quantity} cuốn vào giỏ hàng`)
  }

  const handleBuyNow = () => {
    addToCart(book.id, quantity)
    navigate('/cart')
  }

  const handleReview = (event) => {
    event.preventDefault()
    setReviewMessage('Bạn cần đăng nhập và đã mua sách này để gửi đánh giá.')
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link> / <Link to={`/books?category=${category.slug}`}>{category.name}</Link> / {book.title}
      </div>

      <div className="detail">
        <div className="detail-cover">
          <BookCover book={book} size="large" />
        </div>

        <div className="detail-info">
          <Link to={`/books?category=${category.slug}`} className="book-category">{category.name}</Link>
          <h1 className="detail-title">{book.title}</h1>
          <p className="muted">Tác giả: <strong>{book.author}</strong></p>
          <div className="detail-rating">
            <Stars value={book.rating} />
            <span>{book.rating}</span>
            <span className="muted">({book.ratingCount.toLocaleString('vi-VN')} đánh giá)</span>
          </div>

          <div className="detail-price">
            <span className="price">{formatPrice(book.price)}</span>
            <span className="old-price">{formatPrice(book.oldPrice)}</span>
            <span className="discount-inline">-{Math.round((1 - book.price / book.oldPrice) * 100)}%</span>
          </div>

          <table className="detail-table">
            <tbody>
              <tr><td>Nhà xuất bản</td><td>{book.publisher}</td></tr>
              <tr><td>Năm xuất bản</td><td>{book.publishedYear}</td></tr>
              <tr><td>Tình trạng</td><td>{book.stock > 0 ? `Còn ${book.stock} cuốn` : 'Hết hàng'}</td></tr>
            </tbody>
          </table>

          <div className="detail-actions">
            <QuantityInput value={quantity} max={book.stock} onChange={(v) => setQuantity(Math.max(1, Math.min(v, book.stock)))} />
            <button type="button" className="button button-outline" onClick={handleAdd}>Thêm vào giỏ</button>
            <button type="button" className="button" onClick={handleBuyNow}>Mua ngay</button>
          </div>
          {message && <p className="success-text">{message}</p>}
        </div>
      </div>

      <section className="section card">
        <h2>Giới thiệu sách</h2>
        <p className="description">{book.description}</p>
      </section>

      <section className="section card">
        <h2>Đánh giá của độc giả</h2>
        <div className="review-summary">
          <span className="review-score">{book.rating}</span>
          <div>
            <Stars value={book.rating} />
            <p className="muted">{book.ratingCount.toLocaleString('vi-VN')} lượt đánh giá</p>
          </div>
        </div>

        {reviews.length === 0 && <p className="muted">Chưa có nhận xét nào cho cuốn sách này.</p>}
        {reviews.map((review) => (
          <div key={review.id} className="review">
            <div className="review-head">
              <strong>{review.userName}</strong>
              <Stars value={review.rating} />
              <span className="muted">{formatDate(review.date)}</span>
            </div>
            <p>{review.comment}</p>
          </div>
        ))}

        <form className="review-form" onSubmit={handleReview}>
          <h3>Viết đánh giá</h3>
          <div className="rating-select">
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                className={i <= reviewRating ? 'star' : 'star-empty'}
                onClick={() => setReviewRating(i)}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            rows="3"
            placeholder="Chia sẻ cảm nhận của bạn về cuốn sách"
            value={reviewText}
            onChange={(event) => setReviewText(event.target.value)}
          />
          <button type="submit" className="button">Gửi đánh giá</button>
          {reviewMessage && <p className="error-text">{reviewMessage}</p>}
        </form>
      </section>

      <BookSection
        title="Sách liên quan"
        subtitle="Những cuốn sách thường được đọc cùng"
        books={getRelatedBooks(book)}
        seeAllLink={null}
      />
    </div>
  )
}

export default BookDetailPage
