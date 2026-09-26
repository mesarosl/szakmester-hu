import { Link } from "wouter";
import { ArrowRight, Megaphone, ShoppingBag } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";

function SectionIntro({
  title,
  description,
  Icon,
  points,
  related,
  unavailable,
}: {
  title: string;
  description: string;
  Icon: typeof Megaphone;
  points: string[];
  related: { href: string; label: string };
  unavailable: string;
}) {
  useSeo({
    title,
    description,
    noindex: true,
  });

  return (
    <main className="min-h-[65vh] bg-slate-50">
      <section className="bg-[#0f1f4a] px-5 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-5xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-[#fbbf24]">
            <Icon className="h-4 w-4" aria-hidden="true" /> Új részleg
          </span>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">{description}</p>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <h2 className="text-xl font-black text-[#0f1f4a]">A részleg előkészítés alatt áll</h2>
          <p className="mt-3 text-slate-600">
            Itt még nincsenek közzétett bejegyzések. {unavailable}
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {points.map(point => (
              <li key={point} className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-4 leading-relaxed text-slate-700">
                {point}
              </li>
            ))}
          </ul>
          <Link href={related.href}
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1e3a8a] px-5 py-3 font-bold text-white transition-colors hover:bg-[#0f1f4a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]">
            {related.label}<ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}

export function MesterekHirdetesei() {
  return (
    <SectionIntro
      title="Mesterek hirdetései"
      description="Itt a szakmesterek saját hirdetései kapnak majd helyet. Ez nem a Munkabörze: ott a megrendelők keresnek mestert egy feladathoz."
      Icon={Megaphone}
      unavailable="Hirdetésfeladás és jelentkezés ezen a részen jelenleg nem érhető el."
      points={[
        "Munkatárs vagy szállás keresése a csapat számára.",
        "Rendezvénnyel kapcsolatos megkeresések.",
        "Használt eszköz eladása vagy elajándékozása.",
        "A megjelenő hirdetéseket előbb az admin hagyja jóvá.",
      ]}
      related={{ href: "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok", label: "A Munkabörze megtekintése" }}
    />
  );
}

export function Webshop() {
  return (
    <SectionIntro
      title="Webshop"
      description="A szakmesterek és cégek különleges, szakmai használatra szánt termékei számára készülő részleg."
      Icon={ShoppingBag}
      unavailable="Termékfeltöltés és rendelés ezen a részen jelenleg nem érhető el."
      points={[
        "A termékeket a feltöltés után az admin ellenőrzi.",
        "Jóváhagyott termékek jelenhetnek majd meg itt.",
        "Termékfeltöltés és rendelés még nem érhető el.",
        "A rendelés részleteiről a további egyeztetés után döntünk.",
      ]}
      related={{ href: "/mesterek-hirdetesei", label: "Mesterek hirdetései" }}
    />
  );
}