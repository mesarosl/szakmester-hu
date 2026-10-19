import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { matchesMasterSearch } from "./masterSearch";

/* ── Types ─────────────────────────────────────────────── */
export interface Master {
  id: number;
  name: string;
  category: string;
  categorySlugs?: string[];
  subcategories?: Array<{ parentSlug: string; slug: string; name: string; keywords?: string }>;
  city: string;
  county: string;
  zip_code: string | null;
  zipCode?: string | null;
  publicStreet?: string | null;
  phone: string;
  email: string;
  description: string;
  views: number;
  rating: string;
}

export interface JobSeeker {
  id: number;
  name: string;
  county: string;
  city: string;
  birth_year: number;
  specialty: string;
  work_history: string;
  phone: string;
  email: string;
  categorySlugs?: string[];
  subcategories?: Array<{ parentSlug: string; slug: string; name?: string; keywords?: string }>;
  experienceDescription?: string;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  category: string;
  city: string;
  county: string;
  start_date: string;
  deadline: string;
  poster_name: string;
  phone: string;
  email: string;
  images: string[];
  subcategories?: Array<{ parentSlug: string; slug: string; name?: string; keywords?: string }>;
  workConstraints?: string;
}

export interface SzakmesterStats {
  masters: number;
  cities: number;
  categories: number;
}

/* ── Data fetchers ─────────────────────────────────────── */
const BASE = (() => {
  let b = import.meta.env.BASE_URL ?? "/";
  if (!b.endsWith("/")) b += "/";
  return b;
})();

let mastersCache: Master[] | null = null;
let jobSeekersCache: JobSeeker[] | null = null;
let jobsCache: Job[] | null = null;

async function fetchMasters(): Promise<Master[]> {
  if (mastersCache) return mastersCache;
  const res = await fetch(`${BASE}data/masters.json`);
  mastersCache = await res.json();
  return mastersCache!;
}

async function fetchJobSeekers(): Promise<JobSeeker[]> {
  if (jobSeekersCache) return jobSeekersCache;
  const res = await fetch(`${BASE}data/jobs.json`);
  jobSeekersCache = await res.json();
  return jobSeekersCache!;
}

async function fetchJobs(): Promise<Job[]> {
  if (jobsCache) return jobsCache;
  const res = await fetch(`${BASE}data/jobs-munkaborze.json`);
  jobsCache = await res.json();
  return jobsCache!;
}

/* ── Masters ───────────────────────────────────────────── */
export function useListMasters(params?: {
  search?: string;
  city?: string;
  category?: string;
}) {
  const { search, city, category } = params ?? {};
  return useQuery({
    queryKey: ["masters", search, city, category],
    queryFn: async () => {
      const all = await fetchMasters();
      return all.filter((m) => {
        const parents = m.categorySlugs?.length ? m.categorySlugs : [m.category];
        const searchable = [
          m.name, ...parents, m.city, m.description,
          ...(m.subcategories ?? []).flatMap((child) => [child.name, child.slug, child.keywords ?? ""]),
        ];
        if (search && !matchesMasterSearch(search, searchable)) return false;
        if (city && m.city.toLowerCase() !== city.toLowerCase()) return false;
        if (category && !parents.includes(category)) return false;
        return true;
      });
    },
  });
}

export function useListTopMasters() {
  return useQuery({
    queryKey: ["top-masters"],
    queryFn: async () => {
      const all = await fetchMasters();
      return all
        .sort((a, b) => b.views - a.views)
        .slice(0, 6);
    },
  });
}

export function getGetMasterQueryKey(id: number) {
  return ["master", id] as const;
}

export function useGetMaster(id: number) {
  return useQuery({
    queryKey: getGetMasterQueryKey(id),
    queryFn: async () => {
      const all = await fetchMasters();
      return all.find((m) => m.id === id) ?? null;
    },
  });
}

export function useRecordMasterView() {
  return useMutation({
    mutationFn: async (_id: number) => { /* static: no-op */ },
  });
}

export function useListCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const all = await fetchMasters();
      const cats = [...new Set(all.map((m) => m.category))];
      return cats.map((c) => ({
        name: c,
        count: all.filter((m) => m.category === c).length,
      }));
    },
  });
}

/* ── Stats ─────────────────────────────────────────────── */
export function useGetSzakmesterStats() {
  return useQuery({
    queryKey: ["stats"],
    staleTime: 0,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const response = await fetch(`${BASE}data/stats.json`, { cache: "no-store" });
      if (!response.ok) throw new Error("A statisztika jelenleg nem érhető el.");
      const current = await response.json();
      if (!Number.isSafeInteger(current.categories) || current.categories < 0) throw new Error("Hibás kategóriaösszesítés.");
      return {
        ...current,
        totalMasters: current.masters,
        totalJobs: current.jobs,
        totalCategories: current.categories,
        totalCities: current.cities,
      } as SzakmesterStats;
    },
  });
}

/* ── Jobs (Munkabörze) ─────────────────────────────────── */
export function useListJobs(params?: {
  category?: string;
  city?: string;
  county?: string;
  subcategory?: string;
  search?: string;
}) {
  const { category, city, county, subcategory, search } = params ?? {};
  return useQuery({
    queryKey: ["jobs", category, city, county, subcategory, search],
    queryFn: async () => {
      const all = await fetchJobs();
      return all.filter((j) => {
        if (category && j.category !== category) return false;
        if (city && j.city !== city) return false;
        if (county && j.county !== county) return false;
        if (subcategory && !(j.subcategories ?? []).some((child) => child.slug === subcategory && (!category || child.parentSlug === category))) return false;
        if (search && !matchesMasterSearch(search, [
          j.title, j.description, j.category, j.city, j.county, j.workConstraints ?? "",
          ...(j.subcategories ?? []).flatMap((child) => [child.name ?? "", child.slug, child.keywords ?? ""]),
        ])) return false;
        return true;
      });
    },
  });
}

export function useGetJob(id: number) {
  return useQuery({
    queryKey: ["job", id],
    queryFn: async () => {
      const all = await fetchJobs();
      return all.find((j) => j.id === id) ?? null;
    },
  });
}

export function useCreateJob(opts?: { onSuccess?: () => void }) {
  return useMutation({
    mutationFn: async (input: unknown) => {
      const wrapped = input as { data?: unknown } | null;
      const payload = wrapped && typeof wrapped === "object" && "data" in wrapped
        ? wrapped.data
        : input;
      let response: Response;
      try {
        response = await fetch(`${BASE}php/submit.php?type=job`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {
        throw new Error("A munkahirdetést nem sikerült elküldeni. Ellenőrizze az internetkapcsolatot, majd próbálja újra.");
      }

      let result: { ok?: boolean; error?: string };
      try {
        result = await response.json();
      } catch {
        result = {};
      }
      if (!response.ok || result.ok !== true) {
        throw new Error(
          result.error || `A munkahirdetés mentése sikertelen (HTTP ${response.status}). Próbálja újra később.`
        );
      }
      return result;
    },
    onSuccess: opts?.onSuccess,
  });
}

/* ── Job Seekers (Munkát keresők) ──────────────────────── */
export function getListJobSeekersQueryKey(params?: object) {
  return ["job-seekers", params];
}

export function useListJobSeekers(params?: {
  county?: string;
  specialty?: string;
  search?: string;
}) {
  const { county, specialty, search } = params ?? {};
  return useQuery({
    queryKey: getListJobSeekersQueryKey(params),
    queryFn: async () => {
      const all = await fetchJobSeekers();
      return all.filter((j) => {
        if (county && j.county !== county) return false;
        if (specialty && j.specialty !== specialty) return false;
        if (
          search &&
          !j.name.toLowerCase().includes(search.toLowerCase()) &&
          !j.specialty.toLowerCase().includes(search.toLowerCase()) &&
          !(j.experienceDescription ?? "").toLowerCase().includes(search.toLowerCase()) &&
          !(j.subcategories ?? []).some((child) => `${child.name ?? ""} ${child.slug} ${child.keywords ?? ""}`.toLowerCase().includes(search.toLowerCase()))
        )
          return false;
        return true;
      });
    },
  });
}

export function useCreateJobSeeker(opts?: { onSuccess?: () => void }) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      console.log("Static mode: jobseeker submit", data);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["job-seekers"] });
      opts?.onSuccess?.();
    },
  });
}

/* ── Insurance Lead ────────────────────────────────────── */
export function useCreateInsuranceLead(opts?: { onSuccess?: () => void }) {
  return useMutation({
    mutationFn: async (data: unknown) => {
      console.log("Static mode: insurance lead", data);
      return data;
    },
    onSuccess: opts?.onSuccess,
  });
}
