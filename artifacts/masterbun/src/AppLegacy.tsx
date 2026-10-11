import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, ChevronDown, CirclePause, Hammer, Menu, Search, ShieldCheck, Sparkles, UsersRound, X } from "lucide-react";
import catalogueData from "./data/category-catalog.ro.json";
import introCopy from "./data/coming-soon-copy.json";
import type { CatalogChild as CatalogChildRecord, CatalogGroup, CatalogParent as CatalogParentRecord } from "./data/catalog-types";

type CatalogParent = CatalogParentRecord & { sourceName?: string };
type CatalogChild = CatalogChildRecord & { sourceName?: string };
type Catalogue = { groups: CatalogGroup[]; parents: CatalogParent[]; children: CatalogChild[] };
const catalogue = catalogueData as unknown as Catalogue;
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const to = (path: string) => `${base}${path ? `/${path.replace(/^\/+|\/+$/g, "")}` : "/"}`;
const slug = (value: string) => value.toLocaleLowerCase("ro-RO").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ș/g, "s").replace(/ş/g, "s").replace(/ț/g, "t").replace(/ţ/g, "t").replace(/ă/g, "a").replace(/â/g, "a").replace(/î/g, "i").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const normalize = (value: string) => slug(value).replace(/-/g, " ");
const hasRomanianLabel = (item: { name: string; sourceName?: string }) => item.name.trim().length > 0 && !/[őű]/i.test(item.name);
const translatedParents = catalogue.parents.filter(hasRomanianLabel);
const translatedChildren = catalogue.children.filter(hasRomanianLabel);
const groups = catalogue.groups.map((group) => ({ ...group, entries: translatedParents.filter((parent) => parent.groupId === group.id) }));

const navigation = [
  ["Acasă", "/"], ["Meșteri", "/mesteri"], ["Bursa de lucrări", "/bursa-de-lucrari"],
  ["Caut loc de muncă", "/caut-loc-de-munca"], ["Sfaturi", "/sfaturi"],
  ["Contact", "/contact"], ["Anunțuri de la meșteri", "/anunturi-meseriasi"],
  ["Piață online și închirieri", "/magazin"], ["Categorii", "/categorii"], ["Adaugă un anunț", "/adauga-anunt"], ["Publicitate", "/publicitate"],
] as const;
const legalLinks = [
  ["Termeni și condiții", "/termeni-si-conditii"], ["Confidențialitate", "/confidentialitate"],
  ["Politica de cookie-uri", "/cookie-uri"], ["Pachete și prețuri", "/pachete"],
  ["Informații legale", "/informatii-legale"], ["Despre noi", "/despre-noi"], ["Reguli de publicare", "/reguli-publicare"],
] as const;
const parentRouteSlug = (parent: CatalogParent) => slug(parent.name);
const childRouteSlug = (parent: CatalogParent, child: CatalogChild) => {
  const nameSlug = slug(child.name);
  const sameSlug = translatedChildren.filter((item) => item.parentId === parent.id && slug(item.name) === nameSlug);
  return sameSlug.length > 1 && sameSlug[0].id !== child.id ? `${nameSlug}-${child.id}` : nameSlug;
};
const categoryPath = (parent: CatalogParent, child?: CatalogChild) => `/categorii/${parentRouteSlug(parent)}${child ? `/${childRouteSlug(parent, child)}` : ""}`;

function Brand() {
  return <a className="mb-brand" href={to("")} aria-label="MasterBun.ro — pagina principală"><span className="mb-mark"><span>MASTER</span>BUN<small>.RO</small></span></a>;
}

function Shell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const path = decodeURIComponent(window.location.pathname).replace(base, "").replace(/\/+$/, "") || "/";
  return <div className="mb-site">
    <a className="mb-skip" href="#main">Sari la conținut</a>
    <header className="mb-header">
      <div className="mb-head-row">
        <Brand />
        <p className="mb-slogan">Să lucrăm împreună!</p>
        <div className="mb-head-actions">
          <a href={to("/autentificare")} className="mb-login">Autentificare <span>· temporar indisponibilă</span></a>
          <a href={to("/inregistrare")} className="mb-register" aria-label="Înregistrare temporar indisponibilă">Înregistrare <span className="mb-pause-mini">în pauză</span></a>
        </div>
        <button className="mb-menu-button" type="button" aria-label={menuOpen ? "Închide meniul" : "Deschide meniul"} aria-expanded={menuOpen} aria-controls="mb-mobile-nav" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </div>
      <nav className="mb-nav" aria-label="Navigare principală">{navigation.map(([label, href]) => <a key={href} href={to(href)} aria-current={path === href ? "page" : undefined}>{label}</a>)}</nav>
      {menuOpen && <nav className="mb-mobile-nav" id="mb-mobile-nav" aria-label="Navigare mobilă">{navigation.map(([label, href]) => <a key={href} href={to(href)} onClick={() => setMenuOpen(false)}>{label}<ArrowUpRight size={15} /></a>)}<a href={to("/autentificare")}>Autentificare — în pauză</a><a href={to("/inregistrare")}>Înregistrare — în pauză</a></nav>}
    </header>
    <div className="mb-status" role="status"><span><CirclePause size={16} /> INFORMAȚIE IMPORTANTĂ</span><p>Catalogul și paginile de informare sunt disponibile. Înscrierile, anunțurile publice și comenzile sunt temporar suspendate.</p></div>
    <main id="main" className="mb-main">{children}</main>
    <Footer />
  </div>;
}

function Footer() {
  return <><section className="mb-network"><div className="mb-footer-top"><div><p className="mb-kicker">Rețeaua noastră</p><h2>Platforme pentru meseriași în Europa.</h2></div><nav aria-label="Platforme din rețea"><a href="https://dobrymistrz.pl/" target="_blank" rel="noopener noreferrer">dobrymistrz.pl <span>Polonia</span><ArrowUpRight size={14} /></a><a href="https://mastrolavoro.it/" target="_blank" rel="noopener noreferrer">mastrolavoro.it <span>Italia</span><ArrowUpRight size={14} /></a><a href="https://www.fachmeister.eu/" target="_blank" rel="noopener noreferrer">fachmeister.eu <span>Austria · Germania</span><ArrowUpRight size={14} /></a><a href="https://www.mojmajstor.eu/" target="_blank" rel="noopener noreferrer">mojmajstor.eu <span>Europa de Sud-Est</span><ArrowUpRight size={14} /></a><span className="mb-network-soon">werkbijons.eu · Țările de Jos — în pregătire</span></nav></div></section><footer className="mb-footer">
    <div className="mb-footer-top">
      <div className="mb-footer-brand"><Brand /><p>Un loc pentru priceperea meseriașilor din România. Explorează catalogul și află cum este gândită platforma.</p><p className="mb-fine">Profilurile publice și anunțurile nu sunt disponibile momentan.</p></div>
      <div><h2>Explorează</h2>{navigation.slice(1).map(([label, href]) => <a key={href} href={to(href)}>{label}</a>)}</div>
      <div><h2>Informații</h2>{legalLinks.map(([label, href]) => <a key={href} href={to(href)}>{label}</a>)}</div>
      <div><h2>Cont și ajutor</h2><a href={to("/inregistrare/meserias")}>Înscriere meseriaș — în pauză</a><a href={to("/inregistrare/client")}>Înscriere client — în pauză</a><a href={to("/inregistrare/lucrator")}>Înscriere lucrător — în pauză</a><a href={to("/contact")}>Contact și suport</a></div>
    </div>
    <div className="mb-footer-bottom"><span>© {new Date().getFullYear()} MasterBun.ro</span><span>Portal informativ pentru România</span><a href="#main">Înapoi sus ↑</a></div>
  </footer></>;
}

const heroDirections = [
  { id:"masters", label:"Meseriași", compact:["Meseriași"], kicker:"01 / CĂUTARE MESERIAȘI", title:"Priceperea începe cu omul potrivit.", text:"Explorează meseriile și specializările. Profilurile publice sunt în pauză.", action:"Despre căutarea meseriașilor", href:"/mesteri", image:"hero-carpenter.jpg", alt:"Tâmplar la lucru într-un atelier" },
  { id:"jobs", label:"Bursa de lucrări", compact:["Bursa de","lucrări"], kicker:"02 / LUCRĂRI ȘI PROIECTE", title:"O lucrare începe cu detalii clare.", text:"Află cum este gândită bursa. Publicarea anunțurilor este suspendată.", action:"Deschide bursa de lucrări", href:"/bursa-de-lucrari", image:"hero-garden.jpg", alt:"Amenajarea unei grădini — imagine ilustrativă" },
  { id:"workers", label:"Caut loc de muncă", compact:["Caut loc","de muncă"], kicker:"03 / OPORTUNITĂȚI PROFESIONALE", title:"Experiența merită să fie văzută.", text:"Informații pentru persoanele aflate în căutarea unui loc de muncă. Înscrierile sunt suspendate.", action:"Despre secțiunea lucrătorilor", href:"/caut-loc-de-munca", image:"hero-jobseeker.jpg", alt:"Meșter profesionist — imagine ilustrativă" },
  { id:"ads", label:"Anunțuri de la meseriași", compact:["Anunțuri de la","meseriași"], kicker:"04 / PREZENTĂRI ȘI OFERTE", title:"Munca bună vorbește prin rezultate.", text:"Consultă informațiile despre anunțurile profesionale. Publicarea este suspendată.", action:"Despre anunțurile meseriașilor", href:"/anunturi-meseriasi", image:"hero-masters.jpg", alt:"Meseriași consultând împreună un plan" },
  { id:"shop", label:"Piață online și închirieri", compact:["Piață online", "și închirieri"], kicker:"05 / PIAȚĂ ONLINE ȘI ÎNCHIRIERI", title:"Un loc pentru scule și materiale.", text:"Piața online și închirierile sunt prezentate informativ. Produsele, comenzile și plățile nu sunt active.", action:"Despre piața online și închirieri", href:"/magazin", image:"hero-shop.jpg", alt:"Scule și materiale într-un atelier" },
];

function Hero() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const item = heroDirections[active];
  const rotationPaused = hovered || focused || reducedMotion;
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (rotationPaused) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % heroDirections.length), 8500);
    return () => window.clearTimeout(timer);
  }, [active, rotationPaused]);
  return <section className={`hero direction-hero mb-hero${rotationPaused ? " is-paused" : ""}`} aria-label="Cele cinci direcții MasterBun.ro" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
    <div className="direction-hero-left">
      <header className="direction-hero-intro"><div><p>MASTERBUN.RO / DESCOPERĂ</p><h1>Încotro <em>pornim?</em></h1></div><span>01 — 05</span></header>
      <nav className="direction-hero-menu" aria-label="Alege o secțiune">{heroDirections.map((direction,index)=><button key={direction.id} type="button" className={`direction-hero-choice${index === active ? " is-active" : ""}`} aria-pressed={index === active} onFocus={() => setActive(index)} onClick={() => setActive(index)}><span className="direction-hero-choice-image" style={{backgroundImage:`url("${to(`/images/${direction.image}`)}")`}} aria-hidden="true" /><span className="direction-hero-choice-label">{direction.compact.map((line)=><span key={line}>{line}</span>)}</span><span className="direction-hero-choice-number">0{index + 1}</span></button>)}</nav>
    </div>
    <div className="direction-hero-media" key={item.id}><img src={to(`/images/${item.image}`)} alt={item.alt} fetchPriority={active === 0 ? "high" : "auto"} /><div className="direction-hero-shade" /><div className="direction-hero-topline"><span>CINCI DIRECȚII. UN SINGUR LOC.</span><span>0{active + 1} / 05</span></div><div className="direction-hero-story"><p>{item.kicker} · FUNCȚIE ÎN PAUZĂ</p><h2>{item.title}</h2><span>{item.text}</span><a href={to(item.href)}>{item.action}<ArrowUpRight size={18} /></a></div></div>
  </section>;
}

function AdSlot({ label }: { label: string }) {
  return <aside className="mb-ad-slot"><span>SPAȚIU PUBLICITAR · {label}</span><p>Materialele publicitare vor fi afișate aici după aprobarea și activarea campaniilor.</p></aside>;
}

function Home() {
  return <>
    <Hero />
    <AdSlot label="PRINCIPAL" />
    <div className="mb-brand-ribbon"><span>MASTERBUN · CĂUTARE ȘI INFORMARE</span><strong>Meseria începe cu priceperea.</strong></div>
    <section className="mb-promotions"><div className="mb-wrap"><div className="mb-section-heading"><div><p className="mb-kicker">Noutăți și oferte</p><h2>Informații reale.<br /><em>Fără anunțuri inventate.</em></h2></div><p className="mb-heading-aside">Aici vor apărea noutăți și oferte active. Momentan nu este publicat niciun material editorial sau promoțional.</p></div><div className="mb-promo-empty"><img src={to("/images/hero-carpenter.jpg")} alt="Tâmplar la lucru într-un atelier — imagine ilustrativă" loading="lazy" /><div><span className="mb-status-tag">NU EXISTĂ OFERTE ACTIVE</span><h3>Orientarea nu trebuie să aștepte reclamele.</h3><p>Explorează meseriile și informațiile despre platformă. Orice material publicitar va fi afișat numai după aprobare și activare.</p><a className="mb-text-link" href={to("/categorii")}>Răsfoiește meseriile <ArrowUpRight size={15} /></a><span className="mb-caption">Fotografie ilustrativă, nu profil de utilizator sau ofertă.</span></div></div></div></section>
    <section className="mb-home-categories">
      <div className="mb-wrap">
        <div className="mb-section-heading"><div><p className="mb-kicker">Un catalog făcut pentru orientare</p><h2>Găsește-ți locul<br /><em>printre meserii.</em></h2></div><div className="mb-heading-aside"><p>Răsfoiește categoriile românești și descoperă ce include fiecare specializare. Fără profiluri inventate și fără oferte de probă.</p><a className="mb-text-link" href={to("/categorii")}>Catalogul complet <ArrowUpRight size={16} /></a></div></div>
        <div className="mb-group-grid">{groups.map((group, index) => <a className="mb-group-tile" href={to("/categorii")} key={group.id}><span className="mb-group-number">0{index + 1} / DOMENIU</span><h3>{group.name}</h3><p>{group.entries.length} categorii profesionale</p><ArrowUpRight className="mb-group-arrow" size={20} /></a>)}</div>
      </div>
    </section>
    <section className="mb-editorial mb-editorial-light">
      <div className="mb-wrap mb-editorial-grid">
        <figure className="mb-editorial-image"><img src={to("/images/hero-masters.jpg")} alt="Meseriași la lucru — imagine ilustrativă" loading="lazy" /><figcaption>Imagine ilustrativă · varietatea meseriilor</figcaption></figure>
        <div className="mb-editorial-copy"><p className="mb-kicker">Înainte de prima discuție</p><h2>Alegerea potrivită începe cu <em>informații clare.</em></h2><p>În catalog găsești denumiri și descrieri ale meseriilor și specializărilor. Înțelegerea lucrării te ajută să formulezi cerințe mai clare și să compari corect soluțiile.</p><div className="mb-step-list"><span><b>01</b> Înțelege lucrarea</span><span><b>02</b> Explorează specializările</span><span><b>03</b> Pregătește detaliile</span></div><a className="mb-button mb-button-outline" href={to("/categorii")}>Deschide catalogul <ArrowRight size={17} /></a></div>
      </div>
    </section>
    <section className="mb-paused-band"><div className="mb-wrap"><div className="mb-section-heading"><div><p className="mb-kicker">Starea platformei · actualizat</p><h2>Ce poți consulta.<br /><em>Ce rămâne în pauză.</em></h2></div><p className="mb-heading-aside">Portalul nu afișează profiluri de probă, anunțuri de test sau produse fictive. Acestea sunt condițiile publice de acum.</p></div><div className="mb-status-ledger"><article><span>01 / DISPONIBIL</span><h3>Catalogul meseriilor</h3><p>Descrieri românești pentru categorii și specializări, cu pagini dedicate fiecăreia.</p><a href={to("/categorii")}>Răsfoiește catalogul <ArrowUpRight size={15} /></a></article><article><span>02 / ÎN PAUZĂ</span><h3>Profiluri și căutări</h3><p>Nu sunt afișate profiluri publice de meseriaș sau persoane aflate în căutarea unui loc de muncă.</p><a href={to("/mesteri")}>Despre secțiunea meseriașilor <ArrowUpRight size={15} /></a></article><article><span>03 / ÎN PAUZĂ</span><h3>Anunțuri și înscrieri</h3><p>Publicarea lucrărilor, răspunsurile la anunțuri și crearea conturilor sunt suspendate.</p><a href={to("/inregistrare")}>Detalii despre înscriere <ArrowUpRight size={15} /></a></article></div></div></section>
    <section className="mb-jobs"><div className="mb-wrap"><div className="mb-jobs-head"><div><p className="mb-kicker">Bursa de lucrări</p><h2>Oportunități, când va fi activă.</h2><p>Nu există momentan anunțuri publice de lucru.</p></div><a className="mb-text-link" href={to("/bursa-de-lucrari")}>Cum va funcționa <ArrowUpRight size={16} /></a></div><div className="mb-empty-job"><div className="mb-empty-icon"><BriefcaseBusiness /></div><div><span className="mb-status-tag">PUBLICAREA ESTE SUSPENDATĂ</span><h3>Nu sunt lucrări disponibile acum.</h3><p>Trimiterea și afișarea lucrărilor sunt oprite temporar. Pagina explică scopul bursei, fără să colecteze date.</p></div><a href={to("/bursa-de-lucrari")} aria-label="Află despre Bursa de lucrări"><ArrowUpRight /></a></div></div></section>
    <HowItWorks />
    <section className="mb-audiences"><div className="mb-wrap"><div className="mb-section-heading"><div><p className="mb-kicker">Trei perspective. Un loc de întâlnire.</p><h2>Pentru cine pregătim<br /><em>MasterBun.ro?</em></h2></div><p className="mb-heading-aside">Înscrierile sunt suspendate. Paginile de mai jos explică rolurile platformei și starea lor actuală.</p></div><div className="mb-audience-grid">
      {[{n:"01",title:"Sunt meseriaș",copy:"O prezentare pentru meserii, servicii și lucrări realizate.",img:"hero-carpenter.jpg",url:"/inregistrare/meserias"},{n:"02",title:"Caut un loc de muncă",copy:"O cale de a face cunoscute experiența și disponibilitatea profesională.",img:"hero-jobseeker.jpg",url:"/inregistrare/lucrator"},{n:"03",title:"Am o lucrare",copy:"Un spațiu pentru descrierea proiectelor și găsirea unui specialist.",img:"hero-garden.jpg",url:"/inregistrare/client"}].map((item) => <a className="mb-audience" href={to(item.url)} key={item.n}><img src={to(`/images/${item.img}`)} alt={`${item.title} — imagine ilustrativă`} loading="lazy" /><div><span>{item.n} / MASTERBUN</span><h3>{item.title}</h3><p>{item.copy}</p><strong>Înscrieri în pauză <ArrowUpRight size={14} /></strong></div></a>)}</div><p className="mb-caption">Fotografiile sunt ilustrații și nu reprezintă profiluri de utilizatori înregistrați.</p></div></section>
    <section className="mb-stats"><div className="mb-wrap mb-stats-grid"><div><strong>{translatedParents.length}</strong><span>categorii românești afișate</span></div><div><strong>{groups.length}</strong><span>domenii de activitate</span></div><div><strong>0</strong><span>profiluri publice</span></div><div><strong>0</strong><span>anunțuri publice</span></div></div></section>
    <section className="mb-featured"><div className="mb-wrap mb-featured-grid"><div><p className="mb-kicker">Meseriași recomandați</p><h2>Locul lor este pregătit.<br /><em>Profilurile nu sunt publice.</em></h2><p>Nu prezentăm persoane ori recenzii inventate. Consultă categoriile pentru a afla mai multe despre meserii și serviciile incluse.</p><a className="mb-button mb-button-outline" href={to("/mesteri")}>Despre căutarea meseriașilor <ArrowRight size={16} /></a></div><figure><img src={to("/images/prof-villanyszerelo.png")} alt="Ilustrație cu un electrician la lucru, nu un profil public" loading="lazy" /><figcaption><BadgeCheck size={15} /> Ilustrație editorială · fără profil asociat</figcaption></figure></div></section>
    <PricingSection />
    <section className="mb-home-categories mb-cat-teaser"><div className="mb-wrap"><div className="mb-section-heading"><div><p className="mb-kicker">Meserii și specializări</p><h2>Găsește categoria<br /><em>care te interesează.</em></h2></div><div className="mb-heading-aside"><p>Catalogul românesc este sursa autorizată pentru denumiri și descrieri. Fiecare meserie are o pagină dedicată.</p><a className="mb-text-link" href={to("/categorii")}>Toate categoriile <ArrowUpRight size={16} /></a></div></div><div className="mb-category-preview">{groups.flatMap((group) => group.entries.slice(0, 3)).slice(0, 9).map((item, index) => <a href={to(categoryPath(item))} key={item.id}><span>0{index + 1}</span><strong>{item.name}</strong><ArrowUpRight size={15} /></a>)}</div></div></section>
    <AdSlot label="CAMPANII APROBATE" />
    <section className="mb-info-links"><div className="mb-wrap"><div className="mb-section-heading"><div><p className="mb-kicker">Informații utile</p><h2>Detaliile contează.</h2></div><p className="mb-heading-aside">Citește despre platformă, starea serviciilor și condițiile de utilizare.</p></div><div className="mb-info-grid">{[["01 / CINE SUNTEM","Despre noi","Misiunea și direcția MasterBun.ro.","/despre-noi"],["02 / AI O ÎNTREBARE?","Contact","Informații despre suport și disponibilitate.","/contact"],["03 / TRANSPARENȚĂ","Pachete și prețuri","Detalii despre pachete; achizițiile sunt suspendate.","/pachete"]].map(([meta,title,copy,url])=><a href={to(url)} key={url}><span>{meta}</span><h3>{title} ↗</h3><p>{copy}</p></a>)}</div></div></section>
    <section className="mb-insurance"><div className="mb-wrap mb-insurance-grid"><div><p className="mb-kicker">Informații despre asigurare</p><h2>Protecție pentru locuință, bunuri și <em>mai mult.</em></h2><p>Pagina de informare despre asigurări face parte din structura platformei. Solicitările de ofertă și transmiterea datelor personale nu sunt active.</p><div className="mb-insurance-types"><span>Locuință</span><span>Bunuri</span><span>Autovehicul</span><span>Dronă</span><span>Viață</span><span>Sănătate</span></div></div><aside><ShieldCheck /><span>FORMULAR SUSPENDAT</span><h3>Nu colectăm solicitări de asigurare.</h3><p>Nu introduce date personale pentru o ofertă: formularul nu este disponibil. Detaliile unui partener sau ale unei oferte nu sunt confirmate aici.</p><a href={to("/contact")}>Starea serviciilor și contact <ArrowUpRight size={15} /></a></aside></div></section>
  </>;
}

function HowItWorks() {
  return <section className="mb-how"><div className="mb-wrap"><p className="mb-kicker">Cum funcționează</p><div className="mb-how-head"><h2>Drumul de la idee<br />la <em>lucrare terminată.</em></h2><p>Etapele descriu funcțiile planificate. Trimiterea de cereri și crearea de conturi nu sunt disponibile momentan.</p></div><div className="mb-how-steps">{[["01","Descrie proiectul","Notează lucrarea, domeniul și detaliile importante."],["02","Explorează meseriile","Consultă specializările din catalog și clarifică ce presupun."],["03","Stabilește detaliile","Discută condițiile, etapele și responsabilitățile înainte de începere."]].map(([num,title,body])=><article key={num}><span>{num}</span><h3>{title}</h3><p>{body}</p><small><CirclePause size={13} /> Funcție publică în pauză</small></article>)}</div></div></section>;
}

const plans = [
  { name: "Minimalista", desc: "O prezentare profesională de bază.", points: ["Prezentare profesională", "Date de contact"] },
  { name: "Profi", desc: "Un profil profesional cu informații extinse.", points: ["Prezentare detaliată", "Posibilitatea de a prezenta fotografii de referință"] },
  { name: "Maximalist", desc: "Opțiuni extinse pentru prezentarea activității.", points: ["Prezentare profesională extinsă", "Posibilitatea de a include materiale de referință suplimentare"] },
];
function PricingSection() {
  const [selectedPlan,setSelectedPlan] = useState<(typeof plans)[number] | "lucky" | null>(null);
  return <section className="mb-pricing" id="pachete"><div className="mb-wrap"><div className="mb-pricing-intro"><p className="mb-kicker">Pachete și prețuri</p><h2>Alege nivelul potrivit<br /><em>de prezentare.</em></h2><p>Pachetele descriu opțiunile de profil planificate. Cele trei planuri plătite au o durată planificată de 12 luni. Înscrierile și achizițiile sunt oprite; nu există plăți disponibile aici.</p></div><div className="mb-plan-grid">{plans.map((plan,index)=><article key={plan.name}><span className="mb-plan-index">0{index+1} / PROFIL</span><div className="mb-plan-icon">{index === 0 ? <ShieldCheck /> : index === 1 ? <Sparkles /> : <Hammer />}</div><h3>{plan.name}</h3><p>{plan.desc}</p><strong>Ce include</strong><ul>{plan.points.map((point)=><li key={point}><span>+</span>{point}</li>)}</ul><span className="mb-plan-paused">Înscriere și cumpărare suspendate</span><button className="mb-plan-detail" type="button" onClick={()=>setSelectedPlan(plan)}>Detalii pachet <ArrowUpRight size={14} /></button></article>)}</div><div className="mb-lucky-plan"><div><span className="mb-kicker">Pachet special · primele 600 de profiluri</span><h3>Pachetul Norocos</h3><p>Primele 600 de profiluri primesc 6 luni de înregistrare gratuită. Unele profiluri norocoase pot primi încă 2, 3, 4 sau chiar 6 luni bonus.</p><span>Disponibilitatea se confirmă la reluarea înscrierilor.</span><button type="button" className="mb-lucky-detail" onClick={()=>setSelectedPlan("lucky")}>Detalii despre pachetul special <ArrowUpRight size={14} /></button></div><div className="mb-lucky-seal">600<small>PROFILURI</small></div></div><a className="mb-text-link" href={to("/pachete")}>Toate informațiile despre pachete <ArrowUpRight size={16} /></a></div>{selectedPlan && <div className="mb-dialog-backdrop" role="presentation" onClick={(event)=>{if(event.target === event.currentTarget) setSelectedPlan(null);}} onKeyDown={(event)=>{if(event.key === "Escape") setSelectedPlan(null);}}><section className="mb-plan-dialog" role="dialog" aria-modal="true" aria-labelledby="plan-dialog-title"><button className="mb-dialog-close" type="button" aria-label="Închide detaliile pachetului" onClick={()=>setSelectedPlan(null)}><X size={18} /></button><p className="mb-kicker">PACHET MASTERBUN · INFORMAȚII</p><h2 id="plan-dialog-title">{selectedPlan === "lucky" ? "Pachetul Norocos" : selectedPlan.name}</h2><p>{selectedPlan === "lucky" ? "Primele 600 de profiluri beneficiază de 6 luni gratuite. Unele profiluri pot primi încă 2, 3, 4 sau chiar 6 luni bonus." : selectedPlan.desc}</p>{selectedPlan !== "lucky" && <ul>{selectedPlan.points.map((point)=><li key={point}><span>+</span>{point}</li>)}</ul>}<div className="mb-dialog-notice"><CirclePause size={17} /><span>Durata pachetelor plătite este de 12 luni. Trimiterea unei cereri nu garantează activarea sau publicarea imediată; profilurile sunt verificate. Înscrierile și plățile sunt suspendate până la reluarea serviciului.</span></div><button className="mb-button mb-button-orange" type="button" onClick={()=>setSelectedPlan(null)}>Am înțeles</button></section></div>}</section>;
}

function CataloguePage() {
  const [query,setQuery] = useState("");
  const [groupId,setGroupId] = useState("all");
  const shown = useMemo(() => catalogue.groups.filter((group) => groupId === "all" || group.id === groupId).map((group)=>({group, entries: translatedParents.filter((parent)=>parent.groupId === group.id).map((parent)=>({parent,children:translatedChildren.filter((child)=>child.parentId === parent.id)})).filter(({parent,children})=>!query || normalize(`${parent.name} ${parent.shortDescription} ${parent.description} ${children.map((child)=>`${child.name} ${child.shortDescription} ${child.description}`).join(" ")}`).includes(normalize(query)))})).filter((group)=>group.entries.length),[query,groupId]);
  const count = shown.reduce((total,group)=>total+group.entries.length,0);
   return <div className="mb-page"><p className="mb-breadcrumb"><a href={to("")}>Acasă</a> / Catalogul meseriilor</p><p className="mb-kicker">Catalogul meseriilor · România</p><h1 className="mb-page-title">Categorii de <em>servicii.</em></h1><p className="mb-page-lead">Sunt afișate denumirile și descrierile cu text românesc în catalog. Înregistrările fără traducere română confirmată nu sunt înlocuite cu text în limba sursă.</p>
    <div className="mb-catalog-tools"><label><Search size={19} /><input type="search" value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Caută o meserie sau un serviciu" aria-label="Caută în catalogul meseriilor" /></label><div className="mb-filter-row"><button type="button" aria-pressed={groupId === "all"} onClick={()=>setGroupId("all")}>Toate domeniile</button>{catalogue.groups.map((group)=><button key={group.id} type="button" aria-pressed={groupId === group.id} onClick={()=>setGroupId(groupId === group.id ? "all" : group.id)}>{group.name}</button>)}</div></div>
     <p className="mb-results" role="status"><strong>{count}</strong> categorii cu traducere română afișate</p>
    {!shown.length ? <div className="mb-empty"><Search /><h2>Nu am găsit rezultate.</h2><p>Încearcă un alt termen ori selectează „Toate domeniile”.</p><button onClick={()=>{setQuery("");setGroupId("all");}}>Resetează căutarea</button></div> : shown.map(({group,entries},index)=><section className="mb-catalog-group" id={`domeniu-${group.id}`} key={group.id}><div className="mb-catalog-group-head"><span>0{index+1}</span><h2>{group.name}</h2><small>{entries.length} categorii</small></div><div className="mb-catalog-list">{entries.map(({parent,children})=><article className="mb-catalog-item" key={parent.id}><div><a href={to(categoryPath(parent))}><h3>{parent.name}</h3></a><p>{parent.shortDescription}</p><span>{children.length ? `${children.length} specializări` : "Descriere de meserie"}</span></div><a className="mb-open-category" href={to(categoryPath(parent))} aria-label={`Detalii: ${parent.name}`}><ArrowUpRight size={18} /></a>{children.length > 0 && <details><summary>Vezi specializările <ChevronDown size={14} /></summary><div className="mb-child-links">{children.map((child)=><a href={to(categoryPath(parent,child))} key={child.id}>{child.name}<ArrowUpRight size={13} /></a>)}</div></details>}</article>)}</div></section>)}
  </div>;
}

function CategoryDetail({ parentSlug, childSlug }: { parentSlug:string; childSlug?:string }) {
  const parent = translatedParents.find((item)=>parentRouteSlug(item) === parentSlug);
  const child = parent && childSlug ? translatedChildren.find((item)=>item.parentId === parent.id && childRouteSlug(parent, item) === childSlug) : undefined;
  if (!parent || (childSlug && !child)) return <NotFound />;
  const siblings = translatedChildren.filter((item)=>item.parentId === parent.id);
  const heading = child?.name || parent.name;
  return <div className="mb-page"><p className="mb-breadcrumb"><a href={to("")}>Acasă</a> / <a href={to("/categorii")}>Categorii</a> / <a href={to(categoryPath(parent))}>{parent.name}</a>{child ? ` / ${child.name}` : ""}</p><p className="mb-kicker">{groups.find((group)=>group.id === parent.groupId)?.name || "Catalogul meseriilor"} · descriere profesională</p><h1 className="mb-page-title">{heading}</h1><p className="mb-page-lead">{child?.shortDescription || parent.shortDescription}</p><div className="mb-detail-layout"><article className="mb-detail-copy"><span className="mb-detail-label">ARIA LUCRĂRILOR</span><h2>Ce presupune această specializare?</h2><p>{child?.description || parent.description || parent.shortDescription}</p><div className="mb-detail-note"><CirclePause /><div><strong>Profilurile publice sunt în pauză.</strong><p>Pagina oferă informații despre meserie. Căutarea și contactarea unui profesionist prin platformă nu sunt disponibile acum.</p></div></div>{!child && siblings.length > 0 && <><h2>Specializări înrudite</h2><div className="mb-related-list">{siblings.map((item)=><a href={to(categoryPath(parent,item))} key={item.id}><span>{item.name}</span><ArrowUpRight size={15} /></a>)}</div></>}</article><aside className="mb-detail-aside"><span>CATALOG MASTERBUN</span><strong>{childrenFor(parent.id).length}</strong><p>specializări în această categorie</p><a href={to("/categorii")}>Înapoi la toate categoriile <ArrowRight size={15} /></a></aside></div><div className="mb-page-links"><a href={to("/sfaturi")}>Sfaturi pentru proiectul tău <ArrowUpRight size={14} /></a><a href={to("/contact")}>Informații și suport <ArrowUpRight size={14} /></a></div></div>;
}
function childrenFor(parentId:string) { return translatedChildren.filter((child)=>child.parentId === parentId); }

const infoPages: Record<string,{title:string;lead:string; sections:[string,string][];paused?:boolean}> = {
  "/mesteri":{title:"Căutare meseriași",lead:"Secțiunea este dedicată prezentării meseriașilor și căutării de servicii. Profilurile și căutarea publică sunt temporar suspendate.",paused:true,sections:[["Nu afișăm profiluri de probă","Lista meseriașilor nu conține profiluri publice active. Nu folosim persoane, fotografii de profil sau evaluări fictive."],["Catalogul rămâne disponibil","Consultă categoriile pentru a înțelege domeniile și specializările înainte de reluarea funcției."]]},
  "/bursa-de-lucrari":{title:"Bursa de lucrări",lead:"Informații despre spațiul planificat pentru lucrări și colaborări între clienți și meseriași.",paused:true,sections:[["Publicarea este suspendată","Nu poți adăuga lucrări noi și nu există anunțuri active la care să răspunzi. Această pagină nu colectează cereri."],["Cum este gândită bursa","Un client va putea descrie lucrarea, categoria și localitatea. Meseriașii vor putea consulta descrierea și decide dacă răspund. Trimiterea anunțurilor va fi disponibilă doar după activarea serviciului."]]},
  "/caut-loc-de-munca":{title:"Caut un loc de muncă",lead:"O secțiune planificată pentru persoanele care își prezintă experiența și caută oportunități profesionale.",paused:true,sections:[["Profilurile de lucrători sunt suspendate","Nu există profiluri publice și nu este activă căutarea de candidați. Înscrierea persoanelor aflate în căutarea unui loc de muncă este indisponibilă."],["Informează-te despre meserii","Explorează catalogul românesc de meserii și specializări."]]},
  "/adauga-anunt":{title:"Adaugă un anunț",lead:"Publicarea lucrărilor și a anunțurilor de servicii este suspendată temporar.",paused:true,sections:[["Nu primim anunțuri","Formularul de publicare nu este disponibil. Nu se transmit și nu se salvează date."],["Ce rămâne disponibil","Poți consulta catalogul de servicii și regulile de publicare."]]},
  "/anunturi-meseriasi":{title:"Anunțuri de la meseriași",lead:"Spațiu planificat pentru prezentări și oferte publicate de meseriași.",paused:true,sections:[["Nu există anunțuri publice","Adăugarea și consultarea anunțurilor promoționale sunt suspendate. Nu prezentăm materiale fictive."],["Înscriere suspendată","Publicarea de conținut va fi disponibilă după reluarea serviciului."]]},
  "/publicitate":{title:"Publicitate și colaborări",lead:"Informații despre spațiile publicitare și posibilitățile de promovare pe MasterBun.ro.",paused:true,sections:[["Campanii aprobate","Materialele publicitare apar numai după aprobarea și activarea campaniei. Sloturile neocupate sunt marcate ca spații disponibile, nu ca parteneriate active."],["Solicitări momentan indisponibile","Nu este activ formularul de rezervare sau cumpărare a unui spațiu publicitar. Pentru clarificări, consultă pagina de contact."]]},
  "/magazin":{title:"Piață online și închirieri",lead:"Piața online și închirierile prezentate pe platformă nu sunt deschise.",paused:true,sections:[["Comenzile sunt suspendate","Nu există produse disponibile pentru cumpărare. Nu pot fi plasate comenzi și nu sunt procesate plăți."],["Disponibilitate","Informațiile despre produse și condițiile de vânzare vor fi publicate după activarea serviciului."]]},
  "/sfaturi":{title:"Sfaturi și ghiduri",lead:"Informații practice pentru planificarea lucrărilor, alegerea specializărilor și pregătirea discuției cu un meseriaș.",sections:[["Pregătește descrierea lucrării","Notează ce trebuie făcut, dimensiunile, termenul dorit și eventualele constrângeri ale spațiului."],["Clarifică oferta înainte de începere","Discută materialele, cine le cumpără, etapele, termenul și modul de plată. Confirmă în scris ce include oferta."],["Alege în funcție de lucrare","Compară domeniul, experiența relevantă, soluția propusă și condițiile, nu doar prețul. Verifică autorizațiile acolo unde natura lucrării o cere."],["Folosește catalogul","Denumirile și descrierile specializărilor te ajută să restrângi tipul de serviciu de care ai nevoie."]]},
  "/contact":{title:"Contact și suport",lead:"Ai întrebări despre platformă, catalog sau disponibilitatea funcțiilor? Informațiile publice despre suport sunt prezentate aici.",sections:[["Formularul de contact este inactiv","Nu afișăm un formular care nu poate trimite mesaje și nu colectăm date de contact prin această versiune."],["Starea serviciilor","Catalogul și paginile de informare sunt disponibile. Profilurile, publicarea anunțurilor, înscrierea și cumpărăturile sunt suspendate."]]},
  "/despre-noi":{title:"Despre MasterBun.ro",lead:"Un portal românesc gândit pentru meserii, lucrări și oamenii care apreciază lucrul bine făcut.",sections:[["Lucrul bine făcut merită să fie găsit","MasterBun își propune să apropie meseriașii, clienții și persoanele care caută oportunități profesionale. Catalogul pune la dispoziție denumiri și explicații pentru meserii și specializări."],["O platformă cu mai multe perspective","În funcție de rol, utilizatorii vor putea prezenta servicii, descrie lucrări, căuta oportunități de angajare sau publica anunțuri. Aceste funcții sunt în prezent suspendate."],["Catalog și transparență","În etapa actuală, catalogul de meserii și paginile informative pot fi consultate fără cont. Nu afișăm profiluri ori lucrări fictive."]]},
  "/pachete":{title:"Pachete și prețuri",lead:"Informații despre pachetele de profil planificate pentru meseriași. Nu sunt active tarife pentru cumpărare.",sections:[["Durata planificată","Cele trei pachete plătite sunt prevăzute pentru o perioadă de 12 luni. Trimiterea unei cereri nu înseamnă activarea automată ori publicarea imediată a profilului; informațiile trebuie verificate de un administrator."],["Minimalist","Prezentare profesională de bază, cu date de contact."],["Profi","Prezentare mai detaliată și posibilitatea de a include fotografii de referință."],["Maximalist","Opțiuni extinse de prezentare și materiale suplimentare de referință."],["Pachetul Norocos","Primele 600 de profiluri sunt prevăzute cu 6 luni de înregistrare gratuită. Unele profiluri pot primi suplimentar 2, 3, 4 sau chiar 6 luni. Înscrierile nu sunt disponibile în acest moment."],["Achizițiile sunt suspendate","Pachetele sunt prezentate doar cu titlu informativ. Nu afișăm prețuri neconfirmate și nu există opțiuni de plată active."]]},
  "/termeni-si-conditii":{title:"Termeni și condiții",lead:"Informații despre utilizarea publică a MasterBun.ro.",sections:[["Conținut disponibil","În prezent, site-ul oferă materiale informative și catalogul românesc de meserii și specializări."],["Funcții suspendate","Crearea conturilor, publicarea profilurilor și anunțurilor, comunicarea prin platformă și comenzile sunt dezactivate."],["Document juridic","Termenii compleți ai serviciilor trebuie confirmați și publicați de operator înainte de activarea funcțiilor care presupun conturi sau tranzacții."]]},
  "/confidentialitate":{title:"Confidențialitatea datelor",lead:"Informații despre datele personale și utilizarea MasterBun.ro.",sections:[["Navigarea în catalog","Consultarea catalogului nu necesită un cont. Formularele de înscriere, publicare și contact nu sunt active în această versiune."],["Operator și prelucrare","Identitatea operatorului, temeiurile juridice, perioadele de păstrare și drepturile persoanelor trebuie completate și verificate de operator înaintea colectării de date."]]},
  "/cookie-uri":{title:"Politica de cookie-uri",lead:"Informații despre cookie-urile și tehnologiile folosite de site.",sections:[["Funcționarea site-ului","Pot fi utilizate setări tehnice necesare funcționării și securității. Nu afișăm un panou fictiv de consimțământ."],["Analiză și marketing","Lista tehnologiilor și modul de gestionare a consimțământului trebuie confirmate de operator înainte de activarea funcțiilor respective."]]},
  "/informatii-legale":{title:"Informații legale",lead:"Datele operatorului și informații legale destinate utilizatorilor.",sections:[["Datele operatorului","Datele de identificare și adresa operatorului nu sunt furnizate în sursa publică disponibilă pentru această adaptare. Nu publicăm date demonstrative drept informații reale."],["Publicare înainte de lansare","Operatorul trebuie să completeze datele societății, adresa, identificatorii de înregistrare și un canal legal de contact înainte de activarea serviciilor."]]},
  "/reguli-publicare":{title:"Reguli de publicare",lead:"Principii pentru profilurile, anunțurile și ofertele publicate pe platformă.",sections:[["Publicarea este suspendată","Adăugarea și editarea profilurilor, anunțurilor și ofertelor nu sunt disponibile momentan."],["Principii pentru reluarea serviciului","Conținutul publicat va trebui să fie legal, autentic, relevant pentru servicii și să respecte drepturile celorlalți. Regulile complete necesită confirmarea operatorului."]]},
};

function PausedMarketplacePage({kind}:{kind:"jobs"|"masters"|"workers"}) {
  const searchParams = new URLSearchParams(window.location.hash.includes("?") ? window.location.hash.split("?")[1] : window.location.search);
  const requestedCategory = searchParams.get("category") || "";
  const requestedRegion = searchParams.get("region") || searchParams.get("county") || "";
  const selectedCategory = translatedParents.find((item)=>item.id === requestedCategory || slug(item.name) === slug(requestedCategory));
  const config = {
    jobs: {title:"Bursa de lucrări",kicker:"LUCRĂRI PENTRU MESERIAȘI",lead:"O bursă de anunțuri pentru lucrări, colaborări și proiecte locale.",label:"Nu sunt lucrări publice disponibile.",search:"Căutarea lucrărilor este suspendată.",next:"Cum va putea fi folosită bursa",explain:"Clienții vor descrie tipul de lucrare, domeniul și localitatea. Meseriașii vor putea consulta detaliile și decide dacă răspund.",image:"hero-garden.jpg"},
    masters: {title:"Căutare meseriași",kicker:"DIRECTOR DE PROFESIONIȘTI",lead:"O secțiune de prezentare a meseriașilor și a domeniilor lor de activitate.",label:"Nu sunt profiluri de meseriași publice.",search:"Căutarea profesioniștilor este suspendată.",next:"Începe cu domeniul lucrării",explain:"Catalogul de categorii descrie meseriile și specializările, fără să afișeze persoane sau evaluări de utilizator.",image:"hero-carpenter.jpg"},
    workers: {title:"Persoane în căutarea unui loc de muncă",kicker:"DIRECTOR DE CANDIDAȚI",lead:"O secțiune planificată pentru experiența profesională și oportunitățile de lucru.",label:"Nu sunt profiluri de lucrători publice.",search:"Căutarea candidaților este suspendată.",next:"Explorează meseriile",explain:"Catalogul românesc prezintă categorii și specializări disponibile pentru orientare profesională.",image:"hero-jobseeker.jpg"},
  }[kind];
  return <div className="mb-marketplace"><header className="mb-market-hero"><img src={to(`/images/${config.image}`)} alt="" /><div className="mb-market-overlay" /><div className="mb-wrap"><p className="mb-kicker">{config.kicker}</p><h1>{config.title}</h1><p>{config.lead}</p></div></header><div className="mb-wrap mb-market-body"><section className="mb-search-panel" aria-label="Starea filtrării"><div><span>FILTRARE ȘI CĂUTARE</span><h2>Răsfoiește în funcție de ce cauți.</h2></div><p><CirclePause size={17} /> {config.search}</p>{(selectedCategory || requestedRegion) && <div className="mb-active-filters" aria-label="Criterii selectate">{selectedCategory && <span>Categorie: {selectedCategory.name}</span>}{requestedRegion && <span>Localitate: {requestedRegion}</span>}</div>}<div className="mb-filter-shell"><label>Categorie profesională <span>{selectedCategory?.name || "Disponibilă în catalogul informativ"}</span></label><label>Localitate <span>{requestedRegion || "Filtrarea locației este suspendată"}</span></label><button type="button" disabled aria-disabled="true">Căutare indisponibilă</button></div></section><section className="mb-listings-empty" role="status"><div className="mb-empty-icon">{kind === "jobs" ? <BriefcaseBusiness /> : kind === "masters" ? <Hammer /> : <UsersRound />}</div><span className="mb-status-tag">LISTĂ PUBLICĂ ÎN PAUZĂ</span><h2>{config.label}</h2><p>Nu afișăm înregistrări fictive. Filtrele, profilurile și publicarea rămân oprite până la reluarea serviciului.</p><a className="mb-button mb-button-outline" href={to("/categorii")}>Consultă catalogul <ArrowUpRight size={15} /></a></section><section className="mb-market-info"><div><p className="mb-kicker">Cum funcționează</p><h2>{config.next}</h2><p>{config.explain}</p></div><a href={to("/despre-noi")}>Despre MasterBun.ro <ArrowUpRight size={15} /></a></section></div></div>;
}

function InformationPage({path}:{path:string}) {
  const page = infoPages[path];
  if (!page) return <NotFound />;
  return <div className="mb-page"><p className="mb-breadcrumb"><a href={to("")}>Acasă</a> / Informații</p><p className="mb-kicker">MasterBun.ro · informații</p><h1 className="mb-page-title">{page.title}</h1><p className="mb-page-lead">{page.lead}</p>{page.paused && <p><span className="mb-status-tag">FUNCȚIE TEMPORAR SUSPENDATĂ</span></p>}<div className="mb-info-body">{page.sections.map(([title,copy],index)=><section key={title}><span>0{index+1} / INFORMAȚIE</span><h2>{title}</h2><p>{copy}</p></section>)}{path === "/despre-noi" && <section className="mb-about-purpose"><h2>{introCopy.purposeHeading}</h2><p>{introCopy.purposeIntro}</p><div className="mb-purpose-cards">{introCopy.purposes.map((item)=><article key={item.number}><span>{item.number}</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div><p>În prezent, catalogul de meserii este disponibil. Profilurile, lucrările publice, înscrierile și magazinul sunt suspendate.</p></section>}{path === "/sfaturi" && <div className="mb-tips-list"><h2>Ghiduri de consultat</h2>{tipList.map((tip)=><a href={to(`/sfaturi/${tip.id}`)} key={tip.id}><span>{tip.title}</span><ArrowUpRight size={16} /></a>)}</div>}<div className="mb-page-links"><a href={to("/categorii")}>Explorează categoriile <ArrowUpRight size={14} /></a><a href={to("/contact")}>Informații de contact <ArrowUpRight size={14} /></a></div></div></div>;
}

function RegistrationPage({role}:{role:string}) {
  if (role === "autentificare") return <PausedAccount title="Autentificare" lead="Autentificarea în conturile utilizatorilor este suspendată temporar." />;
  const roles:Record<string,[string,string]> = {
    meserias:["Înscriere meseriaș","Prezintă-ți meseria și serviciile — înscrierea nu este disponibilă momentan."],
    client:["Înscriere client","Pregătește descrierea unei lucrări și contactează meseriași după activarea platformei."],
    lucrator:["Înscriere persoană în căutarea unui loc de muncă","Prezintă-ți experiența profesională după reluarea înscrierilor."],
  };
  const [title,lead] = roles[role] || ["Înscrieri temporar suspendate","Crearea conturilor pe MasterBun.ro nu este disponibilă în acest moment."];
  return <PausedAccount title={title} lead={lead} registration />;
}

function PackagePage() {
  return <><InformationPage path="/pachete" /><PricingSection /></>;
}

function PausedAccount({title,lead,registration=false}:{title:string;lead:string;registration?:boolean}) {
  return <div className="mb-page mb-account-page"><p className="mb-breadcrumb"><a href={to("")}>Acasă</a> / Cont și acces</p><p className="mb-kicker">Acces utilizatori · MasterBun</p><h1 className="mb-page-title">{title}</h1><p className="mb-page-lead">{lead}</p><div className="mb-account-status"><CirclePause /><span>{registration ? "ÎNSCRIERILE SUNT SUSPENDATE" : "AUTENTIFICAREA ESTE SUSPENDATĂ"}</span><h2>{registration ? "Nu primim înscrieri în această perioadă." : "Nu te poți autentifica momentan."}</h2><p>Nu există un formular activ, iar această pagină nu solicită și nu salvează date. Consultă informațiile publice și catalogul meseriilor.</p><div className="mb-page-links"><a href={to("/categorii")}>Catalogul meseriilor <ArrowUpRight size={14} /></a><a href={to("/contact")}>Informații despre suport <ArrowUpRight size={14} /></a></div></div>{registration && <div className="mb-role-links">{Object.entries({meserias:"Meseriaș",client:"Client",lucrator:"Persoană în căutarea unui loc de muncă"}).map(([key,label])=><a href={to(`/inregistrare/${key}`)} key={key}>{label}<ArrowUpRight size={14} /></a>)}</div>}</div>;
}

const tipList = [
  {id:"pregatirea-unei-renovari",title:"Cum să te pregătești pentru o renovare",lead:"Un plan limpede ajută la estimarea lucrărilor, ordinea etapelor și pregătirea locuinței.",body:"Începe cu o listă pe camere și notează ce vrei să schimbi, dimensiunile și prioritățile. Adună fotografii ale spațiului și măsoară zonele relevante. Clarifică accesul, protecția mobilierului, depozitarea materialelor, evacuarea deșeurilor și cine se ocupă de fiecare etapă."},
  {id:"discutia-cu-meseriasul",title:"Ce să clarifici când discuți cu un meseriaș",lead:"Întrebările concrete fac mai ușoară înțelegerea ofertei și a responsabilităților.",body:"Întreabă ce lucrări sunt incluse, ce materiale și transport sunt acoperite și ce poate schimba estimarea inițială. Stabiliți calendarul, etapele de verificare și modul de aprobare a lucrărilor suplimentare. Cere ca înțelegerea să fie consemnată în scris."},
  {id:"alegerea-specializarii",title:"Cum identifici specializarea potrivită",lead:"Denumirile apropiate pot ascunde lucrări și competențe diferite.",body:"Descrie mai întâi rezultatul de care ai nevoie, nu doar denumirea meseriei. Consultă descrierile din catalog, compară specializările conexe și verifică eventualele calificări sau autorizații necesare pentru lucrări reglementate."},
];
function TipDetail({id}:{id:string}) {
  const tip = tipList.find((item)=>item.id === id);
  if (!tip) return <NotFound />;
  return <div className="mb-page"><p className="mb-breadcrumb"><a href={to("")}>Acasă</a> / <a href={to("/sfaturi")}>Sfaturi</a> / Ghid</p><p className="mb-kicker">Sfaturi și ghiduri · MasterBun</p><h1 className="mb-page-title">{tip.title}</h1><p className="mb-page-lead">{tip.lead}</p><article className="mb-detail-copy mb-tip-copy"><span className="mb-detail-label">GHID PRACTIC</span><h2>Înainte de a începe</h2><p>{tip.body}</p><p>Recomandările sunt generale. Adaptează soluțiile la spațiu, tipul lucrării și normele care se aplică.</p><div className="mb-page-links"><a href={to("/sfaturi")}>Toate sfaturile <ArrowUpRight size={14} /></a><a href={to("/categorii")}>Explorează meseriile <ArrowUpRight size={14} /></a></div></article></div>;
}

function NotFound() { return <div className="mb-page mb-not-found"><p className="mb-kicker">404 · PAGINĂ INDISPONIBILĂ</p><h1 className="mb-page-title">Acest drum nu duce <em>mai departe.</em></h1><p className="mb-page-lead">Adresa poate fi schimbată. Catalogul și paginile informative rămân accesibile.</p><a className="mb-button mb-button-orange" href={to("")}>Înapoi la pagina principală <ArrowUpRight size={16} /></a></div>; }

function App() {
  const path = decodeURIComponent(window.location.pathname).replace(base,"").replace(/\/+$/,"") || "/";
  const categoryParts = path.match(/^\/categorii\/([^/]+)(?:\/([^/]+))?$/);
  let page:ReactNode;
  if (path === "/") page = <Home />;
  else if (path === "/categorii") page = <CataloguePage />;
  else if (categoryParts) page = <CategoryDetail parentSlug={categoryParts[1]} childSlug={categoryParts[2]} />;
  else if (path === "/bursa-de-lucrari") page = <PausedMarketplacePage kind="jobs" />;
  else if (path === "/mesteri") page = <PausedMarketplacePage kind="masters" />;
  else if (path === "/caut-loc-de-munca") page = <PausedMarketplacePage kind="workers" />;
  else if (path === "/pachete") page = <PackagePage />;
  else if (path.startsWith("/inregistrare") || path === "/autentificare") page = <RegistrationPage role={path === "/autentificare" ? "autentificare" : path.split("/")[2] || "general"} />;
  else if (infoPages[path]) page = <InformationPage path={path} />;
  else if (path.startsWith("/sfaturi/")) page = <TipDetail id={path.split("/")[2]} />;
  else page = <NotFound />;
  const pageTitle = path === "/" ? "Meseriașii României" : infoPages[path]?.title || (path === "/categorii" ? "Catalogul meseriilor" : "MasterBun.ro");
  if (typeof document !== "undefined") {
    document.title = `${pageTitle} | MasterBun.ro`;
    let description = document.querySelector('meta[name="description"]');
    if (!description) { description=document.createElement("meta");description.setAttribute("name","description");document.head.appendChild(description); }
    description.setAttribute("content",path === "/" ? "Descoperă meserii, specializări și informații utile pe MasterBun.ro. Catalogul este disponibil; înscrierile și anunțurile sunt în pauză." : `${pageTitle}. Informații în limba română pe MasterBun.ro.`);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical=document.createElement("link");canonical.setAttribute("rel","canonical");document.head.appendChild(canonical); }
    canonical.setAttribute("href",`https://www.masterbun.ro${path === "/" ? "/" : path}`);
  }
  return <Shell>{page}</Shell>;
}

export default App;
