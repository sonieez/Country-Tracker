import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <section className="box mt-4 p-8 text-center">
      <h1 className="text-3xl">{t("notFound.title")}</h1>
      <p className="mx-auto mt-3 max-w-xl" style={{ color: "var(--muted)" }}>
        {t("notFound.text")}
      </p>
      <Link to="/" className="fill mt-6 inline-block rounded-full px-6 py-2 font-medium">
        {t("notFound.home")}
      </Link>
    </section>
  );
}