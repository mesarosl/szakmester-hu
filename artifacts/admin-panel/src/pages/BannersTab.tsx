import { useState, useEffect, useRef } from "react";
import { api, type Banner } from "../lib/api";

// ─── Ad slot definitions ──────────────────────────────────────────────────────
const AD_SLOTS = {
  leaderboard: {
    label: "Leaderboard",
    dimensions: "728×90 px  (vagy 970×90 px)",
    exactW: 728,
    exactH: 90,
    maxMB: 5,
    acceptedFormats: "JPG, PNG, WebP",
    pages: [
      { page: "Főoldal", count: 3 },
      { page: "Receptek", count: 2 },
      { page: "Ízek", count: 2 },
      { page: "Tippek", count: 2 },
      { page: "Történelem", count: 3 },
    ],
    description: "Vízszintes, széles banner — az oldalak tartalmán belül jelenik meg.",
    badgeColor: "bg-blue-100 text-blue-800",
    borderColor: "border-blue-300",
    bgColor: "bg-blue-50",
  },
  rectangle: {
    label: "Rectangle",
    dimensions: "300×250 px",
    exactW: 300,
    exactH: 250,
    maxMB: 5,
    acceptedFormats: "JPG, PNG, WebP",
    pages: [
      { page: "Főoldal (oldalsáv)", count: 1 },
      { page: "Recept oldal (oldalsáv)", count: 1 },
      { page: "Üzletek (oldalsáv)", count: 2 },
    ],
    description: "Négyszögletes banner — az oldalsávban, receptek és üzletek mellett jelenik meg.",
    badgeColor: "bg-purple-100 text-purple-800",
    borderColor: "border-purple-300",
    bgColor: "bg-purple-50",
  },
} as const;

type SlotType = keyof typeof AD_SLOTS;

// ─── Small visual size indicator ──────────────────────────────────────────────
function SizePreview({ w, h, maxW = 200 }: { w: number; h: number; maxW?: number }) {
  const scale = maxW / w;
  const dispW = Math.round(w * scale);
  const dispH = Math.round(h * scale);
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="border-2 border-dashed border-muted-foreground/40 rounded flex items-center justify-center bg-muted/40 text-[10px] text-muted-foreground font-mono"
        style={{ width: dispW, height: Math.max(dispH, 18) }}
      >
        {w}×{h}
      </div>
      <span className="text-[10px] text-muted-foreground">valós arány (kicsinyítve)</span>
    </div>
  );
}

const DURATION_OPTIONS = [
  { value: 10, label: "10 nap" },
  { value: 31, label: "31 nap (1 hónap)" },
  { value: 365, label: "365 nap (1 év)" },
];

// ─── Upload zone ──────────────────────────────────────────────────────────────
function UploadZone({
  slotType,
  onUpload,
  uploading,
}: {
  slotType: SlotType;
  onUpload: (file: File, type: SlotType, link?: string, alt?: string, durationDays?: number) => Promise<void>;
  uploading: boolean;
}) {
  const slot = AD_SLOTS[slotType];
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [link, setLink] = useState("");
  const [alt, setAlt] = useState("");
  const [durationDays, setDurationDays] = useState<number>(31);

  const expiryPreview = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toLocaleDateString("hu-HU", {
    year: "numeric", month: "long", day: "numeric",
  });

  return (
    <div className={`rounded-2xl border p-5 ${slot.bgColor} ${slot.borderColor}`}>
      <div className="flex flex-col sm:flex-row gap-6">
        {/* Size preview */}
        <div className="flex-shrink-0">
          <SizePreview w={slot.exactW} h={slot.exactH} maxW={160} />
        </div>

        {/* Form */}
        <div className="flex-1 space-y-3">
          {/* Required size badge */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${slot.badgeColor}`}>
              📐 Szükséges méret: {slot.dimensions}
            </span>
            <span className="text-xs text-muted-foreground">
              max {slot.maxMB} MB · {slot.acceptedFormats}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                ⏱️ Futási idő
              </label>
              <select
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                {DURATION_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Lejár: <strong>{expiryPreview}</strong>
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Link (opcionális)
              </label>
              <input
                type="text"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://hirdetofél.hu"
                className="w-full px-3 py-2 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Alt szöveg (SEO)
              </label>
              <input
                type="text"
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder="Banner leírása"
                className="w-full px-3 py-2 rounded-lg border border-input bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          <div
            onClick={() => !uploading && fileRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors ${uploading ? "opacity-60 cursor-not-allowed border-muted" : "cursor-pointer hover:border-primary/50 hover:bg-white/50 border-muted-foreground/30"}`}
          >
            {uploading ? (
              <p className="text-sm text-muted-foreground">Feltöltés folyamatban...</p>
            ) : (
              <>
                <p className="text-2xl mb-1">🖼️</p>
                <p className="text-sm font-semibold text-foreground">Kattints a képfeltöltéshez</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono">
                  Ajánlott pixelméret: <strong>{slot.dimensions}</strong>
                </p>
              </>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                void onUpload(f, slotType, link || undefined, alt || undefined, durationDays).then(() => {
                  setLink("");
                  setAlt("");
                  e.target.value = "";
                });
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Expiry badge ─────────────────────────────────────────────────────────────
function ExpiryBadge({ expiresAt }: { expiresAt: string | null }) {
  if (!expiresAt) return <span className="text-[10px] text-muted-foreground">Nincs lejárat</span>;
  const exp = new Date(expiresAt);
  const now = new Date();
  const daysLeft = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const expired = daysLeft <= 0;
  const expStr = exp.toLocaleDateString("hu-HU", { year: "numeric", month: "short", day: "numeric" });

  if (expired) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
        ⛔ Lejárt · {expStr}
      </span>
    );
  }
  if (daysLeft <= 7) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold">
        ⚠️ {daysLeft} nap · {expStr}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-semibold">
      ✓ {daysLeft} nap · {expStr}
    </span>
  );
}

// ─── Banner list for one type ─────────────────────────────────────────────────
function BannerList({
  banners,
  slotType,
  onToggle,
  onDelete,
}: {
  banners: Banner[];
  slotType: SlotType;
  onToggle: (b: Banner) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const slot = AD_SLOTS[slotType];
  if (banners.length === 0) {
    return (
      <p className="text-sm text-muted-foreground italic py-4 text-center">
        Még nincs feltöltött {slot.label} banner.
      </p>
    );
  }

  return (
    <div className="space-y-3 mt-3">
      {banners.map((banner) => {
        const expired = banner.expiresAt && new Date(banner.expiresAt) <= new Date();
        return (
          <div
            key={banner.id}
            className={`bg-card rounded-xl border p-3 flex items-center gap-4 transition-opacity ${!banner.active || expired ? "border-border/40 opacity-55" : "border-border"}`}
          >
            <div
              className="flex-shrink-0 rounded-lg overflow-hidden bg-muted border border-border"
              style={{
                width: slotType === "leaderboard" ? 140 : 72,
                height: slotType === "leaderboard" ? 18 : 60,
              }}
            >
              <img src={banner.image} alt={banner.alt ?? ""} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground">{slot.label} · {slot.dimensions}</p>
              {banner.link && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">🔗 {banner.link}</p>
              )}
              {banner.alt && (
                <p className="text-xs text-muted-foreground truncate">📝 {banner.alt}</p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-muted-foreground">
                  Feltöltve: {new Date(banner.createdAt).toLocaleDateString("hu-HU")}
                </span>
                <ExpiryBadge expiresAt={banner.expiresAt} />
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => void onToggle(banner)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${banner.active ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-muted text-muted-foreground hover:bg-accent"}`}
              >
                {banner.active ? "✓ Aktív" : "Inaktív"}
              </button>
              <button
                onClick={() => void onDelete(banner.id)}
                className="px-3 py-1.5 rounded-lg border border-destructive/30 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
              >
                Törlés
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function BannersTab() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<SlotType | null>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    try { setBanners(await api.getBanners()); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  function notify(m: string) {
    setMsg(m);
    setTimeout(() => setMsg(""), 3500);
  }

  async function handleUpload(file: File, type: SlotType, link?: string, alt?: string, durationDays?: number) {
    setUploading(type);
    try {
      await api.createBanner(file, type, link, alt, durationDays);
      await load();
      notify("✓ Banner sikeresen feltöltve");
    } catch {
      notify("✗ Feltöltés sikertelen");
    } finally {
      setUploading(null);
    }
  }

  async function toggleActive(banner: Banner) {
    await api.updateBanner(banner.id, { active: !banner.active });
    await load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Törlöd ezt a bannert?")) return;
    await api.deleteBanner(id);
    await load();
    notify("✓ Banner törölve");
  }

  const leaderboardBanners = banners.filter((b) => b.type === "leaderboard");
  const rectangleBanners = banners.filter((b) => b.type === "rectangle");

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div>
        <h2 className="text-xl font-bold text-foreground">Hirdetési helyek</h2>
        <p className="text-sm text-muted-foreground mt-1">
          A weboldalon elhelyezett összes hirdetési pozíció, méretekkel és feltöltési lehetőséggel.
        </p>
      </div>

      {msg && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${msg.startsWith("✓") ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
          {msg}
        </div>
      )}

      {/* ── Slot map table ── */}
      <div className="rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="px-5 py-3 bg-muted/40 border-b border-border">
          <h3 className="font-bold text-sm text-foreground">🗺️ Hirdetési helyek térképe</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Hol jelennek meg a bannerek az oldalon</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-card">
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs">Típus</th>
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs">Méret</th>
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs">Megjelenési helyek</th>
                <th className="text-right px-5 py-3 font-semibold text-muted-foreground text-xs">Feltöltve</th>
              </tr>
            </thead>
            <tbody>
              {(Object.entries(AD_SLOTS) as [SlotType, typeof AD_SLOTS[SlotType]][]).map(([type, slot]) => (
                <tr key={type} className="border-b border-border last:border-0 bg-card hover:bg-muted/20">
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${slot.badgeColor}`}>
                      {slot.label}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs font-semibold text-foreground">{slot.dimensions}</span>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{slot.acceptedFormats} · max {slot.maxMB} MB</p>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {slot.pages.map((p) => (
                        <span key={p.page} className="bg-muted px-2 py-0.5 rounded text-xs text-foreground">
                          {p.page}{p.count > 1 ? ` ×${p.count}` : ""}
                        </span>
                      ))}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1.5 italic">{slot.description}</p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="text-sm font-bold text-foreground">
                      {banners.filter((b) => b.type === type && b.active).length}
                    </span>
                    <span className="text-xs text-muted-foreground"> aktív</span>
                    <br />
                    <span className="text-xs text-muted-foreground">
                      {banners.filter((b) => b.type === type).length} összesen
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <>
          {/* ── Leaderboard section ── */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${AD_SLOTS.leaderboard.badgeColor}`}>
                Leaderboard
              </span>
              <span className="font-mono text-xs text-muted-foreground font-semibold">
                {AD_SLOTS.leaderboard.dimensions}
              </span>
              <span className="text-xs text-muted-foreground">
                — {leaderboardBanners.length} banner feltöltve
              </span>
            </div>
            <UploadZone
              slotType="leaderboard"
              onUpload={handleUpload}
              uploading={uploading === "leaderboard"}
            />
            <BannerList
              banners={leaderboardBanners}
              slotType="leaderboard"
              onToggle={toggleActive}
              onDelete={handleDelete}
            />
          </section>

          {/* ── Rectangle section ── */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${AD_SLOTS.rectangle.badgeColor}`}>
                Rectangle
              </span>
              <span className="font-mono text-xs text-muted-foreground font-semibold">
                {AD_SLOTS.rectangle.dimensions}
              </span>
              <span className="text-xs text-muted-foreground">
                — {rectangleBanners.length} banner feltöltve
              </span>
            </div>
            <UploadZone
              slotType="rectangle"
              onUpload={handleUpload}
              uploading={uploading === "rectangle"}
            />
            <BannerList
              banners={rectangleBanners}
              slotType="rectangle"
              onToggle={toggleActive}
              onDelete={handleDelete}
            />
          </section>
        </>
      )}
    </div>
  );
}
