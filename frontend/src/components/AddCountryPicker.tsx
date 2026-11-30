import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import { useStamps } from "../context/StampsContext";
import { useCountryName } from "../lib/countryName";
import type { Country } from "../types";

type Props = {
  status?: "visited" | "wishlist";
  title?: string;
  exclude?: (country: Country) => boolean;
  onPick: (country: Country) => Promise<boolean>;
  onClose: () => void;
};

export default function AddCountryPicker({ status, title: customTitle, exclude, onPick, onClose }: Props) {
  const { t } = useTranslation();
  const cn = useCountryName();
  const { stamps } = useStamps();
  const [all, setAll] = useState<Country[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);

  const title = customTitle ?? (status === "visited" ? t("picker.addVisited") : t("picker.addWishlist"));

  useEffect(() => {
    let old = false;
    api("/countries")
      .then((data) => { if (!old) setAll(data); })
      .catch(() => { if (!old) setError(t("picker.couldNotLoad")); });
    return () => { old = true; };
  }, []);

  // Esc ilə bağla
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();
  // həm ingiliscə, həm seçilmiş dildəki ada görə axtarır
  const results = q
    ? all
        .filter(
          (c) =>
            (c.name.toLowerCase().includes(q) || cn(c.code, c.name).toLowerCase().includes(q)) &&
            (exclude ? !exclude(c) : stamps[c.code] !== status)
        )
        .slice(0, 8)
    : [];

  async function pick(c: Country) {
    setBusy(true);
    setError(null);
    setAdded(null);
    const ok = await onPick(c);
    setBusy(false);
    if (ok) {
      setQuery("");
      setAdded(cn(c.code, c.name));
    } else {
      setError(t("picker.couldNotAdd"));
    }
  }

  return createPortal(
    <div className="add-modal-backdrop" onClick={onClose}>
      <div
        className="box add-modal-card"
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="add-modal-head">
          <h3>{title}</h3>
          <button type="button" aria-label={t("picker.close")} onClick={onClose}>×</button>
        </div>

        <input
          autoFocus
          placeholder={t("picker.search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {added && <p className="add-picker-note ok">{t("picker.added", { name: added })}</p>}
        {error && <p className="add-picker-note">{error}</p>}

        {results.length > 0 && (
          <ul className="add-picker-list">
            {results.map((c) => (
              <li key={c.code}>
                <button type="button" disabled={busy} onClick={() => pick(c)}>
                  <img src={c.flag} alt="" />
                  <span>{cn(c.code, c.name)}</span>
                  {status && stamps[c.code] && (
                    <small>
                      {t("picker.movesFrom", {
                        from: stamps[c.code] === "visited" ? t("countries.visited") : t("countries.wishlist"),
                      })}
                    </small>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        {q && results.length === 0 && <p className="add-picker-note">{t("picker.noMatches")}</p>}
      </div>
    </div>,
    document.body
  );
}