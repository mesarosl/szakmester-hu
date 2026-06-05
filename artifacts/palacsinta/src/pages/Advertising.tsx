import { useState } from "react";
import { SEOHead } from "@/components/shared/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const AD_TYPES = [
  "Leaderboard banner (728x90)",
  "Rectangle banner (300x250)",
  "Szponzorált recept",
  "Termékmegjelenítés tippek rovatban",
  "Palacsintázó kiemelt listázása",
  "Egyéb",
];

type Status = "idle" | "loading" | "success" | "error";

export default function Advertising() {
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    adType: "",
    budget: "",
    message: "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const [statusMsg, setStatusMsg] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch(`${BASE}/../palacsinta-api/advertising-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json() as { ok?: boolean; error?: string; message?: string };
      if (res.ok && data.ok) {
        setStatus("success");
        setStatusMsg(data.message ?? "Ajánlatkérése megérkezett, hamarosan felvesszük Önnel a kapcsolatot.");
      } else {
        setStatus("error");
        setStatusMsg(data.error ?? "Hiba történt, kérjük próbálja újra.");
      }
    } catch {
      setStatus("error");
      setStatusMsg("Hálózati hiba. Kérjük próbálja újra.");
    }
  }

  return (
    <div className="pt-24 pb-12 min-h-screen">
      <SEOHead 
        title="Hirdetés" 
        description="Hirdetési lehetőségek a palacsinta.com portálon. Érje el a magyar gasztronómia iránt érdeklődő közönséget!" 
      />

      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-8 text-center">Hirdetési lehetőségek</h1>
        
        <p className="text-lg text-muted-foreground mb-10 text-center max-w-2xl mx-auto">
          A palacsinta.com Magyarország meghatározó tematikus gasztroportálja. Havonta több tízezer, a sütés-főzés és a magyar gasztronómia iránt érdeklődő látogató keresi fel oldalunkat.
        </p>

        {/* Banner specs */}
        <h2 className="font-serif text-2xl font-bold mt-8 mb-4">Banner specifikációk</h2>
        <div className="bg-orange-50 p-6 rounded-xl border border-orange-100 mb-10">
          <ul className="space-y-4 list-none p-0 m-0">
            <li className="flex flex-col md:flex-row gap-4 border-b border-orange-200 pb-4">
              <div className="font-bold min-w-[200px]">Leaderboard (Fejléc)</div>
              <div>
                <p className="m-0">Méret: 728x90 px</p>
                <p className="m-0 text-sm text-muted-foreground">Kiváló láthatóság a tartalom felett és között. Mobilon reszponzívan igazodik.</p>
              </div>
            </li>
            <li className="flex flex-col md:flex-row gap-4 pt-2">
              <div className="font-bold min-w-[200px]">Rectangle (Oldalsáv/Köztes)</div>
              <div>
                <p className="m-0">Méret: 300x250 px</p>
                <p className="m-0 text-sm text-muted-foreground">Ideális cikkek közötti elhelyezésre és figyelemfelkeltő képes hirdetésekhez.</p>
              </div>
            </li>
          </ul>
        </div>

        <h2 className="font-serif text-2xl font-bold mt-10 mb-4">Kiemelt megjelenések</h2>
        <ul className="list-disc pl-6 mb-10 space-y-2 text-muted-foreground">
          <li>Szponzorált receptek közzétételére</li>
          <li>Termékmegjelenítésre a tippek/trükkök rovatban</li>
          <li>Palacsintázók kiemelt listázására az üzletkeresőben</li>
        </ul>

        {/* Advertising request form */}
        <div className="bg-white rounded-2xl shadow-sm border border-border p-8 md:p-10">
          <h2 className="text-2xl font-serif font-bold mb-2 text-foreground">Egyedi ajánlatkérés</h2>
          <p className="text-muted-foreground mb-8">Töltse ki az alábbi űrlapot, és munkatársunk 1-2 munkanapon belül felveszi Önnel a kapcsolatot.</p>

          {status === "success" ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
              <p className="text-green-800 font-semibold text-lg">{statusMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1" htmlFor="companyName">
                    Cég / Vállalkozás neve <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="companyName"
                    name="companyName"
                    required
                    value={form.companyName}
                    onChange={handleChange}
                    placeholder="Pl. Magyar Pék Kft."
                    disabled={status === "loading"}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1" htmlFor="contactName">
                    Kapcsolattartó neve <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="contactName"
                    name="contactName"
                    required
                    value={form.contactName}
                    onChange={handleChange}
                    placeholder="Pl. Kovács Péter"
                    disabled={status === "loading"}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1" htmlFor="email">
                    E-mail cím <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="pelda@ceg.hu"
                    disabled={status === "loading"}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1" htmlFor="phone">
                    Telefonszám
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+36 30 123 4567"
                    disabled={status === "loading"}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1" htmlFor="adType">
                    Hirdetés típusa <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="adType"
                    name="adType"
                    required
                    value={form.adType}
                    onChange={handleChange}
                    disabled={status === "loading"}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    <option value="">Válasszon...</option>
                    {AD_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1" htmlFor="budget">
                    Tervezett hirdetési büdzsé
                  </label>
                  <Input
                    id="budget"
                    name="budget"
                    value={form.budget}
                    onChange={handleChange}
                    placeholder="Pl. 50 000 – 100 000 Ft/hó"
                    disabled={status === "loading"}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1" htmlFor="message">
                  Egyéb megjegyzés, kérdés <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Írja le hirdetési céljait, célközönségét vagy bármilyen egyéb kérését."
                  disabled={status === "loading"}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 resize-y"
                />
              </div>

              {status === "error" && (
                <p className="text-red-600 text-sm">{statusMsg}</p>
              )}

              <Button type="submit" size="lg" className="w-full rounded-xl" disabled={status === "loading"}>
                {status === "loading" ? "Küldés..." : "Ajánlatkérés elküldése"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
