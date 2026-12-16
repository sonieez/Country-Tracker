import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext"
import { Link, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import type { Country } from "../types";
import { COVERS, type Cover } from "../lib/cover";
import { PopularCountries } from "../components/PopularCountries";
import DeparturesBoard from "../components/DeparturesBoard";
import Globe from "../components/Globe";
import Reveal from "../components/Reveal";
import PassportCover from "../components/PassportCover";

const FEATURES = [
  { key: "stamp", icon: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8 12l3 3 5-6" },
  { key: "lists", icon: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14" },
  { key: "follow", icon: "M9 11a4 4 0 1 0 0-8a4 4 0 1 0 0 8M2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a7 7 0 0 1 4 7" },
];

export default function Home() {
  const { t } = useTranslation();
  const { user, loading, openSignIn } = useAuth();
  const [countries, setCountries] = useState<Country[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [cover, setCover] = useState<Cover>(COVERS[0]);

  useEffect(() => {
    let oldRequest = false;
    api("/countries")
      .then((data) => { if (!oldRequest) setCountries(data); })
      .catch(() => {})
      .finally(() => { if (!oldRequest) setLoaded(true); });
    return () => { oldRequest = true; };
  }, []);

  if (loading) return null;
  if (user) return <Navigate to="/countries" replace />;

  const coverLabel = t("home.coverLabel");

  return (
    <>
      <section className="band hero">
        <div>
          <h1>{t('home.heroTitle')}</h1>
          <p>{t('home.heroText')}</p>
          <div className="cta">
            <button type="button" onClick={openSignIn} className="btn-lg primary">{t('home.getStarted')}</button>
            <Link to="/countries" className="btn-lg ghostly">{t('home.browse')}</Link>
          </div>
        </div>
        <div className="globe">
          <Globe />
          <PassportCover cover={cover} label={coverLabel} />
        </div>
      </section>

      <Reveal><DeparturesBoard countries={countries} loaded={loaded} /></Reveal>

      <Reveal><PopularCountries countries={countries} /></Reveal>

      <Reveal>
        <section className="sec cols3">
          {FEATURES.map((f) => (
            <div key={f.key} className="feature">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={f.icon} />
              </svg>
              <h3>{t(`home.${f.key}Title`)}</h3>
              <p>{t(`home.${f.key}Sub`)}</p>
            </div>
          ))}
        </section>
      </Reveal>

      <Reveal>
        <section className="picker-band">
          <div>
            <h2>{t("home.coverTitle")}</h2>
            <p>{t("home.coverText")}</p>
            <div className="swatches">
              {COVERS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={c.id === cover.id ? "swatch on" : "swatch"}
                  aria-pressed={c.id === cover.id}
                  onClick={() => setCover(c)}
                >
                  <i style={{ background: c.color }} />
                  {t(`home.cover.${c.id}`)}
                </button>
              ))}
            </div>
          </div>
          <PassportCover cover={cover} label={coverLabel} large />
        </section>
      </Reveal>

      <Reveal>
        <section className="sec">
          <h2>{t("home.stepsTitle")}</h2>
          <ol className="cols3 steps">
            {[1, 2, 3].map((n) => (
              <li key={n} className="step">
                <b>{n}</b>
                <h3>{t(`home.step${n}Title`)}</h3>
                <p>{t(`home.step${n}Text`)}</p>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      <Reveal>
        <section className="sec faq">
          <h2>{t("home.faqTitle")}</h2>
          {[1, 2, 3, 4].map((n) => (
            <details key={n}>
              <summary>{t(`home.q${n}`)}</summary>
              <p>{t(`home.a${n}`)}</p>
            </details>
          ))}
        </section>
      </Reveal>

      <Reveal>
        <section className="sec closing">
          <h2>{t("home.closing")}</h2>
          <button type="button" onClick={openSignIn} className="btn-lg primary">{t('home.getStarted')}</button>
        </section>
      </Reveal>
    </>
  )
}
