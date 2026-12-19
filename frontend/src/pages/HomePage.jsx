import { useEffect, useState } from 'react'
import Banner from '../components/Banner'
import CategoryList from '../components/CategoryList'
import BookSection from '../components/BookSection'
import { getBooks } from '../api/bookApi'
import { useLanguage } from '../context/LanguageContext'
import useCategories from '../hooks/useCategories'

function HomePage() {
  const { t } = useLanguage()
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
      {error && <div className="alert-error">{t(error)}</div>}
      <CategoryList categories={categories} />
      <BookSection
        title={t('forYou')}
        subtitle={t('forYouSubtitle')}
        badge={t('forYouBadge')}
        books={sections.forYou}
        highlight
        seeAllLink={null}
      />
      <BookSection
        id="sach-moi"
        title={t('newBooks')}
        subtitle={t('newBooksSubtitle')}
        books={sections.newest}
        seeAllLink="/books?sort=newest"
      />
      <BookSection
        title={t('bestSellers')}
        subtitle={t('bestSellersSubtitle')}
        books={sections.popular}
        seeAllLink="/books?sort=popular"
      />
    </>
  )
}

export default HomePage
