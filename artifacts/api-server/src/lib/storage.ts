import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { resolve } from "path";

const DATA_DIR = resolve(process.cwd(), "data");

function readJson<T>(file: string): T {
  try {
    return JSON.parse(readFileSync(resolve(DATA_DIR, file), "utf-8")) as T;
  } catch {
    return [] as unknown as T;
  }
}

function writeJson(file: string, data: unknown): void {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(resolve(DATA_DIR, file), JSON.stringify(data, null, 2), "utf-8");
}

export interface Store {
  id: number;
  name: string;
  county: string;
  city: string;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  whatsapp?: string;
  viber?: string;
  description: string;
  rating?: string;
  hours?: string;
  image?: string;
}

export interface Banner {
  id: string;
  type: "leaderboard" | "rectangle";
  image: string;
  link?: string;
  alt?: string;
  active: boolean;
  createdAt: string;
}

export const storeStorage = {
  getAll: (): Store[] => readJson<Store[]>("stores.json"),
  save: (stores: Store[]): void => writeJson("stores.json", stores),
  nextId: (stores: Store[]): number =>
    stores.length === 0 ? 1 : Math.max(...stores.map((s) => s.id)) + 1,
};

export const bannerStorage = {
  getAll: (): Banner[] => readJson<Banner[]>("banners.json"),
  save: (banners: Banner[]): void => writeJson("banners.json", banners),
};

export interface Recipe {
  id: number;
  title: string;
  slug: string;
  description: string;
  metaDescription: string;
  category: string;
  difficulty: string;
  time: string;
  servings: number;
  image: string;
  hasVideo: boolean;
  keywords: string[];
  ingredients?: string[];
  steps?: string[];
}

export const recipeStorage = {
  getAll: (): Recipe[] => readJson<Recipe[]>("recipes.json"),
  save: (recipes: Recipe[]): void => writeJson("recipes.json", recipes),
  nextId: (recipes: Recipe[]): number =>
    recipes.length === 0 ? 1 : Math.max(...recipes.map((r) => r.id)) + 1,
};
