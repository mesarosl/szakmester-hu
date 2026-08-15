/**
 * fach-api.ts — Fachmeister admin API client
 * Data endpoints: /api/admin/szakmester/... with Bearer fachmeister2024
 * Auth endpoints: /api/admin/fachmeister/...
 */
const DATA_BASE = "/api/admin/szakmester";
const AUTH_BASE = "/api/admin/fachmeister";
const FACH_TOKEN = "fachmeister2024";

function authHeaders(): Record<string, string> {
  return { Authorization: `Bearer ${FACH_TOKEN}` };
}

async function req<T>(base: string, path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${base}${path}`, {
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

async function upload(path: string, formData: FormData): Promise<unknown> {
  const res = await fetch(`${DATA_BASE}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { ...authHeaders() },
    body: formData,
  });
  if (!res.ok) throw new Error(res.statusText);
  return res.json();
}

export type FachCountry = "at" | "de" | "both";

export interface SzSuggestedCategory {
  id: number;
  name: string;
  group: string;
  icon: string;
  suggestedByEmail: string | null;
  suggestedByName: string | null;
  status: string;
  adminNotes: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface SzCategoryPage {
  id: number;
  slug: string;
  name: string;
  groupLabel: string;
  shortDescription: string;
  description: string;
  servicesOffered: string;
  avgPrice: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  updatedAt: string;
}

export interface FachModerator {
  id: number;
  username: string;
  name: string;
  country: FachCountry;
  permissions: string[];
  active: boolean;
  createdAt: string;
}

export interface SzCategory {
  id: number; name: string; slug: string; icon: string;
  group: string; isActive: boolean; sortOrder: number; createdAt: string;
}
export interface SzMaster {
  id: number; name: string; category: string; city: string; county: string;
  phone: string | null; email: string | null; description: string; image: string | null;
  views: number; likes: number; packageDays: number; packageStart: string | null;
  packageEnd: string | null; zipCode: string | null; facebook: string | null;
  instagram: string | null; tiktok: string | null; youtube: string | null;
  website: string | null; whatsapp: string | null; viber: string | null;
  isApproved: boolean; highlightColor: string | null; createdAt: string;
}
export interface SzJob {
  id: number; title: string; description: string; category: string; city: string;
  county: string; zipCode: string | null; startDate: string; deadline: string;
  posterName: string; phone: string | null; email: string | null;
  whatsappPhone: string | null; viberPhone: string | null; facebook: string | null;
  instagram: string | null; tiktok: string | null; linkedin: string | null;
  youtube: string | null; images: string[]; isPublic: boolean;
  approvedAt: string | null; approvedBy: string | null; rejectedAt: string | null;
  rejectionReasons: string[] | null; deletedAt: string | null; createdAt: string;
}
export interface SzUser {
  id: number; email: string; role: string; firstName: string; lastName: string;
  phone: string | null; companyName: string | null; county: string | null;
  city: string | null; isVerified: boolean; isActive: boolean; createdAt: string;
}
export interface SzBanner {
  id: number; type: string; placement: string; image: string;
  link: string | null; alt: string | null; isActive: boolean;
  expiresAt: string | null; createdAt: string;
}
export interface SzArticle {
  id: number; title: string; slug: string; content: string;
  excerpt: string | null; image: string | null; category: string;
  isPublished: boolean; publishedAt: string | null; createdAt: string; updatedAt: string;
}
export interface SzStats {
  masters: number; jobs: number; pendingJobs: number;
  users: number; categories: number; seekers: number;
}
export interface SzSubscription {
  id: number; userId: number; packageDays: number; startDate: string;
  endDate: string; isPaid: boolean; paidAt: string | null; amountHuf: number | null;
  notes: string | null; createdAt: string; userEmail: string | null;
  userName: string | null; companyName: string | null;
}
export interface SzJobSeeker {
  id: number; name: string; county: string; city: string; birthYear: number;
  specialty: string; workHistory: string; workType: string | null;
  phone: string | null; email: string | null; whatsapp: string | null;
  viber: string | null; contactPreference: string | null; bio: string | null;
  availableFrom: string | null; availableTo: string | null;
  likes: number; isApproved: boolean; createdAt: string;
}

export const fachApi = {
  // ── Moderátor auth ──────────────────────────────────────────────────────────
  loginModerator: (username: string, password: string) =>
    req<{ ok: boolean; role: "moderator"; country: FachCountry; name: string; permissions: string[] }>(
      AUTH_BASE, "/login", { method: "POST", body: JSON.stringify({ username, password }) }
    ),
  getModerators: () => req<FachModerator[]>(AUTH_BASE, "/moderators"),
  createModerator: (data: { username: string; name: string; password: string; country: FachCountry; permissions: string[] }) =>
    req<FachModerator>(AUTH_BASE, "/moderators", { method: "POST", body: JSON.stringify(data) }),
  updateModerator: (id: number, data: { name?: string; password?: string; country?: FachCountry; permissions?: string[]; active?: boolean }) =>
    req<FachModerator>(AUTH_BASE, `/moderators/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteModerator: (id: number) =>
    req<{ ok: boolean }>(AUTH_BASE, `/moderators/${id}`, { method: "DELETE" }),

  // ── Data endpoints (Bearer fachmeister2024) ─────────────────────────────────
  getStats: () => req<SzStats>(DATA_BASE, "/stats"),

  getCategories: () => req<SzCategory[]>(DATA_BASE, "/categories"),
  createCategory: (data: { name: string; slug: string; icon: string; group: string; sortOrder?: number }) =>
    req<SzCategory>(DATA_BASE, "/categories", { method: "POST", body: JSON.stringify(data) }),
  updateCategory: (id: number, data: Partial<SzCategory>) =>
    req<SzCategory>(DATA_BASE, `/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCategory: (id: number) =>
    req<{ ok: boolean }>(DATA_BASE, `/categories/${id}`, { method: "DELETE" }),

  getMasters: () => req<SzMaster[]>(DATA_BASE, "/masters"),
  approveMaster: (id: number) => req<SzMaster>(DATA_BASE, `/masters/${id}/approve`, { method: "POST" }),
  updateMaster: (id: number, data: Partial<SzMaster>) =>
    req<SzMaster>(DATA_BASE, `/masters/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteMaster: (id: number) => req<{ ok: boolean }>(DATA_BASE, `/masters/${id}`, { method: "DELETE" }),
  setMasterHighlight: (id: number, color: string | null) =>
    req<SzMaster>(DATA_BASE, `/masters/${id}/highlight`, { method: "POST", body: JSON.stringify({ color }) }),

  getJobs: () => req<SzJob[]>(DATA_BASE, "/jobs"),
  approveJob: (id: number) => req<SzJob>(DATA_BASE, `/jobs/${id}/approve`, { method: "POST" }),
  rejectJob: (id: number, reasons: string[]) =>
    req<SzJob>(DATA_BASE, `/jobs/${id}/reject`, { method: "POST", body: JSON.stringify({ reasons }) }),
  updateJob: (id: number, data: Partial<SzJob>) =>
    req<SzJob>(DATA_BASE, `/jobs/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  getUsers: () => req<SzUser[]>(DATA_BASE, "/users"),
  updateUser: (id: number, data: { isActive?: boolean; isVerified?: boolean; role?: string }) =>
    req<SzUser>(DATA_BASE, `/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  getBanners: () => req<SzBanner[]>(DATA_BASE, "/banners"),
  createBanner: (file: File, opts: { type?: string; placement?: string; link?: string; alt?: string; durationDays?: number }) => {
    const fd = new FormData();
    fd.append("image", file);
    if (opts.type) fd.append("type", opts.type);
    if (opts.placement) fd.append("placement", opts.placement);
    if (opts.link) fd.append("link", opts.link);
    if (opts.alt) fd.append("alt", opts.alt);
    if (opts.durationDays) fd.append("durationDays", String(opts.durationDays));
    return upload("/banners", fd) as Promise<SzBanner>;
  },
  updateBanner: (id: number, data: { isActive?: boolean; link?: string; alt?: string }) =>
    req<SzBanner>(DATA_BASE, `/banners/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteBanner: (id: number) => req<{ ok: boolean }>(DATA_BASE, `/banners/${id}`, { method: "DELETE" }),

  getArticles: () => req<SzArticle[]>(DATA_BASE, "/articles"),
  createArticle: (data: { title: string; slug: string; content: string; excerpt?: string; image?: string; category?: string; isPublished?: boolean }) =>
    req<SzArticle>(DATA_BASE, "/articles", { method: "POST", body: JSON.stringify(data) }),
  updateArticle: (id: number, data: Partial<SzArticle>) =>
    req<SzArticle>(DATA_BASE, `/articles/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteArticle: (id: number) => req<{ ok: boolean }>(DATA_BASE, `/articles/${id}`, { method: "DELETE" }),

  getSubscriptions: () => req<SzSubscription[]>(DATA_BASE, "/subscriptions"),
  markSubscriptionPaid: (id: number, data: { amountHuf?: number; notes?: string }) =>
    req<SzSubscription>(DATA_BASE, `/subscriptions/${id}/mark-paid`, { method: "POST", body: JSON.stringify(data) }),

  getSeekers: () => req<SzJobSeeker[]>(DATA_BASE, "/job-seekers"),
  approveSeeker: (id: number) => req<SzJobSeeker>(DATA_BASE, `/job-seekers/${id}/approve`, { method: "POST" }),
  updateSeeker: (id: number, data: Partial<SzJobSeeker>) =>
    req<SzJobSeeker>(DATA_BASE, `/job-seekers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteSeeker: (id: number) => req<{ ok: boolean }>(DATA_BASE, `/job-seekers/${id}`, { method: "DELETE" }),

  uploadMasterImage: (id: number, file: File) => {
    const fd = new FormData(); fd.append("image", file);
    return upload(`/masters/${id}/upload-image`, fd) as Promise<{ url: string; master: SzMaster }>;
  },
  uploadJobImages: (id: number, files: File[]) => {
    const fd = new FormData(); files.forEach(f => fd.append("images", f));
    return upload(`/jobs/${id}/upload-images`, fd) as Promise<{ urls: string[]; job: SzJob }>;
  },

  // ── Suggested Categories ────────────────────────────────────────────────────
  getSuggestedCategories: () => req<SzSuggestedCategory[]>(DATA_BASE, "/suggested-categories"),
  approveSuggestedCategory: (id: number, opts: { icon?: string; group?: string; adminNotes?: string }) =>
    req<{ ok: boolean }>(DATA_BASE, `/suggested-categories/${id}/approve`, { method: "POST", body: JSON.stringify(opts) }),
  rejectSuggestedCategory: (id: number, adminNotes?: string) =>
    req<{ ok: boolean }>(DATA_BASE, `/suggested-categories/${id}/reject`, { method: "POST", body: JSON.stringify({ adminNotes }) }),
  deleteSuggestedCategory: (id: number) =>
    req<{ ok: boolean }>(DATA_BASE, `/suggested-categories/${id}`, { method: "DELETE" }),

  // ── Category Pages ──────────────────────────────────────────────────────────
  getCategoryPages: () => req<SzCategoryPage[]>(DATA_BASE, "/category-pages"),
  createCategoryPage: (data: Omit<SzCategoryPage, "id" | "updatedAt">) =>
    req<SzCategoryPage>(DATA_BASE, "/category-pages", { method: "POST", body: JSON.stringify(data) }),
  updateCategoryPage: (id: number, data: Omit<SzCategoryPage, "id" | "updatedAt">) =>
    req<SzCategoryPage>(DATA_BASE, `/category-pages/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCategoryPage: (id: number) =>
    req<{ ok: boolean }>(DATA_BASE, `/category-pages/${id}`, { method: "DELETE" }),
};
