"use strict";
// Only .htaccess is changed. No application build, credentials or user data is uploaded.
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const { harden } = require("./loopia-hardening.cjs");
const SITES = [
  "frisspiac.hu", "szakmester.hu", "fachmeister.eu", "mojmajstor.eu",
  "masterbun.ro", "dobrymistrz.pl", "werkbijons.eu", "mastrolavoro.it", "fagyi.com",
];
const directory = "/tmp/loopia-security-baselines";
const apply = process.argv.includes("--apply");
const only = process.argv.find(arg => arg.startsWith("--site="))?.slice(7);
if (only && !SITES.includes(only)) throw new Error("Site outside reviewed scope");

async function put(client, remote, bytes, expectedHash, committed = () => {}) {
  const temporary = `${remote}.security-${require("node:crypto").randomUUID()}.tmp`;
  let renamed = false;
  try {
    await client.uploadFrom(Readable.from([bytes]), temporary);
    if (sha(await read(client, temporary)) !== sha(bytes)) throw new Error("Staged readback mismatch");
    const before = await read(client, remote);
    if ((before ? sha(before) : null) !== expectedHash) throw new Error("Concurrent live change before commit");
    await client.rename(temporary, remote);
    renamed = true;
    committed();
    if (sha(await read(client, remote)) !== sha(bytes)) throw new Error("Readback mismatch");
  } finally {
    if (!renamed) await client.remove(temporary, true).catch(() => {});
  }
}
async function probe(domain) {
  // These requests do not execute unknown PHP or send mail.
  const home = await fetch(`https://${domain}/`, {
    redirect: "follow", signal: AbortSignal.timeout(20000),
  });
  const body = await home.text();
  if (home.status !== 200 || body.length < 200 || home.headers.get("x-content-type-options") !== "nosniff") {
    throw new Error("Homepage/header validation failed");
  }
  const canonical = new URL(home.url);
  if (![domain, `www.${domain}`].includes(canonical.hostname) || canonical.protocol !== "https:") {
    throw new Error("Unexpected canonical host");
  }
  // No sensitive file body is downloaded or logged.
  let providerBlocks = 0;
  for (const suffix of [".env", ".git/config", "security-check.sql", "media/security-check.php"]) {
    const response = await fetch(`${canonical.origin}/${suffix}`, {
      method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(15000),
    });
    await response.body?.cancel();
    if (response.status === 403) continue;
    const location = response.headers.get("location");
    // Loopia's existing WAF sometimes intercepts requests before Apache.
    const providerBlock = response.status === 302 && location
      && new URL(location, `https://${domain}`).origin === "https://roadblock.loopia.com";
    if (providerBlock) { providerBlocks++; continue; }
    throw new Error(`Deny rule validation failed: ${suffix} returned ${response.status}`);
  }
  return { homeStatus: home.status, nosniff: true, denyChecks: 4, providerBlocks };
}

async function run(domain) {
  const local = `${directory}/${domain}`;
  const inventory = JSON.parse(await fs.readFile(`${local}/inventory.json`, "utf8"));
  const original = inventory.htaccessHash
    ? await fs.readFile(`${local}/htaccess.before`) : Buffer.alloc(0);
  if ((original.length ? sha(original) : null) !== inventory.htaccessHash) throw new Error("Invalid baseline");
  const candidate = harden(original);
  const remote = `/${domain}/public_html/.htaccess`;
  if (!apply) return { domain, status: "planned", before: inventory.htaccessHash, after: sha(candidate) };
  const client = await connect();
  let written = false;
  try {
    const current = await read(client, remote);
    if ((current ? sha(current) : null) !== inventory.htaccessHash) throw new Error("Concurrent live change");
    await put(client, remote, candidate, inventory.htaccessHash, () => { written = true; });
    const checks = await probe(domain);
    const result = { domain, status: "verified", before: inventory.htaccessHash, after: sha(candidate), ...checks };
    await fs.writeFile(`${local}/receipt.json`, JSON.stringify(result), { mode: 0o600 });
    return result;
  } catch (error) {
    if (written) {
      // Do not overwrite a change made by another writer after this publication.
      const now = await read(client, remote);
      if (!now || sha(now) !== sha(candidate)) throw new Error("Recovery blocked by concurrent change");
      if (inventory.htaccessHash) await put(client, remote, original, sha(candidate));
      else await client.remove(remote);
      return { domain, status: "restored", reason: error.message };
    }
    throw error;
  } finally { client.close(); }
}

(async () => {
  for (const domain of only ? [only] : SITES) {
    try {
      const result = await run(domain);
      console.log(JSON.stringify(result));
      if (result.status === "restored") { process.exitCode = 1; break; }
    } catch (error) {
      console.error(JSON.stringify({ domain, status: "blocked", reason: error.message }));
      process.exitCode = 1;
      break;
    }
  }
})();
