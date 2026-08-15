import { useState, useEffect } from "react";
import { fachApi, type SzStats } from "../../lib/fach-api";
import { Spinner } from "./FachShared";

export default function FachStatsTab() {
  const [stats, setStats] = useState<SzStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fachApi.getStats().then(setStats).catch(() => null).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const cards = [
    { label: "Handwerker", value: stats?.masters, emoji: "👷", color: "bg-orange-50 border-orange-200 text-orange-700" },
    { label: "Inserate", value: stats?.jobs, emoji: "📋", color: "bg-blue-50 border-blue-200 text-blue-700" },
    { label: "Wartende Genehmigung", value: stats?.pendingJobs, emoji: "⏳", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
    { label: "Registrierte Benutzer", value: stats?.users, emoji: "👥", color: "bg-purple-50 border-purple-200 text-purple-700" },
    { label: "Kategorien", value: stats?.categories, emoji: "🗂️", color: "bg-green-50 border-green-200 text-green-700" },
    { label: "Arbeitssuchende", value: stats?.seekers, emoji: "🔍", color: "bg-pink-50 border-pink-200 text-pink-700" },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Fachmeister.eu – Übersicht</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-2xl border p-6 flex items-center gap-4 ${card.color}`}>
            <span className="text-4xl">{card.emoji}</span>
            <div>
              <div className="text-3xl font-bold">{card.value ?? "—"}</div>
              <div className="text-sm font-semibold mt-0.5">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      {stats && stats.pendingJobs > 0 && (
        <div className="mt-6 rounded-xl border border-yellow-300 bg-yellow-50 p-4 flex items-center gap-3 text-yellow-800">
          <span className="text-2xl">⚠️</span>
          <div>
            <div className="font-semibold">{stats.pendingJobs} Inserate warten auf Genehmigung</div>
            <div className="text-sm">Gehen Sie zum Tab „Jobbörse" zur Überprüfung.</div>
          </div>
        </div>
      )}

      <div className="mt-8 bg-card border border-border rounded-2xl p-6">
        <h3 className="font-bold text-base mb-4">Schnellzugriff</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>👷 Handwerker verwalten (bearbeiten, genehmigen, löschen) → <strong>Handwerker</strong> Tab</li>
          <li>📋 Inserate moderieren (genehmigen / ablehnen) → <strong>Jobbörse</strong> Tab</li>
          <li>📂 Kategorien hinzufügen, bearbeiten → <strong>Kategorien</strong> Tab</li>
          <li>👥 Benutzer verwalten (aktivieren, deaktivieren) → <strong>Benutzer</strong> Tab</li>
          <li>🖼️ Banner hochladen, aktivieren → <strong>Banner</strong> Tab</li>
          <li>📝 Tipps &amp; Tricks Artikel → <strong>Artikel</strong> Tab</li>
        </ul>
      </div>
    </div>
  );
}
