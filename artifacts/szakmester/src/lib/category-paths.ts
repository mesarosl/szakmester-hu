export const CATEGORY_BASE_PATH = "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";

export function categoryPath(slug?: string, subslug?: string): string {
  if (!slug) return CATEGORY_BASE_PATH;
  return `${CATEGORY_BASE_PATH}/${encodeURIComponent(slug)}${subslug ? `/${encodeURIComponent(subslug)}` : ""}`;
}