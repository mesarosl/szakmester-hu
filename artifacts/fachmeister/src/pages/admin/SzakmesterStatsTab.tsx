import { useState, useEffect } from "react";
import { szApi } from "../../lib/api";

interface SzStats {
  masters: number;
  jobs: number;
  pendingJobs: number;
  users: number;
  categories: number;
  seekers: number;
}

export default function SzakmesterStatsTab() {
  const [stats, setStats] = useState<SzStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    szApi.getStats()
      .then(setStats)
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const cards = [
    { label: "Mesterek", value: stats?.masters, emoji: "👷", color: "bg-orange-50 border-orange-200 text-orange-700" },
    { label: "Hirdetések", value: stats?.jobs, emoji: "📋", color: "bg-blue-50 border-blue-200 text-blue-700" },
    { label: "Várakozó jóváhagyás", value: stats?.pendingJobs, emoji: "⏳", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
    { label: "Regisztrált felhasználók", value: stats?.users, emoji: "👥", color: "bg-purple-50 border-purple-200 text-purple-700" },
    { label: "Kategóriák", value: stats?.categories, emoji: "🗂️", color: "bg-green-50 border-green-200 text-green-700" },
    { label: "Munkakeresők", value: stats?.seekers, emoji: "🔍", color: "bg-pink-50 border-pink-200 text-pink-700" },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Szakmester.hu – Áttekintés</h2>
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
            <div className="font-semibold">{stats.pendingJobs} hirdetés vár jóváhagyásra</div>
            <div className="text-sm">Lépj át a Hirdetések tabra az átnézéshez.</div>
          </div>
        </div>
      )}

      <div className="mt-8 bg-card border border-border rounded-2xl p-6">
        <h3 className="font-bold text-base mb-4">Gyorshivatkozások</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>👷 Mesterek kezelése (szerkesztés, jóváhagyás, törlés) → <strong>Mesterek</strong> tab</li>
          <li>📋 Hirdetések moderálása (jóváhagyás / elutasítás) → <strong>Hirdetések</strong> tab</li>
          <li>🗂️ Kategóriák hozzáadása, szerkesztése, csoportosítás → <strong>Kategóriák</strong> tab</li>
          <li>👥 Felhasználók kezelése (aktiválás, deaktiválás) → <strong>Felhasználók</strong> tab</li>
          <li>🖼️ Bannerek feltöltése, aktiválás → <strong>SZ Bannerek</strong> tab</li>
          <li>📝 Tippek &amp; Trükkök cikkek → <strong>Cikkek</strong> tab</li>
        </ul>
      </div>
    </div>
  );
}
