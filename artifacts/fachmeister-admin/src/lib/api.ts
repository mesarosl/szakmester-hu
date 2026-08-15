/**
 * api.ts — fachmeister-admin
 * Azonos interface mint artifacts/admin-panel/src/lib/api.ts,
 * de a fachmeister jelszóval (fachmeister2024) és moderátor endpointtal.
 */

const BASE = "/api/admin";
const FACH_ADMIN_PW = "fachmeister2024";
const TOKEN_KEY = "fachmeister_admin_token";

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
  const res = await fetch(`${BASE}${path}`, {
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

async function upload(path: string, formData: FormData): Promise<{ url: string }> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { ...authHeaders() },
    body: formData,
  });
  if (!res.ok) throw new Error(res.statusText);
  return res.json() as Promise<{ url: string }>;
}

export const api = {
  login: async (password: string, username?: string, role?: string) => {
    if (role === "moderator" && username) {
      const res = await fetch("/api/admin/fachmeister/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${FACH_ADMIN_PW}`,
        },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Hibás felhasználónév vagy jelszó." }));
        throw new Error((err as { error?: string }).error ?? "Hibás felhasználónév vagy jelszó.");
      }
      const data = await res.json() as { name: string; country: string; permissions: string[] };
      return { ok: true, role: "moderator" as const, name: data.name, permissions: data.permissions };
    }
    if (password !== FACH_ADMIN_PW) throw new Error("Hibás jelszó.");
    tokenStore.set(password);
    return { ok: true, role: "admin" as const, name: "Főadmin", permissions: ["all"] };
  },

  logout: async () => { tokenStore.clear(); return { ok: true }; },

  me: async () => {
    const token = tokenStore.get();
    if (token === FACH_ADMIN_PW) {
      return { authenticated: true, role: "admin" as const, name: "Főadmin", permissions: ["all"] };
    }
    return Promise.reject(new Error("Nem vagy bejelentkezve."));
  },

  getModerators: () =>
    fetch("/api/admin/fachmeister/moderators", {
      headers: { "Authorization": `Bearer ${FACH_ADMIN_PW}` },
    }).then(r => r.json()) as Promise<Moderator[]>,

  createModerator: (data: { username: string; name: string; password: string; permissions: string[] }) =>
    fetch("/api/admin/fachmeister/moderators", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${FACH_ADMIN_PW}` },
      body: JSON.stringify(data),
    }).then(r => { if (!r.ok) throw new Error("Hiba"); return r.json(); }) as Promise<Moderator>,

  updateModerator: (id: number, data: { name?: string; password?: string; permissions?: string[]; active?: boolean }) =>
    fetch(`/api/admin/fachmeister/moderators/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${FACH_ADMIN_PW}` },
      body: JSON.stringify(data),
    }).then(r => { if (!r.ok) throw new Error("Hiba"); return r.json(); }) as Promise<Moderator>,

  deleteModerator: (id: number) =>
    fetch(`/api/admin/fachmeister/moderators/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${FACH_ADMIN_PW}` },
    }).then(r => r.json()) as Promise<{ ok: boolean }>,

  getStats: (): Promise<{ stores: number; banners: number; recipes: number; newsletter: number }> =>
    req("/szakmester/stats").catch(() => ({ stores: 0, banners: 0, recipes: 0, newsletter: 0 })),
  getStores: (): Promise<Store[]> => Promise.resolve([]),
  createStore: (_d: Omit<Store, "id">): Promise<Store> => Promise.reject(new Error("N/A")),
  updateStore: (_id: number, _d: Partial<Store>): Promise<Store> => Promise.reject(new Error("N/A")),
  deleteStore: (_id: number): Promise<{ ok: boolean }> => Promise.resolve({ ok: true }),
  uploadStoreImage: (_id: number, _f: File): Promise<{ url: string }> => Promise.resolve({ url: "" }),
  getBanners: (): Promise<Banner[]> => Promise.resolve([]),
  createBanner: (): Promise<Banner> => Promise.reject(new Error("N/A")),
  updateBanner: (_id: string, _d: Partial<Banner>): Promise<Banner> => Promise.reject(new Error("N/A")),
  deleteBanner: (_id: string): Promise<{ ok: boolean }> => Promise.resolve({ ok: true }),
  getRecipes: (): Promise<Recipe[]> => Promise.resolve([]),
  createRecipe: (_d: Omit<Recipe, "id">): Promise<Recipe> => Promise.reject(new Error("N/A")),
  updateRecipe: (_id: number, _d: Partial<Recipe>): Promise<Recipe> => Promise.reject(new Error("N/A")),
  deleteRecipe: (_id: number): Promise<{ ok: boolean }> => Promise.resolve({ ok: true }),
  getNewsletterSubscribers: (): Promise<NewsletterSubscriber[]> => Promise.resolve([]),
  getTips: (): Promise<Tip[]> => Promise.resolve([]),
  createTip: (_d: Omit<Tip, "id" | "createdAt">): Promise<Tip> => Promise.reject(new Error("N/A")),
  updateTip: (_id: number, _d: Partial<Omit<Tip, "id" | "createdAt">>): Promise<Tip> => Promise.reject(new Error("N/A")),
  deleteTip: (_id: number): Promise<{ ok: boolean }> => Promise.resolve({ ok: true }),
  uploadTipImage: (_id: number, _f: File): Promise<{ url: string }> => Promise.resolve({ url: "" }),
  seedTips: (): Promise<{ seeded: boolean; count?: number; message?: string }> => Promise.resolve({ seeded: false }),
  getMasters: (): Promise<AdminMaster[]> => req("/szakmester/masters"),
  updateMaster: (id: number, d: Partial<AdminMaster>): Promise<AdminMaster> =>
    req(`/szakmester/masters/${id}`, { method: "PUT", body: JSON.stringify(d) }),
  deleteMaster: (id: number): Promise<{ ok: boolean }> =>
    req(`/szakmester/masters/${id}`, { method: "DELETE" }),
  approveMaster: (id: number): Promise<AdminMaster> =>
    req(`/szakmester/masters/${id}/approve`, { method: "POST" }),
  rejectMaster: (id: number): Promise<AdminMaster> =>
    req(`/szakmester/masters/${id}/reject`, { method: "POST" }),
  getAdminJobs: (): Promise<AdminJob[]> => req("/szakmester/jobs"),
  updateJob: (id: number, d: Partial<AdminJob>): Promise<AdminJob> =>
    req(`/szakmester/jobs/${id}`, { method: "PUT", body: JSON.stringify(d) }),
  deleteJob: (id: number): Promise<{ ok: boolean }> =>
    req(`/szakmester/jobs/${id}`, { method: "DELETE" }),
  approveJob: (id: number): Promise<AdminJob> =>
    req(`/szakmester/jobs/${id}/approve`, { method: "POST" }),
  rejectJob: (id: number): Promise<AdminJob> =>
    req(`/szakmester/jobs/${id}/reject`, { method: "POST" }),
};

export interface Moderator {
  id: number; username: string; name: string;
  permissions: string[]; active: boolean; createdAt: string;
}
export interface Store {
  id: number; name: string; county: string; city: string; address: string;
  phone?: string; email?: string; website?: string; description: string;
  rating?: string; hours?: string; image?: string;
}
export interface Banner {
  id: string; type: "leaderboard" | "rectangle"; image: string;
  link?: string; alt?: string; active: boolean; createdAt: string; expiresAt: string | null;
}
export interface Recipe {
  id: number; title: string; slug: string; description: string; metaDescription: string;
  category: string; difficulty: string; time: string; servings: number; image: string;
  hasVideo: boolean; keywords: string[];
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
export const RECIPE_CATEGORIES = ["Klasszikus Fagylalt"] as const;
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
