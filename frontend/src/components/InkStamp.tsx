import { useTranslation } from "react-i18next";

const PLANE = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";

type Props = { code: string; kind: "visited" | "wishlist" };

// Mürəkkəb möhürü: forma ölkə koduna görə seçilir (dairə, düzbucaqlı, oval)
export default function InkStamp({ code, kind }: Props) {
  const { t } = useTranslation();
  const shape = (code.charCodeAt(0) + code.charCodeAt(1)) % 3;
  const dash = kind === "wishlist" ? "6 5" : undefined;

  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" aria-hidden="true">
      {shape === 0 ? (
        <>
          <circle cx="60" cy="60" r="56" strokeWidth="3" strokeDasharray={dash} />
          <circle cx="60" cy="60" r="48" strokeWidth="1" />
        </>
      ) : shape === 1 ? (
        <>
          <rect x="6" y="12" width="108" height="96" rx="12" strokeWidth="3" strokeDasharray={dash} />
          <rect x="13" y="19" width="94" height="82" rx="6" strokeWidth="1" />
        </>
      ) : (
        <>
          <ellipse cx="60" cy="60" rx="58" ry="49" strokeWidth="3" strokeDasharray={dash} />
          <ellipse cx="60" cy="60" rx="50" ry="42" strokeWidth="1" />
        </>
      )}
      <path d="M24 46H96M24 79H96" strokeWidth="1" />
      <g stroke="none" fill="currentColor" textAnchor="middle" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>
        <path d={PLANE} transform="translate(50 23) scale(.85)" />
        <text x="60" y="74" fontSize="34">{code}</text>
        <text x="60" y="95" fontSize="13" letterSpacing="1">{t(kind === "visited" ? "stamp.visitedMark" : "stamp.wishlistMark")}</text>
      </g>
    </svg>
  );
}
