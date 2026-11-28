import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../lib/api";
import { useStamps } from "../context/StampsContext";
import type { Country } from "../types";

type Props = {
  status: "visited" | "wishlist";
  onPick: (country: Country) => Promise<boolean>;
  onClose: () => void;
};

export default function AddCountryPicker({ status, onPick, onClose }: Props) {
  const { stamps } = useStamps();
  const [all, setAll] = useState<Country[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);

  const title = status === "visited" ? "Add a visited country" : "Add to wishlist";

  useEffect(() => {
    let old = false;
    api("/countries")
      .then((data) => { if (!old) setAll(data); })
      .catch(() => { if (!old) setError("Could not load countries"); });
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
  const results = q
    ? all.filter((c) => c.name.toLowerCase().includes(q) && stamps[c.code] !== status).slice(0, 8)
    : [];

  async function pick(c: Country) {
    setBusy(true);
    setError(null);
    setAdded(null);
    const ok = await onPick(c);
    setBusy(false);
    if (ok) {
      setQuery("");
      setAdded(c.name);
    } else {
      setError("Could not add. Try again.");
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
          <button type="button" aria-label="Close" onClick={onClose}>×</button>
        </div>

        <input
          autoFocus
          placeholder="Search a country…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {added && <p className="add-picker-note ok">✓ {added} added</p>}
        {error && <p className="add-picker-note">{error}</p>}

        {results.length > 0 && (
          <ul className="add-picker-list">
            {results.map((c) => (
              <li key={c.code}>
                <button type="button" disabled={busy} onClick={() => pick(c)}>
                  <img src={c.flag} alt="" />
                  <span>{c.name}</span>
                  {stamps[c.code] && (
                    <small>moves from {stamps[c.code] === "visited" ? "Visited" : "Wishlist"}</small>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        {q && results.length === 0 && <p className="add-picker-note">No matches</p>}
      </div>
    </div>,
    document.body
  );
}