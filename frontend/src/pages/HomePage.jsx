import Banner from '../components/Banner'
import CategoryList from '../components/CategoryList'
import BookSection from '../components/BookSection'
import { categories, recommendedIds, newBookIds, bestSellerIds, getBooksByIds } from '../data/books'

function HomePage() {
  return (
    <>
      <Banner />
      <CategoryList categories={categories} />
      <BookSection
        title="Dành cho bạn"
        subtitle="Gợi ý dựa trên những cuốn sách bạn đã xem, mua và đánh giá"
        badge="Gợi ý cá nhân hóa"
        books={getBooksByIds(recommendedIds)}
        highlight
        seeAllLink={null}
      />
      <BookSection
        id="sach-moi"
        title="Sách mới"
        subtitle="Những đầu sách vừa phát hành"
        books={getBooksByIds(newBookIds)}
        seeAllLink="/books?sort=newest"
      />
      <BookSection
        title="Bán chạy"
        subtitle="Được nhiều độc giả lựa chọn nhất tháng này"
        books={getBooksByIds(bestSellerIds)}
        seeAllLink="/books?sort=popular"
      />
    </>
  )
}

export default HomePage
