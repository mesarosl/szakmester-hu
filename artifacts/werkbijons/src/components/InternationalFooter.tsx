import { useCallback, useEffect, useState } from "react";
import { Globe2, Heart } from "lucide-react";

const pollUrl = "https://www.szakmester.hu/php/country-vote.php";
const voteGoal = 1000;

const sisterSites = [
  { flag: "🇭🇺", country: "Hongarije", name: "szakmester.hu", href: "https://www.szakmester.hu/" },
  { flag: "🇦🇹", country: "Oostenrijk", name: "fachmeister.eu/at", href: "https://www.fachmeister.eu/at" },
  { flag: "🇩🇪", country: "Duitsland", name: "fachmeister.eu/de", href: "https://www.fachmeister.eu/de" },
  { flag: "🇸🇮", country: "Slovenië", name: "mojmajstor.eu/slovenija", href: "https://www.mojmajstor.eu/slovenija" },
  { flag: "🇭🇷", country: "Kroatië", name: "mojmajstor.eu/hrvatska", href: "https://www.mojmajstor.eu/hrvatska" },
  { flag: "🇷🇸", country: "Servië", name: "mojmajstor.eu/srbija", href: "https://www.mojmajstor.eu/srbija?script=lat" },
  { flag: "🇧🇦", country: "Bosnië en Herzegovina", name: "mojmajstor.eu/bosna", href: "https://www.mojmajstor.eu/bosna" },
  { flag: "🇲🇪", country: "Montenegro", name: "mojmajstor.eu/crna-gora", href: "https://www.mojmajstor.eu/crna-gora" },
  { flag: "🇲🇰", country: "Noord-Macedonië", name: "mojmajstor.eu/makedonija", href: "https://www.mojmajstor.eu/makedonija" },
];

// Nederland is already served by WerkBijOns; these are the seven other countries
// offered by the shared expansion poll.
const candidates = [
  { code: "it", flag: "🇮🇹", name: "Italië" },
  { code: "ro", flag: "🇷🇴", name: "Roemenië" },
  { code: "al", flag: "🇦🇱", name: "Albanië" },
  { code: "gr", flag: "🇬🇷", name: "Griekenland" },
  { code: "be", flag: "🇧🇪", name: "België" },
  { code: "no", flag: "🇳🇴", name: "Noorwegen" },
  { code: "sk", flag: "🇸🇰", name: "Slowakije" },
] as const;

type VoteSnapshot = { counts: Record<string, number>; voted: Record<string, boolean> };

function isVoteSnapshot(data: unknown): data is VoteSnapshot {
  if (typeof data !== "object" || !data) return false;
  const snapshot = data as Partial<VoteSnapshot>;
  return candidates.every(({ code }) =>
    typeof snapshot.counts?.[code] === "number" &&
    Number.isFinite(snapshot.counts[code]) &&
    typeof snapshot.voted?.[code] === "boolean",
  );
}

export function SisterPlatforms() {
  return (
    <section className="international-sisters" aria-labelledby="sisters-title">
      <div className="editorial-shell">
        <span className="editorial-kicker"><Globe2 size={15} aria-hidden="true" /> Zusterplatforms</span>
        <h2 id="sisters-title">Ook over de grens.</h2>
        <p>Ontdek de andere landelijke platforms. Je verlaat WerkBijOns via deze links.</p>
        <div className="international-sisters__grid">
          {sisterSites.map((site) => (
            <a key={site.href} href={site.href} target="_blank" rel="noopener noreferrer" className="international-sisters__card"
              aria-label={`${site.country}: ${site.name} (opent in een nieuw tabblad)`}>
              <span aria-hidden="true" className="international-sisters__flag">{site.flag}</span>
              <strong>{site.country}</strong>
              <small>{site.name} ↗</small>
            </a>
          ))}
          <div className="international-sisters__card international-sisters__card--current" aria-current="page">
            <span aria-hidden="true" className="international-sisters__flag">🇳🇱</span>
            <strong>Nederland</strong>
            <small>WerkBijOns · je bent hier</small>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExpansionVote() {
  const [snapshot, setSnapshot] = useState<VoteSnapshot | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [voteError, setVoteError] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch(pollUrl, { cache: "no-store", signal });
      if (!response.ok) throw new Error("Stemresultaten niet beschikbaar");
      const data: unknown = await response.json();
      if (!isVoteSnapshot(data)) throw new Error("Ongeldig stemresultaat");
      if (!signal?.aborted) {
        setSnapshot(data);
        setLoadError(false);
      }
    } catch (error) {
      if (!signal?.aborted && !(error instanceof DOMException && error.name === "AbortError")) setLoadError(true);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    const onFocus = () => { if (document.visibilityState === "visible") void refresh(controller.signal); };
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(onFocus, 60_000);
    return () => {
      controller.abort();
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [refresh]);

  async function vote(code: string) {
    if (!snapshot || pending || snapshot.voted[code]) return;
    setPending(code);
    setVoteError("");
    try {
      const response = await fetch(pollUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: code }),
      });
      if (!response.ok) throw new Error("Stemmen mislukt");
      const data = await response.json() as { success?: boolean; alreadyVoted?: boolean; count?: number };
      if ((!data.success && !data.alreadyVoted) || typeof data.count !== "number" || !Number.isFinite(data.count)) {
        throw new Error("Ongeldig stemresultaat");
      }
      setSnapshot((current) => current && ({
        counts: { ...current.counts, [code]: data.count as number },
        voted: { ...current.voted, [code]: true },
      }));
    } catch {
      setVoteError("Je stem kon niet worden opgeslagen. Probeer het later opnieuw.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="international-vote" aria-labelledby="vote-title">
      <div className="editorial-shell">
        <span className="editorial-kicker">Samen verder</span>
        <h2 id="vote-title">In welk land zou je dit platform nog willen zien?</h2>
        <p>Stem op een land. De stemmen worden gezamenlijk geteld; het doel is 1.000 stemmen per land.</p>
        <div className="international-vote__grid">
          {candidates.map(({ code, flag, name }) => {
            const count = snapshot?.counts[code];
            const voted = snapshot?.voted[code] ?? false;
            return (
              <button key={code} type="button" onClick={() => void vote(code)}
                disabled={!snapshot || loadError || !!pending || voted} aria-pressed={voted}
                aria-label={`${name}: ${count === undefined ? "stemmen worden geladen" : `${count} van ${voteGoal} stemmen`}${voted ? ", je hebt al gestemd" : ""}`}
                className="international-vote__card">
                <span className="international-vote__flag" aria-hidden="true">{flag}</span>
                <strong>{name}</strong>
                <span><Heart size={14} fill={voted ? "currentColor" : "none"} aria-hidden="true" />
                  {count === undefined || loadError ? "—" : `${count} / ${voteGoal}`}
                </span>
                <span className="international-vote__track" aria-hidden="true">
                  <span style={{ width: `${Math.min(((count ?? 0) / voteGoal) * 100, 100)}%` }} />
                </span>
                {voted && <small>Gestemd</small>}
              </button>
            );
          })}
        </div>
        {loadError && <p role="alert" className="international-vote__error">Stemresultaten zijn tijdelijk niet beschikbaar. <button type="button" onClick={() => void refresh()}>Opnieuw proberen</button></p>}
        {voteError && <p role="alert" className="international-vote__error">{voteError}</p>}
      </div>
    </section>
  );
}