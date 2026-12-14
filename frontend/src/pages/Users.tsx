import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import PersonCard, { type ListedPerson } from "../components/PersonCard";

export default function Users() {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [people, setPeople] = useState<ListedPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let oldRequest = false;

    api("/users")
      .then((data) => { if (!oldRequest) setPeople(data); })
      .catch(() => { if (!oldRequest) setFailed(true); })
      .finally(() => { if (!oldRequest) setLoading(false); });

    return () => { oldRequest = true; };
  }, []);

  // hamı artıq yüklənib, axtarış brauzerdə gedir
  const q = input.trim().replace(/^@/, "").toLocaleLowerCase();
  const results = people.filter((p) =>
    `${p.displayName ?? ""} ${p.username ?? ""}`.toLocaleLowerCase().includes(q)
  );

  return (
    <section>
      <div className="band page-head">
        <h1>{t("users.title")}</h1>
        <p>{t("users.subtitle")}</p>
        <input
          className="search"
          placeholder={t("users.placeholder")}
          aria-label={t("users.placeholder")}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>

      <div style={{ marginTop: 40 }}>
        {loading ? (
          <p>{t("common.loading")}</p>
        ) : failed ? (
          <p className="lerr">{t("common.somethingWrong")}</p>
        ) : results.length === 0 ? (
          <div className="lempty">{t("users.none")}</div>
        ) : (
          <div className="people">
            {results.map((p) => <PersonCard key={p.id} person={p} />)}
          </div>
        )}
      </div>
    </section>
  );
}
