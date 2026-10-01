import { Link } from "wouter";
import { ArrowUpRight, BadgeEuro, BookOpen, BriefcaseBusiness, Contact, Info, Lightbulb, Scale, Search, Users } from "lucide-react";
import { countryPath } from "@/lib/country-routes";

type CountryScopedLinksProps = { country: "at" | "de" };

export function CountryScopedLinks({ country }: CountryScopedLinksProps) {
  const locale = country === "at" ? "Österreich" : "Deutschland";
  const links = [
    { href: "categories", label: "Alle Gewerke", Icon: BookOpen },
    { href: "masters-search", label: "Fachbetriebssuche", Icon: Search },
    { href: "jobs", label: "Aufträge & Jobs", Icon: BriefcaseBusiness },
    { href: "worker-search", label: "Arbeitssuchende", Icon: Users },
    { href: "info", label: "Plattform-Info", Icon: Info },
    { href: "ads", label: "Werbung", Icon: BadgeEuro },
    { href: "legal", label: "Rechtliches", Icon: Scale },
    { href: "about", label: "Über uns", Icon: Contact },
    { href: "tips", label: "Tipps & Tricks", Icon: Lightbulb },
    { href: "contact", label: "Kontakt", Icon: Contact },
  ];

  return (
    <nav aria-label={`Öffentliche ${locale}-Seiten`} className="border-b border-[#dfe5e1] bg-[#f5f7f4]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 px-4 py-3">
        {links.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={countryPath(country, `/${href}`)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#dbe3ed] bg-white px-4 text-sm font-semibold text-[#1e3a8a] transition-colors hover:border-[#1e3a8a] hover:bg-[#eff6ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
            data-testid={`link-${country}-${href}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </nav>
  );
}