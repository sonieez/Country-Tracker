import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import type { Country } from "../types";
import type { Person } from "../context/FollowContext";
import { useStamps } from "../context/StampsContext";
import { useCountryName } from "../lib/countryName";
import PersonRow from "./PersonRow";
import ReviewCard from "./ReviewCard";
import AddCountryPicker from "./AddCountryPicker";
import InkStamp from "./InkStamp";
import PassportOpening from "./PassportOpening";
import { getCover } from "../lib/cover";

export type PassportReview = {
  rating: number;
  text: string;
  createdAt: string;
  country: { name: string; code: string; flag: string };
};

export type PassportData = {
  user: Person;
  visited: Country[];
  wishlist: Country[];
  reviews: PassportReview[];
  followersCount: number;
  followingCount: number;
};

type PublicList = { id: number; name: string; countries: Country[] };

const TABS = ["Stamps", "Wishlist", "Lists", "Reviews", "Followers", "Following"] as const;
type Tab = (typeof TABS)[number];

type Props = {
  data: PassportData;
  isOwn: boolean;
  actions: ReactNode; // sol səhifənin altındakı düymələr (Edit/Copy link və ya Follow)
  lists?: ReactNode;  // verilsə (öz profil) redaktə olunan ListsTab göstərilir
};

// Followers / Following siyahısını yalnız tab açılanda yükləyir
function usePeople(userId: string, kind: "followers" | "following", active: boolean, count: number) {
  const [people, setPeople] = useState<Person[] | null>(null);

  useEffect(() => {
    if (!active) return;
    let oldRequest = false;
    setPeople(null);
    api(`/users/${userId}/${kind}`)
      .then((res) => { if (!oldRequest) setPeople(res); })
      .catch(() => { if (!oldRequest) setPeople([]); });
    return () => { oldRequest = true; };
  }, [userId, kind, active, count]);

  return people;
}

function PeopleList({ people, empty }: { people: Person[] | null; empty: ReactNode }) {
  const { t } = useTranslation();
  if (people === null) return <p>{t("common.loading")}</p>;
  if (people.length === 0) return <div className="lempty">{empty}</div>;
  return (
    <div className="two" style={{ marginTop: 14 }}>
      {people.map((p) => (
        <PersonRow key={p.id} person={p} />
      ))}
    </div>
  );
}

// Başqasının siyahıları (yalnız oxumaq üçün)
function PublicLists({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const cn = useCountryName();
  const [lists, setLists] = useState<PublicList[] | null>(null);

  useEffect(() => {
    let oldRequest = false;
    api(`/users/${userId}/lists`)
      .then((res) => { if (!oldRequest) setLists(res); })
      .catch(() => { if (!oldRequest) setLists([]); });
    return () => { oldRequest = true; };
  }, [userId]);

  if (lists === null) return <p>{t("common.loading")}</p>;
  if (lists.length === 0) return <div className="lempty">{t("passport.noLists")}</div>;

  return (
    <>
      {lists.map((l) => (
        <div key={l.id} className="box lc">
          <div className="lh">
            <div>
              <b>{l.name}</b>
              <small>{t("lists.countryCount", { count: l.countries.length })}</small>
            </div>
          </div>
          {l.countries.length === 0 ? (
            <div className="lempty">{t("passport.emptyList")}</div>
          ) : (
            <div className="lchips">
              {l.countries.map((c) => (
                <span key={c.code} className="lchip">
                  <img src={c.flag} alt="" />
                  <Link to={`/countries/${c.code}`}>{cn(c.code, c.name)}</Link>
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </>
  );
}

export default function PassportView({ data, isOwn, actions, lists }: Props) {
  const { t } = useTranslation();
  const cn = useCountryName();
  const [tab, setTab] = useState<Tab>("Stamps");
  const { setStamp } = useStamps();
  // pasportun sahibinin seçdiyi rəng: başqaları da onu görür
  const cover = getCover(data.user.passportColor);

  // Lokal nüsxələr: öz profilində ölkə əlavə edəndə dərhal yenilənir
  const [visited, setVisited] = useState<Country[]>(data.visited);
  const [wishlist, setWishlist] = useState<Country[]>(data.wishlist);
  const [adding, setAdding] = useState<"visited" | "wishlist" | null>(null);

  useEffect(() => {
    setVisited(data.visited);
    setWishlist(data.wishlist);
  }, [data.visited, data.wishlist]);

  // Tab dəyişəndə picker bağlanır
  useEffect(() => {
    setAdding(null);
  }, [tab]);

  async function addCountry(country: Country, status: "visited" | "wishlist"): Promise<boolean> {
    const ok = await setStamp(country.code, status);
    if (!ok) return false;

    if (status === "visited") {
      setVisited((prev) => [...prev.filter((c) => c.code !== country.code), country]);
      setWishlist((prev) => prev.filter((c) => c.code !== country.code));
    } else {
      setWishlist((prev) => [...prev.filter((c) => c.code !== country.code), country]);
      setVisited((prev) => prev.filter((c) => c.code !== country.code));
    }
    return true;
  }

  const followers = usePeople(data.user.id, "followers", tab === "Followers", data.followersCount);
  const followingList = usePeople(data.user.id, "following", tab === "Following", data.followingCount);

  const nameLine = (data.user.displayName ?? "TRAVELER").toUpperCase().replace(/[^A-Z]+/g, "<");
  const passportNo = "SZ" + data.user.id.replace(/[^0-9a-z]/gi, "").slice(0, 8).toUpperCase();
  const mrz1 = ("P<STZ<<" + nameLine).padEnd(44, "<").slice(0, 44);
  const mrz2 = (passportNo + "<STZ<" + visited.length + "<250").padEnd(44, "<").slice(0, 44);

  return (
    <div className="pz-wrap" style={{ "--cover": cover.color, "--cover-ink": cover.ink } as CSSProperties}>
    <PassportOpening label={t("passport.top")} />
    <section className="pz">
        <div className="lp">
          <div className="top"><span>StampZ</span><span>{t("passport.top")}</span></div>
          <div className="who">
            <div className="photo">
              {data.user.profilePicture ? (
                <img src={data.user.profilePicture} alt="" referrerPolicy="no-referrer" />
              ) : (
                (data.user.displayName ?? "?").charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <div className="fld"><span>{t("passport.name")}</span><b>{data.user.displayName ?? t("passport.traveler")}</b></div>
              {data.user.username && (
                <div className="fld"><span>{t("passport.username")}</span><b>@{data.user.username}</b></div>
              )}
              <div className="fld"><span>{t("passport.passportNo")}</span><b>{passportNo}</b></div>
            </div>
          </div>

          <div className="pstats">
            <div className="pbig">
              <div>
                <b>{visited.length}</b>
                <span>{t("passport.stamps")}</span>
              </div>
              <div className="pbar">
                <i style={{ width: `${(visited.length / 250) * 100}%` }} />
              </div>
            </div>

            <div className="pmini">
              <div><b>{wishlist.length}</b><span>{t("passport.wishlist")}</span></div>
              <div><b>{data.reviews.length}</b><span>{t("passport.reviews")}</span></div>
            </div>

            <div className="psoc">
              <button type="button" onClick={() => setTab("Followers")}>
                <b>{data.followersCount}</b> {t("passport.followers")}
              </button>
              <span>·</span>
              <button type="button" onClick={() => setTab("Following")}>
                <b>{data.followingCount}</b> {t("passport.following")}
              </button>
            </div>
          </div>

          {actions}

          <div className="mrz2" aria-hidden="true">{mrz1}<br />{mrz2}</div>
        </div>

        <div className="rp">
          <div className="tabs">
            {TABS.map((tb) => (
              <button key={tb} type="button" className={tb === tab ? "on" : ""} aria-pressed={tb === tab} onClick={() => setTab(tb)}>{t(`passport.tab.${tb}`)}</button>
            ))}
          </div>

          <div className="pbody" key={tab}>
            {tab === "Stamps" ? (
              <>
                <div className="hd"><h2>{t("passport.visitedHeading", { count: visited.length })}</h2></div>
                {isOwn && adding === "visited" && (
                  <AddCountryPicker
                    status="visited"
                    onPick={(c) => addCountry(c, "visited")}
                    onClose={() => setAdding(null)}
                  />
                )}
                {visited.length === 0 && !isOwn ? (
                  <div className="lempty">{t("passport.noStamps")}</div>
                ) : (
                  <div className="sg">
                    {visited.map((c) => (
                      <div key={c.code}>
                        <Link className="stamp" to={`/countries/${c.code}`} aria-label={cn(c.code, c.name)}><InkStamp code={c.code} kind="visited" /></Link>
                        {cn(c.code, c.name)}
                      </div>
                    ))}
                    {isOwn && adding !== "visited" && (
                      <div>
                        <button type="button" className="stamp add" aria-label={t("passport.addCountry")} onClick={() => setAdding("visited")}>+</button>
                        {t("passport.addCountry")}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : tab === "Wishlist" ? (
              <>
                <div className="hd"><h2>{t("passport.wishlistHeading", { count: wishlist.length })}</h2></div>
                {isOwn && adding === "wishlist" && (
                  <AddCountryPicker
                    status="wishlist"
                    onPick={(c) => addCountry(c, "wishlist")}
                    onClose={() => setAdding(null)}
                  />
                )}
                {wishlist.length === 0 && !isOwn ? (
                  <div className="lempty">{t("passport.wishlistEmpty")}</div>
                ) : (
                  <div className="sg">
                    {wishlist.map((c) => (
                      <div key={c.code}>
                        <Link className="stamp wish" to={`/countries/${c.code}`} aria-label={cn(c.code, c.name)}><InkStamp code={c.code} kind="wishlist" /></Link>
                        {cn(c.code, c.name)}
                      </div>
                    ))}
                    {isOwn && adding !== "wishlist" && (
                      <div>
                        <button type="button" className="stamp add" aria-label={t("passport.addCountry")} onClick={() => setAdding("wishlist")}>+</button>
                        {t("passport.addCountry")}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : tab === "Lists" ? (
              lists ?? <PublicLists userId={data.user.id} />
            ) : tab === "Followers" ? (
              <>
                <div className="hd"><h2>{t("passport.followersHeading", { count: data.followersCount })}</h2></div>
                <PeopleList people={followers} empty={t("passport.noFollowers")} />
              </>
            ) : tab === "Following" ? (
              <>
                <div className="hd"><h2>{t("passport.followingHeading", { count: data.followingCount })}</h2></div>
                <PeopleList
                  people={followingList}
                  empty={
                    isOwn ? (
                      <>{t("passport.notFollowingYet")} <Link to="/users">{t("passport.findTravelers")}</Link></>
                    ) : (
                      t("passport.notFollowingOther")
                    )
                  }
                />
              </>
            ) : (
              <>
                <div className="hd"><h2>{t("passport.reviewsHeading", { count: data.reviews.length })}</h2></div>
                {data.reviews.length === 0 ? (
                  <p className="rv-empty">{t("passport.noReviews")}</p>
                ) : (
                  <div className="rv-list">
                    {data.reviews.map((r) => (
                      <ReviewCard key={r.country.code} review={r} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
    </section>
    </div>
  );
}