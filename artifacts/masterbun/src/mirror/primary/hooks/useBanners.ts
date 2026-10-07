import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocation } from "wouter";
import referenceBanners from "@/mirror/primary/data/banners-reference.ro.json";

export type BannerSlotName = "top" | "middle" | "bottom" | "floating" | "inline" | "house";
export interface PublicBanner {
  id: string | number;
  name: string;
  page: string;
  slot: BannerSlotName;
  placement: string;
  title: string;
  body: string;
  imageUrl: string;
  videoUrl: string;
  mediaType: "image" | "video";
  altText: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  contactEmail: string;
  linkUrl: string;
  startsAt: string;
  expiresAt: string;
}

type BannerState = { banners: PublicBanner[]; loading: boolean; error: string | null };
let state: BannerState = { banners: [], loading: true, error: null };
const listeners = new Set<() => void>();
let pending: Promise<void> | null = null;
let interval: ReturnType<typeof setInterval> | null = null;
const endpoint = `${import.meta.env.BASE_URL}api/banners.php`;
const slots = new Set<BannerSlotName>(["top", "middle", "bottom", "floating", "inline", "house"]);
const text = (value: unknown) => typeof value === "string" ? value : "";

function publish(next: BannerState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function parseBanners(value: unknown): PublicBanner[] {
  if (!Array.isArray(value)) throw new Error("A banner API válasza nem lista.");
  return value.flatMap((entry): PublicBanner[] => {
    if (!entry || typeof entry !== "object") return [];
    const row = entry as Record<string, unknown>;
    if ((typeof row.id !== "string" && typeof row.id !== "number") || !slots.has(row.slot as BannerSlotName)) return [];
    return [{
      id: row.id, name: text(row.name), page: text(row.page) || "*",
      slot: row.slot as BannerSlotName, placement: text(row.placement).toLowerCase(),
       title: text(row.title), body: text(row.body), imageUrl: text(row.imageUrl),
       videoUrl: text(row.videoUrl), mediaType: row.mediaType === "video" ? "video" : "image",
      altText: text(row.altText), metaTitle: text(row.metaTitle),
      metaDescription: text(row.metaDescription), metaKeywords: text(row.metaKeywords),
       contactEmail: text(row.contactEmail), linkUrl: text(row.linkUrl), startsAt: text(row.startsAt), expiresAt: text(row.expiresAt),
    }];
  }).filter((banner) =>
    (!banner.startsAt || (Number.isFinite(Date.parse(banner.startsAt)) && Date.parse(banner.startsAt) <= Date.now()))
    && (!banner.expiresAt || (Number.isFinite(Date.parse(banner.expiresAt)) && Date.parse(banner.expiresAt) > Date.now())));
}

export function refreshBanners(): Promise<void> {
  if (pending) return pending;
  pending = (async () => {
    try {
      const response = await fetch(endpoint, { cache: "no-store", credentials: "same-origin" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const banners=parseBanners(await response.json());
      // Public source content is a translated read-only fallback, never written
      // over Romanian admin-managed banners.
      publish({ banners: banners.length?banners:parseBanners(referenceBanners), loading: false, error: null });
    } catch (error) {
      publish({
        banners: parseBanners(referenceBanners), loading: false, error: null,
      });
    }
  })().finally(() => { pending = null; });
  return pending;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    void refreshBanners();
    interval = setInterval(() => { void refreshBanners(); }, 30_000);
    window.addEventListener("focus", refreshOnFocus);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      if (interval) clearInterval(interval);
      interval = null;
      window.removeEventListener("focus", refreshOnFocus);
    }
  };
}
function refreshOnFocus() { void refreshBanners(); }
function snapshot() { return state; }

/** The shared inventory updates on navigation, focus and every 30 seconds while mounted. */
export function useBanners(): BannerState {
  const [location] = useLocation();
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  useEffect(() => { void refreshBanners(); }, [location, hash]);
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function currentBannerRoute(): string {
  const hash = window.location.hash;
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  let path = hash.startsWith("#/") ? hash.slice(1).split(/[?#]/)[0] : window.location.pathname;
  if (base && path.startsWith(`${base}/`)) path = path.slice(base.length);
  else if (base && path === base) path = "/";
  try { path = decodeURIComponent(path); } catch { /* Keep the literal URL if malformed. */ }
  return (path.replace(/\/+$/, "") || "/").normalize("NFC");
}

export function bannerMatchesPage(page: string, route: string): boolean {
  if (page === "*") return true;
  const clean = page.replace(/^#/, "").replace(/\/+$/, "") || "/";
  if (clean.endsWith("/*")) {
    const prefix = clean.slice(0, -2);
    return route === prefix || route.startsWith(`${prefix}/`);
  }
  return clean.normalize("NFC") === route;
}