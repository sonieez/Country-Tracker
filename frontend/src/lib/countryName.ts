import { useTranslation } from "react-i18next";
import countries from "i18n-iso-countries";
import az from "i18n-iso-countries/langs/az.json";

countries.registerLocale(az);

export function useCountryName() {
  const { i18n } = useTranslation();
  const isAz = i18n.language.startsWith("az");

  // ingiliscədə bazadakı ad; Azərbaycan dilində paketdəki tərcümə (tapılmasa bazadakı ad)
  return (code: string, fallback: string) => {
    if (!isAz) return fallback;
    return countries.getName(code, "az") ?? fallback;
  };
}