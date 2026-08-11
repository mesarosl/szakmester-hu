const BASE = "/api/admin";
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

export const api = {
  login: async (password: string, username?: string, role?: string) => {
    const body: Record<string, string> = { password };
    if (role) body.role = role;
    if (username) body.username = username;
    const result = await req<{ ok: boolean; role?: string; name?: string; permissions?: string[] }>("/login", { method: "POST", body: JSON.stringify(body) });
    if (!username) tokenStore.set(password); // only store for admin Bearer fallback
    return result;
  },
  logout: async () => {
    const result = await req<{ ok: boolean }>("/logout", { method: "POST" });
    tokenStore.clear();
    return result;
  },
  me: () => req<{ authenticated: boolean; role?: string; name?: string; permissions?: string[] }>("/me"),

  getModerators: () => req<Moderator[]>("/moderators"),
  createModerator: (data: { username: string; name: string; password: string; permissions: string[] }) =>
    req<Moderator>("/moderators", { method: "POST", body: JSON.stringify(data) }),
  updateModerator: (id: number, data: { name?: string; password?: string; permissions?: string[]; active?: boolean }) =>
    req<Moderator>(`/moderators/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteModerator: (id: number) =>
    req<{ ok: boolean }>(`/moderators/${id}`, { method: "DELETE" }),

  getStores: () => req<Store[]>("/stores"),
  createStore: (data: Omit<Store, "id">) =>
    req<Store>("/stores", { method: "POST", body: JSON.stringify(data) }),
  updateStore: (id: number, data: Partial<Store>) =>
    req<Store>(`/stores/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteStore: (id: number) =>
    req<{ ok: boolean }>(`/stores/${id}`, { method: "DELETE" }),
  uploadStoreImage: (id: number, file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    return upload(`/upload/store/${id}`, fd);
  },

  getBanners: () => req<Banner[]>("/banners"),
  createBanner: (file: File, type: "leaderboard" | "rectangle", link?: string, alt?: string, durationDays?: number) => {
    const fd = new FormData();
    fd.append("image", file);
    fd.append("type", type);
    if (link) fd.append("link", link);
    if (alt) fd.append("alt", alt);
    if (durationDays) fd.append("durationDays", String(durationDays));
    const res = fetch(`${BASE}/banners`, { method: "POST", credentials: "include", body: fd });
    return res.then((r) => r.json()) as Promise<Banner>;
  },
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

  getStats: () => req<{ stores: number; banners: number; recipes: number; newsletter: number }>("/stats"),

  getTips: () => req<Tip[]>("/szakmester-tips"),
  createTip: (data: Omit<Tip, "id" | "createdAt">) =>
    req<Tip>("/szakmester-tips", { method: "POST", body: JSON.stringify(data) }),
  updateTip: (id: number, data: Partial<Omit<Tip, "id" | "createdAt">>) =>
    req<Tip>(`/szakmester-tips/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTip: (id: number) =>
    req<{ ok: boolean }>(`/szakmester-tips/${id}`, { method: "DELETE" }),
  uploadTipImage: (id: number, file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    return upload(`/szakmester-tips/${id}/image`, fd);
  },
  seedTips: () =>
    req<{ seeded: boolean; count?: number; message?: string }>("/szakmester-tips/seed", { method: "POST" }),

  getMasters: () => req<AdminMaster[]>("/szakmester/masters"),
  updateMaster: (id: number, data: Partial<AdminMaster>) =>
    req<AdminMaster>(`/szakmester/masters/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteMaster: (id: number) =>
    req<{ ok: boolean }>(`/szakmester/masters/${id}`, { method: "DELETE" }),
  approveMaster: (id: number) =>
    req<AdminMaster>(`/szakmester/masters/${id}/approve`, { method: "POST" }),
  rejectMaster: (id: number) =>
    req<AdminMaster>(`/szakmester/masters/${id}/reject`, { method: "POST" }),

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

export interface Moderator {
  id: number;
  username: string;
  name: string;
  permissions: string[];
  active: boolean;
  createdAt: string;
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
  ingredients?: string[];
  steps?: string[];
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

export const TIP_CATEGORIES = [
  "Villanyszerelés", "Vízszerelés", "Festés-mázolás", "Kőműves munkák",
  "Ács-tetőfedés", "Autójavítás", "Kertészet", "Takarítás",
] as const;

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

export const RECIPE_CATEGORIES = [
  "Klasszikus Fagylalt","Gelato","Sorbet","Parfé","Granita",
  "Gyümölcs","Vegán","Cukormentes","Diétás","Keto","Cukorbeteg",
  "Protein","Gyerekeknek","Tölcséres","Sundae","Prémium","Alkoholos","Különleges",
] as const;

export { szApi } from "./szakmester-api";
export type { SzCategory, SzMaster, SzJob, SzUser, SzBanner, SzArticle, SzStats, SzSubscription, SzSuggestedCategory } from "./szakmester-api";

export const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
] as const;
