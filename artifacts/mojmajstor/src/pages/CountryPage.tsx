import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Check, ChevronDown, Globe2, Menu, Search, Wrench, X } from "lucide-react";
import NotFound from "@/pages/not-found";
import { COUNTRY_CATEGORIES, type CountryCategory, type CountryLocale } from "@/lib/country-catalogue";

type CountryCode = "si" | "hr" | "rs" | "ba" | "me" | "mk";
type Locale = CountryLocale;
type Category = CountryCategory & { image?: string };
const imageByCategoryId: Record<number, string> = {
  1: "prof-villanyszerelo.png",
  3: "prof-festo.png",
  4: "prof-komuves.png",
  15: "prof-autojavito.png",
  33: "prof-gumi.png",
  831: "prof-acs.png",
  906: "prof-csempezo.png",
  935: "prof-kertesz.png",
  1050: "prof-vizszerelo.png",
};
const assetUrl = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
const countryHeroImage = assetUrl("images/hero-collage.jpg");
const countryHeroFallback = assetUrl("images/hero-1-1408.webp");
const categoryRows: Category[] = COUNTRY_CATEGORIES.map((category) => ({
  ...category,
  image: imageByCategoryId[category.id] ? assetUrl(`images/${imageByCategoryId[category.id]}`) : undefined,
}));

const copy: Record<Locale, {country:string; slogan:string; nav:string[]; groups:string[]; title:string; intro:string; browse:string; notice:string; noticeDetail:string; inactive:string; learn:string; search:string; explore:string; family:string; switch:string; footer:string; homeLead:string; homeSub:string; categoryIntro:string}> = {
si:{country:"Slovenija",slogan:"Poiščite mojstra za svoj dom",nav:["Domov","Kategorije","Mojstri","Oglasi za delo","Iščem delo","Nasveti","O nas","Kontakt"],groups:["Dom in vrt","Vozila","Ostale storitve"],title:"Mojstri, ki jih iščete.",intro:"Preglejte področja storitev in spoznajte MojMajstor v Sloveniji.",browse:"Raziščite storitve",notice:"Slovenska platforma je v pripravi",noticeDetail:"Javni profili, oglasi in oddaja povpraševanj še niso na voljo. To je informativni predogled.",inactive:"Še ni na voljo",learn:"Informacije",search:"Iščite storitev",explore:"Vse kategorije",family:"Javne storitve",switch:"Jezik",footer:"Informativna različica · funkcije še niso aktivirane",homeLead:"Poiščite pravega mojstra za naslednji korak.",homeSub:"Kategorije storitev so na voljo za ogled. Profili in oddaje se bodo odprli po lokalnem zagonu.",categoryIntro:"Prebrskajte pregled storitev. Podrobni opisi in prijave bodo dodani po uredniškem pregledu."},
hr:{country:"Hrvatska",slogan:"Pronađite majstora za svoj dom",nav:["Početna","Kategorije","Majstori","Burza rada","Tražim posao","Savjeti","O nama","Kontakt"],groups:["Dom i vrt","Vozila","Ostale usluge"],title:"Pronađite majstora.",intro:"Pregledajte usluge i upoznajte MojMajstor u Hrvatskoj.",browse:"Istražite usluge",notice:"Hrvatska platforma je u pripremi",noticeDetail:"Javni profili, oglasi i slanje upita još nisu dostupni. Ovo je informativni pregled.",inactive:"Još nije dostupno",learn:"Informacije",search:"Pretražite uslugu",explore:"Sve kategorije",family:"Javne usluge",switch:"Pismo",footer:"Informativna verzija · funkcije još nisu aktivirane",homeLead:"Pouzdan pregled usluga za vaš sljedeći projekt.",homeSub:"Kategorije možete pregledavati. Profili i slanje upita bit će dostupni nakon lokalnog pokretanja.",categoryIntro:"Pregledajte područja usluga. Detaljni opisi i prijave čekaju urednički pregled."},
ba:{country:"Bosna i Hercegovina",slogan:"Pronađite majstora za svoj dom",nav:["Početna","Kategorije","Majstori","Oglasi za posao","Tražim posao","Savjeti","O nama","Kontakt"],groups:["Kuća i stan","Vozila","Ostale usluge"],title:"Pronađite pravog majstora.",intro:"Pregledajte usluge i upoznajte MojMajstor u Bosni i Hercegovini.",browse:"Istražite usluge",notice:"Platforma za Bosnu i Hercegovinu je u pripremi",noticeDetail:"Javni profili, oglasi i slanje upita još nisu dostupni. Ovo je informativni pregled.",inactive:"Još nije dostupno",learn:"Informacije",search:"Pretražite uslugu",explore:"Sve kategorije",family:"Javne usluge",switch:"Jezik",footer:"Informativna verzija · funkcije još nisu aktivirane",homeLead:"Pregled usluga za dom, vozila i svakodnevne potrebe.",homeSub:"Kategorije možete pregledavati. Profili i slanje upita bit će dostupni nakon lokalnog pokretanja.",categoryIntro:"Pregledajte područja usluga. Detaljni opisi i prijave čekaju urednički pregled."},
me:{country:"Crna Gora",slogan:"Pronađite majstora za svoj dom",nav:["Početna","Kategorije","Majstori","Oglasi za posao","Tražim posao","Savjeti","O nama","Kontakt"],groups:["Kuća i dom","Vozila","Ostale usluge"],title:"Pronađite majstora.",intro:"Pregledajte usluge MojMajstor u Crnoj Gori.",browse:"Istražite usluge",notice:"Platforma za Crnu Goru je u pripremi",noticeDetail:"Javni profili, oglasi i slanje upita još nisu dostupni. Ovo je informativni pregled.",inactive:"Još nije dostupno",learn:"Informacije",search:"Pretražite uslugu",explore:"Sve kategorije",family:"Javne usluge",switch:"Jezik",footer:"Informativna verzija · funkcije još nisu aktivirane",homeLead:"Upoznajte usluge za svoj dom i svakodnevne potrebe.",homeSub:"Kategorije možete pregledavati. Profili i slanje upita bit će dostupni nakon lokalnog pokretanja.",categoryIntro:"Pregledajte područja usluga. Detaljni opisi i prijave čekaju urednički pregled."},
mk:{country:"Македонија",slogan:"Најдете мајстор за вашиот дом",nav:["Почетна","Категории","Мајстори","Огласи за работа","Барам работа","Совети","За нас","Контакт"],groups:["Дом и градина","Возила","Други услуги"],title:"Најдете го вистинскиот мајстор.",intro:"Прегледајте услуги на MojMajstor во Македонија.",browse:"Истражете услуги",notice:"Платформата за Македонија се подготвува",noticeDetail:"Јавните профили, огласите и барањата сè уште не се достапни. Ова е информативен преглед.",inactive:"Сè уште не е достапно",learn:"Информации",search:"Пребарајте услуга",explore:"Сите категории",family:"Јавни услуги",switch:"Јазик",footer:"Информативна верзија · функциите сè уште не се активирани",homeLead:"Преглед на услуги за вашиот дом и секојдневие.",homeSub:"Категориите се достапни за разгледување. Профилите и барањата ќе се отворат по локалното пуштање.",categoryIntro:"Разгледајте ги услугите. Деталните описи и пријавите чекаат уредничка проверка."},
"rs-lat":{country:"Srbija",slogan:"Pronađite majstora za svoj dom",nav:["Početna","Kategorije","Majstori","Oglasi za posao","Tražim posao","Saveti","O nama","Kontakt"],groups:["Kuća i dom","Vozila","Ostale usluge"],title:"Pronađite majstora.",intro:"Pregledajte usluge i upoznajte MojMajstor u Srbiji.",browse:"Istražite usluge",notice:"Platforma za Srbiju je u pripremi",noticeDetail:"Javni profili, oglasi i slanje upita još nisu dostupni. Ovo je informativni pregled.",inactive:"Još nije dostupno",learn:"Informacije",search:"Pretražite uslugu",explore:"Sve kategorije",family:"Javne usluge",switch:"Pismo",footer:"Informativna verzija · funkcije još nisu aktivirane",homeLead:"Pronađite uslugu za svoj dom, vozilo ili svakodnevne potrebe.",homeSub:"Kategorije možete pregledavati. Profili i slanje upita biće dostupni nakon lokalnog pokretanja.",categoryIntro:"Pregledajte područja usluga. Detaljni opisi i prijave čekaju uredničku proveru."},
"rs-cyr":{country:"Србија",slogan:"Пронађите мајстора за свој дом",nav:["Почетна","Категорије","Мајстори","Огласи за посао","Тражим посао","Савети","О нама","Контакт"],groups:["Кућа и дом","Возила","Остале услуге"],title:"Пронађите мајстора.",intro:"Прегледајте услуге и упознајте MojMajstor у Србији.",browse:"Истражите услуге",notice:"Платформа за Србију је у припреми",noticeDetail:"Јавни профили, огласи и слање упита још нису доступни. Ово је информативни преглед.",inactive:"Још није доступно",learn:"Информације",search:"Претражите услугу",explore:"Све категорије",family:"Јавне услуге",switch:"Писмо",footer:"Информативна верзија · функције још нису активиране",homeLead:"Пронађите услугу за свој дом, возило или свакодневне потребе.",homeSub:"Категорије можете прегледати. Профили и слање упита биће доступни након локалног покретања.",categoryIntro:"Прегледајте области услуга. Детаљни описи и пријаве чекају уредничку проверу."}
};
const countries: Record<string, CountryCode> = { slovenija:"si",si:"si", hr:"hr",hrvatska:"hr", srbija:"rs",rs:"rs", bosna:"ba",ba:"ba", bosnaihercegovina:"ba", crnagora:"me",me:"me", makedonija:"mk",mk:"mk" };
const countrySlugs: Record<CountryCode,string> = {si:"slovenija",hr:"hrvatska",rs:"srbija",ba:"bosna",me:"crna-gora",mk:"makedonija"};
function getLocale(code:CountryCode, latin:boolean):Locale { return code==="rs" ? (latin?"rs-lat":"rs-cyr") : code==="si"?"si":code==="hr"?"hr":code==="ba"?"ba":code==="me"?"me":"mk"; }
type SectionKey = "categories" | "masters" | "jobs" | "seeking" | "tips" | "about" | "contact" | "pricing" | "login" | "register" | "post";
const sectionPaths: Record<CountryCode, Record<SectionKey, string>> = {
  si: {categories:"kategorije",masters:"mojstri",jobs:"prosta-delovna-mesta",seeking:"iscem-delo",tips:"nasveti",about:"o-nas",contact:"kontakt",pricing:"cenik",login:"prijava",register:"registracija",post:"objavi-oglas"},
  hr: {categories:"zanati",masters:"majstori",jobs:"burza-rada",seeking:"trazim-posao",tips:"savjeti",about:"o-nama",contact:"kontakt",pricing:"cjenik",login:"prijava",register:"registracija",post:"objavi-oglas"},
  rs: {categories:"kategorije",masters:"majstori",jobs:"oglasi-za-posao",seeking:"trazim-posao",tips:"saveti",about:"o-nama",contact:"kontakt",pricing:"cenovnik",login:"prijava",register:"registracija",post:"objavi-oglas"},
  ba: {categories:"zanati",masters:"majstori",jobs:"burza-rada",seeking:"trazim-posao",tips:"savjeti",about:"o-nama",contact:"kontakt",pricing:"cjenik",login:"prijava",register:"registracija",post:"objavi-oglas"},
  me: {categories:"zanati",masters:"majstori",jobs:"burza-rada",seeking:"trazim-posao",tips:"savjeti",about:"o-nama",contact:"kontakt",pricing:"cjenik",login:"prijava",register:"registracija",post:"objavi-oglas"},
  mk: {categories:"zanati",masters:"majstori",jobs:"burza-rada",seeking:"trazim-posao",tips:"savjeti",about:"o-nama",contact:"kontakt",pricing:"cenovnik",login:"prijava",register:"registracija",post:"objavi-oglas"},
};
function resolveSection(code:CountryCode, section:string):SectionKey | null {
  const aliases:Record<string,SectionKey> = {
    zanati:"categories",kategorije:"categories",mojstri:"masters",majstori:"masters",
    "burza-rada":"jobs","prosta-delovna-mesta":"jobs","oglasi-za-posao":"jobs",
    "trazim-posao":"seeking","iscem-delo":"seeking",savjeti:"tips",saveti:"tips",nasveti:"tips",
    "o-nama":"about","o-nas":"about",kontakt:"contact",prijava:"login",registracija:"register",
    "objavi-oglas":"post",cjenik:"pricing",cenik:"pricing",cenovnik:"pricing",
  };
  const localized = Object.entries(sectionPaths[code]).find(([, path]) => path === section)?.[0] as SectionKey | undefined;
  return localized ?? aliases[section] ?? null;
}
const cyrillicToLatin: Record<string,string> = {
  а:"a",б:"b",в:"v",г:"g",д:"d",ђ:"dj",е:"e",ж:"z",з:"z",и:"i",ј:"j",к:"k",л:"l",љ:"lj",
  м:"m",н:"n",њ:"nj",о:"o",п:"p",р:"r",с:"s",т:"t",ћ:"c",у:"u",ф:"f",х:"h",ц:"c",ч:"c",џ:"dz",ш:"s",
  ѓ:"gj",ѕ:"dz",ќ:"kj",
};
function urlSlug(value:string) {
  return [...value.toLocaleLowerCase()].map(char=>cyrillicToLatin[char]??char)
    .join("").replace(/đ/g,"d").replace(/æ/g,"ae").normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
type SlugRecord = {id:number;slug:string;names:Record<Locale,string>};
function localRouteSlug(item:SlugRecord, siblings:SlugRecord[], locale:Locale) {
  const candidate=urlSlug(item.names[locale]) || "usluga";
  const collision=siblings.some(other=>other.slug===candidate || (other.id!==item.id && urlSlug(other.names[locale])===candidate));
  return collision ? `${candidate}-${item.id}` : candidate;
}
const localeCountry:Record<Locale,CountryCode> = {si:"si",hr:"hr",ba:"ba","rs-lat":"rs","rs-cyr":"rs",me:"me",mk:"mk"};
function categorySection(locale:Locale) { return sectionPaths[localeCountry[locale]].categories; }
function categoryHref(base:string, locale:Locale, category:Category) {
  return `${base}/${categorySection(locale)}/${localRouteSlug(category,categoryRows,locale)}`;
}
function childHref(base:string, parent:Category, child:Category["children"][number], locale:Locale) {
  return `${base}/${categorySection(locale)}/${localRouteSlug(parent,categoryRows,locale)}/${localRouteSlug(child,parent.children,locale)}`;
}
function readSerbianScriptChoice() {
  if (typeof window === "undefined") return true;
  const urlChoice = new URLSearchParams(window.location.search).get("script");
  if (urlChoice === "cyr") return false;
  if (urlChoice === "lat") return true;
  try { return window.localStorage.getItem("mojmajstor:serbian-script") !== "cyr"; } catch { return true; }
}
function CountryMark({ title }: { title:string }) {
  return <Link href="/" className="country-brand" aria-label={`MojMajstor — ${title}`}><span className="brand-script">moj</span><span className="brand-word">MAJSTOR</span><span className="brand-domain">.eu</span></Link>;
}

export function CountryPage({ params }: { params?: { country?:string; section?:string; slug?:string; subslug?:string } }) {
  const [location, setLocation] = useLocation();
  const [menuOpen,setMenuOpen] = useState(false);
  const [query,setQuery] = useState("");
  const [latin,setLatin] = useState(readSerbianScriptChoice);
  const path = location.split("?")[0].replace(/\/$/,"");
  const pieces = path.split("/").filter(Boolean);
  const key = (params?.country || pieces[0] || "").toLowerCase().replace(/[^a-z]/g,"");
  const code = countries[key] || "hr";
  const base = `/${countrySlugs[code]}`;
  const section = params?.section || pieces[1] || "";
  const slug = params?.slug || pieces[2] || "";
  const subslug = params?.subslug || pieces[3] || "";
  const locale = getLocale(code,latin);
  const routeSection = resolveSection(code, section);
  const text = copy[locale];
  const navPaths = [
    base,
    `${base}/${sectionPaths[code].categories}`,
    `${base}/${sectionPaths[code].masters}`,
    `${base}/${sectionPaths[code].jobs}`,
    `${base}/${sectionPaths[code].seeking}`,
    `${base}/${sectionPaths[code].tips}`,
    `${base}/${sectionPaths[code].about}`,
    `${base}/${sectionPaths[code].contact}`,
  ];
  const chosenCategory = categoryRows.find(row => row.slug===slug || localRouteSlug(row,categoryRows,locale)===slug);
  const chosenSubcategory = chosenCategory?.children.find(child=>child.slug===subslug || localRouteSlug(child,chosenCategory.children,locale)===subslug);
  const filtered = useMemo(()=>categoryRows.filter(row=>row.names[locale].toLocaleLowerCase().includes(query.toLocaleLowerCase())),[query,locale]);
  useEffect(() => {
    const requestedScript = typeof window === "undefined"
      ? new URLSearchParams(location.split("?")[1] || "").get("script")
      : new URLSearchParams(window.location.search).get("script");
    if (requestedScript === "cyr" || requestedScript === "lat") {
      setLatin(requestedScript === "lat");
      if (typeof window !== "undefined") {
        try { window.localStorage.setItem("mojmajstor:serbian-script", requestedScript); } catch { /* Storage may be unavailable in private contexts. */ }
      }
    }
  }, [location]);
  if (!countries[key]) return <NotFound />;
  const isCategories = routeSection==="categories";
  const isUnavailable = ["masters","jobs","seeking","login","register","post"].includes(routeSection || "");
  const isInfo = ["tips","contact","about","pricing"].includes(routeSection || "");
  const unavailableTitle = routeSection==="masters" ? text.nav[2] : routeSection==="jobs" ? text.nav[3] : routeSection==="seeking" ? text.nav[4] : routeSection==="post" ? (locale==="si"?"Oddaj oglas":locale==="mk"?"Објави оглас":locale==="rs-cyr"?"Објави оглас":"Objavi oglas") : routeSection==="login" ? (locale==="si"?"Prijava":locale==="mk"?"Најава":locale==="rs-cyr"?"Пријава":"Prijava") : routeSection==="register" ? (locale==="si"?"Registracija":locale==="mk"?"Регистрација":locale==="rs-cyr"?"Регистрација":"Registracija") : text.notice;
  const infoTitle = routeSection==="tips" ? text.nav[5] : routeSection==="about" ? text.nav[6] : routeSection==="contact" ? text.nav[7] : routeSection==="pricing" ? (locale==="si"?"Cenik":locale==="mk"?"Ценовник":locale==="rs-cyr"?"Ценовник":"Cjenik") : text.notice;
  if (section && !isCategories && !isUnavailable && !isInfo) return <NotFound />;
  const toggleSerbianScript = () => {
    const nextLatin = !latin;
    setLatin(nextLatin);
    try { window.localStorage.setItem("mojmajstor:serbian-script", nextLatin ? "lat" : "cyr"); } catch { /* Storage may be unavailable in private contexts. */ }
    let [pathname, search = ""] = location.split("?");
    if (code === "rs" && isCategories && chosenCategory) {
      const nextLocale = getLocale("rs", nextLatin);
      pathname = `${base}/${sectionPaths.rs.categories}/${localRouteSlug(chosenCategory,categoryRows,nextLocale)}`;
      if (chosenSubcategory) pathname += `/${localRouteSlug(chosenSubcategory,chosenCategory.children,nextLocale)}`;
    }
    const params = new URLSearchParams(search);
    params.set("script", nextLatin ? "lat" : "cyr");
    setLocation(`${pathname}?${params.toString()}`);
  };
  const countrySwitch = [
    ["slovenija","Slovenija"],["hrvatska","Hrvatska"],["srbija","Srbija"],["bosna","Bosna i Hercegovina"],["crna-gora","Crna Gora"],["makedonija","Македонија"]
  ];
  return <div className="country-page" lang={locale==="si"?"sl":locale==="mk"?"mk":locale.startsWith("rs")?"sr":locale==="hr"?"hr":"bs"}>
    <header className="country-header">
      <div className="country-topbar">
        <CountryMark title={text.country}/>
        <p className="country-slogan">{text.slogan}</p>
        <div className="country-actions">
          <label className="country-switch" aria-label={text.switch}><Globe2 size={15}/><select value={code} onChange={event=>setLocation(`/${countrySlugs[event.target.value as CountryCode]}`)} aria-label={text.switch}>{countrySwitch.map(([slug,name])=><option key={slug} value={countries[slug]}>{name}</option>)}</select><ChevronDown size={13}/></label>
          {code==="rs" && <button className="script-switch" onClick={toggleSerbianScript} aria-label={text.switch}>{latin?"Ћир":"Latin"}</button>}
          <Link href={`${base}/${sectionPaths[code].login}`} className="country-login">{locale==="si"?"Prijava":locale==="mk"?"Најава":locale==="rs-cyr"?"Пријава":"Prijava"}</Link>
          <button className="country-menu-toggle" aria-label={menuOpen?"Zatvori meni":"Otvori meni"} aria-expanded={menuOpen} onClick={()=>setMenuOpen(value=>!value)}>{menuOpen?<X/>:<Menu/>}</button>
        </div>
      </div>
      <nav className={`country-nav ${menuOpen?"is-open":""}`} aria-label={locale==="si"?"Glavna navigacija":"Glavna navigacija"}>
        {text.nav.map((item,index)=><Link key={item} href={navPaths[index]} onClick={()=>setMenuOpen(false)} aria-current={path===navPaths[index]?"page":undefined}>{item}</Link>)}
      </nav>
    </header>
    <main>
      {(!section || section==="") && <><section className="country-hero">
        <div className="hero-copy"><p className="eyebrow"><span className="eyebrow-rule"/> {text.country} · mojmajstor.eu</p><h1>{text.homeLead}</h1><p>{text.homeSub}</p><div className="hero-actions"><Link href={`${base}/${categorySection(locale)}`} className="button-primary">{text.explore}<ArrowRight size={17}/></Link><Link href={`${base}/${sectionPaths[code].masters}`} className="button-quiet">{text.nav[2]}</Link></div><div className="prelaunch-note"><span className="status-dot"/> <strong>{text.notice}</strong><span>{text.inactive}</span></div></div>
         <div className="country-hero-image"><img src={countryHeroImage} alt="" onError={(event) => {
           const image = event.currentTarget;
           if (!image.dataset.fallbackApplied) {
             image.dataset.fallbackApplied = "true";
             image.src = countryHeroFallback;
           }
         }}/><div className="image-caption"><Wrench size={17}/><span>{text.browse}</span></div></div>
      </section><section className="country-catalogue"><div className="section-heading"><div><p className="eyebrow">{text.family}</p><h2>{text.browse}</h2></div><Link href={`${base}/${categorySection(locale)}`} className="text-link">{text.explore}<ArrowRight size={16}/></Link></div><CategoryGroups locale={locale} base={base} limit={9}/></section><CountryNotice text={text}/></>}
      {isCategories && !slug && <section className="country-content"><div className="content-heading"><p className="eyebrow">{text.country} · {text.family}</p><h1>{text.browse}</h1><p>{text.categoryIntro}</p></div><label className="category-search"><Search size={18}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={text.search} aria-label={text.search}/>{query&&<button onClick={()=>setQuery("")} aria-label={locale==="si"?"Počisti iskanje":"Obriši pretragu"}><X size={15}/></button>}</label>{query&&<p className="search-count">{filtered.length} {locale==="si"?"rezultatov":"rezultata"}</p>}<CategoryGroups locale={locale} base={base} data={filtered}/></section>}
      {isCategories && slug && chosenCategory && <section className="country-content detail-content"><Link href={`${base}/${categorySection(locale)}`} className="back-link">← {text.explore}</Link><div className="category-detail-hero">{chosenCategory.image&&<img src={chosenCategory.image} alt=""/>}<div><p className="eyebrow">{text.groups[chosenCategory.group==="haz"?0:chosenCategory.group==="auto"?1:2]}{chosenSubcategory&&` / ${chosenCategory.names[locale]}`}</p><h1>{chosenSubcategory?.names[locale]||chosenCategory.names[locale]}</h1><p>{text.categoryIntro}</p></div></div>{!chosenSubcategory&&chosenCategory.children.length>0&&<div className="subcategories"><h2>{locale==="si"?"Področja storitev":"Područja usluga"}</h2>{chosenCategory.children.map(child=><Link key={child.id} href={childHref(base,chosenCategory,child,locale)} className="subcategory-row">{child.names[locale]}<span>{text.inactive}</span></Link>)}</div>}<CountryNotice text={text}/></section>}
      {isCategories && slug && !chosenCategory && <section className="country-content"><h1>{text.browse}</h1><p>{text.categoryIntro}</p><Link href={`${base}/${categorySection(locale)}`} className="button-primary">{text.explore}</Link></section>}
      {isUnavailable && <section className="status-page"><div className="status-symbol"><Wrench size={28}/></div><p className="eyebrow">{text.country} · {text.family}</p><h1>{unavailableTitle}</h1><div className="status-panel"><span className="status-pill">{text.inactive}</span><h2>{text.notice}</h2><p>{text.noticeDetail}</p><Link href={`${base}/${categorySection(locale)}`} className="button-primary">{text.explore}<ArrowRight size={16}/></Link></div></section>}
      {isInfo && <section className="status-page"><p className="eyebrow">{text.country}</p><h1>{infoTitle}</h1><div className="status-panel"><span className="status-pill">{text.inactive}</span><h2>{text.notice}</h2><p>{text.noticeDetail}</p><Link href={`${base}/${categorySection(locale)}`} className="button-primary">{text.explore}<ArrowRight size={16}/></Link></div></section>}
    </main>
    <footer className="country-footer"><div className="footer-main"><CountryMark title={text.country}/><p>{text.footer}</p><nav aria-label="Države">{countrySwitch.map(([slug,name])=><Link key={slug} href={`/${slug}`}>{name}</Link>)}</nav></div><div className="footer-bottom">© MojMajstor.eu <span>{text.country}</span><span>{text.footer}</span></div></footer>
  </div>;
}

function CategoryGroups({locale,base,data=categoryRows,limit}:{locale:Locale;base:string;data?:Category[];limit?:number}) {
  const text=copy[locale]; const grouped:Category[][]=[data.filter(item=>item.group==="haz"),data.filter(item=>item.group==="auto"),data.filter(item=>item.group==="egyeb")];
  return <div className="category-groups">{grouped.map((rows,index)=>{const shown=limit?rows.slice(0, index===0?limit-3:3):rows;return <section className="category-group" key={text.groups[index]}><h3><span>0{index+1}</span>{text.groups[index]}</h3><div className="category-list">{shown.map(row=><Link key={row.id} href={categoryHref(base,locale,row)} className="category-item">{row.image?<img src={row.image} alt="" loading="lazy"/>:<span className="category-icon"><Wrench size={16}/></span>}<span>{row.names[locale]}</span><ArrowRight size={15}/></Link>)}</div></section>})}</div>
}
function CountryNotice({text}:{text:typeof copy[Locale]}) { return <aside className="country-notice" role="status"><span className="status-dot"/><div><strong>{text.notice}</strong><p>{text.noticeDetail}</p></div><Check size={18}/></aside>; }