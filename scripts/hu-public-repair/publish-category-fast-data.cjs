"use strict";
const fs = require("node:fs"), path = require("node:path"), { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const OUT = "generated-artifacts/szakmester-category-full-audit/fast-data-release";
const ROOT = "/szakmester.hu/public_html/";
const originalAsset = "assets/index.job-map-search-only-bb716fa8ee46919f.js";
function replaceUnique(text, old, next) {
  if (text.split(old).length !== 2) throw Error("Unique release anchor not found: " + old.slice(0, 120));
  return text.replace(old, next);
}
async function prepare(client) {
  fs.mkdirSync(OUT, { recursive: true });
  const entries = [];
  for (const name of ["php/category-pages.php", "php/hu-category-public.php", originalAsset, "index.html"]) {
    const before = await read(client, ROOT + name);
    if (!before) throw Error("Missing release input " + name);
    fs.writeFileSync(OUT + "/before-" + path.basename(name), before);
    entries.push({ name, before, after: before });
  }
  const api = entries[0];
  const apiBase = execFileSync("git", ["show", "HEAD:artifacts/szakmester/public/php/category-pages.php"]);
  if (!api.before.equals(apiBase)) throw Error("The live API differs from the reviewed source baseline");
  let next;
  api.after = fs.readFileSync("artifacts/szakmester/public/php/category-pages.php");
  const publicModule = entries[1], local = fs.readFileSync("artifacts/szakmester/public/php/hu-category-public.php", "utf8");
  const children = local.match(/^            \$publicChildren=\[\];[\s\S]*?(?=^            \/\/ Only remove)/m)?.[0];
  const markup = local.match(/^                if\(\$publicChildren\)\{[\s\S]*?^                \}\n/m)?.[0];
  if (!children || !markup) throw Error("Missing approved child graph patch");
  next = replaceUnique(publicModule.before.toString(), "            // Only remove the obsolete hash bootstrap", children + "            // Only remove the obsolete hash bootstrap");
  next = replaceUnique(next, "                $crumbs[]=", markup + "                $crumbs[]=");
  publicModule.after = Buffer.from(next);
  const bundle = entries[2];
  next = replaceUnique(bundle.before.toString(),
    'if (pathname === "/api/szakmester/category-pages") {\n    try {\n      const response = await _originalFetch("/php/category-pages.php", { cache: "no-store" });',
    'if (pathname === "/api/szakmester/category-pages") {\n    try {\n      const response = await _originalFetch("/php/category-pages.php?view=summary", { cache: "no-store" });');
  next = replaceUnique(next,
    'const slug = pathname.split("/").pop();\n    try {\n      const response = await _originalFetch("/php/category-pages.php", { cache: "no-store" });\n      if (!response.ok) throw new Error("Category pages unavailable");\n      const data = await response.json();\n      const page = data.find((p) => p.slug === slug);\n      return page ? _json(page) : _json({ error: "Not found" }, 404);',
    'const slug = pathname.split("/").pop();\n    try {\n      const response = await _originalFetch("/php/category-pages.php?slug="+encodeURIComponent(slug), { cache: "no-store" });\n      if (response.status === 404) return _json({ error: "Not found" }, 404);\n      if (!response.ok) throw new Error("Category pages unavailable");\n      const page = await response.json();\n      return page && page.slug === slug ? _json(page) : _json({ error: "Not found" }, 404);');
  bundle.after = Buffer.from(next);
  bundle.name = "assets/index.category-fast-data-" + sha(bundle.after).slice(0, 12) + ".js";
  bundle.before = await read(client, ROOT + bundle.name);
  if (bundle.before && !bundle.before.equals(bundle.after)) throw Error("Existing asset collision");
  const html = entries[3];
  html.after = Buffer.from(replaceUnique(html.before.toString(), "/" + originalAsset, "/" + bundle.name));
  for (const entry of entries) {
    if (entry.name.endsWith(".php")) execFileSync("php", ["-l"], { input: entry.after });
    if (entry.name.endsWith(".js")) execFileSync("node", ["--input-type=module", "--check"], { input: entry.after });
    entry.beforeHash = entry.before ? sha(entry.before) : null;
    entry.afterHash = sha(entry.after);
    fs.writeFileSync(OUT + "/after-" + path.basename(entry.name), entry.after);
    delete entry.before; delete entry.after;
  }
  fs.writeFileSync(OUT + "/plan.json", JSON.stringify({ originalAsset, entries }, null, 2));
  console.log("Prepared HU-only payload optimization and raw child links; new asset:", bundle.name);
}
async function publish(client) {
  const plan = JSON.parse(fs.readFileSync(OUT + "/plan.json", "utf8"));
  for (const entry of plan.entries) {
    const current = await read(client, ROOT + entry.name);
    if ((current ? sha(current) : null) === entry.afterHash) continue;
    if ((current ? sha(current) : null) !== entry.beforeHash) throw Error("Concurrent change " + entry.name);
    const bytes = fs.readFileSync(OUT + "/after-" + path.basename(entry.name));
    if (sha(bytes) !== entry.afterHash) throw Error("Local stage changed");
    const stage = ROOT + entry.name + ".audit-stage";
    try {
      await client.uploadFrom(Readable.from(bytes), stage);
      if (sha(await read(client, stage)) !== entry.afterHash) throw Error("Stage mismatch");
      const immediate = await read(client, ROOT + entry.name);
      if ((immediate ? sha(immediate) : null) !== entry.beforeHash) throw Error("Concurrent edit");
      await client.rename(stage, ROOT + entry.name);
      if (sha(await read(client, ROOT + entry.name)) !== entry.afterHash) throw Error("Live mismatch");
      console.log("LIVE verified", entry.name);
    } finally { await client.remove(stage, true).catch(() => {}); }
  }
}
(async () => {
  const client = await connect();
  try { await (process.argv.includes("--publish") ? publish(client) : prepare(client)); }
  finally { client.close(); }
  if (process.argv.includes("--publish"))
    await require("./refresh-category-finder-asset.cjs").main({publish:true});
})().catch(error => { console.error(error.message); process.exitCode = 1; });
