import { useState, useEffect } from "react";
import { szApi, type SzJob } from "../lib/api";

export default function SzakmesterJobsTab() {
  const [jobs, setJobs] = useState<SzJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("pending");
  const [search, setSearch] = useState("");

  function load() {
    setLoading(true);
    szApi.getJobs()
      .then(setJobs)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleApprove(id: number) {
    await szApi.approveJob(id);
    load();
  }

  async function handleReject(id: number) {
    if (!confirm("Biztosan elutasítod ezt a hirdetést?")) return;
    await szApi.rejectJob(id);
    load();
  }

  const filtered = jobs.filter((j) => {
    if (filter === "pending" && j.approvedAt) return false;
    if (filter === "approved" && !j.approvedAt) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        j.title.toLowerCase().includes(q) ||
        j.city.toLowerCase().includes(q) ||
        j.posterName.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = jobs.filter((j) => !j.approvedAt).length;

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("hu-HU");
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold">Hirdetések</h2>
          {pendingCount > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">
              {pendingCount} várakozó
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Keresés..."
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-48"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value as "all" | "pending" | "approved")}
          >
            <option value="all">Összes</option>
            <option value="pending">Várakozó</option>
            <option value="approved">Jóváhagyott</option>
          </select>
        </div>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          {filter === "pending" ? "Nincs várakozó hirdetés. 🎉" : "Nincs megjeleníthető hirdetés."}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => (
            <div key={job.id} className={`rounded-2xl border p-5 ${job.approvedAt ? "border-green-200 bg-green-50/30" : "border-yellow-200 bg-yellow-50/30"}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${job.approvedAt ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {job.approvedAt ? "Jóváhagyott" : "Várakozó"}
                    </span>
                    <span className="text-xs text-muted-foreground"># {job.id}</span>
                    <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{job.category}</span>
                  </div>
                  <h3 className="font-semibold text-base mt-2">{job.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{job.description}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>📍 {job.city}, {job.county} {job.zipCode ? `(${job.zipCode})` : ""}</span>
                    <span>👤 {job.posterName}</span>
                    {job.phone && <span>📞 {job.phone}</span>}
                    {job.email && <span>✉️ {job.email}</span>}
                    {job.whatsappPhone && <span>💬 WA: {job.whatsappPhone}</span>}
                    <span>🗓️ {formatDate(job.startDate)} – {formatDate(job.deadline)}</span>
                    <span>📅 Feladva: {formatDate(job.createdAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!job.approvedAt && (
                    <button
                      onClick={() => void handleApprove(job.id)}
                      className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700"
                    >
                      ✓ Jóváhagyás
                    </button>
                  )}
                  <button
                    onClick={() => void handleReject(job.id)}
                    className="px-4 py-2 rounded-lg bg-red-100 text-red-700 text-sm font-semibold hover:bg-red-200"
                  >
                    ✕ Elutasítás
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
