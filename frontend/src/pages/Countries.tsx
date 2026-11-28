import { useEffect, useState } from "react"
import { api } from "../lib/api";
import TicketCard from "../components/TicketCard";
import WorldMap from "../components/WorldMap";
import { useStamps } from "../context/StampsContext";
import type { Country } from "../types";

export default function Countries() {
  
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [sort, setSort] = useState<"az" | "za">('az');
  const [view, setView] = useState<"list" | "map">("list");
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "visited" | "wishlist" | "none">('all');
  const [mapShow, setMapShow] = useState({ visited: false, wishlist: false, none: false });
  const [allCountries, setAllCountries] = useState<Country[]>([]);
  const { stamps } = useStamps();

  const PAGE_SIZE = 50;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Axtarış, filtr və ya sıralama dəyişəndə yenidən ilk 50-dən başla
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchInput, filter, sort]);
  
  useEffect(() => {
    let oldRequest = false;

    async function getCountries() {
      try{
        setError(null);
        const trimmed = searchInput.trim()
        const path = trimmed ? `/countries?search=${encodeURIComponent(trimmed)}` : '/countries';
        const data = await api(path);
        if (!oldRequest) {
          setCountries(data);
          if (!trimmed) setAllCountries(data);
        }
      } catch (err) {
        if (!oldRequest) {  
          if (err instanceof Error){
            setError(err.message);
          } else {
            setError("Something went wrong")
          }
        }
      } finally {
        if (!oldRequest) {
          setLoading(false);
        }
      }
    }
    getCountries();
    return () => {oldRequest = true;}
  }, [searchInput])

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

  const sortedCountries = [...filteredCountries].sort((a, b) => {
    if (sort === 'az') {
      return a.name.localeCompare(b.name);
    } 
    return b.name.localeCompare(a.name)
  });

  const activeCountry = (allCountries.length ? allCountries : countries).find((c) => c.code === activeCode);

  useEffect(() => {
    if (view !== 'map') return;
    const q = searchInput.trim().toLowerCase();
    if (!q) return;
    const exact = countries.find((c) => c.name.toLowerCase() === q);
    const pick = exact ?? (countries.length === 1 ? countries[0] : null);
    if (pick) setActiveCode(pick.code);
  }, [countries, searchInput, view]);

  function toggleMap(key: 'visited' | 'wishlist' | 'none') {
    setMapShow((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <>
      <h2 className="s">Countries</h2>
      <div className="tb">
        <input
          className="search"
          placeholder="Search countries..."
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      
      <div className="seg2" role="group" aria-label="View">
        <button className={view === 'list' ? 'sel' : ''} aria-pressed={view === 'list'} onClick={() => setView('list')}>List</button>
        <button className={view === 'map' ? 'sel' : ''}  aria-pressed={view === 'map'} onClick={() => setView('map')}>Map</button>
      </div>

      {view === 'list' ? (
        <>
          <select value={filter} className="pick" aria-label="Filter" onChange={(e) => setFilter(e.target.value as "all" | "visited" | "wishlist" | "none")}>
            <option value="all">Filter: All</option>
            <option value="visited">Filter: Visited</option>
            <option value="wishlist">Filter: Wishlist</option>
            <option value="none">Filter: Not stamped</option>
          </select>

          <select value={sort} className="pick" aria-label="Sort" onChange={(e) => setSort(e.target.value as "az" | "za")}>
            <option value="az">Sort: A–Z</option>
            <option value="za">Sort: Z–A</option>
          </select>
        </>
      ) : (
        <div className="map-legend" role="group" aria-label="Map highlights">
          <button type="button" className={`legend-btn ${mapShow.visited ? 'on' : ''}`} aria-pressed={mapShow.visited} onClick={() => toggleMap('visited')}>
            <i style={{ background: '#e11d48' }} /> Visited
          </button>
          <button type="button" className={`legend-btn ${mapShow.wishlist ? 'on' : ''}`} aria-pressed={mapShow.wishlist} onClick={() => toggleMap('wishlist')}>
            <i style={{ background: '#f59e0b' }} /> Wishlist
          </button>
          <button type="button" className={`legend-btn ${mapShow.none ? 'on' : ''}`} aria-pressed={mapShow.none} onClick={() => toggleMap('none')}>
            <i className="hollow" /> Not stamped
          </button>
        </div>
      )}
      </div>

      {loading ? <p>Loading...</p> : error ? <p>{error}</p> :
        view === 'list' ? (sortedCountries.length === 0 ? <p>No countries match</p> :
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
                Show more ({sortedCountries.length - visibleCount} left)
              </button>
            )}
          </>) :
        <div className="mapw">
          <WorldMap activeCode={activeCode} onSelect={setActiveCode} show={mapShow} />
          <aside className="box side">
            {activeCountry ? <TicketCard country={activeCountry} /> : <small>Select a country to preview it.</small>}
            {searchInput.trim() && countries.length > 1 && (
              <div className="map-matches">
                <small>Matches</small>
                <div>
                  {countries.slice(0, 8).map((c) => (
                    <button key={c.code} type="button" onClick={() => setActiveCode(c.code)}>
                      {c.name}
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