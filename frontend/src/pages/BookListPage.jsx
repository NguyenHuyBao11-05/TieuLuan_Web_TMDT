import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BookCard from '../components/BookCard'
import Pagination from '../components/Pagination'
import { getBooks } from '../api/bookApi'
import useCategories from '../hooks/useCategories'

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

function BookListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categories = useCategories()
  const [result, setResult] = useState({ content: [], totalElements: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const q = searchParams.get('q') || ''
  const categorySlug = searchParams.get('category') || ''
  const price = searchParams.get('price') || ''
  const sort = searchParams.get('sort') || 'popular'
  const page = Number(searchParams.get('page')) || 1

  useEffect(() => {
    let active = true
    const [minPrice, maxPrice] = price.split('-')
    setLoading(true)
    setError('')
    getBooks({ q, category: categorySlug, minPrice, maxPrice, sort, page, size: PAGE_SIZE })
      .then((data) => {
        if (active) setResult(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [q, categorySlug, price, sort, page])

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

  const category = categories.find((c) => c.slug === categorySlug)
  let title = 'Tất cả sách'
  if (category) title = category.name
  if (q) title = `Kết quả tìm kiếm cho "${q}"`

  let content
  if (error) {
    content = <div className="alert-error">{error}</div>
  } else if (loading) {
    content = <div className="empty">Đang tải...</div>
  } else if (result.content.length === 0) {
    content = <div className="empty">Không tìm thấy cuốn sách nào phù hợp.</div>
  } else {
    content = (
      <div className="book-grid book-grid-list">
        {result.content.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    )
  }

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
              <span className="muted">{result.totalElements} cuốn sách</span>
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

          {content}

          <Pagination page={page} totalPages={result.totalPages} onChange={(p) => updateParam('page', String(p))} />
        </div>
      </div>
    </div>
  )
}

export default BookListPage
