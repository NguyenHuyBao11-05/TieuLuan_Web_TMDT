import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

function CategoryList({ categories }) {
  const { t, pickText, formatNumber } = useLanguage()

  return (
    <section className="section">
      <div className="section-header">
        <h2>{t('categories')}</h2>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <Link key={category.id} to={`/books?category=${category.slug}`} className={`category-card category-${category.id}`}>
            <span className="category-name">{pickText(category.name, category.nameEn)}</span>
            <span className="category-count">{t('categoryBookCount', formatNumber(category.bookCount))}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default CategoryList
