import { useTranslation } from "react-i18next"

type SignInModalProps = {
  open: boolean
  onClose: () => void
  onSignIn: () => void
}

export default function SignInModal({ open, onClose, onSignIn }: SignInModalProps) {
  const { t } = useTranslation()

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="signin"
        role="dialog"
        aria-modal="true"
        aria-labelledby="signin-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="signin-cover" aria-hidden="true">
          <span>StampZ</span>
          <img src="/stampz-logo-artistic-dark.svg" alt="" width={96} height={96} />
          <small>{t('home.coverLabel')}</small>
        </div>
        <div className="signin-body">
          <h2 id="signin-title" className="text-2xl">{t('signin.title')}</h2>
          <p className="opacity-70">{t('signin.text')}</p>
          <button className="fill w-full" onClick={onSignIn}>
            {t('signin.google')}
          </button>
          <button className="w-full" onClick={onClose}>
            {t('signin.later')}
          </button>
        </div>
      </div>
    </div>
  )
}