import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { useStamps } from "../context/StampsContext";
import { useCountryName } from "../lib/countryName";
import type { Country } from "../types";
import SkyWindow from "./SkyWindow";
import { useTimeOfDay } from "../lib/time";
import Suitcase from "./Suitcase";

export default function CountriesHero({ countries }: { countries: Country[] }) {
  const { t, i18n } = useTranslation();
  const cn = useCountryName();
  const { user, loading, openSignIn } = useAuth();
  const { stamps } = useStamps();
  const time = useTimeOfDay();

  const byName = (a: Country, b: Country) => cn(a.code, a.name).localeCompare(cn(b.code, b.name), i18n.language);
  const visited = countries.filter((c) => stamps[c.code] === "visited").sort(byName);
  const wishlist = countries.filter((c) => stamps[c.code] === "wishlist").sort(byName);
  const next = wishlist[0];

  return (
    <section className="band chero">
      <div className="chero-l">
        <h1>{t(`hero.${time}`)}. {t("hero.whereNext")}</h1>
        {user ? (
          <>
            <div className="nums">
              <div><b style={{ color: "var(--gold)" }}>{visited.length}</b><span>{t("countries.visited")}</span></div>
              <div><b style={{ color: "var(--rose)" }}>{wishlist.length}</b><span>{t("countries.wishlist")}</span></div>
              <div><b>{countries.length ? countries.length - visited.length - wishlist.length : 0}</b><span>{t("hero.left")}</span></div>
            </div>
            {next && (
              <Link className="nextpass" to={`/countries/${next.code}`}>
                <div>
                  <small>{t("hero.next")}</small>
                  <b>{cn(next.code, next.name)}</b>
                </div>
                <div><img src={next.flag} alt="" /></div>
              </Link>
            )}
          </>
        ) : !loading && (
          <>
            <p style={{ color: "var(--mist)", margin: "18px 0 24px", maxWidth: 420 }}>{t("hero.guestText")}</p>
            <button type="button" className="btn-lg primary" onClick={openSignIn}>{t("home.getStarted")}</button>
          </>
        )}
      </div>
      <div className="chero-r">
        <SkyWindow time={time} />
      </div>
      {user && (
        <div style={{ flex: "1 1 100%" }}>
          <Suitcase countries={visited} />
        </div>
      )}
    </section>
  );
}
