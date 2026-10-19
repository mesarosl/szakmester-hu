// HU preview mirrors the open launch; other artifacts keep their code policy.
export function publicLaunchPreviewBridge() {
  return {
    name: "registration-code-access-preview",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!/\/php\/registration-access\.php(?:\?|$)/.test(req.url || "")) return next();
        if (/^\/szakmester\/php\/registration-access\.php(?:\?|$)/.test(req.url || "")) {
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store, private");
          res.end(JSON.stringify({ ok: true, registrationOpen: true, requiresCode: false }));
          return;
        }
        res.statusCode = 403;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store, private");
        res.end(JSON.stringify({ ok: false, code: "REGISTRATION_CODE_INVALID" }));
      });
    }
  };
}
