import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Menu, X, ArrowUpRight, Search, ChevronRight, ChevronDown, BriefcaseBusiness, Clock3, Info, ShieldCheck, Star, UserRound } from "lucide-react";
import catalogueData from "./data/category-catalog.pl.json";
import introCopy from "./data/coming-soon-copy.json";
import type { CatalogChild, CatalogGroup, CatalogParent } from "./data/catalog-types";

type Catalogue = { groups: CatalogGroup[]; parents: CatalogParent[]; children: CatalogChild[] };
const catalogue = catalogueData as Catalogue;
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const to = (path: string) => `${base}${path ? `/${path.replace(/^\/+|\/+$/g, "")}` : "/"}`;
const slug = (value: string) => value.toLocaleLowerCase("pl-PL").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const links = [
  ["Strona główna", "/"], ["Fachowcy", "/fachowcy"], ["Giełda zleceń", "/gielda-zlecen"],
  ["Szukam pracy", "/szukam-pracy"], ["Porady", "/porady"], ["Kontakt", "/kontakt"],
  ["Ogłoszenia fachowców", "/ogloszenia-fachowcow"], ["Rynek online i wynajem", "/sklep"],
  ["Kategorie usług", "/kategorie"], ["Dodaj ogłoszenie", "/dodaj-ogloszenie"],
  ["Materiały reklamowe", "/reklama"],
] as const;
const legal = [
  ["Regulamin", "/regulamin"], ["Polityka prywatności", "/polityka-prywatnosci"],
  ["Pliki cookie", "/pliki-cookie"], ["Cennik", "/cennik"], ["Informacje prawne", "/informacje-prawne"],
  ["O nas", "/o-nas"], ["Zasady publikacji", "/zasady-publikacji"],
] as const;
const registrationRoles = [
  ["fachowiec", "Jestem fachowcem", "Profil usługowy i specjalizacje"],
  ["pracownik", "Szukam pracy", "Profil osoby poszukującej pracy"],
  ["zlecajacy", "Zlecam pracę", "Konto zlecającego"],
] as const;

function Brand() {
  return <a className="brand" href={to("")} aria-label="dobrymistrz.pl — strona główna"><strong data-brand-part="first">DOBRY</strong><span data-brand-part="second">MISTRZ</span><small data-brand-domain style={{ display:"inline", flex:"0 0 auto" }}>.PL</small></a>;
}

function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return <div className="site">
    <a className="skip-link" href="#main">Przejdź do treści</a>
    <header className="header">
      <div className="header-top"><Brand /><span className="slogan">Pracujmy razem!</span>
        <div className="header-actions">
          <a href={to("/logowanie")} title="Logowanie jest obecnie wstrzymane"><UserRound aria-hidden="true" size={15}/> Logowanie</a>
          <div className="registration-menu">
            <button className="register" type="button" aria-expanded={registrationOpen} aria-controls="registration-options" onClick={() => setRegistrationOpen((value) => !value)}>Rejestracja <ChevronDown size={15} aria-hidden="true" /></button>
            {registrationOpen && <div className="registration-options" id="registration-options"><p>Rejestracja jest dostępna wyłącznie z ważnym kodem dostępu.</p>{registrationRoles.map(([role,label,description]) => <a href={to(`/rejestracja/${role}`)} key={role}><strong>{label}</strong><small>{description}</small></a>)}</div>}
          </div>
        </div>
        <button className="mobile-toggle" type="button" aria-label={open ? "Zamknij menu" : "Otwórz menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
      </div>
      <nav className="nav" aria-label="Nawigacja główna"><div className="nav-inner">{links.map(([label, href]) => <a key={href} href={to(href)} aria-current={path === href || (href !== "/" && path.startsWith(href)) ? "page" : undefined}>{label}</a>)}</div></nav>
      {open && <nav className="mobile-nav" id="mobile-navigation" aria-label="Menu mobilne">{links.map(([label, href]) => <a key={href} href={to(href)} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</a>)}<a href={to("/logowanie")} onClick={() => setOpen(false)}>Logowanie — wstrzymane</a><strong>Rejestracja — wymaga kodu dostępu</strong>{registrationRoles.map(([role,label]) => <a key={role} href={to(`/rejestracja/${role}`)} onClick={() => setOpen(false)}>{label}</a>)}</nav>}
    </header>
    <div className="info-bar" role="status"><span>INFO</span><p>Katalog branż jest dostępny. Rejestracja wymaga ważnego kodu dostępu; publiczne profile i zlecenia pozostają niedostępne.</p></div>
    <main className="main" id="main">{children}</main>
    <Footer />
  </div>;
}

function Footer() {
  return <footer className="footer"><div className="footer-inner">
    <div className="footer-grid">
      <div><Brand /><p>Polski katalog zawodów i usług fachowych. Poznaj branże i sprawdź aktualną dostępność funkcji.</p><p>Profile i ogłoszenia są obecnie wstrzymane.</p></div>
      <div><h3>Nawigacja</h3>{links.map(([label, href]) => <a href={to(href)} key={href}>{label}</a>)}</div>
      <div><h3>Informacje</h3>{legal.map(([label, href]) => <a href={to(href)} key={href}>{label}</a>)}</div>
      <div><h3>Dla użytkowników</h3><a href={to("/rejestracja/fachowiec")}>Rejestracja fachowca — wymagany kod dostępu</a><a href={to("/rejestracja/zlecajacy")}>Rejestracja zlecającego — wymagany kod dostępu</a><a href={to("/rejestracja/pracownik")}>Rejestracja osoby szukającej pracy — wymagany kod dostępu</a><a href={to("/logowanie")}>Logowanie — wstrzymane</a><a href={to("/kontakt")}>Wsparcie i kontakt</a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} DobryMistrz.pl — Wszelkie prawa zastrzeżone.</span><span>Informacje dla użytkowników w Polsce</span></div>
  </div></footer>;
}

function Home() {
  const [active, setActive] = useState(0);
  const [guideStep, setGuideStep] = useState(0);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const groups = catalogue.groups.map((group) => ({ ...group, entries: catalogue.parents.filter((p) => p.groupId === group.id) }));
  const slides = [
    { label: "Fachowcy", compactLabel: ["Fachowcy"], eyebrow: "01 / Wyszukiwarka fachowców", title: "Dobry fach zaczyna się od właściwej osoby.", body: "Poznaj zawody i sprawdź, czego szukać. Publiczne profile fachowców pozostają wstrzymane.", href: "/fachowcy", image: "country-hero-carpenter.jpg", alt: "Fachowiec przy pracy w warsztacie — ilustracja" },
    { label: "Giełda zleceń", compactLabel: ["Giełda", "zleceń"], eyebrow: "02 / Prace i zlecenia", title: "Każda dobra współpraca zaczyna się od rozmowy.", body: "Dowiedz się, jak będzie działać giełda zleceń. Dodawanie ogłoszeń i odpowiedzi jest obecnie wstrzymane.", href: "/gielda-zlecen", image: "country-hero-garden.jpg", alt: "Prace ogrodowe — ilustracja" },
    { label: "Szukam pracy", compactLabel: ["Szukam", "pracy"], eyebrow: "03 / Możliwości pracy", title: "Nowy kierunek zaczyna się od dobrego fachu.", body: "Poznaj miejsce przeznaczone dla osób szukających pracy. Publiczne profile są niedostępne, a rejestracja wymaga kodu dostępu.", href: "/szukam-pracy", image: "country-hero-jobseeker.jpg", alt: "Osoba pracująca przy instalacji — ilustracja" },
    { label: "Ogłoszenia fachowców", compactLabel: ["Ogłoszenia", "fachowców"], eyebrow: "04 / Dla fachowców", title: "Za każdym zawodem stoi człowiek.", body: "Ogłoszenia i promocje fachowców nie są teraz publikowane. Zobacz informacje o tej części portalu.", href: "/ogloszenia-fachowcow", image: "country-hero-masters.jpg", alt: "Fachowcy wspólnie omawiają plan — ilustracja" },
    { label: "Rynek online i wynajem", compactLabel: ["Rynek online", "i wynajem"], eyebrow: "05 / Rynek online i wynajem", title: "Dobre narzędzie ma swoje miejsce.", body: "Rynek online i wynajem jest przygotowany informacyjnie. Nie można składać zamówień ani dokonywać płatności.", href: "/sklep", image: "country-hero-shop.jpg", alt: "Narzędzia w warsztacie — ilustracja" },
  ];
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % slides.length), 7500);
    return () => window.clearTimeout(timer);
  }, [active, slides.length]);
  useEffect(() => {
    if (!selectedPackage) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setSelectedPackage(null); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPackage]);
  const guide = [
    ["Zlecający opisuje pracę", "Po uruchomieniu funkcji można będzie opisać zakres, branżę i miejsce wykonania. Obecnie nie przyjmujemy zleceń."],
    ["Zlecenie trafia do właściwej branży", "Platforma ma ułatwiać dotarcie do fachowców z pasującymi umiejętnościami. Wysyłanie powiadomień jest wstrzymane."],
    ["Fachowiec odpowiada", "Zlecający będzie mógł porównać odpowiedzi i samodzielnie wybrać dalszy kontakt. Profile i odpowiedzi są wyłączone."],
    ["Dane i prywatność", "Zasady przetwarzania danych muszą być dostępne przed aktywacją funkcji. Ta prezentacja nie zbiera danych."],
  ];
  const packages = [
    ["Minimalista","Prosta prezentacja zawodowa.",["Prezentacja zawodowa","Dane kontaktowe profilu"]],
    ["Profi","Rozszerzona prezentacja zawodowa.",["Rozszerzony opis fachowy","Możliwość prezentacji zdjęć realizacji"]],
    ["Maximalista","Rozbudowane możliwości prezentacji.",["Rozszerzona prezentacja fachowa","Dodatkowe materiały referencyjne"]],
  ] as const;
  const current = slides[active];
  const activePackage = packages.find(([name]) => name === selectedPackage);
  return <div className="source-home-order">
    <section className="direction-hero hero" aria-label="Poznaj pięć części DobryMistrz.pl">
      <div className="direction-hero__left">
        <div className="direction-hero__intro"><div><p className="direction-hero__kicker">DobryMistrz.pl / poznaj portal</p><h1>Od czego<br /><em>zacząć?</em></h1></div><span className="direction-hero__count">0{active + 1} — 05</span></div>
        <nav className="direction-hero__columns" aria-label="Wybierz część portalu">{slides.map((item,index)=><a key={item.href} href={to(item.href)} className={`direction-hero__column${active===index?" is-active":""}`} aria-label={`Otwórz: ${item.label}`} aria-current={active===index?"true":undefined} onMouseEnter={()=>setActive(index)} onFocus={()=>setActive(index)}><span className="direction-hero__column-art" style={{backgroundImage:`url("${to(`/images/${item.image}`)}")`}} aria-hidden="true"/><span className="direction-hero__column-label" aria-hidden="true">{item.compactLabel.map((part)=><span key={part}>{part}</span>)}</span><span className="direction-hero__column-number" aria-hidden="true">0{index+1}</span><span className="direction-hero__column-expanded"><small>Otwórz stronę ↗</small></span></a>)}</nav>
        <div className="direction-hero__rail" aria-hidden="true"><span key={active}/></div>
      </div>
      <div className="direction-hero__right">{slides.map((item,index)=><img key={item.href} className={`direction-hero__image${active===index?" is-active":""}`} src={to(`/images/${item.image}`)} alt={active===index?item.alt:""} aria-hidden={active!==index} fetchPriority={index===0?"high":"auto"} loading={index===0?"eager":"lazy"}/>)}
        <div className="direction-hero__shade"/><div className="direction-hero__topline"><span>Pięć części. Jeden portal.</span><span>0{active+1} / 05</span></div>
        <div className="direction-hero__story" key={active}><p className="direction-hero__eyebrow">{current.eyebrow} / Informacje</p><h2>{current.title}</h2><p>{current.body}</p><a className="direction-hero__cta" href={to(current.href)}>{current.label}<ArrowUpRight aria-hidden="true"/></a></div>
      </div>
    </section>
    <section className="paused-status-band" role="status"><div><strong>Profile i ogłoszenia publiczne są niedostępne.</strong><p>Katalog jest dostępny. Rejestracja wymaga ważnego kodu dostępu.</p></div><span className="status-label">Dostęp ograniczony</span></section>
    <div className="home-section-ribbon">DOBRYMISTRZ.PL · KATALOG ZAWODÓW · INFORMACJE DLA POLSKI</div>
    <section className="home-intro-section" aria-labelledby="home-intro-title"><div className="editorial-shell home-intro-grid"><div><p className="kicker">A fach to praca ludzi</p><h2 id="home-intro-title">Dobra praca zaczyna się od <em>zrozumienia.</em></h2><p>Fachowcu, osobie szukającej pracy czy zlecającemu — jasny punkt wyjścia pomaga każdemu. DobryMistrz.pl łączy informacje o branżach i planowanym działaniu portalu.</p><div className="home-intro-steps"><span><b>01</b> Zawody</span><span><b>02</b> Jak działa portal</span><span><b>03</b> Aktualny status</span></div><a className="editorial-link" href={to("/o-nas")}>Poznaj DobryMistrz.pl <ArrowUpRight size={15}/></a></div><figure><img src={to("/images/hero-masters.jpg")} alt="Fachowcy wspólnie omawiają projekt — ilustracja" loading="lazy"/><figcaption>Ilustracja · różne zawody i specjalizacje</figcaption></figure></div></section>
    <section className="home-promotions" aria-labelledby="home-promotions-title"><div className="editorial-shell"><div className="editorial-section-head"><div><p className="kicker">Informacje / DobryMistrz.pl</p><h2 id="home-promotions-title">Wiadomości i oferty</h2></div><p>Ta przestrzeń przeznaczona jest na aktualności i oferty. Do tego czasu znajdziesz tu informacje o statusie portalu.</p></div><div className="home-promotions-empty" role="status"><div className="home-promotions-image"><img src={to("/images/hero-carpenter.jpg")} alt="Stolarz przy pracy — ilustracja" loading="lazy"/></div><div><span className="kicker">Miejsce na aktualności</span><h3>Warto się rozeznać już dziś.</h3><p>Zapoznaj się ze strukturą DobryMistrz.pl. Katalog jest dostępny, publiczne profile, zlecenia i oferty — nie.</p><div className="page-links"><a href={to("/kategorie")}>Kategorie</a><a href={to("/o-nas")}>O portalu</a></div><small>Brak opublikowanych wiadomości i aktywnych ofert.</small></div></div></div></section>
    <section className="how-it-works-band" id="jak-to-dziala"><div className="editorial-shell"><div className="editorial-section-head"><div><p className="kicker">Giełda zleceń / wyjaśnienie w czterech częściach</p><h2>Tak ma działać giełda zleceń.</h2></div><p>Giełda ma łączyć osoby zlecające prace z fachowcami. Publikowanie i odpowiadanie pozostają wstrzymane.</p></div>
      <div className="how-it-works-card"><div className="how-it-works-visual"><img src={to("/images/hero-garden.jpg")} alt="Ilustracja pracy przy domu" loading="lazy"/><span>Opis działania · bez aktywnego zlecenia</span></div><div className="how-it-works-copy"><small>KROK 0{guideStep+1} / 04</small><h3>{guide[guideStep][0]}</h3><p>{guide[guideStep][1]}</p><div className="guide-controls"><div role="group" aria-label="Wybierz etap wyjaśnienia">{guide.map(([title],index)=><button type="button" key={title} aria-label={`Etap ${index+1}: ${title}`} aria-current={index===guideStep?"step":undefined} onClick={()=>setGuideStep(index)}>{String(index+1).padStart(2,"0")}</button>)}</div><div><button type="button" disabled={guideStep===0} onClick={()=>setGuideStep((n)=>Math.max(0,n-1))}>Wstecz</button><button type="button" disabled={guideStep===guide.length-1} onClick={()=>setGuideStep((n)=>Math.min(guide.length-1,n+1))}>Dalej <ArrowUpRight size={14}/></button></div></div></div></div>
    </div></section>
    <section className="home-jobs-section"><div className="editorial-shell"><div className="editorial-section-head"><div><p className="kicker">Giełda zleceń</p><h2>Najnowsze prace</h2></div><a className="editorial-link" href={to("/gielda-zlecen")}>Zobacz giełdę <ArrowUpRight size={15}/></a></div><div className="paused-empty-job" role="status"><BriefcaseBusiness size={28} aria-hidden="true"/><div><h3>Brak publicznych zleceń.</h3><p>Dodawanie i przeglądanie zleceń jest tymczasowo niedostępne. Nie pokazujemy przykładowych ani nieistniejących ofert.</p></div></div></div></section>
    <section className="audience-section"><div className="editorial-shell"><div className="editorial-section-head"><div><p className="kicker">Trzy perspektywy, jedno miejsce spotkań</p><h2>Dla kogo jest DobryMistrz.pl?</h2></div><p>Rejestracja wymaga ważnego kodu dostępu. Poznaj, do kogo adresowane są poszczególne funkcje.</p></div><div className="audience-grid">{[
      ["01","Jestem fachowcem","Możliwość pokazania swoich umiejętności, specjalizacji i dotychczasowej pracy.","country-hero-carpenter.jpg","Wymagany kod dostępu","fachowiec"],
      ["02","Szukam pracy","Miejsce na profil pracownika i informacje o możliwościach w branży.","country-hero-jobseeker.jpg","Profile wstrzymane","pracownik"],
      ["03","Zlecam pracę","Informacje dla osób szukających wykonawcy konkretnego zadania.","country-hero-garden.jpg","Publikowanie wstrzymane","zlecajacy"],
    ].map(([num,title,desc,image,status,role])=><article className="audience-card" key={num}><img src={to(`/images/${image}`)} alt={`${title} — ilustracja`} loading="lazy"/><div><small>{num} / DOBRYMISTRZ.PL</small><h3>{title}</h3><p>{desc}</p><span>{status}</span><a href={to(`/rejestracja/${role}`)}>Informacje o dostępie <ArrowUpRight size={14}/></a></div></article>)}</div><p className="audience-note">Obrazy mają charakter ilustracyjny i nie przedstawiają zarejestrowanych profili.</p></div></section>
    <section className="home-stats" aria-label="Dostępna zawartość"><div className="editorial-shell home-stats-grid"><div><strong>{catalogue.parents.length}</strong><span>Polskie kategorie w katalogu</span></div><div><strong>{groups.length}</strong><span>Grupy zawodowe</span></div><div><strong>0</strong><span>Publiczne profile fachowców</span></div><div><strong>0</strong><span>Publiczne zlecenia</span></div></div></section>
    <section className="top-masters-section"><div className="editorial-shell top-masters-grid"><div><p className="kicker">Polecani fachowcy</p><h2>Wyróżnieni fachowcy</h2><p>Nie wyświetlamy publicznych profili podczas wstrzymania. Katalog zawodów można nadal przeglądać.</p><a className="editorial-link" href={to("/kategorie")}>Przeglądaj branże <ArrowUpRight size={15}/></a></div><div className="top-masters-empty" role="status"><img src={to("/images/prof-villanyszerelo.png")} alt="Elektryk przy pracy — ilustracja, nie profil" loading="lazy"/><div><Star size={21} aria-hidden="true"/><h3>Brak wyróżnionych profili.</h3><p>Ilustracja nie przedstawia zarejestrowanego fachowca.</p></div></div></div></section>
    <section className="package-section" id="pakiety"><div className="editorial-shell"><div className="editorial-section-head"><div><p className="kicker">Cennik / pakiety</p><h2>Informacje o pakietach fachowców</h2></div><p>Przegląd pakietów ma charakter informacyjny. Brak rejestracji, aktywacji, zakupu i płatności.</p></div><div className="package-grid">{packages.map(([name,desc,features])=><article key={name}><div><ShieldCheck size={24}/><span className="status-label">Informacyjnie</span></div><h3>{name}</h3><p>{desc}</p><ul>{features.map((feature)=><li key={feature}>• {feature}</li>)}</ul><button type="button" onClick={()=>setSelectedPackage(name)}>Szczegóły pakietu <ChevronRight size={15}/></button></article>)}</div><p className="package-caveat"><Info size={16}/>Warunki i ceny nie są tu potwierdzone ani dostępne do zakupu. Pakiety nie otwierają rejestracji i nie uruchamiają płatności.</p></div></section>
    {selectedPackage && <div className="modal-backdrop" role="presentation" onClick={(event)=>{if(event.target===event.currentTarget)setSelectedPackage(null)}}><section className="package-dialog" role="dialog" aria-modal="true" aria-labelledby="package-dialog-title"><button type="button" className="dialog-close" aria-label="Zamknij szczegóły pakietu" onClick={()=>setSelectedPackage(null)}><X size={19}/></button><p className="kicker">Informacja o pakiecie</p><h2 id="package-dialog-title">{selectedPackage}</h2><p>{activePackage?.[1]}</p><ul>{activePackage?.[2].map((feature)=><li key={feature}>{feature}</li>)}</ul><p>Rejestracja i publiczne profile są wstrzymane; nie można złożyć zamówienia ani dokonać płatności.</p><div className="page-links"><a href={to("/cennik")}>Informacje o cenniku</a><button type="button" onClick={()=>setSelectedPackage(null)}>Rozumiem</button></div></section></div>}
    <section className="home-source-trust" role="status" aria-label="Aktualny status platformy"><div className="editorial-shell"><span className="kicker">Stan publicznych usług</span><strong>Katalog dostępny · publiczne profile i ogłoszenia niedostępne · rejestracja z kodem</strong><a href={to("/kontakt")}>Informacje o dostępności <ArrowUpRight size={14}/></a></div></section>
    <section className="home-categories-section"><div className="editorial-shell"><div className="editorial-section-head"><div><p className="kicker">Poznaj branże</p><h2>Kategorie zawodów</h2></div><a className="editorial-link" href={to("/kategorie")}>Cały katalog <ArrowUpRight size={15}/></a></div><div className="home-category-groups">{groups.map((group,index)=><a href={to("/kategorie")} key={group.id}><span>0{index+1} / {group.entries.length} KATEGORII</span><h3>{group.name}</h3><p>{group.entries.slice(0,4).map((item)=>item.name).join(" · ")}</p><strong>Otwórz katalog ↗</strong></a>)}</div></div></section>
    <section className="home-information-section"><div className="editorial-shell"><div className="editorial-section-head"><div><p className="kicker">Dalsze informacje</p><h2>Szczegóły też mają znaczenie.</h2></div></div><div className="information-cards">{[["O nas","Poznaj ideę DobryMistrz.pl.","/o-nas"],["Kontakt","Informacje o wsparciu i dostępności.","/kontakt"],["Cennik","Pakiety i stan ich dostępności.","/cennik"]].map(([title,text,href],index)=><a key={href} href={to(href)}><span>0{index+1} / INFORMACJE</span><h3>{title} ↗</h3><p>{text}</p></a>)}</div></div></section>
  </div>;
}

function CataloguePage() {
  const [query, setQuery] = useState("");
  const [groupId, setGroupId] = useState("all");
  const normalized = (s: string) => s.toLocaleLowerCase("pl-PL").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
  const shown = useMemo(() => catalogue.groups.filter((group) => groupId === "all" || group.id === groupId).map((group) => ({
    group,
    parents: catalogue.parents.filter((parent) => parent.groupId === group.id).map((parent) => {
      const children = catalogue.children.filter((child) => child.parentId === parent.id);
      const parentMatches = !query || normalized(`${parent.name} ${parent.shortDescription} ${parent.description}`).includes(normalized(query));
      const matchingChildren = query ? children.filter((child) => normalized(`${child.name} ${child.shortDescription} ${child.description}`).includes(normalized(query))) : children;
      return { parent, children: parentMatches ? children : matchingChildren, match: parentMatches || matchingChildren.length > 0 };
    }).filter((entry) => entry.match),
  })).filter((group) => group.parents.length), [groupId, query]);
  const count = shown.reduce((total, group) => total + group.parents.length, 0);
  return <div className="page"><p className="kicker">Katalog / Polska</p><h1 className="page-title">Kategorie <em>usług.</em></h1><p className="page-lead">Szukaj w polskim katalogu zawodów i specjalizacji. Każda pozycja zawiera opis zakresu prac. Publiczne profile fachowców są wstrzymane.</p>
    <div className="catalogue-tools"><label style={{display:"contents"}}><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Szukaj zawodu lub usługi" aria-label="Szukaj w katalogu zawodów" /></label>{catalogue.groups.map((group) => <button type="button" key={group.id} aria-pressed={groupId === group.id} onClick={() => setGroupId(groupId === group.id ? "all" : group.id)}>{group.name}</button>)}<button type="button" aria-pressed={groupId === "all"} onClick={() => setGroupId("all")}>Wszystkie</button></div>
    <p className="count-line" role="status">Widoczne branże: <strong>{count}</strong> z {catalogue.parents.length}</p>
    {shown.length === 0 ? <div className="empty-state" role="status"><div><strong>Brak wyników</strong><p>Nie znaleziono pasujących kategorii. Zmień wyszukiwaną frazę lub wybierz inną branżę.</p></div></div> : shown.map(({ group, parents }) => <section className="category-group" key={group.id}><h2>{group.name} <small>· {parents.length}</small></h2><div className="category-cards">{parents.map(({ parent, children }) => {
      const path = `/kategorie/${slug(parent.name)}`;
      return <article className="category-card" key={parent.id} id={`branza-${slug(parent.name)}`}><a href={to(path)}><h3>{parent.name}</h3></a><p>{parent.shortDescription}</p><small>{children.length ? `${children.length} specjalizacji` : "Opis zawodu"}</small>{children.length > 0 && <details><summary>Pokaż specjalizacje</summary><ul>{children.map((child) => <li key={child.id}><a href={to(`${path}/${slug(child.name)}`)}>{child.name}</a></li>)}</ul></details>}</article>;
    })}</div></section>)}
  </div>;
}

function CategoryDetail({ parentSlug, childSlug }: { parentSlug: string; childSlug?: string }) {
  const parent = catalogue.parents.find((item) => slug(item.name) === parentSlug);
  if (!parent) return <NotFound />;
  const child = childSlug ? catalogue.children.find((item) => item.parentId === parent.id && slug(item.name) === childSlug) : undefined;
  if (childSlug && !child) return <NotFound />;
  const children = catalogue.children.filter((item) => item.parentId === parent.id);
  const title = child?.name || parent.name;
  return <div className="page"><p className="kicker"><a href={to("/kategorie")}>Kategorie usług</a> / {parent.name}</p><h1 className="page-title">{title}</h1><p className="page-lead">{child?.shortDescription || parent.shortDescription}</p><div className="page-body"><h2>Zakres usług</h2><p>{child?.description || parent.description || parent.shortDescription}</p><div className="empty-state"><div><span className="status-label">Profile wstrzymane</span><strong>Nie ma dostępnych publicznych profili.</strong><p>Katalog wyjaśnia zakres specjalizacji. Wyszukiwanie i kontakt z fachowcami przez platformę są obecnie niedostępne.</p></div></div>{!child && children.length > 0 && <><h2>Powiązane specjalizacje</h2><div className="page-links">{children.map((item) => <a key={item.id} href={to(`/kategorie/${parentSlug}/${slug(item.name)}`)}>{item.name} <ArrowUpRight size={13} /></a>)}</div></>}</div></div>;
}

const voivodeships = ["Dolnośląskie","Kujawsko-pomorskie","Lubelskie","Lubuskie","Łódzkie","Małopolskie","Mazowieckie","Opolskie","Podkarpackie","Podlaskie","Pomorskie","Śląskie","Świętokrzyskie","Warmińsko-mazurskie","Wielkopolskie","Zachodniopomorskie"];
function PausedSearchPage({ kind }: { kind: "masters" | "jobs" | "workers" }) {
  const [categoryId, setCategoryId] = useState("");
  const [childId, setChildId] = useState("");
  const [region, setRegion] = useState("");
  const [place, setPlace] = useState("");
  const [postal, setPostal] = useState("");
  const isMaster = kind === "masters";
  const isWorker = kind === "workers";
  const title = isMaster ? "Wyszukiwarka fachowców" : isWorker ? "Osoby szukające pracy" : "Giełda zleceń";
  const selected = catalogue.parents.find((parent) => parent.id === categoryId);
  const children = catalogue.children.filter((child) => child.parentId === categoryId);
  const subtitle = isMaster
    ? "Wybierz branżę i lokalizację. Publiczne profile fachowców są obecnie wstrzymane."
    : isWorker
      ? "Przeglądaj planowane profile pracowników. Wyszukiwanie i rejestracja są obecnie wstrzymane."
      : "Ustaw kryteria, które będą pomagać odnaleźć właściwą pracę. Publiczne zlecenia są obecnie wstrzymane.";
  const reset = () => { setCategoryId(""); setChildId(""); setRegion(""); setPlace(""); setPostal(""); };
  return <div className="paused-search-page">
    <header className="paused-search-hero"><div><a href={to("/kategorie")}>← Powrót do katalogu</a><p className="kicker">DOBRYMISTRZ.PL / {isMaster ? "FACHOWCY" : isWorker ? "PRACA" : "GIEŁDA ZLECEŃ"}</p><h1>{title}</h1><p>{subtitle}</p></div><div className="paused-search-mark" aria-hidden="true"><span>PL</span><strong>{isMaster ? "SZUKAM" : isWorker ? "PRACA" : "ZLECENIA"}</strong><small>USTAW KRYTERIA · 01</small></div></header>
    <div className="editorial-shell paused-search-content">
      <section className="paused-filter-panel" aria-labelledby="filter-title"><div className="paused-filter-title"><div><p className="kicker">Kryteria wyszukiwania</p><h2 id="filter-title">{isMaster ? "Jakiego fachowca szukasz?" : isWorker ? "Jakiej pracy szukasz?" : "Jakiej pracy potrzebujesz?"}</h2></div><span className="status-label">Wyniki wstrzymane</span></div>
        <div className="paused-filter-grid">
          <label><span>Branża / zawód</span><select value={categoryId} onChange={(event)=>{setCategoryId(event.target.value);setChildId("");}}><option value="">Wszystkie branże</option>{catalogue.groups.map((group)=><optgroup label={group.name} key={group.id}>{catalogue.parents.filter((parent)=>parent.groupId===group.id).map((parent)=><option value={parent.id} key={parent.id}>{parent.name}</option>)}</optgroup>)}</select></label>
          <label><span>Specjalizacja</span><select value={childId} disabled={!selected||children.length===0} onChange={(event)=>setChildId(event.target.value)}><option value="">{selected?children.length?"Wszystkie specjalizacje":"Brak podspecjalizacji":"Najpierw wybierz branżę"}</option>{children.map((child)=><option key={child.id} value={child.id}>{child.name}</option>)}</select></label>
          <label><span>Województwo</span><select value={region} onChange={(event)=>setRegion(event.target.value)}><option value="">Cała Polska</option>{voivodeships.map((name)=><option key={name}>{name}</option>)}</select></label>
          <label><span>Miejscowość</span><input value={place} onChange={(event)=>setPlace(event.target.value)} autoComplete="address-level2" placeholder="Wpisz nazwę miejscowości"/></label>
          {isMaster && <label><span>Kod pocztowy</span><input inputMode="numeric" autoComplete="postal-code" maxLength={6} value={postal} onChange={(event)=>setPostal(event.target.value.replace(/[^0-9-]/g,"").slice(0,6))} placeholder="00-001"/></label>}
          {!isMaster && !isWorker && <label><span>Kolejność</span><select defaultValue="newest"><option value="newest">Najnowsze na początku</option><option value="oldest">Najstarsze na początku</option></select></label>}
        </div>
        <div className="filter-footer"><p>{[selected?.name,children.find((item)=>item.id===childId)?.name,region,place,postal].filter(Boolean).join(" · ")||"Brak dodatkowych kryteriów"}<small>Filtry służą wyłącznie do zapoznania się z planowanymi kryteriami. Nie uruchamiają wyszukiwania.</small></p><button type="button" onClick={reset}>Wyczyść filtry</button></div>
      </section>
      <section className="paused-results" role="status"><Clock3 size={28} aria-hidden="true"/><div><p className="kicker">Aktualny status</p><h2>{isMaster?"Profile fachowców nie są obecnie dostępne.":isWorker?"Publiczne profile osób szukających pracy nie są dostępne.":"Aktualnie nie ma publicznych zleceń."}</h2><p>Widocznych wyników: <strong>0</strong>. {isMaster?"Nie wyświetlamy profili przykładowych ani niezweryfikowanych.":isWorker?"Nie wyświetlamy profili osób szukających pracy.":"Nie wyświetlamy przykładowych ofert ani danych zleceniodawców."} Katalog pozostaje dostępny.</p><a href={to("/kategorie")}>Przeglądaj kategorie <ArrowUpRight size={15}/></a></div></section>
    </div>
  </div>;
}

function AdsBoardPage() {
  const categories = [
    ["team","01","Zespół i praca","Szukasz współpracownika, podwykonawcy lub partnera zawodowego?"],
    ["accommodation","02","Noclegi","Szukasz noclegu w związku z pracą lub chcesz zaoferować zakwaterowanie?"],
    ["events","03","Wydarzenia","Chcesz poinformować o spotkaniu branżowym, szkoleniu lub wydarzeniu?"],
    ["tools","04","Narzędzia","Szukasz sprzętu lub chcesz opisać narzędzia?"],
  ] as const;
  const [active, setActive] = useState("all");
  const shown = active === "all" ? categories : categories.filter(([id])=>id===active);
  const activeLabel = categories.find(([id])=>id===active)?.[2];
  return <div className="ad-board-page"><section className="ad-board-hero"><div className="editorial-shell"><p className="kicker">Tablica ogłoszeń / fachowcy dla fachowców</p><h1>Wiadomości z branży,<br/><em>blisko pracy.</em></h1><p>Informacje o zespołach, noclegach, wydarzeniach i narzędziach. Nowe publiczne ogłoszenia nie są obecnie publikowane.</p><a className="button-link" href="#tematy-ogloszen">Przejdź do kategorii <ArrowUpRight size={16}/></a><p className="ad-board-note"><ShieldCheck size={16}/> Dodawanie i przeglądanie ogłoszeń pozostają wstrzymane.</p></div></section>
    <section className="band band-light" id="tematy-ogloszen"><div className="editorial-shell"><div className="editorial-section-head"><div><p className="kicker">Ogłoszenia fachowców</p><h2>Tematy tablicy</h2></div><p>To kategorie publikacji, a nie przykładowe oferty. Żadna nie prowadzi do fikcyjnego wpisu.</p></div><div className="ad-category-filters" role="group" aria-label="Filtruj kategorie ogłoszeń"><button type="button" aria-pressed={active==="all"} onClick={()=>setActive("all")}>Wszystkie</button>{categories.map(([id,,name])=><button key={id} type="button" aria-pressed={active===id} onClick={()=>setActive(active===id?"all":id)}>{name}</button>)}</div><div className="ad-topic-grid">{shown.map(([id,num,title,description])=><article key={id}><span>{num} / TABLICA BRANŻOWA</span><h3>{title}</h3><p>{description}</p><div className="paused-ad-count"><strong>0</strong><span>aktywnych ogłoszeń</span></div><small>Publikowanie wstrzymane</small></article>)}</div><div className="empty-state ad-board-empty" role="status"><div><span className="status-label">Brak aktywnych ogłoszeń{activeLabel?` · ${activeLabel}`:""}</span><strong>Na tablicy nie ma obecnie publicznych wpisów.</strong><p>Nie można zamieszczać ogłoszeń ani kontaktować się z autorami przez tę stronę. Rejestracja i pakiety są wstrzymane.</p><a href={to("/cennik")}>Informacje o pakietach fachowców <ArrowUpRight size={15}/></a></div></div></div></section></div>;
}

const content: Record<string, { title: string; lead: string; sections: [string,string][]; paused?: boolean }> = {
  "/fachowcy": { title:"Wyszukiwarka fachowców", lead:"Ta część platformy służy prezentacji profili wykonawców. Publiczne profile i wyszukiwanie są obecnie wstrzymane.", paused:true, sections:[["Aktualny status","Nie publikujemy przykładowych ani niezweryfikowanych profili. Lista fachowców pozostaje pusta do czasu uruchomienia usługi."],["Katalog pozostaje dostępny","Aby poznać zakres zawodów i specjalizacji, przejdź do katalogu usług."]] },
  "/gielda-zlecen": { title:"Giełda zleceń", lead:"Informacje o planowanej tablicy zleceń dla klientów i fachowców.", paused:true, sections:[["Publikowanie jest wstrzymane","Nie można dodawać nowych zleceń ani odpowiadać na istniejące. Nie wyświetlamy przykładowych ofert."],["Jak będzie działać","Zlecający opisuje zakres, branżę i lokalizację. Fachowiec może zapoznać się z ogłoszeniem i samodzielnie zdecydować o odpowiedzi. Funkcja nie przyjmuje obecnie danych."]] },
  "/szukam-pracy": { title:"Osoby szukające pracy", lead:"Planowana sekcja prezentacji profili osób szukających pracy w branżach fachowych.", paused:true, sections:[["Publiczne profile są wstrzymane","Nie ma dostępnych profili ani aktywnego wyszukiwania. Rejestracja wymaga ważnego kodu dostępu."],["Informacje o zawodach","Przejrzyj katalog, aby poznać opisane zawody i specjalizacje."]] },
  "/ogloszenia-fachowcow": { title:"Ogłoszenia fachowców", lead:"Miejsce przewidziane na informacje i promocje publikowane przez fachowców.", paused:true, sections:[["Brak aktywnych ogłoszeń","Dodawanie i przeglądanie ogłoszeń promocyjnych jest obecnie wstrzymane. Nie prezentujemy fikcyjnych materiałów."],["Dla fachowców","Publikowanie treści pozostaje niedostępne. Rejestracja wymaga ważnego kodu dostępu."]] },
  "/sklep": { title:"Rynek online i wynajem", lead:"Rynek online i wynajem nie prowadzi obecnie sprzedaży.", paused:true, sections:[["Zakupy są wyłączone","Nie ma produktów do zamówienia. Nie można składać zamówień ani dokonywać płatności."],["Informacje o dostępności","Wznowienie sprzedaży zostanie ogłoszone po uruchomieniu usługi."]] },
  "/porady": { title:"Porady i wskazówki", lead:"Praktyczne materiały o planowaniu prac, wyborze specjalizacji i przygotowaniu rozmowy z wykonawcą.", sections:[["Przygotuj opis prac","Zapisz zakres, wymiary i oczekiwany termin. Zdjęcia i lista pytań pomagają doprecyzować rozmowę."],["Ustal szczegóły przed rozpoczęciem","Omów materiały, odpowiedzialność za zakup, sposób rozliczenia oraz etapy wykonania. Potwierdź uzgodnienia na piśmie."],["Wybieraj świadomie","Porównuj zakres ofert i warunki, a nie tylko cenę. Sprawdź uprawnienia, jeśli charakter pracy tego wymaga."],["Katalog specjalizacji","Katalog pomaga poznać nazwy usług i różnice pomiędzy pokrewnymi zawodami."]] },
  "/kontakt": { title:"Kontakt i wsparcie", lead:"Masz pytanie dotyczące platformy, katalogu lub dostępności funkcji? Skorzystaj z formularza kontaktowego po uruchomieniu obsługi.", sections:[["Obsługa użytkowników","Publiczny formularz kontaktowy jest obecnie wyłączony i nie zbiera danych. Aby uniknąć wysłania wiadomości w pustkę, nie wyświetlamy nieaktywnego formularza."],["Stan usług","Katalog branż jest dostępny. Publiczne profile, publikowanie ogłoszeń, logowanie i zakupy są niedostępne. Rejestracja wymaga ważnego kodu dostępu."]] },
  "/o-nas": { title:"O DobryMistrz.pl", lead:"Lokalny portal informacyjny poświęcony usługom fachowym, zawodowym specjalizacjom oraz współpracy przy pracach.", sections:[["Jasna informacja o usługach","Katalog porządkuje nazwy i zakresy prac w polskich kategoriach. Ma ułatwiać orientację w branżach przed wyborem wykonawcy."],["Rozwijana platforma","Część funkcji pozostaje w przygotowaniu. W tym czasie dostępne są materiały informacyjne i katalog — bez publicznych ogłoszeń i profili."]] },
  "/cennik": { title:"Cennik", lead:"Informacje o płatnych funkcjach i pakietach dla użytkowników platformy.", sections:[["Brak aktywnych zakupów","Pakiety nie są obecnie dostępne do zakupu. Nie pobieramy opłat przez ten portal, a żaden przycisk nie uruchamia płatności."],["Cennik informacyjny","Warunki i ceny zostaną opublikowane po uruchomieniu odpowiednich funkcji. Rejestracja wymaga ważnego kodu dostępu; zakupy pozostają niedostępne."]] },
  "/regulamin": { title:"Regulamin", lead:"Informacje o zasadach korzystania z DobryMistrz.pl.", sections:[["Zakres serwisu","Serwis udostępnia obecnie treści informacyjne oraz polski katalog zawodów i specjalizacji. Funkcje ogłoszeń, kont użytkowników, komunikacji i zakupów są wstrzymane."],["Usługi wstrzymane","Nie można założyć konta, opublikować profilu, zlecenia ani ogłoszenia, złożyć zamówienia lub dokonać płatności."],["Dokument do publikacji","Szczegółowe warunki świadczenia usług powinny zostać uzupełnione i zatwierdzone przez operatora przed uruchomieniem funkcji wymagających konta lub transakcji."]] },
  "/polityka-prywatnosci": { title:"Polityka prywatności", lead:"Informacje o przetwarzaniu danych w serwisie.", sections:[["Funkcje publiczne","Przeglądanie katalogu nie wymaga konta. Formularze rejestracyjne, ogłoszeniowe i kontaktowe nie są aktywne; ta wersja strony nie przesyła przez nie danych."],["Dane techniczne i operator","Szczegółowe informacje o administratorze danych, podstawach prawnych, okresach przechowywania i prawach osób powinny zostać opublikowane przez operatora przed uruchomieniem zbierania danych."]] },
  "/pliki-cookie": { title:"Pliki cookie", lead:"Informacje o plikach cookie i podobnych technologiach.", sections:[["Niezbędne działanie strony","Portal może korzystać z technicznych ustawień przeglądarki niezbędnych do działania i bezpieczeństwa. Nie prezentujemy fikcyjnego panelu zgód."],["Analityka i marketing","Szczegółowa lista stosowanych technologii i sposób zarządzania zgodami wymaga potwierdzenia przez operatora przed uruchomieniem tych funkcji."]] },
  "/informacje-prawne": { title:"Informacje prawne", lead:"Dane podmiotu prowadzącego portal i informacje wymagane dla użytkowników.", sections:[["Dane operatora","Dane rejestrowe i adresowe operatora nie zostały udostępnione w publicznym źródle dostępnym do tej adaptacji. Nie podajemy danych przykładowych jako prawdziwych."],["Kontakt prawny","Przed uruchomieniem usług transakcyjnych operator powinien uzupełnić dane podmiotu, adres, identyfikatory rejestrowe i kanał kontaktu."]] },
  "/zasady-publikacji": { title:"Zasady publikacji", lead:"Zasady dotyczące treści i ofert użytkowników platformy.", sections:[["Publikacje są wstrzymane","Dodawanie i edycja profili, ogłoszeń oraz ofert nie są obecnie dostępne."],["Planowane standardy","Po uruchomieniu publikacji materiały powinny być zgodne z prawem, prawdziwe, związane z usługami i wolne od treści naruszających prawa innych osób."]] },
  "/dodaj-ogloszenie": { title:"Dodawanie ogłoszeń", lead:"Informacje o dodawaniu ofert i zleceń na DobryMistrz.pl.", paused:true, sections:[["Publikowanie wstrzymane","Nie przyjmujemy nowych ogłoszeń ani zleceń. Ta strona nie zawiera aktywnego formularza i nie zapisuje danych."],["Dostępne informacje","Zapoznaj się z katalogiem usług i opisem zasad publikacji."]] },
  "/reklama": { title:"Materiały reklamowe", lead:"Informacje dotyczące promocji i współpracy reklamowej.", paused:true, sections:[["Zapytania reklamowe","Zgłoszenia promocyjne przez platformę nie są obecnie obsługiwane. Nie wyświetlamy nieaktywnego formularza."],["Status","Szczegóły oferty reklamowej zostaną opublikowane po uruchomieniu tej funkcji."]] },
};

function InformationPage({ path }: { path: string }) {
  const page = content[path] || content["/rejestracja"];
  if (!page) return <NotFound />;
  return <div className="page"><p className="kicker">DobryMistrz.pl / informacje</p><h1 className="page-title">{page.title}</h1><p className="page-lead">{page.lead}</p>{page.paused && <p><span className="status-label">Funkcja wstrzymana</span></p>}<div className="page-body">{page.sections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}{path === "/o-nas" && <section aria-labelledby="intro-page-heading"><h2 id="intro-page-heading">{introCopy.headlineStart} <em>{introCopy.headlineEnd}</em></h2><p>{introCopy.intro}</p><p>{introCopy.purposeIntro}</p><h2>Co przygotowujemy</h2><div className="editorial-grid">{introCopy.purposes.map((item) => <article key={item.number}><span>{item.number} / FUNKCJA PLATFORMY</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div><p>Obecnie działa katalog zawodów. Publiczne profile, zlecenia, rejestracja i sklep pozostają wstrzymane.</p></section>}{path === "/porady" && <><h2>Wybrane poradniki</h2><div className="page-links"><a href={to("/porady/przygotowanie-do-remontu")}>Przygotowanie do remontu</a><a href={to("/porady/rozmowa-z-fachowcem")}>Rozmowa z fachowcem</a><a href={to("/porady/wybor-specjalizacji")}>Wybór specjalizacji</a></div></>}<div className="page-links"><a href={to("/kategorie")}>Przejdź do katalogu</a><a href={to("/kontakt")}>Informacje o kontakcie</a></div></div></div>;
}

function Registration({ role }: { role: string }) {
  if (role === "login") return <div className="page"><p className="kicker">Konto / logowanie</p><h1 className="page-title">Logowanie</h1><p className="page-lead">Dostęp do kont użytkowników pozostaje obecnie wstrzymany.</p><div className="page-body"><span className="status-label">Logowanie wstrzymane</span><h2>Nie można się teraz zalogować.</h2><p>Nie ma aktywnego formularza logowania. Żadne dane konta nie są tutaj pobierane ani zapisywane.</p><div className="page-links"><a href={to("/rejestracja")}>Status rejestracji</a><a href={to("/kontakt")}>Informacje o wsparciu</a></div></div></div>;
  const roles: Record<string,[string,string]> = {
    fachowiec:["Rejestracja fachowca","Rejestracja wymaga ważnego kodu dostępu. Publiczna publikacja profilu pozostaje niedostępna."],
    zlecajacy:["Rejestracja zlecającego","Rejestracja wymaga ważnego kodu dostępu. Publikowanie zleceń pozostaje niedostępne."],
    pracownik:["Rejestracja osoby szukającej pracy","Rejestracja wymaga ważnego kodu dostępu. Publiczne profile pracowników pozostają niedostępne."],
  };
  const [title, lead] = roles[role] || ["Rejestracja z kodem dostępu","Do kontynuacji potrzebny jest ważny kod dostępu."];
  return <div className="page"><p className="kicker">Konto / rejestracja</p><h1 className="page-title">{title}</h1><p className="page-lead">{lead}</p><div className="page-body"><span className="status-label">Wymagany kod dostępu</span><h2>Rejestracja z kodem</h2><p>Kontynuacja rejestracji wymaga ważnego kodu dostępu. Ta strona informacyjna nie zbiera ani nie zapisuje danych; dostęp do procesu rejestracji pozostaje kontrolowany przez kod.</p><div className="page-links">{Object.entries(roles).map(([id,[label]]) => <a key={id} href={to(`/rejestracja/${id}`)}>{label}</a>)}</div></div></div>;
}

const tips: Record<string, [string, string, string]> = {
  "przygotowanie-do-remontu": ["Jak przygotować się do remontu", "Zanim rozpoczną się prace, spisz zakres zadań, priorytety i ograniczenia dotyczące lokalu.", "Zrób listę pomieszczeń, określ kolejność robót i zbierz wymiary. Zarezerwuj czas na decyzje dotyczące materiałów. Uzgodnij, kto odpowiada za zabezpieczenie miejsca, wywóz odpadów i zakupy."],
  "rozmowa-z-fachowcem": ["Rozmowa z fachowcem — o co zapytać", "Dobrze przygotowane pytania pomagają porównać zakres usługi i uniknąć późniejszych nieporozumień.", "Zapytaj, co dokładnie obejmuje wycena, czy zawiera materiały i dojazd, jaki jest przewidywany termin oraz sposób rozliczenia. Ustal, jak będą zatwierdzane dodatkowe prace."],
  "wybor-specjalizacji": ["Jak rozpoznać właściwą specjalizację", "Nazwy zawodów bywają podobne, ale zakres umiejętności i uprawnień może się różnić.", "Zacznij od opisu problemu, a następnie sprawdź katalog i powiązane specjalizacje. Przy pracach regulowanych potwierdź wymagane uprawnienia przed rozpoczęciem współpracy."],
};

function TipDetail({ id }: { id: string }) {
  const [title, lead, body] = tips[id] || ["Porady i wskazówki", "Materiały o planowaniu usług fachowych.", "Wybierz branżę w katalogu, opisz zakres prac i omów warunki przed rozpoczęciem. Publiczne profile i zapytania przez platformę pozostają wstrzymane."];
  return <div className="page"><p className="kicker"><a href={to("/porady")}>Porady</a> / DobryMistrz.pl</p><h1 className="page-title">{title}</h1><p className="page-lead">{lead}</p><div className="page-body"><h2>Praktyczna wskazówka</h2><p>{body}</p><p>Informacje mają charakter ogólny. Dopasuj sposób wykonania do konkretnego miejsca i rodzaju prac.</p><div className="page-links"><a href={to("/porady")}>Wszystkie porady</a><a href={to("/kategorie")}>Przeglądaj kategorie</a></div></div></div>;
}

function NotFound() {
  return <div className="page"><p className="kicker">404 / Nie znaleziono</p><h1 className="page-title">Tej strony <em>tu nie ma.</em></h1><p className="page-lead">Adres może być nieaktualny. Katalog i informacje o platformie pozostają dostępne.</p><a className="button-link" href={to("")}>Wróć na stronę główną <ArrowUpRight size={16} /></a></div>;
}

function App() {
  const path = decodeURIComponent(window.location.pathname).replace(base, "").replace(/\/+$/, "") || "/";
  const categoryParts = path.match(/^\/kategorie\/([^/]+)(?:\/([^/]+))?$/);
  let page: React.ReactNode;
  if (path === "/") page = <Home />;
  else if (path === "/kategorie") page = <CataloguePage />;
  else if (path === "/fachowcy") page = <PausedSearchPage kind="masters" />;
  else if (path === "/gielda-zlecen") page = <PausedSearchPage kind="jobs" />;
  else if (path === "/szukam-pracy") page = <PausedSearchPage kind="workers" />;
  else if (path === "/ogloszenia-fachowcow") page = <AdsBoardPage />;
  else if (categoryParts) page = <CategoryDetail parentSlug={categoryParts[1]} childSlug={categoryParts[2]} />;
  else if (path === "/rejestracja" || path.startsWith("/rejestracja/")) page = <Registration role={path.split("/")[2] || "general"} />;
  else if (path === "/logowanie") page = <Registration role="login" />;
  else if (content[path]) page = <InformationPage path={path} />;
  else if (path.startsWith("/porady/")) page = <TipDetail id={path.split("/")[2]} />;
  else page = <NotFound />;
  const sluggedTitle = path === "/" ? "Polski katalog usług i fachowców" : (content[path]?.title || (path === "/kategorie" ? "Kategorie usług" : "Informacje o usługach fachowych"));
  if (typeof document !== "undefined") {
    document.title = `${sluggedTitle} | DobryMistrz.pl`;
    let description = document.querySelector('meta[name="description"]');
    if (!description) { description = document.createElement("meta"); description.setAttribute("name","description"); document.head.appendChild(description); }
    description.setAttribute("content", path === "/" ? "Polski katalog zawodów i specjalizacji. Poznaj opisy usług fachowych na DobryMistrz.pl." : `Informacje: ${sluggedTitle}. Polski portal DobryMistrz.pl.`);
  }
  return <Shell>{page}</Shell>;
}

export default App;
