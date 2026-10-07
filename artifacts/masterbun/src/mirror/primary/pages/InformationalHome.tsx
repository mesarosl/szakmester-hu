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
    title: "Masterbun.ro – Categorii de meserii și informații",
    description: "Explorați categoriile de meserii și paginile informative Masterbun.ro. Anunțurile publice și înregistrările sunt suspendate temporar.",
    canonical: "/",
  });

  return (
    <div className="bg-slate-50">
      <HeroSlider paused />
      <BannerSlot slot="top" />
      <section className="border-b border-amber-200 bg-amber-50 px-5 py-6 text-center text-[#0f1f4a]" role="status">
        <p className="text-lg font-bold">Anunțurile publice și înregistrările sunt suspendate temporar.</p>
        <p className="mt-1 text-sm">Harta, categoriile de meserii și paginile informative rămân disponibile.</p>
      </section>
      <div className="bg-[#0f1f4a] py-3 text-center text-xs font-black uppercase tracking-[0.25em] text-[#fbbf24]">
        <h2 className="mb-3 text-2xl font-black normal-case tracking-normal text-white">Găsiți specialistul potrivit.</h2>
        ✦ &nbsp;Căutare de meseriași Masterbun&nbsp; ✦
        <p data-finder-slogan="true" className="mt-2 text-xl font-medium normal-case tracking-normal" style={{ fontFamily: "'Dancing Script', cursive" }}>Aici aveți nevoie de un meseriaș!</p>
      </div>
      <RomaniaMap paused />

      <div className="home-editorial">
        <HomePromotions />

        <section className="editorial-intro" aria-labelledby="intro-heading">
          <div className="editorial-shell editorial-intro__grid">
            <div>
              <span className="editorial-kicker">În spatele fiecărei meserii este un om</span>
              <h2 id="intro-heading">Munca bună începe cu <em>înțelegere</em>.</h2>
              <p>Fie că sunteți specialist sau client, aici puteți afla mai multe despre meserii și despre modul de funcționare al platformei. Un punct de plecare clar este important și atunci când anunțurile publice sunt suspendate.</p>
              <div className="editorial-intro__steps" aria-label="Opțiuni de navigare">
                <span><b>01</b> Explorați meseriile</span>
                <span><b>02</b> Informați-vă</span>
                <span><b>03</b> Luați legătura</span>
              </div>
            </div>
            <figure className="editorial-intro__visual">
              <img src={image("hero-masters.jpg")} alt="Meseriași la lucru – imagine ilustrativă" loading="lazy" />
              <figcaption>Imagine ilustrativă · Diversitatea meseriilor</figcaption>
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
                <span className="editorial-kicker">Bursa de lucru</span>
                <h2 id="jobs-heading">Oportunități de lucru</h2>
              </div>
              <Link href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" className="editorial-link" data-testid="link-home-jobs">Deschideți bursa de lucru <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="editorial-empty-jobs" data-testid="status-home-jobs-empty">
              <div className="editorial-empty-jobs__icon"><Briefcase size={29} strokeWidth={1.6} aria-hidden="true" /></div>
              <div>
                <h3>Momentan nu există anunțuri publice de lucru.</h3>
                <p>Trimiterea și publicarea de noi lucrări sunt suspendate temporar. Puteți afla în continuare cum funcționează bursa de lucru.</p>
              </div>
              <Link href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" className="editorial-link" data-testid="link-home-jobs-info">Detalii <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </section>

        <section className="editorial-audiences" aria-labelledby="audiences-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div>
                <span className="editorial-kicker">Trei perspective, un loc de întâlnire</span>
                <h2 id="audiences-heading">Pentru cine este Masterbun.ro?</h2>
              </div>
              <p>Înregistrările publice sunt suspendate momentan; până atunci, aflați mai multe despre oportunități.</p>
            </div>
            <div className="editorial-audiences__grid">
              {[
                { number: "01", title: "Sunt meseriaș", text: "Vă veți putea prezenta meseria și serviciile clienților.", src: "hero-carpenter.jpg", alt: "Tâmplar lucrând în atelierul său – imagine ilustrativă" },
                { number: "02", title: "Caut de lucru", text: "Ca persoană în căutarea unui loc de muncă, veți putea găsi oportunități în meseria potrivită.", src: "hero-jobseeker.jpg", alt: "Persoană interesată de oportunități de lucru – imagine ilustrativă" },
                { number: "03", title: "Public o lucrare", text: "În calitate de client, veți putea căuta un meseriaș pentru lucrarea dvs.", src: "hero-garden.jpg", alt: "Persoană care lucrează în grădină – imagine ilustrativă" },
              ].map((item) => (
                <article className="editorial-audience" key={item.number}>
                  <img src={image(item.src)} alt={item.alt} loading="lazy" />
                  <div className="editorial-audience__body">
                    <span className="editorial-audience__number">{item.number} / MASTERBUN</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <span className="editorial-audience__status">Înregistrarea este suspendată temporar</span>
                  </div>
                </article>
              ))}
            </div>
            <p className="editorial-audiences__note">Imaginile sunt ilustrative; nu reprezintă profilurile unor meseriași sau clienți înregistrați.</p>
          </div>
        </section>

        <section className="editorial-stats" aria-label="Date despre site">
          <div className="editorial-shell editorial-stats__grid">
            {[
              { value: loading ? "…" : error ? "—" : categoryCount.toLocaleString("ro-RO"), label: "Categorii de meserii" },
              { value: loading ? "…" : error ? "—" : groups.length, label: "Grupe de categorii" },
              { value: "0", label: "Profiluri publice de meseriași" },
              { value: "0", label: "Anunțuri publice de lucru" },
            ].map(({ value, label }) => (
              <div className="editorial-stat" key={label}><strong data-testid={`stat-${label === "Szakmakategória" ? "categories" : label === "Kategóriacsoport" ? "groups" : label === "Nyilvános mesterprofil" ? "profiles" : "jobs"}`}>{value}</strong><span>{label}</span></div>
            ))}
          </div>
        </section>

        <section className="editorial-top" aria-labelledby="top-heading">
          <div className="editorial-shell editorial-top__layout">
            <div>
              <span className="editorial-kicker">Meseriași recomandați</span>
              <h2 id="top-heading">Top 6 meseriași</h2>
              <p>Secțiunea de prezentare este pregătită, dar momentan nu afișăm profiluri publice de meseriași. Categoriile de meserii pot fi în continuare explorate.</p>
              <Link href={CATEGORY_BASE_PATH} className="editorial-link mt-6" data-testid="link-top-categories">Categorii de meserii <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="editorial-top__card" data-testid="status-home-top-empty">
              <img src={image("prof-villanyszerelo.png")} alt="Electrician la lucru – imagine ilustrativă, nu un profil de meseriaș" loading="lazy" />
              <div>
                <Star size={22} strokeWidth={1.5} color="#b94f2b" aria-hidden="true" />
                <h3>Momentan nu există profiluri recomandate.</h3>
                <p>Imaginea este ilustrativă; nu reprezintă prezentarea unui specialist înregistrat.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="editorial-pricing"><PricingTable paused /></div>

        <section className="editorial-categories" aria-labelledby="categories-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div>
                <span className="editorial-kicker">După meserii</span>
                <h2 id="categories-heading">Categorii de meserii</h2>
                <p>Descoperiți meseriile disponibile pe site.</p>
              </div>
              <Link href={CATEGORY_BASE_PATH} className="editorial-link" data-testid="link-all-categories">Toate categoriile <span aria-hidden="true">↗</span></Link>
            </div>
            {error && <p role="alert" className="promotions-error">Nu s-au putut încărca categoriile: {error}</p>}
            {loading && <div className="editorial-categories__loading" role="status" aria-label="Se încarcă categoriile"><span /><span /><span /></div>}
            {!loading && !error && groups.length === 0 && <p role="status" className="promotions-error">Momentan nu sunt disponibile grupe de categorii. Puteți accesa în continuare pagina completă a categoriilor.</p>}
            {!loading && groups.length > 0 && <div className="editorial-categories__grid">
              {groups.map((group) => (
                <Link key={group.label} href={CATEGORY_BASE_PATH} className="editorial-category" data-testid={`link-category-group-${group.id}`}>
                  <div><h3>{group.label}</h3><p>{group.items.length} categorii de meserii</p></div>
                  <span>Vizualizare ↗</span>
                </Link>
              ))}
            </div>}
          </div>
        </section>

        <section className="editorial-information" aria-labelledby="information-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div><span className="editorial-kicker">Informații suplimentare</span><h2 id="information-heading">Detaliile contează.</h2></div>
            </div>
            <div className="editorial-information__grid">
              {[
                { number: "01 / CUNOAȘTEȚI-NE", title: "Despre noi", description: "Aflați care este scopul Masterbun.ro.", href: "/rolunk" },
                { number: "02 / CONTACTAȚI-NE", title: "Contact", description: "Date de contact și modalități de comunicare.", href: "/kontakt" },
                { number: "03 / INFORMAȚI-VĂ", title: "Lista de prețuri", description: "Informații despre servicii.", href: "/arjegyzek" },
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
              { icon: MapPin, text: "Categorii de meserii din România" },
              { icon: Wrench, text: "Explorare după meserii" },
              { icon: Shield, text: "Informații și contact" },
            ].map(({ icon: Icon, text }) => <span key={text}><Icon size={17} aria-hidden="true" />{text}</span>)}
          </div>
        </div>
        <div className="editorial-insurance"><InsuranceSection /></div>
      </div>
    </div>
  );
}