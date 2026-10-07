import { categorySlug, findChild, findParent, romanianCatalog } from "./romanian-catalog";

export const CATEGORY_BASE_PATH = "/categorii";

function decodeSegment(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function routeChildSlug(parent: NonNullable<ReturnType<typeof findParent>>, child: NonNullable<ReturnType<typeof findChild>>) {
  const base = categorySlug(child.name);
  const sameName = romanianCatalog.children.filter((item) => item.parentId === parent.id && categorySlug(item.name) === base);
  return sameName.length > 1 && sameName[0].id !== child.id ? `${base}-${child.id}` : base;
}

export function categoryPath(slug?: string, subslug?: string): string {
  if (!slug) return CATEGORY_BASE_PATH;
  const parent = findParent(decodeSegment(slug));
  const nativeParentSlug = parent ? categorySlug(parent.name) : slug;
  const child = parent && subslug ? findChild(parent, decodeSegment(subslug)) : undefined;
  const nativeChildSlug = child ? routeChildSlug(parent!, child) : subslug;
  return `${CATEGORY_BASE_PATH}/${encodeURIComponent(nativeParentSlug)}${nativeChildSlug ? `/${encodeURIComponent(nativeChildSlug)}` : ""}`;
}

/**
 * Converts both native Romanian catalogue URLs and legacy source-slug URLs
 * into the unchanged machine slugs consumed by the existing category pages.
 */
export function sourceCategoryPath(path: string): string | null {
  const [pathname, suffix = ""] = path.split(/(?=[?#])/, 2);
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] !== CATEGORY_BASE_PATH.slice(1) || segments.length < 2) return null;
  const parent = findParent(decodeSegment(segments[1]));
  if (!parent) return null;
  const sourceParent = (parent as typeof parent & { sourceSlug?: string }).sourceSlug ?? parent.id;
  if (segments.length < 3) return `${CATEGORY_BASE_PATH}/${encodeURIComponent(sourceParent)}${suffix}`;

  const childPath = decodeSegment(segments.slice(2).join("/"));
  const child = findChild(parent, childPath) ?? romanianCatalog.children.find((item) =>
    item.parentId === parent.id && routeChildSlug(parent, item) === childPath);
  const sourceChild = (child as (typeof child & { sourceSlug?: string }) | undefined)?.sourceSlug ?? childPath;
  return `${CATEGORY_BASE_PATH}/${encodeURIComponent(sourceParent)}/${encodeURIComponent(sourceChild)}${suffix}`;
}