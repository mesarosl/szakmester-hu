import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import catalog from "@/data/category-catalog.nl.json";
import { CategoryIcon } from "@/lib/categoryIcons";
import { NetherlandsMap } from "@/components/NetherlandsMap";
import "./HomeCategoryMapBrowser.css";

type Parent = (typeof catalog.parents)[number];
const groups = catalog.groups.map((group) => ({
  ...group,
  count: catalog.parents.filter((parent) => parent.groupId === group.id).length,
}));
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const page = (path: string) => `${basePath}/${path}/`;
const parentSearchHref = (parent: Parent, selectedRegion: string | null) => {
  const params = new URLSearchParams({ vakgebied: String(parent.id) });
  if (selectedRegion) params.set("provincie", selectedRegion);
  return `${page("vakmensen")}?${params.toString()}`;
};

export function HomeCategoryMapBrowser() {
  const [activeGroup, setActiveGroup] = useState(groups[0]?.id ?? "haz");
  const [showAll, setShowAll] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(() => new URLSearchParams(window.location.search).get("region"));
  const visibleParents = useMemo(() => catalog.parents.filter((parent) => parent.groupId === activeGroup), [activeGroup]);
  const shownParents = showAll ? visibleParents : visibleParents.slice(0, 8);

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
      <div className="home-category-map-browser__catalog" data-compact-native="true">
        <header className="home-category-map-browser__heading">
          <div><span>139 beroepen · Nederlandse vakgids</span><h2>Vakgebieden ontdekken.</h2></div>
          <a href={page("categorieen")}>Alle vakgebieden <ArrowUpRight size={16}/></a>
        </header>
        <div className="home-category-map-browser__tabs" role="tablist" aria-label="Vakgroepen">
          {groups.map((group) => <button type="button" key={group.id} role="tab" aria-selected={activeGroup === group.id} onClick={() => { setActiveGroup(group.id); setShowAll(false); }}><span>{group.name}</span><small>{group.count}</small></button>)}
        </div>
        {shownParents.length ? <div className="home-category-map-browser__grid" role="tabpanel">
          {shownParents.map((parent) => {
            return <article className="home-category-map-browser__card" key={parent.id} data-testid={`home-category-${parent.id}`}>
              <div className="home-category-map-browser__card-top">
                <span><CategoryIcon id={parent.id} size={32}/></span>
                <a className="home-category-map-browser__title" href={parentSearchHref(parent, selectedRegion)} data-nmf-category={parent.id}>{parent.name}<ArrowUpRight size={14}/></a>
              </div>
            </article>;
          })}
        </div> : <p className="home-category-map-browser__empty" role="status">Geen vakgebieden gevonden. Pas je zoekopdracht aan.</p>}
        {visibleParents.length > 8 && <button className="home-category-map-browser__show-all" data-compact-show-all type="button" aria-expanded={showAll} onClick={() => setShowAll((value) => !value)}>{showAll ? "Toon minder" : "Toon alle vakgebieden"}</button>}
      </div>
    </section>
  );
}