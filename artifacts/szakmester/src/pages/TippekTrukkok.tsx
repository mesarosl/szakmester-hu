import { BookOpen, HardHat, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";

export function TippekTrukkok() {
  useSeo({
    title: "Tippek & Trükkök | Szakmester.hu",
    description:
      "A Szakmester.hu Tippek & Trükkök tudástárában jelenleg még nincsenek megjeleníthető cikkek. Ismerje meg a különböző mesterségeket.",
    keywords: "szakmai tudástár, mesterségek, szakmák bemutatása",
    canonical: "/tippek-trukkok",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Tippek & Trükkök – Szakmester.hu tudástár",
      description: "A tudástár jelenleg még nem tartalmaz megjeleníthető cikkeket.",
      url: "https://www.szakmester.hu/tippek-trukkok",
      publisher: {
        "@type": "Organization",
        name: "Szakmester.hu",
      },
    },
  });

  return (
    <main className="min-h-[70vh] bg-gradient-to-b from-blue-50 via-white to-white px-4 py-16 sm:py-24">
      <section
        aria-labelledby="tips-empty-title"
        role="status"
        className="mx-auto max-w-3xl rounded-3xl border border-blue-100 bg-white px-6 py-12 text-center shadow-xl shadow-blue-950/5 sm:px-12 sm:py-16"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-[#1e3a8a]"
        >
          <BookOpen className="h-10 w-10" strokeWidth={1.7} />
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-[#f97316]">
          Szakmai tudástár
        </p>
        <h1
          id="tips-empty-title"
          className="text-3xl font-black tracking-tight text-[#0f1f4a] sm:text-4xl"
        >
          Tippek &amp; Trükkök
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
          Jelenleg még nincsenek megjeleníthető cikkeink. Addig is fedezze fel a
          különböző mesterségeket és tudja meg, milyen szakemberek segíthetnek
          Önnek!
        </p>

        <Link
          href="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai"
          data-testid="link-mesterségek-listing"
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white shadow-md transition-colors hover:bg-[#0f1f4a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
        >
          <HardHat aria-hidden="true" className="h-5 w-5" />
          Mesterségek felfedezése
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
