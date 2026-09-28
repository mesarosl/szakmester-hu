import { useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, MapPin, ShieldCheck } from "lucide-react";
import { isCanonicalWorkerPhotoUrl } from "@/lib/hungarian-worker-photo-url";
import "./HungarianCrossmarketWorkers.css";

type Market = "AT" | "DE";

type PublicWorker = {
  id: number | string;
  displayName: string;
  age: number;
  originCountry: "HU";
  categorySlugs: string[];
  experienceCategorySlugs: string[];
  workTypes: Array<"full" | "part" | "occasional" | "side">;
  workerStatus: "other" | "student" | "retired";
  workCountries: string[];
  bio: string;
  careerChange: boolean;
  iconId?: string;
  avatarUrl?: string;
};

const PUBLIC_WORKER_ENDPOINT = "https://szakmester.hu/php/public-workers.php";
const ALLOWED_FIELDS = new Set([
  "id", "displayName", "age", "originCountry", "county", "categorySlugs",
  "experienceCategorySlugs", "subcategories", "workTypes", "workerStatus",
  "workCountries", "workCounties", "bio", "careerChange", "iconId", "avatarUrl",
]);
const ALLOWED_WORK_TYPES = new Set(["full", "part", "occasional", "side"]);
const ALLOWED_STATUSES = new Set(["other", "student", "retired"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSafePublicText(value: string): boolean {
  return !/[<>]/.test(value) &&
    !/(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|https?:\/\/|www\.)/iu.test(value) &&
    !/(?<!\d)(?:\+?\d[\s()./-]*){8,15}(?!\d)/u.test(value) &&
    !/\b(?:straße|strasse|str\.|gasse|weg|platz|utca|út|tér|köz)\s+\d/iu.test(value);
}

function isSafeSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,99}$/.test(value);
}

function projectWorker(value: unknown, market: Market): PublicWorker | null {
  if (!isRecord(value) || Object.keys(value).some((key) => !ALLOWED_FIELDS.has(key))) return null;
  if (
    !(typeof value.id === "string" || (typeof value.id === "number" && Number.isSafeInteger(value.id) && value.id > 0)) ||
    typeof value.displayName !== "string" || !value.displayName.trim() || value.displayName.length > 100 ||
    !isSafePublicText(value.displayName) ||
    !Number.isInteger(value.age) || (value.age as number) < 16 || (value.age as number) > 99 ||
    value.originCountry !== "HU" ||
    value.county !== "" ||
    !Array.isArray(value.categorySlugs) || value.categorySlugs.length < 1 ||
    value.categorySlugs.length > 20 || !value.categorySlugs.every(isSafeSlug) ||
    !Array.isArray(value.experienceCategorySlugs) || value.experienceCategorySlugs.length > 20 ||
    !value.experienceCategorySlugs.every(isSafeSlug) ||
    !Array.isArray(value.workTypes) || value.workTypes.length < 1 ||
    value.workTypes.length > 4 || !value.workTypes.every((type) => typeof type === "string" && ALLOWED_WORK_TYPES.has(type)) ||
    !ALLOWED_STATUSES.has(value.workerStatus as string) ||
    !Array.isArray(value.workCountries) ||
    !value.workCountries.every((country) => typeof country === "string" && ["HU", "AT", "DE"].includes(country)) ||
    !value.workCountries.includes(market) ||
    !Array.isArray(value.workCounties) || value.workCounties.length !== 0 ||
    !Array.isArray(value.subcategories) || value.subcategories.length > 60 ||
    !value.subcategories.every((subcategory) =>
      isRecord(subcategory) &&
      Object.keys(subcategory).every((key) => ["parentSlug", "slug", "name"].includes(key)) &&
      isSafeSlug(subcategory.parentSlug) && isSafeSlug(subcategory.slug) &&
      typeof subcategory.name === "string" && subcategory.name.length <= 120 && isSafePublicText(subcategory.name)
    ) ||
    typeof value.bio !== "string" || Array.from(value.bio).length < 200 ||
    Array.from(value.bio).length > 800 || !isSafePublicText(value.bio) ||
    typeof value.careerChange !== "boolean" ||
    (value.iconId !== undefined && (typeof value.iconId !== "string" || !/^worker-(?:0[1-9]|1[0-9]|20)$/.test(value.iconId))) ||
    (value.avatarUrl !== undefined && !isCanonicalWorkerPhotoUrl(value.avatarUrl)) ||
    (typeof value.iconId === "string") === (typeof value.avatarUrl === "string")
  ) return null;

  // Keep only the narrowly allowlisted, contact-free fields in component state.
  return {
    id: value.id,
    displayName: value.displayName.trim(),
    age: value.age as number,
    originCountry: "HU",
    categorySlugs: [...value.categorySlugs],
    experienceCategorySlugs: [...value.experienceCategorySlugs],
    workTypes: [...value.workTypes] as PublicWorker["workTypes"],
    workerStatus: value.workerStatus as PublicWorker["workerStatus"],
    workCountries: [...value.workCountries] as string[],
    bio: value.bio,
    careerChange: value.careerChange,
    ...(typeof value.iconId === "string" ? { iconId: value.iconId } : {}),
    ...(typeof value.avatarUrl === "string" ? { avatarUrl: value.avatarUrl } : {}),
  };
}

function labelForSlug(slug: string): string {
  return slug.split("-").map((part) => part ? `${part[0].toLocaleUpperCase("de")}${part.slice(1)}` : "").join(" ");
}

function matchesSearch(worker: PublicWorker, searchTerm: string, specialtyFilter: string): boolean {
  const categories = [...worker.categorySlugs, ...worker.experienceCategorySlugs].map(labelForSlug);
  const query = searchTerm.trim().toLocaleLowerCase("de");
  const specialty = specialtyFilter.trim().toLocaleLowerCase("de");
  if (specialty && !categories.some((category) => category.toLocaleLowerCase("de") === specialty)) return false;
  if (!query) return true;
  return [worker.displayName, worker.bio, ...categories].join(" ").toLocaleLowerCase("de").includes(query);
}

const MARKET_LABELS: Record<Market, { flag: string; name: string }> = {
  AT: { flag: "🇦🇹", name: "Österreich" },
  DE: { flag: "🇩🇪", name: "Deutschland" },
};

const WORK_TYPE_LABELS: Record<PublicWorker["workTypes"][number], string> = {
  full: "Vollzeit",
  part: "Teilzeit",
  occasional: "Gelegenheitsarbeit",
  side: "Nebenjob",
};

const STATUS_LABELS: Record<PublicWorker["workerStatus"], string> = {
  other: "Arbeitssuchend",
  student: "Student/in",
  retired: "Im Ruhestand",
};

type Props = {
  marketFilter: string;
  countyFilter: string;
  searchTerm: string;
  specialtyFilter: string;
};

export function HungarianCrossmarketWorkers({
  marketFilter,
  countyFilter,
  searchTerm,
  specialtyFilter,
}: Props) {
  const markets = useMemo<Market[]>(
    () => marketFilter === "AT" || marketFilter === "DE" ? [marketFilter] : ["AT", "DE"],
    [marketFilter],
  );
  const marketKey = markets.join(",");
  const [workers, setWorkers] = useState<Array<{ market: Market; worker: PublicWorker }>>([]);
  const [loading, setLoading] = useState(true);
  const [loadedMarketKey, setLoadedMarketKey] = useState("");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setWorkers([]);
    setHasError(false);

    const requestedMarkets = marketKey.split(",").filter((market): market is Market => market === "AT" || market === "DE");
    void Promise.all(requestedMarkets.map(async (market) => {
      try {
        const response = await fetch(`${PUBLIC_WORKER_ENDPOINT}?market=${market}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("The public worker list is unavailable.");
        const payload: unknown = await response.json();
        if (!isRecord(payload) || !Array.isArray(payload.items)) {
          throw new Error("The public worker list has an invalid response.");
        }
        return {
          market,
          items: payload.items
            .map((item) => projectWorker(item, market))
            .filter((worker): worker is PublicWorker => worker !== null),
          error: false,
        };
      } catch {
        return { market, items: [], error: !controller.signal.aborted };
      }
    })).then((results) => {
      if (controller.signal.aborted) return;
      setWorkers(results.flatMap(({ market, items }) => items.map((worker) => ({ market, worker }))));
      setHasError(results.some((result) => result.error));
      setLoadedMarketKey(marketKey);
      setLoading(false);
    });

    return () => controller.abort();
  }, [marketKey]);

  // The source feed intentionally omits a German federal state for HU profiles.
  // Do not make them appear to belong to a selected local state.
  const visibleWorkers = workers.filter(({ worker }) =>
    !countyFilter && matchesSearch(worker, searchTerm, specialtyFilter)
  );

  if (loading || loadedMarketKey !== marketKey) {
    return (
      <section className="hu-crossmarket" aria-label="Arbeitssuchende aus Ungarn" aria-busy="true">
        <div className="hu-crossmarket__loading" role="status">Freigegebene Profile aus Ungarn werden geladen …</div>
      </section>
    );
  }

  if (visibleWorkers.length === 0 && !hasError) return null;

  return (
    <section className="hu-crossmarket" aria-labelledby="hu-crossmarket-title">
      {visibleWorkers.length > 0 && (
        <>
          <div className="hu-crossmarket__heading">
            <div>
              <p className="hu-crossmarket__eyebrow"><span>🇭🇺</span> GRENZÜBERSCHREITENDE STELLENGESUCHE</p>
              <h2 id="hu-crossmarket-title">Arbeitssuchende aus Ungarn</h2>
              <p>Freigegebene Profile aus Ungarn – mit Text in der Sprache des gewählten Ziellands.</p>
            </div>
            <span className="hu-crossmarket__privacy"><ShieldCheck size={16} aria-hidden="true" /> Keine Kontaktdaten</span>
          </div>

          <div className="hu-crossmarket__grid">
            {visibleWorkers.map(({ market, worker }) => {
              const categories = worker.categorySlugs.map(labelForSlug);
              const experience = worker.experienceCategorySlugs.map(labelForSlug);
              const target = MARKET_LABELS[market];
              return (
                <article className="hu-crossmarket__card" key={`${market}-${worker.id}`}>
                  <div className="hu-crossmarket__card-top">
                    <span className="hu-crossmarket__avatar" aria-hidden="true">
                      {worker.avatarUrl ? (
                        <img
                          src={worker.avatarUrl}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(event) => {
                            const avatar = event.currentTarget.parentElement;
                            if (avatar) avatar.textContent = "👷";
                          }}
                        />
                      ) : "👷"}
                    </span>
                    <div className="hu-crossmarket__identity">
                      <h3>{worker.displayName} <span>{worker.age}</span></h3>
                      <p><MapPin size={13} aria-hidden="true" /> 🇭🇺 Herkunft: Ungarn</p>
                    </div>
                  </div>

                  <div className="hu-crossmarket__badges">
                    <span>{target.flag} Arbeit gesucht in {target.name}</span>
                    <span>{STATUS_LABELS[worker.workerStatus]}</span>
                  </div>

                  {(categories.length > 0 || experience.length > 0) && (
                    <div className="hu-crossmarket__skills">
                      {categories.length > 0 && <p><strong>Gesucht:</strong> {categories.join(" · ")}</p>}
                      {experience.length > 0 && <p><strong>Erfahrung:</strong> {experience.join(" · ")}</p>}
                    </div>
                  )}

                  <p className="hu-crossmarket__bio">{worker.bio}</p>

                  <div className="hu-crossmarket__footer">
                    <span><BriefcaseBusiness size={14} aria-hidden="true" /> {worker.workTypes.map((type) => WORK_TYPE_LABELS[type]).join(" · ")}</span>
                    {worker.careerChange && <span>Berufliche Neuorientierung</span>}
                    <span className="hu-crossmarket__origin">Profil freigegeben</span>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {hasError && (
        <p className="hu-crossmarket__error" role="status">
          Freigegebene ungarische Profile sind derzeit teilweise nicht verfügbar.
        </p>
      )}
    </section>
  );
}