// Bütün ölkələrdə bayraq eyni 3:2 ölçüdə görünür.
// Nisbəti çox fərqli olanlar (Nepal, İsveçrə, Vatikan) dartılmır, bütöv yerləşdirilir.
const KEEP_SHAPE = ["NP", "CH", "VA"];

// İsveçrə və Vatikanda yanda qalan yer bayrağın öz rəngi ilə dolur:
// şəklin sol yuxarı küncü böyüdülüb arxa fon edilir, Vatikanın sağ yarısı ağdır.
function sideFill(code: string, src: string) {
  const corner = `url(${JSON.stringify(src)}) 0 0 / 4000% 4000%`;
  if (code === "CH") return { background: corner };
  if (code === "VA") return { background: `linear-gradient(90deg, transparent 50%, #fff 50%), ${corner}` };
  return undefined;
}

export default function Flag({ code, src, alt }: { code: string; src: string; alt: string }) {
  const whole = KEEP_SHAPE.includes(code);
  return <img className={whole ? "flag whole" : "flag"} style={sideFill(code, src)} src={src} alt={alt} />;
}
