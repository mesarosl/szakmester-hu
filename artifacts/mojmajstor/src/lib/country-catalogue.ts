import { COUNTRY_CATALOGUE_DATA } from "./country-catalogue-data";

export type CountryLocale = "si" | "hr" | "ba" | "rs-lat" | "rs-cyr" | "me" | "mk";
export type TradeGroup = "haz" | "auto" | "egyeb";
export type CountryChild = {
  id: number;
  slug: string;
  parentId: number;
  names: Record<CountryLocale, string>;
};
export type CountryCategory = {
  id: number;
  slug: string;
  group: TradeGroup;
  order: number;
  names: Record<CountryLocale, string>;
  children: CountryChild[];
};

const locales: CountryLocale[] = ["si", "hr", "ba", "rs-lat", "rs-cyr", "me", "mk"];
const assertCyrillicLabel = (value: string, context: string) => {
  if (/[A-Za-z]/.test(value)) throw new Error(`Serbian Cyrillic label still contains Latin text: ${context}`);
  return value;
};
const groupByCode: Record<"h" | "a" | "e", TradeGroup> = { h: "haz", a: "auto", e: "egyeb" };
const localized = (indices: number[], context: string) => {
  if (indices.length !== locales.length) throw new Error(`Invalid localized-name mapping: ${context}`);
  const values = indices.map((index, position) => {
    const value = COUNTRY_CATALOGUE_DATA.labels[index];
    if (typeof value !== "string" || value.length === 0) throw new Error(`Missing localized name: ${context}`);
    return [locales[position], value] as const;
  });
  return Object.fromEntries(values) as Record<CountryLocale, string>;
};

const parentRows = COUNTRY_CATALOGUE_DATA.parents;
const childRows = COUNTRY_CATALOGUE_DATA.children;
if (parentRows.length !== 142 || childRows.length !== 103) {
  throw new Error("The reviewed country taxonomy is incomplete.");
}

const parsedParents = parentRows.map((row) => {
  const [id, slug, groupCode, order, ...nameIndexes] = row;
  if (!Number.isFinite(id) || !slug || !Number.isFinite(order) || !groupByCode[groupCode]) {
    throw new Error(`Invalid sanitized parent record: ${id}`);
  }
  const names = localized(nameIndexes, `parent ${id}`);
  names["rs-cyr"] = assertCyrillicLabel(names["rs-cyr"], `parent ${id}`);
  return {
    id,
    group: groupByCode[groupCode],
    order,
    slug,
    names,
  };
});

const parsedChildren = childRows.map((row) => {
  const [id, parentId, slug, ...nameIndexes] = row;
  if (!Number.isFinite(id) || !Number.isFinite(parentId) || !slug) {
    throw new Error(`Invalid sanitized child record: ${id}`);
  }
  const names = localized(nameIndexes, `child ${id}`);
  names["rs-cyr"] = assertCyrillicLabel(names["rs-cyr"], `child ${id}`);
  return {
    id,
    parentId,
    slug,
    names,
  };
});

const parentIds = new Set(parsedParents.map((row) => row.id));
if (parentIds.size !== 142 || new Set(parsedChildren.map((row) => row.id)).size !== 103) {
  throw new Error("The sanitized taxonomy contains duplicate source IDs.");
}
if (parsedChildren.some((child) => !parentIds.has(child.parentId))) {
  throw new Error("The sanitized taxonomy contains a child with no parent.");
}

const groupOrder: TradeGroup[] = ["haz", "auto", "egyeb"];
export const COUNTRY_CATEGORIES: CountryCategory[] = parsedParents
  .map((parent) => ({
    ...parent,
    children: parsedChildren.filter((child) => child.parentId === parent.id),
  }))
  .sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) || a.order - b.order);