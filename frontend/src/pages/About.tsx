import { useTranslation } from 'react-i18next'

const tech = ['React', 'TypeScript', 'Tailwind', 'Express', 'Prisma', 'Supabase']

export default function About() {
  const { t } = useTranslation()

  const steps = [
    { stamp: '+', cls: 'stamp add', title: t('about.step1Title'), text: t('about.step1Text') },
    { stamp: 'FR', cls: 'stamp', title: t('about.step2Title'), text: t('about.step2Text') },
    { stamp: 'JP', cls: 'stamp wish', title: t('about.step3Title'), text: t('about.step3Text') },
  ]

  return (
    <>
      <section className="box mt-4 p-8 text-center">
        <img
          src="/stampz-logo-artistic.svg"
          alt=""
          width={96}
          height={96}
          className="mx-auto mb-4"
        />
        <h1 className="text-3xl">{t('about.title')}</h1>
        <p className="mx-auto mt-3 max-w-xl">
          {t('about.intro')}
        </p>
      </section>

      <section className="box mt-4 p-6">
        <h2 className="s">{t('about.howTitle')}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.title} className="flex flex-col items-center gap-3 text-center">
              <span className={s.cls}>{s.stamp}</span>
              <b>{s.title}</b>
              <small>{s.text}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="box mt-4 p-6 text-center">
        <h2 className="s">{t('about.builtWith')}</h2>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {tech.map((name) => (
            <span
              key={name}
              className="rounded-full px-4 py-1"
              style={{ border: '1px solid var(--stamp)', color: 'var(--stamp)' }}
            >
              {name}
            </span>
          ))}
        </div>
        <a
          href="https://github.com/sonieez/Country-Tracker"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block rounded-full px-6 py-2 font-medium"
          style={{ background: 'var(--btn)', color: 'var(--card)', textDecoration: 'none' }}
        >
          {t('about.github')}
        </a>
      </section>
    </>
  )
}