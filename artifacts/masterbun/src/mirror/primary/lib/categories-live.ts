import { useSyncExternalStore } from "react";
import { buildLiveCategoryGroups, type CatGroup, type LiveCategoryRecord } from "./categories";
import { romanianCatalog } from "./romanian-catalog";

type CategoryState = { groups: CatGroup[]; loading: boolean; error: string | null };
let state: CategoryState = { groups: [], loading: true, error: null };
const listeners = new Set<() => void>();
let pending: Promise<void> | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
const groupIds = new Set(["haz", "auto", "egyeb"]);
const url = `${import.meta.env.BASE_URL}data/categories.json`;

function publish(next: CategoryState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function parseCategories(data: unknown): LiveCategoryRecord[] {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Üres kategórialista");
  }
  const rows: LiveCategoryRecord[] = data.map((entry) => {
    if (!entry || typeof entry !== "object") throw new Error("Hibás kategóriaadat");
    const row = entry as Record<string, unknown>;
    if (
      typeof row.id !== "number" || !Number.isInteger(row.id) ||
      typeof row.name !== "string" || !row.name.trim() ||
      typeof row.slug !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(row.slug) ||
      typeof row.icon !== "string" ||
      typeof row.group !== "string" || !groupIds.has(row.group) ||
      typeof row.isActive !== "boolean" ||
      typeof row.sortOrder !== "number"
    ) throw new Error("Hibás kategóriaadat");
    return row as unknown as LiveCategoryRecord;
  });
  const active = rows.filter((row) => row.isActive);
  if (!active.length || new Set(active.map((row) => row.slug)).size !== active.length) {
    throw new Error("Hiányzó vagy ismétlődő aktív kategória");
  }
  return rows;
}

function refresh(): Promise<void> {
  if (pending) return pending;
  pending = (async () => {
    try {
      const response = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = parseCategories(await response.json());
      const groups = buildLiveCategoryGroups(rows);
      // Locale injection after the unchanged primary grouping, sorting and
      // icon selection. Machine IDs/slugs and item sequence stay untouched.
      const labels = new Map(rows.map(record => [
        record.slug, romanianCatalog.parents.find(parent => parent.id === String(record.id))?.name,
      ]));
      groups.forEach(group => group.items.forEach(item => {
        const label = labels.get(item.id);
        if (label) item.label = label;
      }));
      publish({ groups, loading: false, error: null });
    } catch {
      publish({
        groups: [],
        loading: false,
        error: "A kategóriák jelenleg nem tölthetők be. Próbálja újra később.",
      });
    }
  })().finally(() => { pending = null; });
  return pending;
}

function onFocus() { void refresh(); }
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    void refresh();
    timer = setInterval(() => { void refresh(); }, 30_000);
    window.addEventListener("focus", onFocus);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      if (timer) clearInterval(timer);
      timer = null;
      window.removeEventListener("focus", onFocus);
    }
  };
}

function getSnapshot() { return state; }

/** Shares a fresh Loopia category list across all public category controls. */
export function useCategoryGroups(): CategoryState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** Resolves slug-based records to the current display name, preserving legacy names. */
export function resolveCategoryLabel(category: string, groups: CatGroup[]): string {
  return groups.flatMap((group) => group.items).find((item) => item.id === category)?.label ?? category;
}