import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Sprout, Menu, Globe2, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { languages } from '../languages/languages'

export default function Header() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { languageCode, setLanguageCode } = useLanguage()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="SSAM home">
        <span className="brand-mark">
          <Sprout size={25} />
        </span>
        <span>
          <strong>SSAM</strong>
          <small>South Sudan Agricultural Marketplace</small>
        </span>
      </Link>

      <nav className="desktop-nav" aria-label="Main navigation">
        <Link
          className={pathname === '/' && !hash ? 'active' : ''}
          to="/#home"
        >
          Home
        </Link>
        <Link
          className={pathname === '/marketplace' || hash === '#marketplace' ? 'active' : ''}
          to="/#marketplace"
        >
          Marketplace
        </Link>
        {user && (
          <Link
            className={pathname === '/dashboard' ? 'active' : ''}
            to="/dashboard"
          >
            Dashboard
          </Link>
        )}
        <Link to="/#how-it-works">How it works</Link>
        <Link to="/#about">About SSAM</Link>
      </nav>

      <div className="header-actions">
        <label className="language-picker" title="Select language">
          <Globe2 size={16} aria-hidden="true" />
          <span className="sr-only">Language</span>
          <select
            className="language-button"
            value={languageCode}
            onChange={(event) => setLanguageCode(event.target.value)}
            aria-label="Select language"
          >
            {languages.map((language) => (
              <option key={language.code} value={language.code}>
                {language.nativeName}
              </option>
            ))}
          </select>
        </label>

        {user ? (
          <>
            <Link className="login-link" to="/dashboard">
              {user.full_name} ({user.role === 'seller' ? 'Seller' : 'Buyer'})
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="button button-small"
              style={{ border: 0, cursor: 'pointer' }}
            >
              <LogOut size={14} /> Log out
            </button>
          </>
        ) : (
          <>
            <Link className="login-link" to="/login">
              Log in
            </Link>
            <Link className="button button-small" to="/register">
              Join SSAM
            </Link>
          </>
        )}
      </div>

      <button type="button" className="mobile-menu" aria-label="Open menu">
        <Menu />
      </button>
    </header>
  )
}