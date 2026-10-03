import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, BriefcaseBusiness, Hammer, Search } from "lucide-react";
import catalog from "@/data/category-catalog.nl.json";
import { CategoryIcon } from "@/lib/categoryIcons";
import "./CategoryJourneys.css";

type CategoryGroup = { id: string; name: string };
type CategoryParent = {
  id: string; sourceSlug: string; name: string; urlSlug: string; groupId: string;
  shortDescription: string; description: string; seoTitle: string; seoDescription: string; keywords: string | string[];
  sourceAliases?: string[]; routeAliases?: string[];
};
type CategoryChild = {
  id: string; parentId: string; sourceSlug: string; name: string; urlSlug: string;
  shortDescription: string; description: string; seoTitle: string; seoDescription: string; keywords: string | string[];
  sourceAliases?: string[]; routeAliases?: string[];
};
type CategoryCatalog = { groups: CategoryGroup[]; parents: CategoryParent[]; children: CategoryChild[] };
type CategoryCatalogRaw = {
  groups: CategoryGroup[];
  parents: Array<Omit<CategoryParent, "id"> & { id: string | number }>;
  children: Array<Omit<CategoryChild, "id" | "parentId"> & { id: string | number; parentId: string | number }>;
};

const rawCatalog = catalog as unknown as CategoryCatalogRaw;
const data: CategoryCatalog = {
  groups: rawCatalog.groups,
  parents: rawCatalog.parents.map((parent) => ({ ...parent, id: String(parent.id) })),
  children: rawCatalog.children.map((child) => ({ ...child, id: String(child.id), parentId: String(child.parentId) })),
};
const basePath = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
const indexPath = `${basePath}categorieen/`;
const safeSegment = (value: string) => encodeURIComponent(value);
const parentPath = (parent: CategoryParent) => `${indexPath}${safeSegment(parent.urlSlug)}/`;
const childPath = (parent: CategoryParent, child: CategoryChild) => `${parentPath(parent)}${safeSegment(child.urlSlug)}/`;
const canonicalFor = (path: string) => new URL(path, window.location.origin).href;
const normalized = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("nl").trim();
const keywordText = (value: string | string[]) => Array.isArray(value) ? value.join(" ") : value;
const informationRoutes = [
  { number: "01", title: "De vakgids", detail: "Kies een beroep en lees over het werk en de vakrichtingen.", Icon: BookOpen, href: indexPath, steps: ["Kies een vakgebied", "Lees de omschrijving", "Verken verwante vakrichtingen"] },
  { number: "02", title: "Vakmensen zoeken", detail: "De zoekfilters zijn informatief; openbare profielen zijn gepauzeerd.", Icon: BriefcaseBusiness, href: `${basePath}vakmensen/`, steps: ["Kies een vakgebied", "Stel zoekvoorkeuren in", "Openbare profielen zijn niet beschikbaar"] },
  { number: "03", title: "Een opdracht vinden", detail: "De Klussenmarkt is voorbereid; openbare opdrachten zijn gepauzeerd.", Icon: Hammer, href: `${basePath}klussenmarkt/`, steps: ["Kies een vakgebied", "Beschrijf de opdracht", "Openbaar aanbod is niet beschikbaar"] },
] as const;
type CategoryRouteRecord = {
  id: string;
  urlSlug: string;
  sourceSlug: string;
  sourceAliases?: string[];
  routeAliases?: string[];
};

function CategoryInformationGuide({ parent }: { parent?: CategoryParent }) {
  const routes = parent
    ? informationRoutes.map((route) => ({
      ...route,
      href: route.number === "01"
        ? parentPath(parent)
        : `${route.href}?vakgebied=${encodeURIComponent(parent.id)}`,
    }))
    : informationRoutes;
  return (
    <section className="category-journey__context category-information-guide" aria-labelledby="category-context-title">
      <div className="category-information-guide__heading">
        <p className="category-journey__article-label">{parent ? `VERDER MET ${parent.name.toLocaleUpperCase("nl")}` : "VERDER OP WERKBIJONS"}</p>
        <h2 id="category-context-title">Drie routes om verder te kijken.</h2>
        <p>Deze stappen zijn bedoeld als wegwijzer. Zoeken, registreren en opdrachten plaatsen zijn niet actief.</p>
      </div>
      <div className="category-information-guide__grid">
        {routes.map(({ number, title, detail, Icon, href, steps }) => (
          <article className={`category-information-guide__card category-information-guide__card--${number}`} key={number}>
            <div className="category-information-guide__top"><span>{number} / WEGWIJZER</span><Icon size={21} aria-hidden="true" /></div>
            <h3>{title}</h3>
            <p>{detail}</p>
            <ol>{steps.map((step, index) => <li key={step}><b>0{index + 1}</b>{step}</li>)}</ol>
            <a href={href}>Verder bekijken <ArrowUpRight size={15} aria-hidden="true" /></a>
          </article>
        ))}
      </div>
    </section>
  );
}

export function resolveCategoryRouteRecord<T extends CategoryRouteRecord>(
  records: T[],
  segment: string | undefined,
): T | null {
  if (!segment) return null;
  const matches = (candidate: string) => normalized(candidate) === normalized(segment);
  const canonicalMatches = records.filter((item) => matches(item.urlSlug));
  if (canonicalMatches.length === 1) return canonicalMatches[0];
  if (canonicalMatches.length > 1) return null;
  const aliasMatches = records.filter((item) =>
    [item.sourceSlug, ...(item.sourceAliases ?? []), ...(item.routeAliases ?? [])].some(matches));
  const uniqueMatches = new Map(aliasMatches.map((item) => [item.id, item]));
  return uniqueMatches.size === 1 ? [...uniqueMatches.values()][0] : null;
}
const getRouteSegments = (route: string) => route
  .replace(/^categorieen\/?/, "")
  .split("/")
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => {
    try { return decodeURIComponent(part); } catch { return part; }
  });

export function searchCatalog(searchTerm: string) {
  const query = normalized(searchTerm);
  const matchingParents = data.parents.filter((parent) => {
    const children = data.children.filter((child) => child.parentId === parent.id);
    const haystack = [
      parent.name, parent.shortDescription, parent.description, keywordText(parent.keywords),
      ...children.flatMap((child) => [child.name, child.shortDescription, child.description, keywordText(child.keywords)]),
    ].join(" ");
    return !query || normalized(haystack).includes(query);
  });
  const matchingChildren = data.children.filter((child) => {
    const parent = data.parents.find((item) => item.id === child.parentId);
    return !!parent && !!query && normalized([
      child.name, child.shortDescription, child.description, keywordText(child.keywords),
    ].join(" ")).includes(query);
  });
  return { matchingParents, matchingChildren };
}

function useCategorySeo(title: string, description: string, canonical: string) {
  useEffect(() => {
    document.title = title;
    const setMeta = (selector: string, attribute: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement("meta");
        const [key, name] = selector.match(/\[(name|property)="([^"]+)"\]/)?.slice(1) ?? [];
        if (key && name) element.setAttribute(key, name);
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, value);
    };
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", description);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical;
  }, [title, description, canonical]);
}

function DirectoryPage() {
  const [search, setSearch] = useState("");
  const query = normalized(search);
  const { matchingParents, matchingChildren } = useMemo(() => searchCatalog(search), [search]);
  const groups = data.groups.map((group) => ({
    ...group,
    parents: matchingParents.filter((parent) => parent.groupId === group.id),
  })).filter((group) => group.parents.length > 0);
  const count = query ? matchingParents.length + matchingChildren.length : data.parents.length;
  const title = "Beroepen en vakgebieden — WerkBijOns";
  const description = "Lees heldere Nederlandse beschrijvingen van beroepen en vakgebieden. De gids is informatief; openbare profielen en opdrachten zijn gepauzeerd.";
  useCategorySeo(title, description, canonicalFor(indexPath));

  return (
    <div className="category-journey">
      <header className="category-journey__hero">
        <div className="category-journey__wrap">
          <nav className="category-journey__crumbs" aria-label="Broodkruimel"><a href={basePath}>Start</a><span>/</span><span aria-current="page">Vakgebieden</span></nav>
          <p className="category-journey__eyebrow">WERKBIJONS / VAKGIDS NEDERLAND</p>
          <h1>Beroepen en <em>vakgebieden.</em></h1>
          <p className="category-journey__lead">Een praktische gids om te begrijpen wat een beroep inhoudt, welke werkzaamheden erbij horen en hoe vakrichtingen zich tot elkaar verhouden.</p>
          <label className="category-journey__search">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Zoek in beroepen en beschrijvingen</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Zoek een beroep of onderwerp" data-testid="input-category-search" />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Zoekopdracht wissen">Wissen</button>}
          </label>
        </div>
      </header>
      <div className="category-journey__wrap category-journey__body">
        <div className="category-journey__resultline" aria-live="polite">
          <span>{count} {count === 1 ? "resultaat" : "resultaten"}</span>
          <span>{search ? `voor “${search}”` : `${data.groups.length} vakgebieden`}</span>
        </div>
        {groups.length === 0 ? (
          <section className="category-journey__empty" role="status">
            <BookOpen size={27} aria-hidden="true" />
            <h2>Geen beroep gevonden</h2>
            <p>Probeer een andere zoekterm. Er wordt gezocht in beroepstitels, onderliggende vakrichtingen en beschrijvingen.</p>
            <button type="button" onClick={() => setSearch("")}>Zoekopdracht wissen</button>
          </section>
        ) : groups.map((group) => (
          <section className="category-journey__group" key={group.id}>
            <div className="category-journey__group-head"><span>{group.id}</span><h2>{group.name}</h2></div>
            <div className="category-journey__cards">
              {group.parents.map((parent) => {
                const children = data.children.filter((child) => child.parentId === parent.id);
                const visibleChildren = query
                  ? children.filter((child) => matchingChildren.some((match) => match.id === child.id))
                  : children;
                return (
                  <article className="category-journey__card" key={parent.id}>
                    <a className="category-journey__card-main" href={parentPath(parent)}>
                      <span className="category-journey__card-mark"><CategoryIcon id={parent.id} size={27} /></span>
                      <span className="category-journey__card-copy">
                        <strong>{parent.name}</strong>
                        <span>{parent.shortDescription}</span>
                        <b>Bekijk beschrijving <ArrowRight size={15} aria-hidden="true" /></b>
                      </span>
                    </a>
                    {visibleChildren.length > 0 && <div className="category-journey__childlinks" aria-label={`Vakrichtingen binnen ${parent.name}`}>
                      {visibleChildren.slice(0, query ? 5 : 4).map((child) => <a key={child.id} href={childPath(parent, child)}>{child.name}<ArrowRight size={13} aria-hidden="true" /></a>)}
                      {children.length > 4 && !query && <a href={parentPath(parent)} className="category-journey__more">Alle {children.length} vakrichtingen</a>}
                    </div>}
                  </article>
                );
              })}
            </div>
          </section>
        ))}
        <aside className="category-journey__notice" role="note">
          <span>INFORMATIEVE VAKGIDS</span>
          <p>Deze beschrijvingen helpen je vakgebieden te verkennen. Openbare profielen, registratie en het plaatsen of bekijken van opdrachten blijven gepauzeerd.</p>
        </aside>
        <CategoryInformationGuide />
      </div>
    </div>
  );
}

function CategoryDetail({ parent, child }: { parent: CategoryParent; child?: CategoryChild }) {
  const title = child?.seoTitle || parent.seoTitle || `${child?.name ?? parent.name} — Beroepen en vakgebieden | WerkBijOns`;
  const description = child?.seoDescription || parent.seoDescription || child?.shortDescription || parent.shortDescription;
  const canonical = canonicalFor(child ? childPath(parent, child) : parentPath(parent));
  useCategorySeo(title, description, canonical);
  const siblings = data.children.filter((item) => item.parentId === parent.id && item.id !== child?.id);
  const group = data.groups.find((item) => item.id === parent.groupId);
  const heading = child?.name ?? parent.name;
  const otherTrades = data.parents.filter((item) => item.groupId === parent.groupId && item.id !== parent.id).slice(0, 6);
  const terms = keywordText(child?.keywords ?? parent.keywords).split(",").map((term) => term.trim()).filter(Boolean);
  const searchQuery = new URLSearchParams({ vakgebied: parent.id });
  if (child) searchQuery.set("subcategorie", child.id);
  return (
    <div className="category-journey category-journey--detail">
      <nav className="category-detail-breadcrumb" aria-label="Broodkruimel">
        <div className="category-journey__wrap"><a href={basePath}>Start</a><span>/</span><a href={indexPath}>Vakgebieden</a><span>/</span>
          {!child ? <span aria-current="page">{parent.name}</span> : <><a href={parentPath(parent)}>{parent.name}</a><span>/</span><span aria-current="page">{child.name}</span></>}
        </div>
      </nav>
      <header className="category-journey__hero category-journey__hero--detail">
        <div className="category-journey__wrap">
          <a className="category-detail-back" href={indexPath}>← Vakgebieden</a>
          <div className="category-journey__detail-title">
            <span className="category-detail-icon"><CategoryIcon
              id={child?.id ?? parent.id}
              sourceSlug={child?.sourceSlug}
              parentId={parent.id}
              parentSlug={parent.sourceSlug}
              isChild={Boolean(child)}
              size={28}
            /></span>
            <div>
              <p className="category-journey__eyebrow">{group?.name ?? "BEROEP"}</p>
              <h1>{heading}</h1>
              {(child?.shortDescription || parent.shortDescription) && <p className="category-journey__lead">{child?.shortDescription || parent.shortDescription}</p>}
            </div>
          </div>
        </div>
      </header>
      <div className="category-journey__wrap category-journey__detail-body">
        <article className="category-journey__article">
          <p className="category-journey__article-label">DE VAKRICHTING IN HET KORT</p>
          <h2>Wat houdt {heading.toLocaleLowerCase("nl")} in?</h2>
          <div className="category-journey__prose">{child?.description || parent.description || child?.shortDescription || parent.shortDescription}</div>
          {child && parent.description && <section className="category-journey__parent-context">
            <h2>Over het bredere vakgebied: {parent.name}</h2>
            <div className="category-journey__prose">{parent.description}</div>
          </section>}
        </article>
        <aside className="category-detail-sidebar" aria-label="Verder zoeken">
          <section className="category-detail-search">
            <h2>Vind een vakmens voor {heading.toLocaleLowerCase("nl")}.</h2>
            <p>Bekijk de zoekfilters voor dit vakgebied. Openbare profielen zijn momenteel gepauzeerd.</p>
            <a href={`${basePath}vakmensen/?${searchQuery.toString()}`}>Vakmensen zoeken <ArrowRight size={17} aria-hidden="true" /></a>
          </section>
          {otherTrades.length > 0 && <nav className="category-detail-other-trades" aria-label="Andere beroepen">
            <h2>Andere beroepen</h2>
            {otherTrades.map((item) => <a href={parentPath(item)} key={item.id}>
              <CategoryIcon id={item.id} parentId={item.id} parentSlug={item.sourceSlug} size={20} />
              <span>{item.name}</span>
            </a>)}
            <a href={indexPath}>Alle vakgebieden →</a>
          </nav>}
        </aside>
        {terms.length > 0 && <section className="category-detail-terms" aria-label="Verwante begrippen">
          <h2>Verwante begrippen</h2>
          <div>{terms.map((term, index) => <span key={`${term}-${index}`}>{term}</span>)}</div>
        </section>}
        {child && siblings.length > 0 && <section className="category-journey__related" aria-labelledby="related-heading">
          <div><p className="category-journey__article-label">BINNEN DIT VAKGEBIED</p><h2 id="related-heading">Andere vakrichtingen</h2></div>
          <div className="category-journey__related-list">
            {siblings.map((item) => <a key={item.id} href={childPath(parent, item)}><span><strong>{item.name}</strong><small>{item.shortDescription}</small></span><ArrowRight size={17} aria-hidden="true" /></a>)}
          </div>
        </section>}
        {!child && <section className="category-journey__related" aria-labelledby="related-heading">
          <div><p className="category-journey__article-label">ONDERDELEN VAN DIT VAK</p><h2 id="related-heading">Vakrichtingen</h2></div>
          {siblings.length ? <div className="category-journey__related-list">
            {data.children.filter((item) => item.parentId === parent.id).map((item) => <a key={item.id} href={childPath(parent, item)}><span><strong>{item.name}</strong><small>{item.shortDescription}</small></span><ArrowRight size={17} aria-hidden="true" /></a>)}
          </div> : <p>Er zijn geen afzonderlijke vakrichtingen bij dit beroep opgenomen.</p>}
        </section>}
        <aside className="category-journey__notice" role="note">
          <span>INFORMATIEVE VAKGIDS</span>
          <p>Deze pagina beschrijft een beroep. WerkBijOns toont geen vakmensenprofielen en biedt momenteel geen registratie of actieve opdrachten aan.</p>
        </aside>
        <CategoryInformationGuide parent={parent} />
      </div>
    </div>
  );
}

export default function CategoryJourneys({ route }: { route: string }) {
  const [parentSegment, childSegment] = getRouteSegments(route);
  const parent = resolveCategoryRouteRecord(data.parents, parentSegment);
  const child = parent && childSegment
    ? resolveCategoryRouteRecord(data.children.filter((item) => item.parentId === parent.id), childSegment)
    : undefined;
  if (!parentSegment) return <DirectoryPage />;
  if (parent && (!childSegment || child)) return <CategoryDetail parent={parent} child={child ?? undefined} />;
  return <CategoryNotFound />;
}

function CategoryNotFound() {
  useCategorySeo("Beroep niet gevonden — WerkBijOns", "Deze vakrichting is niet gevonden. Bekijk de volledige vakgids van WerkBijOns.", canonicalFor(indexPath));
  return <div className="category-journey category-journey__not-found">
    <div className="category-journey__wrap"><p className="category-journey__eyebrow">VAKGIDS / NIET GEVONDEN</p><h1>Deze vakrichting is niet gevonden.</h1><p>Bekijk de vakgebieden en kies een beroep uit de Nederlandse vakgids.</p><a className="category-journey__all-link" href={indexPath}>Naar alle vakgebieden <ArrowRight size={16} /></a></div>
  </div>;
}