import { Link, useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import StampButton from '../components/StampButton'
import type { Country } from '../types'
import Reviews from '../components/Reviews'
import AddToListButton from '../components/AddToListButton'
import CountryPeople from '../components/CountryPeople'
import CountryLocationMap from '../components/CountryLocationMap'
import CountryCityMap from '../components/CountryCityMap'
import { formatRating } from '../lib/format'
import { useCountryName } from '../lib/countryName'
import CountryPosts from '../components/CountryPosts'
import CountryAbout from '../components/CountryAbout'
import Flag from '../components/Flag'


export default function CountryPage() {
  const { t } = useTranslation();
  const cn = useCountryName();
  const [country, setCountry] = useState<Country | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ reloadkey, setReloadKey ] = useState(0);
  const { code } = useParams()

  useEffect(() => {
    let oldRequest = false;

    if (!code) return;

    async function getCountry() {
      setLoading(true);
      try{
        setError(null);
        const data = await api('/countries/' + code);
        if(!oldRequest){
          setCountry(data);
        }
      } catch(err) {
        if (!oldRequest) {
          if (err instanceof Error){
            setError(err.message);
          } else {
            setError(t('common.somethingWrong'))
          }
        }
      } finally {
        if (!oldRequest) {
          setLoading(false);
        }
      }
    }
    getCountry();
    return () => {oldRequest = true;}
  }, [code, reloadkey])

  const name = country ? cn(country.code, country.name) : "";
  const ratingText = country && country.average !== null
    ? formatRating(country.average) + " / 5"
    : t('ticket.noReviews');

  return (
    loading && !country ? <p>{t('common.loading')}</p> : error ? <p>{error}</p> : !country ? t('country.notFound') : (
      <>
        <div className="band ticket-band">
          <Link to="/countries" className="back">{t('country.back')}</Link>
          <section className="tk big">
            <div className="fb">
              <Flag code={country.code} src={country.flag} alt={t('ticket.flagOf', { name })} />
            </div>
            <div className="mid">
              <span className="tg">{t('ticket.tag')}</span>
              <span className="cd">{country.code}</span>
              <h1>{name}</h1>
              <div className="facts">
                <div><small>{t('country.rating')}</small><b>{ratingText}</b></div>
                <div><small>{t('country.visitedBy')}</small><b>{country.visitedCount ?? "–"}</b></div>
                <div><small>{t('country.wantToGo')}</small><b>{country.wishlistCount ?? "–"}</b></div>
              </div>
            </div>
            <div className="stub">
              <StampButton code={country.code} name={name} />
              <AddToListButton code={country.code} />
            </div>
          </section>
        </div>

        <CountryAbout code={country.code} />

        <div className="hd"><h2>{t('country.whereIs', { name })}</h2></div>
        <CountryLocationMap code={country.code} />

        <CountryPosts code={country.code} name={country.name} />

        <CountryPeople
          code={country.code}
          visitedCount={country.visitedCount ?? 0}
          wishlistCount={country.wishlistCount ?? 0}
        />

        <CountryCityMap code={country.code} />

        <Reviews code={country.code} onReviewsChanged={() => setReloadKey((k) => k + 1)} />
      </>
    )
  )
}