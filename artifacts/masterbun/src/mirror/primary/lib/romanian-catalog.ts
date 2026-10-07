import catalog from "@/mirror/primary/data/category-catalog.ro.json";
import type { CatalogChild, CatalogParent } from "@/mirror/primary/data/catalog-types";

export const romanianCatalog = catalog;

export function categorySlug(value: string) {
  return value.toLocaleLowerCase("ro-RO")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[șş]/g, "s")
    .replace(/[țţ]/g, "t")
    .replace(/[ă]/g, "a")
    .replace(/[â]/g, "a")
    .replace(/[î]/g, "i")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function findParent(slug: string): CatalogParent | undefined {
  return romanianCatalog.parents.find((parent) =>
    categorySlug(parent.name) === slug || parent.sourceSlug === slug || parent.id === slug,
  );
}

export function findChild(parent: CatalogParent | undefined, slug: string): CatalogChild | undefined {
  if (!parent) return undefined;
  return romanianCatalog.children.find((child) =>
    child.parentId === parent.id &&
    (categorySlug(child.name) === slug || child.sourceSlug === slug || child.id === slug),
  );
}

export function childrenFor(parent: CatalogParent | undefined) {
  return parent
    ? romanianCatalog.children.filter((child) => child.parentId === parent.id)
        .sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id) - Number(b.id))
    : [];
}
