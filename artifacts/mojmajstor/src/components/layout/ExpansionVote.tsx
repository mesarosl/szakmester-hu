import { useEffect, useRef, useState } from "react";

/* ─── Country data ────────────────────────────────────────────────────────── */
const COUNTRIES = [
  { code: "it", flag: "🇮🇹", name: "Italia",    nameHr: "Italija",   text: "Glasajte za Italiju!" },
  { code: "ro", flag: "🇷🇴", name: "România",   nameHr: "Rumunjska", text: "Glasajte za Rumunjsku!" },
  { code: "al", flag: "🇦🇱", name: "Shqipëri",  nameHr: "Albanija",  text: "Glasajte za Albaniju!" },
  { code: "gr", flag: "🇬🇷", name: "Ελλάδα",    nameHr: "Grčka",     text: "Glasajte za Grčku!" },
  { code: "be", flag: "🇧🇪", name: "België",    nameHr: "Belgija",   text: "Glasajte za Belgiju!" },
  { code: "no", flag: "🇳🇴", name: "Norge",     nameHr: "Norveška",  text: "Glasajte za Norvešku!" },
  { code: "sk", flag: "🇸🇰", name: "Slovensko", nameHr: "Slovačka",  text: "Glasajte za Slovačku!" },
];

const GOAL = 1000;
const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

/* ─── Waving flag (same canvas technique as Footer) ──────────────────────── */
function WavingFlagSmall({ code }: { code: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const W = 100, H = 62, AMP = 7;

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = `https://flagcdn.com/w160/${code}.png`;
    let t0 = 0;
    const FREQ = 0.06, SPD = 2.4;
    function draw(now: number) {
      if (!t0) t0 = now;
      const t = (now - t0) / 1000;
      const cvs = canvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext("2d");
      if (!ctx || !img.complete || !img.naturalWidth) { animRef.current = requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, W, H + AMP * 2);
      for (let x = 0; x < W; x++) {
        const dy = Math.sin(x * FREQ - t * SPD) * AMP * (x / W);
        ctx.drawImage(img, (x / W) * img.naturalWidth, 0, img.naturalWidth / W, img.naturalHeight, x, dy, 1, H);
      }
      animRef.current = requestAnimationFrame(draw);
    }
    const kick = () => { t0 = 0; animRef.current = requestAnimationFrame(draw); };
    img.onload = kick;
    if (img.complete) kick();
    return () => cancelAnimationFrame(animRef.current);
  }, [code]);

  return (
    <canvas ref={canvasRef} width={W} height={H + AMP * 2}
      style={{ display: "block", borderRadius: 4, boxShadow: "0 3px 10px rgba(0,0,0,.45)" }} />
  );
}

/* ─── Single country card ─────────────────────────────────────────────────── */
function CountryCard({
  country,
  count,
  voted,
  onVote,
}: {
  country: typeof COUNTRIES[0];
  count: number;
  voted: boolean;
  onVote: (code: string) => void;
}) {
  const pct     = Math.min((count / GOAL) * 100, 100);
  const active  = count >= GOAL;
  const [bump, setBump] = useState(false);

  function handleClick() {
    if (voted) return;
    setBump(true);
    setTimeout(() => setBump(false), 600);
    onVote(country.code);
  }

  return (
    <div
      className="flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all duration-300"
      style={{
        borderColor:     active ? "rgba(34,197,94,.4)" : "rgba(255,255,255,.08)",
        background:      active ? "rgba(34,197,94,.06)" : "rgba(255,255,255,.03)",
        minWidth: 150,
      }}
    >
      {/* waving flag */}
      <WavingFlagSmall code={country.code} />

      {/* names */}
      <div className="text-center">
        <p className="text-white font-black text-sm leading-tight">{country.nameHr}</p>
        <p className="text-white/40 text-xs">{country.name}</p>
      </div>

      {/* native language prompt */}
      <p className="text-white/50 text-xs text-center leading-snug px-1">{country.text}</p>

      {/* progress bar */}
      <div className="w-full bg-white/10 rounded-full h-1.5">
        <div
          className="h-1.5 rounded-full transition-all duration-700"
          style={{
            width:      `${pct}%`,
            background: active ? "#22c55e" : "linear-gradient(90deg,#f97316,#fb923c)",
          }}
        />
      </div>

      {/* counter + button */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleClick}
          disabled={voted}
          title={voted ? "Već ste glasali!" : "Glasajte za ovu zemlju"}
          className="flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-200"
          style={{
            borderColor: voted ? "rgba(255,255,255,.2)" : "#f97316",
            background:  voted ? "rgba(255,255,255,.05)" : "rgba(249,115,22,.15)",
            transform:   bump ? "scale(1.35)" : "scale(1)",
            cursor:      voted ? "default" : "pointer",
          }}
        >
          <span style={{ fontSize: 18 }}>{voted ? "✅" : active ? "🚀" : "❤️"}</span>
        </button>
        <span className="text-white font-black text-sm">
          {count.toLocaleString()}
          <span className="text-white/30 font-normal text-xs"> / {GOAL.toLocaleString()}</span>
        </span>
      </div>

      {active && (
        <span className="text-xs font-bold text-green-400 animate-pulse">🚀 Aktivacija u tijeku!</span>
      )}
    </div>
  );
}

/* ─── Main section ────────────────────────────────────────────────────────── */
export function ExpansionVote() {
  const [counts,  setCounts]  = useState<Record<string, number>>({});
  const [voted,   setVoted]   = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // load already-voted from localStorage
    const v: Record<string, boolean> = {};
    COUNTRIES.forEach(c => {
      if (localStorage.getItem("mojmajstor_voted_" + c.code)) v[c.code] = true;
    });
    setVoted(v);

    // fetch counts from PHP
    fetch(`${BASE_URL}/php/country-vote.php`)
      .then(r => r.json())
      .then((d: { counts?: Record<string,number> }) => {
        setCounts(d.counts ?? {});
      })
      .catch(() => {/* silent fail */})
      .finally(() => setLoading(false));
  }, []);

  async function handleVote(code: string) {
    try {
      const res = await fetch(`${BASE_URL}/php/country-vote.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: code }),
      });
      const d = (await res.json()) as { success?: boolean; count?: number; alreadyVoted?: boolean };
      if (d.alreadyVoted) {
        setVoted(v => ({ ...v, [code]: true }));
        return;
      }
      if (d.success) {
        setCounts(c => ({ ...c, [code]: d.count ?? (c[code] ?? 0) + 1 }));
        setVoted(v => ({ ...v, [code]: true }));
      }
    } catch { /* silent */ }
  }

  if (loading) return null;

  return (
    <div className="bg-[#040b18] border-t border-white/5 py-10">
      <div className="container mx-auto px-4">
        {/* header */}
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-white/20 mb-2">
            Globalno proširenje — Worldwide
          </p>
          <h3 className="text-white font-black text-xl mb-1">
            Želite li mojmajstor.eu u vašoj zemlji?
          </h3>
          <p className="text-white/40 text-sm">
            Kliknite ❤️ za glasanje — pokrećemo kada dosegnemo{" "}
            <span className="text-orange-400 font-bold">1.000 glasova</span> po zemlji.
          </p>
        </div>

        {/* country grid */}
        <div className="flex flex-wrap justify-center gap-4">
          {COUNTRIES.map(c => (
            <CountryCard
              key={c.code}
              country={c}
              count={counts[c.code] ?? 0}
              voted={voted[c.code] ?? false}
              onVote={handleVote}
            />
          ))}
        </div>

        <p className="text-center text-white/20 text-xs mt-6">
          Jedan glas po osobi po zemlji · Rezultati su uživo
        </p>
      </div>
    </div>
  );
}
