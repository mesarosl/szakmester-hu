import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { CategoryIcon } from "@/lib/categoryIcons";
import type { CountryCategory, CountryLocale } from "@/lib/country-catalogue";

type CategoryLinkData = {
  category: CountryCategory;
  href: string;
  shortDescription?: string;
  children: { id: number; name: string; href: string; shortDescription?: string }[];
};

const browserCopy: Record<CountryLocale, { title: string; intro: string; search: string; clear: string; index: string; parents: string; children: string; showChildren?: string; results: string; noResults: string; showAll: string; showLess: string }> = {
  si: { title: "Raziščite storitve", intro: "Izberite področje in odkrijte lokalno poimenovane storitve.", search: "Poiščite storitev", clear: "Počisti iskanje", index: "Vse kategorije", parents: "področij", children: "podpodročij", showChildren: "Prikaži podpodročja", results: "rezultatov", noResults: "Ni kategorij, ki bi ustrezale iskanju.", showAll:"Prikaži vse", showLess:"Prikaži manj" },
  hr: { title: "Istražite usluge", intro: "Odaberite područje i otkrijte lokalno imenovane usluge.", search: "Pretražite usluge", clear: "Obriši pretragu", index: "Sve kategorije", parents: "područja", children: "podpodručja", showChildren: "Prikaži sva podpodručja", results: "rezultata", noResults: "Nema kategorija koje odgovaraju pretrazi.", showAll:"Prikaži sve", showLess:"Prikaži manje" },
  ba: { title: "Istražite usluge", intro: "Odaberite područje i otkrijte lokalno imenovane usluge.", search: "Pretražite usluge", clear: "Obriši pretragu", index: "Sve kategorije", parents: "područja", children: "podpodručja", showChildren: "Prikaži sva podpodručja", results: "rezultata", noResults: "Nema kategorija koje odgovaraju pretrazi.", showAll:"Prikaži sve", showLess:"Prikaži manje" },
  me: { title: "Istražite usluge", intro: "Odaberite područje i otkrijte lokalno imenovane usluge.", search: "Pretražite usluge", clear: "Očisti pretragu", index: "Sve kategorije", parents: "područja", children: "podpodručja", showChildren: "Prikaži sva podpodručja", results: "rezultata", noResults: "Nema kategorija koje odgovaraju pretrazi.", showAll:"Prikaži sve", showLess:"Prikaži manje" },
  mk: { title: "Истражете ги услугите", intro: "Изберете област и откријте локално именувани услуги.", search: "Пребарајте услуги", clear: "Исчисти пребарување", index: "Сите категории", parents: "области", children: "подобласти", showChildren: "Прикажи ги подобластите", results: "резултати", noResults: "Нема категории што одговараат на пребарувањето.", showAll:"Прикажи сè", showLess:"Прикажи помалку" },
  "rs-lat": { title: "Istražite usluge", intro: "Izaberite oblast i otkrijte lokalno imenovane usluge.", search: "Pretražite usluge", clear: "Obriši pretragu", index: "Sve kategorije", parents: "oblasti", children: "podoblasti", showChildren: "Prikaži sve podoblasti", results: "rezultata", noResults: "Nema kategorija koje odgovaraju pretrazi.", showAll:"Prikaži sve", showLess:"Prikaži manje" },
  "rs-cyr": { title: "Истражите услуге", intro: "Изаберите област и откријте локално именоване услуге.", search: "Претражите услуге", clear: "Обриши претрагу", index: "Све категорије", parents: "области", children: "подобласти", results: "резултата", noResults: "Нема категорија које одговарају претрази.", showAll:"Прикажи све", showLess:"Прикажи мање" },
};

export function CountryHomeCategoryBrowser({
  locale,
  groups,
  categories,
  indexHref,
  mastersHref,
  selectedRegion,
}: {
  locale: CountryLocale;
  groups: string[];
  categories: CategoryLinkData[];
  indexHref: string;
  mastersHref: string;
  selectedRegion: string | null;
}) {
  const [activeGroup, setActiveGroup] = useState<CountryCategory["group"]>("haz");
  const [showAll, setShowAll] = useState(false);
  const copy = browserCopy[locale];
  const groupKeys: CountryCategory["group"][] = ["haz", "auto", "egyeb"];
  const groupRows = useMemo(() => groupKeys.map((key) => categories.filter(({ category }) => category.group === key)), [categories]);
  const visible = categories.filter(({ category }) => category.group === activeGroup);
  const shown = showAll ? visible : visible.slice(0, 8);

  return (
    <section className="country-home-category-browser" aria-labelledby="country-home-category-title" data-compact-native="true">
      <header className="country-home-category-browser__header">
        <div>
          <span className="country-home-kicker">{copy.parents} · {categories.length}</span>
          <h2 id="country-home-category-title">{copy.title}</h2>
        </div>
        <Link href={indexHref} className="country-home-category-browser__index">{copy.index}<ArrowUpRight size={16} aria-hidden="true"/></Link>
      </header>
      <div className="country-home-category-browser__tabs" role="tablist" aria-label={copy.title}>
        {groupKeys.map((key, index) => (
          <button key={key} type="button" role="tab" aria-selected={activeGroup === key} aria-controls="country-home-category-grid" onClick={() => { setActiveGroup(key); setShowAll(false); }} data-testid={`tab-home-category-${key}`}>
            <span>{groups[index]}</span><small>{groupRows[index].length}</small>
          </button>
        ))}
      </div>
      {visible.length > 0 ? (
        <div className="country-home-category-browser__grid" id="country-home-category-grid" role="tabpanel">
          {shown.map(({ category }) => {
            const search = new URL(mastersHref, "https://mojmajstor.invalid");
            search.searchParams.set("category", String(category.id));
            if (selectedRegion) search.searchParams.set("region", selectedRegion);
            return (
              <article className="country-home-category-card" key={category.id} data-testid={`card-home-category-${category.id}`}>
                <div className="country-home-category-card__top">
                  <span className="country-home-category-card__icon"><CategoryIcon id={category.id} size={32} stroke="#13244a" strokeWidth={1.6}/></span>
                  <Link className="country-home-category-card__title" href={`${search.pathname}${search.search}${search.hash}`} data-nmf-category={category.id}>{category.names[locale]}<ArrowUpRight size={15} aria-hidden="true"/></Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : <p className="country-home-category-browser__empty" role="status">{copy.noResults}</p>}
      {visible.length > 8 && <button type="button" data-compact-show-all aria-expanded={showAll} className="country-home-category-browser__show-all" onClick={() => setShowAll((value) => !value)}>{showAll ? copy.showLess : copy.showAll}</button>}
    </section>
  );
}