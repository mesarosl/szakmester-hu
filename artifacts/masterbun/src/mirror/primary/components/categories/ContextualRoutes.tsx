import { Link } from "wouter";
import { ArrowUpRight, BookOpen, BriefcaseBusiness, HardHat, UsersRound } from "lucide-react";
import { MASTER_BASE_PATH } from "@/mirror/primary/lib/master-paths";
import { JOB_BASE_PATH } from "@/mirror/primary/lib/job-paths";
import "./ContextualRoutes.css";

export function ContextualRoutes({ profession, category, subcategory }: { profession?: string; category?: string; subcategory?: string }) {
  const context = profession ? `A(z) ${profession} területén` : "A mesterségek között";
  const query = category ? `?category=${encodeURIComponent(category)}${subcategory ? `&subcategory=${encodeURIComponent(subcategory)}` : ""}` : "";
  const destinations = [
    { title: "Szakembert keresek", eyebrow: "Otthon / feladat", icon: HardHat, href: `${MASTER_BASE_PATH}${query}`, text: `${context} a szakemberkeresőben szakma és helyszín szerint tájékozódhat. A nyilvános mesterprofilok jelenleg nem jelennek meg.`, free: "A megrendelő ajánlatkérése", availability: "A nyilvános profilok most nem elérhetők" },
    { title: "Munkát keresek", eyebrow: "Szakmai út", icon: UsersRound, href: `/munkat-keresok${query}`, text: `${context} a munkakeresői profil segítene bemutatni a tapasztalatot és a vállalt munkát. Nyilvános megjelenés csak jóváhagyással lehetséges; most szünetel.`, free: "A munkakeresői hirdetés díja", availability: null },
    { title: "Feladatot adnék fel", eyebrow: "Munkabörze", icon: BriefcaseBusiness, href: `${JOB_BASE_PATH}${query}`, text: `${context} a tervezett feladatfeladásnál a szakma és település számít, a pontos cím nem lenne nyilvános. A feladás jelenleg szünetel.`, free: "Megrendelőként a feladat meghirdetése és az ajánlatkérés", availability: null },
  ];
  return <section className="context-routes" data-category-information aria-label="Kapcsolódó tájékoztatók">
    <div className="context-routes__heading"><span className="context-routes__symbol"><BookOpen size={20} aria-hidden="true" /></span><div><p>TÁJÉKOZÓDJON TOVÁBB</p><h2>{profession ? `Merre tovább: ${profession}?` : "Három út, egy átlátható kiindulópont."}</h2></div></div>
    <div className="context-routes__grid">{destinations.map(({ title, eyebrow, icon: Icon, href, text, free, availability }, index) =>
      <Link key={title} href={href} className="context-routes__link" data-testid={`link-context-route-${index + 1}`}>
        <span className="context-routes__eyebrow"><Icon size={17} aria-hidden="true" /> {eyebrow}</span>
        <strong>{title}<ArrowUpRight size={18} aria-hidden="true" /></strong>
        <span className="context-routes__text">{text}</span>
        {free && <span className="context-routes__free"><strong>0 Ft</strong><span>{free}</span></span>}
        {availability && <span className="context-routes__availability">{availability}</span>}
      </Link>)}</div>
    <p className="context-routes__note">Ezek tájékoztató oldalak: jelenleg sem aktív jelentkezést, sem munkát, sem fizetést nem indítanak. A 0 Ft a megjelölt hirdetésre, feladatfeladásra és ajánlatkérésre vonatkozik, nem a mesterek csomagjaira vagy a munkavégzés díjára.</p>
  </section>;
}