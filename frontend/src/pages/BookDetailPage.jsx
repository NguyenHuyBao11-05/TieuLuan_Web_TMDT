import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BookCover from '../components/BookCover'
import BookSection from '../components/BookSection'
import QuantityInput from '../components/QuantityInput'
import NotFoundPage from './NotFoundPage'
import { useCart } from '../context/CartContext'
import { getBook, getBookReviews, getRelatedBooks } from '../api/bookApi'
import { formatDate, formatPrice, getDiscount } from '../utils/format'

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
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [book, setBook] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getBook(id), getRelatedBooks(id), getBookReviews(id)])
      .then(([bookData, relatedData, reviewData]) => {
        if (active) {
          setBook(bookData)
          setRelated(relatedData)
          setReviews(reviewData)
        }
      })
      .catch((err) => {
        if (active) setError(err)
      })
    return () => {
      active = false
    }
  }, [id])

  if (error?.status === 404) {
    return <NotFoundPage />
  }

  if (error) {
    return <div className="page"><div className="alert-error">{error.message}</div></div>
  }

  if (!book) {
    return <div className="page"><div className="empty">Đang tải...</div></div>
  }

  const category = book.categories[0]
  const discount = getDiscount(book)
  const outOfStock = book.stockQuantity <= 0

  const handleAdd = () => {
    addToCart(book, quantity)
    setMessage(`Đã thêm ${quantity} cuốn vào giỏ hàng`)
  }

  const handleBuyNow = () => {
    addToCart(book, quantity)
    navigate('/cart')
  }

  const handleReview = (event) => {
    event.preventDefault()
    setReviewMessage('Bạn cần đăng nhập và đã mua sách này để gửi đánh giá.')
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link> /{' '}
        {category && <><Link to={`/books?category=${category.slug}`}>{category.name}</Link> / </>}
        {book.title}
      </div>

      <div className="detail">
        <div className="detail-cover">
          <BookCover book={book} size="large" />
        </div>

        <div className="detail-info">
          {category && <Link to={`/books?category=${category.slug}`} className="book-category">{category.name}</Link>}
          <h1 className="detail-title">{book.title}</h1>
          <p className="muted">Tác giả: <strong>{book.author}</strong></p>
          <div className="detail-rating">
            <Stars value={book.averageRating} />
            <span>{book.averageRating}</span>
            <span className="muted">({book.ratingCount.toLocaleString('vi-VN')} đánh giá)</span>
          </div>

          <div className="detail-price">
            <span className="price">{formatPrice(book.price)}</span>
            {discount > 0 && (
              <>
                <span className="old-price">{formatPrice(book.originalPrice)}</span>
                <span className="discount-inline">-{discount}%</span>
              </>
            )}
          </div>

          <table className="detail-table">
            <tbody>
              <tr><td>Nhà xuất bản</td><td>{book.publisher}</td></tr>
              <tr><td>Năm xuất bản</td><td>{book.publishedYear}</td></tr>
              <tr><td>Tình trạng</td><td>{outOfStock ? 'Hết hàng' : `Còn ${book.stockQuantity} cuốn`}</td></tr>
            </tbody>
          </table>

          <div className="detail-actions">
            <QuantityInput
              value={quantity}
              max={book.stockQuantity}
              onChange={(v) => setQuantity(Math.max(1, Math.min(v, book.stockQuantity)))}
            />
            <button type="button" className="button button-outline" onClick={handleAdd} disabled={outOfStock}>Thêm vào giỏ</button>
            <button type="button" className="button" onClick={handleBuyNow} disabled={outOfStock}>Mua ngay</button>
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
          <span className="review-score">{book.averageRating}</span>
          <div>
            <Stars value={book.averageRating} />
            <p className="muted">{book.ratingCount.toLocaleString('vi-VN')} lượt đánh giá</p>
          </div>
        </div>

        {reviews.length === 0 && <p className="muted">Chưa có nhận xét nào cho cuốn sách này.</p>}
        {reviews.map((review) => (
          <div key={review.id} className="review">
            <div className="review-head">
              <strong>{review.userName}</strong>
              <Stars value={review.rating} />
              <span className="muted">{formatDate(review.createdAt)}</span>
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
        books={related}
        seeAllLink={null}
      />
    </div>
  )
}

export default BookDetailPage
