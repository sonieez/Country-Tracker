import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en";
import az from "./az";

let saved: string | null = null;
try {
  saved = localStorage.getItem("lang");
} catch {
  saved = null;
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, az: { translation: az } },
  lng: saved === "az" ? "az" : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (lang) => {
  document.documentElement.lang = lang;
  try {
    localStorage.setItem("lang", lang);
  } catch {
    /* ignore */
  }
});

export default i18n;