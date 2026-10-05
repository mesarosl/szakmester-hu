const fs = require("node:fs/promises"), path = require("node:path"), crypto = require("node:crypto");
const { execFileSync } = require("node:child_process"), { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const { frontendHtml } = require("./integration.cjs");
const only = require("./frontend-only.json");
const sha = data => crypto.createHash("sha256").update(data).digest("hex");
async function run() {
  const folder = process.argv[2];
  const manifest = JSON.parse(await fs.readFile(path.join(folder, "manifest.json"), "utf8"));
  let receipts = JSON.parse(await fs.readFile(path.join(folder, "activation-receipts.json"), "utf8"));
  const client = new ftp.Client(30000);
  const read = async remote => {
    const chunks = [];
    try {
      await client.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(chunk); done(); } }), remote);
      return Buffer.concat(chunks);
    } catch (error) { if (error.code === 550) return null; throw error; }
  };
  await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
    secure: true, secureOptions: { rejectUnauthorized: true } });
  try {
    for (const site of manifest.sites.filter(row => only.includes(row.site))) {
      const base = "/" + site.domain + "/public_html", changes = [];
      try {
        // The previous guarded trial restored the exact baseline; do not override another release.
        for (const [name, expected] of Object.entries(site.files)) {
          const remote = base + "/" + (name.startsWith("module/") ? "php/content-protection/" + name.slice(7) : name);
          const current = await read(remote);
          if ((current === null ? null : sha(current)) !== (expected?.hash || null)) throw Error("Baseline changed");
        }
        const payloads = [];
        for (const file of await fs.readdir(path.join(__dirname, "module"))) {
          const remote = base + "/php/content-protection/" + file;
          const before = await read(remote);
          const bytes = await fs.readFile(path.resolve(__dirname, "../../artifacts", site.site, "public/php/content-protection", file));
          payloads.push({ remote, before, bytes });
        }
        const html = await fs.readFile(path.join(folder, site.site, "index.html"), "utf8");
        const css = await fs.readFile(path.join(__dirname, "module/content-protection.css"), "utf8");
        const js = await fs.readFile(path.join(__dirname, "module/content-protection.js"), "utf8");
        const modified = frontendHtml(html, css, js);
        payloads.push({ remote: base + "/index.html", before: Buffer.from(html), bytes: Buffer.from(modified) });
        for (const item of payloads) {
          if (item.before !== null && sha(item.before) === sha(item.bytes)) continue;
          const current = await read(item.remote);
          if ((current === null ? null : sha(current)) !== (item.before === null ? null : sha(item.before))) throw Error("Concurrent change");
          const temp = path.join(folder, site.site, "frontend-" + crypto.randomUUID());
          const stage = item.remote + ".cp-stage-" + crypto.randomUUID();
          await fs.writeFile(temp, item.bytes, { mode: 0o600 });
          try {
            if (item.remote.endsWith(".php")) execFileSync("php", ["-l", temp], { stdio: "pipe" });
            await client.uploadFrom(temp, stage);
            if (sha(await read(stage)) !== sha(item.bytes)) throw Error("Staged bytes differ");
            const again = await read(item.remote);
            if ((again === null ? null : sha(again)) !== (item.before === null ? null : sha(item.before))) throw Error("Concurrent change");
            changes.push(item);
            await client.rename(stage, item.remote);
            if (sha(await read(item.remote)) !== sha(item.bytes)) throw Error("Installed bytes differ");
          } finally { await fs.unlink(temp); try { await client.remove(stage); } catch (_) {} }
        }
        for (const uri of ["/", "/index.html"]) {
          const response = await fetch("https://www." + site.domain + uri + "?cp-frontend=" + crypto.randomUUID(),
            { signal: AbortSignal.timeout(12000) });
          const text = await response.text();
          if (response.status !== 200 || !text.includes('data-content-protection="true"')) throw Error("Frontend not served");
          const title = html.match(/<title[^>]*>[\s\S]*?<\/title>/)?.[0];
          if (title && !text.includes(title)) throw Error("Prelaunch title changed");
          for (const script of html.match(/<script\b[^>]*src=["'][^"']+/g) || []) {
            if (!text.includes(script)) throw Error("Existing script removed");
          }
        }
        if ((await read(base + "/.htaccess")) !== null || (await read(base + "/index.php")) !== null) {
          throw Error("Unexpected routing change");
        }
        const row = { site: site.site, domain: site.domain, active: true, frontend: true, backend: false,
          prelaunchUnchanged: true, routingUnchanged: true, at: new Date().toISOString(),
          limitation: "Static homepage PHP interception did not take effect; backend deliberately disabled" };
        receipts = receipts.filter(old => old.site !== site.site); receipts.push(row);
        console.log(site.site + ": frontend ACTIVE, backend OFF; prelaunch content and routing preserved.");
      } catch (error) {
        for (const item of changes.reverse()) {
          const current = await read(item.remote);
          if (current !== null && sha(current) === sha(item.bytes)) {
            if (item.before === null) await client.remove(item.remote);
            else {
              const temp = path.join(folder, site.site, "restore-" + crypto.randomUUID());
              await fs.writeFile(temp, item.before, { mode: 0o600 });
              try { await client.uploadFrom(temp, item.remote); } finally { await fs.unlink(temp); }
            }
          }
        }
        console.log(site.site + ": frontend NOT active; guarded release withdrawn.");
        process.exitCode = 1;
      }
      await fs.writeFile(path.join(folder, "activation-receipts.json"), JSON.stringify(receipts, null, 2), { mode: 0o600 });
    }
  } finally { client.close(); }
}
run().catch(error => { console.error("Frontend release blocked (" + error.name + ", " + (error.code || "no code") + ")."); process.exitCode = 1; });
