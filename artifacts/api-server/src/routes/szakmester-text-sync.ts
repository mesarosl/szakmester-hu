import { Router, type Request, type Response } from "express";

const router = Router();
const ADMIN_ORIGIN = "https://www.szakmester.hu";
const PHP_SAVE_URL = "https://www.szakmester.hu/php/db-save-sync.php";
const PHP_ROLLBACK_URL = "https://www.szakmester.hu/php/db-rollback-sync.php";
const MAX_CONTENT_BYTES = 20_000;
const MAX_ELEMENT_ID_BYTES = 100;
const MAX_BODY_BYTES = 50 * 1024;

function nativeAdminReferer(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const referer = new URL(value);
    return referer.origin === ADMIN_ORIGIN && !referer.username && !referer.password
      && (!referer.port || referer.port === "443")
      && (referer.pathname === "/admin" || referer.pathname.startsWith("/admin/"));
  } catch {
    return false;
  }
}

function nativeAdminRequest(req: Request, res: Response): { cookie: string; csrf: string } | null {
  const origin = req.get("origin");
  const referer = req.get("referer");
  const refererRead = req.method === "GET" && origin === undefined
    && req.get("sec-fetch-site") === "same-origin" && nativeAdminReferer(referer);
  if (origin !== ADMIN_ORIGIN && !refererRead) {
    res.status(403).json({ success: false, error: "A natív Szakmester admin-origin szükséges." });
    return null;
  }

  const cookieHeader = req.get("cookie") ?? "";
  // PHP validates the cookie and any configured native guard; Node only
  // extracts this one cookie, without interpreting it as a Node credential.
  const match = cookieHeader.match(/(?:^|;\s*)sz_adm4=([A-Za-z0-9._~:-]{1,512})(?:;|$)/);
  if (!match) {
    res.status(401).json({ success: false, error: "Natív Szakmester főadmin munkamenet szükséges." });
    return null;
  }
  const csrf = req.get("x-admin-csrf") ?? "";
  if (req.method !== "GET" && !/^[a-f0-9]{64}$/.test(csrf)) {
    res.status(403).json({ success: false, error: "Hiányzó vagy hibás admin CSRF token." });
    return null;
  }
  res.setHeader("Access-Control-Allow-Origin", ADMIN_ORIGIN);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.vary("Origin");
  return { cookie: match[1], csrf };
}

function validObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateBody(operation: "save" | "rollback", body: unknown): string | null {
  if (!validObject(body)) return "A kérés JSON objektum legyen.";
  const keys = Object.keys(body).sort().join(",");
  const expected = operation === "save"
    ? "element_id,last_known_version,updated_content"
    : "current_known_version,element_id,target_version";
  if (keys !== expected) return "A kérés csak a dokumentált mezőket tartalmazhatja.";
  if (typeof body.element_id !== "string" || body.element_id.length === 0
    || Buffer.byteLength(body.element_id, "utf8") > MAX_ELEMENT_ID_BYTES) {
    return "Az element_id kötelező és legfeljebb 100 UTF-8 bájt lehet.";
  }
  if (operation === "save") {
    if (typeof body.updated_content !== "string"
      || Buffer.byteLength(body.updated_content, "utf8") > MAX_CONTENT_BYTES) {
      return "A szöveg legfeljebb 20000 UTF-8 bájt lehet.";
    }
    if (!Number.isInteger(body.last_known_version) || (body.last_known_version as number) < 0
      || (body.last_known_version as number) > 2_147_483_646) {
      return "A last_known_version egész számként 0 és 2147483646 közé essen.";
    }
  } else {
    if (!Number.isInteger(body.target_version) || (body.target_version as number) < 0
      || (body.target_version as number) > 2_147_483_647
      || !Number.isInteger(body.current_known_version) || (body.current_known_version as number) < 0
      || (body.current_known_version as number) > 2_147_483_646) {
      return "A visszaállítási verziók egész számok legyenek a megengedett tartományban.";
    }
  }
  return null;
}

async function proxy(req: Request, res: Response, operation: "save" | "rollback"): Promise<void> {
  const native = nativeAdminRequest(req, res);
  if (!native) return;
  const target = operation === "save" ? PHP_SAVE_URL : PHP_ROLLBACK_URL;
  const url = new URL(target);
  if (req.method === "GET") {
    const elementId = req.query.element_id;
    if (elementId !== undefined) {
      if (typeof elementId !== "string" || Buffer.byteLength(elementId, "utf8") > MAX_ELEMENT_ID_BYTES) {
        res.status(400).json({ success: false, error: "Az element_id érvénytelen vagy túl hosszú." });
        return;
      }
      url.searchParams.set("element_id", elementId);
    }
  } else {
    const validationError = validateBody(operation, req.body);
    if (validationError) {
      res.status(400).json({ success: false, error: validationError });
      return;
    }
    if (Buffer.byteLength(JSON.stringify(req.body), "utf8") > MAX_BODY_BYTES) {
      res.status(413).json({ success: false, error: "A kérés legfeljebb 50 KiB lehet." });
      return;
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6_000);
  try {
    const response = await fetch(url, {
      method: req.method,
      headers: {
        accept: "application/json",
        origin: ADMIN_ORIGIN,
        cookie: `sz_adm4=${native.cookie}`,
        ...(req.method === "POST" ? {
          "content-type": "application/json",
          "x-admin-csrf": native.csrf,
        } : {}),
      },
      ...(req.method === "POST" ? { body: JSON.stringify(req.body) } : {}),
      redirect: "error",
      signal: controller.signal,
    });
    const raw = await response.text();
    if (Buffer.byteLength(raw, "utf8") > 5 * 1024 * 1024) {
      res.status(502).json({ success: false, error: "A PHP tartalomszolgáltatás hibás méretű választ adott." });
      return;
    }
    let result: unknown;
    try { result = JSON.parse(raw); }
    catch {
      res.status(502).json({ success: false, error: "A PHP tartalomszolgáltatás érvénytelen választ adott." });
      return;
    }
    res.status(response.status).json(result);
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    res.status(timedOut ? 504 : 502).json({
      success: false,
      error: timedOut ? "A Szakmester PHP tartalomszolgáltatás időtúllépés miatt nem válaszolt."
        : "A Szakmester PHP tartalomszolgáltatás átmenetileg nem érhető el.",
    });
  } finally {
    clearTimeout(timeout);
  }
}

router.get("/", (req, res) => { void proxy(req, res, "save"); });
router.get("/history", (req, res) => { void proxy(req, res, "save"); });
router.post("/save", (req, res) => { void proxy(req, res, "save"); });
router.post("/rollback", (req, res) => { void proxy(req, res, "rollback"); });

export default router;
