import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import BookCover from '../components/BookCover'
import BookSection from '../components/BookSection'
import QuantityInput from '../components/QuantityInput'
import NotFoundPage from './NotFoundPage'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useLanguage } from '../context/LanguageContext'
import { getBook, getBookReviews, getMyReview, getRelatedBooks, recordView, saveReview } from '../api/bookApi'
import { getDiscount } from '../utils/format'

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
  const location = useLocation()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const { t, pickText, formatNumber, formatPrice, formatDate } = useLanguage()
  const [book, setBook] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [addedQuantity, setAddedQuantity] = useState(0)
  const [cartMessage, setCartMessage] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewSaved, setReviewSaved] = useState(false)
  const [savingReview, setSavingReview] = useState(false)
  const [myReview, setMyReview] = useState(null)
  const viewedBy = useRef(null)
  const reviewSection = useRef(null)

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

  const bookLoaded = Boolean(book)

  useEffect(() => {
    if (bookLoaded && location.state?.toReviews) {
      reviewSection.current?.scrollIntoView()
    }
  }, [bookLoaded, location.state])

  useEffect(() => {
    if (!user) {
      return
    }
    let active = true
    getMyReview(id)
      .then((data) => {
        if (active) {
          setMyReview({ ...data, userId: user.id })
          setReviewRating(data.review?.rating || 5)
          setReviewText(data.review?.comment || '')
        }
      })
      .catch(() => null)
    if (viewedBy.current !== user.id) {
      viewedBy.current = user.id
      recordView(id).catch(() => null)
    }
    return () => {
      active = false
    }
  }, [id, user])

  if (error?.status === 404) {
    return <NotFoundPage />
  }

  if (error) {
    return <div className="page"><div className="alert-error">{t(error.message)}</div></div>
  }

  if (!book) {
    return <div className="page"><div className="empty">{t('loading')}</div></div>
  }

  const category = book.categories[0]
  const discount = getDiscount(book)
  const outOfStock = book.stockQuantity <= 0

  const addBook = async () => {
    setAddedQuantity(0)
    setCartMessage('')
    try {
      await addToCart(book, quantity)
      return true
    } catch (err) {
      setCartMessage(err.message)
      return false
    }
  }

  const handleAdd = async () => {
    if (await addBook()) setAddedQuantity(quantity)
  }

  const handleBuyNow = async () => {
    if (await addBook()) navigate('/cart')
  }

  const handleReview = async (event) => {
    event.preventDefault()
    setReviewMessage('')
    setReviewSaved(false)
    setSavingReview(true)
    try {
      const review = await saveReview(id, reviewRating, reviewText)
      const [bookData, reviewData] = await Promise.all([getBook(id), getBookReviews(id)])
      setBook(bookData)
      setReviews(reviewData)
      setMyReview({ canReview: true, review, userId: user.id })
      setReviewSaved(true)
    } catch (err) {
      setReviewMessage(err.errors?.comment || err.errors?.rating || err.message)
    } finally {
      setSavingReview(false)
    }
  }

  const reviewState = user && myReview?.userId === user.id ? myReview : null

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/">{t('home')}</Link> /{' '}
        {category && <><Link to={`/books?category=${category.slug}`}>{pickText(category.name, category.nameEn)}</Link> / </>}
        {book.title}
      </div>

      <div className="detail">
        <div className="detail-cover">
          <BookCover book={book} size="large" />
        </div>

        <div className="detail-info">
          {category && <Link to={`/books?category=${category.slug}`} className="book-category">{pickText(category.name, category.nameEn)}</Link>}
          <h1 className="detail-title">{book.title}</h1>
          <p className="muted">{t('author')}: <strong>{book.author}</strong></p>
          <div className="detail-rating">
            <Stars value={book.averageRating} />
            <span>{book.averageRating}</span>
            <span className="muted">({t('ratingCount', formatNumber(book.ratingCount))})</span>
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
              <tr><td>{t('publisher')}</td><td>{book.publisher}</td></tr>
              <tr><td>{t('publishedYear')}</td><td>{book.publishedYear}</td></tr>
              <tr><td>{t('stock')}</td><td>{outOfStock ? t('outOfStock') : t('inStock', book.stockQuantity)}</td></tr>
            </tbody>
          </table>

          <div className="detail-actions">
            <QuantityInput
              value={quantity}
              max={book.stockQuantity}
              onChange={(v) => setQuantity(Math.max(1, Math.min(v, book.stockQuantity)))}
            />
            <button type="button" className="button button-outline" onClick={handleAdd} disabled={outOfStock}>{t('addToCart')}</button>
            <button type="button" className="button" onClick={handleBuyNow} disabled={outOfStock}>{t('buyNow')}</button>
          </div>
          {addedQuantity > 0 && <p className="success-text">{t('addedToCart', addedQuantity)}</p>}
          {cartMessage && <p className="error-text">{t(cartMessage)}</p>}
        </div>
      </div>

      <section className="section card">
        <h2>{t('aboutBook')}</h2>
        <p className="description">{pickText(book.description, book.descriptionEn)}</p>
      </section>

      <section className="section card review-section" ref={reviewSection}>
        <h2>{t('readerReviews')}</h2>
        <div className="review-summary">
          <span className="review-score">{book.averageRating}</span>
          <div>
            <Stars value={book.averageRating} />
            <p className="muted">{t('ratingCount', formatNumber(book.ratingCount))}</p>
          </div>
        </div>

        {reviews.length === 0 && <p className="muted">{t('noReviews')}</p>}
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

        {!user && (
          <p className="review-note">
            {t('reviewLoginFirst')} <Link to="/login" state={{ from: location.pathname }}>{t('login')}</Link>
          </p>
        )}
        {reviewState && !reviewState.canReview && <p className="review-note">{t('reviewNotAllowed')}</p>}
        {reviewState?.canReview && (
          <form className="review-form" onSubmit={handleReview}>
            <h3>{reviewState.review ? t('editReview') : t('writeReview')}</h3>
            <div className="rating-select">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  type="button"
                  title={t('starLabel', i)}
                  aria-label={t('starLabel', i)}
                  className={i <= reviewRating ? 'star' : 'star-empty'}
                  onClick={() => setReviewRating(i)}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              rows="3"
              maxLength={1000}
              placeholder={t('reviewPlaceholder')}
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
            />
            <button type="submit" className="button" disabled={savingReview}>
              {reviewState.review ? t('updateReview') : t('sendReview')}
            </button>
            {reviewSaved && <p className="success-text">{t('reviewSaved')}</p>}
            {reviewMessage && <p className="error-text">{t(reviewMessage)}</p>}
          </form>
        )}
      </section>

      <BookSection
        title={t('relatedBooks')}
        subtitle={t('relatedBooksSubtitle')}
        books={related}
        seeAllLink={null}
      />
    </div>
  )
}

export default BookDetailPage
