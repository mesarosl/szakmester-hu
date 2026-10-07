import { request } from "node:https";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Development-only read proxy to the actual Romanian controllers. No snapshots,
// fabricated responses, private routes, submitted forms or forwarded cookies.
export function romanianCategoryPreview() {
  return {
    name: "romanian-production-category-reads",
    configureServer(server) {
      server.middlewares.use((req,res,next) => {
        const url = new URL(req.url || "/", "http://preview");
        const base=server.config.base.replace(/\/$/,"");
        const pathname=base&&url.pathname.startsWith(base+"/")?url.pathname.slice(base.length):url.pathname;
        // The registration preview never forwards accounts, email requests,
        // uploads or draft writes. This is an explicit denial, not a fake login.
        if(["/php/master-onboarding.php","/php/worker-account.php"].includes(pathname)) {
          res.statusCode=503;
          res.setHeader("Content-Type","application/json; charset=utf-8");
          res.setHeader("Cache-Control","no-store");
          res.end(JSON.stringify({error:"Doar previzualizare: înregistrarea, autentificarea și salvarea datelor sunt suspendate."}));
          return;
        }
        // Path normalization is preview-only. Production effects keep the
        // captured original control flow and original /js directory depth.
        if(req.method==="GET" && /^\/js\/[\w.-]+\.js$/.test(pathname) && base) {
          readFile(join(server.config.publicDir,pathname.slice(1)),"utf8").then(source=>{
            let code=source.replace(/\b(?:window\.)?location\.pathname\b/g,"__previewPath()");
            if(pathname==="/js/master-onboarding-form-v1.js") {
              code=code.replace(/\bhref=(\\?["'])\/(?!\/)/g,`href=$1${base}/`);
            }
            res.setHeader("Content-Type","application/javascript");
            res.setHeader("Cache-Control","no-store");
            res.end(`(function(){const base=${JSON.stringify(base)};function __previewPath(){const path=window.location.pathname;return path.startsWith(base+"/")?path.slice(base.length):path;}\n${code}\n})();`);
          }).catch(()=>next());
          return;
        }
        if(req.method!=="GET" || !["/data/categories.json","/php/category-pages.php","/php/subcategories.php","/api/banners.php","/api/content.php","/php/pricing.php","/php/daily-tips.php","/php/news.php"].includes(pathname)) return next();
        const upstream=request({hostname:"www.masterbun.ro",path:pathname+url.search,method:"GET",timeout:15000,
          headers:{"Accept":"application/json"}}, response => {
          res.statusCode=response.statusCode||502;
          res.setHeader("Content-Type",response.headers["content-type"]||"application/json");
          res.setHeader("Cache-Control","no-store");
          response.pipe(res);
        });
        upstream.on("timeout",()=>upstream.destroy(new Error("Timeout")));
        upstream.on("error",()=>{
          if(!res.headersSent)res.statusCode=502;
          if(!res.writableEnded)res.end(JSON.stringify({error:"Romanian category service unavailable"}));
        });
        upstream.end();
      });
    },
  };
}
