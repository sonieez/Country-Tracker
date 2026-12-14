import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import FollowButton from "./FollowButton";
import Flag from "./Flag";
import { useAuth } from "../context/AuthContext";
import { getCover } from "../lib/cover";
import type { Person } from "../context/FollowContext";

export type ListedPerson = Person & {
  visitedCount?: number;
  flags?: { code: string; flag: string }[];
};

// pasport cildi kimi kart
export default function PersonCard({ person }: { person: ListedPerson }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const name = person.displayName ?? t("passport.traveler");
  const link = user?.id === person.id ? "/profile" : `/users/${person.id}`;
  const count = person.visitedCount ?? 0;
  // rəng seçməyibsə, kartın öz növbəti rəngi qalır (CSS nth-child)
  const cover = person.passportColor ? getCover(person.passportColor) : null;
  const spine = cover ? ({ "--spine": cover.color, color: cover.ink } as CSSProperties) : undefined;

  return (
    <article className="pcard">
      <div className="spine" style={spine} aria-hidden="true">{t("home.coverLabel")}</div>
      <div className="pc-body">
        <Link className="pc-who" to={link}>
          {person.profilePicture ? (
            <img className="pc-av" src={person.profilePicture} alt="" referrerPolicy="no-referrer" />
          ) : (
            <span className="pc-av">{name.charAt(0).toUpperCase()}</span>
          )}
          <span>
            <b>{name}</b>
            {person.username && <small>@{person.username}</small>}
          </span>
        </Link>
        <div className="pc-foot">
          <div>
            <strong>{count}</strong> {t("users.countries", { count })}
            <div className="pc-flags">
              {person.flags?.map((f) => <Flag key={f.code} code={f.code} src={f.flag} alt={f.code} />)}
            </div>
          </div>
          <FollowButton person={person} />
        </div>
      </div>
    </article>
  );
}
