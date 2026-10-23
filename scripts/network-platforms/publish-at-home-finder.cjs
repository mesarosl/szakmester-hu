"use strict";
// AT-only app assets and endpoint. Root's app bundle remains unchanged: an
// early, AT-hash-only bridge sends legacy Austrian bookmarks to the AT entry.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const { mainTags, updateEntry, outputFilter, patchDispatcher, collectEntries, assets } = require("./at-only-frontend-release.cjs");
const root = "/fachmeister.eu/public_html/";
const sourceCopy = process.argv.includes("--source-copy");
const out = sourceCopy
  ? "generated-artifacts/fachmeister-full-copy/release"
  : "generated-artifacts/fachmeister-at-finder";
const apply = process.argv.includes("--apply");
const bridge = `<script data-at-canonical-home>(function(){if(location.pathname==="/"&&/^#\\/at(?:[/?]|$)/.test(location.hash))location.replace("/at/"+location.search+location.hash)})();</script>`;
function patchRoot(html) {
  if (html.includes("data-at-canonical-home")) {
    const parts = html.match(/<script data-at-canonical-home>[\s\S]*?<\/script>/g) || [];
    if (parts.length !== 1) throw Error("Ambiguous AT canonical bridge");
    return html.replace(parts[0], bridge);
  }
  if (html.split("</head>").length !== 2) throw Error("Ambiguous root head");
  return html.replace("</head>", bridge + "\n</head>");
}
async function main() {
  if (sourceCopy && apply) {
    let acceptance;
    try {
      acceptance = JSON.parse(await fs.readFile(
        "generated-artifacts/fachmeister-full-copy/source-acceptance.json", "utf8"));
    } catch {
      throw Error("AT full-copy release blocked: no complete paired source acceptance exists");
    }
    const required = ["home", "categories", "masters", "customer-jobs", "workers",
      "tips", "about", "contact", "master-ads", "shop", "sos"];
    const dimensions = ["sourceContent", "sectionOrder", "navigation", "controls", "responsive"];
    if (acceptance.status !== "passed" || !Array.isArray(acceptance.pages)
      || required.some(page => {
        const rows = acceptance.pages.filter(row => row.page === page);
        return rows.length !== 1 || dimensions.some(key => rows[0][key] !== true)
          || typeof rows[0].evidence !== "string" || !rows[0].evidence.startsWith("generated-artifacts/");
      })) {
      throw Error("AT full-copy release blocked: all eleven source surfaces and controls must pass");
    }
    const built = mainTags(await fs.readFile("artifacts/fachmeister/dist-static/index.static.html", "utf8"));
    if (JSON.stringify(acceptance.buildTags) !== JSON.stringify(built)) {
      throw Error("AT full-copy acceptance belongs to a different frontend build");
    }
  }
  await fs.mkdir(out, { recursive: true });
  const reviewed = apply ? JSON.parse(await fs.readFile(out + "/plan.json", "utf8")) : null;
  const tags = mainTags(await fs.readFile("artifacts/fachmeister/dist-static/index.static.html", "utf8"));
  const files = await assets();
  for (const name of ["hero-fachbetrieb-tischler.webp", "hero-auftrag-gartenarbeit.webp",
    "hero-arbeitssuche-handwerk.webp", "hero-meisteranzeigen-planung.webp", "hero-markt-werkstatt.webp"]) {
    files.set("images/" + name, await fs.readFile("artifacts/fachmeister/public/images/" + name));
  }
  const native = {};
  for (const name of ["proba-test-ads", "at-public-runtime", "map-finder"]) {
    const bytes = await fs.readFile("artifacts/fachmeister/public/js/" + name + ".js");
    execFileSync("node", ["--check"], { input: bytes });
    native[name] = "js/" + name + "-at-" + sha(bytes).slice(0, 16) + ".js";
    files.set(native[name], bytes);
  }
  const endpointName = "php/at-map-activity.php";
  const mutableEndpoints = new Set([endpointName]);
  if (sourceCopy) {
    for (const name of ["context", "core", "public-workers", "search", "offers"]) {
      mutableEndpoints.add(`php/at-employment-${name}.php`);
    }
    // An explicit inventory prevents a new source component from shipping
    // without its images/fonts, or a public-folder walk from copying data.
    const extra = JSON.parse(await fs.readFile(
      "generated-artifacts/fachmeister-full-copy/public-assets.json", "utf8"));
    if (!Array.isArray(extra) || extra.some(name => typeof name !== "string"
      || !/^(?:images|fonts|icons)\/[a-zA-Z0-9_./-]+\.(?:webp|png|jpg|jpeg|svg|woff2?|avif)$/i.test(name)
      || name.split("/").some(part => part === "." || part === ".." || part === ""))) {
      throw Error("Invalid explicit AT source asset inventory");
    }
    for (const name of [...new Set(extra)].sort()) {
      files.set(name, await fs.readFile("artifacts/fachmeister/public/" + name));
    }
  }
  for (const name of mutableEndpoints) {
    const endpoint = await fs.readFile("artifacts/fachmeister/public/" + name);
    execFileSync("php", ["-l"], { input: endpoint });
    files.set(name, endpoint);
  }
  const helper = Buffer.from(outputFilter(tags, native["proba-test-ads"], native["at-public-runtime"], native["map-finder"]));
  execFileSync("php", ["-l"], { input: helper });
  const helperName = "php/at-frontend-assets-" + sha(helper).slice(0, 16) + ".php";
  files.set(helperName, helper);
  let client = await connect();
  try {
    const plans = [];
    for (const [name, next] of files) {
      const before = await read(client, root + name);
      if (before && !before.equals(next) && !mutableEndpoints.has(name)) throw Error("Immutable asset collision: " + name);
      plans.push({ name, before, next });
    }
    const dispatcher = await read(client, root + "index.php");
    const entry = await read(client, root + "index.html");
    if (!dispatcher || !entry) throw Error("Missing live dispatcher/entry");
    const nextDispatcher = Buffer.from(patchDispatcher(dispatcher.toString(), helperName));
    execFileSync("php", ["-l"], { input: nextDispatcher });
    plans.push({ name: "index.html", before: entry, next: Buffer.from(patchRoot(entry.toString())) });
    // Publish dispatcher last: all immutable assets and the endpoint exist first.
    for (const name of await collectEntries(client)) {
      const before = await read(client, root + name);
      if (!before) throw Error("Missing AT entry");
      if (!/<script\b[^>]*type=["']module["'][^>]*src=["']\/assets\//i.test(before.toString())
        && !/<script\b[^>]*src=["']\/assets\/[^"']+["'][^>]*type=["']module["']/i.test(before.toString())) continue;
      plans.push({ name, before, next: Buffer.from(updateEntry(before.toString(), tags)) });
    }
    plans.push({ name: "index.php", before: dispatcher, next: nextDispatcher });
    const protectedNames = ["de/index.html", "de/arbeitssuchende/index.html", "js/map-finder.js",
      "js/proba-test-ads.js", "data/proba-test-ads.json", "css/proba-test-ads.css"];
    const protectedRows = [];
    for (const name of protectedNames) protectedRows.push({ name, before: await read(client, root + name) });
    const routeGuards = {};
    for (const path of ["/", "/de/", "/de/arbeitssuchende/"]) {
      const response = await fetch("https://www.fachmeister.eu" + path, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw Error("Protected route unavailable: " + path);
      routeGuards[path] = mainTags(await response.text());
    }
    const report = { applied: apply, at: new Date().toISOString(), helperName, native, tags,
      files: plans.map(p => ({ name: p.name, before: p.before ? sha(p.before) : null, after: sha(p.next) })),
      protected: protectedRows.map(p => ({ name: p.name, sha256: p.before ? sha(p.before) : null })),
      routeGuards };
    if (reviewed) {
      if (JSON.stringify(reviewed.files) !== JSON.stringify(report.files) ||
          JSON.stringify(reviewed.protected) !== JSON.stringify(report.protected) ||
          JSON.stringify(reviewed.routeGuards) !== JSON.stringify(report.routeGuards)) throw Error("Live/source baseline differs from reviewed dry run");
    }
    for (const p of plans) {
      if (p.before?.equals(p.next)) continue;
      const flat = p.name.replaceAll("/", "__");
      if (p.before) await fs.writeFile(out + "/before-" + flat, p.before);
      await fs.writeFile(out + "/after-" + flat, p.next);
    }
    if (apply) {
      client.close();
      for (const p of plans) {
        if (p.before?.equals(p.next)) continue;
        client = await connect();
        try {
        console.log("Publishing verified AT file: " + p.name);
        const current = await read(client, root + p.name);
        if ((current ? sha(current) : null) !== (p.before ? sha(p.before) : null)) throw Error("Concurrent remote change: " + p.name);
        const stage = root + p.name + ".at-finder-stage";
        try {
          await client.ensureDir(root + path.posix.dirname(p.name));
          // Bounded chunks avoid a single multi-megabyte TLS stream write.
          const chunks = (function* () {
            for (let offset = 0; offset < p.next.length; offset += 65536) yield p.next.subarray(offset, offset + 65536);
          })();
          await client.uploadFrom(Readable.from(chunks), stage);
          if (sha(await read(client, stage)) !== sha(p.next)) throw Error("Staged asset mismatch");
          await client.rename(stage, root + p.name);
          if (sha(await read(client, root + p.name)) !== sha(p.next)) throw Error("Published asset mismatch");
        } finally { await client.remove(stage).catch(() => {}); }
        } finally { client.close(); }
      }
      client = await connect();
      for (const p of protectedRows) {
        const current = await read(client, root + p.name);
        if ((current ? sha(current) : null) !== (p.before ? sha(p.before) : null)) throw Error("Protected file changed: " + p.name);
      }
      for (const [path, baseline] of Object.entries(routeGuards)) {
        const response = await fetch("https://www.fachmeister.eu" + path, { signal: AbortSignal.timeout(30000) });
        if (!response.ok || JSON.stringify(mainTags(await response.text())) !== JSON.stringify(baseline)) throw Error("Protected app bundle changed: " + path);
      }
    }
    await fs.writeFile(out + (apply ? "/release.json" : "/plan.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ applied: apply, helperName, changed: plans.filter(p => !p.before?.equals(p.next)).map(p => p.name),
      immutableAssets: files.size, protectedFiles: protectedNames.length, protectedRoutes: Object.keys(routeGuards) }, null, 2));
  } finally { client.close(); }
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { patchRoot };
