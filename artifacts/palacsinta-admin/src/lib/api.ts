const BASE = "/palacsinta-api/admin";

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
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
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error ?? res.statusText);
  }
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

export interface Moderator {
  id: number;
  username: string;
  name: string;
  permissions: string[];
  active: boolean;
  createdAt: string;
}

export const api = {
  login: (password: string, username?: string, role?: string) => {
    const body: Record<string, string> = { password };
    if (role) body.role = role;
    if (username) body.username = username;
    return req<{ ok: boolean; role?: "admin" | "moderator"; name?: string; permissions?: string[] }>("/login", { method: "POST", body: JSON.stringify(body) });
  },
  logout: () => req<{ ok: boolean }>("/logout", { method: "POST" }),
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
  createBanner: (file: File, type: "leaderboard" | "rectangle", link?: string, alt?: string) => {
    const fd = new FormData();
    fd.append("image", file);
    fd.append("type", type);
    if (link) fd.append("link", link);
    if (alt) fd.append("alt", alt);
    return upload("/banners", fd) as unknown as Promise<Banner>; // The backend actually returns Banner
  },
  updateBanner: (id: string, data: Partial<Banner>) =>
    req<Banner>(`/banners/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteBanner: (id: string) =>
    req<{ ok: boolean }>(`/banners/${id}`, { method: "DELETE" }),

  getRecipes: () => req<Recipe[]>("/recipes"),
  uploadRecipeImage: (id: number, file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    return upload(`/upload/recipe/${id}`, fd);
  },
  createRecipe: (data: Omit<Recipe, "id">) =>
    req<Recipe>("/recipes", { method: "POST", body: JSON.stringify(data) }),
  updateRecipe: (id: number, data: Partial<Recipe>) =>
    req<Recipe>(`/recipes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteRecipe: (id: number) =>
    req<{ ok: boolean }>(`/recipes/${id}`, { method: "DELETE" }),

  getNewsletterSubscribers: () => req<NewsletterSubscriber[]>("/newsletter"),
  getAdvertisingRequests: () => req<AdvertisingRequest[]>("/advertising-requests"),

  getStats: () => req<{ stores: number; banners: number; recipes: number; newsletter: number; advertisingRequests: number }>("/stats"),
};

export interface NewsletterSubscriber {
  id: number;
  email: string;
  subscribedAt: string;
}

export interface AdvertisingRequest {
  id: number;
  companyName: string;
  contactName: string;
  email: string;
  phone: string | null;
  adType: string;
  budget: string | null;
  message: string;
  receivedAt: string;
}

export const RECIPE_CATEGORIES = [
  "Klasszikus Palacsinta","Édes Palacsinta","Sós Palacsinta","Gourmet Palacsinta",
  "Vegán Palacsinta","Diétás Palacsinta","Gluténmentes","Proteines Palacsinta",
  "Gyerekeknek","Hortobágyi"
] as const;

export const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala"
] as const;