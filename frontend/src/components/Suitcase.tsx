import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Country } from "../types";
import { useCountryName } from "../lib/countryName";

const LIMIT = 10;

// Gəzilmiş ölkələrin stikerləri yapışdırılmış çamadan
export default function Suitcase({ countries }: { countries: Country[] }) {
  const { t } = useTranslation();
  const cn = useCountryName();
  const shown = countries.slice(0, LIMIT);

  return (
    <div className="suitcase-wrap">
      <div className="suitcase">
        {shown.length === 0 && <p>{t("hero.emptyCase")}</p>}
        {shown.map((c) => (
          <Link key={c.code} className="sticker" to={`/countries/${c.code}`} title={cn(c.code, c.name)} aria-label={cn(c.code, c.name)}>
            <img src={c.flag} alt="" />
            <span>{c.code}</span>
          </Link>
        ))}
        {countries.length > LIMIT && (
          <Link className="sticker" to="/profile">+{countries.length - LIMIT}</Link>
        )}
      </div>
    </div>
  );
}
