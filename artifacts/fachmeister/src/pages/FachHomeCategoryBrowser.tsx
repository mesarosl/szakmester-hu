import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "wouter";
import { CategoryIcon } from "@/lib/categoryIcons";
import type { PublicCountry } from "@/lib/country-routes";
import "./FachHomeCategoryBrowser.css";

export type FachHomeCategory = {
  id: number;
  name: string;
  groupId: string;
  href: string;
  shortDescription?: string;
  children: { id: number; name: string; href: string; shortDescription?: string }[];
};

function masterSearchHref(baseHref: string, categoryId: number, region: string | null) {
  const url = new URL(baseHref, "https://fachmeister.invalid");
  url.searchParams.set("category", String(categoryId));
  if (region) url.searchParams.set("region", region);
  return `${url.pathname}${url.search}${url.hash}`;
}

export function FachHomeCategoryBrowser({
  country,
  countryName,
  groups,
  categories,
  map,
  selectedRegion,
  mastersHref,
  indexHref,
  onRegionSelect,
  compact = false,
  catalogueOnly = false,
}: {
  country: PublicCountry;
  countryName: string;
  groups: { id: string; label: string; count: number }[];
  categories: FachHomeCategory[];
  map: ReactNode;
  selectedRegion: string | null;
  mastersHref: string;
  indexHref: string;
  onRegionSelect: (region: string) => void;
  compact?: boolean;
  catalogueOnly?: boolean;
}) {
  const [activeGroup, setActiveGroup] = useState(groups[0]?.id ?? "haz");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const active = groups.find((group) => group.id === activeGroup) ?? groups[0];
  const needle = query.trim().toLocaleLowerCase(country === "at" ? "de-AT" : "de-DE");
  const visible = useMemo(() => categories.filter((category) =>
    category.groupId === activeGroup &&
    (!needle || category.name.toLocaleLowerCase(country === "at" ? "de-AT" : "de-DE").includes(needle) ||
      category.shortDescription?.toLocaleLowerCase(country === "at" ? "de-AT" : "de-DE").includes(needle) ||
      category.children.some((child) => child.name.toLocaleLowerCase(country === "at" ? "de-AT" : "de-DE").includes(needle) ||
        child.shortDescription?.toLocaleLowerCase(country === "at" ? "de-AT" : "de-DE").includes(needle))),
  ), [activeGroup, categories, country, needle]);
  const shown = compact && !showAll ? visible.slice(0, 8) : visible;
  const regionLink = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element;
    const pathLabel = target.closest('path[aria-label^="Bundesland "]')?.getAttribute("aria-label");
    if (pathLabel) {
      onRegionSelect(pathLabel.replace(/^Bundesland\s+/, ""));
      return;
    }
    const firstCell = target.closest("tr")?.querySelector("td")?.textContent?.replace(/[🇦🇹🇩🇪]/g, "").trim();
    if (firstCell) onRegionSelect(firstCell);
  };

  return (
    <section
      className={`fach-home-browse${compact ? " fach-home-browse--compact" : ""}${catalogueOnly ? " fach-home-browse--catalogue-only" : ""}`}
      aria-label={`${countryName}: ${catalogueOnly ? "Gewerke" : "Karte und Gewerke"}`}
    >
      {!catalogueOnly && <div className="fach-home-browse__map" onClickCapture={regionLink}>
        <div className="fach-home-browse__map-head"><span><MapPin size={15}/>Bundesländer</span><h2>In welcher Region suchen Sie?</h2><p>Die Karte zeigt Bundesländer, keine bestätigte Verfügbarkeit.</p></div>
        {map}
        {selectedRegion && <div className="fach-home-browse__region-state" role="status"><strong>{selectedRegion}</strong><span>Ausgewählt · noch keine öffentlichen Einträge</span></div>}
        <Link className="fach-home-browse__region-link" href={mastersHref}>Fachbetriebssuche mit dieser Region öffnen <ArrowUpRight size={16}/></Link>
      </div>}
      <div className="fach-home-browse__catalog" data-compact-native={compact ? "true" : undefined}>
        <header className="fach-home-browse__heading">
          <div><span className="fach-home-browse__eyebrow">{categories.length} Gewerke · {countryName}</span><h2>Gewerke entdecken.</h2>{!compact && <p>Geprüfte, lokal bezeichnete Fachbereiche für den jeweiligen Markt.</p>}</div>
          <Link href={indexHref} className="fach-home-browse__index">Alle Gewerke <ArrowUpRight size={16}/></Link>
        </header>
        {!compact && <label className="fach-home-browse__search"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Gewerk suchen" aria-label="Gewerk suchen"/></label>}
        <div className="fach-home-browse__tabs" role="tablist" aria-label="Gewerkegruppen">
          {groups.map((group) => <button type="button" key={group.id} role="tab" aria-selected={group.id === activeGroup} onClick={() => { setActiveGroup(group.id); setShowAll(false); }}><span>{group.label}</span><small>{group.count}</small></button>)}
        </div>
        {!compact && needle && <p className="fach-home-browse__results" role="status">{visible.length} Treffer in {active?.label}</p>}
        {shown.length ? <div className="fach-home-browse__grid" role="tabpanel">
          {shown.map((item) => {
            const matchingChild = needle && item.children.some((child) =>
              child.name.toLocaleLowerCase(country === "at" ? "de-AT" : "de-DE").includes(needle) ||
              child.shortDescription?.toLocaleLowerCase(country === "at" ? "de-AT" : "de-DE").includes(needle));
            return <article className="fach-home-browse__card" key={item.id}>
              <div className="fach-home-browse__card-top">
                <span className="fach-home-browse__icon"><CategoryIcon id={item.id} size={32} stroke="#13244a"/></span>
                <Link href={masterSearchHref(mastersHref, item.id, selectedRegion)} data-nmf-category={item.id} className="fach-home-browse__title">{item.name}<ArrowUpRight size={14}/></Link>
                <small>{item.children.length} Richtungen</small>
              </div>
              {!compact && item.shortDescription && <p className="fach-home-browse__description">{item.shortDescription}</p>}
              {!compact && !!item.children.length && <details className="fach-home-browse__details" open={Boolean(matchingChild)}>
                <summary>Fachrichtungen anzeigen</summary>
                <div className="fach-home-browse__children">{item.children.map((child) => <Link key={child.id} href={child.href}><span>{child.name}</span>{child.shortDescription && <span className="fach-home-browse__child-description">{child.shortDescription}</span>}</Link>)}</div>
              </details>}
            </article>;
          })}
        </div> : <p className="fach-home-browse__empty" role="status">Keine Gewerke für diese Suche gefunden.</p>}
        {compact && visible.length > 8 && <button className="fach-home-browse__show-all" data-compact-show-all type="button" aria-expanded={showAll} onClick={() => setShowAll((value) => !value)}>{showAll ? "Weniger anzeigen" : "Alle anzeigen"}</button>}
      </div>
    </section>
  );
}