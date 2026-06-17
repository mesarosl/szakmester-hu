type JsonRecord = Record<string, unknown>;

const _cache: Record<string, JsonRecord[]> = {};

const _originalFetch = window.fetch.bind(window);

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

function _applyMasterFilters(data: JsonRecord[], params: URLSearchParams): JsonRecord[] {
  return data.filter((m) => {
    const search = params.get("search");
    if (search) {
      const q = search.toLowerCase();
      const inName = _str(m.name).includes(q);
      const inCategory = _str(m.category).includes(q);
      const inCity = _str(m.city).includes(q);
      const inDescription = _str(m.description).includes(q);
      if (!inName && !inCategory && !inCity && !inDescription) return false;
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

async function _handleStaticRequest(pathname: string, params: URLSearchParams): Promise<Response | null> {
  if (pathname === "/api/szakmester/categories") {
    const data = await _loadJson("/data/categories.json");
    return new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  if (pathname === "/api/szakmester/stats") {
    const res = await _originalFetch("/data/stats.json");
    const json = await res.json() as unknown;
    return new Response(JSON.stringify(json), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  if (pathname === "/api/szakmester/masters/top") {
    const data = await _loadJson("/data/masters.json");
    return new Response(JSON.stringify(data.slice(0, 6)), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  if (pathname.startsWith("/api/szakmester/masters")) {
    const data = await _loadJson("/data/masters.json");
    const filtered = _applyMasterFilters(data, params);
    return new Response(JSON.stringify(filtered), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  if (pathname.startsWith("/api/szakmester/job-seekers")) {
    const data = await _loadJson("/data/jobs.json");
    const filtered = _applySeekerFilters(data, params);
    return new Response(JSON.stringify(filtered), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  if (pathname.startsWith("/api/szakmester/jobs")) {
    const data = await _loadJson("/data/jobs-munkaborze.json");
    const filtered = _applyJobFilters(data, params);
    return new Response(JSON.stringify(filtered), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  return null;
}

export function installStaticFetchInterceptor(): void {
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
        ? input.href
        : (input as Request).url;

    if (url.startsWith("/api/szakmester/") && !url.includes("/auth") && !url.includes("/admin") && !url.includes("/likes") && !url.includes("/view") && !url.includes("/insurance") && !(init?.method && init.method !== "GET")) {
      try {
        const parsed = new URL(url, window.location.origin);
        const result = await _handleStaticRequest(parsed.pathname, parsed.searchParams);
        if (result) return result;
      } catch {
        // fallthrough to real fetch
      }
    }

    return _originalFetch(input, init);
  };
}
