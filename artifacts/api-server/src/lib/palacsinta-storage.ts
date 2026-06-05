import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { resolve } from "path";

const DATA_DIR = resolve(process.cwd(), "data/palacsinta");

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

export interface PalacsintaStore {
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

export interface PalacsintaBanner {
  id: string;
  type: "leaderboard" | "rectangle";
  image: string;
  link?: string;
  alt?: string;
  active: boolean;
  createdAt: string;
}

export interface PalacsintaRecipe {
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

export const palacsintaStoreStorage = {
  getAll: (): PalacsintaStore[] => readJson<PalacsintaStore[]>("stores.json"),
  save: (stores: PalacsintaStore[]): void => writeJson("stores.json", stores),
  nextId: (stores: PalacsintaStore[]): number =>
    stores.length === 0 ? 1 : Math.max(...stores.map((s) => s.id)) + 1,
};

export const palacsintaBannerStorage = {
  getAll: (): PalacsintaBanner[] => readJson<PalacsintaBanner[]>("banners.json"),
  save: (banners: PalacsintaBanner[]): void => writeJson("banners.json", banners),
};

export const palacsintaRecipeStorage = {
  getAll: (): PalacsintaRecipe[] => readJson<PalacsintaRecipe[]>("recipes.json"),
  save: (recipes: PalacsintaRecipe[]): void => writeJson("recipes.json", recipes),
  nextId: (recipes: PalacsintaRecipe[]): number =>
    recipes.length === 0 ? 1 : Math.max(...recipes.map((r) => r.id)) + 1,
};

export interface PalacsintaNewsletterSubscriber {
  id: number;
  email: string;
  subscribedAt: string;
}

export const palacsintaNewsletterStorage = {
  getAll: (): PalacsintaNewsletterSubscriber[] => readJson<PalacsintaNewsletterSubscriber[]>("newsletter.json"),
  save: (subscribers: PalacsintaNewsletterSubscriber[]): void => writeJson("newsletter.json", subscribers),
  nextId: (subscribers: PalacsintaNewsletterSubscriber[]): number =>
    subscribers.length === 0 ? 1 : Math.max(...subscribers.map((s) => s.id)) + 1,
};

export interface PalacsintaAdvertisingRequest {
  id: number;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  adType: string;
  budget?: string;
  message: string;
  receivedAt: string;
}

export const palacsintaAdvertisingStorage = {
  getAll: (): PalacsintaAdvertisingRequest[] => readJson<PalacsintaAdvertisingRequest[]>("advertising.json"),
  save: (requests: PalacsintaAdvertisingRequest[]): void => writeJson("advertising.json", requests),
  nextId: (requests: PalacsintaAdvertisingRequest[]): number =>
    requests.length === 0 ? 1 : Math.max(...requests.map((r) => r.id)) + 1,
};
