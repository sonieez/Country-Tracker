import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

type Post = {
  id: number
  imageUrl: string
  caption: string
  createdAt: string
  user: { id: string; displayName: string | null; username: string | null; profilePicture: string | null }
}

const MAX_MB = 15

// Şəkli brauzerdə kiçildir (maks. 1280px, JPEG), yükləmə sürətli olsun
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('shrink failed'))), 'image/jpeg', 0.82),
  )
}

export default function CountryPosts({ code, name }: { code: string; name: string }) {
  const { t, i18n } = useTranslation()
  const { user, openSignIn } = useAuth()
  const fileRef = useRef<HTMLInputElement>(null)

  const [posts, setPosts] = useState<Post[]>([])
  const [cover, setCover] = useState<{ url: string; label: string } | null>(null);
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Postları yüklə
  useEffect(() => {
    let old = false
    api('/countries/' + code + '/posts')
      .then((data) => { if (!old) setPosts(data) })
      .catch(() => { if (!old) setPosts([]) })
    return () => { old = true }
  }, [code])


  // Default cover: ölkənin paytaxtının Wikidata-dakı əsas şəkli
  useEffect(() => {
    let old = false
    setCover(null)

    const key = 'cap:' + code
    const cached = sessionStorage.getItem(key)
    if (cached !== null) {
      setCover(cached ? JSON.parse(cached) : null)
      return
    }

    const query = `SELECT ?img ?capLabel WHERE {
      ?c wdt:P297 "${code}"; wdt:P36 ?cap. ?cap wdt:P18 ?img.
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
    } LIMIT 1`
    fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const row = d?.results?.bindings?.[0]
        const result = row
          ? { url: row.img.value.replace(/^http:/, 'https:') + '?width=800', label: row.capLabel?.value ?? '' }
          : null
        sessionStorage.setItem(key, result ? JSON.stringify(result) : '')
        if (!old && result) setCover(result)
      })
      .catch(() => {})
    return () => { old = true }
  }, [code])

  // Seçilmiş şəklin önizləməsi
  useEffect(() => {
    if (!file) { setPreview(null); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function pick() {
    if (!user) { openSignIn(); return }
    fileRef.current?.click()
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (f.size > MAX_MB * 1024 * 1024) { setError(t('posts.tooBig', { mb: MAX_MB })); return }
    setError(null)
    setFile(f)
  }

  function cancel() {
    setFile(null)
    setCaption('')
    setError(null)
  }

  async function share() {
    if (!file || !user) return
    setBusy(true)
    setError(null)
    try {
      const blob = await shrink(file)
      const path = user.id + '/' + Date.now() + '.jpg'
      const { error: upErr } = await supabase.storage.from('posts').upload(path, blob, { contentType: 'image/jpeg' })
      if (upErr) throw upErr
      const { data } = supabase.storage.from('posts').getPublicUrl(path)

      const post = await api('/countries/' + code + '/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: data.publicUrl, caption }),
      })
      setPosts((prev) => [post, ...prev])
      cancel()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('posts.failed'))
    } finally {
      setBusy(false)
    }
  }

  async function remove(p: Post) {
    try {
      await api('/posts/' + p.id, { method: 'DELETE' })
      setPosts((prev) => prev.filter((x) => x.id !== p.id))
      const marker = '/object/public/posts/'
      const i = p.imageUrl.indexOf(marker)
      if (i !== -1) supabase.storage.from('posts').remove([p.imageUrl.slice(i + marker.length)])
    } catch (err) {
      setError(err instanceof Error ? err.message : t('posts.failed'))
    }
  }

  return (
    <section>
      <div className="hd"><h2>{t('posts.title')}</h2></div>

      {error && <p className="lerr">{error}</p>}

      {file && preview && (
        <div className="box post-form">
          <img src={preview} alt="" />
          <div className="pf-side">
            <textarea
              value={caption}
              maxLength={300}
              placeholder={t('posts.captionPlaceholder')}
              onChange={(e) => setCaption(e.target.value)}
            />
            <div className="seg">
              <button className="fill" onClick={share} disabled={busy}>
                {busy ? t('posts.uploading') : t('posts.share')}
              </button>
              <button onClick={cancel} disabled={busy}>{t('posts.cancel')}</button>
            </div>
          </div>
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />

      <div className="posts-grid">
        <button type="button" className="post-add" onClick={pick}>
          <span style={{ fontSize: 30, lineHeight: 1 }}>+</span>
          <span>{t('posts.add')}</span>
        </button>

        {cover && (
          <article className="box post">
            <img className="ph" src={cover.url} alt={cover.label} loading="lazy" />
            <div className="pb"><span className="wiki">{cover.label} · Wikimedia</span></div>
          </article>
        )}

        {posts.map((p) => (
          <article key={p.id} className="box post">
            <img className="ph" src={p.imageUrl} alt={p.caption || name} loading="lazy" />
            <div className="pb">
              {p.caption && <p>{p.caption}</p>}
              <div className="pm">
                <Link to={user?.id === p.user.id ? '/profile' : '/users/' + p.user.id}>
                  {p.user.displayName ?? p.user.username ?? '—'}
                </Link>
                <span>· {new Date(p.createdAt).toLocaleDateString(i18n.language)}</span>
                {user?.id === p.user.id && (
                  <button className="sm" style={{ marginLeft: 'auto' }} onClick={() => remove(p)}>
                    {t('posts.delete')}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {posts.length === 0 && !cover && <p className="lempty" style={{ marginTop: 12 }}>{t('posts.empty')}</p>}
    </section>
  )
}