import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useStamps } from "../context/StampsContext";
import InkStamp from "./InkStamp";

type Props = {code: string, name: string}

export default function StampButton({code, name}: Props) {
  const { t } = useTranslation();
  const { stamps, cycleStamp } = useStamps();
  const countryStatus = stamps[code];
  // animasiya yalnız klikdən sonra oynasın, səhifə açılanda yox
  const [pressed, setPressed] = useState(false);

  const stampClass = countryStatus === "visited" ? "stamp" : countryStatus === "wishlist" ? "stamp wish" : "stamp add";
  const statusText = countryStatus === "visited" ? t('stamp.stamped') : countryStatus === "wishlist" ? t('stamp.wishlist') : t('stamp.stampIt');

  return (
    <>
      <button
        type="button"
        className={pressed ? stampClass + " fresh" : stampClass}
        aria-label={t('stamp.aria', { name }) + " – " + statusText}
        onClick={() => { setPressed(true); cycleStamp(code); }}
      >
        {countryStatus ? <InkStamp key={countryStatus} code={code} kind={countryStatus} /> : "+"}
      </button>
      <span className="cap">{statusText}</span>
    </>
  )
}
