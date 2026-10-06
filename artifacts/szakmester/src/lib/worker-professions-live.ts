import { useEffect, useState } from "react";
import { buildLiveCategoryGroups, type CatGroup, type LiveCategoryRecord } from "./categories";

/** Independent worker dictionary: never expands or mutates the master catalogue. */
export function useWorkerProfessionGroups() {
  const [state, setState] = useState<{ groups: CatGroup[]; loading: boolean; error: string | null }>({
    groups: [], loading: true, error: null,
  });
  useEffect(() => {
    let active = true;
    let loading = false;
    async function refresh() {
      if (loading) return;
      loading = true;
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/worker-professions.json`, { cache: "no-store" });
        if (!response.ok) throw new Error("A munkakeresői szakmák nem tölthetők be.");
        const rows: unknown = await response.json();
        if (!Array.isArray(rows) || !rows.length || !rows.every((row) =>
          row && Number.isInteger(row.id) && typeof row.name === "string" &&
          typeof row.slug === "string" && typeof row.icon === "string" &&
          ["haz", "auto", "egyeb"].includes(row.group) && typeof row.isActive === "boolean" &&
          typeof row.sortOrder === "number"
        ) || new Set(rows.map(row => row.slug)).size !== rows.length) throw new Error("Hibás munkakeresői szakmalista.");
        if (active) setState({ groups: buildLiveCategoryGroups(rows as LiveCategoryRecord[]), loading: false, error: null });
      } catch (error) {
        if (active) setState({ groups: [], loading: false, error: error instanceof Error ? error.message : "A szakmák nem tölthetők be." });
      } finally { loading = false; }
    }
    void refresh();
    const timer = setInterval(() => void refresh(), 30_000);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => { active = false; clearInterval(timer); window.removeEventListener("focus", onFocus); };
  }, []);
  return state;
}
