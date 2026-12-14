import { useTranslation } from "react-i18next";
import TicketCard from "./TicketCard";
import type { Country } from '../types'

const CODES = ["FR", "IT", "JP", "AZ"];

export function PopularCountries({ countries }: { countries: Country[] }) {
  const { t } = useTranslation();
  const popular = CODES.flatMap((code) => countries.filter((c) => c.code === code));

  if (popular.length === 0) return null;

  return (
    <section className="sec">
      <h2>{t('popular.title')}</h2>
      <div className="tks four">
        {popular.map((c) => <TicketCard key={c.id} country={c} tall />)}
      </div>
    </section>
  )
}
