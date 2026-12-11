import { Link } from 'react-router-dom'

function CategoryList({ categories }) {
  return (
    <section className="section">
      <div className="section-header">
        <h2>Thể loại</h2>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <Link key={category.id} to={`/books?category=${category.slug}`} className={`category-card category-${category.id}`}>
            <span className="category-name">{category.name}</span>
            <span className="category-count">{category.bookCount.toLocaleString('vi-VN')} đầu sách</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default CategoryList
