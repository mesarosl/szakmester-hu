/**
 * api.ts — fachmeister admin API shim
 * Azonos interface mint artifacts/admin-panel/src/lib/api.ts.
 * Később: szApi hívások fachmeister endpointokra irányulnak.
 */

const ADMIN_PW = "fachmeister2024";
const TOKEN_KEY = "fagyi_admin_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY) ?? "",
  set: (pw: string) => localStorage.setItem(TOKEN_KEY, pw),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

function authHeaders(): Record<string, string> {
  const t = tokenStore.get();
  return t ? { "Authorization": `Bearer ${t}` } : {};
}

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api/admin${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...authHeaders(), ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: async (password: string, username?: string, role?: string) => {
    if (role === "moderator" && username) {
      const res = await fetch("/api/admin/fachmeister/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_PW}` },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error("Hibás felhasználónév vagy jelszó.");
      const data = await res.json() as { name: string; country: string; permissions: string[] };
      return { ok: true, role: "moderator" as const, name: data.name, permissions: data.permissions };
    }
    if (password !== ADMIN_PW) throw new Error("Hibás jelszó.");
    tokenStore.set(password);
    return { ok: true, role: "admin" as const, name: "Főadmin", permissions: ["all"] };
  },

  logout: async () => { tokenStore.clear(); return { ok: true }; },

  me: async () => {
    const token = tokenStore.get();
    if (token === ADMIN_PW) {
      return { authenticated: true, role: "admin" as const, name: "Főadmin", permissions: ["all"] };
    }
    return Promise.reject(new Error("Nem vagy bejelentkezve."));
  },

  getModerators: () =>
    fetch("/api/admin/fachmeister/moderators", {
      headers: { "Authorization": `Bearer ${ADMIN_PW}` },
    }).then(r => r.json()) as Promise<Moderator[]>,

  createModerator: (data: { username: string; name: string; password: string; permissions: string[] }) =>
    fetch("/api/admin/fachmeister/moderators", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_PW}` },
      body: JSON.stringify(data),
    }).then(r => r.json()) as Promise<Moderator>,

  updateModerator: (id: number, data: { name?: string; password?: string; permissions?: string[]; active?: boolean }) =>
    fetch(`/api/admin/fachmeister/moderators/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_PW}` },
      body: JSON.stringify(data),
    }).then(r => r.json()) as Promise<Moderator>,

  deleteModerator: (id: number) =>
    fetch(`/api/admin/fachmeister/moderators/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${ADMIN_PW}` },
    }).then(r => r.json()) as Promise<{ ok: boolean }>,

  // Stubs — later wire to fachmeister endpoints
  getStats: async (): Promise<{ stores: number; banners: number; recipes: number; newsletter: number }> =>
    ({ stores: 0, banners: 0, recipes: 0, newsletter: 0 }),
  getStores: async (): Promise<Store[]> => [],
  createStore: async (_d: Omit<Store, "id">): Promise<Store> => { throw new Error("Nem implementált"); },
  updateStore: async (_id: number, _d: Partial<Store>): Promise<Store> => { throw new Error("Nem implementált"); },
  deleteStore: async (_id: number): Promise<{ ok: boolean }> => ({ ok: true }),
  uploadStoreImage: async (_id: number, _f: File): Promise<{ url: string }> => ({ url: "" }),

  getBanners: async (): Promise<Banner[]> => [],
  createBanner: async (): Promise<Banner> => { throw new Error("Nem implementált"); },
  updateBanner: async (_id: string, _d: Partial<Banner>): Promise<Banner> => { throw new Error("Nem implementált"); },
  deleteBanner: async (_id: string): Promise<{ ok: boolean }> => ({ ok: true }),

  getRecipes: async (): Promise<Recipe[]> => [],
  createRecipe: async (_d: Omit<Recipe, "id">): Promise<Recipe> => { throw new Error("Nem implementált"); },
  updateRecipe: async (_id: number, _d: Partial<Recipe>): Promise<Recipe> => { throw new Error("Nem implementált"); },
  deleteRecipe: async (_id: number): Promise<{ ok: boolean }> => ({ ok: true }),

  getNewsletterSubscribers: async (): Promise<NewsletterSubscriber[]> => [],

  getTips: async (): Promise<Tip[]> => [],
  createTip: async (_d: Omit<Tip, "id" | "createdAt">): Promise<Tip> => { throw new Error("Nem implementált"); },
  updateTip: async (_id: number, _d: Partial<Omit<Tip, "id" | "createdAt">>): Promise<Tip> => { throw new Error("Nem implementált"); },
  deleteTip: async (_id: number): Promise<{ ok: boolean }> => ({ ok: true }),
  uploadTipImage: async (_id: number, _f: File): Promise<{ url: string }> => ({ url: "" }),
  seedTips: async (): Promise<{ seeded: boolean; count?: number; message?: string }> => ({ seeded: false }),

  getMasters: async (): Promise<AdminMaster[]> => [],
  updateMaster: async (_id: number, _d: Partial<AdminMaster>): Promise<AdminMaster> => { throw new Error("Nem implementált"); },
  deleteMaster: async (_id: number): Promise<{ ok: boolean }> => ({ ok: true }),
  approveMaster: async (_id: number): Promise<AdminMaster> => { throw new Error("Nem implementált"); },
  rejectMaster: async (_id: number): Promise<AdminMaster> => { throw new Error("Nem implementált"); },

  getAdminJobs: async (): Promise<AdminJob[]> => [],
  updateJob: async (_id: number, _d: Partial<AdminJob>): Promise<AdminJob> => { throw new Error("Nem implementált"); },
  deleteJob: async (_id: number): Promise<{ ok: boolean }> => ({ ok: true }),
  approveJob: async (_id: number): Promise<AdminJob> => { throw new Error("Nem implementált"); },
  rejectJob: async (_id: number): Promise<AdminJob> => { throw new Error("Nem implementált"); },
};

export interface Moderator {
  id: number; username: string; name: string;
  permissions: string[]; active: boolean; createdAt: string;
}
export interface Store {
  id: number; name: string; county: string; city: string; address: string;
  phone?: string; email?: string; website?: string; facebook?: string;
  instagram?: string; tiktok?: string; whatsapp?: string; viber?: string;
  description: string; rating?: string; hours?: string; image?: string;
}
export interface Banner {
  id: string; type: "leaderboard" | "rectangle"; image: string;
  link?: string; alt?: string; active: boolean; createdAt: string; expiresAt: string | null;
}
export interface Recipe {
  id: number; title: string; slug: string; description: string; metaDescription: string;
  category: string; difficulty: string; time: string; servings: number; image: string;
  hasVideo: boolean; keywords: string[]; ingredients?: string[]; steps?: string[];
}
export interface Tip {
  id: number; title: string; excerpt: string; category: string;
  readTime: string; imageUrl: string | null; featured: boolean; createdAt: string;
}
export interface AdminMaster {
  id: number; name: string; category: string; city: string; county: string;
  phone: string | null; email: string | null; description: string; image: string | null;
  views: number; packageDays: number; packageStart: string | null; packageEnd: string | null;
  approved: boolean; createdAt: string;
}
export interface AdminJob {
  id: number; title: string; description: string; category: string;
  city: string; county: string; startDate: string; deadline: string;
  posterName: string; phone: string | null; email: string | null;
  images: string[]; isPublic: boolean; createdAt: string;
}
export interface NewsletterSubscriber {
  id: number; email: string; name: string | null; subscribedAt: string;
}

export const TIP_CATEGORIES = [
  "Villanyszerelés", "Vízszerelés", "Festés-mázolás", "Kőműves munkák",
  "Ács-tetőfedés", "Autójavítás", "Kertészet", "Takarítás",
] as const;

export const RECIPE_CATEGORIES = [
  "Klasszikus Fagylalt","Gelato","Sorbet","Parfé","Granita","Gyümölcs",
  "Vegán","Cukormentes","Diétás","Keto","Cukorbeteg","Protein",
  "Gyerekeknek","Tölcséres","Sundae","Prémium","Alkoholos","Különleges",
] as const;

export const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
] as const;

export { szApi } from "./szakmester-api";
export type {
  SzCategory, SzMaster, SzJob, SzUser, SzBanner, SzArticle,
  SzStats, SzSubscription, SzSuggestedCategory, SzJobSeeker, SzCategoryPage,
} from "./szakmester-api";
