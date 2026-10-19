import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import { Car, CheckCircle, HeartHandshake, Home, Shield, Star, TrendingUp } from "lucide-react";
import { useSiteConfig } from "@/hooks/useSiteConfig";

const TYPES = [
  { icon: Home, label: "Ház/Lakás" },
  { icon: Shield, label: "Vagyontárgyak" },
  { icon: Car, label: "Gépjármű" },
  { icon: TrendingUp, label: "Drón" },
  { icon: HeartHandshake, label: "Életbiztosítás" },
  { icon: Star, label: "Egészség" },
];

export function InsuranceSection() {
  const { insuranceTitle, insuranceDescription } = useSiteConfig();
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setStatus("sending");
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}php/submit.php?type=insurance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          insuranceType: data.get("insuranceType"),
          website: data.get("website"),
          consent: data.get("consent") === "on",
        }),
      });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Nem sikerült elküldeni az ajánlatkérést.");
      }
      form.reset();
      setStatus("success");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Hálózati hiba. Próbálja újra később.");
      setStatus("idle");
    }
  }

  return (
    <section className="relative overflow-hidden bg-[#0a1628] px-5 py-20 text-white" aria-labelledby="insurance-heading">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#f97316]/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#fbbf24]/5 blur-3xl" />
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-10 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#fbbf24]/30 bg-[#fbbf24]/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-[#fbbf24]">
            <Shield className="h-4 w-4" /> Lakossági és vállalkozói biztosítás
          </span>
        </div>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <h2 id="insurance-heading" className="text-4xl font-black leading-tight md:text-5xl">{insuranceTitle}</h2>
            <p className="mt-5 max-w-lg leading-7 text-blue-200">{insuranceDescription}</p>
            <div data-hu-insurance-residential className="mt-6 max-w-lg border-l-2 border-[#fbbf24] pl-5 text-blue-200">
              <h3 className="mb-3 text-xl font-bold text-white">Lakossági biztosítás mindenkinek</h3>
              <p className="mb-3 leading-7">
                A megfelelő védelem nemcsak szakembereknek és vállalkozásoknak fontos.
                Magánszemélyek és családok is tájékozódhatnak itt a lakossági biztosításokról:
                házra, lakásra, vagyontárgyakra, gépjárműre, valamint élet- és egészségbiztosításra
                is kérhet tájékoztatást.
              </p>
              <p className="leading-7">
                <strong className="text-white">Tájékozódjon, és kérjen ingyenes ajánlatot!</strong>{" "}
                Az itt található űrlapon válassza ki az Önt érdeklő biztosítást, és adja meg
                elérhetőségét. Az ingyenes ajánlatkérés minden érdeklődő számára elérhető,
                nem csak szakembereknek és vállalkozásoknak.
              </p>
            </div>
            <div className="mt-9 space-y-4">
              {[
                { number: "01", title: "Töltse ki az űrlapot", subtitle: "Adja meg nevét, telefonszámát és az érdeklődési területet." },
                { number: "02", title: "Továbbítjuk a megkeresést", subtitle: "A megadott adatokat az adminban beállított biztosítási kapcsolattartónak küldjük." },
                { number: "03", title: "Személyre szabott tájékoztatás", subtitle: "A további egyeztetés a megadott elérhetőségen történhet." },
              ].map((step) => (
                <div key={step.number} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f97316]/40 bg-[#f97316]/15 text-sm font-black text-[#fbbf24]">{step.number}</span>
                  <div><h3 className="font-black">{step.title}</h3><p className="mt-0.5 text-sm text-blue-300">{step.subtitle}</p></div>
                </div>
              ))}
            </div>
            <div className="mt-9 flex flex-wrap gap-2">
              {TYPES.map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100">
                  <Icon className="h-4 w-4 text-[#fbbf24]" />{label}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/5 p-7 shadow-2xl backdrop-blur-lg md:p-8">
            {status === "success" ? (
              <div role="status" className="py-8 text-center">
                <CheckCircle className="mx-auto mb-5 h-14 w-14 text-green-400" />
                <h3 className="text-2xl font-black">Megkaptuk a kérését!</h3>
                <p className="mt-2 text-blue-200">Az ajánlatkérést továbbítottuk a biztosítási kapcsolattartónak.</p>
                <button type="button" onClick={() => setStatus("idle")} className="mt-6 text-sm font-bold text-[#fbbf24] underline">Új ajánlatkérés</button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <h3 className="text-2xl font-black">Ingyenes ajánlatot kérek</h3>
                <p className="text-sm text-blue-300">Adja meg az elérhetőségét a biztosítási tájékoztatáshoz.</p>
                <label className="block text-sm font-bold text-blue-100">
                  Teljes neve
                  <input name="name" required minLength={2} maxLength={100} autoComplete="name" className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:border-[#f97316] focus:outline-none" placeholder="Név" />
                </label>
                <label className="block text-sm font-bold text-blue-100">
                  Telefonszám
                  <input name="phone" type="tel" required minLength={6} maxLength={35} autoComplete="tel" className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:border-[#f97316] focus:outline-none" placeholder="+36 30 123 4567" />
                </label>
                <label className="block text-sm font-bold text-blue-100">
                  E-mail (opcionális)
                  <input name="email" type="email" autoComplete="email" className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:border-[#f97316] focus:outline-none" placeholder="pelda@email.hu" />
                </label>
                <label className="block text-sm font-bold text-blue-100">
                  Biztosítás típusa
                  <select name="insuranceType" className="mt-1.5 w-full rounded-xl border border-white/20 bg-[#152641] px-4 py-3 text-white focus:border-[#f97316] focus:outline-none">
                    {TYPES.map(({ label }) => <option key={label} value={label}>{label}</option>)}
                  </select>
                </label>
                <input name="website" type="text" autoComplete="off" tabIndex={-1} className="hidden" aria-hidden="true" />
                <label className="flex items-start gap-3 text-xs leading-5 text-blue-200">
                  <input name="consent" type="checkbox" required className="mt-1 accent-[#f97316]" />
                  <span>Hozzájárulok, hogy adataimat a biztosítási megkeresés továbbításához kezeljék. <Link href="/adatvedelem" className="font-bold text-[#fbbf24] underline">Adatvédelmi tájékoztató</Link></span>
                </label>
                {error && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
                <button type="submit" disabled={status === "sending"} className="w-full rounded-xl bg-[#f97316] px-6 py-3.5 text-base font-black text-white shadow-lg hover:bg-[#ea6c0a] disabled:opacity-60">
                  {status === "sending" ? "Küldés…" : "Ingyenes ajánlatot kérek"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}