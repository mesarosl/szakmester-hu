const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const activation = require("./activation.json");
const frontendOnly = require("./frontend-only.json");
const { routing, phpHook, activatedConfig } = require("./integration.cjs");
const sha = value => crypto.createHash("sha256").update(value).digest("hex");

async function run() {
  const baselineDir = process.argv[2];
  if (!baselineDir) throw Error("Reviewed baseline directory required");
  const manifest = JSON.parse(await fs.readFile(path.join(baselineDir, "manifest.json"), "utf8"));
  const client = new ftp.Client(30000);
  let receipts = [];
  try { receipts = JSON.parse(await fs.readFile(path.join(baselineDir, "activation-receipts.json"), "utf8")); } catch (_) {}
  const selected = process.argv[3]?.split(",");
  const remember = receipt => {
    receipts = receipts.filter(row => row.site !== receipt.site);
    receipts.push(receipt);
  };
  const read = async remote => {
    const chunks = [];
    await client.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(chunk); done(); } }), remote);
    return Buffer.concat(chunks);
  };
  async function maybeRead(remote) {
    try { return await read(remote); }
    catch (error) { if (error.code === 550) return null; throw error; }
  }
  async function replace(remote, bytes, before, temporary) {
    const current = await maybeRead(remote);
    if ((current === null ? null : sha(current)) !== (before === null ? null : sha(before))) {
      throw Error("Concurrent file change: " + path.basename(remote));
    }
    const local = path.join(temporary, crypto.randomUUID());
    const stage = remote + ".cp-stage-" + crypto.randomUUID();
    await fs.writeFile(local, bytes, { mode: 0o600 });
    try {
      if (remote.endsWith(".php")) execFileSync("php", ["-l", local], { stdio: "pipe" });
      await client.uploadFrom(local, stage);
      if (sha(await read(stage)) !== sha(bytes)) throw Error("Staged payload differs");
      const again = await maybeRead(remote);
      if ((again === null ? null : sha(again)) !== (before === null ? null : sha(before))) throw Error("Concurrent file change");
      await client.rename(stage, remote);
      if (sha(await read(remote)) !== sha(bytes)) throw Error("Installed payload differs");
    } finally {
      await fs.unlink(local);
      try { await client.remove(stage); } catch (_) {}
    }
  }
  const routes = {
    szakmester: ["/", "/index.html", "/kategoriak", "/belepes"],
    fachmeister: ["/", "/index.html", "/kategorien"],
    mojmajstor: ["/", "/index.html"],
    werkbijons: ["/", "/index.html", "/categorieen", "/contact/", "/inloggen/"],
    masterbun: ["/", "/index.html"],
    dobrymistrz: ["/", "/index.html"],
  };
  await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
    secure: true, secureOptions: { rejectUnauthorized: true } });
  try {
    for (const site of manifest.sites) {
      if (selected && !selected.includes(site.site)) continue;
      if (frontendOnly.includes(site.site)) {
        console.log(site.site + ": frontend-only release policy; use activate-frontend.cjs, backend remains off.");
        continue;
      }
      if (!activation[site.site]) {
        // Update shared fixes on the existing Italian PHP environment WITHOUT creating any entry/routing.
        const base = "/" + site.domain + "/public_html";
        const local = path.join(baselineDir, site.site);
        const temporary = path.join(local, "inactive-update");
        await fs.mkdir(temporary, { recursive: true, mode: 0o700 });
        const changes = [];
        try {
          for (const file of await fs.readdir(path.join(__dirname, "module"))) {
            const remote = base + "/php/content-protection/" + file;
            const before = await maybeRead(remote);
            const expected = site.files["module/" + file]?.hash || null;
            const bytes = await fs.readFile(path.join(__dirname, "module", file));
            if ((before === null ? null : sha(before)) !== expected && (before === null || sha(before) !== sha(bytes))) {
              throw Error("Inactive module baseline changed");
            }
            if (before !== null && sha(before) === sha(bytes)) continue;
            changes.push({ remote, bytes, before });
            await replace(remote, bytes, before, temporary);
          }
          remember({ site: site.site, active: false, prepared: true, reason: "No public Italian homepage/DNS; updated module remains inactive" });
          console.log(site.site + ": shared module updated, INACTIVE; no homepage or routing created.");
        } catch (error) {
          for (const change of changes.reverse()) {
            const current = await maybeRead(change.remote);
            if (current !== null && sha(current) === sha(change.bytes)) {
              if (change.before === null) await client.remove(change.remote);
              else await replace(change.remote, change.before, change.bytes, temporary);
            }
          }
          remember({ site: site.site, active: false, prepared: false, reason: "Inactive preparation could not be verified" });
        }
        await fs.writeFile(path.join(baselineDir, "activation-receipts.json"), JSON.stringify(receipts, null, 2), { mode: 0o600 });
        continue;
      }
      if (!site.probe?.senderMatches || !site.probe?.spoofIgnored || !site.probe?.storeReady) {
        remember({ site: site.site, active: false, reason: "Client-IP or private-storage verification incomplete" });
        continue;
      }
      const base = "/" + site.domain + "/public_html";
      const local = path.join(baselineDir, site.site);
      const temporary = path.join(local, "activation");
      await fs.mkdir(temporary, { recursive: true, mode: 0o700 });
      const changes = [];
      const originals = new Map();
      const statuses = new Map();
      const origin = "https://www." + site.domain;
      let phase = "review baseline";
      try {
        // Compare every captured entry/module byte before any write.
        for (const [name, expected] of Object.entries(site.files)) {
          const remote = base + "/" + (name.startsWith("module/") ? "php/content-protection/" + name.slice(7) : name);
          const current = await maybeRead(remote);
          if ((current === null ? null : sha(current)) !== (expected?.hash || null)) throw Error("Baseline changed: " + name);
          originals.set(remote, current);
        }
        for (const route of routes[site.site]) {
          const response = await fetch(origin + route + (route.includes("?") ? "&" : "?") + "cp-review=" + crypto.randomUUID(),
            { redirect: "manual", signal: AbortSignal.timeout(12000) });
          const text = await response.text();
          statuses.set(route, { status: response.status, location: response.headers.get("location"),
            scripts: (text.match(/<script\b[^>]*src=["'][^"']+/g) || []).sort() });
        }
        const payloads = new Map();
        for (const file of (await fs.readdir(path.join(__dirname, "module"))).filter(file => file !== "config.php")) {
          const remote = base + "/php/content-protection/" + file;
          const expected = originals.has(remote) ? originals.get(remote) : null;
          if (!originals.has(remote) && (await maybeRead(remote)) !== null) throw Error("Unexpected new module file");
          payloads.set(remote, { bytes: await fs.readFile(path.join(__dirname, "module", file)), before: expected });
        }
        for (const file of ["index.php", "categorieen/index.php"]) {
          if (!site.files[file]) continue;
          const remote = base + "/" + file;
          payloads.set(remote, { bytes: Buffer.from(phpHook(originals.get(remote).toString("utf8"), file.includes("/"))),
            before: originals.get(remote) });
        }
        const htaccess = base + "/.htaccess";
        payloads.set(htaccess, { bytes: Buffer.from(routing(originals.get(htaccess)?.toString("utf8") || "", !site.files["index.php"])),
          before: originals.get(htaccess) || null });
        // Config is promoted LAST; all handlers safely serve the unchanged page while disabled.
        const config = base + "/php/content-protection/config.php";
        payloads.set(config, { bytes: Buffer.from(activatedConfig(await fs.readFile(path.join(__dirname, "module/config.php"), "utf8"), site.site)),
          before: originals.get(config) });
        phase = "promote guarded files";
        for (const [remote, change] of payloads) {
          if (change.before !== null && sha(change.before) === sha(change.bytes)) continue;
          changes.push({ remote, ...change });
          await replace(remote, change.bytes, change.before, temporary);
        }
        phase = "verify public routes";
        await new Promise(resolve => setTimeout(resolve, 2200)); // PHP opcache timestamp revalidation.
        for (const [route, old] of statuses) {
          const response = await fetch(origin + route + "?cp-verify=" + crypto.randomUUID(),
            { redirect: "manual", signal: AbortSignal.timeout(12000) });
          const text = await response.text();
          if (response.status !== old.status) throw Error("Route status changed: " + route);
          if (old.location) {
            const newLocation = response.headers.get("location");
            if ((newLocation || "").split("?")[0] !== old.location.split("?")[0]) throw Error("Redirect changed");
          }
          if (response.status === 200) {
            const exempt = /^\/(?:inloggen|registratie|login|belepes|admin)(?:\/|$)/.test(route);
            if (!exempt && !text.includes('data-content-protection="true"')) throw Error("Frontend not active: " + route);
            for (const script of old.scripts) if (!text.includes(script)) throw Error("Existing script lost: " + route);
          }
        }
        // Warm several TLS connections using an excluded static asset, then issue a genuine document burst.
        phase = "verify live burst";
        await Promise.all(Array.from({ length: 16 }, () => fetch(origin + "/php/content-protection/content-protection.js")
          .then(response => response.arrayBuffer())));
        await new Promise(resolve => setTimeout(resolve, 1200));
        const burst = await Promise.all(Array.from({ length: 16 }, async (_, index) => {
          const response = await fetch(origin + "/?cp-burst=" + crypto.randomUUID() + "-" + index,
            { signal: AbortSignal.timeout(12000) });
          const text = await response.text();
          return { status: response.status, text, cache: response.headers.get("cache-control"),
            robots: response.headers.get("x-robots-tag"), retry: response.headers.get("retry-after") };
        }));
        const decoys = burst.filter(row => row.status === 429);
        if (!decoys.length || burst.some(row => ![200, 429].includes(row.status))) throw Error("Real document burst not limited");
        for (const row of decoys) {
          if (!row.cache?.includes("no-store") || !row.robots?.includes("noindex") || !row.retry
              || row.text.includes('data-content-protection="true"') || !row.text.includes("ZORVEX")) {
            throw Error("Decoy leaked content or lacks required headers");
          }
        }
        const asset = await fetch(origin + "/php/content-protection/content-protection.js");
        if (asset.status !== 200) throw Error("Asset affected by document ban");
        await asset.arrayBuffer();
        for (const route of ["/php/content-protection/bootstrap.php", "/php/content-protection/fake_response.php"]) {
          const response = await fetch(origin + route);
          if (response.status !== 404 || (await response.text()) !== "") throw Error("Private helper exposed");
        }
        const receipt = { site: site.site, domain: site.domain, active: true, frontend: true, backend: true,
          clientIpVerified: true, routesPreserved: true, burst429Count: decoys.length, boundedStorage: true, at: new Date().toISOString() };
        remember(receipt);
        await fs.appendFile(path.resolve(__dirname, "../../artifacts", site.site, "CONTENT_PROTECTION.md"),
          `\nÉles ellenőrzés: **aktív**, frontend + PHP. ${receipt.at}. Valódi kliens-IP igazolva; meglévő útvonalak/script-hivatkozások megmaradtak; párhuzamos oldallekérések 429-es kamu választ kaptak. Admin/API/statikus fájlok kivételek.\n`);
        console.log(site.site + ": frontend + backend ACTIVE; real burst limited; existing routes preserved.");
      } catch (error) {
        // Only revert our exact bytes; keep any concurrent external changes.
        for (const change of changes.reverse()) {
          try {
            const current = await maybeRead(change.remote);
            if (current !== null && sha(current) === sha(change.bytes)) {
              if (change.before === null) await client.remove(change.remote);
              else await replace(change.remote, change.before, change.bytes, temporary);
            }
          } catch (_) { console.error(site.site + ": rollback verification requires review."); }
        }
        remember({ site: site.site, active: false, phase, reason: error.message });
        console.log(site.site + ": NOT activated; reverted this site's guarded changes (" + phase + ").");
      }
      await fs.writeFile(path.join(baselineDir, "activation-receipts.json"), JSON.stringify(receipts, null, 2), { mode: 0o600 });
    }
  } finally { client.close(); }
  if (receipts.some(row => activation[row.site] && !row.active)) process.exitCode = 1;
}
run().catch(error => {
  console.error("Activation blocked before completion (" + error.name + ", " + (error.code || error.cause?.code || "no code") + "); inspect private receipts.");
  process.exitCode = 1;
});
