// Günün vaxtı (salamlaşma və pəncərədəki səma üçün)
import { useEffect, useState } from "react";

export type TimeOfDay = "morning" | "day" | "evening" | "night";

function timeNow(): TimeOfDay {
  const h = new Date().getHours();
  return h < 6 || h >= 20 ? "night" : h < 11 ? "morning" : h < 17 ? "day" : "evening";
}

// səhifə açıq qalsa da, vaxt dəyişəndə görünüş yenilənir
export function useTimeOfDay() {
  const [time, setTime] = useState<TimeOfDay>(timeNow);

  useEffect(() => {
    const timer = setInterval(() => setTime(timeNow()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return time;
}
