import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "../lib/supabase";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { COVERS, getCover, type Cover } from "../lib/cover";

type Props = {
  initial: {
    displayName: string | null;
    username: string | null;
    profilePicture: string | null;
    passportColor?: string | null;
  };
  onClose: () => void;
  onSaved: () => void;
};

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

export default function EditProfileModal({ initial, onClose, onSaved }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(initial.displayName ?? "");
  const [username, setUsername] = useState(initial.username ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(initial.profilePicture);
  const [color, setColor] = useState<Cover["id"]>(getCover(initial.passportColor).id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!picked.type.startsWith("image/")) {
      setError(t("edit.errImage"));
      return;
    }
    if (picked.size > MAX_SIZE) {
      setError(t("edit.errSize"));
      return;
    }
    setError(null);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      let profilePicture = initial.profilePicture;

      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "png";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(path, file, { contentType: file.type });
        if (uploadError) throw uploadError;
        profilePicture = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      }

      await api("/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          username: username.trim() === "" ? null : username,
          profilePicture,
          passportColor: color,
        }),
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 1000, display: "grid", placeItems: "center",
        padding: 16, background: "rgba(30,21,48,.55)",
      }}
    >
      <form
        className="box"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
        style={{ width: "100%", maxWidth: 420, maxHeight: "calc(100dvh - 32px)", overflowY: "auto", padding: 24, display: "flex", flexDirection: "column", gap: 14 }}
      >
        <h2 style={{ fontSize: 22 }}>{t("edit.title")}</h2>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="photo" style={{
            width: 72, height: 90, border: "1.5px solid var(--line)", borderRadius: 6,
            background: "var(--soft)", overflow: "hidden", display: "grid", placeItems: "center", flex: "none",
          }}>
            {preview ? (
              <img src={preview} alt="" referrerPolicy="no-referrer" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <b>{(displayName || "?").charAt(0).toUpperCase()}</b>
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <small style={{ display: "block", color: "var(--muted)", marginBottom: 8 }}>
              {t("edit.photoLabel")}
            </small>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              style={{ display: "none" }}
            />
            <button type="button" className="sm" onClick={() => fileRef.current?.click()}>
              {t("edit.choosePhoto")}
            </button>
            <small
              style={{
                display: "block", marginTop: 6, color: "var(--muted)",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 220,
              }}
            >
              {file ? file.name : t("edit.noFile")}
            </small>
          </div>
        </div>

        <label>
          <small style={{ color: "var(--muted)" }}>{t("edit.name")}</small>
          <input
            className="search" style={{ maxWidth: "none" }}
            value={displayName} maxLength={40}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </label>

        <label>
          <small style={{ color: "var(--muted)" }}>{t("edit.username")}</small>
          <input
            className="search" style={{ maxWidth: "none" }}
            value={username} maxLength={20}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t("edit.usernamePlaceholder")}
          />
        </label>

        <div>
          <small style={{ display: "block", color: "var(--muted)", marginBottom: 8 }}>{t("edit.color")}</small>
          <div className="swatches light">
            {COVERS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={c.id === color ? "swatch on" : "swatch"}
                aria-pressed={c.id === color}
                onClick={() => setColor(c.id)}
              >
                <i style={{ background: c.color }} />
                {t(`home.cover.${c.id}`)}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="lerr">{error}</p>}

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button type="button" onClick={onClose} disabled={saving}>{t("edit.cancel")}</button>
          <button type="submit" className="fill" disabled={saving}>
            {saving ? t("edit.saving") : t("edit.save")}
          </button>
        </div>
      </form>
    </div>
  );
}