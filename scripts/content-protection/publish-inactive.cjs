const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Writable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const dns = require("node:dns/promises");
const ftp = require("../node_modules/basic-ftp");
const markets = require("./markets.cjs");
const { isDnsUnavailable } = require("./network.cjs");
const hash = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const files = ["RateLimiter.php", "HoneypotMiddleware.php", "fake_response.php", "content-protection.css",
  "content-protection.js", "config.php", "bootstrap.php"];

async function publish() {
  if (Object.values(require("./activation.json")).some(Boolean)) {
    throw new Error("Refusing inactive preparation after approved activation; use the guarded release scripts");
  }
  const config = execFileSync("php", ["-r",
    '$c=require $argv[1];echo $c["enabled"]===false&&$c["frontendEnabled"]===false?"inactive":"active";',
    path.join(__dirname, "module/config.php")], { encoding: "utf8" });
  if (config !== "inactive") throw new Error("Refusing to publish an active configuration");
  const payloads = new Map();
  for (const file of files) {
    const local = path.join(__dirname, "module", file);
    const bytes = await fs.readFile(local);
    if (file.endsWith(".php")) execFileSync("php", ["-l", local], { stdio: "pipe" });
    for (const site of Object.keys(markets)) {
      const copy = await fs.readFile(path.resolve(__dirname, "../../artifacts", site, "public/php/content-protection", file));
      if (hash(copy) !== hash(bytes)) throw new Error("Country copy differs: " + site + "/" + file);
    }
    payloads.set(file, bytes);
  }
  for (const key of ["FTP_HOST", "FTP_USER", "FTP_PASSWORD"]) {
    if (!process.env[key]) throw new Error("Required FTP configuration unavailable");
  }
  const client = new ftp.Client(30000);
  const receiptDir = path.resolve(__dirname, "../../.local/content-protection-release");
  await fs.mkdir(receiptDir, { recursive: true, mode: 0o700 });
  const receipts = [];
  const created = [];
  const stages = [];
  let phase = "connection";
  async function read(remote) {
    const chunks = [];
    await client.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(chunk); done(); } }), remote);
    return Buffer.concat(chunks);
  }
  async function exists(remote) {
    try { await client.size(remote); return true; }
    catch (error) { if (error.code === 550) return false; throw error; }
  }
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD, secure: true, secureOptions: { rejectUnauthorized: true } });
    for (const [site, domain] of Object.entries(markets)) {
      phase = site + ": inspect existing site";
      const base = "/" + domain + "/public_html";
      // LIST alone can succeed with an empty list for a nonexistent Loopia directory.
      try { await client.cd(base); }
      catch (error) {
        if (error.code !== 550) throw error;
        receipts.push({ site, domain, installed: false, reason: "Existing hosting directory unavailable" });
        console.log(site + ": existing hosting unavailable; no files created.");
        continue;
      }
      const baseline = new Map();
      for (const entry of ["index.html", "index.php", ".htaccess"]) {
        const remote = base + "/" + entry;
        // Absence is also a reviewed baseline; preparation must not create a homepage.
        baseline.set(remote, await exists(remote) ? hash(await read(remote)) : null);
      }
      const publicEntryAvailable = baseline.get(base + "/index.html") !== null || baseline.get(base + "/index.php") !== null;
      if (!publicEntryAvailable) {
        const existingModule = base + "/php/video/autoload.php";
        if (!(await exists(existingModule))) throw new Error("No verified existing site or prepared PHP environment: " + site);
        baseline.set(existingModule, hash(await read(existingModule)));
      }
      const destination = base + "/php/content-protection";
      // Review the entire target first; never overwrite an unrelated or active installation.
      for (const file of files) {
        phase = site + ": install " + file;
        if (await exists(destination + "/" + file)
            && hash(await read(destination + "/" + file)) !== hash(payloads.get(file))) {
          throw new Error("Refusing to overwrite differing installed file: " + site + "/" + file);
        }
      }
      await client.ensureDir(destination);
      for (const file of files) {
        const remote = destination + "/" + file;
        const bytes = payloads.get(file);
        if (!(await exists(remote))) {
          // Private local staging; the remote temporary suffix is non-executable and removed.
          const local = path.join(receiptDir, "upload-" + crypto.randomUUID());
          const stage = remote + ".stage-" + crypto.randomUUID();
          stages.push(stage);
          await fs.writeFile(local, bytes, { mode: 0o600 });
          try {
            await client.uploadFrom(local, stage);
            if (hash(await read(stage)) !== hash(bytes)) throw new Error("Staged readback differs");
            if (await exists(remote)) throw new Error("Concurrent installation detected");
            await client.rename(stage, remote);
            created.push({ remote, hash: hash(bytes) });
          } finally { await fs.unlink(local); }
        }
        if (hash(await read(remote)) !== hash(bytes)) throw new Error("Installed readback differs");
      }
      for (const [remote, before] of baseline) {
        const after = await exists(remote) ? hash(await read(remote)) : null;
        if (after !== before) throw new Error("Site entry changed during installation");
      }
      const receipt = { site, domain, installed: true, enabled: false, frontendEnabled: false, files: files.length,
        entryAndRoutingUnchanged: true, publicEntryAvailable, https: "pending" };
      phase = site + ": HTTPS verification";
      try {
        // Detect the known unconfigured Italian DNS explicitly, before fetch can time out.
        await dns.lookup("www." + domain);
        const origin = "https://www." + domain;
        for (const file of ["bootstrap.php", "config.php", "fake_response.php"]) {
          const response = await fetch(origin + "/php/content-protection/" + file, { signal: AbortSignal.timeout(12000) });
          if (response.status !== 404 || (await response.text()).length !== 0) throw new Error("Endpoint is not closed: " + file);
        }
        const response = await fetch(origin + "/php/content-protection/content-protection.js", { signal: AbortSignal.timeout(12000) });
        if (response.status !== 200 || hash(Buffer.from(await response.arrayBuffer())) !== hash(payloads.get("content-protection.js"))) {
          throw new Error("Public asset readback differs");
        }
        if (publicEntryAvailable) {
          const home = await fetch(origin + "/", { signal: AbortSignal.timeout(12000) });
          if (home.status !== 200 || (await home.text()).includes('data-content-protection="true"')) {
            throw new Error("Unexpected homepage activation or status");
          }
        }
        receipt.https = "verified";
      } catch (error) {
        if (isDnsUnavailable(error)) receipt.https = "DNS unavailable";
        else throw error;
      }
      receipts.push(receipt);
      console.log(site + ": inactive bytes verified; entries unchanged; HTTPS " + receipt.https + ".");
    }
    await fs.writeFile(path.join(receiptDir, "receipt.json"), JSON.stringify({ at: new Date().toISOString(), receipts }, null, 2),
      { mode: 0o600 });
  } catch (error) {
    // Withdraw only new files that still match our payload; never replace changed remote data.
    for (const item of created.reverse()) {
      try { if (hash(await read(item.remote)) === item.hash) await client.remove(item.remote); }
      catch (_) { console.error("Unable to withdraw a new module file; inspect installation."); }
    }
    await fs.writeFile(path.join(receiptDir, "failed-receipt.json"), JSON.stringify({
      phase, errorName: error.name, errorCode: error.code || error.cause?.code || null,
      receipts, withdrawnNewFileCount: created.length,
    }, null, 2), { mode: 0o600 });
    throw new Error("Phase " + phase + "; " + (error.code || error.cause?.code || error.name));
  } finally {
    for (const stage of stages) { try { await client.remove(stage); } catch (_) {} }
    client.close();
  }
}
publish().catch(error => {
  // Never dump authentication objects, environment values or FTP protocol transcripts.
  console.error("Inactive content-protection installation failed: " +
    (String(error.message).startsWith("Refusing") || String(error.message).startsWith("Country copy")
      || String(error.message).startsWith("Phase ")
      ? error.message : "validation or transfer did not complete"));
  process.exitCode = 1;
});
