import { Link } from "wouter";
import { ArrowUpRight, BookOpen, BriefcaseBusiness, HardHat, UsersRound } from "lucide-react";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { JOB_BASE_PATH } from "@/lib/job-paths";
import "./ContextualRoutes.css";

export function ContextualRoutes({ profession, category, subcategory }: { profession?: string; category?: string; subcategory?: string }) {
  const context = profession ? `A(z) ${profession} területén` : "A mesterségek között";
  const query = category ? `?category=${encodeURIComponent(category)}${subcategory ? `&subcategory=${encodeURIComponent(subcategory)}` : ""}` : "";
  const destinations = [
    { title: "Szakembert keresek", eyebrow: "Otthon / feladat", icon: HardHat, href: `${MASTER_BASE_PATH}${query}`, text: `${context} a szakemberkeresőben szakma és helyszín szerint tájékozódhat. A nyilvános mesterprofilok jelenleg nem jelennek meg.` },
    { title: "Munkát keresek", eyebrow: "Szakmai út", icon: UsersRound, href: `/munkat-keresok${query}`, text: `${context} a munkakeresői profil segítene bemutatni a tapasztalatot és a vállalt munkát. Nyilvános megjelenés csak jóváhagyással lehetséges; most szünetel.` },
    { title: "Feladatot adnék fel", eyebrow: "Munkabörze", icon: BriefcaseBusiness, href: `${JOB_BASE_PATH}${query}`, text: `${context} a tervezett feladatfeladásnál a szakma és település számít, a pontos cím nem lenne nyilvános. A feladás jelenleg szünetel.` },
  ];
  return <section className="context-routes" data-category-information aria-label="Kapcsolódó tájékoztatók">
    <div className="context-routes__heading"><span className="context-routes__symbol"><BookOpen size={20} aria-hidden="true" /></span><div><p>TÁJÉKOZÓDJON TOVÁBB</p><h2>{profession ? `Merre tovább: ${profession}?` : "Három út, egy átlátható kiindulópont."}</h2></div></div>
    <div className="context-routes__grid">{destinations.map(({ title, eyebrow, icon: Icon, href, text }) =>
      <Link key={title} href={href} className="context-routes__link">
        <span className="context-routes__eyebrow"><Icon size={17} aria-hidden="true" /> {eyebrow}</span>
        <strong>{title}<ArrowUpRight size={18} aria-hidden="true" /></strong>
        <span className="context-routes__text">{text}</span>
      </Link>)}</div>
    <p className="context-routes__note">Ezek tájékoztató oldalak: jelenleg sem aktív jelentkezést, sem munkát, sem fizetést nem indítanak.</p>
  </section>;
}