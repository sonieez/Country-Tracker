const PLANE = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";
const CITIES = [
  { x: 175, y: 215, label: "CDG", anchor: "end", dx: -10 },
  { x: 345, y: 250, label: "GYD", anchor: "start", dx: 12 },
  { x: 515, y: 290, label: "HND", anchor: "start", dx: 10 },
] as const;

// Bəzək qlobusu: fırlanan nöqtəli xəritə və uçuş xətləri
export default function Globe() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <svg viewBox="0 0 600 540" aria-hidden="true">
      <defs>
        <clipPath id="globe-clip"><circle cx="300" cy="270" r="200" /></clipPath>
      </defs>
      <circle cx="300" cy="270" r="236" fill="none" stroke="#C9A96E" strokeOpacity=".35" strokeDasharray="1 9" strokeWidth="3" strokeLinecap="round" />
      <circle cx="300" cy="270" r="200" fill="#17244D" />
      <g clipPath="url(#globe-clip)">
        <g transform="translate(100 70) scale(.8)">
          <g>
            {!still && <animateTransform attributeName="transform" type="translate" from="0 0" to="-1000 0" dur="60s" repeatCount="indefinite" />}
            <image href="/world.svg" width="1000" height="500" />
            <image href="/world.svg" x="1000" width="1000" height="500" />
          </g>
        </g>
        <g fill="none" stroke="#fff" strokeOpacity=".13">
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx="300" cy="270" ry="200" rx={[200, 130, 60][i]}>
              {!still && <animate attributeName="rx" values="200;0;200" dur="24s" begin={`-${i * 4}s`} repeatCount="indefinite" />}
            </ellipse>
          ))}
          <path d="M100 270H500M128 170H472M128 370H472" />
        </g>
      </g>
      <circle cx="300" cy="270" r="200" fill="none" stroke="#C3C8DC" strokeOpacity=".5" />
      <g fill="none" stroke="#C9A96E" strokeWidth="2">
        <path d="M175 215Q260 90 345 250" />
        <path d="M345 250Q450 110 515 290" />
      </g>
      {CITIES.map((c) => (
        <g key={c.label}>
          <circle cx={c.x} cy={c.y} r="5" fill="#fff" />
          <text x={c.x + c.dx} y={c.y - 10} textAnchor={c.anchor} fill="#fff" fontSize="20" fontFamily="'Barlow Condensed', sans-serif" fontWeight="700">{c.label}</text>
        </g>
      ))}
      {!still && (
        <g>
          <path d={PLANE} fill="#fff" transform="rotate(90) scale(1.5) translate(-11.5 -12)" />
          <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path="M175 215Q260 90 345 250Q450 110 515 290" />
        </g>
      )}
    </svg>
  );
}
