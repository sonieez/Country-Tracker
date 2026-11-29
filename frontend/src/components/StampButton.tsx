import { useTranslation } from "react-i18next";
import { useStamps } from "../context/StampsContext";

type Props = {code: string, name: string}

export default function StampButton({code, name}: Props) {
  const { t } = useTranslation();
  const { stamps, cycleStamp } = useStamps();
  const countryStatus = stamps[code];

  const stampClass = countryStatus === "visited" ? "stamp" : countryStatus === "wishlist" ? "stamp wish" : "stamp add";
  const stampText = countryStatus ? code : "+";
  const statusText = countryStatus === "visited" ? t('stamp.stamped') : countryStatus === "wishlist" ? t('stamp.wishlist') : t('stamp.stampIt');

  return (
    <>
      <button className={stampClass} aria-label={t('stamp.aria', { name })} onClick={() => {cycleStamp(code)}}>
        {stampText}
      </button>
      <span className="cap">{statusText}</span>
    </>
  )
}