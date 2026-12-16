import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Country } from "../types";
import { CAPITALS, NAMES_EN } from "../lib/capitals";
import { useInView } from "../lib/useInView";
import SplitFlap from "./SplitFlap";
import { formatRating } from "../lib/format";
import { useCountryName } from "../lib/countryName";

const ROWS = [
  { code: "FR", short: "FRA" },
  { code: "IT", short: "ITA" },
  { code: "JP", short: "JPN" },
  { code: "AZ", short: "AZE" },
];

export default function DeparturesBoard({ countries, loaded }: { countries: Country[]; loaded: boolean }) {
  const { t, i18n } = useTranslation();
  const cn = useCountryName();
  const lang = i18n.language.startsWith("az") ? "az" : "en";
  const upper = (s: string) => s.toLocaleUpperCase(lang);
  const [ref, run] = useInView<HTMLElement>("0px 0px -140px 0px");

  return (
    <section ref={ref} className="band deep board">
      <h2>{t("board.title")}</h2>
      <div className="board-scroll">
        <div className="board-row head">
          <span>{t("board.code")}</span>
          <span>{t("board.country")}</span>
          <span>{t("board.capital")}</span>
          <span>{t("board.rating")}</span>
        </div>
        {ROWS.map((row, i) => {
          const country = countries.find((c) => c.code === row.code);
          const name = upper(cn(row.code, country?.name ?? NAMES_EN[row.code]));
          const delay = 200 + i * 250;
          // reytinq yalnız məlumat gələndən sonra çevrilir (gələnə qədər xanalar boş qalır)
          const rating = country && country.average !== null ? formatRating(country.average) : loaded ? "–" : "";
          return (
            <Link key={row.code} className="board-row" to={`/countries/${row.code}`}>
              <SplitFlap word={row.short} length={3} color="#C9A96E" run={run} delay={delay} />
              <SplitFlap word={name} length={10} color="#fff" run={run} delay={delay + 100} />
              <SplitFlap word={upper(CAPITALS[row.code][lang])} length={10} color="#D8A3B1" run={run} delay={delay + 200} />
              <SplitFlap word={String(rating)} length={3} color="#fff" run={run} delay={delay + 300} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
