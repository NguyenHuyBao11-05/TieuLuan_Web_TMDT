import { useEffect, useState } from 'react'
import Banner from '../components/Banner'
import CategoryList from '../components/CategoryList'
import BookSection from '../components/BookSection'
import { getBooks } from '../api/bookApi'
import useCategories from '../hooks/useCategories'

function HomePage() {
  const categories = useCategories()
  const [sections, setSections] = useState({ forYou: [], newest: [], popular: [] })
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      getBooks({ sort: 'rating', size: 6 }),
      getBooks({ sort: 'newest', size: 6 }),
      getBooks({ sort: 'popular', size: 6 }),
    ])
      .then(([forYou, newest, popular]) => {
        if (active) {
          setSections({ forYou: forYou.content, newest: newest.content, popular: popular.content })
        }
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <Banner />
      {error && <div className="alert-error">{error}</div>}
      <CategoryList categories={categories} />
      <BookSection
        title="Dành cho bạn"
        subtitle="Gợi ý dựa trên những cuốn sách bạn đã xem, mua và đánh giá"
        badge="Gợi ý cá nhân hóa"
        books={sections.forYou}
        highlight
        seeAllLink={null}
      />
      <BookSection
        id="sach-moi"
        title="Sách mới"
        subtitle="Những đầu sách vừa phát hành"
        books={sections.newest}
        seeAllLink="/books?sort=newest"
      />
      <BookSection
        title="Bán chạy"
        subtitle="Được nhiều độc giả lựa chọn nhất"
        books={sections.popular}
        seeAllLink="/books?sort=popular"
      />
    </>
  )
}

export default HomePage
