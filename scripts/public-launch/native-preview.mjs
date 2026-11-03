// Development only: execute native pages in the isolated PHP server, not Vite.
export const nativePreviewPaths = new Set([
  "/registration.php",
  "/munkakereso-jelentkezes.php",
  "/mester-adatlap-feladas.php",
  "/munka-feladas.php",
  "/advertiser-details.php",
  "/advertiser-language-profile.php",
  "/teszteredmenyek.php",
  "/php/email-registration-api.php",
  "/php/worker-account.php",
  "/php/hu-ad-lifecycle.php",
  "/php/advertiser-details.php",
]);

export function isNativePreviewPath(target) {
  return nativePreviewPaths.has(new URL(target, "http://preview").pathname);
}

export function previewHtml(html, base) {
  return html.replace(/\b(href|src|action|data-[\w-]+)=(["'])(\/(?!\/)[^"']*)\2/gi,
    (match, name, quote, value) => value === base || value.startsWith(base + "/")
      ? match
      : `${name}=${quote}${base}${value}${quote}`);
}

export function previewHeaders(original, base) {
  const headers = { ...original };
  // The IDE embeds development pages; production frame protection is untouched.
  delete headers["x-frame-options"];
  if (headers["content-security-policy"]) {
    headers["content-security-policy"] = headers["content-security-policy"]
      .replace(/frame-ancestors\s+[^;]+/i, "frame-ancestors 'self' https://replit.com https://*.replit.com");
  }
  const location = headers.location;
  if (typeof location === "string") {
    if (location.startsWith("/") && !location.startsWith("//") && !location.startsWith(base + "/"))
      headers.location = base + location;
    else if (location.startsWith("https://www.szakmester.hu/"))
      headers.location = base + location.slice("https://www.szakmester.hu".length);
  }
  return headers;
}

export function preventPhpSource(req, res, next, allowed = () => false) {
  const parsed = new URL(req.url || "/", "http://preview");
  let pathname = parsed.pathname;
  for (let i = 0; i < 3; i++) {
    try {
      const decoded = decodeURIComponent(pathname);
      if (decoded === pathname) break;
      pathname = decoded;
    } catch { break; }
  }
  if (!/\.php(?:\/|$)/i.test(pathname)) return next();
  const query = parsed.searchParams;
  if (["raw", "url", "import"].some(key => query.has(key))) {
    res.statusCode = 403;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end("PHP-forrás importálása nem engedélyezett.");
    return;
  }
  if (allowed(req)) return next();
  res.statusCode = 503;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end("Ez a PHP-végpont még nem kapcsolódik az előnézeti futtatóhoz. Forráskódot nem szolgálunk ki.");
}

// Register after the PHP plugins and before Vite's static-file middleware.
export function nativePhpSourceGuard() {
  return {
    name: "native-php-source-guard",
    configureServer(server) {
      const targets = Object.keys(server.config.server.proxy || {});
      server.middlewares.use((req, res, next) => preventPhpSource(req, res, next, () => {
        const pathname = new URL(req.url, "http://preview").pathname;
        return targets.some(target => pathname === target ||
          (target.endsWith("/") && pathname.startsWith(target)));
      }));
    },
  };
}
