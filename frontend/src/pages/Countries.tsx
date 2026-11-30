import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import { useCountryName } from "../lib/countryName";
import TicketCard from "../components/TicketCard";
import WorldMap from "../components/WorldMap";
import { useStamps } from "../context/StampsContext";
import type { Country } from "../types";
import { useAuth } from "../context/AuthContext";

// Axtarış üçün: kiçik hərf, diakritiklər (ö, ü, ç, ş, ğ) silinir, ə -> e, ı -> i
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ə/g, "e")
    .replace(/ı/g, "i");
}

export default function Countries() {
  const { t, i18n } = useTranslation();
  const cn = useCountryName();

  const [allCountries, setAllCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [sort, setSort] = useState<"az" | "za">('az');
  const [view, setView] = useState<"list" | "map">("list");
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "visited" | "wishlist" | "none">('all');
  const [mapShow, setMapShow] = useState({ visited: false, wishlist: false, none: false });
  const { stamps } = useStamps();
  
  const { user } = useAuth();
  const visitedCount = Object.values(stamps).filter((s) => s === "visited").length;
  const wishlistCount = Object.values(stamps).filter((s) => s === "wishlist").length;

  const PAGE_SIZE = 50;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Axtarış, filtr və ya sıralama dəyişəndə yenidən ilk 50-dən başla
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchInput, filter, sort]);

  // Bütün ölkələr bir dəfə yüklənir, axtarış brauzerdə aparılır
  useEffect(() => {
    let oldRequest = false;

    async function getCountries() {
      try {
        setError(null);
        const data = await api('/countries');
        if (!oldRequest) {
          setAllCountries(data);
        }
      } catch (err) {
        if (!oldRequest) {
          setError(err instanceof Error ? err.message : t('common.somethingWrong'));
        }
      } finally {
        if (!oldRequest) {
          setLoading(false);
        }
      }
    }
    getCountries();
    return () => { oldRequest = true; };
  }, [])

  // həm ingiliscə, həm seçilmiş dildəki ada görə axtarır
  const q = normalize(searchInput.trim());
  const countries = q
    ? allCountries.filter(
        (c) => normalize(c.name).includes(q) || normalize(cn(c.code, c.name)).includes(q)
      )
    : allCountries;

  const filteredCountries = countries.filter((c) => {
    const countryStatus = stamps[c.code];
    switch (filter){
      case "all":
        return true;
      case "visited":
        return countryStatus === "visited";
      case "wishlist":
        return countryStatus === "wishlist";
      case "none":
        return countryStatus === undefined;
    }
  })

  // Sıralama seçilmiş dilin ölkə adlarına görə aparılır
  const sortedCountries = [...filteredCountries].sort((a, b) => {
    const an = cn(a.code, a.name);
    const bn = cn(b.code, b.name);
    if (sort === 'az') {
      return an.localeCompare(bn, i18n.language);
    }
    return bn.localeCompare(an, i18n.language);
  });

  const activeCountry = allCountries.find((c) => c.code === activeCode);

  // Xəritə görünüşündə dəqiq uyğunluq və ya tək nəticə avtomatik seçilir
  useEffect(() => {
    if (view !== 'map') return;
    if (!q) return;
    const exact = countries.find(
      (c) => normalize(c.name) === q || normalize(cn(c.code, c.name)) === q
    );
    const pick = exact ?? (countries.length === 1 ? countries[0] : null);
    if (pick) setActiveCode(pick.code);
  }, [searchInput, view, allCountries, i18n.language]);

  function toggleMap(key: 'visited' | 'wishlist' | 'none') {
    setMapShow((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', margin: '32px 0 12px' }}>
        <h2 className="s" style={{ margin: 0 }}>{t('countries.title')}</h2>
        {user && (
          <div className="chips">
            <span className="chip"><i />{visitedCount} {t('countries.visited')}</span>
            <span className="chip w"><i />{wishlistCount} {t('countries.wishlist')}</span>
            <span className="chip r"><i />{allCountries.length ? allCountries.length - visitedCount - wishlistCount : 0} {t('countries.notStamped')}</span>
          </div>
        )}
      </div>
      <div className="tb">
        <input
          className="search"
          placeholder={t('countries.searchPlaceholder')}
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

      <div className="seg2" role="group" aria-label={t('countries.viewLabel')}>
        <button className={view === 'list' ? 'sel' : ''} aria-pressed={view === 'list'} onClick={() => setView('list')}>{t('countries.list')}</button>
        <button className={view === 'map' ? 'sel' : ''}  aria-pressed={view === 'map'} onClick={() => setView('map')}>{t('countries.map')}</button>
      </div>

      {view === 'list' ? (
        <>
          <select value={filter} className="pick" aria-label={t('countries.filterLabel')} onChange={(e) => setFilter(e.target.value as "all" | "visited" | "wishlist" | "none")}>
            <option value="all">{t('countries.filterAll')}</option>
            <option value="visited">{t('countries.filterVisited')}</option>
            <option value="wishlist">{t('countries.filterWishlist')}</option>
            <option value="none">{t('countries.filterNone')}</option>
          </select>

          <select value={sort} className="pick" aria-label={t('countries.sortLabel')} onChange={(e) => setSort(e.target.value as "az" | "za")}>
            <option value="az">{t('countries.sortAz')}</option>
            <option value="za">{t('countries.sortZa')}</option>
          </select>
        </>
      ) : (
        <div className="map-legend" role="group" aria-label={t('countries.mapHighlights')}>
          <button type="button" className={`legend-btn ${mapShow.visited ? 'on' : ''}`} aria-pressed={mapShow.visited} onClick={() => toggleMap('visited')}>
            <i style={{ background: '#e11d48' }} /> {t('countries.visited')}
          </button>
          <button type="button" className={`legend-btn ${mapShow.wishlist ? 'on' : ''}`} aria-pressed={mapShow.wishlist} onClick={() => toggleMap('wishlist')}>
            <i style={{ background: '#f59e0b' }} /> {t('countries.wishlist')}
          </button>
          <button type="button" className={`legend-btn ${mapShow.none ? 'on' : ''}`} aria-pressed={mapShow.none} onClick={() => toggleMap('none')}>
            <i className="hollow" /> {t('countries.notStamped')}
          </button>
        </div>
      )}
      </div>

      {loading ? <p>{t('common.loading')}</p> : error ? <p>{error}</p> :
        view === 'list' ? (sortedCountries.length === 0 ? <p>{t('countries.noMatch')}</p> :
          <>
            <div className="tks" style={{ marginTop: 16 }}>
              {sortedCountries.slice(0, visibleCount).map((c) => (
                <TicketCard key={c.id} country={c} />
              ))}
            </div>
            {visibleCount < sortedCountries.length && (
              <button
                style={{ display: 'block', margin: '24px auto' }}
                onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
              >
                {t('countries.showMore', { count: sortedCountries.length - visibleCount })}
              </button>
            )}
          </>) :
        <div className="mapw">
          <WorldMap activeCode={activeCode} onSelect={setActiveCode} show={mapShow} />
          <aside className="box side">
            {activeCountry ? <TicketCard country={activeCountry} /> : <small>{t('countries.selectPreview')}</small>}
            {q && countries.length > 1 && (
              <div className="map-matches">
                <small>{t('countries.matches')}</small>
                <div>
                  {countries.slice(0, 8).map((c) => (
                    <button key={c.code} type="button" onClick={() => setActiveCode(c.code)}>
                      {cn(c.code, c.name)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      }
    </>
  )
}