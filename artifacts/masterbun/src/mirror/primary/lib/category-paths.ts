export const CATEGORY_BASE_PATH = "/categorii";

export function categoryPath(slug?: string, subslug?: string): string {
  if (!slug) return CATEGORY_BASE_PATH;
  return `${CATEGORY_BASE_PATH}/${encodeURIComponent(slug)}${subslug ? `/${encodeURIComponent(subslug)}` : ""}`;
}