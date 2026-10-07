import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, Clock3, MapPin, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { useCategoryGroups } from "@/mirror/primary/lib/categories-live";
import { CATEGORY_BASE_PATH } from "@/mirror/primary/lib/category-paths";
import { MASTER_BASE_PATH } from "@/mirror/primary/lib/master-paths";
import { HU_SETTLEMENTS } from "@/mirror/primary/lib/hu-settlements";
import { MasterRegistrationPresentation } from "@/mirror/primary/components/MasterRegistrationPresentation";
import "./PausedMasterSearch.css";

const counties = [...new Set(HU_SETTLEMENTS.map((s) => s.county))].sort((a, b) => a.localeCompare(b, "hu"));
type Subcategory = { id: number; parentSlug: string; slug: string; name: string };
type SubcategoryState = { parent: string; items: Subcategory[]; loading: boolean; error: boolean };

export function PausedMasterSearch() {
  // A statikus oldal hash-útvonalat, a fejlesztői előnézet normál query stringet használ.
  const query = new URLSearchParams(window.location.hash.split("?")[1] ?? window.location.search);
  const [selection, setSelection] = useState(() => ({
    category: query.get("category") ?? "",
    subcategory: query.get("subcategory") ?? "",
    parent: query.get("subcategoryParent") ?? "",
  }));
  const { category: requestedCategory, subcategory: requestedSubcategory, parent: requestedParent } = selection;
  const { groups, loading, error } = useCategoryGroups();
  const categories = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const category = categories.find((item) => item.id === requestedCategory);
  const [subcategories, setSubcategories] = useState<SubcategoryState>({ parent: "", items: [], loading: false, error: false });
  const [retrySubcategories, setRetrySubcategories] = useState(0);
  const subcategoryItems = subcategories.items.filter((item) => !requestedCategory || item.parentSlug === requestedCategory);
  const subcategory = subcategoryItems.find((item) => item.slug === requestedSubcategory && (!requestedParent || item.parentSlug === requestedParent));
  const [county, setCounty] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [subcategorySearch, setSubcategorySearch] = useState("");
  const visibleSubcategories = subcategoryItems.filter((item) => `${item.name} ${item.parentSlug}`.toLocaleLowerCase("hu").includes(subcategorySearch.toLocaleLowerCase("hu")));

  const changeSelection = (next: typeof selection) => {
    const url = new URL(window.location.href);
    const params = new URLSearchParams(url.hash.includes("?") ? url.hash.split("?")[1] : url.search);
    for (const [key, value] of Object.entries(next)) {
      const name = key === "parent" ? "subcategoryParent" : key;
      if (value) params.set(name, value); else params.delete(name);
    }
    if (url.hash) {
      url.hash = url.hash.split("?")[0] + (params.size ? `?${params}` : "");
      url.search = params.toString();
    } else url.search = params.toString();
    window.history.replaceState(window.history.state, "", url);
    setSelection(next);
  };

  useEffect(() => {
    const controller = new AbortController();
    setSubcategories((current) => ({ ...current, loading: true, error: false }));
    const base = import.meta.env.DEV ? "https://www.szakmester.hu/" : window.location.origin + import.meta.env.BASE_URL;
    fetch(`${base}php/subcategories.php?all=1`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every((item) =>
          item && typeof item === "object" && typeof item.parentSlug === "string"
          && typeof item.slug === "string" && typeof item.name === "string"
        )) throw new Error("Hibás alkategóriaadat");
        return data as Subcategory[];
      })
      .then((items) => {
        if (!controller.signal.aborted) setSubcategories({ parent: "__all__", items, loading: false, error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted) setSubcategories({ parent: "__all__", items: [], loading: false, error: true });
      });
    return () => controller.abort();
  }, [retrySubcategories]);

  useSeo({
    title: `${category?.label ?? "Szakember"} keresés | Szakmester.hu`,
    description: "Kategória és helyszín szerint szűrhető szakemberkereső. A nyilvános mesterprofilok jelenleg szünetelnek.",
    canonical: MASTER_BASE_PATH,
  });

  const resetFilters = () => {
    setCounty("");
    setZipCode("");
    setSubcategorySearch("");
    changeSelection({ category: "", subcategory: "", parent: "" });
  };

  return (
    <main className="master-search" data-independent-master-filter="true">
      <div className="master-search__hero">
        <div className="master-search__hero-inner">
          <Link href={CATEGORY_BASE_PATH} className="master-search__back" data-testid="link-back-categories">
            <ArrowLeft size={16} aria-hidden="true" />
            Vissza a kategóriákhoz
          </Link>

          <div className="master-search__hero-content">
            <div className="master-search__intro">
              <div className="master-search__eyebrow"><span className="master-search__eyebrow-line" /> SZAKMESTER.HU <span className="master-search__eyebrow-dot" /> SZAKEMBEREK</div>
              <h1 data-testid="text-search-heading">
                {category ? <>{category.label}<span> szakemberek</span></> : <>A megfelelő szakember<br /><span>keresése itt kezdődik.</span></>}
              </h1>
              <p className="master-search__lead">
                 Keressen alkategóriára önállóan, vagy szűkítsen szakma és megye szerint is. A nyilvános mesterprofilok megjelenítése jelenleg átmenetileg szünetel.
              </p>
            </div>
            <div className="master-search__drawing" aria-hidden="true">
              <div className="master-search__drawing-grid" />
              <div className="master-search__drawing-circle master-search__drawing-circle--outer" />
              <div className="master-search__drawing-circle master-search__drawing-circle--inner" />
              <div className="master-search__drawing-cross master-search__drawing-cross--top">+</div>
              <div className="master-search__drawing-cross master-search__drawing-cross--bottom">+</div>
              <div className="master-search__drawing-mark">SZ<span> / </span>M</div>
              <div className="master-search__drawing-rule">PONTOSAN. HELYBEN. SZAKSZERŰEN.</div>
              <div className="master-search__drawing-number">01 / KERESŐ</div>
            </div>
          </div>
        </div>
      </div>

      <div className="master-search__body">
        <section className="master-search__panel" aria-labelledby="master-filter-heading">
          <div className="master-search__panel-header">
            <div className="master-search__panel-heading">
              <div className="master-search__panel-icon"><SlidersHorizontal size={21} strokeWidth={2} aria-hidden="true" /></div>
              <div>
                <p className="master-search__section-kicker">KERESÉSI SZEMPONTOK</p>
                <h2 id="master-filter-heading">Milyen szakembert keres?</h2>
              </div>
            </div>
            <span className="master-search__paused-pill"><span /> Profilok szünetelnek</span>
          </div>

          {loading ? (
            <div className="master-search__skeletons" role="status" aria-label="Kategóriák betöltése" data-testid="status-categories-loading">
              <span className="master-search__skeleton" /><span className="master-search__skeleton" />
              <span className="master-search__skeleton" /><span className="master-search__skeleton" />
              <span className="sr-only">Kategóriák betöltése…</span>
            </div>
          ) : error ? (
            <div className="master-search__error" role="alert" data-testid="status-categories-error">
              <p>A kategóriák betöltése sikertelen: {error}</p>
              <button type="button" onClick={() => window.location.reload()} data-testid="button-retry-categories">Újrapróbálkozás <ArrowRight size={16} aria-hidden="true" /></button>
            </div>
          ) : (
            <>
              <div className="master-search__fields">
                <label className="master-search__field">
                  <span className="master-search__label">Szakma</span>
                  <span className="master-search__control">
                    <Search size={18} aria-hidden="true" />
                     <select value={category?.id ?? ""} data-testid="select-category" onChange={(event) => {
                       const keep = subcategory && (!event.target.value || subcategory.parentSlug === event.target.value);
                       changeSelection({ category: event.target.value, subcategory: keep ? subcategory.slug : "", parent: keep ? subcategory.parentSlug : "" });
                     }}>
                      <option value="">Minden szakma</option>
                      {categories.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                    </select>
                  </span>
                </label>
                <div className="master-search__field">
                  <label className="master-search__label" htmlFor="master-subcategory">Alkategória</label>
                  <span className="master-search__control">
                    <Search size={18} aria-hidden="true" />
                     <input type="search" value={subcategorySearch} onChange={(event) => setSubcategorySearch(event.target.value)} placeholder="Alkategória keresése" aria-label="Alkategória keresése" data-testid="input-subcategory-search" />
                   </span>
                   <span className="master-search__control">
                    <select
                      id="master-subcategory"
                       value={subcategory ? `${subcategory.parentSlug}:${subcategory.slug}` : ""}
                       disabled={subcategories.loading || subcategories.error || subcategoryItems.length === 0}
                      data-testid="select-subcategory"
                       onChange={(event) => {
                         const item = subcategoryItems.find((row) => `${row.parentSlug}:${row.slug}` === event.target.value);
                         changeSelection({ category: requestedCategory, subcategory: item?.slug ?? "", parent: item?.parentSlug ?? "" });
                       }}
                    >
                      <option value="">
                         {subcategories.loading ? "Alkategóriák betöltése…" :
                          subcategories.error ? "Nem tölthető be" :
                          subcategoryItems.length === 0 ? "Nincs alkategória" : "Minden alkategória"}
                      </option>
                       {visibleSubcategories.map((item) => <option key={`${item.parentSlug}:${item.slug}`} value={`${item.parentSlug}:${item.slug}`}>{item.name}{!category ? ` — ${categories.find((c) => c.id === item.parentSlug)?.label ?? item.parentSlug}` : ""}</option>)}
                    </select>
                  </span>
                   {subcategories.error && (
                    <div className="master-search__subcategory-error" role="alert">
                      Az alkategóriák nem tölthetők be.
                      <button type="button" onClick={() => setRetrySubcategories((n) => n + 1)}>Újrapróbálkozás</button>
                    </div>
                  )}
                </div>
                <label className="master-search__field">
                  <span className="master-search__label">Megye</span>
                  <span className="master-search__control">
                    <MapPin size={18} aria-hidden="true" />
                    <select value={county} data-testid="select-county" onChange={(event) => setCounty(event.target.value)}>
                      <option value="">Minden megye</option>
                      {counties.map((name) => <option key={name} value={name}>{name}</option>)}
                    </select>
                  </span>
                </label>
                <label className="master-search__field">
                  <span className="master-search__label">Irányítószám</span>
                  <span className="master-search__control">
                    <input inputMode="numeric" autoComplete="postal-code" maxLength={4} pattern="[0-9]*" placeholder="Pl. 1051" value={zipCode} data-testid="input-zip-code" onChange={(event) => setZipCode(event.target.value.replace(/\D/g, "").slice(0, 4))} />
                  </span>
                </label>
              </div>
              <div className="master-search__panel-footer">
                <p>A szempontokat megadhatja, de a szüneteltetés ideje alatt nem jelennek meg találatok.</p>
                <button type="button" className="master-search__reset" onClick={resetFilters} data-testid="button-reset-filters">
                  <RotateCcw size={15} aria-hidden="true" /> Szűrők törlése
                </button>
              </div>
            </>
          )}
        </section>

        <section className="master-search__availability" aria-labelledby="master-availability-heading" role="status" data-testid="status-profiles-paused">
          <div className="master-search__availability-icon"><Clock3 size={28} strokeWidth={1.7} aria-hidden="true" /></div>
          <div className="master-search__availability-copy">
            <p className="master-search__section-kicker">JELENLEGI ÁLLAPOT</p>
            <h2 id="master-availability-heading">A mesterprofilok most nem érhetők el.</h2>
            <p>Jelenleg <strong>0 nyilvános mesterprofil</strong> található{category ? ` a(z) ${category.label} kategóriában` : ""}{subcategory ? `, ${subcategory.name} alkategóriában` : ""}. A profilok megjelenítése átmenetileg szünetel; a szűrők csak a jóváhagyott profilok ellenőrzése és a szüneteltetés feloldása után adnak találatot.</p>
          </div>
          <Link href={CATEGORY_BASE_PATH} className="master-search__availability-link" data-testid="link-browse-categories">
            Kategóriák böngészése <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </section>
        <div className="master-search__guide"><MasterRegistrationPresentation /></div>
      </div>
    </main>
  );
}