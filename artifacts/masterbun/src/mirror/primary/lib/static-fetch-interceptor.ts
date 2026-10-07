import { matchesMasterSearch } from "./masterSearch";
import { romanianCatalog } from "./romanian-catalog";
/**
 * Static Fetch Interceptor — Loopia statikus site számára
 *
 * GET kérések: statikus JSON fájlokból szolgál ki (DB-ből exportált adatok)
 * POST kérések (form beküldések): PHP szkriptbe irányítja (/php/submit.php)
 * Likes + view tracking: localStorage-ban tárolja (nincs szerver szükség)
 *
 * www.szakmester.hu így 100%-ban a Loopia szerveren működik —
 * nincs szükség a Replit API szerverre.
 */

type JsonRecord = Record<string, unknown>;

const _cache: Record<string, JsonRecord[]> = {};
const _browserFetch = window.fetch.bind(window);
const _originalFetch: typeof window.fetch = (input, init) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const target = typeof input === "string" && base && input.startsWith("/") &&
    !input.startsWith("//") && !input.startsWith(`${base}/`)
    ? base + input : input;
  const response = _browserFetch(target, init);
  const url = new URL(typeof target === "string" ? target : target instanceof URL ? target.href : target.url,
    window.location.href);
  if (url.origin === window.location.origin && url.pathname.endsWith("/php/subcategories.php") &&
      (init?.method ?? "GET").toUpperCase() === "GET") {
    return response.then(async result => {
      if (!result.ok) return result;
      const value: unknown = await result.clone().json();
      const localize = (row: JsonRecord) => {
        const local = romanianCatalog.children.find(child => child.id === String(row.id));
        return local ? {...row, name:local.name, shortDescription:local.shortDescription,
          description:local.description} : row;
      };
      const localized = Array.isArray(value) ? value.map(localize) :
        value && typeof value === "object" ? localize(value as JsonRecord) : value;
      return new Response(JSON.stringify(localized), {status:result.status,headers:result.headers});
    });
  }
  return response;
};

// Public response localization only: no hierarchy, filter or routing changes.
function _localizedCategoryPage(value: JsonRecord): JsonRecord {
  const local = romanianCatalog.parents.find(row => row.sourceSlug === value.slug);
  return local ? {...value, name:local.name, shortDescription:local.shortDescription,
    description:local.description,metaTitle:local.metaTitle,metaDescription:local.metaDescription,
    keywords:local.keywords,servicesOffered:local.servicesOffered,avgPrice:local.avgPrice} : value;
}

async function _loadJson(file: string): Promise<JsonRecord[]> {
  if (_cache[file]) return _cache[file];
  const res = await _originalFetch(file);
  const data = (await res.json()) as JsonRecord[];
  _cache[file] = Array.isArray(data) ? data : [data];
  return _cache[file];
}

function _str(v: unknown): string {
  return String(v ?? "").toLowerCase();
}

function _json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// ── Filters ────────────────────────────────────────────────────────────────

function _applyMasterFilters(data: JsonRecord[], params: URLSearchParams): JsonRecord[] {
  return data.filter((m) => {
    const parents = Array.isArray(m.categorySlugs) ? m.categorySlugs.filter((slug): slug is string => typeof slug === "string") : [_str(m.category)];
    const children = Array.isArray(m.subcategories)
      ? m.subcategories.filter((child): child is { parentSlug: string; slug: string; name: string; keywords?: string } =>
        !!child && typeof child === "object" && typeof child.parentSlug === "string" && typeof child.slug === "string" && typeof child.name === "string")
      : [];
    const search = params.get("search");
    if (search) {
      const searchable = [m.name, m.category, ...parents, m.city, m.description,
        ...children.flatMap(child => [child.name, child.slug, child.keywords ?? ""])];
      if (!matchesMasterSearch(search, searchable)) return false;
    }
    const city = params.get("city");
    if (city && _str(m.city) !== city.toLowerCase()) return false;
    const category = params.get("category");
    if (category && !parents.some(slug => _str(slug) === category.toLowerCase())) return false;
    const subcategory = params.get("subcategory");
    if (subcategory && !children.some(child =>
      child.slug === subcategory && (!category || child.parentSlug === category))) return false;
    const county = params.get("county");
    if (county && _str(m.county) !== county.toLowerCase()) return false;
    return true;
  });
}

function _applyJobFilters(data: JsonRecord[], params: URLSearchParams): JsonRecord[] {
  return data.filter((j) => {
    const city = params.get("city");
    if (city && _str(j.city) !== city.toLowerCase()) return false;
    const category = params.get("category");
    if (category && _str(j.category) !== category.toLowerCase()) return false;
    const subcategory = params.get("subcategory");
    const children = Array.isArray(j.subcategories) ? j.subcategories.filter((child) =>
      !!child && typeof child === "object" && typeof child.slug === "string" && typeof child.parentSlug === "string") as Array<{ parentSlug: string; slug: string; name?: string; keywords?: string }> : [];
    if (subcategory && !children.some((child) => child.slug === subcategory && (!category || child.parentSlug === category))) return false;
    const county = params.get("county");
    if (county && _str(j.county) !== county.toLowerCase()) return false;
    const search = params.get("search");
    if (search) {
      const q = search.toLowerCase();
      const childText = children.flatMap((child) => [child.name ?? "", child.slug, child.keywords ?? ""]).join(" ");
      if (![j.title, j.description, j.category, j.city, j.county, j.workConstraints, childText].some((value) => _str(value).includes(q))) return false;
    }
    return true;
  });
}

function _applySeekerFilters(data: JsonRecord[], params: URLSearchParams): JsonRecord[] {
  return data.filter((s) => {
    const county = params.get("county");
    if (county && _str(s.county) !== county.toLowerCase()) return false;
    const specialty = params.get("specialty");
    const children = Array.isArray(s.subcategories) ? s.subcategories.filter((child) =>
      !!child && typeof child === "object" && typeof child.slug === "string" && typeof child.parentSlug === "string") as Array<{ parentSlug: string; slug: string; name?: string; keywords?: string }> : [];
    const parents = Array.isArray(s.categorySlugs) ? s.categorySlugs.filter((slug): slug is string => typeof slug === "string") : [];
    if (specialty && _str(s.specialty) !== specialty.toLowerCase() && !parents.includes(specialty) && !children.some((child) => child.slug === specialty)) return false;
    const search = params.get("search");
    if (search) {
      const q = search.toLowerCase();
      const childText = children.flatMap((child) => [child.name ?? "", child.slug, child.keywords ?? ""]).join(" ");
      if (!_str(s.name).includes(q) && !_str(s.specialty).includes(q) && !_str(s.city).includes(q)
        && !_str(s.experienceDescription).includes(q) && !_str(s.workHistory).includes(q) && !_str(s.work_history).includes(q)
        && !_str(childText).includes(q) && !parents.some((parent) => _str(parent).includes(q))) return false;
    }
    return true;
  });
}

// ── Like / View tracking — localStorage ────────────────────────────────────

const LIKES_KEY = "sz_likes";

function _getLikes(): Record<string, boolean> {
  try { return JSON.parse(localStorage.getItem(LIKES_KEY) ?? "{}") as Record<string, boolean>; }
  catch { return {}; }
}

function _toggleLike(targetType: string, targetId: number): { liked: boolean; count: number } {
  const likes = _getLikes();
  const key = `${targetType}:${targetId}`;
  const nowLiked = !likes[key];
  likes[key] = nowLiked;
  try { localStorage.setItem(LIKES_KEY, JSON.stringify(likes)); } catch { /* ignore */ }
  return { liked: nowLiked, count: nowLiked ? 1 : 0 };
}

function _getLikeStatus(targetType: string, targetId: number): { liked: boolean; count: number } {
  const likes = _getLikes();
  const liked = !!(likes[`${targetType}:${targetId}`]);
  return { liked, count: liked ? 1 : 0 };
}

// ── PHP form submission — Loopia mail() ────────────────────────────────────

async function _submitToPhp(type: string, body: unknown): Promise<Response> {
  try {
    return await _originalFetch(`/php/submit.php?type=${encodeURIComponent(type)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return _json({ error: "Hálózati hiba — próbálja újra" }, 503);
  }
}

// ── GET requests → JSON fájlok ─────────────────────────────────────────────

async function _handleGet(pathname: string, params: URLSearchParams): Promise<Response | null> {
  if (pathname === "/api/szakmester/categories") {
    return _json(await _loadJson("/data/categories.json"));
  }
  if (pathname === "/api/szakmester/category-pages") {
    try {
      const response = await _originalFetch("/php/category-pages.php", { cache: "no-store" });
      if (!response.ok) throw new Error("Category pages unavailable");
      return _json((await response.json() as JsonRecord[]).map(_localizedCategoryPage));
    } catch { return _json({ error: "A kategórialeírások nem érhetők el." }, 503); }
  }
  if (/^\/api\/szakmester\/category-pages\/[^/]+$/.test(pathname)) {
    const slug = pathname.split("/").pop()!;
    try {
      const response = await _originalFetch("/php/category-pages.php", { cache: "no-store" });
      if (!response.ok) throw new Error("Category pages unavailable");
      const data = await response.json() as JsonRecord[];
      const page = data.find((p) => (p as {slug:string}).slug === slug);
      return page ? _json(_localizedCategoryPage(page)) : _json({ error: "Not found" }, 404);
    } catch { return _json({ error: "A kategórialeírások nem érhetők el." }, 503); }
  }
  if (pathname === "/api/szakmester/stats") {
    const res = await _originalFetch("/data/stats.json");
    return _json(await res.json() as unknown);
  }
  if (pathname === "/api/szakmester/masters/top") {
    return _json((await _loadJson("/data/masters.json")).slice(0, 6));
  }
  if (pathname.startsWith("/api/szakmester/masters")) {
    // GET /masters/:id/profile
    if (/^\/api\/szakmester\/masters\/\d+\/profile$/.test(pathname)) {
      return _json({ error: "Profil szerkesztés csak belépés után elérhető" }, 404);
    }
    // GET /masters/:id
    const idMatch = pathname.match(/^\/api\/szakmester\/masters\/(\d+)$/);
    if (idMatch) {
      const data = await _loadJson("/data/masters.json");
      const master = data.find((m) => m.id === Number(idMatch[1]));
      return master ? _json(master) : _json({ error: "Not found" }, 404);
    }
    // GET /masters (list)
    return _json(_applyMasterFilters(await _loadJson("/data/masters.json"), params));
  }
  // GET /likes/:type/:id
  const likeMatch = pathname.match(/^\/api\/szakmester\/likes\/([^/]+)\/(\d+)$/);
  if (likeMatch) {
    return _json(_getLikeStatus(likeMatch[1], Number(likeMatch[2])));
  }
  if (pathname.startsWith("/api/szakmester/job-seekers")) {
    return _json(_applySeekerFilters(await _loadJson("/data/jobs.json"), params));
  }
  if (pathname.startsWith("/api/szakmester/jobs")) {
    // GET /jobs/:id
    const idMatch = pathname.match(/^\/api\/szakmester\/jobs\/(\d+)$/);
    if (idMatch) {
      const data = await _loadJson("/data/jobs-munkaborze.json");
      const job = data.find((j) => j.id === Number(idMatch[1]));
      return job ? _json(job) : _json({ error: "Not found" }, 404);
    }
    return _json(_applyJobFilters(await _loadJson("/data/jobs-munkaborze.json"), params));
  }
  return null;
}

// ── POST / PUT requests ────────────────────────────────────────────────────

async function _handlePost(pathname: string, body: unknown): Promise<Response | null> {
  // Like toggle — localStorage
  if (pathname === "/api/szakmester/likes") {
    const b = body as { targetType?: string; targetId?: number } | null;
    return _json(_toggleLike(b?.targetType ?? "master", Number(b?.targetId ?? 0)));
  }
  // View tracking — localStorage no-op
  if (/^\/api\/szakmester\/masters\/\d+\/view$/.test(pathname)) {
    return _json({ views: 1 });
  }
  // Form submissions → PHP email handler
  if (pathname === "/api/szakmester/jobs")           return _submitToPhp("job", body);
  if (pathname === "/api/szakmester/job-seekers")    return _submitToPhp("seeker", body);
  if (pathname === "/api/szakmester/insurance-leads") return _submitToPhp("insurance", body);
  if (pathname === "/api/szakmester/auth/register-master")     return _submitToPhp("register-master", body);
  if (pathname === "/api/szakmester/auth/register-worker")     return _submitToPhp("register-worker", body);
  if (pathname === "/api/szakmester/auth/register-megrendelo") return _submitToPhp("register-megrendelo", body);
  // Login — statikus módban nem elérhető
  if (pathname === "/api/szakmester/auth/login") {
    return _json({ error: "A belépési funkció hamarosan elérhető lesz." }, 503);
  }
  // Email verifikáció szimulációja
  if (pathname === "/api/szakmester/auth/verify-email") {
    return _json({ ok: true, message: "E-mail megerősítve" });
  }
  return null;
}

// ── Install ────────────────────────────────────────────────────────────────

export function installStaticFetchInterceptor(): void {
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url =
      typeof input === "string" ? input
      : input instanceof URL ? input.href
      : (input as Request).url;

    // Csak szakmester API kérések — admin kérések átmennek a valódi szerverre
    if (!url.startsWith("/api/szakmester") || url.includes("/admin")) {
      return _originalFetch(input, init);
    }

    try {
      const parsed = new URL(url, window.location.origin);
      const method = (init?.method ?? "GET").toUpperCase();

      if (method === "GET") {
        const result = await _handleGet(parsed.pathname, parsed.searchParams);
        if (result) return result;
      } else if (method === "POST" || method === "PUT") {
        let body: unknown = null;
        if (init?.body) {
          try { body = JSON.parse(init.body as string) as unknown; } catch { body = init.body; }
        }
        const result = await _handlePost(parsed.pathname, body);
        if (result) return result;
      }
    } catch {
      // fallthrough to real fetch
    }

    return _originalFetch(input, init);
  };
}
