import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* ── Types ─────────────────────────────────────────────── */
export interface Master {
  id: number;
  name: string;
  category: string;
  city: string;
  county: string;
  zip_code: string | null;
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
  countryCode?: string;
  approved?: boolean;
  isApproved?: boolean;
  status?: string;
  rejected?: boolean;
  publicContactConsent?: boolean;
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
  countryCode?: string;
  approved?: boolean;
  isApproved?: boolean;
  status?: string;
  rejected?: boolean;
  publicContactConsent?: boolean;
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

function isExplicitlyApproved(record: {
  approved?: unknown;
  isApproved?: unknown;
  status?: unknown;
  rejected?: unknown;
}): boolean {
  return (record.approved === true || record.isApproved === true || record.status === "approved") &&
    record.rejected !== true;
}

function publicJobRecord(record: Job, countryCode: "DE" | "AT"): Job {
  return {
    ...record,
    countryCode,
    ...(record.publicContactConsent === true ? {} : { phone: "", email: "" }),
  };
}

async function fetchCountryRecords<T>(
  country: "DE" | "AT",
  filename: string,
): Promise<T[]> {
  const response = await fetch(`${BASE}data-${country.toLowerCase()}/${filename}`);
  if (!response.ok) {
    throw new Error(`Could not load public ${country} records (${response.status}).`);
  }
  const records: unknown = await response.json();
  if (!Array.isArray(records)) {
    throw new Error(`The public ${country} records file is invalid.`);
  }
  return records as T[];
}

async function fetchMasters(): Promise<Master[]> {
  if (mastersCache) return mastersCache;
  const res = await fetch(`${BASE}data/masters.json`);
  mastersCache = await res.json();
  return mastersCache!;
}

async function fetchJobSeekers(): Promise<JobSeeker[]> {
  if (jobSeekersCache) return jobSeekersCache;
  const [de, at] = await Promise.all([
    fetchCountryRecords<JobSeeker>("DE", "jobs.json"),
    fetchCountryRecords<JobSeeker>("AT", "jobs.json"),
  ]);
  jobSeekersCache = [
    ...de.map((record) => ({ ...record, countryCode: "DE" })),
    ...at.map((record) => ({ ...record, countryCode: "AT" })),
  ].filter(isExplicitlyApproved);
  return jobSeekersCache!;
}

async function fetchJobs(): Promise<Job[]> {
  if (jobsCache) return jobsCache;
  const [de, at] = await Promise.all([
    fetchCountryRecords<Job>("DE", "jobs-munkaborze.json"),
    fetchCountryRecords<Job>("AT", "jobs-munkaborze.json"),
  ]);
  jobsCache = [
    ...de.filter(isExplicitlyApproved).map((record) => publicJobRecord(record, "DE")),
    ...at.filter(isExplicitlyApproved).map((record) => publicJobRecord(record, "AT")),
  ];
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
        if (
          search &&
          !m.name.toLowerCase().includes(search.toLowerCase()) &&
          !m.category.toLowerCase().includes(search.toLowerCase()) &&
          !m.city.toLowerCase().includes(search.toLowerCase())
        )
          return false;
        if (city && m.city.toLowerCase() !== city.toLowerCase()) return false;
        if (category && m.category !== category) return false;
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

export function useGetMaster(id: number) {
  return useQuery({
    queryKey: ["master", id],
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
    queryFn: async () => {
      const all = await fetchMasters();
      return {
        masters: all.length,
        cities: new Set(all.map((m) => m.city)).size,
        categories: new Set(all.map((m) => m.category)).size,
      } as SzakmesterStats;
    },
  });
}

/* ── Jobs (Munkabörze) ─────────────────────────────────── */
export function useListJobs(params?: {
  category?: string;
  city?: string;
  county?: string;
}) {
  const { category, city, county } = params ?? {};
  return useQuery({
    queryKey: ["jobs", category, city, county],
    queryFn: async () => {
      const all = await fetchJobs();
      return all.filter((j) => {
        if (category && j.category !== category) return false;
        if (city && j.city !== city) return false;
        if (county && j.county !== county) return false;
        return true;
      });
    },
  });
}

export function useGetJob(
  id: number,
  options?: { query?: { queryKey?: readonly unknown[]; enabled?: boolean } },
) {
  const queryKey = options?.query?.queryKey ?? ["job", id];
  const requestPath = typeof queryKey[0] === "string" ? queryKey[0] : "";
  const countryParam = requestPath ? new URL(requestPath, window.location.origin).searchParams.get("country") : null;
  const country = countryParam === "AT" ? "AT" : countryParam === "DE" ? "DE" : "DE";
  return useQuery({
    queryKey,
    enabled: options?.query?.enabled ?? !!id,
    queryFn: async () => {
      const all = await fetchJobs();
      return all.find((j) =>
        j.id === id &&
        j.countryCode === country &&
        isExplicitlyApproved(j)
      ) ?? null;
    },
  });
}

export function useCreateJob(opts?: { onSuccess?: () => void }) {
  return useMutation({
    mutationFn: async (data: unknown) => {
      console.log("Static mode: job submit", data);
      return data;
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
          !j.specialty.toLowerCase().includes(search.toLowerCase())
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
    mutationFn: async (_data: unknown) => {
      throw new Error("Insurance inquiries are not supported without an API transport.");
    },
    onSuccess: opts?.onSuccess,
  });
}
