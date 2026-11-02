"use strict";
throw new Error("A HU próbahirdetések végleg kivezetve. A tulajdonos éles regisztrációt és valódi hirdetéseket kért; ez a régi kiadó nem futtatható.");
const fs = require("node:fs/promises"), path = require("node:path");
const { execFileSync } = require("node:child_process");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const { patchTrialRuntime } = require("./hu-trial-runtime.cjs");
const root = "/szakmester.hu/public_html", local = "artifacts/szakmester/public/";
const owned = [
  "data/hu-master-trial-settlements.json", "data/hu-public-postcodes.json",
  "php/hu-master-trial-listings.php", "js/hu-public-repair.js",
  "php/hu-public-masters.php", "php/map-master-search.php",
];
async function main() {
  const client = await connect(), temporary = [];
  const backup = await fs.mkdtemp("/tmp/hu-settlement-trials-");
  await fs.chmod(backup, 0o700);
  try {
    const changes = [];
    for (const file of owned) {
      const before = await read(client, root + "/" + file), data = await fs.readFile(local + file);
      if (before && !before.equals(data)) {
        let base;
        try { base = execFileSync("git", ["show", "HEAD:" + local + file], { maxBuffer: 3000000, stdio: ["ignore", "pipe", "ignore"] }); }
        catch { throw Error("Unexpected existing module: " + file); }
        if (!before.equals(base)) {
          const source = file === "js/hu-public-repair.js" ? await fs.readFile("scripts/hu-public-repair/public.js", "utf8") : null;
          if (!source || !Buffer.from(patchTrialRuntime(before.toString(), source)).equals(data))
            throw Error("Live baseline changed: " + file);
        }
      }
      changes.push({ file, before, data });
    }
    const version = sha(changes.find(change => change.file.endsWith(".js")).data).slice(0, 16);
    const before = await read(client, root + "/index.html");
    if (!before) throw Error("Live shell missing");
    let anchors = 0;
    const data = Buffer.from(before.toString().replace(/(src=["']\/js\/hu-public-repair\.js)(?:\?[^"']*)?(["'])/g,
      (_, prefix, quote) => { anchors++; return prefix + "?settlement-trials-" + version + quote; }));
    if (anchors !== 1) throw Error("Unexpected live search-loader contract");
    changes.splice(4, 0, { file: "index.html", before, data });
    for (const item of changes) {
      const target = path.join(backup, "staged", item.file);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, item.data, { mode: 0o600 });
      if (item.before) {
        const original = path.join(backup, "before", item.file);
        await fs.mkdir(path.dirname(original), { recursive: true });
        await fs.writeFile(original, item.before, { mode: 0o600 });
      }
      if (item.file.endsWith(".php")) execFileSync("php", ["-l", target], { stdio: "pipe" });
      if (item.file.endsWith(".js")) execFileSync("node", ["--check", target], { stdio: "pipe" });
      if (item.file.endsWith(".json")) JSON.parse(item.data.toString());
    }
    console.log("Staged HU-only public trial release: " + changes.length + " files. Backup: " + backup);
    if (!process.argv.includes("--activate")) return;
    for (const item of changes) {
      const current = await read(client, root + "/" + item.file);
      if ((current === null) !== (item.before === null) || (current && !current.equals(item.before)))
        throw Error("Concurrent live change: " + item.file);
    }
    for (const item of changes) {
      if (item.before?.equals(item.data)) continue;
      const current = await read(client, root + "/" + item.file);
      if ((current === null) !== (item.before === null) || (current && !current.equals(item.before)))
        throw Error("Concurrent live change: " + item.file);
      const staged = root + "/" + item.file + ".trial-stage-" + version;
      temporary.push(staged);
      await client.uploadFrom(Readable.from(item.data), staged);
      if (!(await read(client, staged))?.equals(item.data)) throw Error("Staging mismatch: " + item.file);
      await client.rename(staged, root + "/" + item.file);
      if (!(await read(client, root + "/" + item.file))?.equals(item.data)) throw Error("Readback mismatch: " + item.file);
      console.log("Verified live: " + item.file);
    }
    console.log("HU-only trial listings active. No accounts, approval stores, gift counters or other countries modified.");
  } finally {
    for (const item of temporary) await client.remove(item, true).catch(() => {});
    client.close();
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
