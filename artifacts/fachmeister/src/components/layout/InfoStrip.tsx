import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { countryPath } from "@/lib/country-routes";

type InfoMessage = { id: string; text: string; active: boolean };
type InfoStripConfig = { enabled: boolean; label: string; intervalMs: number; messages: InfoMessage[] };

export const PUBLIC_REGISTRATIONS_PAUSED = true;

const FALLBACK_MESSAGES = [
  "Die vollständige Seite wurde angekündigt. Neue Registrierungen sind derzeit pausiert; Informationen zur Freischaltung folgen hier.",
  "Allgemeine Fragen sind per E-Mail und über die Website möglich. Registrierungen bleiben pausiert.",
  "Einführungswerbung war vorgesehen; Tarife und Angebote sind derzeit nicht buchbar.",
  "Der Gewerke-Katalog für Österreich und Deutschland bleibt verfügbar; neue Profile und öffentliche Einträge sind pausiert.",
  "Öffentliche Handwerkerprofile werden nach Prüfung freigeschaltet. Neue Registrierungen sind derzeit pausiert.",
  "Für allgemeine Fragen erreichen Sie uns unter +43 650 963 6300; Registrierungen nehmen wir derzeit nicht an.",
  "Elektriker, Installateur, Maler, Maurer und weitere Gewerke finden Sie im Katalog.",
  "Für Haus, Wohnung und Büro können Sie Gewerke im Katalog entdecken; aktive Profile sind derzeit nicht zugesichert.",
  "Der Kfz-Gewerkebereich bleibt im Katalog sichtbar; neue öffentliche Fachprofile sind derzeit pausiert.",
  "Tipps und Hinweise für Heimrenovierungen finden Sie im Informationsbereich.",
  "Die Jobbörse ist vorbereitet; neue Aufträge und Jobangebote sind derzeit pausiert.",
  "Geplante Einführungsangebote sind derzeit nicht buchbar; Registrierungen bleiben pausiert.",
  "Die Umkreissuche ist als Plattformfunktion vorgesehen. Öffentliche Einträge und neue Registrierungen sind derzeit pausiert.",
  "Preise und Werbemöglichkeiten sind zur Information einsehbar; Buchungen und Registrierungen sind derzeit pausiert.",
  "Neue Einträge werden erst nach Freischaltung angenommen; derzeit sind Registrierungen und Inserate pausiert.",
];

const FALLBACK_CONFIG: InfoStripConfig = {
  enabled: true,
  label: "INFO",
  intervalMs: 4000,
  messages: FALLBACK_MESSAGES.map((text, index) => ({ id: `fallback-${index}`, text, active: true })),
};

const COUNTRY_MESSAGES: Record<"at" | "de", string[]> = {
  at: [
    "Gewerke und die Karte Österreichs entdecken.",
    "Tipps und Informationen rund um gute Arbeit.",
    "Neue Registrierungen und Inserate sind derzeit pausiert.",
  ],
  de: [
    "Gewerke und die Karte Deutschlands entdecken.",
    "Tipps und Informationen rund um gute Arbeit.",
    "Neue Registrierungen und Inserate sind derzeit pausiert.",
  ],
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

function makePauseSafeMessage(text: string): string {
  const sentenceHasActiveCallToAction = /\b(?:registrier\w*|anmeld\w*|einreich\w*|schalten Sie|geben Sie.{0,30}(?:Inserat|Auftrag)|(?:Inserat|Auftrag|Anzeige).{0,24}(?:aufgeben|schalten|veröffentlichen)|jetzt.{0,25}(?:Inserat|Auftrag|registrier|anmeld)|werden Sie(?: auch)? dabei|(?:holen|erhalten|bekommen) Sie.{0,35}(?:Angebot|Handwerker|Profil|Anfrage))\b/i;
  return (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [text])
    .map((sentence) => {
      if (!sentenceHasActiveCallToAction.test(sentence)) return sentence.trim();
      if (/\b(?:werbung|600|kostenlos|gratis|0\s*euro|tarif|preis)\b/i.test(sentence)) {
        return "Geplante Werbe- und Einführungsangebote sind derzeit nicht verfügbar.";
      }
      if (/\b(?:job|auftrag|stellen|arbeit)\b/i.test(sentence)) {
        return "Die Jobbörse bleibt zur Information verfügbar; neue Aufträge und Jobangebote sind derzeit pausiert.";
      }
      if (/\b(?:handwerker|fachbetrieb|profil|gewerk)\b/i.test(sentence)) {
        return "Der Gewerke-Katalog bleibt zur Information verfügbar; neue Fachkraftprofile und Registrierungen sind derzeit pausiert.";
      }
      return "Neue Registrierungen und Einreichungen sind derzeit pausiert.";
    })
    .join(" ");
}

function parseConfig(value: unknown): InfoStripConfig {
  if (!value || typeof value !== "object") return FALLBACK_CONFIG;
  const data = value as Record<string, unknown>;
  const rawMessages = Array.isArray(data.messages) ? data.messages : null;
  if (!rawMessages) return FALLBACK_CONFIG;
  const messages = rawMessages.flatMap((item, index): InfoMessage[] => {
    if (!item || typeof item !== "object") return [];
    const message = item as Record<string, unknown>;
    const text = typeof message.text === "string" ? makePauseSafeMessage(message.text.trim()) : "";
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

  if (country && PUBLIC_REGISTRATIONS_PAUSED) {
    return <CountryInfoStrip country={country} />;
  }

  return <ManagedInfoStrip />;
}

function CountryInfoStrip({ country }: { country: "at" | "de" }) {
  const countryName = country === "at" ? "Österreich" : "Deutschland";
  const messages = COUNTRY_MESSAGES[country];
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
    const interval = window.setInterval(() => {
      setCurrentIndex((index) => (index + 1) % messages.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [country, messages.length]);

  return (
    <div className="w-full bg-[#f97316] text-white py-2">
      <div className="container mx-auto px-4 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-xs font-black uppercase tracking-widest bg-white text-[#f97316] px-2 py-0.5 rounded shrink-0">
          INFO
        </span>
        <p className="min-w-0 flex-1 text-sm font-medium">
          Fachmeister {countryName}: E-Mail-Anmeldung und private Entwürfe. Öffentliche Profile und Anzeigen erscheinen erst nach Prüfung und Freigabe.
        </p>
        <p key={`${country}-${currentIndex}`} className="min-w-0 text-sm font-medium" aria-live="polite">
          {messages[currentIndex]}
        </p>
        <Link href={countryPath(country, "/info")} className="shrink-0 text-sm font-bold underline underline-offset-2">
          Informationen
        </Link>
        <div className="ml-auto flex items-center gap-1" aria-label="Weitere Länderinformationen">
          {messages.map((message, index) => (
            <button
              key={message}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Informationsmeldung ${index + 1}`}
              aria-current={index === currentIndex ? "true" : undefined}
              className={`h-2 w-2 rounded-full ${index === currentIndex ? "bg-white" : "bg-white/45"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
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