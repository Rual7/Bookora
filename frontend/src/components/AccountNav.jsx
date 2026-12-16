import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { t } from '../i18n/t.js'
import './AccountNav.css'

export default function AccountNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // Leave the page first, so a private page does not flash its "sign in" message.
  function signOut() {
    navigate('/')
    logout()
  }

  return (
    <nav className="account-nav" aria-label={t('nav.account')}>
      <NavLink to="/orders">{t('footer.orders')}</NavLink>
      <NavLink to="/ebooks">{t('footer.ebooks')}</NavLink>
      <NavLink to="/addresses">{t('footer.addresses')}</NavLink>
      {user?.role === 'ADMIN' && <NavLink to="/admin">{t('admin.title')}</NavLink>}
      <button type="button" className="account-nav-signout" onClick={signOut}>{t('nav.signOut')}</button>
    </nav>
  )
}
