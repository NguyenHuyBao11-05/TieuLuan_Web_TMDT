import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { FREE_SHIPPING_FROM } from '../utils/format'

function Banner() {
  const { t, formatPrice } = useLanguage()

  return (
    <section className="banner">
      <div className="banner-main">
        <p className="banner-eyebrow">{t('bannerEyebrow')}</p>
        <h1>{t('bannerTitle')}</h1>
        <p className="banner-text">{t('bannerText')}</p>
        <Link to="/books?sort=newest" className="button button-light">{t('bannerButton')}</Link>
      </div>

      <div className="banner-side">
        <div className="promo promo-green">
          <p className="promo-title">{t('promoRecommendTitle')}</p>
          <p className="promo-text">{t('promoRecommendText')}</p>
        </div>
        <div className="promo promo-yellow">
          <p className="promo-title">{t('promoShippingTitle')}</p>
          <p className="promo-text">{t('promoShippingText', formatPrice(FREE_SHIPPING_FROM))}</p>
        </div>
      </div>
    </section>
  )
}

export default Banner
