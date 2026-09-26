/**
 * Static Fetch Interceptor — za statički hosting (Loopia i sl.)
 *
 * GET zahtjevi: poslužuje iz statičkih JSON datoteka (izvezeni podaci iz DB)
 * POST zahtjevi (slanje obrazaca): preusmjerava na PHP skriptu (/php/submit.php)
 * Lajkovi + praćenje pregleda: sprema u localStorage (nije potreban server)
 *
 * www.mojmajstor.eu radi 100% na statičkom serveru —
 * nije potreban zasebni API server.
 */

type JsonRecord = Record<string, unknown>;
import { getMojMajstorCountry } from "@/lib/country";

const _cache: Record<string, JsonRecord[]> = {};
const _originalFetch = window.fetch.bind(window);

async function _loadJson(file: string): Promise<JsonRecord[]> {
  if (_cache[file]) return _cache[file];
  try {
    const res = await _originalFetch(file);
    if (!res.ok) { _cache[file] = []; return []; }
    const data = (await res.json()) as JsonRecord[];
    _cache[file] = Array.isArray(data) ? data : [data];
  } catch { _cache[file] = []; }
  return _cache[file];
}

// ── Mind a 6 ország adatait egyesíti ──────────────────────────────────────
const _MM_COUNTRIES = ['si', 'hr', 'ba', 'me', 'rs', 'mk'];
const _mergeCache: Record<string, JsonRecord[]> = {};

async function _loadMerged(filename: string): Promise<JsonRecord[]> {
  if (_mergeCache[filename]) return _mergeCache[filename];
  const results = await Promise.allSettled(
    _MM_COUNTRIES.map(c => _loadJson(`/data-${c}/${filename}`))
  );
  const merged: JsonRecord[] = [];
  results.forEach(r => { if (r.status === 'fulfilled') merged.push(...r.value); });
  _mergeCache[filename] = merged;
  return merged;
}

async function _loadCountry(filename: string, country = getMojMajstorCountry()): Promise<JsonRecord[]> {
  return _loadJson(`/data-${country}/${filename}`);
}

// ── Ország-specifikus kategóriák (HR az alapértelmezett) ──────────────────
async function _loadCategories(): Promise<JsonRecord[]> {
  return _loadCountry("categories.json");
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
    const search = params.get("search");
    if (search) {
      const q = search.toLowerCase();
      if (!_str(m.name).includes(q) && !_str(m.category).includes(q) &&
          !_str(m.city).includes(q) && !_str(m.description).includes(q)) return false;
    }
    const city = params.get("city");
    if (city && _str(m.city) !== city.toLowerCase()) return false;
    const category = params.get("category");
    if (category && _str(m.category) !== category.toLowerCase()) return false;
    const county = params.get("county");
    if (county && _str(m.county) !== county.toLowerCase()) return false;
    return true;
  });
}

function _applyJobFilters(data: JsonRecord[], params: URLSearchParams): JsonRecord[] {
  return data.filter((j) => {
    if (j.approved === false || j.rejected === true) return false;
    const city = params.get("city");
    if (city && _str(j.city) !== city.toLowerCase()) return false;
    const category = params.get("category");
    if (category && _str(j.category) !== category.toLowerCase() &&
        _str(j.specialty) !== category.toLowerCase() &&
        _str(j.parentCategory) !== category.toLowerCase()) return false;
    const county = params.get("county");
    if (county && _str(j.county) !== county.toLowerCase()) return false;
    return true;
  });
}

function _applySeekerFilters(data: JsonRecord[], params: URLSearchParams): JsonRecord[] {
  return data.filter((s) => {
    const county = params.get("county");
    if (county && !_str(s.county).includes(county.toLowerCase())) return false;
    const specialty = params.get("specialty");
    if (specialty && _str(s.specialty) !== specialty.toLowerCase() &&
        _str(s.parentCategory) !== specialty.toLowerCase()) return false;
    const search = params.get("search");
    if (search) {
      const q = search.toLowerCase();
      if (!_str(s.name).includes(q) && !_str(s.specialty).includes(q) &&
          !_str(s.subcategory).includes(q) &&
          !_str(s.parentCategory).includes(q) && !_str(s.city).includes(q) &&
          !_str(s.workHistory).includes(q)) return false;
    }
    return true;
  });
}

// ── Like / View tracking — localStorage ────────────────────────────────────

const LIKES_KEY = "mm_likes";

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

// ── PHP form submission ────────────────────────────────────────────────────

async function _submitToPhp(type: string, body: unknown): Promise<Response> {
  try {
    const values = body && typeof body === "object" ? body as JsonRecord : {};
    const response = await _originalFetch(`/php/submit.php?type=${encodeURIComponent(type)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, country: values.country ?? getMojMajstorCountry() }),
    });
    if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
      return _json({ error: "Submission endpoint did not return JSON. No submission was confirmed." }, 502);
    }
    return response;
  } catch {
    return _json({ error: "Mrežna greška — pokušajte ponovo" }, 503);
  }
}

// ── GET requests → JSON datoteke ──────────────────────────────────────────

async function _handleGet(pathname: string, params: URLSearchParams): Promise<Response | null> {
  if (pathname === "/api/mojmajstor/categories") {
    return _json(await _loadCategories());
  }
  if (pathname === "/api/mojmajstor/category-pages") {
    try { return _json(await _loadMerged("category-pages.json")); }
    catch { return _json([]); }
  }
  if (/^\/api\/mojmajstor\/category-pages\/[^/]+$/.test(pathname)) {
    const slug = pathname.split("/").pop()!;
    try {
      const data = await _loadMerged("category-pages.json");
      const page = data.find((p) => (p as {slug:string}).slug === slug);
      return page ? _json(page) : _json({ error: "Not found" }, 404);
    } catch { return _json({ error: "Not found" }, 404); }
  }
  if (pathname === "/api/mojmajstor/stats") {
    const res = await _originalFetch("/data-hr/stats.json");
    return _json(await res.json() as unknown);
  }
  if (pathname === "/api/mojmajstor/masters/top") {
    return _json((await _loadMerged("masters.json")).slice(0, 6));
  }
  if (pathname.startsWith("/api/mojmajstor/masters")) {
    // GET /masters/:id/profile
    if (/^\/api\/mojmajstor\/masters\/\d+\/profile$/.test(pathname)) {
      return _json({ error: "Uređivanje profila dostupno je samo nakon prijave" }, 404);
    }
    // GET /masters/:id
    const idMatch = pathname.match(/^\/api\/mojmajstor\/masters\/(\d+)$/);
    if (idMatch) {
      const data = await _loadMerged("masters.json");
      const master = data.find((m) => m.id === Number(idMatch[1]));
      return master ? _json(master) : _json({ error: "Not found" }, 404);
    }
    // GET /masters (list)
    return _json(_applyMasterFilters(await _loadMerged("masters.json"), params));
  }
  // GET /likes/:type/:id
  const likeMatch = pathname.match(/^\/api\/mojmajstor\/likes\/([^/]+)\/(\d+)$/);
  if (likeMatch) {
    return _json(_getLikeStatus(likeMatch[1], Number(likeMatch[2])));
  }
  if (pathname.startsWith("/api/mojmajstor/job-seekers")) {
    return _json(_applySeekerFilters(await _loadCountry("jobs.json"), params));
  }
  if (pathname.startsWith("/api/mojmajstor/jobs")) {
    // GET /jobs/:id
    const idMatch = pathname.match(/^\/api\/mojmajstor\/jobs\/(\d+)$/);
    if (idMatch) {
      const data = await _loadCountry("jobs-munkaborze.json");
      const job = data.find((j) => j.id === Number(idMatch[1]));
      return job && job.approved !== false && job.rejected !== true
        ? _json(job)
        : _json({ error: "Not found" }, 404);
    }
    return _json(_applyJobFilters(await _loadCountry("jobs-munkaborze.json"), params));
  }
  // Also support legacy szakmester API paths (for backward compatibility with data files)
  if (pathname === "/api/szakmester/categories") {
    return _json(await _loadCategories());
  }
  if (pathname === "/api/szakmester/stats") {
    const res = await _originalFetch("/data-hr/stats.json");
    return _json(await res.json() as unknown);
  }
  if (pathname === "/api/szakmester/masters/top") {
    return _json((await _loadMerged("masters.json")).slice(0, 6));
  }
  if (pathname.startsWith("/api/szakmester/masters")) {
    if (/^\/api\/szakmester\/masters\/\d+\/profile$/.test(pathname)) {
      return _json({ error: "Uređivanje profila dostupno je samo nakon prijave" }, 404);
    }
    const idMatch = pathname.match(/^\/api\/szakmester\/masters\/(\d+)$/);
    if (idMatch) {
      const data = await _loadMerged("masters.json");
      const master = data.find((m) => m.id === Number(idMatch[1]));
      return master ? _json(master) : _json({ error: "Not found" }, 404);
    }
    return _json(_applyMasterFilters(await _loadMerged("masters.json"), params));
  }
  const likeMatchLegacy = pathname.match(/^\/api\/szakmester\/likes\/([^/]+)\/(\d+)$/);
  if (likeMatchLegacy) {
    return _json(_getLikeStatus(likeMatchLegacy[1], Number(likeMatchLegacy[2])));
  }
  if (pathname.startsWith("/api/szakmester/job-seekers")) {
    return _json(_applySeekerFilters(await _loadCountry("jobs.json"), params));
  }
  if (pathname.startsWith("/api/szakmester/jobs")) {
    const idMatch = pathname.match(/^\/api\/szakmester\/jobs\/(\d+)$/);
    if (idMatch) {
      const data = await _loadCountry("jobs-munkaborze.json");
      const job = data.find((j) => j.id === Number(idMatch[1]));
      return job && job.approved !== false && job.rejected !== true
        ? _json(job)
        : _json({ error: "Not found" }, 404);
    }
    return _json(_applyJobFilters(await _loadCountry("jobs-munkaborze.json"), params));
  }
  if (pathname === "/api/szakmester/category-pages") {
    try { return _json(await _loadMerged("category-pages.json")); }
    catch { return _json([]); }
  }
  if (/^\/api\/szakmester\/category-pages\/[^/]+$/.test(pathname)) {
    const slug = pathname.split("/").pop()!;
    try {
      const data = await _loadMerged("category-pages.json");
      const page = data.find((p) => (p as {slug:string}).slug === slug);
      return page ? _json(page) : _json({ error: "Not found" }, 404);
    } catch { return _json({ error: "Not found" }, 404); }
  }
  return null;
}

// ── POST / PUT requests ────────────────────────────────────────────────────

async function _handlePost(pathname: string, body: unknown): Promise<Response | null> {
  // Like toggle — localStorage
  if (pathname === "/api/mojmajstor/likes" || pathname === "/api/szakmester/likes") {
    const b = body as { targetType?: string; targetId?: number } | null;
    return _json(_toggleLike(b?.targetType ?? "master", Number(b?.targetId ?? 0)));
  }
  // View tracking — localStorage no-op
  if (/^\/api\/(mojmajstor|szakmester)\/masters\/\d+\/view$/.test(pathname)) {
    return _json({ views: 1 });
  }
  // Form submissions → PHP email handler
  if (pathname === "/api/mojmajstor/jobs" || pathname === "/api/szakmester/jobs")
    return _submitToPhp("job", body);
  if (pathname === "/api/mojmajstor/job-seekers" || pathname === "/api/szakmester/job-seekers")
    return _submitToPhp("seeker", body);
  if (pathname === "/api/mojmajstor/insurance-leads" || pathname === "/api/szakmester/insurance-leads")
    return _submitToPhp("insurance", body);
  if (pathname === "/api/mojmajstor/auth/register-master" || pathname === "/api/szakmester/auth/register-master")
    return _submitToPhp("register-master", body);
  if (pathname === "/api/mojmajstor/auth/register-worker" || pathname === "/api/szakmester/auth/register-worker")
    return _submitToPhp("register-worker", body);
  if (pathname === "/api/mojmajstor/auth/register-megrendelo" || pathname === "/api/szakmester/auth/register-megrendelo")
    return _submitToPhp("register-megrendelo", body);
  // Login — not available in static mode
  if (pathname === "/api/mojmajstor/auth/login" || pathname === "/api/szakmester/auth/login") {
    return _json({ error: "Funkcija prijave uskoro će biti dostupna." }, 503);
  }
  // Email verification simulation
  if (pathname === "/api/mojmajstor/auth/verify-email" || pathname === "/api/szakmester/auth/verify-email") {
    return _json({ ok: true, message: "E-mail potvrđen" });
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

    // ── Country vote mock ────────────────────────────────────────────────────
    if (url.includes("/php/country-vote.php")) {
      const VALID = ["it","ro","al","gr","nl","be","no","sk"];
      const STORE_KEY = "mojmajstor_country_votes";
      const stored = (): Record<string,number> => {
        try { return JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}") as Record<string,number>; } catch { return {}; }
      };
      const method = (init?.method ?? "GET").toUpperCase();
      if (method === "GET") {
        const counts: Record<string,number> = {};
        const s = stored();
        VALID.forEach(c => { counts[c] = s[c] ?? 0; });
        return _json({ counts });
      }
      if (method === "POST") {
        let body: { country?: string } = {};
        try { body = JSON.parse(init?.body as string ?? "{}") as { country?: string }; } catch { /**/ }
        const code = (body.country ?? "").toLowerCase();
        if (!VALID.includes(code)) return _json({ error: "Invalid" }, 400);
        const alreadyKey = "mojmajstor_voted_" + code;
        if (localStorage.getItem(alreadyKey)) return _json({ success: false, alreadyVoted: true, count: stored()[code] ?? 0 });
        const s = stored(); s[code] = (s[code] ?? 0) + 1;
        localStorage.setItem(STORE_KEY, JSON.stringify(s));
        localStorage.setItem(alreadyKey, "1");
        return _json({ success: true, alreadyVoted: false, count: s[code] });
      }
    }

    // Only intercept mojmajstor/szakmester API requests
    if ((!url.startsWith("/api/mojmajstor") && !url.startsWith("/api/szakmester")) || url.includes("/admin")) {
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
