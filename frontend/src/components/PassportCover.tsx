import type { Cover } from "../lib/cover";

export default function PassportCover({ cover, label, large }: { cover: Cover; label: string; large?: boolean }) {
  return (
    <div className={large ? "cover lg" : "cover"} style={{ background: cover.color, color: cover.ink }} aria-hidden="true">
      <span>StampZ</span>
      <svg width={large ? 104 : 84} height={large ? 104 : 84} viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1.3">
        <path d="M4 40a36 36 0 1 0 72 0a36 36 0 1 0-72 0M24 40a16 36 0 1 0 32 0a16 36 0 1 0-32 0M4 40H76M10 22H70M10 58H70M40 4V76" />
      </svg>
      <small>{label}</small>
    </div>
  );
}
