import type { TimeOfDay } from "../lib/time";

const SKY = {
  morning: { top: "#7E8FC4", bottom: "#F2C9C4", sun: "#FFE3B0", x: 100, y: 250, stars: 0, cloud: "#FBE6E6" },
  day: { top: "#3F6FB5", bottom: "#BFD8EE", sun: "#FFF1C4", x: 250, y: 105, stars: 0, cloud: "#FFFFFF" },
  evening: { top: "#3B2458", bottom: "#D9788F", sun: "#F6C58A", x: 240, y: 262, stars: 0.3, cloud: "#C98BA6" },
  night: { top: "#060B1F", bottom: "#2A2F63", sun: "#E9E6F5", x: 240, y: 110, stars: 1, cloud: "#3B4376" },
};

const STARS = [[70, 80, 2], [120, 50, 1.5], [180, 110, 1], [240, 60, 2], [280, 140, 1.5], [100, 160, 1], [210, 180, 1.2], [60, 230, 1.5], [290, 90, 1]];
const CLOUDS = [{ top: 120, scale: 1.1, dur: 38, offset: 6 }, { top: 230, scale: 0.8, dur: 26, offset: 18 }, { top: 300, scale: 1.6, dur: 20, offset: 2 }];

// Təyyarə pəncərəsi: səma günün vaxtına görə dəyişir
export default function SkyWindow({ time }: { time: TimeOfDay }) {
  const sky = SKY[time];

  return (
      <svg className="window" viewBox="0 0 360 470" aria-hidden="true">
        <defs>
          <clipPath id="win-clip"><rect x="42" y="42" width="276" height="386" rx="126" /></clipPath>
          <linearGradient id="sky-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky.top} />
            <stop offset="1" stopColor={sky.bottom} />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="344" height="454" rx="160" fill="#E4DEE6" />
        <rect x="26" y="26" width="308" height="418" rx="142" fill="#BFB6C4" />
        <g clipPath="url(#win-clip)">
          <rect width="360" height="470" fill="url(#sky-fill)" />
          <g fill="#fff" opacity={sky.stars}>
            {STARS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
          </g>
          <circle cx={sky.x} cy={sky.y} r="30" fill={sky.sun} />
          {CLOUDS.map((c) => (
            <g key={c.top} transform={`translate(0 ${c.top}) scale(${c.scale})`}>
              <g style={{ animation: `cloud ${c.dur}s ${-c.offset}s linear infinite` }}>
                <path d="M20 40a16 16 0 0 1 6-31a26 26 0 0 1 46-4a20 20 0 0 1 30 14a12 12 0 0 1 4 21z" fill={sky.cloud} />
              </g>
            </g>
          ))}
          <g style={{ animation: "hover 6s ease-in-out infinite" }}>
            <path d="M30 470V400L300 292q22-6 20 8L190 372 150 470Z" fill="#8D93AC" />
            <path d="M30 418 312 297" stroke="#C9CDDD" strokeWidth="3" />
            <path d="M300 292l14-44q4-9 10-3l-2 46z" fill="#8B1538" />
          </g>
        </g>
        <rect x="42" y="42" width="276" height="386" rx="126" fill="none" stroke="#6E6678" strokeWidth="3" />
        <circle cx="180" cy="446" r="4" fill="#6E6678" />
      </svg>
  );
}
