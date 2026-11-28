import { useRef, createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { api } from "../lib/api"
import { useAuth } from "./AuthContext"

type CountryStatus = "visited" | "wishlist"
type StampMap = Record<string, CountryStatus>

type StampContextValue = {
  stamps: StampMap
  cycleStamp: (code: string) => Promise<void>
  setStamp: (code: string, status: CountryStatus | "none") => Promise<boolean>
}

const StampsContext = createContext<StampContextValue>({
  stamps: {},
  cycleStamp: async () => {},
  setStamp: async () => false,
})

function nextStatus(currentStatus: CountryStatus | undefined): CountryStatus | "none" {
  switch (currentStatus) {
    case undefined:
      return "visited"
    case "visited":
      return "wishlist"
    case "wishlist":
      return "none"
  }
}

export function StampsProvider({ children }: {children: ReactNode}) {
  const pending = useRef<Set<string>>(new Set());
  const [allStamps, setAllStamps] = useState<StampMap>({});
  const { user, openSignIn } = useAuth();

  useEffect(() => {
    let oldRequest = false;

    if (!user) {
      setAllStamps({});
      return;
    }
    async function loadStamps() {
      try{
        const loadedStamps = await api('/me/stamps');
        const convertedStamps: StampMap = {};

        for (const code of loadedStamps.visited) {
          convertedStamps[code] = "visited";
        }
        for (const code of loadedStamps.wishlist) {
          convertedStamps[code] = "wishlist";
        }
        if (oldRequest) return;

        setAllStamps(convertedStamps);
      } catch(err) {
        console.error(err);
      }
    }

    loadStamps();

    return () => {oldRequest = true;}
  }, [user?.id])

  // Konkret status təyin edir (optimistic + xəta olsa geri qaytarır). Uğurlu olsa true.
  async function setStamp(code: string, newStatus: CountryStatus | "none"): Promise<boolean> {
    if (!user) {
      openSignIn();
      return false;
    }
    if (pending.current.has(code)) return false;
    pending.current.add(code);

    const oldStatus = allStamps[code];

    setAllStamps((prev) => {
      const next = { ...prev };
      if (newStatus === "none") {
        delete next[code];
      } else {
        next[code] = newStatus;
      }
      return next;
    });

    try {
      await api(`/countries/${code}/stamp`, {
        method: "PUT",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      return true;
    } catch (err) {
      console.error(err);
      setAllStamps((prev) => {
        const next = { ...prev };
        if (oldStatus === undefined) {
          delete next[code];
        } else {
          next[code] = oldStatus;
        }
        return next;
      });
      return false;
    } finally {
      pending.current.delete(code);
    }
  }

  async function cycleStamp(code: string) {
    await setStamp(code, nextStatus(allStamps[code]));
  }

  return(
    <StampsContext.Provider value={{ stamps: allStamps, cycleStamp, setStamp }}>
      {children}
    </StampsContext.Provider>
  )
}

export function useStamps() {
  return useContext(StampsContext)
}