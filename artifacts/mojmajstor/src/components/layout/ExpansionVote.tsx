import { useCallback, useEffect, useState } from "react";
import { Heart } from "lucide-react";
import type { CountryHomeLocale } from "@/pages/CountryHomeCopy";

const POLL_URL = "https://www.szakmester.hu/php/country-vote.php";
const GOAL = 1000;

const COUNTRIES = [
  { code: "it", flag: "🇮🇹", names: { si: "Italija · mastrolavoro.it", hr: "Italija · mastrolavoro.it", ba: "Italija · mastrolavoro.it", me: "Italija · mastrolavoro.it", mk: "Италија · mastrolavoro.it", "rs-lat": "Italija · mastrolavoro.it", "rs-cyr": "Италија · mastrolavoro.it" } },
  { code: "ro", flag: "🇷🇴", names: { si: "Romunija", hr: "Rumunija", ba: "Rumunija", me: "Rumunija", mk: "Романија", "rs-lat": "Rumunija", "rs-cyr": "Румунија" } },
  { code: "al", flag: "🇦🇱", names: { si: "Albanija", hr: "Albanija", ba: "Albanija", me: "Albanija", mk: "Албанија", "rs-lat": "Albanija", "rs-cyr": "Албанија" } },
  { code: "gr", flag: "🇬🇷", names: { si: "Grčija", hr: "Grčka", ba: "Grčka", me: "Grčka", mk: "Грција", "rs-lat": "Grčka", "rs-cyr": "Грчка" } },
  { code: "be", flag: "🇧🇪", names: { si: "Belgija", hr: "Belgija", ba: "Belgija", me: "Belgija", mk: "Белгија", "rs-lat": "Belgija", "rs-cyr": "Белгија" } },
  { code: "no", flag: "🇳🇴", names: { si: "Norveška", hr: "Norveška", ba: "Norveška", me: "Norveška", mk: "Норвешка", "rs-lat": "Norveška", "rs-cyr": "Норвешка" } },
  { code: "sk", flag: "🇸🇰", names: { si: "Slovaška", hr: "Slovačka", ba: "Slovačka", me: "Slovačka", mk: "Словачка", "rs-lat": "Slovačka", "rs-cyr": "Словачка" } },
  { code: "es", flag: "🇪🇸", names: { si: "Španija", hr: "Španjolska", ba: "Španija", me: "Španija", mk: "Шпанија", "rs-lat": "Španija", "rs-cyr": "Шпанија" } },
  { code: "pt", flag: "🇵🇹", names: { si: "Portugalska", hr: "Portugal", ba: "Portugal", me: "Portugal", mk: "Португалија", "rs-lat": "Portugal", "rs-cyr": "Португалија" } },
  { code: "dk", flag: "🇩🇰", names: { si: "Danska", hr: "Danska", ba: "Danska", me: "Danska", mk: "Данска", "rs-lat": "Danska", "rs-cyr": "Данска" } },
  { code: "bg", flag: "🇧🇬", names: { si: "Bolgarija", hr: "Bugarska", ba: "Bugarska", me: "Bugarska", mk: "Бугарија", "rs-lat": "Bugarska", "rs-cyr": "Бугарска" } },
  { code: "tr", flag: "🇹🇷", names: { si: "Turčija", hr: "Turska", ba: "Turska", me: "Turska", mk: "Турција", "rs-lat": "Turska", "rs-cyr": "Турска" } },
] as const;

const TEXT: Record<CountryHomeLocale, {
  title: string; intro: string; target: string; voted: string; loading: string;
  loadError: string; retry: string; voteError: string; vote: string;
}> = {
  si: { title: "V katerih državah bi želeli takšno platformo?", intro: "Glasovi se beležijo skupaj na vseh partnerskih platformah.", target: "Cilj: 1.000 glasov za posamezno državo.", voted: "Glasovali ste", loading: "Nalaganje rezultatov …", loadError: "Rezultati glasovanja trenutno niso na voljo.", retry: "Poskusite znova", voteError: "Glasovanja ni bilo mogoče shraniti. Poskusite znova pozneje.", vote: "Glasujte za" },
  hr: { title: "U kojim biste državama željeli vidjeti ovu platformu?", intro: "Glasovi se zajednički broje na svim partnerskim platformama.", target: "Cilj: 1.000 glasova za pojedinu državu.", voted: "Glasali ste", loading: "Učitavanje rezultata …", loadError: "Rezultati glasanja trenutačno nisu dostupni.", retry: "Pokušajte ponovno", voteError: "Glas nije moguće spremiti. Pokušajte ponovno poslije.", vote: "Glasajte za" },
  ba: { title: "U kojim biste državama željeli ovu platformu?", intro: "Glasovi se zajednički broje na svim partnerskim platformama.", target: "Cilj: 1.000 glasova za pojedinu državu.", voted: "Glasali ste", loading: "Učitavanje rezultata …", loadError: "Rezultati glasanja trenutno nisu dostupni.", retry: "Pokušajte ponovo", voteError: "Glas nije moguće sačuvati. Pokušajte ponovo kasnije.", vote: "Glasajte za" },
  me: { title: "U kojim biste državama željeli ovu platformu?", intro: "Glasovi se zajednički broje na svim partnerskim platformama.", target: "Cilj: 1.000 glasova za pojedinu državu.", voted: "Glasali ste", loading: "Učitavanje rezultata …", loadError: "Rezultati glasanja trenutno nijesu dostupni.", retry: "Pokušajte ponovo", voteError: "Glas nije moguće sačuvati. Pokušajte ponovo kasnije.", vote: "Glasajte za" },
  mk: { title: "Во кои земји би сакале да ја видите платформата?", intro: "Гласовите заеднички се бројат на сите партнерски платформи.", target: "Цел: 1.000 гласови за секоја земја.", voted: "Гласавте", loading: "Се вчитуваат резултатите …", loadError: "Резултатите од гласањето моментално не се достапни.", retry: "Обидете се повторно", voteError: "Гласот не можеше да се зачува. Обидете се повторно подоцна.", vote: "Гласајте за" },
  "rs-lat": { title: "U kojim biste zemljama želeli ovu platformu?", intro: "Glasovi se zajednički broje na svim partnerskim platformama.", target: "Cilj: 1.000 glasova za svaku zemlju.", voted: "Glasali ste", loading: "Učitavanje rezultata …", loadError: "Rezultati glasanja trenutno nisu dostupni.", retry: "Pokušajte ponovo", voteError: "Glas nije moguće sačuvati. Pokušajte ponovo kasnije.", vote: "Glasajte za" },
  "rs-cyr": { title: "У којим бисте земљама желели ову платформу?", intro: "Гласови се заједнички броје на свим партнерским платформама.", target: "Циљ: 1.000 гласова за сваку земљу.", voted: "Гласали сте", loading: "Учитавање резултата …", loadError: "Резултати гласања тренутно нису доступни.", retry: "Покушајте поново", voteError: "Глас није могуће сачувати. Покушајте поново касније.", vote: "Гласајте за" },
};

type Snapshot = { counts: Record<string, number>; voted: Record<string, boolean> };
type VoteStatus = "loading" | "ready" | "error";

function validSnapshot(value: unknown): value is Snapshot {
  if (!value || typeof value !== "object") return false;
  const result = value as Partial<Snapshot>;
  return COUNTRIES.every(({ code }) =>
    typeof result.counts?.[code] === "number" &&
    Number.isFinite(result.counts[code]) &&
    typeof result.voted?.[code] === "boolean",
  );
}

export function ExpansionVote({ locale = "hr" }: { locale?: CountryHomeLocale }) {
  const text = TEXT[locale];
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [status, setStatus] = useState<VoteStatus>("loading");
  const [pending, setPending] = useState<string | null>(null);
  const [voteError, setVoteError] = useState("");

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch(POLL_URL, { cache: "no-store", signal });
      if (!response.ok) throw new Error("Vote tally unavailable");
      const result: unknown = await response.json();
      if (!validSnapshot(result)) throw new Error("Invalid vote tally");
      if (!signal?.aborted) {
        setSnapshot(result);
        setStatus("ready");
      }
    } catch (error) {
      if (!signal?.aborted && !(error instanceof DOMException && error.name === "AbortError")) setStatus("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    const refresh = () => {
      if (document.visibilityState === "visible") void load(controller.signal);
    };
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, [load]);

  async function vote(code: string) {
    if (status !== "ready" || !snapshot || snapshot.voted[code] || pending) return;
    setPending(code);
    setVoteError("");
    try {
      const response = await fetch(POLL_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: code }),
      });
      if (!response.ok) throw new Error("Vote could not be recorded");
      const result = await response.json() as { success?: boolean; alreadyVoted?: boolean; count?: number };
      if ((!result.success && !result.alreadyVoted) || typeof result.count !== "number" || !Number.isFinite(result.count)) {
        throw new Error("Invalid vote result");
      }
      setSnapshot(current => current && ({
        counts: { ...current.counts, [code]: result.count as number },
        voted: { ...current.voted, [code]: true },
      }));
    } catch {
      setVoteError(text.voteError);
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="bg-[#040b18] border-t border-white/5 py-10 md:py-12" aria-labelledby="expansion-vote-heading">
      <div className="container mx-auto px-4">
        <div className="text-center mb-7">
          <p className="text-xs font-bold uppercase tracking-widest text-white/45 mb-2">MojMajstor.eu</p>
          <h2 id="expansion-vote-heading" className="text-white font-black text-xl md:text-2xl mb-2">{text.title}</h2>
          <p className="text-white/65 text-sm">{text.intro} {text.target}</p>
        </div>
        {status === "loading" && <p className="text-center text-sm text-white/65" role="status">{text.loading}</p>}
        {status === "error" && (
          <div className="text-center text-sm text-orange-200" role="alert">
            <p>{text.loadError}</p>
            <button className="mt-2 underline underline-offset-4 hover:text-white" type="button" onClick={() => { setStatus("loading"); void load(); }}>{text.retry}</button>
          </div>
        )}
        {status === "ready" && snapshot && (
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {COUNTRIES.map(country => {
              const count = snapshot.counts[country.code];
              const voted = snapshot.voted[country.code];
              return (
                <button key={country.code} type="button" onClick={() => void vote(country.code)}
                  disabled={!!pending || voted} aria-pressed={voted}
                  aria-label={`${country.names[locale]}: ${count} / ${GOAL}${voted ? ` · ${text.voted}` : ` · ${text.vote} ${country.names[locale]}`}`}
                  className="relative min-h-28 overflow-hidden rounded-xl border border-white/15 bg-white/5 px-3 py-4 text-center text-white transition-colors hover:border-orange-400 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 disabled:cursor-default disabled:opacity-65">
                  <span className="block text-2xl leading-none" aria-hidden="true">{country.flag}</span>
                  <span className="mt-2 block text-xs font-bold">{country.names[locale]}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs text-white/70"><Heart size={13} className={voted ? "fill-orange-400 text-orange-400" : "text-orange-400"} aria-hidden="true" />{count} / {GOAL}</span>
                  {voted && <span className="mt-1 block text-[10px] text-orange-200">{text.voted}</span>}
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-white/10" aria-hidden="true"><span className="block h-full bg-orange-400" style={{ width: `${Math.min(count / GOAL * 100, 100)}%` }} /></span>
                </button>
              );
            })}
          </div>
        )}
        {pending && <p className="mt-3 text-center text-sm text-white/65" role="status">{text.loading}</p>}
        {voteError && <p className="mt-3 text-center text-sm text-orange-200" role="alert">{voteError}</p>}
      </div>
    </section>
  );
}