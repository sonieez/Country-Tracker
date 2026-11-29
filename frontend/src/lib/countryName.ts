import { useMemo } from "react";
import { useTranslation } from "react-i18next";

export function useCountryName() {
  const { i18n } = useTranslation();

  const names = useMemo(() => {
    try {
      return new Intl.DisplayNames([i18n.language], { type: "region" });
    } catch {
      return null;
    }
  }, [i18n.language]);

  // fallback: bazadakı ingiliscə ad
  return (code: string, fallback: string) => names?.of(code) ?? fallback;
}