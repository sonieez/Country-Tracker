import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import PersonRow from "./PersonRow";
import type { Person } from "../context/FollowContext";

type PeopleData = { visited: Person[]; wishlist: Person[] };

export default function CountryPeople({
  code,
  visitedCount,
  wishlistCount,
}: {
  code: string;
  visitedCount: number;
  wishlistCount: number;
}) {
  const { t } = useTranslation();
  const [data, setData] = useState<PeopleData | null>(null);

  useEffect(() => {
    let oldRequest = false;

    async function getPeople() {
      try {
        const result = await api(`/countries/${code}/people`);
        if (!oldRequest) {
          setData(result);
        }
      } catch {
        if (!oldRequest) {
          setData(null);
        }
      }
    }
    getPeople();
    return () => { oldRequest = true; };
  }, [code]);

  if (!data) return null;

  function renderGroup(title: string, people: Person[]) {
    return (
      <>
        <div className="hd">
          <h2>{title}</h2>
        </div>
        {people.length === 0 ? (
          <div className="lempty">{t("people.nobody")}</div>
        ) : (
          <div className="two">
            {people.map((p) => (
              <PersonRow key={p.id} person={p} />
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {renderGroup(t("people.beenHere", { count: visitedCount }), data.visited)}
      {renderGroup(t("people.wantToGo", { count: wishlistCount }), data.wishlist)}
    </>
  );
}