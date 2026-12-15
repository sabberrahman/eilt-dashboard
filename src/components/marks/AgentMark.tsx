// Eight-petal agent mark. Each agent has its own palette.
export const AGENT_PALETTES = {
  Rune: ["#F43F5E", "#F97316", "#FACC15", "#22C55E", "#06B6D4", "#3B82F6", "#8B5CF6", "#EC4899"],
  Aether: ["#F472B6", "#E879F9", "#FB7185", "#F9A8D4", "#EC4899", "#F0ABFC", "#FDA4AF", "#DB2777"],
  Syntax: ["#5EEAD4", "#A5F3FC", "#86EFAC", "#99F6E4", "#67E8F9", "#BBF7D0", "#5EEAD4", "#A5F3FC"],
  Theo: ["#38BDF8", "#2DD4BF", "#60A5FA", "#5EEAD4", "#0EA5E9", "#22D3EE", "#3B82F6", "#34D399"],
  Clara: ["#A78BFA", "#C084FC", "#8B5CF6", "#D8B4FE", "#A78BFA", "#C4B5FD", "#9333EA", "#DDD6FE"],
  Amber: ["#F59E0B", "#FBBF24", "#F97316", "#FCD34D", "#FB923C", "#FDE68A", "#EA580C", "#FCD34D"],
  Forest: ["#22C55E", "#4ADE80", "#16A34A", "#86EFAC", "#15803D", "#A3E635", "#65A30D", "#BBF7D0"],
  Slate: ["#64748B", "#94A3B8", "#475569", "#CBD5E1", "#334155", "#94A3B8", "#64748B", "#E2E8F0"],
} as const;

export type AgentName = keyof typeof AGENT_PALETTES;

export function AgentMark({ agent = "Rune", className = "size-4 shrink-0" }: { agent?: AgentName; className?: string }) {
  const p = AGENT_PALETTES[agent];
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      {p.map((fill, i) => (
        <ellipse key={i} cx="8" cy="3.6" rx="1.55" ry="2.6" fill={fill} transform={`rotate(${i * 45} 8 8)`} />
      ))}
      <circle cx="8" cy="8" r="1.7" fill={p[0]} opacity=".55" />
    </svg>
  );
}

export function conicFor(agent: AgentName) {
  const p = AGENT_PALETTES[agent];
  return `conic-gradient(${p.join(",")}, ${p[0]})`;
}
