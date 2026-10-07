import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

const COUNTRIES = [
  { code: "it", flag: "🇮🇹", name: "Olaszország · mastrolavoro.it" },
  { code: "ro", flag: "🇷🇴", name: "Románia" },
  { code: "al", flag: "🇦🇱", name: "Albánia" },
  { code: "gr", flag: "🇬🇷", name: "Görögország" },
  { code: "be", flag: "🇧🇪", name: "Belgium" },
  { code: "no", flag: "🇳🇴", name: "Norvégia" },
  { code: "sk", flag: "🇸🇰", name: "Szlovákia" },
  { code: "es", flag: "🇪🇸", name: "Spanyolország" },
  { code: "pt", flag: "🇵🇹", name: "Portugália" },
  { code: "dk", flag: "🇩🇰", name: "Dánia" },
  { code: "bg", flag: "🇧🇬", name: "Bulgária" },
  { code: "tr", flag: "🇹🇷", name: "Törökország" },
] as const;

const GOAL = 1000;
const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const VOTE_API = "https://www.szakmester.hu/php/country-vote.php";

export function ExpansionVote() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pending, setPending] = useState<string | null>(null);
  const [voteError, setVoteError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const loadVotes = async () => {
      try {
        const response = await fetch(VOTE_API, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Szavazatok nem érhetők el");
        const data = await response.json() as { counts: Record<string, number>; voted: Record<string, boolean> };
        if (!data.counts || !data.voted) throw new Error("Hiányos szavazási adat");
        setCounts(data.counts);
        setVoted(data.voted);
        setStatus("ready");
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) setStatus("error");
      }
    };
    void loadVotes();
    const refresh = () => { if (document.visibilityState === "visible") void loadVotes(); };
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, []);

  async function handleVote(code: string) {
    if (status !== "ready" || voted[code] || pending) return;
    setPending(code);
    setVoteError("");
    try {
      const response = await fetch(VOTE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: code }),
      });
      if (!response.ok) throw new Error("Szavazás sikertelen");
      const result = (await response.json()) as { success?: boolean; count?: number; alreadyVoted?: boolean };
      if (!result.success && !result.alreadyVoted) throw new Error("Szavazás sikertelen");
      if (typeof result.count !== "number") throw new Error("Hiányzó szavazatszám");
      setVoted(current => ({ ...current, [code]: true }));
      setCounts(current => ({ ...current, [code]: result.count as number }));
    } catch {
      setVoteError("A szavazatot most nem sikerült elküldeni. Próbáld újra később.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="border-t border-white/10 bg-[#0d1b32] py-6 md:py-8" aria-labelledby="vote-heading">
      <div className="container mx-auto px-4">
        <div className="mb-5 text-center md:mb-6">
          <h2 id="vote-heading" className="text-lg font-black text-white md:text-xl">
            Melyik országban látnád még szívesen az oldalt?
          </h2>
          <p className="mt-1 text-xs text-white/60">Szavazz egy kattintással · cél: 1000 szavazat országonként</p>
        </div>
        <div className="mx-auto flex max-w-6xl snap-x snap-mandatory gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-0">
          {COUNTRIES.map(country => {
            const count = counts[country.code] ?? 0;
            const isVoted = !!voted[country.code];
            return (
              <button
                key={country.code}
                type="button"
                onClick={() => void handleVote(country.code)}
                disabled={status !== "ready" || !!pending || isVoted}
                aria-label={`${country.name}: ${count} szavazat az ${GOAL}-ből${isVoted ? ", már szavaztál" : ", szavazás"}`}
                aria-pressed={isVoted}
                className="group relative flex min-h-16 min-w-[145px] shrink-0 snap-start flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border border-white/15 bg-white/5 px-2 py-2 text-white transition-colors hover:border-orange-400 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 disabled:cursor-default disabled:opacity-65 lg:min-w-0"
              >
                <span className="flex items-center gap-2">
                  <span className="text-xl leading-none" aria-hidden="true">{country.flag}</span>
                  <span className="text-xs font-bold">{country.name}</span>
                </span>
                <span className="flex items-center gap-1 text-[11px] text-white/65">
                  <Heart className={`h-3 w-3 ${isVoted ? "fill-orange-400 text-orange-400" : "text-orange-400"}`} aria-hidden="true" />
                  {status === "loading" ? "…" : `${count} / ${GOAL}`}
                </span>
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
                  <span className="block h-full bg-orange-400" style={{ width: `${Math.min((count / GOAL) * 100, 100)}%` }} />
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-1 text-center text-[11px] text-white/50 lg:hidden">Húzd oldalra a többi országért</p>
        {status === "error" && <p role="status" className="mt-3 text-center text-xs text-orange-200">A szavazatok most nem érhetők el.</p>}
        {voteError && <p role="alert" className="mt-3 text-center text-xs text-orange-200">{voteError}</p>}
      </div>
    </section>
  );
}