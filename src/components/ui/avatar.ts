// Soft mesh avatars, drawn with CSS gradients. Index 1..29.
const SETS: [string, string, string][] = [
  ["#e7b5b3", "#da8fa7", "#bbbfbd"], ["#c4b5fd", "#f0abfc", "#fde68a"], ["#fbe7b2", "#f8a682", "#f8c168"],
  ["#bfdbfe", "#fbcfe8", "#a5f3fc"], ["#fde68a", "#fca5a5", "#c4b5fd"], ["#a7f3d0", "#93c5fd", "#fbcfe8"],
  ["#fecaca", "#fdba74", "#fef3c7"], ["#faece6", "#feb4a8", "#f2a6a1"], ["#ddd6fe", "#a5b4fc", "#fbcfe8"],
  ["#bbf7d0", "#fde68a", "#fdba74"], ["#e0f2fe", "#7dd3fc", "#f9a8d4"], ["#fbf2ef", "#b9d8f6", "#dadfe3"],
  ["#fce7f3", "#f9a8d4", "#c084fc"], ["#fef9c3", "#bef264", "#67e8f9"], ["#ffe4e6", "#fda4af", "#fdba74"],
  ["#e0e7ff", "#c7d2fe", "#f0abfc"], ["#d7e8f0", "#f7c6c4", "#a9c1bd"], ["#fed7aa", "#fb923c", "#fde68a"],
  ["#ccfbf1", "#5eead4", "#bfdbfe"], ["#f5d0fe", "#e879f9", "#fbcfe8"], ["#f6f0f3", "#c77dad", "#e5c9dc"],
  ["#fef3c7", "#fcd34d", "#f9a8d4"], ["#dbeafe", "#93c5fd", "#c4b5fd"], ["#dcfce7", "#86efac", "#fde68a"],
  ["#fae8ff", "#d8b4fe", "#a5f3fc"], ["#ffedd5", "#fdba74", "#f9a8d4"], ["#ecfeff", "#a5f3fc", "#c4b5fd"],
  ["#fff1f2", "#fecdd3", "#fda4af"], ["#f0fdf4", "#bbf7d0", "#93c5fd"],
];

export function avatarBg(n: number): React.CSSProperties {
  const [a, b, c] = SETS[(n - 1) % SETS.length];
  return {
    backgroundImage: `radial-gradient(circle at 75% 20%, ${b} 0%, transparent 60%), radial-gradient(circle at 20% 85%, ${c} 0%, transparent 65%), linear-gradient(135deg, ${a}, ${b})`,
  };
}
