import { useCallback, useEffect, useState } from "react";
import { Globe2, Heart } from "lucide-react";

const pollUrl = "https://www.szakmester.hu/php/country-vote.php";
const voteGoal = 1000;
const publicAsset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

const sisterSites = [
  { flags: ["ro"], country: "Roemenië", name: "masterbun.ro", href: "https://www.masterbun.ro/" },
  { flags: ["pl"], country: "Polen", name: "dobrymistrz.pl", href: "https://dobrymistrz.pl/" },
  { flags: ["it"], country: "Italië", name: "mastrolavoro.it", href: "https://mastrolavoro.it/" },
  { flags: ["hu"], country: "Hongarije", name: "szakmester.hu", href: "https://www.szakmester.hu/" },
  { flags: ["at", "de"], country: "Oostenrijk · Duitsland", name: "fachmeister.eu", href: "https://www.fachmeister.eu/" },
  { flags: ["hr"], country: "Kroatië", name: "mojmajstor.eu/hr", href: "https://www.mojmajstor.eu/hr" },
  { flags: ["rs"], country: "Servië", name: "mojmajstor.eu/rs", href: "https://www.mojmajstor.eu/rs" },
  { flags: ["si"], country: "Slovenië", name: "mojmajstor.eu/si", href: "https://www.mojmajstor.eu/si" },
  { flags: ["ba"], country: "Bosnië en Herzegovina", name: "mojmajstor.eu/ba", href: "https://www.mojmajstor.eu/ba" },
  { flags: ["me"], country: "Montenegro", name: "mojmajstor.eu/me", href: "https://www.mojmajstor.eu/me" },
  { flags: ["mk"], country: "Noord-Macedonië", name: "mojmajstor.eu/mk", href: "https://www.mojmajstor.eu/mk" },
];

// Nederland is already served by WerkBijOns; these are the expansion candidates
// offered by the shared expansion poll.
const candidates = [
  { code: "it", name: "Italië · mastrolavoro.it" },
  { code: "ro", name: "Roemenië · masterbun.ro" },
  { code: "al", name: "Albanië" },
  { code: "gr", name: "Griekenland" },
  { code: "be", name: "België" },
  { code: "no", name: "Noorwegen" },
  { code: "sk", name: "Slowakije" },
  { code: "es", name: "Spanje" },
  { code: "pt", name: "Portugal" },
  { code: "dk", name: "Denemarken" },
  { code: "bg", name: "Bulgarije" },
  { code: "tr", name: "Turkije" },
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
        <h2 id="sisters-title">Onze platforms in de buurlanden.</h2>
        <p>Bekijk de landelijke vakplatforms in de omliggende landen.</p>
        <div className="international-sisters__grid">
          <div className="international-sisters__card international-sisters__card--current" aria-label="Nederland: WerkBijOns.eu, binnenkort">
            <span aria-hidden="true" className="international-sisters__flags"><img src={publicAsset("flags/nl.svg")} alt="" loading="eager" /></span>
            <strong>Nederland</strong>
            <small>WerkBijOns.eu · binnenkort</small>
          </div>
          {sisterSites.map((site) => (
            <a key={site.href} href={site.href} target="_blank" rel="noopener noreferrer" className="international-sisters__card"
              aria-label={`${site.country}: ${site.name} (opent in een nieuw tabblad)`}>
              <span aria-hidden="true" className="international-sisters__flags">
                {site.flags.map((flag) => <img key={flag} src={publicAsset(`flags/${flag}.svg`)} alt="" loading="eager" />)}
              </span>
              <strong>{site.country}</strong>
              <small>{site.name} ↗</small>
            </a>
          ))}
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
          {candidates.map(({ code, name }) => {
            const count = snapshot?.counts[code];
            const voted = snapshot?.voted[code] ?? false;
            return (
              <button key={code} type="button" onClick={() => void vote(code)}
                disabled={!snapshot || loadError || !!pending || voted} aria-pressed={voted}
                aria-label={`${name}: ${count === undefined ? "stemmen worden geladen" : `${count} van ${voteGoal} stemmen`}${voted ? ", je hebt al gestemd" : ""}`}
                className="international-vote__card">
                <span className="international-vote__flag" aria-hidden="true">
                  <img src={publicAsset(`flags/${code}.svg`)} alt="" loading="eager" />
                </span>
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