import type { ReactNode } from "react";
import { useInView } from "../lib/useInView";

export default function Reveal({ children }: { children: ReactNode }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return <div ref={ref} className={seen ? "reveal shown" : "reveal"}>{children}</div>;
}
