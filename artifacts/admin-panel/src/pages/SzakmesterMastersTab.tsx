import { useState, useEffect } from "react";
import { szApi, type SzMaster } from "../lib/api";
import { MasterPreviewModal, UploadButton } from "../components/szakmester-previews";

export default function SzakmesterMastersTab() {
  const [masters, setMasters] = useState<SzMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "approved" | "pending">("all");
  const [preview, setPreview] = useState<SzMaster | null>(null);

  function load() {
    setLoading(true);
    szApi.getMasters()
      .then(setMasters)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleApprove(id: number) {
    await szApi.approveMaster(id);
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd ezt a mestert?")) return;
    await szApi.deleteMaster(id);
    load();
  }

  async function handleHighlight(id: number, color: string | null) {
    await szApi.setMasterHighlight(id, color);
    load();
  }

  const filtered = masters.filter((m) => {
    if (filter === "approved" && !m.isApproved) return false;
    if (filter === "pending" && m.isApproved) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.name.toLowerCase().includes(q) || m.city.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">
          Mesterek <span className="text-muted-foreground font-normal text-base">({masters.length})</span>
        </h2>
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
            onChange={(e) => setFilter(e.target.value as "all" | "approved" | "pending")}
          >
            <option value="all">Összes ({masters.length})</option>
            <option value="approved">Aktív ({masters.filter(m => m.isApproved).length})</option>
            <option value="pending">Várakozó ({masters.filter(m => !m.isApproved).length})</option>
          </select>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 Kattints a <strong>👁️ Előnézet</strong> gombra, hogy lásd hogyan jelenik meg a mester a szakmester.hu oldalon
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Nincs megjeleníthető mester.
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Fotó</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Név</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategória</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Helyszín</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Csomag</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Nézetek</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Státusz</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Műveletek</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m, idx) => (
                  <tr key={m.id} className={`border-b border-border last:border-0 hover:bg-muted/10 transition-colors ${idx % 2 === 0 ? "bg-card" : "bg-muted/5"}`}>
                    {/* Fotó thumbnail */}
                    <td className="px-4 py-3">
                      {m.image ? (
                        <button onClick={() => setPreview(m)} className="group">
                          <img src={m.image} alt={m.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-border group-hover:border-primary transition-all cursor-zoom-in"
                            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                        </button>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted border border-dashed border-border flex items-center justify-center text-base">
                          👷
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{m.name}</div>
                      {m.phone && <div className="text-xs text-muted-foreground">{m.phone}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{m.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{m.city}, {m.county}</td>
                    <td className="px-4 py-3 text-muted-foreground">{m.packageDays} nap</td>
                    <td className="px-4 py-3 text-muted-foreground">{m.views}x</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${m.isApproved ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {m.isApproved ? "✅ Aktív" : "⏳ Várakozó"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {/* 👁️ ELŐNÉZET */}
                        <button
                          onClick={() => setPreview(m)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
                          title="Előnézet — ahogy a weboldalon néz ki"
                        >
                          👁️ Előnézet
                        </button>
                        {/* 📤 FELTÖLTÉS */}
                        <UploadButton label="Kép" size="sm"
                          onUpload={async files => {
                            await szApi.uploadMasterImage(m.id, files[0]!);
                            load();
                          }} />
                        {!m.isApproved && (
                          <button
                            onClick={() => void handleApprove(m.id)}
                            className="px-2.5 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200"
                          >
                            ✓ Jóváhagy
                          </button>
                        )}
                        {/* 🎨 KIEMELÉS */}
                        <select
                          value={m.highlightColor ?? ""}
                          onChange={(e) => void handleHighlight(m.id, e.target.value || null)}
                          className="px-2 py-1 rounded-lg border border-border bg-background text-xs font-semibold cursor-pointer"
                          title="Keret színe"
                          style={{
                            borderColor: m.highlightColor === "orange" ? "#f97316" : m.highlightColor === "blue" ? "#1e3a8a" : undefined,
                            color: m.highlightColor === "orange" ? "#f97316" : m.highlightColor === "blue" ? "#1e3a8a" : undefined,
                          }}
                        >
                          <option value="">⬜ Nincs keret</option>
                          <option value="orange">🟠 Narancs (fizetős)</option>
                          <option value="blue">🔵 Kék (fizetős)</option>
                        </select>
                        <button
                          onClick={() => void handleDelete(m.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {preview && (
        <MasterPreviewModal
          master={preview}
          onClose={() => setPreview(null)}
          onRefresh={load}
        />
      )}
    </div>
  );
}
