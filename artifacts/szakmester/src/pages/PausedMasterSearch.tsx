import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { Search } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { useCategoryGroups } from "@/lib/categories-live";
import { CATEGORY_BASE_PATH } from "@/lib/category-paths";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { HU_SETTLEMENTS } from "@/lib/hu-settlements";

const counties = [...new Set(HU_SETTLEMENTS.map((s) => s.county))].sort((a, b) => a.localeCompare(b, "hu"));

export function PausedMasterSearch() {
  const [, navigate] = useLocation();
  // A statikus oldal hash-útvonalat, a fejlesztői előnézet normál query stringet használ.
  const query = new URLSearchParams(window.location.hash.split("?")[1] ?? window.location.search);
  const requestedCategory = query.get("category") ?? "";
  const { groups, loading, error } = useCategoryGroups();
  const categories = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const category = categories.find((item) => item.id === requestedCategory);
  const [county, setCounty] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [street, setStreet] = useState("");

  useSeo({
    title: `${category?.label ?? "Szakember"} keresés | Szakmester.hu`,
    description: "Kategória és helyszín szerint szűrhető szakemberkereső. A nyilvános mesterprofilok jelenleg szünetelnek.",
    canonical: MASTER_BASE_PATH,
  });

  return (
    <main className="min-h-[65vh] bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <Link href={CATEGORY_BASE_PATH} className="text-sm font-semibold text-[#1e3a8a] hover:underline">← Vissza a kategóriákhoz</Link>
        <h1 className="mt-5 text-3xl font-black text-[#0f1f4a]">{category ? `${category.label} szakemberek` : "Szakemberkereső"}</h1>
        <p className="mt-2 text-slate-600">Kategória és helyszín alapján kereshet. Csak a jóváhagyott, nyilvánosan megjeleníthető profilok szerepelhetnek itt.</p>
        {loading ? (
          <p role="status" className="mt-6">Kategóriák betöltése…</p>
        ) : error ? (
          <p role="alert" className="mt-6 text-red-700">A kategóriák betöltése sikertelen: {error}</p>
        ) : (
          <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm font-semibold text-[#0f1f4a]">
                Szakma
                <select className="h-11 rounded-xl border border-slate-300 px-3" value={category?.id ?? ""} onChange={(e) => {
                   navigate(`${MASTER_BASE_PATH}${e.target.value ? `?category=${encodeURIComponent(e.target.value)}` : ""}`);
                }}>
                  <option value="">Minden szakma</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-sm font-semibold text-[#0f1f4a]">
                Megye
                <select className="h-11 rounded-xl border border-slate-300 px-3" value={county} onChange={(e) => setCounty(e.target.value)}>
                  <option value="">Minden megye</option>
                  {counties.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-sm font-semibold text-[#0f1f4a]">
                Irányítószám
                <input inputMode="numeric" maxLength={4} pattern="[0-9]*" className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Pl. 1051" value={zipCode} onChange={(e) => setZipCode(e.target.value.replace(/\D/g, "").slice(0, 4))} />
              </label>
              <label className="flex flex-col gap-2 text-sm font-semibold text-[#0f1f4a]">
                Utcanév
                <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Pl. Fő utca" value={street} onChange={(e) => setStreet(e.target.value)} />
              </label>
            </div>
            <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-[#0f1f4a]" role="status">
              <Search className="mr-2 inline h-4 w-4" />
              Jelenleg 0 nyilvános mesterprofil található{category ? ` a(z) ${category.label} kategóriában` : ""}. A profilok megjelenítése átmenetileg szünetel; a szűrők csak a jóváhagyott profilok ellenőrzése és a szüneteltetés feloldása után adnak találatot.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}