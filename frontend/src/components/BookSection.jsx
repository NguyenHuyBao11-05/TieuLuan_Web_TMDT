import { Link } from 'react-router-dom'
import BookCard from './BookCard'
import { useLanguage } from '../context/LanguageContext'

function BookSection({ id, title, subtitle, badge, books, highlight, seeAllLink = '/books' }) {
  const { t } = useLanguage()

  return (
    <section id={id} className={highlight ? 'section section-highlight' : 'section'}>
      <div className="section-header">
        <div>
          <div className="section-title">
            <h2>{title}</h2>
            {badge && <span className="badge">{badge}</span>}
          </div>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        {seeAllLink && <Link to={seeAllLink} className="see-all">{t('seeAll')}</Link>}
      </div>
      <div className="book-grid">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </section>
  )
}

export default BookSection
