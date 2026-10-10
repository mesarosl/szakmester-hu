import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpDown, BriefcaseBusiness, Clock3, Info, MapPin, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { useCategoryGroups } from "@/lib/categories-live";
import { CATEGORY_BASE_PATH } from "@/lib/category-paths";
import { HU_SETTLEMENTS } from "@/lib/hu-settlements";
import { JOB_BASE_PATH } from "@/lib/job-paths";
import { JobPostingPresentation } from "@/components/home/JobPostingPresentation";
import { JobBoardHeroCopy } from "@/components/munkaborze/JobBoardHeroCopy";
import "./PausedJobSearch.css";

const counties = [...new Set(HU_SETTLEMENTS.map((settlement) => settlement.county))]
  .sort((a, b) => a.localeCompare(b, "hu"));

type JobOrder = "newest" | "oldest";

function initialSearchParam(name: string) {
  if (typeof window === "undefined") return "";
  const query = new URLSearchParams(window.location.hash.split("?")[1] ?? window.location.search);
  return query.get(name) ?? "";
}

type Subcategory = { id: number; parentSlug: string; slug: string; name: string };
type SubcategoryState = { parent: string; items: Subcategory[]; loading: boolean; error: boolean };

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("hu");
}

export function PausedJobSearch() {
  const [, navigate] = useLocation();
  const { groups, loading, error } = useCategoryGroups();
  const [categoryId, setCategoryId] = useState(() => initialSearchParam("category"));
  const [subcategoryId, setSubcategoryId] = useState(() => initialSearchParam("subcategory"));
  const [subcategories, setSubcategories] = useState<SubcategoryState>({ parent: "", items: [], loading: false, error: false });
  const [retrySubcategories, setRetrySubcategories] = useState(0);
  const [county, setCounty] = useState("");
  const [city, setCity] = useState("");
  const [order, setOrder] = useState<JobOrder>("newest");

  const categories = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const selectedCategory = categories.find((item) => item.id === categoryId);
  const subcategoryItems = subcategories.parent === categoryId ? subcategories.items : [];
  const selectedSubcategory = subcategoryItems.find((item) => item.slug === subcategoryId);
  useEffect(() => {
    if (!selectedCategory) return;
    const controller = new AbortController();
    setSubcategories({ parent: categoryId, items: [], loading: true, error: false });
    fetch(`${import.meta.env.BASE_URL}php/subcategories.php?parent=${encodeURIComponent(categoryId)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every((item) =>
          item && typeof item === "object" && item.parentSlug === categoryId &&
          typeof item.slug === "string" && typeof item.name === "string"
        )) throw new Error("Hibás alkategóriaadat");
        return data as Subcategory[];
      })
      .then((items) => setSubcategories({ parent: categoryId, items, loading: false, error: false }))
      .catch(() => {
        if (controller.signal.aborted) return;
        setSubcategories({ parent: categoryId, items: [], loading: false, error: true });
      });
    return () => controller.abort();
  }, [categoryId, selectedCategory?.id, retrySubcategories]);
  const citySuggestions = useMemo(() => {
    const search = normalize(city.trim());
    return [...new Set(HU_SETTLEMENTS
      .filter((settlement) => (!county || settlement.county === county) && (!search || normalize(settlement.label).includes(search)))
      .map((settlement) => settlement.label))]
      .slice(0, 40);
  }, [county, city]);

  const conditions = [
    ...(selectedCategory ? [selectedCategory.label] : []),
    ...(selectedSubcategory ? [`Alkategória: ${selectedSubcategory.name}`] : []),
    ...(county ? [county] : []),
    ...(city.trim() ? [`Település: ${city.trim()}`] : []),
    `Rendezés: ${order === "newest" ? "legújabb elöl" : "legrégebbi elöl"}`,
  ];

  useSeo({
    title: "Munkabörze – munkák szűrése | Szakmester.hu",
    description: "Munkabörze-hirdetések szűrési szempontjai szakembereknek. A nyilvános hirdetések megjelenítése jelenleg szünetel.",
    canonical: JOB_BASE_PATH,
  });

  function resetFilters() {
    setOrder("newest");
    setCategoryId("");
    setSubcategoryId("");
    setCounty("");
    setCity("");
    if (initialSearchParam("category") || initialSearchParam("subcategory")) navigate(JOB_BASE_PATH);
  }

  return (
    <main className="job-search">
      <JobBoardHeroCopy />
      <div className="job-search__prelude" id="job-guide"><JobPostingPresentation /></div>
      <header className="job-search__hero">
        <div className="job-search__container">
          <Link href={CATEGORY_BASE_PATH} className="job-search__back" data-testid="link-back-categories">
            <ArrowLeft size={16} aria-hidden="true" /> Kategóriák böngészése
          </Link>
          <div className="job-search__hero-grid">
            <div>
              <p className="job-search__eyebrow">SZAKMESTER.HU / MUNKABÖRZE</p>
              <h1 data-testid="text-job-search-heading">A következő munka<br /><em>a részleteknél kezdődik.</em></h1>
              <p className="job-search__lead">
                Állítsa össze, milyen feladatok érdeklik szakma és helyszín alapján. A nyilvános munkabörze-hirdetések megjelenítése jelenleg szünetel.
              </p>
            </div>
            <div className="job-search__blueprint" aria-hidden="true">
              <span className="job-search__blueprint-index">01 / MUNKABÖRZE</span>
              <span className="job-search__blueprint-symbol"><BriefcaseBusiness size={36} strokeWidth={1.35} /></span>
              <span className="job-search__blueprint-caption">PONTOS SZEMPONTOK.<br />EGYÉRTELMŰ ÁLLAPOT.</span>
            </div>
          </div>
        </div>
      </header>

      <div className="job-search__container job-search__body">
        <section className="job-search__panel" id="job-search-filters" aria-labelledby="job-filters-title">
          <div className="job-search__panel-heading">
            <div className="job-search__title-wrap">
              <span className="job-search__title-icon"><SlidersHorizontal size={21} aria-hidden="true" /></span>
              <div>
                <p className="job-search__kicker">KERESÉSI SZEMPONTOK</p>
                <h2 id="job-filters-title">Milyen munkát keres?</h2>
              </div>
            </div>
            <span className="job-search__pause-badge">Hirdetések szünetelnek</span>
          </div>

          <div className="job-search__form">
            <div className="job-search__fields">
              <div className="job-search__field">
                <label htmlFor="job-category">Szakmai kategória</label>
                {loading ? (
                  <div className="job-search__skeleton" role="status" data-testid="status-categories-loading">
                    <span className="sr-only">Kategóriák betöltése…</span>
                  </div>
                ) : error ? (
                  <div className="job-search__category-error" role="alert" data-testid="status-categories-error">
                    <span>{error}</span>
                    <button type="button" onClick={() => window.location.reload()} data-testid="button-retry-categories">Újrapróbálkozás</button>
                  </div>
                ) : (
                  <select id="job-category" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setSubcategoryId(""); }} data-testid="select-category">
                    <option value="">Bármely kategória</option>
                    {groups.map((group) => (
                      <optgroup key={group.id} label={group.label}>
                        {group.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                      </optgroup>
                    ))}
                  </select>
                )}
              </div>
              <div className="job-search__field">
                <label htmlFor="job-subcategory">Alkategória</label>
                {subcategories.parent === categoryId && subcategories.error && selectedCategory ? (
                  <div className="job-search__category-error" role="alert" data-testid="status-subcategories-error">
                    <span>Az alkategóriák nem tölthetők be.</span>
                    <button type="button" onClick={() => setRetrySubcategories((count) => count + 1)}>Újrapróbálkozás</button>
                  </div>
                ) : (
                  <select
                    id="job-subcategory"
                    value={selectedSubcategory?.slug ?? ""}
                    onChange={(event) => setSubcategoryId(event.target.value)}
                    disabled={!selectedCategory || subcategories.parent !== categoryId || subcategories.loading || subcategoryItems.length === 0}
                    data-testid="select-subcategory"
                  >
                    <option value="">
                      {!selectedCategory ? "Előbb válasszon kategóriát" :
                        subcategories.parent !== categoryId || subcategories.loading ? "Alkategóriák betöltése…" :
                        subcategoryItems.length === 0 ? "Nincs alkategória ehhez a kategóriához" : "Bármely alkategória"}
                    </option>
                    {subcategoryItems.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                  </select>
                )}
              </div>
              <div className="job-search__field">
                <label htmlFor="job-county">Megye</label>
                <div className="job-search__input-wrap">
                  <MapPin size={17} aria-hidden="true" />
                  <select id="job-county" value={county} onChange={(event) => { setCounty(event.target.value); setCity(""); }} data-testid="select-county">
                    <option value="">Bármely megye</option>
                    {counties.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </div>
              </div>
              <div className="job-search__field">
                <label htmlFor="job-city">Település</label>
                <input id="job-city" type="text" autoComplete="address-level2" list="job-city-suggestions" placeholder="Pl. Szeged" value={city} onChange={(event) => setCity(event.target.value)} data-testid="input-city" />
                <datalist id="job-city-suggestions">
                  {citySuggestions.map((name) => <option key={name} value={name} />)}
                </datalist>
                <p className="job-search__field-note">Gépeljen a településjavaslatokhoz.</p>
              </div>
              <div className="job-search__field">
                <label htmlFor="job-order">Rendezés</label>
                <div className="job-search__input-wrap">
                  <ArrowUpDown size={17} aria-hidden="true" />
                  <select id="job-order" value={order} onChange={(event) => setOrder(event.target.value as JobOrder)} data-testid="select-order">
                    <option value="newest">Legújabb elöl</option>
                    <option value="oldest">Legrégebbi elöl</option>
                  </select>
                </div>
              </div>
            </div>
            <p className="job-search__form-footnote"><Info size={16} aria-hidden="true" /> A beállítások most csak keresési szempontok: nem indítanak keresést, amíg a hirdetések megjelenítése szünetel.</p>
          </div>

          <div className="job-search__summary">
            <div className="job-search__summary-copy">
              <p className="job-search__kicker">MEGADOTT FELTÉTELEK</p>
              <div className="job-search__tags" data-testid="list-selected-conditions">
                {conditions.map((condition) => <span key={condition}>{condition}</span>)}
              </div>
            </div>
            <button type="button" className="job-search__reset" onClick={resetFilters} data-testid="button-reset-filters">
              <RotateCcw size={15} aria-hidden="true" /> Szűrők törlése
            </button>
          </div>
        </section>

        <section className="job-search__availability" aria-labelledby="job-availability-title" role="status" data-testid="status-jobs-paused">
          <span className="job-search__availability-icon"><Clock3 size={26} strokeWidth={1.7} aria-hidden="true" /></span>
          <div>
            <p className="job-search__kicker">JELENLEGI ÁLLAPOT</p>
            <h2 id="job-availability-title">Most nem jelennek meg munkák.</h2>
            <p>Jelenleg <strong>0 nyilvános munkabörze-hirdetés</strong> jelenik meg. A közzététel szünetel, ezért a fenti feltételek mellett sem láthatók találatok. Feladatok és hirdetői elérhetőségek nem érhetők el ezen az oldalon.</p>
          </div>
          <Link href={CATEGORY_BASE_PATH} className="job-search__browse" data-testid="link-browse-categories">
            Kategóriák böngészése <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}