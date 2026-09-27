import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Clock3, MapPin, RotateCcw, SlidersHorizontal, UsersRound } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { useCategoryGroups } from "@/lib/categories-live";
import { CATEGORY_BASE_PATH } from "@/lib/category-paths";
import { HU_SETTLEMENTS } from "@/lib/hu-settlements";
import "./PausedWorkerSearch.css";

const counties = [...new Set(HU_SETTLEMENTS.map((settlement) => settlement.county))]
  .sort((a, b) => a.localeCompare(b, "hu"));

const arrangements = [
  { id: "full", label: "Teljes munkaidő" },
  { id: "part", label: "Részmunkaidő" },
  { id: "occasional", label: "Alkalmi munka" },
] as const;

type Arrangement = typeof arrangements[number]["id"];
type Choice = "any" | "yes" | "no";

function initialCategory() {
  if (typeof window === "undefined") return "";
  const query = new URLSearchParams(window.location.hash.split("?")[1] ?? window.location.search);
  return query.get("category") ?? "";
}

export function PausedWorkerSearch() {
  const [, navigate] = useLocation();
  const { groups, loading, error } = useCategoryGroups();
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [county, setCounty] = useState("");
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [selectedArrangements, setSelectedArrangements] = useState<Arrangement[]>([]);
  const [retired, setRetired] = useState<Choice>("any");
  const [abroad, setAbroad] = useState<Choice>("any");
  const [country, setCountry] = useState("");
  const [region, setRegion] = useState("");

  const categories = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const selectedCategory = categories.find((item) => item.id === categoryId);
  const minNumber = ageMin === "" ? null : Number(ageMin);
  const maxNumber = ageMax === "" ? null : Number(ageMax);
  const invalidMin = minNumber !== null && (!Number.isInteger(minNumber) || minNumber < 0 || minNumber > 120);
  const invalidMax = maxNumber !== null && (!Number.isInteger(maxNumber) || maxNumber < 0 || maxNumber > 120);
  const invalidRange = !invalidMin && !invalidMax && minNumber !== null && maxNumber !== null && minNumber > maxNumber;
  const ageError = invalidMin || invalidMax
    ? "Az életkor 0 és 120 közötti egész szám lehet."
    : invalidRange
      ? "A minimum életkor nem lehet nagyobb a maximumnál."
      : "";

  const conditions = [
    ...(selectedCategory ? [selectedCategory.label] : []),
    ...(county ? [county] : []),
    ...(!ageError && ageMin ? [`Legalább ${ageMin} éves`] : []),
    ...(!ageError && ageMax ? [`Legfeljebb ${ageMax} éves`] : []),
    ...arrangements.filter((item) => selectedArrangements.includes(item.id)).map((item) => item.label),
    ...(retired !== "any" ? [retired === "yes" ? "Nyugdíjas" : "Nem nyugdíjas"] : []),
    ...(abroad !== "any" ? [abroad === "yes" ? "Külföldön is vállal munkát" : "Nem vállal külföldön munkát"] : []),
    ...(abroad === "yes" && country.trim() ? [`Ország: ${country.trim()}`] : []),
    ...(abroad === "yes" && region.trim() ? [`Régió: ${region.trim()}`] : []),
  ];

  useSeo({
    title: "Munkát keresők szűrése | Szakmester.hu",
    description: "Munkát keresők szűrési szempontjai. A nyilvános munkavállalói profilok közzététele jelenleg szünetel, ezért nem jelennek meg találatok.",
    canonical: "/munkat-keresok",
  });

  function toggleArrangement(id: Arrangement) {
    setSelectedArrangements((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }

  function resetFilters() {
    setCategoryId("");
    setCounty("");
    setAgeMin("");
    setAgeMax("");
    setSelectedArrangements([]);
    setRetired("any");
    setAbroad("any");
    setCountry("");
    setRegion("");
    if (initialCategory()) navigate("/munkat-keresok");
  }

  return (
    <main className="worker-search">
      <header className="worker-search__hero">
        <div className="worker-search__container">
          <Link href={CATEGORY_BASE_PATH} className="worker-search__back" data-testid="link-back-categories">
            <ArrowLeft size={16} aria-hidden="true" /> Kategóriák böngészése
          </Link>
          <div className="worker-search__hero-grid">
            <div>
              <p className="worker-search__eyebrow"><span /> SZAKMESTER.HU / MUNKÁT KERESŐK</p>
              <h1 data-testid="text-worker-search-heading">Embert keres?<br /><em>Kezdje a feltételekkel.</em></h1>
              <p className="worker-search__lead">
                Állítsa össze, kit keres szakma, helyszín és munkavállalási feltételek alapján. A profilok közzététele jelenleg szünetel.
              </p>
            </div>
            <div className="worker-search__hero-aside" aria-hidden="true">
              <span className="worker-search__hero-aside-index">01 / KERESÉSI SZEMPONTOK</span>
              <div className="worker-search__hero-aside-symbol"><UsersRound size={43} strokeWidth={1.3} /></div>
              <span className="worker-search__hero-aside-caption">PONTOS FELTÉTELEK.<br />EGYÉRTELMŰ ÁLLAPOT.</span>
            </div>
          </div>
        </div>
      </header>

      <div className="worker-search__container worker-search__body">
        <section className="worker-search__panel" aria-labelledby="worker-filters-title">
          <div className="worker-search__panel-heading">
            <div className="worker-search__title-wrap">
              <span className="worker-search__title-icon"><SlidersHorizontal size={21} aria-hidden="true" /></span>
              <div>
                <p className="worker-search__kicker">KERESÉSI SZEMPONTOK</p>
                <h2 id="worker-filters-title">Milyen munkavállalót keres?</h2>
              </div>
            </div>
            <span className="worker-search__pause-badge"><span /> Közzététel szünetel</span>
          </div>

          <div className="worker-search__form">
            <div className="worker-search__row worker-search__row--primary">
              <div className="worker-search__field">
                <label htmlFor="worker-category">Szakmai kategória</label>
                {loading ? (
                  <div className="worker-search__skeleton" role="status" data-testid="status-categories-loading">
                    <span className="sr-only">Kategóriák betöltése…</span>
                  </div>
                ) : error ? (
                  <div className="worker-search__category-error" role="alert" data-testid="status-categories-error">
                    <span>{error}</span>
                    <button type="button" onClick={() => window.location.reload()} data-testid="button-retry-categories">Újrapróbálkozás</button>
                  </div>
                ) : (
                  <div className="worker-search__select-wrap">
                    <select id="worker-category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} data-testid="select-category">
                      <option value="">Bármely kategória</option>
                      {groups.map((group) => (
                        <optgroup key={group.id} label={group.label}>
                          {group.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="worker-search__field">
                <label htmlFor="worker-county">Megye</label>
                <div className="worker-search__select-wrap worker-search__select-wrap--icon">
                  <MapPin size={17} aria-hidden="true" />
                  <select id="worker-county" value={county} onChange={(event) => setCounty(event.target.value)} data-testid="select-county">
                    <option value="">Bármely megye</option>
                    {counties.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="worker-search__divider" />

            <div className="worker-search__row worker-search__row--details">
              <fieldset className="worker-search__group">
                <legend>Életkor</legend>
                <div className="worker-search__age-inputs">
                  <div className="worker-search__field">
                    <label htmlFor="worker-age-min">Minimum</label>
                    <input id="worker-age-min" type="number" min="0" max="120" step="1" inputMode="numeric" placeholder="Nincs megadva" value={ageMin} aria-invalid={Boolean(ageError)} aria-describedby={ageError ? "worker-age-error" : undefined} onChange={(event) => setAgeMin(event.target.value)} data-testid="input-age-min" />
                  </div>
                  <span className="worker-search__age-dash" aria-hidden="true">–</span>
                  <div className="worker-search__field">
                    <label htmlFor="worker-age-max">Maximum</label>
                    <input id="worker-age-max" type="number" min="0" max="120" step="1" inputMode="numeric" placeholder="Nincs megadva" value={ageMax} aria-invalid={Boolean(ageError)} aria-describedby={ageError ? "worker-age-error" : undefined} onChange={(event) => setAgeMax(event.target.value)} data-testid="input-age-max" />
                  </div>
                </div>
                {ageError && <p id="worker-age-error" className="worker-search__validation" role="alert" data-testid="error-age-range">{ageError}</p>}
              </fieldset>
              <fieldset className="worker-search__group">
                <legend>Munkavégzés formája</legend>
                <p className="worker-search__hint">Több lehetőséget is választhat.</p>
                <div className="worker-search__choices">
                  {arrangements.map((item) => (
                    <button key={item.id} type="button" className="worker-search__choice" aria-pressed={selectedArrangements.includes(item.id)} onClick={() => toggleArrangement(item.id)} data-testid={`button-arrangement-${item.id}`}>
                      <span className="worker-search__check" aria-hidden="true" />{item.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="worker-search__divider" />

            <div className="worker-search__row worker-search__row--details">
              <fieldset className="worker-search__group">
                <legend>Nyugdíjas státusz</legend>
                <div className="worker-search__segmented">
                  {([["any", "Mindegy"], ["yes", "Nyugdíjas"], ["no", "Nem nyugdíjas"]] as const).map(([value, label]) => (
                    <button key={value} type="button" aria-pressed={retired === value} onClick={() => setRetired(value)} data-testid={`button-retired-${value}`}>{label}</button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="worker-search__group">
                <legend>Külföldi munkavállalás</legend>
                <div className="worker-search__segmented">
                  {([["any", "Mindegy"], ["yes", "Vállalja"], ["no", "Nem vállalja"]] as const).map(([value, label]) => (
                    <button key={value} type="button" aria-pressed={abroad === value} onClick={() => setAbroad(value)} data-testid={`button-abroad-${value}`}>{label}</button>
                  ))}
                </div>
                {abroad === "yes" && (
                  <div className="worker-search__abroad-fields">
                    <div className="worker-search__field">
                      <label htmlFor="worker-country">Célország</label>
                      <input id="worker-country" type="text" autoComplete="country-name" placeholder="Pl. Ausztria" value={country} onChange={(event) => setCountry(event.target.value)} data-testid="input-abroad-country" />
                    </div>
                    <div className="worker-search__field">
                      <label htmlFor="worker-region">Régió / tartomány</label>
                      <input id="worker-region" type="text" placeholder="Pl. Bécs" value={region} onChange={(event) => setRegion(event.target.value)} data-testid="input-abroad-region" />
                    </div>
                  </div>
                )}
              </fieldset>
            </div>
          </div>

          <div className="worker-search__summary">
            <div className="worker-search__summary-copy">
              <p className="worker-search__kicker">MEGADOTT FELTÉTELEK</p>
              {conditions.length ? (
                <div className="worker-search__tags" data-testid="list-selected-conditions">
                  {conditions.map((condition, index) => <span key={`${condition}-${index}`}>{condition}</span>)}
                </div>
              ) : (
                <p className="worker-search__summary-empty" data-testid="text-no-conditions">Még nincs kiválasztott feltétel.</p>
              )}
            </div>
            <button type="button" className="worker-search__reset" onClick={resetFilters} data-testid="button-reset-filters">
              <RotateCcw size={15} aria-hidden="true" /> Szűrők törlése
            </button>
          </div>
        </section>

        <section className="worker-search__availability" aria-labelledby="worker-availability-title" role="status" data-testid="status-profiles-paused">
          <span className="worker-search__availability-icon"><Clock3 size={25} strokeWidth={1.7} aria-hidden="true" /></span>
          <div>
            <p className="worker-search__kicker">JELENLEGI ÁLLAPOT</p>
            <h2 id="worker-availability-title">Most nem jelennek meg találatok.</h2>
            <p>Jelenleg <strong>0 nyilvános munkavállalói profil</strong> érhető el. A profilok közzététele szünetel; a fenti feltételek megadhatók, de nem indítanak keresést és nem adnak találatot a szüneteltetés ideje alatt.</p>
          </div>
          <Link href={CATEGORY_BASE_PATH} className="worker-search__browse" data-testid="link-browse-categories">
            Kategóriák böngészése <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}