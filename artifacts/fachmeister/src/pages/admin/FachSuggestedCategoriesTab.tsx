/**
 * FachSuggestedCategoriesTab.tsx — SzakmesterSuggestedCategoriesTab PONTOS MÁSOLATA (német)
 * Benutzervorschläge für neue Kategorien — Genehmigung / Ablehnung
 */
import { useState, useEffect } from "react";
import { fachApi, type SzSuggestedCategory } from "../../lib/fach-api";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:  { label: "⏳ Ausstehend",   color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  approved: { label: "✅ Genehmigt",    color: "bg-green-100 text-green-800 border-green-200" },
  rejected: { label: "❌ Abgelehnt",    color: "bg-red-100 text-red-800 border-red-200" },
};

const GROUP_OPTIONS = [
  { value: "haus",   label: "🏠 Haus & Wohnen" },
  { value: "auto",   label: "🚗 Auto & Fahrzeug" },
  { value: "andere", label: "⭐ Sonstige" },
];

export default function FachSuggestedCategoriesTab() {
  const [items, setItems] = useState<SzSuggestedCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [actionId, setActionId] = useState<number | null>(null);
  const [approveForm, setApproveForm] = useState<{ id: number; icon: string; group: string; notes: string } | null>(null);
  const [rejectNotes, setRejectNotes] = useState("");
  const [rejectId, setRejectId] = useState<number | null>(null);

  function load() {
    setLoading(true);
    fachApi.getSuggestedCategories()
      .then(setItems)
      .catch(() => setError("Ladefehler"))
      .finally(() => setLoading(false));
  }
  useEffect(() => { load(); }, []);

  const filtered = filter === "all" ? items : items.filter(i => i.status === filter);
  const pendingCount = items.filter(i => i.status === "pending").length;

  async function handleApprove() {
    if (!approveForm) return;
    setActionId(approveForm.id);
    try {
      await fachApi.approveSuggestedCategory(approveForm.id, { icon: approveForm.icon || "📌", group: approveForm.group, adminNotes: approveForm.notes || undefined });
      setApproveForm(null);
      load();
    } catch (e) { setError(e instanceof Error ? e.message : "Fehler"); }
    finally { setActionId(null); }
  }

  async function handleReject(id: number) {
    setActionId(id);
    try { await fachApi.rejectSuggestedCategory(id, rejectNotes || undefined); setRejectId(null); setRejectNotes(""); load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Fehler"); }
    finally { setActionId(null); }
  }

  async function handleDelete(id: number) {
    if (!confirm("Wirklich löschen?")) return;
    setActionId(id);
    try { await fachApi.deleteSuggestedCategory(id); load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Fehler"); }
    finally { setActionId(null); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">💡 Vorgeschlagene Kategorien</h2>
          <p className="text-sm text-muted-foreground mt-1">Von Benutzern vorgeschlagene Kategorien. Nach Genehmigung werden sie automatisch ins System aufgenommen.</p>
        </div>
        {pendingCount > 0 && <span className="bg-orange-100 text-orange-800 border border-orange-200 text-sm font-bold px-3 py-1 rounded-full">{pendingCount} ausstehend</span>}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-4 text-sm flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="font-bold">✕</button>
        </div>
      )}

      <div className="flex gap-2 mb-5">
        {(["pending", "all", "approved", "rejected"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors ${filter === f ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
            {f === "pending" ? `⏳ Ausstehend${pendingCount > 0 ? ` (${pendingCount})` : ""}` : f === "all" ? "📋 Alle" : f === "approved" ? "✅ Genehmigt" : "❌ Abgelehnt"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground"><p className="text-4xl mb-3">📭</p><p className="font-semibold">Kein Vorschlag vorhanden</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(item => {
            const st = STATUS_LABELS[item.status] ?? STATUS_LABELS.pending;
            return (
              <div key={item.id} className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-lg font-bold text-foreground">{item.icon} {item.name}</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${st.color}`}>{st.label}</span>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{GROUP_OPTIONS.find(g => g.value === item.group)?.label ?? item.group}</span>
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground space-y-0.5">
                      {item.suggestedByName && <p>👤 <span className="font-medium">{item.suggestedByName}</span></p>}
                      {item.suggestedByEmail && <p>📧 {item.suggestedByEmail}</p>}
                      <p>📅 {new Date(item.createdAt).toLocaleString("de-DE")}</p>
                      {item.adminNotes && <p className="text-orange-700 mt-1">💬 Admin-Anmerkung: {item.adminNotes}</p>}
                    </div>
                  </div>
                  {item.status === "pending" && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => setApproveForm({ id: item.id, icon: item.icon, group: item.group, notes: "" })} disabled={actionId === item.id}
                        className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-50">✅ Genehmigen</button>
                      <button onClick={() => { setRejectId(item.id); setRejectNotes(""); }} disabled={actionId === item.id}
                        className="px-3 py-1.5 bg-red-100 text-red-700 border border-red-200 rounded-lg text-sm font-semibold hover:bg-red-200 transition-colors disabled:opacity-50">❌ Ablehnen</button>
                    </div>
                  )}
                  <button onClick={() => handleDelete(item.id)} disabled={actionId === item.id}
                    className="text-muted-foreground hover:text-destructive text-sm px-2 py-1 rounded transition-colors disabled:opacity-50" title="Löschen">🗑️</button>
                </div>

                {approveForm?.id === item.id && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl space-y-3">
                    <p className="text-sm font-semibold text-green-800">✅ Genehmigen — Einstellungen</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-gray-600 block mb-1">Icon (Emoji)</label>
                        <input type="text" value={approveForm.icon} onChange={e => setApproveForm({ ...approveForm, icon: e.target.value })} className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm outline-none" placeholder="📌" />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 block mb-1">Gruppe</label>
                        <select value={approveForm.group} onChange={e => setApproveForm({ ...approveForm, group: e.target.value })} className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm outline-none">
                          {GROUP_OPTIONS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 block mb-1">Admin-Anmerkung</label>
                        <input type="text" value={approveForm.notes} onChange={e => setApproveForm({ ...approveForm, notes: e.target.value })} className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm outline-none" placeholder="Optional..." />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleApprove} disabled={actionId === item.id} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-colors disabled:opacity-50">
                        {actionId === item.id ? "Speichern..." : "✅ Genehmigen und hinzufügen"}
                      </button>
                      <button onClick={() => setApproveForm(null)} className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">Abbrechen</button>
                    </div>
                  </div>
                )}

                {rejectId === item.id && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl space-y-3">
                    <p className="text-sm font-semibold text-red-800">❌ Ablehnen</p>
                    <input type="text" value={rejectNotes} onChange={e => setRejectNotes(e.target.value)} className="w-full border border-red-200 rounded-lg px-3 py-2 text-sm outline-none" placeholder="Ablehnungsgrund (optional)..." />
                    <div className="flex gap-2">
                      <button onClick={() => handleReject(item.id)} disabled={actionId === item.id} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 transition-colors disabled:opacity-50">
                        {actionId === item.id ? "Speichern..." : "❌ Ablehnen"}
                      </button>
                      <button onClick={() => setRejectId(null)} className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">Abbrechen</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
