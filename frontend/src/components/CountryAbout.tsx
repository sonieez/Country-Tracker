import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

// Uzun mətni cümlə sərhədində ~420 simvola qədər qısaldır
function short(text: string, max = 420) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const end = cut.lastIndexOf('. ')
  return end > 150 ? cut.slice(0, end + 1) : cut.trimEnd() + '…'
}

type Info = { text: string; url: string }

export default function CountryAbout({ code }: { code: string }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language.startsWith('az') ? 'az' : 'en'
  const [info, setInfo] = useState<Info | null>(null)

  useEffect(() => {
    let old = false
    setInfo(null)

    const key = `about:${code}:${lang}`
    const cached = sessionStorage.getItem(key)
    if (cached !== null) {
      setInfo(cached ? JSON.parse(cached) : null)
      return
    }

    // Ölkə kodundan (P297) Wikipedia məqalə linkini tapır
    const query = `SELECT ?en ?az WHERE {
      ?c wdt:P297 "${code}".
      OPTIONAL { ?en schema:about ?c; schema:isPartOf <https://en.wikipedia.org/> }
      OPTIONAL { ?az schema:about ?c; schema:isPartOf <https://az.wikipedia.org/> }
    } LIMIT 1`

    async function load(): Promise<Info | null> {
      const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query))
      if (!r.ok) return null
      const row = (await r.json())?.results?.bindings?.[0]
      const articleUrl: string | undefined = (lang === 'az' ? row?.az?.value : undefined) ?? row?.en?.value
      if (!articleUrl) return null

      const secure = articleUrl.replace(/^http:/, 'https:')
      const host = new URL(secure).hostname
      const title = secure.split('/wiki/')[1]
      if (!title) return null

      const s = await fetch(`https://${host}/api/rest_v1/page/summary/${title}`)
      if (!s.ok) return null
      const d = await s.json()
      if (!d.extract) return null
      return { text: short(d.extract), url: d.content_urls?.desktop?.page ?? secure }
    }

    load()
      .then((result) => {
        sessionStorage.setItem(key, result ? JSON.stringify(result) : '')
        if (!old) setInfo(result)
      })
      .catch(() => {})

    return () => { old = true }
  }, [code, lang])

  if (!info) return null

  return (
    <section className="box about">
      <p>{info.text}</p>
      <a href={info.url} target="_blank" rel="noopener noreferrer">{t('about.more')}</a>
    </section>
  )
}