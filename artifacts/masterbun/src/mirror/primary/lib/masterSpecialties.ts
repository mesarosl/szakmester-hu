import type { Master } from "@workspace/api-client-react";

interface CategoryGroupLike {
  items: Array<{ id: string; label: string }>;
}

export interface MasterSubcategory {
  parentSlug: string;
  slug: string;
  name: string;
}

export function getMasterSpecialties(master: Master, groups: CategoryGroupLike[]) {
  const extended = master as Master & {
    categorySlugs?: unknown;
    subcategories?: unknown;
  };
  const rawChildren = Array.isArray(extended.subcategories) ? extended.subcategories : [];
  const children = rawChildren.filter((child): child is MasterSubcategory => (
    !!child &&
    typeof child === "object" &&
    typeof (child as MasterSubcategory).parentSlug === "string" &&
    typeof (child as MasterSubcategory).slug === "string" &&
    typeof (child as MasterSubcategory).name === "string"
  ));
  const listedParents = Array.isArray(extended.categorySlugs)
    ? extended.categorySlugs.filter((slug): slug is string => typeof slug === "string" && !!slug)
    : [];
  const parentSlugs = [...new Set(listedParents.length
    ? listedParents
    : children.map((child) => child.parentSlug))];
  if (parentSlugs.length === 0 && master.category) parentSlugs.push(master.category);

  const labelFor = (slug: string) => groups.flatMap((group) => group.items).find((item) => item.id === slug)?.label ?? slug;
  const parents = parentSlugs.map((slug) => ({ slug, label: labelFor(slug) }));
  const childrenWithParent = children.map((child) => ({
    ...child,
    parentLabel: labelFor(child.parentSlug),
  }));

  return { parents, children: childrenWithParent };
}