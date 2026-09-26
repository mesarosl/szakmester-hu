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
const _originalFetch = window.fetch.bind(window);

// ── Ország-specifikus adatmappa detektálása az URL alapján ─────────────────
// /at/* → data-at/   |   /de/* (default) → data-de/
function _getDataDir(): string {
  try {
    const path = window.location.pathname;
    if (path.startsWith('/at')) return '/data-at';
  } catch { /* SSR fallback */ }
  return '/data-de';
}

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

async function _loadCountryJson(country: "AT" | "DE", file: string): Promise<JsonRecord[]> {
  return _loadJson(`/data-${country.toLowerCase()}/${file}`);
}

function _str(v: unknown): string {
  return String(v ?? "").toLowerCase();
}

function _isExplicitlyApproved(record: JsonRecord): boolean {
  return record.approved === true || record.isApproved === true || record.status === "approved";
}

function _publicJobRecord(record: JsonRecord, country: "AT" | "DE"): JsonRecord {
  const publicRecord: JsonRecord = { ...record, countryCode: country };
  if (record.publicContactConsent !== true) {
    delete publicRecord.phone;
    delete publicRecord.email;
  }
  return publicRecord;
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
    if (!_isExplicitlyApproved(j) || j.rejected === true) return false;
    const city = params.get("city");
    if (city && _str(j.city) !== city.toLowerCase()) return false;
    const category = params.get("category");
    if (category && _str(j.category) !== category.toLowerCase()) return false;
    const county = params.get("county");
    if (county && _str(j.county) !== county.toLowerCase()) return false;
    return true;
  });
}

function _applySeekerFilters(data: JsonRecord[], params: URLSearchParams): JsonRecord[] {
  return data.filter((s) => {
    if (!_isExplicitlyApproved(s) || s.rejected === true) return false;
    const county = params.get("county");
    if (county && _str(s.county) !== county.toLowerCase()) return false;
    const specialty = params.get("specialty");
    if (specialty && _str(s.specialty) !== specialty.toLowerCase()) return false;
    const search = params.get("search");
    if (search) {
      const q = search.toLowerCase();
      if (!_str(s.name).includes(q) && !_str(s.specialty).includes(q) && !_str(s.city).includes(q)) return false;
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
    return _json({ error: "Netzwerkfehler – bitte versuchen Sie es erneut." }, 503);
  }
}

// ── GET requests → JSON fájlok ─────────────────────────────────────────────

async function _handleGet(pathname: string, params: URLSearchParams): Promise<Response | null> {
  if (pathname === "/api/szakmester/categories") {
    return _json(await _loadJson(`${_getDataDir()}/categories.json`));
  }
  if (pathname === "/api/szakmester/category-pages") {
    try { return _json(await _loadJson(`${_getDataDir()}/category-pages.json`)); }
    catch { return _json([]); }
  }
  if (/^\/api\/szakmester\/category-pages\/[^/]+$/.test(pathname)) {
    const slug = pathname.split("/").pop()!;
    try {
      const data = await _loadJson(`${_getDataDir()}/category-pages.json`);
      const page = data.find((p) => (p as {slug:string}).slug === slug);
      return page ? _json(page) : _json({ error: "Not found" }, 404);
    } catch { return _json({ error: "Not found" }, 404); }
  }
  if (pathname === "/api/szakmester/stats") {
    const res = await _originalFetch(`${_getDataDir()}/stats.json`);
    return _json(await res.json() as unknown);
  }
  if (pathname === "/api/szakmester/masters/top") {
    return _json((await _loadJson(`${_getDataDir()}/masters.json`)).slice(0, 6));
  }
  if (pathname.startsWith("/api/szakmester/masters")) {
    // GET /masters/:id/profile
    if (/^\/api\/szakmester\/masters\/\d+\/profile$/.test(pathname)) {
      return _json({ error: "Das Profil kann nur nach der Anmeldung bearbeitet werden." }, 404);
    }
    // GET /masters/:id
    const idMatch = pathname.match(/^\/api\/szakmester\/masters\/(\d+)$/);
    if (idMatch) {
      const data = await _loadJson(`${_getDataDir()}/masters.json`);
      const master = data.find((m) => m.id === Number(idMatch[1]));
      return master ? _json(master) : _json({ error: "Not found" }, 404);
    }
    // GET /masters (list)
    return _json(_applyMasterFilters(await _loadJson(`${_getDataDir()}/masters.json`), params));
  }
  // GET /likes/:type/:id
  const likeMatch = pathname.match(/^\/api\/szakmester\/likes\/([^/]+)\/(\d+)$/);
  if (likeMatch) {
    return _json(_getLikeStatus(likeMatch[1], Number(likeMatch[2])));
  }
  if (pathname.startsWith("/api/szakmester/job-seekers")) {
    const [de, at] = await Promise.all([
      _loadCountryJson("DE", "jobs.json"),
      _loadCountryJson("AT", "jobs.json"),
    ]);
    const seekers = [
      ...de.map((seeker) => ({ ...seeker, countryCode: "DE" })),
      ...at.map((seeker) => ({ ...seeker, countryCode: "AT" })),
    ].filter(_isExplicitlyApproved);
    return _json(_applySeekerFilters(seekers, params));
  }
  if (pathname.startsWith("/api/szakmester/jobs")) {
    // GET /jobs/:id
    const idMatch = pathname.match(/^\/api\/szakmester\/jobs\/(\d+)$/);
    if (idMatch) {
      const requestedCountry = params.get("country");
      const country = requestedCountry === "AT" || requestedCountry === "DE"
        ? requestedCountry
        : window.location.pathname.startsWith("/at") ? "AT" : "DE";
      const data = await _loadCountryJson(country, "jobs-munkaborze.json");
      const job = data.find((j) =>
        Number(j.id) === Number(idMatch[1]) &&
        _isExplicitlyApproved(j) &&
        j.rejected !== true &&
        (typeof j.countryCode !== "string" || j.countryCode.toUpperCase() === country)
      );
      return job ? _json(_publicJobRecord(job, country)) : _json({ error: "Not found" }, 404);
    }
    const [de, at] = await Promise.all([
      _loadCountryJson("DE", "jobs-munkaborze.json"),
      _loadCountryJson("AT", "jobs-munkaborze.json"),
    ]);
    const tagCountry = (records: JsonRecord[], country: "AT" | "DE"): JsonRecord[] =>
      records.map((job) => ({ ...job, countryCode: country }));
    const jobs = [...tagCountry(de, "DE"), ...tagCountry(at, "AT")]
      .filter((job) => _isExplicitlyApproved(job) && job.rejected !== true)
      .map((job) => _publicJobRecord(job, job.countryCode as "AT" | "DE"));
    return _json(_applyJobFilters(jobs, params));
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
    return _json({ error: "Die Anmeldung ist derzeit nicht verfügbar." }, 503);
  }
  // Email verifikáció szimulációja
  if (pathname === "/api/szakmester/auth/verify-email") {
    return _json({ ok: true, message: "E-Mail-Adresse bestätigt" });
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

    // ── Country vote mock (dev only) ─────────────────────────────────────────
    if (url.includes("/php/country-vote.php")) {
      const VALID = ["it","ro","al","gr","nl","be","no","sk"];
      const STORE_KEY = "szakmester_country_votes";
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
        const alreadyKey = "szakmester_voted_" + code;
        if (localStorage.getItem(alreadyKey)) return _json({ success: false, alreadyVoted: true, count: stored()[code] ?? 0 });
        const s = stored(); s[code] = (s[code] ?? 0) + 1;
        localStorage.setItem(STORE_KEY, JSON.stringify(s));
        localStorage.setItem(alreadyKey, "1");
        return _json({ success: true, alreadyVoted: false, count: s[code] });
      }
    }

    // Nur fachmeister API-Anfragen — Admin-Anfragen werden direkt weitergeleitet
    if ((!url.startsWith("/api/fachmeister") && !url.startsWith("/api/szakmester")) || url.includes("/admin")) {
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
