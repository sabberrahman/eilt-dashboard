// A drawn signature: one loose pen stroke that writes itself in (nw-sign), seeded by the name so
// each signer gets a slightly different hand.

function seed(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function strokePath(name: string) {
  const r = seed(name);
  const letters = Math.max(5, Math.min(11, name.replace(/\s/g, "").length));
  let x = 8;
  let d = `M ${x} ${34 + r() * 6}`;
  for (let i = 0; i < letters; i++) {
    const up = 8 + r() * 18;
    const w = 9 + r() * 8;
    d += ` C ${x + w * 0.2} ${up}, ${x + w * 0.7} ${up - 4}, ${x + w * 0.55} ${30 + r() * 8}`;
    d += ` S ${x + w * 0.9} ${44 + r() * 4}, ${x + w} ${32 + r() * 6}`;
    x += w;
  }
  d += ` M 4 ${46 + r() * 4} C ${x * 0.35} ${40 + r() * 6}, ${x * 0.7} ${50 + r() * 4}, ${x + 6} ${42 + r() * 4}`;
  return { d, w: x + 12 };
}

export function Signature({ name, className }: { name: string; className?: string }) {
  const { d, w } = strokePath(name);
  return (
    <svg viewBox={`0 0 ${w} 64`} className={className} fill="none" aria-label={`Signature of ${name}`} role="img">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        style={{ animation: "nw-sign 1.2s var(--ease-smooth) 0.2s forwards" }}
      />
    </svg>
  );
}
