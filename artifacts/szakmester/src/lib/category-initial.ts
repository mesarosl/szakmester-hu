import type { LiveCategoryRecord } from "./categories";

type InitialCategory = {
  path: string;
  categories: LiveCategoryRecord[];
  page: Record<string, unknown> | null;
  children: Record<string, unknown>[];
};

// Only the server-rendered document's public catalogue/description, never account data.
const initial: InitialCategory | null = (() => {
  const element = document.getElementById("hu-category-public-data");
  if (!element) return null;
  try {
    const value = JSON.parse(element.textContent || "{}").initial;
    return value && Array.isArray(value.categories) && Array.isArray(value.children) ? value : null;
  } catch {
    return null; // Ordinary API loading remains available outside PHP-rendered documents.
  }
})();

export function initialCategory() {
  return initial?.path === window.location.pathname.replace(/\/+$/, "") ? initial : null;
}
