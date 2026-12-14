import { useEffect, useRef, useState } from "react";

// Lövhənin "barabanı": hər xana hədəf hərfə çatana qədər sıra ilə çevrilir
const DRUM = " ABCÇDEƏFGĞHXIİJKQLMNOÖPRSŞTUÜVWYZ0123456789.–";
const STEP = 70;

function Cell({ target, run, delay }: { target: string; run: boolean; delay: number }) {
  const [face, setFace] = useState({ now: " ", before: " " });
  const current = useRef(" ");

  useEffect(() => {
    if (!run) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;

    function step() {
      const before = current.current;
      if (before === target) {
        // dayandı: çevrilən yarımları götür, xanada yalnız son hərf qalsın
        setFace({ now: target, before: target });
        return;
      }
      const next = still || !DRUM.includes(target) ? target : DRUM[(DRUM.indexOf(before) + 1) % DRUM.length];
      current.current = next;
      setFace({ now: next, before: still ? next : before });
      timer = window.setTimeout(step, STEP);
    }

    timer = window.setTimeout(step, still ? 0 : delay);
    return () => window.clearTimeout(timer);
  }, [target, run, delay]);

  const { now, before } = face;

  return (
    <span className="cell" aria-hidden="true">
      <span className="half top"><i>{now}</i></span>
      <span className="half bottom"><i>{before}</i></span>
      {now !== before && (
        <>
          <span key={"a" + now} className="half top fold"><i>{before}</i></span>
          <span key={"b" + now} className="half bottom unfold"><i>{now}</i></span>
        </>
      )}
    </span>
  );
}

type Props = { word: string; length: number; color: string; run: boolean; delay: number };

export default function SplitFlap({ word, length, color, run, delay }: Props) {
  const chars = Array.from(word.padEnd(length, " "));

  return (
    <span className="sf" role="img" aria-label={word} style={{ color }}>
      {chars.map((ch, i) => (
        <Cell key={i} target={ch} run={run} delay={delay + i * 45} />
      ))}
    </span>
  );
}
