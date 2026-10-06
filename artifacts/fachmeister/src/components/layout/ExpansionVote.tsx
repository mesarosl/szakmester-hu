import { useCallback, useEffect, useState } from "react";
import { Heart } from "lucide-react";

const POLL_URL = "https://www.szakmester.hu/php/country-vote.php";
const GOAL = 1000;

const COUNTRIES = [
  { code: "it", flag: "🇮🇹", name: "Italien · mastrolavoro.it" },
  { code: "ro", flag: "🇷🇴", name: "Rumänien" },
  { code: "al", flag: "🇦🇱", name: "Albanien" },
  { code: "gr", flag: "🇬🇷", name: "Griechenland" },
  { code: "be", flag: "🇧🇪", name: "Belgien" },
  { code: "no", flag: "🇳🇴", name: "Norwegen" },
  { code: "sk", flag: "🇸🇰", name: "Slowakei" },
  { code: "es", flag: "🇪🇸", name: "Spanien" },
  { code: "pt", flag: "🇵🇹", name: "Portugal" },
  { code: "dk", flag: "🇩🇰", name: "Dänemark" },
  { code: "bg", flag: "🇧🇬", name: "Bulgarien" },
  { code: "tr", flag: "🇹🇷", name: "Türkei" },
] as const;

type PollData = {
  counts: Record<string, number>;
  voted: Record<string, boolean>;
};

function isPollData(value: unknown): value is PollData {
  if (typeof value !== "object" || !value) return false;
  const poll = value as Partial<PollData>;
  return COUNTRIES.every(({ code }) =>
    typeof poll.counts?.[code] === "number" &&
    Number.isFinite(poll.counts[code]) &&
    typeof poll.voted?.[code] === "boolean",
  );
}

export function ExpansionVote() {
  const [poll, setPoll] = useState<PollData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [voteError, setVoteError] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const loadPoll = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch(POLL_URL, { cache: "no-store", signal });
      if (!response.ok) throw new Error("Stimmzahlen sind nicht verfügbar.");
      const result: unknown = await response.json();
      if (!isPollData(result)) throw new Error("Die Antwort der Abstimmung ist unvollständig.");
      if (!signal?.aborted) {
        setPoll(result);
        setLoadError(false);
      }
    } catch (error) {
      if (!signal?.aborted && !(error instanceof DOMException && error.name === "AbortError")) {
        setLoadError(true);
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadPoll(controller.signal);
    const refresh = () => {
      if (document.visibilityState === "visible") void loadPoll(controller.signal);
    };
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(refresh, 60_000);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
      window.clearInterval(interval);
    };
  }, [loadPoll]);

  async function castVote(code: string) {
    if (!poll || pending || poll.voted[code]) return;
    setPending(code);
    setVoteError("");
    try {
      const response = await fetch(POLL_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: code }),
      });
      if (!response.ok) throw new Error("Ihre Stimme konnte nicht gespeichert werden.");
      const result = await response.json() as {
        success?: boolean;
        alreadyVoted?: boolean;
        count?: number;
      };
      if ((!result.success && !result.alreadyVoted) ||
          typeof result.count !== "number" || !Number.isFinite(result.count)) {
        throw new Error("Die Antwort der Abstimmung ist ungültig.");
      }
      setPoll((current) => current && ({
        counts: { ...current.counts, [code]: result.count as number },
        voted: { ...current.voted, [code]: true },
      }));
    } catch {
      setVoteError("Ihre Stimme konnte nicht gespeichert werden. Bitte versuchen Sie es später erneut.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="border-t border-white/10 bg-[#101f42] py-9 text-white" aria-labelledby="country-expansion-vote">
      <div className="container mx-auto px-4">
        <div className="mb-6 text-center">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-white/50">Gemeinsam weiter wachsen</p>
          <h2 id="country-expansion-vote" className="mt-2 text-xl font-black md:text-2xl">
            In welchen Ländern wünschen Sie sich unsere Plattform?
          </h2>
          <p className="mt-2 text-sm text-white/70">
            Wählen Sie ein Land. Das Ziel sind 1.000 Stimmen je Land.
          </p>
        </div>
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {COUNTRIES.map(({ code, flag, name }) => {
            const count = poll?.counts[code];
            const voted = poll?.voted[code] ?? false;
            const countLabel = loading
              ? "Stimmen werden geladen"
              : loadError
                ? "Stimmen derzeit nicht verfügbar"
                : `${count} von ${GOAL} Stimmen`;
            return (
              <button
                key={code}
                type="button"
                onClick={() => void castVote(code)}
                disabled={loading || loadError || !poll || !!pending || voted}
                aria-pressed={voted}
                aria-label={`${name}: ${countLabel}${voted ? ", Sie haben bereits abgestimmt" : ""}`}
                className="flex min-h-24 flex-col items-center justify-center gap-2 border border-white/15 bg-white/5 px-2 py-3 transition-colors hover:border-orange-400 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 disabled:cursor-default disabled:opacity-70"
              >
                <span className="text-2xl leading-none" aria-hidden="true">{flag}</span>
                <span className="text-center text-xs font-bold">{name}</span>
                <span className="flex items-center gap-1 text-xs text-orange-200">
                  <Heart size={13} fill={voted ? "currentColor" : "none"} aria-hidden="true" />
                  {loading ? "Wird geladen …" : loadError ? "Nicht verfügbar" : `${count} / ${GOAL}`}
                </span>
                {voted && <span className="text-[10px] text-white/60">Bereits abgestimmt</span>}
              </button>
            );
          })}
        </div>
        {loadError && (
          <p role="alert" className="mt-4 text-center text-sm text-orange-200">
            Die Stimmzahlen sind derzeit nicht verfügbar.{" "}
            <button type="button" onClick={() => { setLoading(true); void loadPoll(); }}
              className="underline underline-offset-2 hover:text-white focus-visible:outline-2 focus-visible:outline-orange-400">
              Erneut versuchen
            </button>
          </p>
        )}
        {voteError && <p role="alert" className="mt-4 text-center text-sm text-orange-200">{voteError}</p>}
      </div>
    </section>
  );
}