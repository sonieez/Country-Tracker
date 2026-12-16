import { useLayoutEffect, useRef, useState } from "react";

// Profil açılanda pasport bağlı görünür, sonra üzlüyü açılır.
// Masaüstündə kitab kimi yana, telefonda (səhifələr alt-alta olduğu üçün) aşağıdan yuxarı açılır.
export default function PassportOpening({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // hərəkəti azaltmaq istəyənlər üçün animasiya yoxdur
  const [done, setDone] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useLayoutEffect(() => {
    const cover = ref.current;
    const wrap = cover?.parentElement;
    const book = wrap?.querySelector<HTMLElement>(".pz");
    const rightPage = book?.querySelector<HTMLElement>(".rp");
    if (done || !cover || !wrap || !book || !rightPage) return;

    const vertical = window.matchMedia("(max-width: 820px)").matches;
    const width = book.offsetWidth;
    const height = book.offsetHeight;
    // qatlanma xətti: telefonda alt səhifənin yuxarı kənarı, masaüstündə sağ səhifənin sol kənarı
    const fold = vertical ? rightPage.offsetTop : rightPage.offsetLeft;

    Object.assign(
      cover.style,
      vertical
        ? { left: "0px", top: `${fold}px`, width: `${width}px`, height: `${height - fold}px`, transformOrigin: "50% 0%" }
        : { left: `${fold}px`, top: "0px", width: `${width - fold}px`, height: `${height}px`, transformOrigin: "0% 50%" },
    );
    wrap.style.perspectiveOrigin = vertical ? `50% ${fold}px` : `${fold}px 50%`;

    const DURATION = 800;
    const DELAY = 200;
    const timing: KeyframeAnimationOptions = { duration: DURATION, delay: DELAY, easing: "cubic-bezier(.5,0,.25,1)", fill: "backwards" };

    // üzlük o biri səhifənin ölçüsünə düşür
    const turn = cover.animate(
      vertical
        ? [{ transform: "rotateX(0deg) scaleY(1)" }, { transform: `rotateX(180deg) scaleY(${fold / (height - fold)})` }]
        : [{ transform: "rotateY(0deg) scaleX(1)" }, { transform: `rotateY(-180deg) scaleX(${fold / (width - fold)})` }],
      { ...timing, fill: "both" },
    );

    // məlumat səhifəsi (sol/yuxarı) üzlük tam açılana qədər gizli qalır,
    // sonra üzlüyün solması ilə birlikdə yumşaq görünür
    const closed = vertical
      ? `inset(${fold}px 0px 0px 0px round 20px)`
      : `inset(0px 0px 0px ${fold}px round 4px 20px 20px 4px)`;
    const reveal = book.animate([{ clipPath: closed }, { clipPath: closed }], timing);
    const infoPage = book.querySelector<HTMLElement>(".lp");
    const infoIn = infoPage?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 200,
      delay: DELAY + DURATION,
      fill: "backwards",
    });

    // bağlı pasport yuxarıda/ortada dayanır, açıldıqca yerinə sürüşür (telefonda aşağı)
    const shift = wrap.animate(
      vertical
        ? [{ transform: `translateY(${-fold}px)` }, { transform: "translateY(0px)" }]
        : [{ transform: `translateX(${-fold / 2}px)` }, { transform: "translateX(0px)" }],
      timing,
    );

    // şəffaflıq üzlərə verilir: valideynə verilsə, brauzer 3D-ni yastılaşdırır
    const fades = Array.from(cover.children, (face) =>
      face.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: DELAY + DURATION, fill: "forwards" }),
    );
    fades[0].finished.then(() => setDone(true)).catch(() => {});

    return () => [turn, reveal, shift, infoIn, ...fades].forEach((a) => a?.cancel());
  }, [done]);

  if (done) return null;

  return (
    <div className="pz-open" ref={ref} aria-hidden="true" onClick={() => setDone(true)}>
      <div className="front">
        <span>StampZ</span>
        <svg width="120" height="120" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M4 40a36 36 0 1 0 72 0a36 36 0 1 0-72 0M24 40a16 36 0 1 0 32 0a16 36 0 1 0-32 0M4 40H76M10 22H70M10 58H70M40 4V76" />
        </svg>
        <small>{label}</small>
      </div>
      <div className="back" />
    </div>
  );
}
