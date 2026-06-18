import { useState, useEffect } from "react";
import { szApi, type SzJob, type SzMaster, type SzJobSeeker } from "../lib/szakmester-api";

function fmtDate(d: string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleString("hu-HU", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
}

function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${color}`}>
      {children}
    </span>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="flex flex-col sm:flex-row gap-1 py-1.5 border-b border-border last:border-0">
      <span className="text-xs font-semibold text-muted-foreground sm:w-40 shrink-0">{label}</span>
      <span className="text-sm text-foreground break-words">{value}</span>
    </div>
  );
}

// ── KÉP GALÉRIA (prominens, felül) ───────────────────────────────────────────
function ImageGallery({ images, label = "Feltöltött képek" }: { images: string[]; label?: string }) {
  const [zoomed, setZoomed] = useState<string | null>(null);

  if (images.length === 0) return null;

  return (
    <>
      {/* Figyelmeztetés */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-300 rounded-lg mb-4">
        <span className="text-lg">⚠️</span>
        <span className="text-sm font-semibold text-amber-800">
          Jóváhagyás előtt ellenőrizd a képeket! — {images.length} feltöltött kép
        </span>
      </div>

      {/* Képek */}
      <div className="mb-5">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-3">{label} ({images.length})</p>
        <div className="flex flex-wrap gap-3">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setZoomed(img)}
              className="relative group focus:outline-none"
              title="Kattints a nagyításhoz"
            >
              <img
                src={img}
                alt={`kép ${i + 1}`}
                className="w-40 h-40 object-cover rounded-xl border-2 border-border group-hover:border-primary transition-all shadow-sm cursor-zoom-in"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Crect width='160' height='160' fill='%23f1f5f9'/%3E%3Ctext x='80' y='85' text-anchor='middle' fill='%2394a3b8' font-size='14'%3E❌ Hiba%3C/text%3E%3C/svg%3E";
                }}
              />
              <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                🔍 Nagyítás
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {zoomed && (
        <div
          className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4"
          onClick={() => setZoomed(null)}
        >
          <div className="relative max-w-4xl max-h-full" onClick={e => e.stopPropagation()}>
            <img
              src={zoomed}
              alt="nagyított kép"
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
            />
            <div className="absolute top-3 right-3 flex gap-2">
              <a
                href={zoomed}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-white/90 text-gray-800 text-sm font-semibold rounded-lg hover:bg-white transition-colors"
                onClick={e => e.stopPropagation()}
              >
                🔗 Megnyitás
              </a>
              <button
                onClick={() => setZoomed(null)}
                className="px-3 py-1.5 bg-white/90 text-gray-800 text-sm font-semibold rounded-lg hover:bg-white transition-colors"
              >
                ✕ Bezárás
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ── JOB DETAIL ────────────────────────────────────────────────────────────────
function JobDetail({ job, onApprove, onReject }: {
  job: SzJob;
  onApprove: (id: number) => Promise<void>;
  onReject: (id: number) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);

  async function act(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); } finally { setBusy(false); }
  }

  return (
    <div className="bg-muted/20 border-t-2 border-amber-200 p-5">

      {/* ── 1. KÉPEK ELŐSZÖR ── */}
      <ImageGallery images={job.images} label="Hirdetéshez csatolt képek" />

      {/* ── 2. HIRDETÉS ELŐNÉZETE (ahogy megjelenni fog) ── */}
      <div className="bg-card border border-border rounded-xl p-5 mb-5 shadow-sm">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-lg font-bold text-foreground">{job.title}</h3>
            <div className="flex flex-wrap gap-2 mt-1">
              <Badge color="bg-blue-100 text-blue-700">{job.category}</Badge>
              <span className="text-xs text-muted-foreground">📍 {job.city}, {job.county}{job.zipCode ? ` (${job.zipCode})` : ""}</span>
            </div>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">#{job.id}</span>
        </div>
        <div className="bg-muted/30 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-56 overflow-y-auto text-foreground leading-relaxed mb-3">
          {job.description}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-muted-foreground">
          <div><span className="font-semibold block">Hirdető</span>{job.posterName}</div>
          <div><span className="font-semibold block">Telefon</span>{job.phone ?? "—"}</div>
          <div><span className="font-semibold block">Kezdés</span>{job.startDate}</div>
          <div><span className="font-semibold block">Határidő</span>{job.deadline}</div>
        </div>
        {(job.whatsappPhone || job.viberPhone || job.email) && (
          <div className="flex flex-wrap gap-3 mt-3 pt-3 border-t border-border text-xs">
            {job.email && <span>✉️ {job.email}</span>}
            {job.whatsappPhone && <span>💬 WhatsApp: {job.whatsappPhone}</span>}
            {job.viberPhone && <span>📱 Viber: {job.viberPhone}</span>}
          </div>
        )}
        <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
          Beküldve: {fmtDate(job.createdAt)}
        </div>
      </div>

      {/* ── 3. DÖNTÉS ── */}
      <div className="flex gap-2">
        <button
          onClick={() => act(() => onApprove(job.id))}
          disabled={busy}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors shadow-sm"
        >
          ✅ Jóváhagyás — megjelenik az oldalon
        </button>
        <button
          onClick={() => act(() => onReject(job.id))}
          disabled={busy}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors shadow-sm"
        >
          ❌ Elutasítás & Törlés
        </button>
      </div>
    </div>
  );
}

// ── MASTER DETAIL ─────────────────────────────────────────────────────────────
function MasterDetail({ master, onApprove, onDelete }: {
  master: SzMaster;
  onApprove: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  async function act(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); } finally { setBusy(false); }
  }

  const socials = [
    master.facebook && { label: "Facebook", icon: "📘", url: master.facebook },
    master.instagram && { label: "Instagram", icon: "📸", url: master.instagram },
    master.tiktok && { label: "TikTok", icon: "🎵", url: master.tiktok },
    master.youtube && { label: "YouTube", icon: "▶️", url: master.youtube },
    master.website && { label: "Weboldal", icon: "🌐", url: master.website },
  ].filter(Boolean) as { label: string; icon: string; url: string }[];

  return (
    <div className="bg-muted/20 border-t-2 border-amber-200 p-5">

      {/* ── 1. PROFILKÉP / LOGO ELŐSZÖR ── */}
      {master.image ? (
        <>
          <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-300 rounded-lg mb-4">
            <span className="text-lg">⚠️</span>
            <span className="text-sm font-semibold text-amber-800">
              Ellenőrizd a profilképet / logót jóváhagyás előtt!
            </span>
          </div>
          <div className="mb-5">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-3">Profilkép / Logó</p>
            <button
              onClick={() => setZoomed(true)}
              className="relative group focus:outline-none"
              title="Kattints a nagyításhoz"
            >
              <img
                src={master.image ?? ""}
                alt={master.name}
                className="w-48 h-48 object-cover rounded-xl border-2 border-border group-hover:border-primary transition-all shadow-sm cursor-zoom-in"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='192' height='192' viewBox='0 0 192 192'%3E%3Crect width='192' height='192' fill='%23f1f5f9'/%3E%3Ctext x='96' y='100' text-anchor='middle' fill='%2394a3b8' font-size='14'%3E❌ Nem tölthető%3C/text%3E%3C/svg%3E";
                }}
              />
              <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                🔍 Nagyítás
              </span>
            </button>
          </div>
          {zoomed && master.image && (
            <div
              className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4"
              onClick={() => setZoomed(false)}
            >
              <div className="relative" onClick={e => e.stopPropagation()}>
                <img
                  src={master.image}
                  alt="nagyított"
                  className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
                />
                <div className="absolute top-3 right-3 flex gap-2">
                  <a href={master.image} target="_blank" rel="noreferrer"
                     className="px-3 py-1.5 bg-white/90 text-gray-800 text-sm font-semibold rounded-lg hover:bg-white"
                     onClick={e => e.stopPropagation()}>
                    🔗 Megnyitás
                  </a>
                  <button onClick={() => setZoomed(false)}
                          className="px-3 py-1.5 bg-white/90 text-gray-800 text-sm font-semibold rounded-lg hover:bg-white">
                    ✕ Bezárás
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg mb-4 text-sm text-muted-foreground">
          👤 Nem töltött fel profilképet / logót
        </div>
      )}

      {/* ── 2. MESTER KÁRTYA ELŐNÉZET ── */}
      <div className="bg-card border border-border rounded-xl p-5 mb-5 shadow-sm">
        <div className="flex items-start gap-4">
          {master.image && (
            <img
              src={master.image}
              alt={master.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-border shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold">{master.name}</h3>
            <div className="flex flex-wrap gap-2 mt-1 mb-2">
              <Badge color="bg-blue-100 text-blue-700">{master.category}</Badge>
              <span className="text-xs text-muted-foreground">📍 {master.city}, {master.county}</span>
              {master.zipCode && <span className="text-xs text-muted-foreground">({master.zipCode})</span>}
            </div>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed">
              {master.description}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-border text-xs">
          <div><span className="font-semibold block text-muted-foreground">Telefon</span>{master.phone ?? "—"}</div>
          <div><span className="font-semibold block text-muted-foreground">E-mail</span>{master.email ?? "—"}</div>
          <div><span className="font-semibold block text-muted-foreground">Csomag</span>{master.packageDays} nap</div>
          {master.whatsapp && <div><span className="font-semibold block text-muted-foreground">WhatsApp</span>{master.whatsapp}</div>}
          {master.viber && <div><span className="font-semibold block text-muted-foreground">Viber</span>{master.viber}</div>}
        </div>

        {socials.length > 0 && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Közösségi média linkek</p>
            <div className="flex flex-wrap gap-2">
              {socials.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noreferrer"
                   className="inline-flex items-center gap-1 text-xs bg-muted px-2.5 py-1 rounded-full text-blue-600 hover:bg-blue-50 transition-colors">
                  {s.icon} {s.label}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
          Beküldve: {fmtDate(master.createdAt)}
        </div>
      </div>

      {/* ── 3. DÖNTÉS ── */}
      <div className="flex gap-2">
        <button
          onClick={() => act(() => onApprove(master.id))}
          disabled={busy}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors shadow-sm"
        >
          ✅ Jóváhagyás — megjelenik az oldalon
        </button>
        <button
          onClick={() => { if (confirm("Biztosan törlöd ezt a mester regisztrációt?")) act(() => onDelete(master.id)); }}
          disabled={busy}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors shadow-sm"
        >
          🗑️ Visszautasítás & Törlés
        </button>
      </div>
    </div>
  );
}

// ── SEEKER DETAIL ─────────────────────────────────────────────────────────────
function SeekerDetail({ seeker, onApprove, onDelete }: {
  seeker: SzJobSeeker;
  onApprove: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  async function act(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); } finally { setBusy(false); }
  }

  const workTypeLabel = (t: string | null) => {
    if (t === "full") return "Főállás";
    if (t === "part") return "Részmunkaidő";
    if (t === "freelance") return "Szabadúszó";
    return t ?? "—";
  };

  return (
    <div className="bg-muted/20 border-t-2 border-amber-200 p-5">

      {/* ── MUNKAKERESŐ KÁRTYA ELŐNÉZET ── */}
      <div className="bg-card border border-border rounded-xl p-5 mb-5 shadow-sm">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-lg font-bold">{seeker.name}</h3>
            <div className="flex flex-wrap gap-2 mt-1">
              <Badge color="bg-green-100 text-green-700">{seeker.specialty}</Badge>
              <span className="text-xs text-muted-foreground">📍 {seeker.city}, {seeker.county}</span>
              <span className="text-xs text-muted-foreground">🎂 {seeker.birthYear}</span>
            </div>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">#{seeker.id}</span>
        </div>

        <div className="bg-muted/30 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto text-foreground leading-relaxed mb-3">
          <p className="text-xs font-semibold text-muted-foreground mb-1">Tapasztalat:</p>
          {seeker.workHistory}
        </div>

        {seeker.bio && (
          <div className="bg-muted/30 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-32 overflow-y-auto text-foreground leading-relaxed mb-3">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás:</p>
            {seeker.bio}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs border-t border-border pt-3">
          <div><span className="font-semibold block text-muted-foreground">Munkatípus</span>{workTypeLabel(seeker.workType)}</div>
          <div><span className="font-semibold block text-muted-foreground">Elérhető</span>{seeker.availableFrom ? `${seeker.availableFrom}${seeker.availableTo ? ` – ${seeker.availableTo}` : ""}` : "—"}</div>
          <div><span className="font-semibold block text-muted-foreground">Preferált kapcsolat</span>{seeker.contactPreference ?? "—"}</div>
          <div><span className="font-semibold block text-muted-foreground">Telefon</span>{seeker.phone ?? "—"}</div>
          <div><span className="font-semibold block text-muted-foreground">E-mail</span>{seeker.email ?? "—"}</div>
          <div><span className="font-semibold block text-muted-foreground">WhatsApp/Viber</span>{[seeker.whatsapp, seeker.viber].filter(Boolean).join(" / ") || "—"}</div>
        </div>

        <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
          Beküldve: {fmtDate(seeker.createdAt)}
        </div>
      </div>

      {/* ── DÖNTÉS ── */}
      <div className="flex gap-2">
        <button
          onClick={() => act(() => onApprove(seeker.id))}
          disabled={busy}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors shadow-sm"
        >
          ✅ Jóváhagyás — megjelenik az oldalon
        </button>
        <button
          onClick={() => { if (confirm("Biztosan törlöd ezt a munkakeresőt?")) act(() => onDelete(seeker.id)); }}
          disabled={busy}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors shadow-sm"
        >
          🗑️ Visszautasítás & Törlés
        </button>
      </div>
    </div>
  );
}

// ── SECTION WRAPPER ───────────────────────────────────────────────────────────
function Section({ title, count, children, emptyText }: {
  title: string; count: number; children: React.ReactNode; emptyText: string;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-2xl border border-border overflow-hidden mb-6 shadow-sm">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 bg-card hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-base">{title}</h3>
          {count > 0 ? (
            <Badge color="bg-orange-100 text-orange-700">{count} várakozik</Badge>
          ) : (
            <Badge color="bg-green-100 text-green-700">✓ Kész</Badge>
          )}
        </div>
        <span className="text-muted-foreground text-lg">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        count === 0 ? (
          <div className="px-5 py-10 text-center text-muted-foreground text-sm bg-card">
            {emptyText}
          </div>
        ) : children
      )}
    </div>
  );
}

// ── MAIN TAB ─────────────────────────────────────────────────────────────────
export default function SzakmesterModeralasTab() {
  const [jobs, setJobs] = useState<SzJob[]>([]);
  const [masters, setMasters] = useState<SzMaster[]>([]);
  const [seekers, setSeekers] = useState<SzJobSeeker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedJob, setExpandedJob] = useState<number | null>(null);
  const [expandedMaster, setExpandedMaster] = useState<number | null>(null);
  const [expandedSeeker, setExpandedSeeker] = useState<number | null>(null);

  function load() {
    setLoading(true);
    Promise.all([szApi.getJobs(), szApi.getMasters(), szApi.getSeekers()])
      .then(([j, m, s]) => {
        setJobs(j.filter(x => !x.approvedAt && !x.deletedAt));
        setMasters(m.filter(x => !x.isApproved));
        setSeekers(s.filter(x => !x.isApproved));
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function approveJob(id: number) { await szApi.approveJob(id); load(); }
  async function rejectJob(id: number) { await szApi.rejectJob(id); load(); }
  async function approveMaster(id: number) { await szApi.approveMaster(id); load(); }
  async function deleteMaster(id: number) { await szApi.deleteMaster(id); load(); }
  async function approveSeeker(id: number) { await szApi.approveSeeker(id); load(); }
  async function deleteSeeker(id: number) { await szApi.deleteSeeker(id); load(); }

  const totalPending = jobs.length + masters.length + seekers.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-9 h-9 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold">🚦 Moderálás & Jóváhagyás</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Kattints egy sorra a teljes tartalom és képek megtekintéséhez — jóváhagyás előtt nem jelenik meg a weboldalon.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {totalPending > 0 ? (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 font-bold text-sm">
              🔔 {totalPending} várakozó tétel
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 border border-green-200 text-green-700 font-bold text-sm">
              ✓ Minden jóváhagyva
            </span>
          )}
          <button
            onClick={load}
            className="px-4 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50 transition-colors"
          >
            🔄 Frissítés
          </button>
        </div>
      </div>

      {/* ─── MUNKABÖRZE HIRDETÉSEK ─────────────────────────────────────────── */}
      <Section title="📋 Munkabörze hirdetések" count={jobs.length} emptyText="Nincs várakozó munkabörze hirdetés.">
        <div>
          {jobs.map((job) => (
            <div key={job.id} className="border-b border-border last:border-0">
              <button
                onClick={() => setExpandedJob(expandedJob === job.id ? null : job.id)}
                className="w-full flex items-start gap-4 px-5 py-4 hover:bg-muted/20 transition-colors text-left"
              >
                {/* Bélyegkép ha van kép */}
                {job.images.length > 0 && (
                  <div className="shrink-0 flex gap-1">
                    {job.images.slice(0, 2).map((img, i) => (
                      <img key={i} src={img} alt=""
                           className="w-12 h-12 object-cover rounded-lg border border-border"
                           onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                    ))}
                    {job.images.length > 2 && (
                      <div className="w-12 h-12 rounded-lg bg-muted border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">
                        +{job.images.length - 2}
                      </div>
                    )}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{job.title}</span>
                    <Badge color="bg-blue-100 text-blue-700">{job.category}</Badge>
                    {job.images.length > 0 && (
                      <Badge color="bg-amber-100 text-amber-700">📷 {job.images.length} kép</Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>👤 {job.posterName}</span>
                    <span>📍 {job.city}, {job.county}</span>
                    <span>🗓️ {fmtDate(job.createdAt)}</span>
                    {job.phone && <span>📞 {job.phone}</span>}
                  </div>
                </div>
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedJob === job.id ? "text-primary" : "text-muted-foreground"}`}>
                  {expandedJob === job.id ? "▲ Bezár" : "▼ Megnyit"}
                </span>
              </button>
              {expandedJob === job.id && (
                <JobDetail job={job} onApprove={approveJob} onReject={rejectJob} />
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ─── SZAKMESTEREK ─────────────────────────────────────────────────── */}
      <Section title="👷 Szakmester regisztrációk" count={masters.length} emptyText="Nincs várakozó szakmester regisztráció.">
        <div>
          {masters.map((m) => (
            <div key={m.id} className="border-b border-border last:border-0">
              <button
                onClick={() => setExpandedMaster(expandedMaster === m.id ? null : m.id)}
                className="w-full flex items-start gap-4 px-5 py-4 hover:bg-muted/20 transition-colors text-left"
              >
                {/* Profilkép bélyeg */}
                {m.image ? (
                  <img src={m.image} alt={m.name}
                       className="w-12 h-12 rounded-full object-cover border-2 border-border shrink-0"
                       onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-muted border border-border flex items-center justify-center text-xl shrink-0">
                    👷
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{m.name}</span>
                    <Badge color="bg-blue-100 text-blue-700">{m.category}</Badge>
                    {m.image && <Badge color="bg-amber-100 text-amber-700">📷 Van profilkép</Badge>}
                    <Badge color="bg-gray-100 text-gray-600">{m.packageDays} nap</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>📍 {m.city}, {m.county}</span>
                    <span>🗓️ {fmtDate(m.createdAt)}</span>
                    {m.phone && <span>📞 {m.phone}</span>}
                  </div>
                </div>
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedMaster === m.id ? "text-primary" : "text-muted-foreground"}`}>
                  {expandedMaster === m.id ? "▲ Bezár" : "▼ Megnyit"}
                </span>
              </button>
              {expandedMaster === m.id && (
                <MasterDetail master={m} onApprove={approveMaster} onDelete={deleteMaster} />
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ─── MUNKÁT KERESŐK ───────────────────────────────────────────────── */}
      <Section title="🔍 Munkát keresők" count={seekers.length} emptyText="Nincs várakozó munkakereső regisztráció.">
        <div>
          {seekers.map((s) => (
            <div key={s.id} className="border-b border-border last:border-0">
              <button
                onClick={() => setExpandedSeeker(expandedSeeker === s.id ? null : s.id)}
                className="w-full flex items-start gap-4 px-5 py-4 hover:bg-muted/20 transition-colors text-left"
              >
                <div className="w-12 h-12 rounded-full bg-muted border border-border flex items-center justify-center text-xl shrink-0">
                  🔍
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{s.name}</span>
                    <Badge color="bg-green-100 text-green-700">{s.specialty}</Badge>
                    <Badge color="bg-gray-100 text-gray-600">{s.birthYear}</Badge>
                    {s.workType && (
                      <Badge color="bg-purple-100 text-purple-700">
                        {s.workType === "full" ? "Főállás" : s.workType === "part" ? "Részmunkaidő" : "Szabadúszó"}
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>📍 {s.city}, {s.county}</span>
                    <span>🗓️ {fmtDate(s.createdAt)}</span>
                    {s.phone && <span>📞 {s.phone}</span>}
                  </div>
                </div>
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedSeeker === s.id ? "text-primary" : "text-muted-foreground"}`}>
                  {expandedSeeker === s.id ? "▲ Bezár" : "▼ Megnyit"}
                </span>
              </button>
              {expandedSeeker === s.id && (
                <SeekerDetail seeker={s} onApprove={approveSeeker} onDelete={deleteSeeker} />
              )}
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
