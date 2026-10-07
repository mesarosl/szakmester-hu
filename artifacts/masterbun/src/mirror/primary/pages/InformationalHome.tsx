import { Link } from "wouter";
import { HeroSlider } from "@/mirror/primary/components/home/HeroSlider";
import { RomaniaMap } from "@/mirror/primary/components/home/HungaryMap";
import { HowItWorks } from "@/mirror/primary/components/home/HowItWorks";
import { PricingTable } from "@/mirror/primary/components/home/PricingTable";
import { InsuranceSection } from "@/mirror/primary/components/home/InsuranceSection";
import { useCategoryGroups } from "@/mirror/primary/lib/categories-live";
import { CATEGORY_BASE_PATH } from "@/mirror/primary/lib/category-paths";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { BannerSlot } from "@/mirror/primary/components/ads/BannerSlot";
import { HomePromotions } from "@/mirror/primary/components/ads/HomePromotions";
import { Briefcase, MapPin, Shield, Star, Wrench } from "lucide-react";
import "./InformationalHome.css";

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export function InformationalHome() {
  const { groups, loading, error } = useCategoryGroups();
  const categoryCount = groups.reduce((total, group) => total + group.items.length, 0);

  useSeo({
    title: "Szakmester.hu – Szakmakategóriák és tájékoztatás",
    description: "Böngéssze a Szakmester.hu szakmakategóriáit és tájékoztató oldalait. A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.",
    canonical: "/",
  });

  return (
    <div className="bg-slate-50">
      <HeroSlider paused />
      <section className="border-b border-amber-200 bg-amber-50 px-5 py-6 text-center text-[#0f1f4a]" role="status">
        <p className="text-lg font-bold">A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.</p>
        <p className="mt-1 text-sm">A térkép, a szakmakategóriák és a tájékoztató oldalak továbbra is elérhetők.</p>
      </section>
      <div className="bg-[#0f1f4a] py-3 text-center text-xs font-black uppercase tracking-[0.25em] text-[#fbbf24]">
        ✦ &nbsp;Szakmester Kereső&nbsp; ✦
        <p data-finder-slogan="true" className="mt-2 text-xl font-medium normal-case tracking-normal" style={{ fontFamily: "'Dancing Script', cursive" }}>Ide egy szakmester kell!</p>
      </div>
      <RomaniaMap paused />

      <div className="home-editorial">
        <BannerSlot slot="top" />
        <HomePromotions />

        <section className="editorial-intro" aria-labelledby="intro-heading">
          <div className="editorial-shell editorial-intro__grid">
            <div>
              <span className="editorial-kicker">A szakma mögött ember van</span>
              <h2 id="intro-heading">A jó munka <em>megértéssel</em> kezdődik.</h2>
              <p>Akár szakemberként, akár megrendelőként érkezett, itt megismerheti a szakmákat és a működés részleteit. Egy átlátható kiindulópont akkor is fontos, amikor a nyilvános hirdetések szünetelnek.</p>
              <div className="editorial-intro__steps" aria-label="Böngészési lehetőségek">
                <span><b>01</b> Szakmák böngészése</span>
                <span><b>02</b> Tájékozódás</span>
                <span><b>03</b> Kapcsolatfelvétel</span>
              </div>
            </div>
            <figure className="editorial-intro__visual">
              <img src={image("hero-masters.jpg")} alt="Szakemberek munka közben – illusztráció" loading="lazy" />
              <figcaption>Illusztráció · A szakmák sokféle arca</figcaption>
            </figure>
          </div>
        </section>

        <div className="editorial-workflow" id="hogyan-mukodik">
          <HowItWorks paused />
        </div>
        <div className="editorial-middle-banner"><BannerSlot slot="middle" /></div>

        <section className="editorial-jobs" aria-labelledby="jobs-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div>
                <span className="editorial-kicker">Munkabörze</span>
                <h2 id="jobs-heading">Friss munkalehetőségek</h2>
              </div>
              <Link href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" className="editorial-link" data-testid="link-home-jobs">Munkabörze megtekintése <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="editorial-empty-jobs" data-testid="status-home-jobs-empty">
              <div className="editorial-empty-jobs__icon"><Briefcase size={29} strokeWidth={1.6} aria-hidden="true" /></div>
              <div>
                <h3>Jelenleg nincsenek nyilvános munkahirdetések.</h3>
                <p>Az új munkák beküldése és megjelenítése átmenetileg szünetel. A munkabörze működéséről továbbra is tájékozódhat.</p>
              </div>
              <Link href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" className="editorial-link" data-testid="link-home-jobs-info">Részletek <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </section>

        <section className="editorial-audiences" aria-labelledby="audiences-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div>
                <span className="editorial-kicker">Három nézőpont, egy találkozási hely</span>
                <h2 id="audiences-heading">Kinek szól a Szakmester.hu?</h2>
              </div>
              <p>A nyilvános regisztrációk most szünetelnek; addig ismerje meg a lehetőségeket.</p>
            </div>
            <div className="editorial-audiences__grid">
              {[
                { number: "01", title: "Szakember vagyok", text: "Szakmáját és szolgáltatását mutathatja majd be a megrendelőknek.", src: "hero-carpenter.jpg", alt: "Asztalos munka közben a műhelyében – illusztráció" },
                { number: "02", title: "Munkát keresek", text: "Munkakeresőként a megfelelő szakmához kapcsolódó lehetőségeket találhatja majd meg.", src: "hero-jobseeker.jpg", alt: "Munkalehetőségek iránt érdeklődő ember – illusztráció" },
                { number: "03", title: "Munkát adok fel", text: "Megrendelőként szakembert kereshet majd a feladathoz.", src: "hero-garden.jpg", alt: "Kerti munkával foglalkozó ember – illusztráció" },
              ].map((item) => (
                <article className="editorial-audience" key={item.number}>
                  <img src={image(item.src)} alt={item.alt} loading="lazy" />
                  <div className="editorial-audience__body">
                    <span className="editorial-audience__number">{item.number} / SZAKMESTER</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <span className="editorial-audience__status">Regisztráció átmenetileg szünetel</span>
                  </div>
                </article>
              ))}
            </div>
            <p className="editorial-audiences__note">A képek illusztrációk, nem regisztrált szakemberek vagy megrendelők profiljai.</p>
          </div>
        </section>

        <section className="editorial-stats" aria-label="Oldaladatok">
          <div className="editorial-shell editorial-stats__grid">
            {[
              { value: loading ? "…" : error ? "—" : categoryCount.toLocaleString("hu-HU"), label: "Szakmakategória" },
              { value: loading ? "…" : error ? "—" : groups.length, label: "Kategóriacsoport" },
              { value: "0", label: "Nyilvános mesterprofil" },
              { value: "0", label: "Nyilvános munkahirdetés" },
            ].map(({ value, label }) => (
              <div className="editorial-stat" key={label}><strong data-testid={`stat-${label === "Szakmakategória" ? "categories" : label === "Kategóriacsoport" ? "groups" : label === "Nyilvános mesterprofil" ? "profiles" : "jobs"}`}>{value}</strong><span>{label}</span></div>
            ))}
          </div>
        </section>

        <section className="editorial-top" aria-labelledby="top-heading">
          <div className="editorial-shell editorial-top__layout">
            <div>
              <span className="editorial-kicker">Kiemelt mesterek</span>
              <h2 id="top-heading">Top 6 Szakmester</h2>
              <p>A bemutatkozás helye készen áll, de jelenleg nem jelenítünk meg nyilvános mesterprofilokat. A szakmakategóriák változatlanul böngészhetők.</p>
              <Link href={CATEGORY_BASE_PATH} className="editorial-link mt-6" data-testid="link-top-categories">Szakmakategóriák <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="editorial-top__card" data-testid="status-home-top-empty">
              <img src={image("prof-villanyszerelo.png")} alt="Villanyszerelő munkavégzés közben – illusztráció, nem mesterprofil" loading="lazy" />
              <div>
                <Star size={22} strokeWidth={1.5} color="#b94f2b" aria-hidden="true" />
                <h3>Most nincsenek kiemelt profilok.</h3>
                <p>A kép illusztráció; nem egy regisztrált szakember bemutatkozása.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="editorial-pricing"><PricingTable paused /></div>

        <section className="editorial-categories" aria-labelledby="categories-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div>
                <span className="editorial-kicker">Szakmák szerint</span>
                <h2 id="categories-heading">Szakmakategóriák</h2>
                <p>Ismerje meg az oldalon megtalálható szakmákat.</p>
              </div>
              <Link href={CATEGORY_BASE_PATH} className="editorial-link" data-testid="link-all-categories">Összes kategória <span aria-hidden="true">↗</span></Link>
            </div>
            {error && <p role="alert" className="promotions-error">A kategóriák betöltése sikertelen: {error}</p>}
            {loading && <div className="editorial-categories__loading" role="status" aria-label="Kategóriák betöltése"><span /><span /><span /></div>}
            {!loading && !error && groups.length === 0 && <p role="status" className="promotions-error">Jelenleg nincsenek elérhető kategóriacsoportok. A teljes kategóriaoldalt továbbra is megnyithatja.</p>}
            {!loading && groups.length > 0 && <div className="editorial-categories__grid">
              {groups.map((group) => (
                <Link key={group.label} href={CATEGORY_BASE_PATH} className="editorial-category" data-testid={`link-category-group-${group.id}`}>
                  <div><h3>{group.label}</h3><p>{group.items.length} szakmakategória</p></div>
                  <span>Megtekintés ↗</span>
                </Link>
              ))}
            </div>}
          </div>
        </section>

        <section className="editorial-information" aria-labelledby="information-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div><span className="editorial-kicker">További tájékoztatás</span><h2 id="information-heading">A részletek is számítanak.</h2></div>
            </div>
            <div className="editorial-information__grid">
              {[
                { number: "01 / ISMERJEN MEG", title: "Rólunk", description: "Ismerje meg a Szakmester.hu célját.", href: "/rolunk" },
                { number: "02 / KÉRDEZZEN", title: "Kapcsolat", description: "Elérhetőségeink és kapcsolatfelvétel.", href: "/kontakt" },
                { number: "03 / TÁJÉKOZÓDJON", title: "Árjegyzék", description: "Tájékoztató a szolgáltatásokról.", href: "/arjegyzek" },
              ].map((item) => (
                <Link key={item.href} href={item.href} className="editorial-information__item" data-testid={`link-home-${item.href.slice(1)}`}>
                  <span>{item.number}</span><h3>{item.title} ↗</h3><p>{item.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <div className="editorial-footer-strip">
          <div className="editorial-shell editorial-footer-strip__inner">
            {[
              { icon: MapPin, text: "Magyarországi szakmakategóriák" },
              { icon: Wrench, text: "Szakmák szerinti böngészés" },
              { icon: Shield, text: "Tájékoztatás és kapcsolat" },
            ].map(({ icon: Icon, text }) => <span key={text}><Icon size={17} aria-hidden="true" />{text}</span>)}
          </div>
        </div>
        <div className="editorial-insurance"><InsuranceSection /></div>
      </div>
    </div>
  );
}