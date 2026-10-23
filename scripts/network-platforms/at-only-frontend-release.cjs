"use strict";

// Austria-only release: never overwrite shared compatibility aliases or DE/root entries.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const dist = "artifacts/fachmeister/dist-static";
const remote = "/fachmeister.eu/public_html/";
const attr = (tag, key) => tag.match(new RegExp(`\\b${key}=["']([^"']+)["']`, "i"))?.[1];

function mainTags(html) {
  const scripts = [...html.matchAll(/<script\b[^>]*>\s*<\/script>/gi)].map(m => m[0]);
  const modules = scripts.filter(t => attr(t, "type") === "module" && /^\/assets\//.test(attr(t, "src") || ""));
  const styles = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => m[0])
    .filter(t => attr(t, "rel") === "stylesheet" && /^\/assets\/index[^/]*\.css(?:\?|$)/.test(attr(t, "href") || ""));
  if (modules.length !== 1 || styles.length !== 1) throw Error("Ambiguous frontend entry");
  return { module: modules[0], style: styles[0] };
}

function updateEntry(html, tags) {
  const old = mainTags(html);
  return patchAustrianHashRedirect(html.replace(old.module, tags.module).replace(old.style, tags.style));
}

function patchAustrianHashRedirect(html) {
  return html.replaceAll(
    "window.location.replace('/' + window.location.search + '#' + path);",
    "window.location.replace('/at/' + window.location.search + '#' + path);",
  );
}

function outputFilter(tags, nativeDemo, runtime, mapFinder) {
  const module = Buffer.from(tags.module).toString("base64");
  const style = Buffer.from(tags.style).toString("base64");
  const nativePath = nativeDemo ? Buffer.from("/" + nativeDemo).toString("base64") : "";
  const runtimePath = runtime ? Buffer.from("/" + runtime).toString("base64") : "";
  const mapPath = mapFinder ? Buffer.from("/" + mapFinder).toString("base64") : "";
  const inlineMapPattern = Buffer.from("~(<script\\b[^>]*>)([\\s\\S]*?)</script>~i").toString("base64");
  const oldHash = Buffer.from("window.location.replace('/' + window.location.search + '#' + path);").toString("base64");
  const newHash = Buffer.from("window.location.replace('/at/' + window.location.search + '#' + path);").toString("base64");
  return `<?php
declare(strict_types=1);
// Only Austrian public app documents use this immutable frontend release.
$atPath = parse_url((string)($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH);
if (is_string($atPath) && preg_match('~^/at(?:/|$)~D', $atPath)) {
    ob_start(static function (string $html): string {
        $scriptCount = 0; $styleCount = 0;
        $insertBefore = static function (string $document, string $closingTag, string $fragment): string {
            $offset = strripos($document, $closingTag);
            return $offset === false ? $document : substr($document, 0, $offset).$fragment.substr($document, $offset);
        };
        $next = preg_replace_callback('~<script\\\\b[^>]*>\\\\s*</script>~i', static function (array $match) use (&$scriptCount): string {
            if (!preg_match('~\\\\btype=["\\\\\\']module["\\\\\\']~i', $match[0])
                || !preg_match('~\\\\bsrc=["\\\\\\']/assets/[^"\\\\\\']+["\\\\\\']~i', $match[0])) return $match[0];
            $scriptCount++;
            return (string)base64_decode('${module}', true);
        }, $html);
        $next = preg_replace_callback('~<link\\\\b[^>]*>~i', static function (array $match) use (&$styleCount): string {
            if (!preg_match('~\\\\brel=["\\\\\\']stylesheet["\\\\\\']~i', $match[0])
                || !preg_match('~\\\\bhref=["\\\\\\']/assets/index[^/"\\\\\\']*\\\\.css(?:\\\\?[^"\\\\\\']*)?["\\\\\\']~i', $match[0])) return $match[0];
            $styleCount++;
            return (string)base64_decode('${style}', true);
        }, (string)$next);
        ${nativePath ? `$demoUrl = (string)base64_decode('${nativePath}', true);
        $demoCount = 0;
        $next = preg_replace_callback('~(\\\\bsrc=["\\\\\\'])/js/proba-test-ads\\\\.js(?:\\\\?[^"\\\\\\']*)?(["\\\\\\'])~i',
            static fn(array $m): string => $m[1].$demoUrl.$m[2], (string)$next, -1, $demoCount);
        if ($demoCount === 0) $next = $insertBefore((string)$next, '</head>', '<script defer src="'.$demoUrl.'"></script>');` : ""}
        ${runtimePath ? `$runtimeUrl = (string)base64_decode('${runtimePath}', true);
        $next = $insertBefore((string)$next, '</body>', '<script defer src="'.$runtimeUrl.'"></script>');` : ""}
        ${mapPath ? `// The PHP shell also embeds its old map runtime inline. Retire
        // only that explicitly owned standalone module, never other scripts.
        $next = preg_replace_callback((string)base64_decode('${inlineMapPattern}', true),
            static function(array $m): string {
                if (str_contains($m[1], 'data-unified-map-search=')
                    && str_contains($m[1], 'data-site="fachmeister"')
                    && str_starts_with(ltrim($m[2]), '/* Unified map search; preserves country ownership and all existing navigation. */')
                    && str_contains($m[2], 'NetworkMapFinderControllerActive')) return '';
                return $m[0];
            }, (string)$next);
        $next = str_replace('/js/map-finder.js', (string)base64_decode('${mapPath}', true), (string)$next);` : ""}
        // Keep Austrian hash routing under /at/. A redirect to / would load
        // the intentionally unchanged country chooser and its older bundle.
        $next = str_replace((string)base64_decode('${oldHash}', true), (string)base64_decode('${newHash}', true), (string)$next);
        return $scriptCount === 1 && $styleCount === 1 ? (string)$next : $html;
    });
}
`;
}

function patchDispatcher(php, helper) {
  const marker = /\/\* AT_FRONTEND_ENTRY_START \*\/[\s\S]*?\/\* AT_FRONTEND_ENTRY_END \*\//g;
  const block = `/* AT_FRONTEND_ENTRY_START */\nrequire_once __DIR__ . '/${helper}';\n/* AT_FRONTEND_ENTRY_END */`;
  const matches = [...php.matchAll(marker)];
  if (matches.length > 1) throw Error("Ambiguous AT dispatcher hook");
  if (matches.length === 1) return php.replace(marker, block);
  const start = php.match(/^<\?php\s*(?:declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;\s*)?/);
  if (!start) throw Error("Unsupported PHP dispatcher");
  return php.slice(0, start[0].length) + "\n" + block + "\n" + php.slice(start[0].length);
}

async function collectEntries(client, dir = "at", depth = 0) {
  if (!/^at(?:\/|$)/.test(dir) || depth > 7) throw Error("AT entry traversal escaped scope");
  const out = [];
  for (const item of await client.list(remote + dir)) {
    if (item.name === "." || item.name === ".." || item.name.startsWith(".")) continue;
    if (item.name.includes("/") || item.isSymbolicLink) throw Error("Unsafe remote entry");
    const name = dir + "/" + item.name;
    if (item.isDirectory) {
      if (/^(?:admin|admin-data|data|php|uploads|private|services)$/i.test(item.name)) continue;
      out.push(...await collectEntries(client, name, depth + 1));
    } else if (/\.html$/i.test(item.name)) out.push(name);
    if (out.length > 3000) throw Error("Unexpected AT entry count");
  }
  return out;
}

async function assets() {
  const manifest = JSON.parse(await fs.readFile(dist + "/.vite/manifest.json", "utf8"));
  const names = new Set();
  for (const row of Object.values(manifest)) {
    for (const name of [row.file, ...(row.css || []), ...(row.assets || [])]) {
      if (!name || !name.startsWith("assets/") || name.includes("..")) throw Error("Unsafe build asset");
      names.add(name);
    }
  }
  const result = new Map();
  for (const name of names) result.set(name, await fs.readFile(dist + "/" + name));
  return result;
}

async function main() {
  const live = process.argv.includes("--live");
  const tags = mainTags(await fs.readFile(dist + "/index.static.html", "utf8"));
  const files = await assets();
  for (const name of [
    "hero-fachbetrieb-tischler.webp", "hero-auftrag-gartenarbeit.webp",
    "hero-arbeitssuche-handwerk.webp", "hero-meisteranzeigen-planung.webp", "hero-markt-werkstatt.webp",
  ]) {
    files.set("images/" + name, await fs.readFile("artifacts/fachmeister/public/images/" + name));
  }
  const demoBytes = await fs.readFile("artifacts/fachmeister/public/js/proba-test-ads.js");
  const demoName = "js/proba-test-ads-at-" + sha(demoBytes).slice(0, 16) + ".js";
  files.set(demoName, demoBytes);
  const runtimeBytes = await fs.readFile("artifacts/fachmeister/public/js/at-public-runtime.js");
  const runtimeName = "js/at-public-runtime-" + sha(runtimeBytes).slice(0, 16) + ".js";
  files.set(runtimeName, runtimeBytes);
  const client = await connect();
  const plans = [], guards = new Map();
  const reportDir = "generated-artifacts/fachmeister-at-release";
  await fs.mkdir(reportDir, { recursive: true });
  async function unchanged(name, before) {
    const current = await read(client, remote + name);
    if ((current ? sha(current) : null) !== (before ? sha(before) : null)) {
      throw Error("Concurrent edit: " + name);
    }
  }
  async function put(name, bytes, before) {
    await unchanged(name, before);
    await client.ensureDir(remote + path.posix.dirname(name));
    const stage = remote + name + ".at-ui-stage";
    try {
      await client.uploadFrom(Readable.from(bytes), stage);
      if (sha(await read(client, stage)) !== sha(bytes)) throw Error("Staging mismatch: " + name);
      await unchanged(name, before);
      await client.rename(stage, remote + name);
      if (sha(await read(client, remote + name)) !== sha(bytes)) throw Error("Readback mismatch: " + name);
    } finally { await client.remove(stage, true).catch(() => {}); }
  }
  try {
    for (const name of ["index.html", "de/index.html", "de/arbeitssuchende/index.html"]) {
      guards.set(name, await read(client, remote + name));
    }
    const liveBefore = new Map();
    for (const pathname of ["/", "/de/", "/de/arbeitssuchende/"]) {
      const response = await fetch("https://www.fachmeister.eu" + pathname, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw Error("Protected public route unavailable: " + pathname);
      liveBefore.set(pathname, mainTags(await response.text()));
    }
    const entries = await collectEntries(client);
    for (const name of entries) {
      const before = await read(client, remote + name);
      if (!before) throw Error("Missing AT entry: " + name);
      // Non-app standalone documents retain their own renderer.
      if (!/<script\b[^>]*type=["']module["'][^>]*src=["']\/assets\//i.test(before.toString())
        && !/<script\b[^>]*src=["']\/assets\/[^"']+["'][^>]*type=["']module["']/i.test(before.toString())) continue;
      const next = Buffer.from(updateEntry(before.toString(), tags));
      if (!before.equals(next)) plans.push({ name, before, next });
    }
    const helperBytes = Buffer.from(outputFilter(tags, demoName, runtimeName));
    const helperName = "php/at-frontend-assets-" + sha(helperBytes).slice(0, 16) + ".php";
    files.set(helperName, helperBytes);
    const dispatcherBefore = await read(client, remote + "index.php");
    if (!dispatcherBefore) throw Error("Missing shared dispatcher");
    const dispatcherNext = Buffer.from(patchDispatcher(dispatcherBefore.toString(), helperName));
    if (!dispatcherBefore.equals(dispatcherNext)) {
      plans.push({ name: "index.php", before: dispatcherBefore, next: dispatcherNext });
    }
    for (const [name, next] of files) {
      const before = await read(client, remote + name);
      // A hashed name is immutable: changing old aliases could affect DE.
      if (before && !before.equals(next)) throw Error("Existing shared asset collision: " + name);
    }
    for (const [name, bytes] of [[helperName, helperBytes], ["index.php", dispatcherNext]]) {
      const lint = reportDir + "/lint/" + path.basename(name);
      await fs.mkdir(path.dirname(lint), { recursive: true });
      await fs.writeFile(lint, bytes);
      execFileSync("php", ["-l", lint], { stdio: "pipe" });
    }
    const report = { scope: "AT only", live, entries: plans.map(p => p.name), assets: [...files.keys()], protected: [...guards.keys()] };
    await fs.writeFile(reportDir + "/plan.json", JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    if (!live) return;
    for (const [name, next] of files) {
      if (!await read(client, remote + name)) await put(name, next, null);
    }
    for (const plan of plans) {
      const backup = reportDir + "/before/" + plan.name;
      await fs.mkdir(path.dirname(backup), { recursive: true });
      await fs.writeFile(backup, plan.before);
      await put(plan.name, plan.next, plan.before);
      console.log("Verified AT entry: " + plan.name);
    }
    for (const [name, before] of guards) await unchanged(name, before);
    const origin = "https://www.fachmeister.eu";
    for (const pathname of ["/at/", "/at/arbeitssuchende/", "/at/fachbetriebssuche/", "/at/auftraege/", "/de/"]) {
      const response = await fetch(origin + pathname, { signal: AbortSignal.timeout(30000) });
      const html = await response.text();
      if (!response.ok) throw Error("Live route failed: " + pathname);
      if (pathname.startsWith("/at/") && !html.includes(attr(tags.module, "src"))) {
        throw Error("AT route still uses an older bundle: " + pathname);
      }
    }
    for (const [pathname, before] of liveBefore) {
      const response = await fetch(origin + pathname, { signal: AbortSignal.timeout(30000) });
      const after = mainTags(await response.text());
      if (!response.ok || after.module !== before.module || after.style !== before.style) {
        throw Error("Protected public frontend changed: " + pathname);
      }
    }
    const oldHelper = dispatcherBefore.toString().match(/\/\* AT_FRONTEND_ENTRY_START \*\/\s*require_once __DIR__ \. '\/(php\/at-frontend-assets-[a-f0-9]{16}\.php)';/);
    if (oldHelper && oldHelper[1] !== helperName) {
      // Only this release's now-unreferenced PHP hook is obsolete. Older shared
      // JS/CSS aliases remain in use by DE and must never be removed.
      await client.remove(remote + oldHelper[1], true);
      console.log("Removed unused previous AT hook: " + oldHelper[1]);
    }
    console.log("AT release verified; shared aliases, root chooser and DE entry bytes unchanged.");
  } finally { client.close(); }
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { mainTags, updateEntry, outputFilter, patchDispatcher, patchAustrianHashRedirect, collectEntries, assets };
