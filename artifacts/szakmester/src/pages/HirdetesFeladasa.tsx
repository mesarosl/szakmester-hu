import { useState } from "react";
import { useSeo } from "@/hooks/useSeo";
import { CheckCircle, Star, Zap, Shield, Users, TrendingUp, Search, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useCategoryGroups } from "@/lib/categories-live";
import { getTopAdKeywords, getAllAdKeywords } from "@/lib/seoKeywords";

const PLANS = [
  {
    name: "Alap",
    price: "Ingyenes",
    period: "",
    color: "border-gray-200",
    headerColor: "bg-gray-50",
    features: ["Profil a listán", "5 fénykép", "Elérhetőség megadása", "Kategória szerinti megjelenés"],
    cta: "Ingyenes regisztráció",
    highlighted: false,
  },
  {
    name: "Prémium",
    price: "4 900 Ft",
    period: "/ hó",
    color: "border-[#f97316]",
    headerColor: "bg-gradient-to-br from-[#f97316] to-[#ea580c]",
    features: ["Kiemelés a keresőben", "Korlátlan fotók", "Videó bemutató", "Top 6 megjelenés lehetősége", "Értékelési rendszer", "Prioritás ügyfélszolgálat"],
    cta: "Prémium megrendelése",
    highlighted: true,
  },
  {
    name: "Business",
    price: "12 900 Ft",
    period: "/ hó",
    color: "border-[#1e3a8a]",
    headerColor: "bg-gradient-to-br from-[#1e3a8a] to-[#1e40af]",
    features: ["Minden Prémium előny", "Banner hirdetés", "Munkabörze prioritás", "Havi statisztikai riport", "Dedikált account manager", "Versenytárs elemzés"],
    cta: "Business megrendelése",
    highlighted: false,
  },
];

export function HirdetesFeladasa() {
  useSeo({
    title: "Hirdetés feladása – Adja fel munkahirdetését ingyenesen",
    description: "Adja fel munkahirdetését a Szakmester.hu munkabörze portálján. Több ezer szakember látja ajánlatát. Gyors, egyszerű, ingyenes hirdetésfeladás.",
    keywords: "munkahirdetés feladás, szakember hirdetés, felújítás hirdetés, munka feladás, szakmunkás keresés, 74 szakma kategória",
    canonical: "/hirdetes-feladasa",
  });

  const { groups: categoryGroups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const categories = categoryGroups.flatMap((group) => group.items);
  const [submitted, setSubmitted] = useState(false);
  const [showAllKw, setShowAllKw] = useState(false);
  const [form, setForm] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    categorySlug: "",
    categoryLabel: "",
    message: "",
  });

  const topKeywords = form.categorySlug ? getTopAdKeywords(form.categorySlug) : [];
  const allKeywords = form.categorySlug ? getAllAdKeywords(form.categorySlug) : [];
  const displayedKeywords = showAllKw ? allKeywords : topKeywords;

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const slug = e.target.value;
    const label = categories.find((category) => category.id === slug)?.label ?? "";
    setForm((f) => ({ ...f, categorySlug: slug, categoryLabel: label }));
    setShowAllKw(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email) {
      toast.error("Kérjük töltse ki a kötelező mezőket!");
      return;
    }
    if (categoriesLoading) {
      toast.error("A szakmakategóriák betöltése folyamatban van. Próbálja újra később!");
      return;
    }
    if (categoriesError) {
      toast.error(`A szakmakategóriák nem tölthetők be: ${categoriesError}`);
      return;
    }
    if (!categories.length) {
      toast.error("Jelenleg nem érhetők el szakmakategóriák.");
      return;
    }
    if (!form.categorySlug || !categories.some((category) => category.id === form.categorySlug)) {
      toast.error("Kérjük válasszon egy elérhető szakmakategóriát!");
      return;
    }
    setSubmitted(true);
    toast.success("Sikeres küldés! 24 órán belül visszahívjuk.");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-[#1e3a8a] to-[#1e40af] text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-black mb-4">Hirdetés feladása</h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto">
            Regisztráljon szakmesterként vagy adja fel munkahirdetését – egyszerűen, gyorsan, hatékonyan!
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Statisztikák */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: Users, label: "Aktív felhasználó", value: "50 000+" },
            { icon: TrendingUp, label: "Havi megtekintés", value: "200 000+" },
            { icon: Star, label: "Értékelés átlag", value: "4.8 / 5" },
            { icon: Shield, label: "Ellenőrzött mester", value: "100%" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white rounded-xl p-5 text-center shadow-sm border">
              <Icon className="w-8 h-8 text-[#f97316] mx-auto mb-2" />
              <div className="text-2xl font-black text-[#1e3a8a]">{value}</div>
              <div className="text-sm text-gray-500 mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Csomagok */}
        <h2 className="text-2xl font-black text-center text-[#1e3a8a] mb-8">Válasszon csomagot</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border-2 overflow-hidden shadow-sm hover:shadow-lg transition-all ${plan.color} ${plan.highlighted ? "scale-105 shadow-xl" : ""}`}
            >
              <div className={`${plan.headerColor} text-white p-6 ${!plan.highlighted ? "text-gray-800" : ""}`}>
                {plan.highlighted && (
                  <div className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest mb-3">
                    <Zap className="w-3.5 h-3.5" /> Legnépszerűbb
                  </div>
                )}
                <h3 className={`text-2xl font-black mb-1 ${!plan.highlighted ? "text-gray-800" : ""}`}>{plan.name}</h3>
                <div className={`text-3xl font-black ${!plan.highlighted ? "text-[#1e3a8a]" : ""}`}>
                  {plan.price}
                  <span className="text-base font-normal opacity-80">{plan.period}</span>
                </div>
              </div>
              <div className="p-6 bg-white">
                <ul className="space-y-3 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full font-bold h-12 ${plan.highlighted ? "bg-[#f97316] hover:bg-[#ea580c] text-white" : "bg-[#1e3a8a] hover:bg-[#1e40af] text-white"}`}
                >
                  {plan.cta}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Kapcsolatfelvétel form + SEO kulcsszó előnézet */}
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border p-8">
            <h2 className="text-2xl font-black text-[#1e3a8a] mb-2 text-center">Kapcsolatfelvétel</h2>
            <p className="text-gray-500 text-sm text-center mb-6">Töltse ki az alábbi űrlapot és 24 órán belül visszahívjuk!</p>

            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">Köszönjük az érdeklődést!</h3>
                <p className="text-gray-500">Kollegánk hamarosan felveszi Önnel a kapcsolatot.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">Teljes név *</label>
                    <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Kovács János" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">Cégnév</label>
                    <Input value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} placeholder="Kovács Kft." />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">Telefonszám *</label>
                    <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="0630 654 7123" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">Email *</label>
                    <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="kovacs@email.hu" />
                  </div>
                </div>

                {/* Kategória dropdown — csoportosítva */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Szakma / kategória *</label>
                  <select
                    value={form.categorySlug}
                    onChange={handleCategoryChange}
                    disabled={categoriesLoading || !!categoriesError || categories.length === 0}
                    required
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                  >
                    <option value="">— Válasszon szakmát —</option>
                    {categoryGroups.map((group) => (
                      <optgroup key={group.id} label={`${group.emoji} ${group.label}`}>
                        {group.items.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.emoji} {cat.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  {categoriesLoading && <p role="status" className="mt-1 text-xs text-gray-500">Szakmakategóriák betöltése...</p>}
                  {categoriesError && <p role="alert" className="mt-1 text-xs text-red-600">Nem sikerült betölteni a szakmakategóriákat: {categoriesError}</p>}
                  {!categoriesLoading && !categoriesError && categories.length === 0 && <p role="status" className="mt-1 text-xs text-gray-500">Jelenleg nincs elérhető szakmakategória.</p>}
                  {!!form.categorySlug && !categoriesLoading && !categoriesError && !categories.some((category) => category.id === form.categorySlug) && (
                    <p role="alert" className="mt-1 text-xs text-amber-700">A korábban választott kategória már nem érhető el. Válasszon másikat!</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">Üzenet</label>
                  <Textarea
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Kérdése, megjegyzése..."
                    rows={3}
                  />
                </div>
                <Button type="submit" className="w-full bg-[#f97316] hover:bg-[#ea580c] text-white font-bold h-12 text-base">
                  Küldés – visszahívást kérek!
                </Button>
              </form>
            )}
          </div>

          {/* Google Ads kulcsszó előnézet panel */}
          {form.categorySlug && topKeywords.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
              <div className="bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-4 flex items-center gap-3">
                <div className="bg-white/20 rounded-lg p-2">
                  <Search className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white font-black text-base">Google Ads kulcsszó előnézet</div>
                  <div className="text-blue-200 text-xs">
                    Ezekre a keresésekre fog megjelenni az Ön hirdetése · {form.categoryLabel}
                  </div>
                </div>
                <div className="ml-auto bg-[#f97316] text-white text-xs font-bold px-3 py-1 rounded-full">
                  {allKeywords.length} kulcsszó
                </div>
              </div>

              <div className="p-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {displayedKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-[#1e3a8a] text-xs font-semibold px-3 py-1.5 rounded-full"
                    >
                      <Tag className="w-3 h-3 shrink-0" />
                      {kw}
                    </span>
                  ))}
                </div>

                {allKeywords.length > topKeywords.length && (
                  <button
                    type="button"
                    onClick={() => setShowAllKw((v) => !v)}
                    className="text-sm text-[#1e3a8a] font-semibold hover:underline"
                  >
                    {showAllKw
                      ? "▲ Kevesebbet mutatok"
                      : `▼ Összes ${allKeywords.length} kulcsszó megjelenítése`}
                  </button>
                )}

                <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { label: "Kulcsszavak száma", value: `${allKeywords.length} db`, color: "text-[#1e3a8a]" },
                    { label: "Lefedett keresések", value: "Havi 1 000–50 000", color: "text-green-600" },
                    { label: "SEO frissítve", value: "Automatikusan", color: "text-[#f97316]" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                      <div className={`text-lg font-black ${color}`}>{value}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Nem választott még kategóriát — teaser */}
          {!form.categorySlug && (
            <div className="bg-gradient-to-r from-blue-50 to-orange-50 border border-blue-100 rounded-2xl p-6 flex items-start gap-4">
              <div className="bg-[#f97316] rounded-xl p-3 shrink-0">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-black text-[#1e3a8a] text-base mb-1">Google Ads kulcsszó előnézet</div>
                <p className="text-sm text-gray-600">
                  Válasszon szakmát a fenti legördülőből, és azonnal megmutatjuk, hogy pontosan milyen Google-kereső
                  kifejezésekre fog megjelenni az Ön hirdetése — szakmánként <strong>20–25 célzott kulcsszóval</strong>.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["vízvezetékszerelő csőtörés javítás", "duguláselhárítás azonnali", "villany hiba elhárítás", "festő árajánlat Budapest"].map((ex) => (
                    <span key={ex} className="text-xs bg-white border border-blue-200 text-[#1e3a8a] px-2.5 py-1 rounded-full font-medium">
                      🔍 {ex}
                    </span>
                  ))}
                  <span className="text-xs text-gray-400 px-2 py-1">… és még sok más</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
