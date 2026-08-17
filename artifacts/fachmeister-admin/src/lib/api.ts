/**
 * api.ts — fachmeister-admin
 * Azonos interface mint artifacts/admin-panel/src/lib/api.ts,
 * de fachmeister2024 jelszóval (client-side check, Bearer token).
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
  expiresAt: string | null;
}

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
}

export interface Tip {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  imageUrl: string | null;
  featured: boolean;
  createdAt: string;
}

export interface AdminMaster {
  id: number;
  name: string;
  category: string;
  city: string;
  county: string;
  phone: string | null;
  email: string | null;
  description: string;
  image: string | null;
  views: number;
  packageDays: number;
  packageStart: string | null;
  packageEnd: string | null;
  approved: boolean;
  createdAt: string;
}

export interface AdminJob {
  id: number;
  title: string;
  description: string;
  category: string;
  city: string;
  county: string;
  startDate: string;
  deadline: string;
  posterName: string;
  phone: string | null;
  email: string | null;
  images: string[];
  isPublic: boolean;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  name: string | null;
  subscribedAt: string;
}

export interface Moderator {
  id: number;
  username: string;
  name: string;
  permissions: string[];
  active: boolean;
  createdAt: string;
}

export const api = {
  // ── Auth: client-side check, Bearer token storage ───────────────────────────
  login: async (password: string, username?: string, role?: string) => {
    if (role === "moderator" && username) {
      // moderator login → server-side check against fachmeister-admin-auth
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
      const data = await res.json() as { name: string; permissions: string[] };
      // Store username as token hint (not used for Bearer, moderators use session-less flow)
      return { ok: true, role: "moderator" as const, name: data.name, permissions: data.permissions };
    }
    // Főadmin: client-side check, store password as Bearer token
    if (password !== FACH_ADMIN_PW) {
      throw new Error("Hibás jelszó.");
    }
    tokenStore.set(password);
    return { ok: true, role: "admin" as const, name: "Főadmin", permissions: ["all"] };
  },

  logout: async () => {
    tokenStore.clear();
    return { ok: true };
  },

  me: async () => {
    const token = tokenStore.get();
    if (token === FACH_ADMIN_PW) {
      return { authenticated: true, role: "admin" as const, name: "Főadmin", permissions: ["all"] };
    }
    // Verify against server (if session exists)
    return req<{ authenticated: boolean; role?: string; name?: string; permissions?: string[] }>("/me");
  },

  // ── Moderátorok ──────────────────────────────────────────────────────────────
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

  // ── Stores / Banners / Recipes (fagyi oldal — megtartva kompatibilitáshoz) ──
  getStats: () => req<{ stores: number; banners: number; recipes: number; newsletter: number }>("/stats"),
  getStores: () => req<Store[]>("/stores"),
  createStore: (data: Omit<Store, "id">) =>
    req<Store>("/stores", { method: "POST", body: JSON.stringify(data) }),
  updateStore: (id: number, data: Partial<Store>) =>
    req<Store>(`/stores/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteStore: (id: number) =>
    req<{ ok: boolean }>(`/stores/${id}`, { method: "DELETE" }),
  uploadStoreImage: (id: number, file: File) => {
    const fd = new FormData(); fd.append("image", file);
    return upload(`/upload/store/${id}`, fd);
  },
  getBanners: () => req<Banner[]>("/banners"),
  createBanner: (fd: FormData) => upload("/banners", fd) as unknown as Promise<Banner>,
  updateBanner: (id: string, data: Partial<Banner>) =>
    req<Banner>(`/banners/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteBanner: (id: string) =>
    req<{ ok: boolean }>(`/banners/${id}`, { method: "DELETE" }),
  getRecipes: () => req<Recipe[]>("/recipes"),
  createRecipe: (data: Omit<Recipe, "id">) =>
    req<Recipe>("/recipes", { method: "POST", body: JSON.stringify(data) }),
  updateRecipe: (id: number, data: Partial<Recipe>) =>
    req<Recipe>(`/recipes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteRecipe: (id: number) =>
    req<{ ok: boolean }>(`/recipes/${id}`, { method: "DELETE" }),
  getNewsletterSubscribers: () => req<NewsletterSubscriber[]>("/newsletter"),

  // ── Tippek ────────────────────────────────────────────────────────────────────
  getTips: () => req<Tip[]>("/szakmester-tips"),
  createTip: (data: Omit<Tip, "id" | "createdAt">) =>
    req<Tip>("/szakmester-tips", { method: "POST", body: JSON.stringify(data) }),
  updateTip: (id: number, data: Partial<Omit<Tip, "id" | "createdAt">>) =>
    req<Tip>(`/szakmester-tips/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTip: (id: number) =>
    req<{ ok: boolean }>(`/szakmester-tips/${id}`, { method: "DELETE" }),
  uploadTipImage: (id: number, file: File) => {
    const fd = new FormData(); fd.append("image", file);
    return upload(`/szakmester-tips/${id}/image`, fd);
  },
  seedTips: () => req<{ seeded: boolean; count?: number; message?: string }>("/szakmester-tips/seed", { method: "POST" }),

  // ── Mesterek ─────────────────────────────────────────────────────────────────
  getMasters: () => req<AdminMaster[]>("/szakmester/masters"),
  updateMaster: (id: number, data: Partial<AdminMaster>) =>
    req<AdminMaster>(`/szakmester/masters/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteMaster: (id: number) =>
    req<{ ok: boolean }>(`/szakmester/masters/${id}`, { method: "DELETE" }),
  approveMaster: (id: number) =>
    req<AdminMaster>(`/szakmester/masters/${id}/approve`, { method: "POST" }),
  rejectMaster: (id: number) =>
    req<AdminMaster>(`/szakmester/masters/${id}/reject`, { method: "POST" }),

  // ── Hirdetések ────────────────────────────────────────────────────────────────
  getAdminJobs: () => req<AdminJob[]>("/szakmester/jobs"),
  updateJob: (id: number, data: Partial<AdminJob>) =>
    req<AdminJob>(`/szakmester/jobs/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteJob: (id: number) =>
    req<{ ok: boolean }>(`/szakmester/jobs/${id}`, { method: "DELETE" }),
  approveJob: (id: number) =>
    req<AdminJob>(`/szakmester/jobs/${id}/approve`, { method: "POST" }),
  rejectJob: (id: number) =>
    req<AdminJob>(`/szakmester/jobs/${id}/reject`, { method: "POST" }),
};

export const TIP_CATEGORIES = [
  "Villanyszerelés", "Vízszerelés", "Festés-mázolás", "Kőműves munkák",
  "Ács-tetőfedés", "Autójavítás", "Kertészet", "Takarítás",
] as const;

export const RECIPE_CATEGORIES = ["Klasszikus Fagylalt"] as const;

export const COUNTIES = [
  "Budapest", "Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves",
  "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy",
  "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala",
] as const;

export { szApi } from "./szakmester-api";
export type {
  SzCategory, SzMaster, SzJob, SzUser, SzBanner, SzArticle,
  SzStats, SzSubscription, SzSuggestedCategory, SzJobSeeker, SzCategoryPage,
} from "./szakmester-api";
