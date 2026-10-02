import { useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { Link } from "wouter";
import { CategoryIcon } from "@/lib/categoryIcons";
import type { CountryCategory, CountryLocale } from "@/lib/country-catalogue";

type CategoryLinkData = {
  category: CountryCategory;
  href: string;
  shortDescription?: string;
  children: { id: number; name: string; href: string; shortDescription?: string }[];
};

const browserCopy: Record<CountryLocale, { title: string; intro: string; search: string; clear: string; index: string; parents: string; children: string; showChildren?: string; results: string; noResults: string }> = {
  si: { title: "Raziščite storitve", intro: "Izberite področje in odkrijte lokalno poimenovane storitve.", search: "Poiščite storitev", clear: "Počisti iskanje", index: "Vse kategorije", parents: "področij", children: "podpodročij", showChildren: "Prikaži podpodročja", results: "rezultatov", noResults: "Ni kategorij, ki bi ustrezale iskanju." },
  hr: { title: "Istražite usluge", intro: "Odaberite područje i otkrijte lokalno imenovane usluge.", search: "Pretražite usluge", clear: "Obriši pretragu", index: "Sve kategorije", parents: "područja", children: "podpodručja", showChildren: "Prikaži sva podpodručja", results: "rezultata", noResults: "Nema kategorija koje odgovaraju pretrazi." },
  ba: { title: "Istražite usluge", intro: "Odaberite područje i otkrijte lokalno imenovane usluge.", search: "Pretražite usluge", clear: "Obriši pretragu", index: "Sve kategorije", parents: "područja", children: "podpodručja", showChildren: "Prikaži sva podpodručja", results: "rezultata", noResults: "Nema kategorija koje odgovaraju pretrazi." },
  me: { title: "Istražite usluge", intro: "Odaberite područje i otkrijte lokalno imenovane usluge.", search: "Pretražite usluge", clear: "Očisti pretragu", index: "Sve kategorije", parents: "područja", children: "podpodručja", showChildren: "Prikaži sva podpodručja", results: "rezultata", noResults: "Nema kategorija koje odgovaraju pretrazi." },
  mk: { title: "Истражете ги услугите", intro: "Изберете област и откријте локално именувани услуги.", search: "Пребарајте услуги", clear: "Исчисти пребарување", index: "Сите категории", parents: "области", children: "подобласти", showChildren: "Прикажи ги подобластите", results: "резултати", noResults: "Нема категории што одговараат на пребарувањето." },
  "rs-lat": { title: "Istražite usluge", intro: "Izaberite oblast i otkrijte lokalno imenovane usluge.", search: "Pretražite usluge", clear: "Obriši pretragu", index: "Sve kategorije", parents: "oblasti", children: "podoblasti", showChildren: "Prikaži sve podoblasti", results: "rezultata", noResults: "Nema kategorija koje odgovaraju pretrazi." },
  "rs-cyr": { title: "Истражите услуге", intro: "Изаберите област и откријте локално именоване услуге.", search: "Претражите услуге", clear: "Обриши претрагу", index: "Све категорије", parents: "области", children: "подобласти", results: "резултата", noResults: "Нема категорија које одговарају претрази." },
};

export function CountryHomeCategoryBrowser({
  locale,
  groups,
  categories,
  indexHref,
}: {
  locale: CountryLocale;
  groups: string[];
  categories: CategoryLinkData[];
  indexHref: string;
}) {
  const [activeGroup, setActiveGroup] = useState<CountryCategory["group"]>("haz");
  const [query, setQuery] = useState("");
  const copy = browserCopy[locale];
  const groupKeys: CountryCategory["group"][] = ["haz", "auto", "egyeb"];
  const groupRows = useMemo(() => groupKeys.map((key) => categories.filter(({ category }) => category.group === key)), [categories]);
  const needle = query.trim().toLowerCase();
  const visible = categories.filter(({ category, children, shortDescription }) =>
    category.group === activeGroup &&
    (!needle || category.names[locale].toLowerCase().includes(needle) || shortDescription?.toLowerCase().includes(needle) ||
      children.some((child) => child.name.toLowerCase().includes(needle) || child.shortDescription?.toLowerCase().includes(needle))),
  );

  return (
    <section className="country-home-category-browser" aria-labelledby="country-home-category-title">
      <header className="country-home-category-browser__header">
        <div>
          <span className="country-home-kicker">{copy.parents} · {categories.length}</span>
          <h2 id="country-home-category-title">{copy.title}</h2>
          <p>{copy.intro}</p>
        </div>
        <Link href={indexHref} className="country-home-category-browser__index">{copy.index}<ArrowUpRight size={16} aria-hidden="true"/></Link>
      </header>
      <label className="country-home-category-browser__search">
        <Search size={18} aria-hidden="true"/>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.search} aria-label={copy.search} data-testid="input-home-category-search"/>
        {query && <button type="button" onClick={() => setQuery("")} aria-label={copy.clear} data-testid="button-clear-home-category-search"><X size={16}/></button>}
      </label>
      <div className="country-home-category-browser__tabs" role="tablist" aria-label={copy.title}>
        {groupKeys.map((key, index) => (
          <button key={key} type="button" role="tab" aria-selected={activeGroup === key} aria-controls="country-home-category-grid" onClick={() => setActiveGroup(key)} data-testid={`tab-home-category-${key}`}>
            <span>{groups[index]}</span><small>{groupRows[index].length}</small>
          </button>
        ))}
      </div>
      {needle && <p className="country-home-category-browser__count" role="status">{visible.length} {copy.results}</p>}
      {visible.length > 0 ? (
        <div className="country-home-category-browser__grid" id="country-home-category-grid" role="tabpanel">
          {visible.map(({ category, href, children, shortDescription }) => {
            const matchingChild = needle && children.some((child) =>
              child.name.toLowerCase().includes(needle) || child.shortDescription?.toLowerCase().includes(needle));
            return (
              <article className="country-home-category-card" key={category.id} data-testid={`card-home-category-${category.id}`}>
                <div className="country-home-category-card__top">
                  <span className="country-home-category-card__icon"><CategoryIcon id={category.id} size={32} stroke="#13244a" strokeWidth={1.6}/></span>
                  <Link className="country-home-category-card__title" href={href}>{category.names[locale]}<ArrowUpRight size={15} aria-hidden="true"/></Link>
                  <span className="country-home-category-card__meta">{children.length} {copy.children}</span>
                </div>
                {shortDescription && <p className="country-home-category-card__description">{shortDescription}</p>}
                {children.length > 0 && <details className="country-home-category-card__details" open={Boolean(matchingChild)} data-testid={`details-home-category-${category.id}`}>
                  <summary>{copy.showChildren ?? (locale === "rs-cyr" ? "Прикажи све подобласти" : "Prikaži podpodručja")}</summary>
                  <div className="country-home-category-card__children" aria-label={category.names[locale]}>
                    {children.map((child) => <Link href={child.href} key={child.id}><span>{child.name}</span>{child.shortDescription && <span className="country-home-category-card__child-description">{child.shortDescription}</span>}</Link>)}
                  </div>
                </details>}
              </article>
            );
          })}
        </div>
      ) : <p className="country-home-category-browser__empty" role="status">{copy.noResults}</p>}
    </section>
  );
}