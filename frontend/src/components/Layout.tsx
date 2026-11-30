import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import SignInModal from './SignInModal'
import LanguageSwitch from './LanguageSwitch'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'

const icon = {
  width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true,
}

export default function Layout() {
  const { t } = useTranslation()
  const { user, loading, signIn, signOut, signInOpen, openSignIn, closeSignIn } = useAuth()

  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/', { replace: true })
  }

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

  const on = ({ isActive }: { isActive: boolean }) => (isActive ? 'on' : '')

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
        <NavLink to="/countries" className={(s) => 'nav-links ' + on(s)}>
          {t('nav.countries')}
        </NavLink>
        <NavLink to="/users" className={(s) => 'nav-links ' + on(s)}>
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
                  <Link to="/profile" className="nav-av">
                    <img
                      src={user.profilePicture}
                      alt={user.displayName ?? user.email}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  </Link>
                ) : (
                  <Link to="/profile" className="nav-av">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-stamp font-bold">
                      {(user.displayName ?? user.email)[0].toUpperCase()}
                    </span>
                  </Link>
                )}
                <button onClick={handleSignOut} className="fill nav-out">{t('nav.signOut')}</button>
              </> :
                <button onClick={openSignIn} className="fill nav-out">{t('nav.signIn')}</button>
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

      {/* Mobil üzən alt panel (yalnız ≤720px görünür) */}
      <div className="bnav" role="navigation" aria-label="Main">
        <NavLink to="/countries" className={on}>
          <svg {...icon}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
          {t('nav.countries')}
        </NavLink>
        <NavLink to="/users" className={on}>
          <svg {...icon}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5c2 .7 3 2.7 3 5.5" /></svg>
          {t('nav.people')}
        </NavLink>
        {user ? (
          <>
            <NavLink to="/profile" className={on}>
              <svg {...icon}><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M8.5 16.5h7" /></svg>
              {t('nav.passport')}
            </NavLink>
            <button onClick={handleSignOut}>
              <svg {...icon}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" /></svg>
              {t('nav.signOut')}
            </button>
          </>
        ) : (
          <button onClick={openSignIn}>
            <svg {...icon}><path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M14 7l5 5-5 5M19 12H8" /></svg>
            {t('nav.signIn')}
          </button>
        )}
      </div>

      <SignInModal
        open={signInOpen}
        onClose={closeSignIn}
        onSignIn={signIn}
      />
    </div>
  )
}