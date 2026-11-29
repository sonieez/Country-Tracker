import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import SignInModal from './SignInModal'
import LanguageSwitch from './LanguageSwitch'

export default function Layout() {
  const { t } = useTranslation()
  const { user, loading, signIn, signOut, signInOpen, openSignIn, closeSignIn } = useAuth()

  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [dark])

  return (
    <div className="wrap">
      <nav className="box">
        <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
          <img
            src={dark ? '/stampz-logo-artistic-dark.svg' : '/stampz-logo-artistic.svg'}
            alt=""
            width={40}
            height={40}
          />
          StampZ
        </Link>
        <NavLink to="/countries" className={({ isActive }) => (isActive ? 'on' : '')}>
          {t('nav.countries')}
        </NavLink>
        <NavLink to="/users" className={({ isActive }) => (isActive ? 'on' : '')}>
          {t('nav.people')}
        </NavLink>
        <span className="sp"></span>

        <LanguageSwitch />

        <button
          className="round"
          onClick={() => setDark(!dark)}
          aria-label={t('nav.switchTheme')}
          title={t('nav.themeTitle')}
        >
          {dark ? '☀' : '☾'}
        </button>

        {loading ?
          <span className="inline-block h-10 w-24" aria-hidden="true"></span> :
            user ?
              <>
                {user.profilePicture ? (
                  <Link to="/profile">
                    <img
                      src={user.profilePicture}
                      alt={user.displayName ?? user.email}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  </Link>
                ) : (
                  <Link to="/profile">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-stamp font-bold">
                      {(user.displayName ?? user.email)[0].toUpperCase()}
                    </span>
                  </Link>
                )}
                <button onClick={signOut} className="fill">{t('nav.signOut')}</button>
              </> :
                <button onClick={openSignIn} className="fill">{t('nav.signIn')}</button>
        }

      </nav>

      <main>
        <Outlet />
      </main>

      <footer className="box">
        <span>{t('footer.tagline')} · StampZ · 2026</span>
        <span>
          <Link to="/about">{t('footer.about')}</Link>
          {' · '}
          <a
            href="https://instagram.com/stampz_app"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('footer.contact')}
          </a>
          {' · '}
          <a href="mailto:sonie.zeynalova@gmail.com">{t('footer.email')}</a>
        </span>
      </footer>

      <SignInModal
        open={signInOpen}
        onClose={closeSignIn}
        onSignIn={signIn}
      />
    </div>
  )
}