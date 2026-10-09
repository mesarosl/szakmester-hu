// Preview mirrors the fail-closed production code check without touching account data.
export function publicLaunchPreviewBridge() {
  return {
    name: "registration-code-access-preview",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!/\/php\/registration-access\.php(?:\?|$)/.test(req.url || "")) return next();
        res.statusCode = 403;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store, private");
        res.end(JSON.stringify({ ok: false, code: "REGISTRATION_CODE_INVALID" }));
      });
    }
  };
}
