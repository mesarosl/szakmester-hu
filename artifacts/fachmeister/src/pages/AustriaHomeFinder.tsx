import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useSearch } from "wouter";
import { ArrowUpRight, RotateCw, Search } from "lucide-react";
import { AustriaMap } from "@/components/home/AustriaMap";
import { AT_STATE_PATHS } from "@/components/home/atData";
import { childCategories, parentCategories } from "@/data/country-taxonomy";
import { getCountryCategoryLocalization, groupCountryCategories } from "@/lib/country-category-content";
import { countryPath } from "@/lib/country-routes";
import "./AustriaHomeFinder.css";

type Totals = { masters: number; workers: number; jobs: number };
type CountyTotal = Totals & { county: string };
type ActivityResponse = { country: "AT"; totals: Totals; counties: CountyTotal[] };
type FinderProps = {
  selectedRegion: string | null;
  onRegionSelect: (region: string) => void;
};

const activityUrl = `${import.meta.env.BASE_URL}php/at-map-activity.php`;
const summaryRows: { key: keyof Totals; label: string; route: string }[] = [
  { key: "masters", label: "Fachbetriebe", route: "/masters-search" },
  { key: "workers", label: "Arbeitssuchende", route: "/worker-search" },
  { key: "jobs", label: "Aufträge & Jobs", route: "/jobs" },
];

function isTotals(value: unknown): value is Totals {
  if (!value || typeof value !== "object") return false;
  const totals = value as Record<string, unknown>;
  return ["masters", "workers", "jobs"].every((key) =>
    Number.isSafeInteger(totals[key]) && Number(totals[key]) >= 0,
  );
}

function listingHref(route: string, region: string) {
  const params = new URLSearchParams();
  if (region) {
    params.set("region", region);
    params.set("county", region);
  }
  const path = countryPath("at", `${route}${params.size ? `?${params}` : ""}`);
  // Native, clean links must not inherit the current hash router's outer
  // category query, including when opened in a new tab.
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

export function AustriaHomeFinder({ selectedRegion, onRegionSelect }: FinderProps) {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const [region, setRegion] = useState(selectedRegion ?? "");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [activity, setActivity] = useState<ActivityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const activityRef = useRef<ActivityResponse | null>(null);
  const loadedAt = useRef(0);
  const pending = useRef<Promise<void> | null>(null);
  const mounted = useRef(false);

  const restoredFilters = useMemo(() => {
    const params = new URLSearchParams(search);
    const requestedCategory = params.get("category") ?? "";
    const requestedSubcategory = params.get("subcategory") ?? "";
    const parent = parentCategories.find((item) => String(item.id) === requestedCategory);
    const child = childCategories.find((item) => String(item.id) === requestedSubcategory
      && (!parent || item.parentId === parent.id));
    const resolvedParent = parent ?? (child
      ? parentCategories.find((item) => item.id === child.parentId)
      : undefined);
    return {
      category: resolvedParent ? String(resolvedParent.id) : "",
      subcategory: child && resolvedParent?.id === child.parentId ? String(child.id) : "",
    };
  }, [search]);

  useEffect(() => setRegion(selectedRegion ?? ""), [selectedRegion]);
  useEffect(() => {
    setCategory(restoredFilters.category);
    setSubcategory(restoredFilters.subcategory);
  }, [restoredFilters]);

  const loadActivity = useCallback(async (force = false) => {
    if (!force && activityRef.current && Date.now() - loadedAt.current < 30000) return;
    if (pending.current) return pending.current;
    setLoading(true);
    setError(false);
    const request = (async () => {
      try {
        const response = await fetch(activityUrl, {
          cache: "no-store",
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Public Austrian activity is unavailable.");
        const payload: unknown = await response.json();
        const data = payload as Partial<ActivityResponse> | null;
        const validCounties = Array.isArray(data?.counties)
          && AT_STATE_PATHS.every((state) => data.counties!.some((row) =>
            row && row.county === state.name && isTotals(row),
          ));
        if (data?.country !== "AT" || !isTotals(data.totals) || !validCounties) {
          throw new Error("Invalid Austrian map activity response.");
        }
        if (mounted.current) {
          activityRef.current = data as ActivityResponse;
          loadedAt.current = Date.now();
          setActivity(data as ActivityResponse);
        }
      } catch {
        if (mounted.current) {
          activityRef.current = null;
          loadedAt.current = 0;
          setActivity(null);
          setError(true);
        }
      } finally {
        if (mounted.current) setLoading(false);
      }
    })();
    pending.current = request;
    try {
      await request;
    } finally {
      if (pending.current === request) pending.current = null;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void loadActivity();
    const refreshWhenVisible = () => {
      if (!document.hidden) void loadActivity();
    };
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      mounted.current = false;
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [loadActivity]);

  const categoryGroups = useMemo(() => groupCountryCategories(parentCategories, "at"), []);
  const categories = useMemo(() => categoryGroups.flatMap((group) => group.items.map((parent) => ({
    id: parent.id,
    label: parent.at,
    group: group.id,
  }))), [categoryGroups]);
  const availableChildren = useMemo(() => childCategories
    .filter((child) => !category || child.parentId === Number(category))
    .map((child) => ({
      id: String(child.id),
      parentId: child.parentId,
      label: getCountryCategoryLocalization("at", "children", child.id)?.title ?? child.at,
    })), [category]);
  const selectedValues = useMemo(() => {
    if (loading) return null;
    if (error || !activity) return null;
    if (!region) return activity.totals;
    return activity.counties.find((county) => county.county === region) ?? null;
  }, [activity, error, loading, region]);
  const regionLabel = region || "Österreich gesamt";
  const formattedValue = (key: keyof Totals) => error
    ? "Nicht verfügbar"
    : loading ? "…" : selectedValues ? selectedValues[key].toLocaleString("de-AT") : "—";

  const selectRegion = (value: string) => {
    setRegion(value);
    onRegionSelect(value);
  };

  const persistFilters = (nextCategory: string, nextSubcategory: string) => {
    const params = new URLSearchParams();
    if (region) params.set("region", region);
    if (nextCategory) params.set("category", nextCategory);
    if (nextSubcategory) params.set("subcategory", nextSubcategory);
    setLocation(`${countryPath("at", "/")}${params.size ? `?${params}` : ""}`, { replace: true });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (region) {
      params.set("region", region);
      params.set("county", region);
    }
    if (category) params.set("category", category);
    if (subcategory) params.set("subcategory", subcategory);
    setLocation(countryPath("at", `/masters-search${params.size ? `?${params}` : ""}`));
  };

  const retry = () => {
    loadedAt.current = 0;
    void loadActivity(true);
  };

  return (
    <section className="at-home-finder" data-home-trial-anchor="" aria-labelledby="at-home-finder-title">
      <div className="at-home-finder__heading">
        <h2 id="at-home-finder-title">Interaktiver Bundesländerüberblick</h2>
      </div>

      <div className="at-home-finder__overview">
        <div className="at-home-finder__map">
          <AustriaMap selectedRegion={region} onRegionSelect={selectRegion} mapOnly finderMode />
        </div>
        <div className="at-home-finder__summary">
          <table>
            <caption>{regionLabel}</caption>
            <tbody>
              {summaryRows.map((row) => (
                <tr key={row.key}>
                  <th scope="row">
                    <a href={listingHref(row.route, region)}>{row.label}</a>
                  </th>
                  <td>{formattedValue(row.key)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="at-home-finder__summary-actions">
            <p role="status" aria-live="polite">
              {error
                ? "Die öffentlichen Zahlen konnten nicht geladen werden."
                : loading ? "Aktuelle Zahlen werden geladen." : "Freigegebene öffentliche Einträge."}
            </p>
            {error && <button type="button" onClick={retry}><RotateCw size={14} /> Erneut laden</button>}
            {region && <button type="button" onClick={() => selectRegion("")}>Alle Bundesländer</button>}
          </div>
        </div>
      </div>

      <h3 className="at-home-finder__quick-title"><Search size={17} aria-hidden="true" /> Schnellsuche</h3>
      <form className="at-home-finder__form" onSubmit={submit}>
        <label>
          <span>Bundesland</span>
          <select value={region} onChange={(event) => selectRegion(event.target.value)}>
            <option value="">Alle Bundesländer</option>
            {AT_STATE_PATHS.map((state) => <option key={state.id} value={state.name}>{state.name}</option>)}
          </select>
        </label>
        <label>
          <span>Gewerk</span>
          <select value={category} onChange={(event) => {
            const nextCategory = event.target.value;
            setCategory(nextCategory);
            setSubcategory("");
            persistFilters(nextCategory, "");
          }}>
            <option value="">Alle Gewerke</option>
            {categoryGroups.map((group) => <optgroup key={group.id} label={group.label}>
              {categories.filter((item) => item.group === group.id).map((item) =>
                <option key={item.id} value={String(item.id)}>{item.label}</option>,
              )}
            </optgroup>)}
          </select>
        </label>
        <label>
          <span>Unterkategorie</span>
          <select value={subcategory} onChange={(event) => {
            const selected = availableChildren.find((child) => child.id === event.target.value);
            const nextSubcategory = event.target.value;
            const nextCategory = selected ? String(selected.parentId) : category;
            setSubcategory(event.target.value);
            if (nextCategory !== category) setCategory(nextCategory);
            persistFilters(nextCategory, nextSubcategory);
          }}>
            <option value="">Alle Unterkategorien</option>
            {availableChildren.map((child) => {
              const parent = categories.find((item) => item.id === child.parentId);
              return <option key={child.id} value={child.id}>
                {category ? child.label : `${child.label} · ${parent?.label ?? ""}`}
              </option>;
            })}
          </select>
        </label>
        <button className="at-home-finder__submit" type="submit">Suchen <ArrowUpRight size={17} aria-hidden="true" /></button>
      </form>
    </section>
  );
}
