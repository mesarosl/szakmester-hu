import { useEffect, useState } from "react";

type InfoMessage = { id: string; text: string; active: boolean };
type InfoStripConfig = { enabled: boolean; label: string; intervalMs: number; messages: InfoMessage[] };
const COUNTRIES = ["si", "hr", "ba", "me", "rs", "mk"] as const;
type Country = typeof COUNTRIES[number];

const FALLBACK_MESSAGES = [
  "🏆 #1 portal za majstore na Balkanu – pridruži se već danas!",
  "⚡ Odgovor u 24 sata – pronađi majstora brzo i sigurno!",
  "🔧 70+ zanata – električ ar, vodoinstalater, zidar i još mnogo više!",
  "📍 Pronađi majstora u blizini – pretraži po županiji ili gradu!",
  "✅ Provjereni majstori – kvaliteta garantirana!",
  "💰 Besplatno oglašavanje za majstore – registriraj se bez troškova!",
  "🎁 Prvih 600 oglašivača dobiva 6 mjeseci BESPLATNOG oglašavanja!",
  "🔨 Tesar, krovopokrivač, stolar, keramičar – sve na jednom portalu!",
  "🏠 Kuća, stan, ured – pronađi odgovarajućeg majstora u minutama!",
  "🚗 Automehaničar, vulkanizer, autolakirer – auto stručnjaci dostupni!",
  "💡 Savjeti i trikovi za obnovu doma – pogledaj naše članke!",
  "📋 Burza rada: objavi posao i dobij ponude od majstora!",
  "🎯 Prvih 600 registriranih: 6 mjeseci oglašavanja potpuno besplatno!",
  "📍 Pretraga u krugu od 60 km – pronađi majstora u blizini!",
  "💼 Isprobaj bez rizika: 0 kuna, bez ugovora, odjavi se kada želiš!",
];

const FALLBACK_CONFIG: InfoStripConfig = {
  enabled: true,
  label: "INFO",
  intervalMs: 4000,
  messages: FALLBACK_MESSAGES.map((text, index) => ({ id: `fallback-${index}`, text, active: true })),
};

function getCountry(): Country {
  if (typeof window === "undefined") return "hr";
  const queryCountry = new URLSearchParams(window.location.search).get("country");
  const pathParts = `${window.location.pathname}/${window.location.hash.replace(/^#\/?/, "")}`
    .split("/")
    .filter(Boolean);
  const candidate = [queryCountry, ...pathParts, localStorage.getItem("mojmajstor-country")]
    .find((value): value is Country => COUNTRIES.includes(value as Country));
  if (candidate) return candidate;
  const locale = navigator.language.toLowerCase();
  if (locale.startsWith("sl")) return "si";
  if (locale.startsWith("mk")) return "mk";
  if (locale.startsWith("sr")) return "rs";
  if (locale.startsWith("bs")) return "ba";
  return "hr";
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
  const country = getCountry();
  const [config, setConfig] = useState<InfoStripConfig>(FALLBACK_CONFIG);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setCurrentIndex(0);
    fetch(`/data-${country}/info-strip.json?v=${Date.now()}`, { cache: "no-store" })
      .then((response) => response.ok ? response.json() as Promise<unknown> : Promise.reject())
      .then((data) => { if (!cancelled) setConfig(parseConfig(data)); })
      .catch(() => { if (!cancelled) setConfig(FALLBACK_CONFIG); });
    return () => { cancelled = true; };
  }, [country]);

  // Preserve the older messages as quoted information, not active launch offers.
  const messages = config.messages.filter((message) => message.active).map((message) => ({
    ...message,
    text: `Registracija i objava su pauzirane. Raniji informativni prikaz: ${message.text}`,
  }));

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
          title={messages[currentIndex]?.text}
          style={{ opacity: fade ? 1 : 0, transition: "opacity 0.4s ease" }}
        >
          {messages[currentIndex]?.text}
        </p>
        <div className="flex gap-1 ml-auto shrink-0">
          {Array.from({ length: dotCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => { setCurrentIndex(i); setFade(true); }}
              aria-label={`Info poruka ${i + 1}`}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentIndex % dotCount ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
