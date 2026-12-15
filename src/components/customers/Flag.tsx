// Small round country flags, drawn as our own simplified SVGs (24×24, clipped round by the caller's class).
import type { ReactNode } from "react";

const R = "#d52b1e";
const W = "#ffffff";
const B = "#0b3d91";
const G = "#1f8a3b";
const Y = "#f6c445";
const K = "#111111";

const h = (...c: string[]) => c.map((f, i) => <rect key={i} x="0" y={(24 / c.length) * i} width="24" height={24 / c.length + 0.2} fill={f} />);
const v = (...c: string[]) => c.map((f, i) => <rect key={i} y="0" x={(24 / c.length) * i} height="24" width={24 / c.length + 0.2} fill={f} />);
const cross = (bg: string, fg: string, inner?: string) => (
  <>
    <rect width="24" height="24" fill={bg} />
    <rect x="6" width="5" height="24" fill={fg} />
    <rect y="9.5" width="24" height="5" fill={fg} />
    {inner && (
      <>
        <rect x="7.3" width="2.4" height="24" fill={inner} />
        <rect y="10.8" width="24" height="2.4" fill={inner} />
      </>
    )}
  </>
);
const star = (cx: number, cy: number, r: number, fill: string) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.42 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return <polygon points={pts} fill={fill} />;
};
const stripes = (n: number, a: string, b: string) =>
  Array.from({ length: n }, (_, i) => <rect key={i} y={(24 / n) * i} width="24" height={24 / n + 0.2} fill={i % 2 ? b : a} />);

const FLAGS: Record<string, ReactNode> = {
  germany: h(K, "#dd0000", "#ffce00"),
  "united-states": (
    <>
      {stripes(9, "#b22234", W)}
      <rect width="12" height="13.3" fill="#3c3b6e" />
      {[3, 7, 11].flatMap((x) => [3, 6.6, 10].map((y) => <circle key={`${x}-${y}`} cx={x - 0.5} cy={y} r="0.9" fill={W} />))}
    </>
  ),
  france: v("#0055a4", W, "#ef4135"),
  japan: (
    <>
      <rect width="24" height="24" fill={W} />
      <circle cx="12" cy="12" r="5.5" fill="#bc002d" />
    </>
  ),
  australia: (
    <>
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0h12v12H0z" fill="#012169" />
      <path d="M0 0l12 12M12 0L0 12" stroke={W} strokeWidth="2" />
      <path d="M6 0v12M0 6h12" stroke={W} strokeWidth="3" />
      <path d="M6 0v12M0 6h12" stroke="#c8102e" strokeWidth="1.6" />
      {star(6, 18, 2.4, W)}
      {star(18, 8, 1.4, W)}
      {star(16, 15, 1.4, W)}
      {star(20, 13, 1.2, W)}
      {star(18, 20, 1.4, W)}
    </>
  ),
  canada: (
    <>
      {v(R, W, W, R)}
      <path d="M12 6l1.4 2.8 2-0.8-0.6 3.6 2.2-1.2-0.4 2 1.6 0.4-3 2.6 0.4 1.6-3-0.6V18h-1.2v-1.6l-3 0.6 0.4-1.6-3-2.6 1.6-0.4-0.4-2 2.2 1.2-0.6-3.6 2 0.8z" fill={R} />
    </>
  ),
  "south-africa": (
    <>
      <rect width="24" height="12" fill="#e03c31" />
      <rect y="12" width="24" height="12" fill="#001489" />
      <path d="M0 0l12 12L0 24z" fill={W} />
      <path d="M0 3l9 9-9 9z" fill={Y} />
      <path d="M0 4.6l7.4 7.4L0 19.4z" fill={K} />
      <path d="M-2 -1l13 9.6H26v6.8H11L-2 25" fill="none" stroke="#007749" strokeWidth="4.2" />
      <path d="M2 1.6L11.8 9.8H26M2 22.4L11.8 14.2H26" fill="none" stroke={W} strokeWidth="1" />
    </>
  ),
  brazil: (
    <>
      <rect width="24" height="24" fill="#009b3a" />
      <path d="M12 3.5L22 12 12 20.5 2 12z" fill="#fedf00" />
      <circle cx="12" cy="12" r="4.6" fill="#002776" />
      <path d="M7.6 11.2c3-0.8 6-0.4 8.8 1" stroke={W} strokeWidth="0.8" fill="none" />
    </>
  ),
  russia: h(W, "#0039a6", "#d52b1e"),
  china: (
    <>
      <rect width="24" height="24" fill="#de2910" />
      {star(7, 7, 3.6, "#ffde00")}
      {star(12.5, 3.5, 1, "#ffde00")}
      {star(14.5, 6, 1, "#ffde00")}
      {star(14.5, 9.5, 1, "#ffde00")}
      {star(12.5, 12, 1, "#ffde00")}
    </>
  ),
  "united-arab-emirates": (
    <>
      {h("#00732f", W, K)}
      <rect width="7" height="24" fill="#ff0000" />
    </>
  ),
  india: (
    <>
      {h("#ff9933", W, "#138808")}
      <circle cx="12" cy="12" r="3" fill="none" stroke="#000080" strokeWidth="0.8" />
      <circle cx="12" cy="12" r="0.8" fill="#000080" />
    </>
  ),
  singapore: (
    <>
      {h("#ef3340", W)}
      <circle cx="7.5" cy="6" r="3.6" fill={W} />
      <circle cx="9" cy="6" r="3.4" fill="#ef3340" />
      {star(11, 4.4, 0.8, W)}
      {star(13, 6, 0.8, W)}
      {star(12, 8.2, 0.8, W)}
    </>
  ),
  "south-korea": (
    <>
      <rect width="24" height="24" fill={W} />
      <path d="M7 12a5 5 0 0 1 10 0z" fill="#cd2e3a" />
      <path d="M7 12a5 5 0 0 0 10 0z" fill="#0047a0" />
      <path d="M7 12a2.5 2.5 0 0 0 5 0a2.5 2.5 0 0 1 5 0" fill="#cd2e3a" />
      <path d="M3 5l3 -2M3.6 6l3-2M4.2 7l3-2M17 19l3-2M17.6 20l3-2M18.2 21l3-2M17 3l3 2M17.6 2l3 2M3 19l3 2M3.6 18l3 2" stroke={K} strokeWidth="0.7" />
    </>
  ),
  mexico: (
    <>
      {v("#006847", W, "#ce1126")}
      <circle cx="12" cy="12" r="2.2" fill="#8c6c2e" />
    </>
  ),
  argentina: (
    <>
      {h("#74acdf", W, "#74acdf")}
      <circle cx="12" cy="12" r="2" fill="#f6b40e" />
    </>
  ),
  italy: v("#009246", W, "#ce2b37"),
  spain: (
    <>
      <rect width="24" height="24" fill="#aa151b" />
      <rect y="6" width="24" height="12" fill="#f1bf00" />
      <rect x="5" y="9.5" width="3" height="5" rx="0.6" fill="#aa151b" />
    </>
  ),
  portugal: (
    <>
      <rect width="24" height="24" fill="#da291c" />
      <rect width="9.6" height="24" fill="#046a38" />
      <circle cx="9.6" cy="12" r="3.6" fill="#ffe900" />
      <circle cx="9.6" cy="12" r="2.2" fill="#da291c" />
    </>
  ),
  egypt: (
    <>
      {h("#ce1126", W, K)}
      <circle cx="12" cy="12" r="1.8" fill="#c09300" />
    </>
  ),
  thailand: (
    <>
      <rect width="24" height="24" fill="#a51931" />
      <rect y="4" width="24" height="16" fill={W} />
      <rect y="8" width="24" height="8" fill="#2d2a4a" />
    </>
  ),
  nigeria: v("#008751", W, "#008751"),
  indonesia: h("#ce1126", W),
  netherlands: h("#ae1c28", W, "#21468b"),
  sweden: cross("#006aa7", "#fecc00"),
  norway: cross("#ba0c2f", W, "#00205b"),
  denmark: cross("#c8102e", W),
  ireland: v("#169b62", W, "#ff883e"),
  switzerland: (
    <>
      <rect width="24" height="24" fill="#d52b1e" />
      <rect x="10" y="5" width="4" height="14" fill={W} />
      <rect x="5" y="10" width="14" height="4" fill={W} />
    </>
  ),
  poland: h(W, "#dc143c"),
  kenya: (
    <>
      {h(K, "#bb0000", "#006600")}
      <rect y="7.6" width="24" height="1" fill={W} />
      <rect y="15.4" width="24" height="1" fill={W} />
      <ellipse cx="12" cy="12" rx="2.8" ry="5" fill="#bb0000" stroke={K} strokeWidth="0.8" />
    </>
  ),
  vietnam: (
    <>
      <rect width="24" height="24" fill="#da251d" />
      {star(12, 12.4, 5.4, "#ffcd00")}
    </>
  ),
  philippines: (
    <>
      {h("#0038a8", "#ce1126")}
      <path d="M0 0l11 12L0 24z" fill={W} />
      <circle cx="4" cy="12" r="1.6" fill="#fcd116" />
    </>
  ),
  "new-zealand": (
    <>
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0l12 12M12 0L0 12" stroke={W} strokeWidth="2" />
      <path d="M6 0v12M0 6h12" stroke={W} strokeWidth="3" />
      <path d="M6 0v12M0 6h12" stroke="#c8102e" strokeWidth="1.6" />
      {star(18, 7, 1.4, "#c8102e")}
      {star(15.5, 12, 1.4, "#c8102e")}
      {star(20.5, 12, 1.2, "#c8102e")}
      {star(18, 18, 1.5, "#c8102e")}
    </>
  ),
  chile: (
    <>
      {h(W, "#d52b1e")}
      <rect width="9" height="12" fill="#0039a6" />
      {star(4.5, 6, 2.2, W)}
    </>
  ),
  colombia: (
    <>
      <rect width="24" height="24" fill="#ce1126" />
      <rect width="24" height="18" fill="#003893" />
      <rect width="24" height="12" fill="#fcd116" />
    </>
  ),
  turkey: (
    <>
      <rect width="24" height="24" fill="#e30a17" />
      <circle cx="10" cy="12" r="5" fill={W} />
      <circle cx="11.3" cy="12" r="4" fill="#e30a17" />
      {star(16, 12, 2, W)}
    </>
  ),
  israel: (
    <>
      <rect width="24" height="24" fill={W} />
      <rect y="3" width="24" height="2.6" fill="#0038b8" />
      <rect y="18.4" width="24" height="2.6" fill="#0038b8" />
      <path d="M12 7.6l3.8 6.6H8.2z M12 16.4l-3.8-6.6h7.6z" fill="none" stroke="#0038b8" strokeWidth="0.9" />
    </>
  ),
  "saudi-arabia": (
    <>
      <rect width="24" height="24" fill="#006c35" />
      <path d="M6 9h12M7 11h10" stroke={W} strokeWidth="1" />
      <path d="M6 15h11l1-1" stroke={W} strokeWidth="0.9" fill="none" />
    </>
  ),
  finland: cross(W, "#002f6c"),
  austria: h("#ed2939", W, "#ed2939"),
  belgium: v(K, "#fdda24", "#ef3340"),
  malaysia: (
    <>
      {stripes(10, "#cc0001", W)}
      <rect width="12" height="12" fill="#010066" />
      <circle cx="5.4" cy="6" r="3.2" fill="#ffcc00" />
      <circle cx="6.4" cy="6" r="2.7" fill="#010066" />
      {star(9.2, 6, 1.6, "#ffcc00")}
    </>
  ),
  peru: v("#d91023", W, "#d91023"),
  morocco: (
    <>
      <rect width="24" height="24" fill="#c1272d" />
      <path d="M12 6.6l1.5 4.6h4.8l-3.9 2.8 1.5 4.6L12 15.8l-3.9 2.8 1.5-4.6-3.9-2.8h4.8z" fill="none" stroke="#006233" strokeWidth="0.9" />
    </>
  ),
  greece: (
    <>
      {stripes(9, "#0d5eaf", W)}
      <rect width="13.3" height="13.3" fill="#0d5eaf" />
      <rect x="5.3" width="2.7" height="13.3" fill={W} />
      <rect y="5.3" width="13.3" height="2.7" fill={W} />
    </>
  ),
  "czech-republic": (
    <>
      {h(W, "#d7141a")}
      <path d="M0 0l12 12L0 24z" fill="#11457e" />
    </>
  ),
  taiwan: (
    <>
      <rect width="24" height="24" fill="#fe0000" />
      <rect width="12" height="12" fill="#000095" />
      <circle cx="6" cy="6" r="3" fill={W} />
    </>
  ),
  "united-kingdom": (
    <>
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0l24 24M24 0L0 24" stroke={W} strokeWidth="4" />
      <path d="M0 0l24 24M24 0L0 24" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M12 0v24M0 12h24" stroke={W} strokeWidth="6" />
      <path d="M12 0v24M0 12h24" stroke="#c8102e" strokeWidth="3.4" />
    </>
  ),
};

/** Round country flag, 16px by default (`/flags/<slug>` in the reference; ours are drawn). */
export function Flag({ country, className = "inline-block size-4 shrink-0 rounded-full align-[-3px] ring-[0.5px] ring-black/10 dark:ring-white/15" }: { country: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden style={{ overflow: "hidden" }}>
      <defs>
        <clipPath id={`flag-${country}`}>
          <circle cx="12" cy="12" r="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#flag-${country})`}>{FLAGS[country] ?? <rect width="24" height="24" fill="#d4d4d8" />}</g>
    </svg>
  );
}

/** The country slug for a location string ("Berlin, Germany" → germany). */
export function flagFor(location: string): string {
  const c = location.split(",").pop()!.trim().toLowerCase();
  const alias: Record<string, string> = { usa: "united-states", uae: "united-arab-emirates", czechia: "czech-republic", singapore: "singapore" };
  return alias[c] ?? c.replace(/\s+/g, "-");
}
