import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <section className="band deep lost">
      <div className="flap big" role="img" aria-label="404">
        {["4", "0", "4"].map((ch, i) => (
          <span key={i} aria-hidden="true" style={{ animationDelay: `${i * 0.15}s` }}>{ch}</span>
        ))}
      </div>
      <h1>{t("notFound.title")}</h1>
      <p>{t("notFound.text")}</p>
      <Link to="/" className="btn-lg primary">{t("notFound.home")}</Link>
    </section>
  );
}