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
    <div className="bg-muted/30 border-t border-border p-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Hirdetés adatai</p>
          <DetailRow label="Cím" value={job.title} />
          <DetailRow label="Kategória" value={job.category} />
          <DetailRow label="Helyszín" value={`${job.city}, ${job.county}${job.zipCode ? ` (${job.zipCode})` : ""}`} />
          <DetailRow label="Kezdés" value={job.startDate} />
          <DetailRow label="Határidő" value={job.deadline} />
          <DetailRow label="Feladva" value={fmtDate(job.createdAt)} />
          <div className="mt-3">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Leírás</p>
            <div className="bg-card border border-border rounded-lg p-3 text-sm whitespace-pre-wrap max-h-48 overflow-y-auto">
              {job.description}
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Hirdető kapcsolata</p>
          <DetailRow label="Név" value={job.posterName} />
          <DetailRow label="Telefon" value={job.phone ? <a href={`tel:${job.phone}`} className="text-blue-600 hover:underline">{job.phone}</a> : null} />
          <DetailRow label="E-mail" value={job.email ? <a href={`mailto:${job.email}`} className="text-blue-600 hover:underline">{job.email}</a> : null} />
          <DetailRow label="WhatsApp" value={job.whatsappPhone} />
          <DetailRow label="Viber" value={job.viberPhone} />

          {job.images.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Csatolt képek ({job.images.length})</p>
              <div className="flex flex-wrap gap-2">
                {job.images.map((img, i) => (
                  <a key={i} href={img} target="_blank" rel="noreferrer">
                    <img
                      src={img}
                      alt={`kép ${i + 1}`}
                      className="w-24 h-24 object-cover rounded-lg border border-border hover:opacity-80 transition-opacity cursor-zoom-in"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-4 pt-4 border-t border-border">
        <button
          onClick={() => act(() => onApprove(job.id))}
          disabled={busy}
          className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          ✅ Jóváhagyás
        </button>
        <button
          onClick={() => act(() => onReject(job.id))}
          disabled={busy}
          className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          ❌ Elutasítás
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
  async function act(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); } finally { setBusy(false); }
  }

  const socials = [
    master.facebook && { label: "Facebook", url: master.facebook },
    master.instagram && { label: "Instagram", url: master.instagram },
    master.tiktok && { label: "TikTok", url: master.tiktok },
    master.youtube && { label: "YouTube", url: master.youtube },
    master.website && { label: "Weboldal", url: master.website },
  ].filter(Boolean) as { label: string; url: string }[];

  return (
    <div className="bg-muted/30 border-t border-border p-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          {master.image && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Profilkép</p>
              <a href={master.image} target="_blank" rel="noreferrer">
                <img
                  src={master.image}
                  alt={master.name}
                  className="w-32 h-32 object-cover rounded-xl border border-border hover:opacity-80 transition-opacity cursor-zoom-in"
                />
              </a>
            </div>
          )}
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Mester adatai</p>
          <DetailRow label="Név" value={master.name} />
          <DetailRow label="Kategória" value={master.category} />
          <DetailRow label="Helyszín" value={`${master.city}, ${master.county}${master.zipCode ? ` (${master.zipCode})` : ""}`} />
          <DetailRow label="Csomag" value={`${master.packageDays} nap`} />
          <DetailRow label="Feladva" value={fmtDate(master.createdAt)} />
          <div className="mt-3">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás</p>
            <div className="bg-card border border-border rounded-lg p-3 text-sm whitespace-pre-wrap max-h-48 overflow-y-auto">
              {master.description}
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Kapcsolat</p>
          <DetailRow label="Telefon" value={master.phone ? <a href={`tel:${master.phone}`} className="text-blue-600 hover:underline">{master.phone}</a> : null} />
          <DetailRow label="E-mail" value={master.email ? <a href={`mailto:${master.email}`} className="text-blue-600 hover:underline">{master.email}</a> : null} />
          <DetailRow label="WhatsApp" value={master.whatsapp} />
          <DetailRow label="Viber" value={master.viber} />
          {socials.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Közösségi média</p>
              <div className="flex flex-col gap-1">
                {socials.map((s) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noreferrer"
                     className="text-sm text-blue-600 hover:underline truncate">
                    {s.label}: {s.url}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-4 pt-4 border-t border-border">
        <button
          onClick={() => act(() => onApprove(master.id))}
          disabled={busy}
          className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          ✅ Jóváhagyás & Közzététel
        </button>
        <button
          onClick={() => { if (confirm("Biztosan törlöd?")) act(() => onDelete(master.id)); }}
          disabled={busy}
          className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          🗑️ Törlés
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
    <div className="bg-muted/30 border-t border-border p-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Munkakereső adatai</p>
          <DetailRow label="Név" value={seeker.name} />
          <DetailRow label="Születési év" value={String(seeker.birthYear)} />
          <DetailRow label="Szakma" value={seeker.specialty} />
          <DetailRow label="Helyszín" value={`${seeker.city}, ${seeker.county}`} />
          <DetailRow label="Munkatípus" value={workTypeLabel(seeker.workType)} />
          <DetailRow label="Elérhetőség" value={seeker.availableFrom ? `${seeker.availableFrom} – ${seeker.availableTo ?? "…"}` : null} />
          <DetailRow label="Feladva" value={fmtDate(seeker.createdAt)} />
          <div className="mt-3">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Tapasztalat</p>
            <div className="bg-card border border-border rounded-lg p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto">
              {seeker.workHistory}
            </div>
          </div>
          {seeker.bio && (
            <div className="mt-2">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás</p>
              <div className="bg-card border border-border rounded-lg p-3 text-sm whitespace-pre-wrap max-h-32 overflow-y-auto">
                {seeker.bio}
              </div>
            </div>
          )}
        </div>
        <div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Kapcsolat</p>
          <DetailRow label="Telefon" value={seeker.phone ? <a href={`tel:${seeker.phone}`} className="text-blue-600 hover:underline">{seeker.phone}</a> : null} />
          <DetailRow label="E-mail" value={seeker.email ? <a href={`mailto:${seeker.email}`} className="text-blue-600 hover:underline">{seeker.email}</a> : null} />
          <DetailRow label="WhatsApp" value={seeker.whatsapp} />
          <DetailRow label="Viber" value={seeker.viber} />
          <DetailRow label="Preferált kapcsolat" value={seeker.contactPreference} />
        </div>
      </div>
      <div className="flex gap-2 mt-4 pt-4 border-t border-border">
        <button
          onClick={() => act(() => onApprove(seeker.id))}
          disabled={busy}
          className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          ✅ Jóváhagyás & Közzététel
        </button>
        <button
          onClick={() => { if (confirm("Biztosan törlöd?")) act(() => onDelete(seeker.id)); }}
          disabled={busy}
          className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          🗑️ Törlés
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
    <div className="rounded-2xl border border-border overflow-hidden mb-6">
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

  async function approveJob(id: number) {
    await szApi.approveJob(id);
    load();
  }
  async function rejectJob(id: number) {
    await szApi.rejectJob(id);
    load();
  }
  async function approveMaster(id: number) {
    await szApi.approveMaster(id);
    load();
  }
  async function deleteMaster(id: number) {
    await szApi.deleteMaster(id);
    load();
  }
  async function approveSeeker(id: number) {
    await szApi.approveSeeker(id);
    load();
  }
  async function deleteSeeker(id: number) {
    await szApi.deleteSeeker(id);
    load();
  }

  const totalPending = jobs.length + masters.length + seekers.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-9 h-9 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">🚦 Moderálás & Jóváhagyás</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Minden beérkező hirdetés és regisztráció — jóváhagyás előtt nem jelenik meg a weboldalon.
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
      <Section
        title="📋 Munkabörze hirdetések"
        count={jobs.length}
        emptyText="Nincs várakozó munkabörze hirdetés."
      >
        <div>
          {jobs.map((job) => (
            <div key={job.id} className="border-b border-border last:border-0">
              <button
                onClick={() => setExpandedJob(expandedJob === job.id ? null : job.id)}
                className="w-full flex items-start gap-4 px-5 py-4 hover:bg-muted/20 transition-colors text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm truncate">{job.title}</span>
                    <Badge color="bg-blue-100 text-blue-700">{job.category}</Badge>
                    {job.images.length > 0 && (
                      <Badge color="bg-purple-100 text-purple-700">📷 {job.images.length} kép</Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>👤 {job.posterName}</span>
                    <span>📍 {job.city}, {job.county}</span>
                    <span>🗓️ Beküldve: {fmtDate(job.createdAt)}</span>
                    {job.phone && <span>📞 {job.phone}</span>}
                  </div>
                </div>
                <span className="text-muted-foreground text-sm shrink-0 mt-1">
                  {expandedJob === job.id ? "▲ Bezár" : "▼ Részletek"}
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
      <Section
        title="👷 Szakmester regisztrációk"
        count={masters.length}
        emptyText="Nincs várakozó szakmester regisztráció."
      >
        <div>
          {masters.map((m) => (
            <div key={m.id} className="border-b border-border last:border-0">
              <button
                onClick={() => setExpandedMaster(expandedMaster === m.id ? null : m.id)}
                className="w-full flex items-start gap-4 px-5 py-4 hover:bg-muted/20 transition-colors text-left"
              >
                <div className="flex items-center gap-3 mr-2 shrink-0">
                  {m.image ? (
                    <img src={m.image} alt={m.name}
                         className="w-10 h-10 rounded-full object-cover border border-border" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                      👷
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{m.name}</span>
                    <Badge color="bg-blue-100 text-blue-700">{m.category}</Badge>
                    <Badge color="bg-gray-100 text-gray-600">{m.packageDays} nap</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>📍 {m.city}, {m.county}</span>
                    <span>🗓️ {fmtDate(m.createdAt)}</span>
                    {m.phone && <span>📞 {m.phone}</span>}
                  </div>
                </div>
                <span className="text-muted-foreground text-sm shrink-0 mt-1">
                  {expandedMaster === m.id ? "▲ Bezár" : "▼ Részletek"}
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
      <Section
        title="🔍 Munkát keresők"
        count={seekers.length}
        emptyText="Nincs várakozó munkakereső regisztráció."
      >
        <div>
          {seekers.map((s) => (
            <div key={s.id} className="border-b border-border last:border-0">
              <button
                onClick={() => setExpandedSeeker(expandedSeeker === s.id ? null : s.id)}
                className="w-full flex items-start gap-4 px-5 py-4 hover:bg-muted/20 transition-colors text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{s.name}</span>
                    <Badge color="bg-green-100 text-green-700">{s.specialty}</Badge>
                    <Badge color="bg-gray-100 text-gray-600">{s.birthYear}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>📍 {s.city}, {s.county}</span>
                    <span>🗓️ {fmtDate(s.createdAt)}</span>
                    {s.phone && <span>📞 {s.phone}</span>}
                    {s.workType && <span>💼 {s.workType === "full" ? "Főállás" : s.workType === "part" ? "Részmunkaidő" : "Szabadúszó"}</span>}
                  </div>
                </div>
                <span className="text-muted-foreground text-sm shrink-0 mt-1">
                  {expandedSeeker === s.id ? "▲ Bezár" : "▼ Részletek"}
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
