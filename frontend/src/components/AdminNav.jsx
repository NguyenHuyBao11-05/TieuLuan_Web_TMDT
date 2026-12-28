import { NavLink } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

const links = [
  { to: '/admin', label: 'adminDashboard' },
  { to: '/admin/orders', label: 'adminOrders' },
  { to: '/admin/shipper', label: 'adminShipper' },
  { to: '/admin/returns', label: 'adminReturns' },
  { to: '/admin/books', label: 'adminBooks' },
]

function AdminNav() {
  const { t } = useLanguage()

  return (
    <>
      <h1 className="page-title">{t('adminTitle')}</h1>
      <div className="tabs">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end className={({ isActive }) => (isActive ? 'tab active' : 'tab')}>
            {t(link.label)}
          </NavLink>
        ))}
      </div>
    </>
  )
}

export default AdminNav
