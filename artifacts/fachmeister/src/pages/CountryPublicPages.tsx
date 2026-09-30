import { useMemo, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, BriefcaseBusiness, ChevronRight, CircleAlert, Compass, Hammer, MapPin, Search, ShieldCheck, Users, Wrench } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { childCategories, parentCategories } from "@/data/country-taxonomy";
import { countryPath, normalizeCountrySection, type PublicCountry } from "@/lib/country-routes";

type Country = PublicCountry;
type ParentCategory = (typeof parentCategories)[number];
type ChildCategory = (typeof childCategories)[number];
type DisplayParent = ParentCategory & { label: string };
type DisplayChild = ChildCategory & { label: string };
type CategoryGroup = { id: string; label: string; items: DisplayParent[] };

const parents = parentCategories;
const children = childCategories;

function assertCatalogueIntegrity() {
  if (parents.length !== 142 || children.length !== 103) {
    throw new Error(`Country catalogue expected 142 parent and 103 child categories; found ${parents.length}/${children.length}`);
  }
  const parentSlugs = new Set(parents.map(item => item.slug));
  const parentIds = new Set(parents.map(item => item.id));
  if (parentSlugs.size !== parents.length) throw new Error("Country catalogue has duplicate parent slugs");
  if (parentIds.size !== parents.length) throw new Error("Country catalogue has duplicate parent IDs");
  if (new Set(children.map(item => item.slug)).size !== children.length) throw new Error("Country catalogue has duplicate child slugs");
  if (new Set(children.map(item => item.id)).size !== children.length) throw new Error("Country catalogue has duplicate child IDs");
  if (children.some(item => !parentIds.has(item.parentId))) throw new Error("Country catalogue child references an unknown parent ID");
  if ([...parents, ...children].some(item => !item.de || !item.at || !item.slug)) throw new Error("Country catalogue contains an empty market label or slug");
}

assertCatalogueIntegrity();

function buildGroups(country: Country): CategoryGroup[] {
  return [{
    id: "catalogue",
    label: "Gewerke im Katalog",
    items: parents.map(item => ({ ...item, label: item[country] })),
  }];
}

function localizedSlug(label: string, id: number) {
  const readable = label
    .toLocaleLowerCase("de")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${readable || "gewerk"}--${id}`;
}

function parentPathSlug(item: ParentCategory, country: Country) {
  return localizedSlug(item[country], item.id);
}

function childPathSlug(item: ChildCategory, country: Country) {
  return localizedSlug(item[country], item.id);
}

const COPY = {
  at: {
    country: "Österreich", countryCode: "AT", heading: "Gute Arbeit beginnt mit dem richtigen Fachbetrieb.",
    intro: "Fachmeister bringt Auftraggeber und Fachkräfte in Österreich zusammen. Die öffentliche Plattform wird derzeit vorbereitet.",
    search: "Fachbetrieb suchen", categories: "Gewerke entdecken", jobs: "Aufträge & Jobs", workers: "Arbeitssuchende",
    homeLine: "Von Wien bis Vorarlberg – Gewerke und Informationen für Österreich.",
    unavailable: "Noch keine veröffentlichten Einträge", detail: "Profil- und Inseratsdaten werden erst angezeigt, wenn sie geprüft und für Österreich freigegeben sind.",
    regional: "Bundesland oder Ort", submit: "Suchen", info: "So funktioniert Fachmeister", ads: "Werbung & Informationen",
    about: "Über Fachmeister", legal: "Rechtliches", categoriesIntro: "Der veröffentlichte österreichische Katalog umfasst Gewerke und Unterkategorien. Ausführliche Beschreibungen sind derzeit nicht veröffentlicht.",
    jobsIntro: "Öffentliche Aufträge und Jobangebote für Österreich. Neue Inserate sind derzeit noch nicht freigeschaltet.",
    workerIntro: "Hier erscheinen künftig veröffentlichte Gesuche. Bis zur Freigabe werden keine Profile angezeigt.",
    registerNote: "Registrierung und öffentliche Einreichungen sind derzeit nicht verfügbar.",
    prices: "Informationen zu Werbemöglichkeiten und Preisen erhalten Sie nach dem Start der österreichischen Plattform.",
    contact: "Kontaktieren Sie uns für allgemeine Fragen zur Plattform.",
    button: "Österreich entdecken", locale: "de-AT",
  },
  de: {
    country: "Deutschland", countryCode: "DE", heading: "Finden Sie den passenden Fachbetrieb für Ihr Vorhaben.",
    intro: "Fachmeister verbindet Auftraggeber und Fachkräfte in Deutschland. Die öffentliche Plattform wird derzeit vorbereitet.",
    search: "Fachbetrieb finden", categories: "Gewerke entdecken", jobs: "Aufträge & Stellen", workers: "Arbeitssuchende",
    homeLine: "Von Hamburg bis München – Gewerke und Informationen für Deutschland.",
    unavailable: "Derzeit keine veröffentlichten Einträge", detail: "Profil- und Inseratsdaten werden erst angezeigt, wenn sie geprüft und für Deutschland freigegeben sind.",
    regional: "Bundesland oder Ort", submit: "Suchen", info: "So funktioniert Fachmeister", ads: "Werbung & Informationen",
    about: "Über Fachmeister", legal: "Rechtliches", categoriesIntro: "Der veröffentlichte deutsche Katalog umfasst Gewerke und Unterkategorien. Ausführliche Beschreibungen sind derzeit nicht veröffentlicht.",
    jobsIntro: "Öffentliche Aufträge und Stellenangebote für Deutschland. Neue Inserate sind derzeit noch nicht freigeschaltet.",
    workerIntro: "Hier erscheinen künftig veröffentlichte Gesuche. Bis zur Freigabe werden keine Profile angezeigt.",
    registerNote: "Registrierung und öffentliche Einreichungen sind derzeit nicht verfügbar.",
    prices: "Informationen zu Werbemöglichkeiten und Preisen erhalten Sie nach dem Start der deutschen Plattform.",
    contact: "Kontaktieren Sie uns für allgemeine Fragen zur Plattform.",
    button: "Deutschland entdecken", locale: "de-DE",
  },
} as const;

function scoped(country: Country, path: string) {
  return countryPath(country, path);
}

function NotReady({ title, detail, country }: { title: string; detail: string; country: Country }) {
  return (
    <section className="rounded-2xl border border-[#dce4e8] bg-white px-6 py-9 shadow-[0_12px_35px_rgba(24,43,55,.05)]" role="status" data-testid="status-public-content">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff] text-[#1e3a8a]"><CircleAlert aria-hidden="true" /></span>
        <h2 className="text-xl font-bold text-[#0f1f4a]">{title}</h2>
        <p className="mt-2 leading-7 text-[#64748b]">{detail}</p>
        <Link href={scoped(country, "/categories")} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 font-semibold text-white hover:bg-[#0f1f4a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]" data-testid="link-view-categories">
          Gewerke ansehen <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function CountryPublicPages() {
  const [location, setLocation] = useLocation();
  const country: Country = location.startsWith("/at") ? "at" : "de";
  const text = COPY[country];
  const segments = location.split("?")[0].split("/").filter(Boolean);
  const rawSection = segments[1] ?? "home";
  const section = normalizeCountrySection(rawSection);
  const slug = segments[2] ?? "";
  const subslug = segments[3] ?? "";
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const categories = useMemo(() => buildGroups(country), [country]);
  const category = parents.find(item => item.slug === slug || parentPathSlug(item, country) === slug);
  const categoryLabel = category?.[country] ?? "";
  const categoryGroup = category ? "Gewerk aus dem Länderkatalog" : "";
  const subcategories: DisplayChild[] = category
    ? children.filter(item => item.parentId === category.id).map(item => ({ ...item, label: item[country] }))
    : [];
  const subcategory = category ? subcategories.find(item => item.slug === subslug || childPathSlug(item, country) === subslug) : undefined;
  const canonicalPath = section === "categories" && category
    ? scoped(country, `/categories/${parentPathSlug(category, country)}${subcategory ? `/${childPathSlug(subcategory, country)}` : ""}`)
    : section === "home"
      ? `/${country}`
      : scoped(country, `/${section}${slug ? `/${slug}` : ""}${subslug ? `/${subslug}` : ""}`);
  const title = section === "categories" ? "Gewerke und Kategorien" :
    section === "jobs" ? text.jobs : section === "worker-search" ? text.workers :
    section === "ads" ? text.ads : section === "info" ? text.info :
    section === "legal" ? "Rechtliche Informationen" : "Fachmeister";

  useSeo({
    title: `${title} in ${text.country} | Fachmeister`,
    description: `${title} für ${text.country}. Öffentliche Informationen und vorhandene Gewerke; Einträge erscheinen erst nach redaktioneller Freigabe.`,
    canonical: canonicalPath,
  });

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (region.trim()) params.set("region", region.trim());
    setLocation(`${scoped(country, "/worker-search")}${params.size ? `?${params.toString()}` : ""}`);
  };

  const allCategories = categories.flatMap(group => group.items);
  const filtered = allCategories.filter(item => !query || item.label.toLocaleLowerCase(text.locale).includes(query.toLocaleLowerCase(text.locale)));

  return (
    <main className="min-h-[70vh] bg-[#f8fafc] text-[#0f1f4a]">
      <section className="relative overflow-hidden bg-[#0f1f4a] text-white">
          <div className="absolute inset-0 opacity-20" aria-hidden="true" style={{ backgroundImage: "linear-gradient(120deg,transparent 45%,rgba(251,191,36,.5) 45.2%,transparent 45.6%),radial-gradient(circle at 82% 20%,#fbbf24 0 1px,transparent 2px)", backgroundSize: "auto,28px 28px" }} />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.2fr_.8fr] md:items-center md:py-20">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-[#fbbf24]"><Compass className="h-4 w-4" aria-hidden="true" /> Fachmeister · {text.country}</p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight md:text-6xl">{section === "home" ? text.heading : title}</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-200 md:text-lg">{section === "home" ? text.intro : text.homeLine}</p>
            <form onSubmit={submitSearch} className="mt-8 grid gap-2 rounded-xl bg-white p-2 shadow-xl sm:grid-cols-[1fr_1fr_auto]" role="search" aria-label={`Suche in ${text.country}`}>
              <label className="flex items-center gap-2 px-3">
                <Search className="h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
                <span className="sr-only">{text.search}</span>
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Gewerk oder Tätigkeit" className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#0f1f4a] outline-none placeholder:text-[#94a3b8]" data-testid="input-trade-search" />
              </label>
              <label className="flex items-center gap-2 border-t border-[#e9eeeb] px-3 sm:border-l sm:border-t-0">
                <MapPin className="h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
                <span className="sr-only">{text.regional}</span>
                <input value={region} onChange={e => setRegion(e.target.value)} placeholder={text.regional} className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#0f1f4a] outline-none placeholder:text-[#94a3b8]" data-testid="input-region-search" />
              </label>
              <button className="min-h-11 rounded-lg bg-[#f97316] px-5 text-sm font-bold text-white hover:bg-[#ea580c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]" data-testid="button-search">{text.submit}</button>
            </form>
            <p className="mt-3 text-xs text-slate-300">{text.registerNote}</p>
          </div>
          <div className="hidden md:block">
            <div className="relative mx-auto aspect-square max-w-[330px] rounded-[42%_58%_62%_38%/43%_38%_62%_57%] border border-white/15 bg-[#1e3a8a] p-8 shadow-[inset_0_0_0_14px_rgba(255,255,255,.025)]">
              <div className="flex h-full flex-col justify-between rounded-[42%_58%_62%_38%/43%_38%_62%_57%] border border-[#fbbf24]/35 p-7">
                <Hammer className="h-9 w-9 text-[#fbbf24]" strokeWidth={1.4} aria-hidden="true" />
                <div><span className="text-[11px] uppercase tracking-[.22em] text-[#fbbf24]">Gewerke vor Ort</span><p className="mt-2 text-2xl font-semibold leading-tight">Handwerk.<br />Regional gedacht.</p></div>
                <div className="flex items-center gap-2 text-xs text-slate-200"><ShieldCheck className="h-4 w-4 text-[#fbbf24]" aria-hidden="true" /> Öffentliche Einträge nach Freigabe</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
        <nav aria-label="Länderseitennavigation" className="mb-9 flex flex-wrap gap-2">
          {[
            ["/", text.button], ["/categories", text.categories], ["/jobs", text.jobs],
            ["/worker-search", text.workers], ["/ads", text.ads], ["/info", text.info],
          ].map(([path, label]) => <Link key={path} href={scoped(country, path)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${section === (path === "/" ? "home" : path.slice(1)) ? "border-[#1e3a8a] bg-[#1e3a8a] text-white" : "border-[#dbe3ed] bg-white text-[#334155] hover:border-[#1e3a8a] hover:text-[#1e3a8a]"}`} data-testid={`link-country-${path === "/" ? "home" : path.slice(1)}`}>{label}</Link>)}
          <span className="ml-auto flex items-center gap-1 rounded-full border border-[#dbe3ed] bg-white px-2 py-1 text-xs font-bold" aria-label="Länderauswahl">
            <Link href="/at" aria-current={country === "at" ? "page" : undefined} className={`rounded-full px-2 py-1 ${country === "at" ? "bg-[#eff6ff] text-[#1e3a8a]" : "text-[#64748b] hover:text-[#1e3a8a]"}`} data-testid="link-country-at">AT</Link>
            <Link href="/de" aria-current={country === "de" ? "page" : undefined} className={`rounded-full px-2 py-1 ${country === "de" ? "bg-[#eff6ff] text-[#1e3a8a]" : "text-[#64748b] hover:text-[#1e3a8a]"}`} data-testid="link-country-de">DE</Link>
            <Link href="/" className="rounded-full px-2 py-1 text-[#64748b] hover:text-[#1e3a8a]" data-testid="link-country-chooser">EU</Link>
          </span>
        </nav>

        {section === "home" && <>
          <div className="mb-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Wrench, title: text.categories, description: text.categoriesIntro, href: "/categories" },
              { icon: BriefcaseBusiness, title: text.jobs, description: text.jobsIntro, href: "/jobs" },
              { icon: Users, title: text.workers, description: text.workerIntro, href: "/worker-search" },
            ].map(({ icon: Icon, title: cardTitle, description, href }) => <Link key={href} href={scoped(country, href)} className="group rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-[0_5px_20px_rgba(24,43,55,.035)] hover:-translate-y-0.5 hover:shadow-lg" data-testid={`card-country-${href.slice(1)}`}><Icon className="mb-5 h-5 w-5 text-[#f97316]" aria-hidden="true" /><h2 className="font-bold">{cardTitle}</h2><p className="mt-2 text-sm leading-6 text-[#64748b]">{description}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1e3a8a]">Öffnen <ChevronRight className="h-4 w-4" aria-hidden="true" /></span></Link>)}
          </div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Der Überblick</p><h2 className="mt-1 text-2xl font-semibold">{text.categories}</h2></div><Link href={scoped(country, "/categories")} className="inline-flex items-center gap-2 text-sm font-bold text-[#1e3a8a]">Alle Gewerke <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
          <CategoryGroups groups={categories.map(group => ({ ...group, items: group.items.slice(0, 5) }))} country={country} />
          <div className="mt-10 grid gap-5 rounded-xl bg-[#eff6ff] p-6 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-[#f97316]">Ein transparenter Start</p><h2 className="mt-1 text-xl font-semibold">Noch im Aufbau – ohne erfundene Profile oder Kennzahlen.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#475569]">Kategorien sind zum Stöbern da. Inserate, Profile und Anmeldungen erscheinen erst, wenn sie für diesen Markt geprüft und freigegeben sind.</p></div><Link href={scoped(country, "/info")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#1e3a8a] px-4 text-sm font-bold text-[#1e3a8a] hover:bg-white">Mehr erfahren <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
        </>}

        {section === "categories" && !slug && <section>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Katalog</p>
          <h2 className="mt-2 text-3xl font-semibold">{text.categories}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-[#64748b]">{text.categoriesIntro}</p>
          <p className="mt-3 text-sm font-semibold text-[#1e3a8a]" data-testid="text-taxonomy-count">{parents.length} Gewerke · {children.length} Unterkategorien</p>
          <label className="mt-7 flex max-w-xl items-center gap-3 rounded-lg border border-[#dbe3ed] bg-white px-4">
            <Search className="h-4 w-4 text-[#1e3a8a]" aria-hidden="true" /><span className="sr-only">Gewerk suchen</span>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Gewerk filtern…" className="h-12 flex-1 bg-transparent text-sm outline-none" data-testid="input-filter-categories" />
          </label>
          {query && <p className="mt-3 text-sm text-[#64748b]" role="status">{filtered.length} passende Gewerke</p>}
          <div className="mt-8 space-y-10">{categories.map(group => {
            const items = group.items.filter(item => !query || item.label.toLocaleLowerCase(text.locale).includes(query.toLocaleLowerCase(text.locale)));
            return items.length ? <CategoryGroups key={group.id} groups={[{ ...group, items }]} country={country} /> : null;
          })}</div>
        </section>}

        {section === "categories" && slug && !subslug && category && <section className="max-w-4xl">
          <Link href={scoped(country, "/categories")} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a]"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> Alle Gewerke</Link>
          <div className="rounded-xl border border-[#dfe6e1] bg-white p-6 md:p-9">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-[#f97316]">{categoryGroup}</p>
            <h2 className="mt-2 text-3xl font-semibold">{categoryLabel}</h2>
            <p className="mt-5 max-w-2xl leading-7 text-[#64748b]">Die Bezeichnung stammt aus dem veröffentlichten Länderkatalog. Eine ausführliche Beschreibung ist nicht veröffentlicht; es werden deshalb keine Tätigkeits-, Qualifikations- oder Rechtsbehauptungen ergänzt.</p>
            <div className="mt-8 border-t border-[#e2e8f0] pt-6">
              <h3 className="font-bold">Unterkategorien <span className="text-sm font-medium text-[#64748b]">({subcategories.length})</span></h3>
              {subcategories.length ? <ul className="mt-4 grid gap-2 sm:grid-cols-2">{subcategories.map(item => <li key={item.id}>
                <Link href={scoped(country, `/categories/${parentPathSlug(category, country)}/${childPathSlug(item, country)}`)} className="flex min-h-11 items-center justify-between rounded-lg bg-[#eff6ff] px-4 text-sm font-medium text-[#1e3a8a] hover:bg-[#dbeafe]" data-testid={`link-subcategory-${item.id}`}>{item.label}<ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>
              </li>)}</ul> : <p className="mt-2 text-sm leading-6 text-[#64748b]">Für dieses Gewerk sind im veröffentlichten Katalog keine Unterkategorien gelistet.</p>}
            </div>
            <Link href={scoped(country, `/worker-search?category=${encodeURIComponent(categoryLabel)}`)} className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 font-semibold text-white hover:bg-[#0f1f4a]">Fachkräfte suchen <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </section>}

        {section === "categories" && slug && subslug && category && subcategory && <section className="max-w-4xl">
          <Link href={scoped(country, `/categories/${parentPathSlug(category, country)}`)} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a]"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> {categoryLabel}</Link>
          <div className="rounded-xl border border-[#dfe6e1] bg-white p-6 md:p-9">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-[#f97316]">{categoryGroup}</p>
            <h2 className="mt-2 text-3xl font-semibold">{subcategory.label}</h2>
            <p className="mt-5 max-w-2xl leading-7 text-[#64748b]">Die Bezeichnung stammt aus dem veröffentlichten Länderkatalog. Eine ausführliche Beschreibung ist nicht veröffentlicht; es werden deshalb keine Tätigkeits-, Qualifikations- oder Rechtsbehauptungen ergänzt.</p>
          </div>
        </section>}

        {section === "categories" && slug && (!category || (subslug && !subcategory)) && <div className="max-w-4xl"><NotReady country={country} title="Kategorie nicht gefunden" detail="Diese Bezeichnung ist im veröffentlichten Katalog nicht enthalten." /></div>}
        {section === "jobs" && <div className="grid gap-6 lg:grid-cols-[1fr_280px]"><section><p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Öffentliche Übersicht</p><h2 className="mt-2 text-3xl font-semibold">{text.jobs}</h2><p className="mt-3 max-w-2xl leading-7 text-[#64748b]">{text.jobsIntro}</p><div className="mt-7"><NotReady country={country} title={text.unavailable} detail={text.detail} /></div></section><aside className="h-fit rounded-xl bg-[#eff6ff] p-5"><BriefcaseBusiness className="h-5 w-5 text-[#f97316]" aria-hidden="true" /><h3 className="mt-3 font-bold">Inserate derzeit pausiert</h3><p className="mt-2 text-sm leading-6 text-[#64748b]">{text.registerNote}</p></aside></div>}
        {section === "worker-search" && <section><p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Öffentliche Übersicht</p><h2 className="mt-2 text-3xl font-semibold">{text.workers}</h2><p className="mt-3 max-w-2xl leading-7 text-[#64748b]">{text.workerIntro}</p><div className="mt-7 max-w-4xl"><NotReady country={country} title={text.unavailable} detail={text.detail} /></div></section>}
        {section === "ads" && <section className="max-w-4xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Informationen</p><h2 className="mt-2 text-3xl font-semibold">{text.ads}</h2><div className="mt-6 rounded-xl border border-[#e2e8f0] bg-white p-6 md:p-8"><p className="leading-7 text-[#64748b]">{text.prices}</p><div className="mt-6 rounded-lg bg-[#eff6ff] p-4 text-sm leading-6 text-[#475569]">{text.contact} <Link href={scoped(country, "/info")} className="font-bold text-[#1e3a8a] underline underline-offset-2">Plattforminformationen ansehen</Link>.</div></div></section>}
        {section === "info" && <section className="max-w-4xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Über das Projekt</p><h2 className="mt-2 text-3xl font-semibold">{text.info}</h2><div className="mt-6 space-y-5 rounded-xl border border-[#e2e8f0] bg-white p-6 leading-7 text-[#64748b] md:p-8"><p>{text.intro}</p><p>Die Seiten sind öffentlich lesbar. Kategorien und Links führen durch den vorhandenen Katalog; Einträge, die nicht veröffentlicht sind, werden nicht durch Demo-Inhalte ersetzt.</p><p>{text.registerNote}</p><p>{text.contact}</p><Link href={scoped(country, "/legal")} className="inline-flex items-center gap-2 font-semibold text-[#1e3a8a]">Rechtliche Informationen <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div></section>}
        {section === "legal" && <section className="max-w-4xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Transparenz</p><h2 className="mt-2 text-3xl font-semibold">{text.legal}</h2><div className="mt-6 rounded-xl border border-[#e2e8f0] bg-white p-6 md:p-8"><p className="leading-7 text-[#64748b]">Länderspezifische Rechtstexte für {text.country} werden vor Veröffentlichung redaktionell und rechtlich geprüft. Bitte verwenden Sie bis dahin die zentralen Fachmeister-Rechtshinweise nicht als länderspezifische Rechtsberatung.</p><div className="mt-6 grid gap-2 sm:grid-cols-2">{[["Impressum", "impressum"], ["Datenschutz", "datenschutz"], ["Nutzungsbedingungen", "agb"], ["Cookies", "cookie-richtlinien"]].map(([label, path]) => <Link key={path} href={scoped(country, `/legal/${path}`)} className="flex min-h-11 items-center justify-between rounded-lg bg-[#eff6ff] px-4 text-sm font-semibold text-[#334155] hover:bg-[#dbeafe]">{label}<ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>)}</div></div></section>}
        {!["home", "categories", "jobs", "worker-search", "ads", "info", "legal"].includes(section) && <NotReady country={country} title="Diese Seite wird vorbereitet" detail="Die gewünschte öffentliche Information wurde für diesen Markt noch nicht veröffentlicht." />}
      </div>
    </main>
  );
}

function CategoryGroups({ groups, country }: { groups: CategoryGroup[]; country: Country }) {
  return <div className="grid gap-6 lg:grid-cols-3">{groups.map(group => <section key={group.id} className="rounded-xl border border-[#e2e8f0] bg-white p-5"><h3 className="mb-4 flex items-center gap-2 border-b border-[#e2e8f0] pb-3 font-bold text-[#0f1f4a]"><span className="h-2 w-2 rounded-full bg-[#f97316]" aria-hidden="true" />{group.label}</h3><ul className="space-y-1">{group.items.map(item => <li key={item.id}><Link href={scoped(country, `/categories/${parentPathSlug(item, country)}`)} className="flex min-h-10 items-center justify-between gap-2 rounded-md px-2 text-sm text-[#475569] hover:bg-[#eff6ff] hover:text-[#1e3a8a] focus-visible:outline-2 focus-visible:outline-[#1e3a8a]" data-testid={`link-category-${item.id}`}><span>{item.label}</span><ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94a3b8]" aria-hidden="true" /></Link></li>)}</ul></section>)}</div>;
}