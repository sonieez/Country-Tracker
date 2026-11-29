import { useTranslation } from "react-i18next";

export default function LanguageSwitch() {
  const { i18n } = useTranslation();
  const current = i18n.language.startsWith("az") ? "az" : "en";

  return (
    <div className="seg2" role="group" aria-label="Language">
      {(["en", "az"] as const).map((l) => (
        <button
          key={l}
          type="button"
          className={current === l ? "sel" : ""}
          aria-pressed={current === l}
          onClick={() => i18n.changeLanguage(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}