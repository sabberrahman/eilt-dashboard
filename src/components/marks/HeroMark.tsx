// Four chevrons turning around a centre, our own take on a spinning hero mark.
export function HeroMark({ className = "" }: { className?: string }) {
  const arms = [
    { r: -18, a: "#fb7185", b: "#ec4899" },
    { r: 72, a: "#a855f7", b: "#38bdf8" },
    { r: 162, a: "#f472b6", b: "#8b5cf6" },
    { r: 252, a: "#facc15", b: "#38bdf8" },
  ];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        {arms.map((x, i) => (
          <linearGradient key={i} id={`hm${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={x.a} />
            <stop offset="1" stopColor={x.b} />
          </linearGradient>
        ))}
      </defs>
      {arms.map((x, i) => (
        <path
          key={i}
          d="M26 10 L32 26 L44 14"
          fill="none"
          stroke={`url(#hm${i})`}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={`rotate(${x.r} 32 32) translate(0 -2)`}
        />
      ))}
    </svg>
  );
}
