import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { User, Phone, Mail, MapPin, Lock, Check, ClipboardList, ChevronDown, Eye, Calendar, Star } from "lucide-react";

const COUNTIES = [
  "Wien","Niederösterreich","Oberösterreich","Steiermark","Tirol",
  "Kärnten","Salzburg","Burgenland","Vorarlberg",
  "Bayern","Baden-Württemberg","Berlin","Brandenburg","Bremen",
  "Hamburg","Hessen","Mecklenburg-Vorpommern","Niedersachsen",
  "Nordrhein-Westfalen","Rheinland-Pfalz","Saarland","Sachsen",
  "Sachsen-Anhalt","Schleswig-Holstein","Thüringen",
];

const REGISTRATION_PAUSED = true;
const REGISTRATION_PAUSE_NOTICE = "Registrierungen für Auftraggeber und neue Inserate sind derzeit pausiert. Dieses Formular bleibt zur Information sichtbar; es werden keine Daten übermittelt.";

interface FormData {
  email: string; password: string; password2: string;
  firstName: string; lastName: string;
  phone: string; city: string; county: string; companyName: string;
}

/* ─── AnimatedContent ─── */
function AnimatedContent({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)", transition: "opacity 0.4s ease, transform 0.4s ease" }}>
      {children}
    </div>
  );
}

/* ─── JobPostingMockup ─── */
function JobPostingMockup({ name, city }: { name: string; city: string }) {
  return (
    <div className="border-2 border-gray-100 rounded-2xl overflow-hidden shadow-md bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-4 py-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">🏠 Maurer</span>
          <span className="ml-auto text-[10px] text-white/60 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Heute aufgegeben
          </span>
        </div>
        <h3 className="font-black text-white text-sm leading-tight">Badsanierung mit Fliesenarbeiten</h3>
        <p className="text-xs text-blue-200 mt-1 flex items-center gap-1">📍 {city || "Wien"}, Niederösterreich</p>
      </div>
      {/* Body */}
      <div className="p-4">
        <p className="text-xs text-gray-600 leading-relaxed mb-3">
          Vollständige Renovierung eines 10 m² Badezimmers — Verfliesung, Fliesenlegen, Sanitärwechsel...
        </p>
        <div className="flex items-center gap-3 text-[10px] text-gray-500 mb-3 pb-3 border-b border-gray-100">
          <span className="flex items-center gap-1">⏰ Abgabefrist: 01.08.2026</span>
          <span className="flex items-center gap-1">👤 {name || "Hans Müller"}</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex-1 py-1.5 bg-[#f97316] text-white text-[10px] font-bold rounded-lg">📞 Angebot abgeben</button>
          <div className="flex items-center gap-1 text-[10px] text-gray-400">
            <Eye className="w-3 h-3" /> 14 Aufrufe
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── WieFunktioniertEs ─── */
function WieFunktioniertEs() {
  const [open, setOpen] = useState(false);

  const steps = [
    { num: 1, emoji: "📝", title: "Sie registrieren sich kostenlos", desc: "Nur wenige Felder ausfüllen — das dauert 2 Minuten. Keine Kreditkarte, keine Vorauszahlung.", time: "~2 Min.", badge: "bg-orange-100 text-orange-700" },
    { num: 2, emoji: "📋", title: "Sie geben eine Stellenanzeige auf", desc: "Sie beschreiben die Arbeit: was gebraucht wird, wo, wann. Sie können auch Fotos für genauere Angebote anhängen.", time: "~3 Min.", badge: "bg-blue-100 text-blue-700" },
    { num: 3, emoji: "🤝", title: "Fachleute bewerben sich", desc: "Geprüfte, bewertete Fachleute kontaktieren Sie — Sie wählen das beste Angebot aus.", time: "24–48 Std.", badge: "bg-green-100 text-green-700" },
  ];

  return (
    <div className="mb-6">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between bg-white/10 hover:bg-white/15 rounded-2xl px-5 py-4 text-white font-bold transition-all border border-white/10 group"
      >
        <span className="flex items-center gap-3">
          <span className="text-2xl">💡</span>
          <span className="text-left">
            <span className="block text-base font-bold">Wie funktioniert die Auftraggeber-Registrierung?</span>
            <span className="text-white/50 text-xs font-normal">Klicken Sie hier — Anzeigenvorschau inklusive!</span>
          </span>
        </span>
        <ChevronDown className={`w-5 h-5 shrink-0 text-white/70 group-hover:text-white transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Hero */}
          <div className="bg-gradient-to-br from-[#f97316] to-[#c2410c] px-6 py-7 text-center">
            <AnimatedContent>
              <div className="text-5xl mb-3">🏗️</div>
              <h2 className="text-xl font-black text-white mb-1">Stellenanzeige kostenlos aufgeben!</h2>
              <p className="text-orange-100 text-sm max-w-xs mx-auto">
                Registrieren Sie sich, geben Sie die Arbeit auf — geprüfte Fachleute werden Sie kontaktieren.
              </p>
            </AnimatedContent>
          </div>

          <div className="p-6">
            {/* Steps */}
            <div className="space-y-3 mb-6">
              {steps.map((s, i) => (
                <AnimatedContent key={s.num} delay={i * 100}>
                  <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-[#f97316] text-white font-black text-sm flex items-center justify-center shrink-0">
                      {s.num}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-lg">{s.emoji}</span>
                        <span className="font-bold text-gray-900 text-sm">{s.title}</span>
                        <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full ${s.badge}`}>{s.time}</span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                </AnimatedContent>
              ))}
            </div>

            {/* Vorteile */}
            <AnimatedContent delay={300}>
              <div className="bg-green-50 border-2 border-green-100 rounded-2xl p-4 mb-6">
                <p className="font-bold text-green-900 text-sm mb-2">✅ Warum ist das besser als die herkömmliche Suche?</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    "Kostenlose Anzeigenschaltung",
                    "Geprüfte Fachleute",
                    "Mehr Angebote = besserer Preis",
                    "Sie wählen aus",
                    "Entscheidung nach Bewertungen",
                    "Schnelle Rückmeldung 24–48h",
                  ].map((b) => (
                    <div key={b} className="flex items-center gap-1.5 text-xs text-green-800">
                      <Check className="w-3 h-3 text-green-600 shrink-0" />{b}
                    </div>
                  ))}
                </div>
              </div>
            </AnimatedContent>

            {/* Anzeigenvorschau */}
            <AnimatedContent delay={400}>
              <div className="mb-5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5" />
                  So wird Ihre Anzeige für Fachleute aussehen:
                </p>
                <JobPostingMockup name="Hans Müller" city="Wien" />
                <p className="text-[10px] text-gray-400 mt-2 text-center">Dies ist eine Musteranzeige — Ihre erscheint mit Ihren eigenen Daten</p>
              </div>
            </AnimatedContent>

            {/* Fachmann-Statistiken */}
            <AnimatedContent delay={500}>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { num: "500+", label: "Geprüfte Fachleute" },
                  { num: "4.8★", label: "Durchschnittsbewertung" },
                  { num: "24h", label: "Ø Reaktionszeit" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center bg-[#0f1f4a]/5 rounded-xl py-3">
                    <p className="font-black text-[#f97316] text-lg leading-none">{stat.num}</p>
                    <p className="text-[10px] text-gray-500 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </AnimatedContent>

            <button
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-sm transition-colors"
            >
              Verstanden — jetzt kostenlos registrieren! →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function MegrendeloRegisztracio() {
  useSeo({ title: "Auftraggeber-Registrierung | FACHMEISTER.eu", description: "Registrieren Sie sich als Auftraggeber und geben Sie Stellenanzeigen auf der Jobbörse auf." });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormData>({
    email: "", password: "", password2: "",
    firstName: "", lastName: "",
    phone: "", city: "", county: "", companyName: "",
  });

  function set(k: keyof FormData, v: string) { setForm({ ...form, [k]: v }); }

  function validate(): string | null {
    if (!form.email || !form.email.includes("@")) return "Eine gültige E-Mail-Adresse ist erforderlich";
    if (!form.password || form.password.length < 8) return "Das Passwort muss mindestens 8 Zeichen lang sein";
    if (form.password !== form.password2) return "Die Passwörter stimmen nicht überein";
    if (!form.firstName || !form.lastName) return "Vorname und Nachname sind erforderlich";
    if (!form.phone) return "Telefonnummer ist erforderlich";
    if (!form.county) return "Bundesland ist erforderlich";
    if (!form.city) return "Ort ist erforderlich";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (REGISTRATION_PAUSED) {
      setError(REGISTRATION_PAUSE_NOTICE);
      return;
    }
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/php/submit.php?type=register-megrendelo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Registrierung fehlgeschlagen");
      }
      setSuccess(true);
      // Google Ads Konversion: Auftraggeber-Registrierung
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-XXXXXXXXXX/megrendelo_reg' });
      (window as any).gtag?.('event', 'sign_up', { method: 'megrendelo' });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ein Fehler ist aufgetreten");
    } finally {
      setLoading(false);
    }
  }

  /* ── ERFOLGREICH ── */
  if (success) {
    return (
      <div className="min-h-screen bg-[#0f1f4a] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Registrierung erfolgreich! 🎉</h2>
            <p className="text-gray-600 text-sm mb-1">
              Ihr Konto wurde erstellt — Sie können jetzt Stellenanzeigen aufgeben.
            </p>
            <p className="text-xs text-gray-400">Bitte bestätigen Sie Ihre E-Mail-Adresse: <strong>{form.email}</strong></p>
          </div>

          {/* Anzeigenvorschau */}
          <div className="mb-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center flex items-center justify-center gap-2">
              <Eye className="w-3.5 h-3.5" /> So wird Ihre Anzeige aussehen:
            </p>
            <JobPostingMockup
              name={`${form.firstName} ${form.lastName}`}
              city={form.city || "Wien"}
            />
            <div className="mt-3 p-3 bg-orange-50 rounded-xl border border-orange-100 text-xs text-orange-800">
              <p className="font-semibold mb-1">📸 Tipp: Fügen Sie Fotos der Arbeit hinzu!</p>
              <p>Anzeigen mit Bildern erhalten <strong>2x mehr Angebote</strong> von Fachleuten.</p>
            </div>
          </div>

          {/* Nächste Schritte */}
          <div className="bg-blue-50 rounded-xl p-4 mb-5">
            <p className="text-xs font-bold text-blue-900 mb-2">🚀 Nächste Schritte:</p>
            <div className="space-y-1.5">
              {[
                "E-Mail-Adresse bestätigen",
                "Erste Stellenanzeige aufgeben",
                "Das beste Angebot auswählen",
              ].map((step, i) => (
                <div key={step} className="flex items-center gap-2 text-xs text-blue-800">
                  <span className="w-5 h-5 rounded-full bg-[#f97316] text-white font-bold flex items-center justify-center text-[10px] shrink-0">{i + 1}</span>
                  {step}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Link href="/munkaborze">
              <button className="w-full py-3 rounded-xl bg-[#f97316] text-white font-bold hover:bg-[#ea6c0a] transition-colors text-sm">
                Anzeige aufgeben →
              </button>
            </Link>
            <Link href="/">
              <button className="w-full py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold hover:bg-[#0f1f4a]/5 transition-colors text-sm">
                Zurück zur Startseite
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1f4a] py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <Link href="/">
            <span className="text-4xl font-black">
              <span className="text-[#f97316]">FACH</span>
              <span className="text-white">MEISTER</span>
            </span>
          </Link>
          <div className="flex items-center justify-center gap-2 mt-4 mb-1">
            <div className="w-9 h-9 rounded-xl bg-[#0f1f4a]/80 border border-white/20 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Auftraggeber-Registrierung</h1>
          </div>
          <p className="text-white/60 mt-1 text-sm">Stellenanzeige aufgeben — schnell, einfach, kostenlos!</p>
        </div>

        {/* Wie funktioniert es Accordion */}
        <WieFunktioniertEs />

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div role="alert" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <strong className="block">Registrierungen derzeit pausiert</strong>
            <span>{REGISTRATION_PAUSE_NOTICE}</span>
          </div>
          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-medium">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
            <fieldset disabled={REGISTRATION_PAUSED} className="m-0 min-w-0 space-y-5 border-0 p-0">
            {/* Persönliche Daten */}
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <User className="w-4 h-4 text-[#f97316]" /> Angaben zur Kontaktperson
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Vorname *</label>
                  <input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder="Hans" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nachname *</label>
                  <input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Müller" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Firmenname (optional)</label>
                  <input value={form.companyName} onChange={(e) => set("companyName", e.target.value)} placeholder="Müller GmbH (falls im Namen eines Unternehmens)" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
              </div>
            </div>

            {/* Kontodaten */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <Lock className="w-4 h-4 text-[#f97316]" /> Kontodaten
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">E-Mail-Adresse *</label>
                  <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="email@example.at" autoComplete="email" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Passwort * (mind. 8 Z.)</label>
                    <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Passwort bestätigen *</label>
                    <input type="password" value={form.password2} onChange={(e) => set("password2", e.target.value)} autoComplete="new-password" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Kontakt */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-[#f97316]" /> Kontakt
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Telefonnummer *</label>
                  <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+43 660 123 4567" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Bundesland *</label>
                  <select value={form.county} onChange={(e) => set("county", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none">
                    <option value="">Bitte wählen...</option>
                    {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Ort *</label>
                  <input value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Wien" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={REGISTRATION_PAUSED || loading}
              className="w-full py-3.5 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-sm transition-colors disabled:opacity-50"
            >
              {loading ? "Wird geladen..." : REGISTRATION_PAUSED ? "Registrierung derzeit pausiert" : "Registrieren — sofort Anzeige aufgeben →"}
            </button>
            </fieldset>

            <p className="text-center text-xs text-gray-500">
              Haben Sie bereits ein Konto?{" "}
              <Link href="/belepés" className="text-[#f97316] font-semibold hover:underline">Anmelden</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
