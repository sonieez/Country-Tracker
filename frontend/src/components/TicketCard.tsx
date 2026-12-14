import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import StampButton from "./StampButton";
import Flag from "./Flag";
import type { Country } from '../types'
import { formatRating } from "../lib/format";
import { useCountryName } from "../lib/countryName";


export default function TicketCard({ country, tall }: { country: Country, tall?: boolean }) {
  const { t } = useTranslation();
  const cn = useCountryName();
  const name = cn(country.code, country.name);

  return (
    <article className={tall ? "tk tall" : "tk"}>
      <div className="fb">
        <Flag code={country.code} src={country.flag} alt={t('ticket.flagOf', { name })} />
      </div>
      <div className="mid">
        <span className="tg">{t('ticket.tag')}</span>
        <span className="cd">{country.code}</span>
        <Link className="nm" to={`/countries/${country.code}`}>{name}</Link>
        <span className="rate">
          {country.average === null ? t('ticket.noReviews') : formatRating(country.average) + " / 5"}
        </span>
      </div>
      <div className="stub">
        <StampButton code={country.code} name={name} />
      </div>
    </article>
  );
}
