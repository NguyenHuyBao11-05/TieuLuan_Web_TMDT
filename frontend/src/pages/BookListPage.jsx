import { useSearchParams } from 'react-router-dom'
import BookCard from '../components/BookCard'
import Pagination from '../components/Pagination'
import { books, categories, getCategoryBySlug } from '../data/books'

const PAGE_SIZE = 12

const priceRanges = [
  { value: '', label: 'Tất cả' },
  { value: '0-100000', label: 'Dưới 100.000đ' },
  { value: '100000-200000', label: '100.000đ - 200.000đ' },
  { value: '200000-', label: 'Trên 200.000đ' },
]

const sortOptions = [
  { value: 'popular', label: 'Phổ biến' },
  { value: 'newest', label: 'Mới nhất' },
  { value: 'rating', label: 'Đánh giá cao' },
  { value: 'price-asc', label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' },
]

function normalize(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
}

function sortBooks(list, sort) {
  const sorted = [...list]
  if (sort === 'newest') sorted.sort((a, b) => b.publishedYear - a.publishedYear)
  if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
  if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
  if (sort === 'popular') sorted.sort((a, b) => b.ratingCount - a.ratingCount)
  return sorted
}

function BookListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const categorySlug = searchParams.get('category') || ''
  const price = searchParams.get('price') || ''
  const sort = searchParams.get('sort') || 'popular'
  const page = Number(searchParams.get('page')) || 1

  const category = getCategoryBySlug(categorySlug)
  const [minPrice, maxPrice] = price.split('-').map((v) => (v ? Number(v) : null))

  let result = books.filter((book) => {
    if (q && !normalize(book.title + ' ' + book.author).includes(normalize(q))) return false
    if (category && book.categoryId !== category.id) return false
    if (minPrice !== null && minPrice !== undefined && book.price < minPrice) return false
    if (maxPrice !== null && maxPrice !== undefined && book.price >= maxPrice) return false
    return true
  })
  result = sortBooks(result, sort)

  const totalPages = Math.ceil(result.length / PAGE_SIZE)
  const pageBooks = result.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams)
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    if (key !== 'page') {
      params.delete('page')
    }
    setSearchParams(params)
    window.scrollTo(0, 0)
  }

  let title = 'Tất cả sách'
  if (category) title = category.name
  if (q) title = `Kết quả tìm kiếm cho "${q}"`

  return (
    <div className="page">
      <div className="breadcrumb">Trang chủ / {title}</div>
      <div className="list-layout">
        <aside className="filter">
          <div className="filter-group">
            <h3>Thể loại</h3>
            <label>
              <input type="radio" name="category" checked={!categorySlug} onChange={() => updateParam('category', '')} />
              Tất cả
            </label>
            {categories.map((c) => (
              <label key={c.id}>
                <input
                  type="radio"
                  name="category"
                  checked={categorySlug === c.slug}
                  onChange={() => updateParam('category', c.slug)}
                />
                {c.name}
              </label>
            ))}
          </div>
          <div className="filter-group">
            <h3>Khoảng giá</h3>
            {priceRanges.map((range) => (
              <label key={range.value}>
                <input
                  type="radio"
                  name="price"
                  checked={price === range.value}
                  onChange={() => updateParam('price', range.value)}
                />
                {range.label}
              </label>
            ))}
          </div>
        </aside>

        <div className="list-content">
          <div className="list-toolbar">
            <div>
              <h1 className="page-title">{title}</h1>
              <span className="muted">{result.length} cuốn sách</span>
            </div>
            <label className="sort">
              Sắp xếp
              <select value={sort} onChange={(event) => updateParam('sort', event.target.value)}>
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>

          {pageBooks.length === 0 ? (
            <div className="empty">Không tìm thấy cuốn sách nào phù hợp.</div>
          ) : (
            <div className="book-grid book-grid-list">
              {pageBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} onChange={(p) => updateParam('page', String(p))} />
        </div>
      </div>
    </div>
  )
}

export default BookListPage
