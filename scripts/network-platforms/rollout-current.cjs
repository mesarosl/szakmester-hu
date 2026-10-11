/* Country-specific, guarded rollout of existing shared features.
 * Never visits or writes Italy, private stores, authentication or taxonomy.
 */
"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Readable, Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const ROOT = path.resolve(__dirname, "../..");
const TARGETS = {
  szakmester: "szakmester.hu",
  fachmeister: "fachmeister.eu", mojmajstor: "mojmajstor.eu",
  werkbijons: "werkbijons.eu", masterbun: "masterbun.ro", dobrymistrz: "dobrymistrz.pl",
};
const SHARED = [
  "js/network-ad-slider.js", "js/ad-slider-editor.js", "js/admin-network.js",
  "js/map-finder.js", "js/network-partner-flags.js",
  "js/master-video-registration.js", "js/master-video-bootstrap.js",
  "js/paid-ads.js", "js/community-forms.js", "js/package-modern.js",
  "js/category-manager.js", "js/profile-busy-notice-v1.js",
  "js/banner-studio-live.js", "js/brand-compat-v1.js",
  "js/public-launch-v1.js", "js/platform-slogan.js",
  "js/master-finder-slider.js", "js/platform-shell-v1.js",
  "js/job-board-hero-copy.js", "js/online-market-identity.js",
  "js/category-scenes-slider.js",
  "js/tyre-guide-loader.js", "js/tips-paper-theme-loader.js",
  "js/country-surface-parity.js", "css/country-surface-parity.css",
  "js/registration-loader.js", "js/registration-context.js", "js/registration-gate-copy.js",
  "js/registration-copy.js", "js/registration-page.js", "js/registration-integration.js", "css/registration-page.css",
  "css/admin-network.css", "css/platform-shell-v1.css",
  "css/brand-compat-v1.css", "css/public-launch-v1.css",
  "css/master-video-registration.css", "css/community-forms.css",
  "css/package-modern.css", "css/package-panels.css",
  "css/master-finder-slider.css", "css/category-scenes-slider.css",
  "css/job-board-hero-copy.css", "css/ad-slider-editor.css",
  "css/ad-slider-trial.css", "css/category-manager.css",
  "assets/fonts/sos-inter-latin.woff2", "assets/fonts/sos-inter-latin-ext.woff2",
];
const PROTECTED = [
  ".htaccess", "index.php", "php/submit.php", "php/worker-account-core.php",
  "php/master-account-service.php", "php/admin-controller.php", "admin/index.php",
  "data/categories.json", "data/masters.json", "data/workers.json",
  "data/site-settings.json", "admin-data/approved-masters.json",
  "admin-data/master-packages.json", "admin-data/moderators.json",
];
const digest = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
async function read(client, root, file) {
  const chunks = [];
  try {
    await client.downloadTo(new Writable({ write(bytes, _, done) { chunks.push(bytes); done(); } }), root + "/" + file);
    return Buffer.concat(chunks);
  } catch (error) { if (error.code === 550) return null; throw error; }
}
function patchEntry(html, version) {
  if (!/<\/head>/i.test(html) || !/<\/body>/i.test(html)) return null;
  const refresh = new Set([...SHARED, "js/country-current-bridge.js", "js/package-panels.js", "js/job-seeker-layout-v1.js"]);
  let after = html.replace(/((?:src|href)\s*=\s*["'])([^"']+)(["'])/gi, (all, start, url, end) => {
    if (/^(?:https?:|data:|\/\/)/i.test(url)) return all;
    const pathname = url.split(/[?#]/)[0].replace(/^%BASE_URL%/, "").replace(/^(?:\.\/|\/)/, "");
    return refresh.has(pathname) ? start + url.split(/[?#]/)[0] + "?v=" + version + end : all;
  });
  const existing = new Set([...after.matchAll(/<script\b[^>]*src=["']([^"']+)["']/gi)]
    .map(match => match[1].split(/[?#]/)[0].replace(/^%BASE_URL%/, "").replace(/^(?:\.\/|\/)/, "")));
  // Existing multilingual renderers own their sections; do not replace React,
  // introduce Hungarian-only pages or create new registration/account services.
  const loaders = [
    ["js/platform-slogan.js", 'data-platform-slogan="true"'],
    ["js/master-video-bootstrap.js", ""],
    ["js/online-market-identity.js", ""],
    ["js/community-forms.js", 'data-base=""'],
    ["js/package-modern.js", ""],
    ["js/profile-busy-notice-v1.js", ""],
    ["js/country-current-bridge.js", ""],
    ["js/registration-loader.js", ""],
  ].filter(([file]) => !existing.has(file))
    .map(([file, attributes]) => `<script defer ${attributes} src="/${file}?v=${version}"></script>`).join("\n");
  if (loaders) after = after.replace(/<\/body>/i, loaders + "\n</body>");
  return after;
}
function previewEntry(html) {
  const shared = new Set([...SHARED, "js/country-current-bridge.js", "js/package-panels.js", "js/job-seeker-layout-v1.js"]);
  return html.replace(/((?:src|href)\s*=\s*["'])([^"']+)(["'])/gi, (all, start, url, end) => {
    if (/^(?:https?:|data:|\/\/)/i.test(url)) return all;
    const file = url.split(/[?#]/)[0].replace(/^%BASE_URL%/, "").replace(/^(?:\.\/|\/)/, "");
    return shared.has(file) || /^(?:js|css|images|fonts|flags|icons|assets\/fonts)\//.test(file)
      ? start + "./" + file + url.slice(url.split(/[?#]/)[0].length) + end : all;
  });
}
function rootDocumentAssets(html) {
  return html.replace(/((?:src|href)\s*=\s*["'])([^"']+)(["'])/gi,(all,start,url,end)=>{
    if (/^(?:\/|https?:|data:|#)/i.test(url))return all;
    const file=url.replace(/^\.\//,"").split(/[?#]/)[0];
    return /^(?:assets|js|css|images|fonts|flags|icons)\//.test(file)
      || /^(?:favicon\.(?:ico|svg|png)|site\.webmanifest|manifest\.webmanifest)$/.test(file)
      ? start+"/"+url.replace(/^\.\//,"")+end : all;
  });
}
async function rollout(site, live, assetsOnly = false, rootOnly = false, registrationPages = false) {
  if (!Object.hasOwn(TARGETS, site)) throw Error("Not an authorized country target; Italy is excluded.");
  const domain = TARGETS[site], remote = `/${domain}/public_html`;
  const backup = await fs.mkdtemp("/tmp/country-current-" + site + "-");
  await fs.chmod(backup, 0o700);
  const client = new ftp.Client(60000);
  const changed = [], guards = {}, entries = [], payloads = [];
  const versionFiles = ["current-loader.js", "country-current-bridge.js", "country-surface-parity.js", "country-surface-parity.css",
    "registration-loader.js","registration-context.js","registration-gate-copy.js","registration-copy.js","registration-page.js","registration-integration.js","registration-page.css"];
  const version = "country-current-20261011-" + digest(Buffer.concat(await Promise.all(versionFiles.map(file => fs.readFile(path.join(__dirname, file)))))).slice(0, 10);
  async function publish(file, bytes, before) {
    if (before?.equals(bytes)) return;
    const current = await read(client, remote, file);
    if ((current ? digest(current) : null) !== (before ? digest(before) : null)) throw Error("Concurrent edit: " + file);
    if (before) {
      const dest = path.join(backup, "before", file);
      await fs.mkdir(path.dirname(dest), {recursive:true, mode:0o700});
      await fs.writeFile(dest, before, {mode:0o600});
    }
    const stage = file + ".release-" + crypto.randomUUID();
    try {
      await client.ensureDir(remote + "/" + path.posix.dirname(file));
      await client.uploadFrom(Readable.from(bytes), remote + "/" + stage);
      if (digest(await read(client, remote, stage)) !== digest(bytes)) throw Error("Staged bytes differ: " + file);
      const fresh = await read(client, remote, file);
      if ((fresh ? digest(fresh) : null) !== (before ? digest(before) : null)) throw Error("Concurrent edit: " + file);
      await client.rename(remote + "/" + stage, remote + "/" + file);
      changed.push({file, before, bytes});
      if (digest(await read(client, remote, file)) !== digest(bytes)) throw Error("Readback differs: " + file);
    } finally { await client.remove(remote + "/" + stage).catch(() => {}); }
  }
  try {
    await client.access({host:process.env.FTP_HOST, user:process.env.FTP_USER,
      password:process.env.FTP_PASSWORD, secure:true, secureOptions:{rejectUnauthorized:true}});
    // No ensureDir on the domain root: only established sites are allowed.
    await client.list(remote);
    for (const file of PROTECTED) {
      const before = await read(client, remote, file);
      guards[file] = before ? digest(before) : null;
    }
    const sourceFiles = new Set([...SHARED, "js/package-panels.js", "js/job-seeker-layout-v1.js"]);
    for (const loader of ["js/tyre-guide-loader.js", "js/tips-paper-theme-loader.js"]) {
      const source = await fs.readFile(path.join(ROOT, "artifacts", site, "public", loader), "utf8").catch(e => {
        if (e.code === "ENOENT") return ""; throw e;
      });
      for (const match of source.matchAll(/["']((?:js|css)\/[\w-]+\.(?:js|css))["']/g)) sourceFiles.add(match[1]);
    }
    for (const file of sourceFiles) {
      const local = path.join(ROOT, "artifacts", site, "public", file);
      let bytes;
      try {
        bytes = await fs.readFile(file.includes("country-surface-parity") || /^(?:js|css)\/registration-/.test(file) ? path.join(__dirname, path.basename(file)) : local);
      } catch (e) { if (e.code === "ENOENT") continue; throw e; }
      if (file === "js/platform-shell-v1.js") {
        const marker = bytes.indexOf(Buffer.from("/* COUNTRY_CURRENT_LOADER"));
        if (marker >= 0) bytes = bytes.subarray(0, marker);
        bytes = Buffer.concat([Buffer.from(bytes.toString().trimEnd() + "\n"), await fs.readFile(path.join(__dirname, "current-loader.js"))]);
      }
      const primary = await fs.readFile(path.join(ROOT, "artifacts/szakmester/public", file)).catch(e => {
        if (e.code === "ENOENT") return null; throw e;
      });
      // Localized country code wins. Only already identical shared sources can
      // be promoted as primary bytes; no country literal is erased.
      if (SHARED.includes(file) && primary && !primary.equals(bytes)) {
        console.log(JSON.stringify({site, preservedLocalizedSource:file}));
      }
      payloads.push({file, bytes, before:await read(client, remote, file)});
    }
    const bridge = await fs.readFile(path.join(__dirname, "country-current-bridge.js"));
    payloads.push({file:"js/country-current-bridge.js", bytes:bridge,
      before:await read(client, remote, "js/country-current-bridge.js")});
    async function collect(dir, depth = 0) {
      if (depth > 5) return;
      for (const row of await client.list(remote + (dir ? "/" + dir : ""))) {
        const file = (dir ? dir + "/" : "") + row.name;
        if (row.isDirectory && !/^(?:admin|admin-data|php|api|data|assets|js|css|images|fonts|flags|uploads|backups|_private|reference|mirror|premium-shop|master|services|media|icons|job-seeker-resources|job-seeker-tests)$/.test(row.name) && !row.name.startsWith(".")) {
          await collect(file, depth + 1);
        } else if (row.isFile && /\.html$/i.test(row.name)) {
          const before = await read(client, remote, file), html = before.toString();
          // Leave redirects and unrelated landing pages untouched.
          if (!/type=["']module["']|\/assets\/[^"']+\.js/.test(html)) continue;
          const after = patchEntry(html, version);
          if (after !== null) entries.push({file, before, bytes:Buffer.from(after)});
        }
      }
    }
    if (!assetsOnly && rootOnly) {
      const before = await read(client, remote, "index.html");
      if (!before) throw Error("Existing homepage required.");
      const after = patchEntry(before.toString(), version);
      if (!after) throw Error("Existing HTML shell required.");
      entries.push({file:"index.html", before, bytes:Buffer.from(after)});
    } else if (!assetsOnly) await collect("");
    if (!assetsOnly && !entries.some(row => row.file === "index.html")) throw Error("Established React homepage required.");
    if (registrationPages) {
      const registry = {exports:{}};
      require("node:vm").runInNewContext(await fs.readFile(path.join(__dirname,"registration-context.js"),"utf8"),
        {module:registry,URLSearchParams,globalThis:{}});
      const {families,roles}=registry.exports;
      const template=entries.find(row=>row.file==="index.html");
      if(!template)throw Error("Established homepage is required for registration pages.");
      for(const [,prefix,locale] of families[site].markets) {
        const definition=roles[locale]||roles.south;
        for(const slug of ["",...definition.slice(1)]) {
          const route=prefix+"/"+definition[0]+(slug?"/"+slug:"");
          const file=route.replace(/^\//,"")+"/index.html";
          const before=await read(client,remote,file);
          let html=before?before.toString():template.bytes.toString();
          if(!before || html.includes("<script>if(!location.hash)location.hash="))html=rootDocumentAssets(html);
          const after=patchEntry(html,version);
          // Existing PHP gates and redirect-only entries are not replaced.
          if(!after)continue;
          const bootstrap=before?"":`<script>if(!location.hash)location.hash=${JSON.stringify(route)};</script>\n`;
          const bytes=Buffer.from(bootstrap?after.replace(/<\/head>/i,bootstrap+"</head>"):after);
          entries.push({file,before,bytes});
        }
      }
    }
    const planned = [...payloads, ...entries].filter(row => !row.before?.equals(row.bytes));
    const receipt = {site, domain, version, entryCount:entries.length,
      changes:planned.map(row => ({file:row.file, before:row.before ? digest(row.before) : null, after:digest(row.bytes)})),
      protectedFiles:guards, italyExcluded:true, publicParityComplete:false};
    await fs.writeFile(path.join(backup, "receipt.json"), JSON.stringify(receipt, null, 2), {mode:0o600});
    if (!live) { console.log(JSON.stringify({site, auditOnly:true, planned:planned.length, entries:entries.length, backup})); return; }
    // Dependencies first; all HTML entries activate only verified public bytes.
    payloads.sort((a,b) => {
      const rank = file => file === "js/country-current-bridge.js" ? 0 : file === "js/platform-shell-v1.js" ? 3 : /-loader\.js$/.test(file) ? 2 : 1;
      return rank(a.file) - rank(b.file);
    });
    for (const row of payloads) await publish(row.file, row.bytes, row.before);
    const url = `https://www.${domain}/js/country-current-bridge.js?v=${version}`;
    const response = await fetch(url, {signal:AbortSignal.timeout(30000), cache:"no-store"});
    if (!response.ok || digest(Buffer.from(await response.arrayBuffer())) !== digest(bridge)) throw Error("HTTPS bridge verification failed.");
    for (const row of entries) await publish(row.file, row.bytes, row.before);
    for (const [file, expected] of Object.entries(guards)) {
      const now = await read(client, remote, file);
      if ((now ? digest(now) : null) !== expected) throw Error("Protected source changed: " + file);
    }
    for (const row of entries) {
      const response = await fetch(`https://www.${domain}/${row.file}?release=${version}`, {signal:AbortSignal.timeout(30000), cache:"no-store"});
      if (!response.ok || !(await response.text()).includes("country-current-bridge.js")) throw Error("HTTPS entry verification failed: " + row.file);
    }
    await fs.writeFile(path.join(ROOT, "artifacts", site, "public/js/country-current-bridge.js"), bridge);
    for (const row of payloads) {
      if (row.file === "js/platform-shell-v1.js" || row.file.includes("country-surface-parity") || /^(?:js|css)\/registration-/.test(row.file)) {
        await fs.writeFile(path.join(ROOT, "artifacts", site, "public", row.file), row.bytes);
      }
    }
    for (const row of entries) {
      const file = path.join(ROOT, "artifacts", site, row.file === "index.html" ? "index.html" : "public/" + row.file);
      try {
        const local = await fs.readFile(file, "utf8"), updated = patchEntry(local, version);
        if (updated) await fs.writeFile(file, row.file === "index.html" ? previewEntry(updated) : updated);
      } catch (e) { if (e.code !== "ENOENT") throw e; }
    }
    receipt.httpsVerified = true;
    await fs.writeFile(path.join(backup, "receipt.json"), JSON.stringify(receipt, null, 2), {mode:0o600});
    console.log(JSON.stringify({site, published:changed.length, entries:entries.length, protectedUnchanged:true, httpsVerified:true, backup}));
  } catch (error) {
    // Restore only this release's bytes, never a concurrent edit or store.
    for (const row of changed.reverse()) {
      try {
        const now = await read(client, remote, row.file);
        if (!now || digest(now) !== digest(row.bytes)) continue;
        if (!row.before) await client.remove(remote + "/" + row.file);
        else await client.uploadFrom(Readable.from(row.before), remote + "/" + row.file);
      } catch { console.error("Recovery needs review: " + site + "/" + row.file); }
    }
    throw error;
  } finally { client.close(); }
}
if (require.main === module) rollout(process.argv[2], process.argv.includes("--live"), process.argv.includes("--assets-only"), process.argv.includes("--root-only"), process.argv.includes("--registration-pages"))
  .catch(error => { console.error(error.message.replace(/password|credential|token/gi, "private")); process.exitCode=1; });
module.exports = {patchEntry, previewEntry, TARGETS};
