import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import { useCountryName } from "../lib/countryName";
import AddCountryPicker from "./AddCountryPicker";
import type { Country } from "../types";

export type ListData = {
  id: number;
  name: string;
  countries: Pick<Country, "code" | "name" | "flag">[];
};

export default function ListsTab() {
  const { t } = useTranslation();
  const cn = useCountryName();
  const [lists, setLists] = useState<ListData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [addingId, setAddingId] = useState<number | null>(null);

  useEffect(() => {
    let oldRequest = false;

    async function getLists() {
      try {
        setError(null);
        const data = await api("/me/lists");
        if (!oldRequest) {
          setLists(data);
        }
      } catch (err) {
        if (!oldRequest) {
          setError(err instanceof Error ? err.message : t("common.somethingWrong"));
        }
      } finally {
        if (!oldRequest) {
          setLoading(false);
        }
      }
    }
    getLists();
    return () => { oldRequest = true; };
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name || creating) return;

    setCreating(true);
    try {
      setError(null);
      const created: ListData = await api("/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setLists((prev) => [created, ...prev]);
      setNewName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteList(id: number) {
    if (!window.confirm(t("lists.deleteConfirm"))) return;
    try {
      setError(null);
      await api("/lists/" + id, { method: "DELETE" });
      setLists((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    }
  }

  async function handleRemoveCountry(listId: number, code: string) {
    try {
      setError(null);
      await api(`/lists/${listId}/countries/${code}`, { method: "DELETE" });
      setLists((prev) =>
        prev.map((l) =>
          l.id === listId
            ? { ...l, countries: l.countries.filter((c) => c.code !== code) }
            : l
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    }
  }

  // Popup-dan seçilən ölkəni siyahıya əlavə edir
  async function addToList(listId: number, country: Country): Promise<boolean> {
    try {
      await api(`/lists/${listId}/countries/${country.code}`, { method: "PUT" });
      setLists((prev) =>
        prev.map((l) =>
          l.id === listId && !l.countries.some((c) => c.code === country.code)
            ? { ...l, countries: [...l.countries, { code: country.code, name: country.name, flag: country.flag }] }
            : l
        )
      );
      return true;
    } catch {
      return false;
    }
  }

  const addingList = lists.find((l) => l.id === addingId) ?? null;

  return (
    <>
      <div className="hd">
        <h2>{t("lists.title", { count: lists.length })}</h2>
        <small style={{ color: "var(--muted)" }}>{t("lists.subtitle")}</small>
      </div>

      <form className="lform" onSubmit={handleCreate}>
        <input
          className="search"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={t("lists.newPlaceholder")}
          maxLength={50}
        />
        <button className="fill" type="submit" disabled={creating || !newName.trim()}>
          {creating ? t("lists.creating") : t("lists.create")}
        </button>
      </form>

      {error && <p className="lerr">{error}</p>}

      {loading ? (
        <p>{t("common.loading")}</p>
      ) : lists.length === 0 ? (
        <div className="lempty">{t("lists.empty")}</div>
      ) : (
        lists.map((list) => (
          <div key={list.id} className="box lc">
            <div className="lh">
              <div>
                <b>{list.name}</b>
                <small>{t("lists.countryCount", { count: list.countries.length })}</small>
              </div>
              <button className="sm" onClick={() => handleDeleteList(list.id)}>
                {t("lists.delete")}
              </button>
            </div>

            {list.countries.length === 0 && (
              <div className="lempty" style={{ marginBottom: 10 }}>{t("lists.emptyList")}</div>
            )}

            <div className="lchips">
              {list.countries.map((c) => (
                <span key={c.code} className="lchip">
                  <img src={c.flag} alt="" />
                  <Link to={`/countries/${c.code}`}>{cn(c.code, c.name)}</Link>
                  <button
                    onClick={() => handleRemoveCountry(list.id, c.code)}
                    aria-label={t("lists.removeAria", { name: cn(c.code, c.name), list: list.name })}
                  >
                    ×
                  </button>
                </span>
              ))}
              <button
                type="button"
                className="lchip"
                style={{ borderStyle: "dashed", color: "var(--muted)", padding: "4px 14px", cursor: "pointer" }}
                onClick={() => setAddingId(list.id)}
              >
                + {t("passport.addCountry")}
              </button>
            </div>
          </div>
        ))
      )}

      {addingList && (
        <AddCountryPicker
          title={t("lists.addTo", { name: addingList.name })}
          exclude={(c) => addingList.countries.some((x) => x.code === c.code)}
          onPick={(c) => addToList(addingList.id, c)}
          onClose={() => setAddingId(null)}
        />
      )}
    </>
  );
}