import type { ReactNode } from "react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { InfoStrip } from "@/components/layout/InfoStrip";
import { BannerSlot, BannerOutsideListings, MiddleBannerFallback } from "@/components/ads/BannerSlot";

export function PausedSiteLayout({ children }: { children: ReactNode }) {
  const { slogan } = useSiteConfig();
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="bg-[#0f1f4a] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="text-2xl font-black tracking-tight">
            <span className="text-[#f97316]">SZAK</span>MESTER<span className="text-xs">.HU</span>
          </Link>
          <span className="w-full text-center text-xl text-[#fbbf24] sm:w-auto sm:flex-1" style={{ fontFamily: "'Dancing Script', cursive" }}>
            {slogan}
          </span>
          <nav aria-label="Fő navigáció" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <Link href="/" className="hover:text-[#fbbf24]">Főoldal</Link>
            <Link href="/mesterségek" className="hover:text-[#fbbf24]">Kategóriák</Link>
            <Link href="/szakmesterek" className="hover:text-[#fbbf24]">Szakmesterek</Link>
            <Link href="/munkaborze" className="hover:text-[#fbbf24]">Munkabörze</Link>
            <Link href="/munkat-keresok" className="hover:text-[#fbbf24]">Munkát keresők</Link>
            <Link href="/rolunk" className="hover:text-[#fbbf24]">Rólunk</Link>
            <Link href="/kontakt" className="hover:text-[#fbbf24]">Kapcsolat</Link>
          </nav>
        </div>
      </header>
      <InfoStrip paused />
      <div className="flex-1">{children}</div>
      <BannerOutsideListings slot="top" />
      <MiddleBannerFallback />
      <BannerSlot slot="bottom" />
      <footer className="bg-[#0f1f4a] px-5 py-7 text-center text-sm text-blue-100">
        <nav aria-label="Jogi információk" className="mb-4 flex flex-wrap justify-center gap-x-5 gap-y-2">
          <Link href="/aszf" className="hover:text-white">ÁSZF</Link>
          <Link href="/adatvedelem" className="hover:text-white">Adatvédelem</Link>
          <Link href="/cookie-kezeles" className="hover:text-white">Cookie-kezelés</Link>
          <Link href="/impresszum" className="hover:text-white">Impresszum</Link>
          <Link href="/szabalyzat" className="hover:text-white">Szabályzat</Link>
        </nav>
        Szakmester.hu · A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.
      </footer>
      <BannerSlot slot="floating" />
    </div>
  );
}

export function PublicContentPaused() {
  useSeo({
    title: "A hirdetések átmenetileg nem érhetők el | Szakmester.hu",
    description: "A Szakmester.hu nyilvános hirdetései és profiljai átmenetileg nem érhetők el. A kategóriák továbbra is megtekinthetők.",
  });

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-5 py-16">
      <section role="status" className="w-full rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-12">
        <h1 className="text-3xl font-black text-[#0f1f4a] sm:text-4xl">Jelenleg nincsenek hirdetések</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-slate-600">
          A korábbi hirdetéseket, mesterprofilokat és munkakereső profilokat eltávolítottuk.
          Az új bejegyzések megjelenítése és a nyilvános beküldés átmenetileg szünetel.
        </p>
        <Link
          href="/mesterségek"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
        >
          Kategóriák megtekintése
        </Link>
      </section>
    </main>
  );
}