import { Link } from "wouter";
import { useSeo } from "@/mirror/primary/hooks/useSeo";

export function RetiredSzakmestereknek() {
  useSeo({
    title: "Korábbi hirdetések eltávolítva | Szakmester.hu",
    description: "A korábbi, már nem megfelelő hirdetések ezen az oldalon nem érhetők el.",
    canonical: "/szakmestereknak",
  });

  return (
    <main className="min-h-[65vh] bg-gray-50 px-4 py-24">
      <section className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <h1 className="text-3xl font-black text-[#0f1f4a]">A korábbi hirdetéseket eltávolítottuk</h1>
        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Ezen a régi oldalon jelenleg nincsenek megjeleníthető hirdetések.
          Az új tartalmakat később a megfelelő kategóriákhoz kapcsoljuk.
        </p>
        <Link
          href="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
        >
          Kategóriák megtekintése
        </Link>
      </section>
    </main>
  );
}