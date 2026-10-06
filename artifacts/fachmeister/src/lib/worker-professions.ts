import records from "../../public/data/worker-professions.json";
import { CATEGORY_GROUPS as legacy, type CatGroup } from "./categories";

export const CATEGORY_GROUPS: CatGroup[] = legacy.map(group => ({
  ...group,
  items: records.filter(row => row.isActive && row.group === group.id).map(row => ({
    ...(group.items.find(item => item.id === row.slug) ?? group.items[0]),
    id: row.slug, label: row.name, emoji: group.items.find(item => item.id === row.slug)?.emoji ?? group.emoji,
  })),
}));
export const MUNKAS_CATEGORIES = CATEGORY_GROUPS.flatMap(group => group.items).map(item => ({
  id: item.id, label: item.label, emoji: item.emoji,
}));
export const MUNKAKERESO_SPECIALTIES = MUNKAS_CATEGORIES.map(item => item.label);
