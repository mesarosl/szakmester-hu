import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, Boxes, CarFront, ChevronDown, ChevronRight, House, ShieldCheck, Sparkles } from "lucide-react";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { ProductAdPreview } from "./ProductAdCard";
import "./Webshop.css";

const PRODUCT_GROUPS = [
  {
    id: "home",
    label: "Ház/lakás termékek",
    Icon: House,
    categories: ["Építőanyagok", "Szerelvények", "Szerszámok és gépek", "Otthon és lakberendezés", "Festékek és felületkezelés"],
  },
  {
    id: "auto",
    label: "Autós termékek",
    Icon: CarFront,
    categories: ["Alkatrészek", "Autós szerszámok", "Ápolás és tisztítás", "Autós kiegészítők", "Gumiabroncsok és felnik"],
  },
  {
    id: "other",
    label: "Egyéb termékek",
    Icon: Boxes,
    categories: ["Munkavédelmi felszerelések", "Kerti és kültéri termékek", "Ipari kellékek", "Szezonális termékek", "Munkaruházat"],
  },
] as const;

type ProductGroupId = (typeof PRODUCT_GROUPS)[number]["id"];
const SERVICE_GROUPS = ["Ház/Otthon", "Autó/Jármű", "Egyéb szolgáltatások"] as const;
type ServiceGroup = (typeof SERVICE_GROUPS)[number] | "all";

export function Webshop() {
  useSeo({
    title: "Online piac és bérlés – Termékcsoportok",
    description: "Fedezze fel a Szakmester.hu online piacának termékcsoportjait. A cégek és termékek megjelenése előkészítés alatt áll.",
    canonical: "/webshop",
    noindex: true,
  });

  const [selectedGroup, setSelectedGroup] = useState<ProductGroupId>("home");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedServiceGroup, setSelectedServiceGroup] = useState<ServiceGroup>("all");
  const group = PRODUCT_GROUPS.find((item) => item.id === selectedGroup)!;

  function chooseGroup(id: ProductGroupId) {
    setSelectedGroup(id);
    setSelectedCategory(null);
  }

  return (
    <div className="ws-page">
      <section className="ws-hero" aria-labelledby="ws-title">
        <div className="ws-wrap ws-hero-inner">
          <div>
            <span className="ws-eyebrow">Szakmester.hu / Online piac és bérlés</span>
            <h1 id="ws-title">A munkához való <span>dolgok helye.</span></h1>
            <p>Anyagok, eszközök és mindennapi kellékek — termékcsoportok szerint rendezve. Itt később valódi cégek kínálatában böngészhet.</p>
            <div className="ws-hero-note"><ShieldCheck size={17} aria-hidden="true" /> A termékek és a cégek még nem érhetők el ezen az oldalon.</div>
          </div>
          <div className="ws-art" aria-hidden="true">
            <div className="ws-art-board" />
            <div className="ws-art-top"><span>TERÜLET / 01</span><span>SZAKMESTER.HU</span></div>
            <div className="ws-art-circle" />
            <div className="ws-art-bar" />
            <div className="ws-art-tag">JÓ HELYEN KERESI.</div>
          </div>
        </div>
      </section>

      <section className="ws-wrap" aria-labelledby="ws-browse-title">
        <div className="ws-intro">
          <div>
            <span className="ws-section-mark">01 / Termékek szerint</span>
            <h2 id="ws-browse-title">Merre nézne körül?</h2>
          </div>
          <p>Válasszon egy termékcsoportot és azon belül egy alkategóriát. A kínálat csak akkor jelenik meg, ha valódi termékek kerülnek fel.</p>
        </div>

        <div className="ws-workspace">
          <aside className="ws-sidebar" aria-label="Online piac és bérlés szűrők">
            <div className="ws-sidebar-heading">
              <span className="ws-label">Böngészés</span>
              <strong>Termékcsoportok</strong>
            </div>
            <div className="ws-group-list" role="group" aria-label="Termékfőcsoport választása">
              {PRODUCT_GROUPS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`button-product-group-${id}`}
                  className="ws-group"
                  aria-pressed={selectedGroup === id}
                  onClick={() => chooseGroup(id)}
                >
                  <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                  <span>{label}</span>
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="ws-subhead">
              <span className="ws-label">Alkategóriák / {group.label}</span>
            </div>
            <div className="ws-sublist" role="group" aria-label={`${group.label} alkategóriái`}>
              <button type="button" data-testid="button-product-category-all" className="ws-sub" aria-pressed={selectedCategory === null} onClick={() => setSelectedCategory(null)}>
                <span>Az összes a csoportban</span><ChevronRight size={15} aria-hidden="true" />
              </button>
              {group.categories.map((category, index) => (
                <button
                  key={category}
                  type="button"
                  data-testid={`button-product-category-${group.id}-${index}`}
                  className="ws-sub"
                  aria-pressed={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                >
                  <span>{category}</span><ChevronRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="ws-service">
              <span className="ws-label">Külön böngészési szempont</span>
              <div className="ws-service-title"><strong>Szakmai főcsoport</strong></div>
              <p>Független a termékcsoporttól; egyik választás sem állítja át a másikat.</p>
              <div className="ws-service-options" role="group" aria-label="Szűrés szakmai főcsoport szerint">
                <button type="button" data-testid="button-service-group-all" className="ws-service-option" aria-pressed={selectedServiceGroup === "all"} onClick={() => setSelectedServiceGroup("all")}>Összes</button>
                {SERVICE_GROUPS.map((serviceGroup, index) => (
                  <button key={serviceGroup} type="button" data-testid={`button-service-group-${index}`} className="ws-service-option" aria-pressed={selectedServiceGroup === serviceGroup} onClick={() => setSelectedServiceGroup(serviceGroup)}>{serviceGroup}</button>
                ))}
              </div>
            </div>
            <div className="ws-company">
              <span className="ws-label">Vagy böngészés cég szerint</span>
              <label htmlFor="ws-company-select">Cég kiválasztása</label>
              <div className="ws-select-wrap">
                <select id="ws-company-select" data-testid="select-company" disabled value="unavailable" aria-describedby="ws-company-help">
                  <option value="unavailable">Még nincs elérhető cég</option>
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>
              <p id="ws-company-help">Amint valódi cégek csatlakoznak az online piachoz, itt választhat közülük.</p>
            </div>
          </aside>

          <div className="ws-results" aria-labelledby="ws-results-title">
            <div className="ws-results-top">
              <span id="ws-results-title">Kínálat</span>
              <span className="ws-status">Előkészítés alatt</span>
            </div>
            <div className="ws-results-context" aria-live="polite">
              <span>Termékek /</span>
              <strong data-testid="text-selected-product-group">{group.label}</strong>
              {selectedCategory && <><span>/</span><strong data-testid="text-selected-product-category">{selectedCategory}</strong></>}
            </div>
            <div className="ws-service-context" aria-live="polite">
              <span>Szakmai főcsoport:</span>
              <strong data-testid="text-selected-service-group">{selectedServiceGroup === "all" ? "Összes" : selectedServiceGroup}</strong>
              <span>· önálló szűrési szempont</span>
            </div>
            <div className="ws-empty" role="status">
              <div className="ws-empty-inner">
                <div className="ws-empty-illustration" aria-hidden="true">
                  <div className="ws-empty-box" />
                  <Sparkles className="ws-empty-spark" size={21} strokeWidth={1.6} />
                </div>
                <h3>Itt még nincs megjeleníthető termék.</h3>
                <p>Jelenleg egyetlen cég vagy termék sem szerepel az online piacon. A kategóriák már böngészhetők, de vásárlás és rendelés még nem lehetséges.</p>
                <Link href="/kontakt" data-testid="link-webshop-contact" aria-label="Kérdése van? Írjon nekünk a kontakt oldalon" >
                  Kérdése van? Írjon nekünk <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
                <p>Az aktív termékkatalógus elérhetősége nincs igazolva. Az alábbi műveletek jelenleg nem érhetők el.</p>
                <button type="button" disabled>Termékek eladása — nem elérhető</button>
                <button type="button" disabled>Eszközök bérlése — nem elérhető</button>
                <button type="button" disabled>Mesteri felület — nem elérhető</button>
                <a href={`${import.meta.env.BASE_URL}premium-shop/catalogue-reference.php`}>Katalógus-referencia megtekintése</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ws-wrap ws-ad-section" aria-labelledby="ws-ad-title">
        <div className="ws-ad-heading">
          <div>
            <span className="ws-section-mark">02 / A hirdetések megjelenése</span>
            <h2 id="ws-ad-title">Nem sablon.<br /><em>Karakter.</em></h2>
          </div>
          <p>A későbbi termékhirdetések önálló, jól olvasható felületet kapnak: helyet a képnek, a lényegnek és a hirdető cégnek.</p>
        </div>
        <div className="ws-ad-note" role="note">
          <ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" />
          <span><strong>Vizuális elrendezési előnézet.</strong> Az alábbi minta nem termék, nem ajánlat, és nem vásárolható meg. Jelenleg nincs közzétett cég vagy termék.</span>
        </div>
        <ProductAdPreview />
        <div className="ws-ad-legend">
          <span><strong>Elrendezési terv, nem élő hirdetés.</strong> A grafika kizárólag a megjelenést szemlélteti.</span>
          <span>Valódi termékhirdetés csak jóváhagyott adatokkal jelenhet meg.</span>
        </div>
      </section>

      <section className="ws-bottom" aria-label="Tájékoztatás a böngészésről">
        <div className="ws-wrap ws-bottom-inner">
          <div>
            <span className="ws-section-mark">Két külön nézőpont</span>
            <h2>Termék és szakma: nem ugyanaz.</h2>
            <p>A fenti Ház/lakás, Autós és Egyéb termékcsoportok kizárólag az online piac termékeinek rendezésére szolgálnak.</p>
          </div>
          <div>
            <span className="ws-section-mark">Szakemberek keresése</span>
            <h2>Más kategóriák, más cél.</h2>
            <p>A szakember-katalógus Ház/Otthon, Autó/Jármű és Egyéb szolgáltatások csoportjai ettől függetlenek. A szolgáltatási besorolás nem határozza meg a termékek kategóriáját.</p>
          </div>
        </div>
      </section>
    </div>
  );
}