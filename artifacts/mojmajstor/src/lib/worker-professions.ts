import records from "../../public/data/worker-professions.json";
import { CATEGORY_GROUPS as legacy, type CatGroup } from "./categories";
import { getMojMajstorCountry } from "./country";

function workerLabel(row: typeof records[number]) {
  if (!row.slug.startsWith("worker-")) return row.name;
  const country = getMojMajstorCountry();
  const locale = country === "rs"
    ? (typeof document !== "undefined" && /Cyrl|cir/i.test(document.documentElement.lang) ? "sr-Cyrl" : "sr-Latn")
    : ({ si: "sl", hr: "hr", me: "me", ba: "bs", mk: "mk" } as const)[country];
  const names = (row as unknown as { names?: Record<string, string> }).names;
  return names?.[locale] ?? row.name;
}

export const CATEGORY_GROUPS: CatGroup[] = legacy.map(group => ({
  ...group,
  items: records.filter(row => row.isActive && row.group === group.id).map(row => ({
    ...(group.items.find(item => item.id === row.slug) ?? group.items[0]),
    id: row.slug, get label() { return workerLabel(row); }, emoji: group.items.find(item => item.id === row.slug)?.emoji ?? group.emoji,
  })),
}));
export const MUNKAKERESO_SPECIALTIES: string[] = [];
CATEGORY_GROUPS.flatMap(group => group.items).forEach((item, index) =>
  Object.defineProperty(MUNKAKERESO_SPECIALTIES, index, { enumerable: true, configurable: true, get: () => item.label })
);
