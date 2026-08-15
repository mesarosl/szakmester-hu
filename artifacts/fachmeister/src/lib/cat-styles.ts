export const CAT_STYLES: Record<string, { emoji: string; color: string; bg: string; grad: string }> = {
  "Villanyszerelő":     { emoji: "⚡", color: "#c2410c", bg: "#fff7ed", grad: "135deg,#f97316,#fb923c" },
  "Vízszerelő":         { emoji: "🚿", color: "#1d4ed8", bg: "#eff6ff", grad: "135deg,#0ea5e9,#38bdf8" },
  "Vízvezetékszerelő":  { emoji: "🔧", color: "#1d4ed8", bg: "#eff6ff", grad: "135deg,#0ea5e9,#38bdf8" },
  "Vízvezeték-szerelő": { emoji: "🔧", color: "#1d4ed8", bg: "#eff6ff", grad: "135deg,#0ea5e9,#38bdf8" },
  "Gázszerelő-fűtésszerelő": { emoji: "🔥", color: "#be123c", bg: "#fff1f2", grad: "135deg,#dc2626,#f87171" },
  "Festő-mázolő":       { emoji: "🖌️", color: "#7e22ce", bg: "#faf5ff", grad: "135deg,#8b5cf6,#a78bfa" },
  "Festő-mázoló":       { emoji: "🖌️", color: "#7e22ce", bg: "#faf5ff", grad: "135deg,#8b5cf6,#a78bfa" },
  "Kőműves":            { emoji: "🧱", color: "#15803d", bg: "#f0fdf4", grad: "135deg,#16a34a,#22c55e" },
  "Ács-tetőfedő":       { emoji: "🪚", color: "#b45309", bg: "#fff7ed", grad: "135deg,#d97706,#fbbf24" },
  "Burkoló":            { emoji: "🪟", color: "#0369a1", bg: "#f0f9ff", grad: "135deg,#0284c7,#38bdf8" },
  "Burkoló-csempéző":   { emoji: "🪟", color: "#0369a1", bg: "#f0f9ff", grad: "135deg,#0284c7,#38bdf8" },
  "Asztalos":           { emoji: "🪵", color: "#7e22ce", bg: "#fdf4ff", grad: "135deg,#9333ea,#c084fc" },
  "Gipszkartonos":      { emoji: "🏗️", color: "#166534", bg: "#f0fdf4", grad: "135deg,#15803d,#4ade80" },
  "Gipszkartonozó":     { emoji: "📐", color: "#166534", bg: "#f0fdf4", grad: "135deg,#15803d,#4ade80" },
  "Kertész":            { emoji: "🌿", color: "#15803d", bg: "#f0fdf4", grad: "135deg,#16a34a,#86efac" },
  "Kertész-tájrendező": { emoji: "🌿", color: "#15803d", bg: "#f0fdf4", grad: "135deg,#16a34a,#86efac" },
  "Klímaszerelő":       { emoji: "❄️", color: "#0369a1", bg: "#eff6ff", grad: "135deg,#0284c7,#7dd3fc" },
  "Klíma-hőszivattyú":  { emoji: "❄️", color: "#0369a1", bg: "#eff6ff", grad: "135deg,#0284c7,#7dd3fc" },
  "Autószerelő":        { emoji: "🔧", color: "#b91c1c", bg: "#fef2f2", grad: "135deg,#dc2626,#f87171" },
  "Autófényező-karosszériás": { emoji: "🎨", color: "#b91c1c", bg: "#fef2f2", grad: "135deg,#dc2626,#f87171" },
  "Tetőfedő":           { emoji: "🏠", color: "#a16207", bg: "#fef9c3", grad: "135deg,#ca8a04,#fde047" },
  "Informatikus":       { emoji: "💻", color: "#0c4a6e", bg: "#f0f9ff", grad: "135deg,#0369a1,#38bdf8" },
  "Informatikus-webfejlesztő": { emoji: "💻", color: "#0c4a6e", bg: "#f0f9ff", grad: "135deg,#0369a1,#38bdf8" },
  "Fodrász":            { emoji: "✂️", color: "#7e22ce", bg: "#fdf4ff", grad: "135deg,#9333ea,#c084fc" },
  "Kutyaszalon-állatgondozás": { emoji: "🐕", color: "#854d0e", bg: "#fefce8", grad: "135deg,#ca8a04,#fde047" },
};

export function getCatStyle(cat: string) {
  return CAT_STYLES[cat] ?? { emoji: "🛠️", color: "#1e3a8a", bg: "#f1f5f9", grad: "135deg,#1e3a8a,#1e40af" };
}
