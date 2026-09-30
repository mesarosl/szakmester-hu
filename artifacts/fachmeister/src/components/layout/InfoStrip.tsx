import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { countryPath } from "@/lib/country-routes";

type InfoMessage = { id: string; text: string; active: boolean };
type InfoStripConfig = { enabled: boolean; label: string; intervalMs: number; messages: InfoMessage[] };

const FALLBACK_MESSAGES = [
  "🚀 Die vollständige Seite wird am 20. Juli erwartet – Registrieren Sie sich jetzt und seien Sie unter den Ersten!",
  "📞 Ab 15. Juli nehmen wir Anrufe entgegen! Bereits jetzt per E-Mail und auf der Website erreichbar.",
  "🎁 Die ersten 600 Inserenten erhalten 6 Monate KOSTENLOSE Werbung! Keine versteckten Kosten, kein Vertrag – 0 Euro! Registrieren Sie sich und schalten Sie Ihr Inserat!",
  "🔨 Finden Sie Österreichs und Deutschlands beste Handwerker – schnell und zuverlässig!",
  "⭐ Die Anzahl der registrierten Handwerker wächst ständig – werden Sie auch dabei!",
  "📞 Rufen Sie uns an: +43 650 963 6300 – wir helfen Ihnen gerne!",
  "🔧 Elektriker, Installateur, Maler, Maurer – alle Berufe an einem Ort!",
  "🏠 Haus, Wohnung, Büro – finden Sie den richtigen Handwerker in Minuten!",
  "🚗 KFZ-Werkstatt, Karosserie, Lackierung – Fahrzeug-Fachleute auch verfügbar!",
  "💡 Tipps und Tricks für Heimrenovierungen – lesen Sie unsere Artikel!",
  "📋 Jobbörse: Schalten Sie Ihren Auftrag und erhalten Sie Angebote von Handwerkern!",
  "🎯 Erste 600 Registrierungen: 6 Monate Inserat völlig kostenlos – jetzt registrieren!",
  "📍 Suche im 60-km-Umkreis – finden Sie Handwerker in Ihrer Nähe!",
  "💼 Risikofrei ausprobieren: 0 Euro, kein Vertrag, jederzeit kündbar!",
  "✅ Registrieren Sie sich noch heute und werden Sie einer der ersten 600 kostenlosen Inserenten!",
];

const FALLBACK_CONFIG: InfoStripConfig = {
  enabled: true,
  label: "INFO",
  intervalMs: 4000,
  messages: FALLBACK_MESSAGES.map((text, index) => ({ id: `fallback-${index}`, text, active: true })),
};

function getInfoStripUrl(): string {
  const pathParts = typeof window !== "undefined"
    ? window.location.pathname.split("/").filter(Boolean)
    : [];
  const country = typeof window !== "undefined" && (
    pathParts.includes("at") ||
    new URLSearchParams(window.location.search).get("country") === "at"
  ) ? "at" : "de";
  return `/data-${country}/info-strip.json`;
}

function parseConfig(value: unknown): InfoStripConfig {
  if (!value || typeof value !== "object") return FALLBACK_CONFIG;
  const data = value as Record<string, unknown>;
  const rawMessages = Array.isArray(data.messages) ? data.messages : null;
  if (!rawMessages) return FALLBACK_CONFIG;
  const messages = rawMessages.flatMap((item, index): InfoMessage[] => {
    if (!item || typeof item !== "object") return [];
    const message = item as Record<string, unknown>;
    const text = typeof message.text === "string" ? message.text.trim() : "";
    if (!text) return [];
    return [{
      id: typeof message.id === "string" ? message.id : `message-${index}`,
      text,
      active: message.active !== false,
    }];
  });
  const interval = typeof data.intervalMs === "number" ? data.intervalMs : 4000;
  return {
    enabled: data.enabled !== false,
    label: typeof data.label === "string" && data.label.trim() ? data.label.trim() : "INFO",
    intervalMs: Math.min(30000, Math.max(2000, interval)),
    messages,
  };
}

export function InfoStrip() {
  const [location] = useLocation();
  const country = location === "/at" || location.startsWith("/at/")
    ? "at"
    : location === "/de" || location.startsWith("/de/")
      ? "de"
      : null;

  if (country) {
    const countryName = country === "at" ? "Österreich" : "Deutschland";
    return (
      <div className="w-full bg-[#f97316] text-white py-2">
        <div className="container mx-auto px-4 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-xs font-black uppercase tracking-widest bg-white text-[#f97316] px-2 py-0.5 rounded shrink-0">
            Status
          </span>
          <p className="min-w-0 flex-1 text-sm font-medium">
            Fachmeister {countryName}: Öffentliche Registrierungen und Einreichungen sind derzeit pausiert. Der Länderkatalog ist verfügbar.
          </p>
          <Link href={countryPath(country, "/info")} className="shrink-0 text-sm font-bold underline underline-offset-2">
            Informationen
          </Link>
        </div>
      </div>
    );
  }

  return <ManagedInfoStrip />;
}

function ManagedInfoStrip() {
  const infoUrl = getInfoStripUrl();
  const [config, setConfig] = useState<InfoStripConfig>(FALLBACK_CONFIG);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setCurrentIndex(0);
    fetch(`${infoUrl}?v=${Date.now()}`, { cache: "no-store" })
      .then((response) => response.ok ? response.json() as Promise<unknown> : Promise.reject())
      .then((data) => { if (!cancelled) setConfig(parseConfig(data)); })
      .catch(() => { if (!cancelled) setConfig(FALLBACK_CONFIG); });
    return () => { cancelled = true; };
  }, [infoUrl]);

  const messages = config.messages.filter((message) => message.active);

  useEffect(() => {
    if (messages.length < 2) return;
    const interval = window.setInterval(() => {
      setFade(false);
      window.setTimeout(() => {
        setCurrentIndex((previous) => (previous + 1) % messages.length);
        setFade(true);
      }, 400);
    }, config.intervalMs);
    return () => window.clearInterval(interval);
  }, [config.intervalMs, messages.length]);

  if (!config.enabled || messages.length === 0) return null;
  const dotCount = Math.min(messages.length, 5);

  return (
    <div className="w-full bg-[#f97316] text-white py-2 overflow-hidden">
      <div className="container mx-auto px-4 flex items-center gap-3">
        <span className="text-xs font-black uppercase tracking-widest bg-white text-[#f97316] px-2 py-0.5 rounded shrink-0">
          {config.label}
        </span>
        <p
          className="text-sm font-medium truncate transition-all duration-400"
          style={{ opacity: fade ? 1 : 0, transition: "opacity 0.4s ease" }}
        >
          {messages[currentIndex]?.text}
        </p>
        <div className="flex gap-1 ml-auto shrink-0">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => { setCurrentIndex(i); setFade(true); }}
              aria-label={`Informationsmeldung ${i + 1}`}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentIndex % dotCount ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}