import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import catalog from "@/data/category-catalog.nl.json";
import { CategoryIcon } from "@/lib/categoryIcons";
import { NetherlandsMap } from "@/components/NetherlandsMap";
import "./HomeCategoryMapBrowser.css";

type Parent = (typeof catalog.parents)[number];
type Child = (typeof catalog.children)[number];
const groups = catalog.groups.map((group) => ({
  ...group,
  count: catalog.parents.filter((parent) => parent.groupId === group.id).length,
}));
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const page = (path: string) => `${basePath}/${path}/`;
const parentHref = (parent: Parent) => page(`categorieen/${encodeURIComponent(parent.urlSlug)}`);
const childHref = (parent: Parent, child: Child) => `${parentHref(parent)}${encodeURIComponent(child.urlSlug)}/`;
const normalizeSearch = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("nl");

export function HomeCategoryMapBrowser() {
  const [activeGroup, setActiveGroup] = useState(groups[0]?.id ?? "haz");
  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState(() => new URLSearchParams(window.location.search).get("region"));
  const query = normalizeSearch(search.trim());
  const visibleParents = useMemo(() => catalog.parents.filter((parent) =>
    parent.groupId === activeGroup &&
    (!query || normalizeSearch(`${parent.name} ${parent.shortDescription} ${parent.keywords.join(" ")}`).includes(query) ||
      catalog.children.some((child) => child.parentId === parent.id && normalizeSearch(`${child.name} ${child.shortDescription} ${child.keywords.join(" ")}`).includes(query))),
  ), [activeGroup, query]);
  const visibleChildren = (parent: Parent) => catalog.children.filter((child) => child.parentId === parent.id);
  const matchingChildren = (parent: Parent) => catalog.children.filter((child) =>
    child.parentId === parent.id && query && normalizeSearch(`${child.name} ${child.shortDescription} ${child.keywords.join(" ")}`).includes(query),
  );

  useEffect(() => {
    const sync = () => setSelectedRegion(new URLSearchParams(window.location.search).get("region"));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const selectProvince = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as Element;
    const province = target.closest("path[aria-label]")?.getAttribute("aria-label")
      ?? target.closest(".netherlands-map__province-button")?.querySelector("span")?.textContent?.trim();
    if (!province) return;
    const next = selectedRegion === province ? null : province;
    setSelectedRegion(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("region", next);
    else url.searchParams.delete("region");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  };

  const searchHref = `${page("vakmensen")}${selectedRegion ? `?region=${encodeURIComponent(selectedRegion)}` : ""}`;
  return (
    <section className="home-category-map-browser" aria-label="Kaart en vakgebieden van Nederland">
      <div className="home-category-map-browser__map">
        <div className="home-category-map-browser__map-copy"><span>Regio kiezen</span><h2>Zoek lokaal, ontdek breed.</h2><p>De kaart toont provincies. Lokale beschikbaarheid van vakmensen is niet bevestigd.</p></div>
        <div className="home-category-map-browser__map-content" onClickCapture={selectProvince}><NetherlandsMap selectedRegion={selectedRegion}/></div>
        {selectedRegion && <p className="home-category-map-browser__selected" role="status"><strong>{selectedRegion}</strong><span>Geselecteerd · geen openbare profielen</span></p>}
        <a className="home-category-map-browser__search-link" href={searchHref}>Vakmensen zoeken in deze regio <ArrowUpRight size={16}/></a>
      </div>
      <div className="home-category-map-browser__catalog">
        <header className="home-category-map-browser__heading">
          <div><span>139 beroepen · Nederlandse vakgids</span><h2>Vakgebieden ontdekken.</h2><p>Helder omschreven Nederlandse beroepen en vakrichtingen.</p></div>
          <a href={page("categorieen")}>Alle vakgebieden <ArrowUpRight size={16}/></a>
        </header>
        <label className="home-category-map-browser__search"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Zoek een beroep" aria-label="Zoek een beroep"/>{search && <button type="button" onClick={() => setSearch("")} aria-label="Zoekopdracht wissen"><X size={16}/></button>}</label>
        <div className="home-category-map-browser__tabs" role="tablist" aria-label="Vakgroepen">
          {groups.map((group) => <button type="button" key={group.id} role="tab" aria-selected={activeGroup === group.id} onClick={() => setActiveGroup(group.id)}><span>{group.name}</span><small>{group.count}</small></button>)}
        </div>
        {query && <p className="home-category-map-browser__result-count" role="status">{visibleParents.length} beroepen gevonden</p>}
        {visibleParents.length ? <div className="home-category-map-browser__grid" role="tabpanel">
          {visibleParents.map((parent) => {
            const children = visibleChildren(parent);
            return <article className="home-category-map-browser__card" key={parent.id} data-testid={`home-category-${parent.id}`}>
              <div className="home-category-map-browser__card-top">
                <span><CategoryIcon id={parent.id} size={32}/></span>
                <a className="home-category-map-browser__title" href={parentHref(parent)}>{parent.name}<ArrowUpRight size={14}/></a>
                <small>{children.length} vakrichtingen</small>
              </div>
              <p className="home-category-map-browser__description">{parent.shortDescription}</p>
              {children.length > 0 && <details className="home-category-map-browser__details" open={matchingChildren(parent).length > 0}>
                <summary>Bekijk vakrichtingen</summary>
                <div className="home-category-map-browser__children">{children.map((child) => <a href={childHref(parent, child)} key={child.id}><span>{child.name}</span><span className="home-category-map-browser__child-description">{child.shortDescription}</span></a>)}</div>
              </details>}
            </article>;
          })}
        </div> : <p className="home-category-map-browser__empty" role="status">Geen vakgebieden gevonden. Pas je zoekopdracht aan.</p>}
      </div>
    </section>
  );
}