"use strict";
// This release changes only the HU registration component, its validators and cache references.
// It never uploads account configuration, private records, other countries, or a stale HTML shell.
const fs = require("node:fs/promises");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const publicDir = "artifacts/szakmester/public";
const remoteRoot = "/szakmester.hu/public_html";
const owned = [
  "php/master-form-policy.php",
  "php/master-onboarding-core.php",
  "php/master-onboarding.php",
  "js/master-onboarding-form-v1.js",
];

async function main() {
  const client = await connect();
  const staged = [];
  const backup = await fs.mkdtemp("/tmp/hu-package-fields-release-");
  await fs.chmod(backup, 0o700);
  try {
    const changes = [];
    for (const file of owned) {
      const before = await read(client, `${remoteRoot}/${file}`);
      if (!before) throw Error(`Required live dependency is missing: ${file}`);
      const data = await fs.readFile(`${publicDir}/${file}`);
      const base = execFileSync("git", ["show", `HEAD:${publicDir}/${file}`], { maxBuffer: 2000000, stdio: ["ignore", "pipe", "ignore"] });
      if (!before.equals(base) && !before.equals(data)) throw Error(`Live source diverged; review before publishing: ${file}`);
      changes.push({ file, before, data });
    }
    const version = sha(changes.find(item => item.file.endsWith(".js")).data).slice(0, 16);
    for (const file of ["index.html", "mester-adatlap-feladas.php"]) {
      const before = await read(client, `${remoteRoot}/${file}`);
      if (!before) throw Error(`Missing live entry: ${file}`);
      let count = 0;
      const text = before.toString().replace(
        /(src=["']\/js\/master-onboarding-form-v1\.js)(?:\?[^"']*)?(["'])/g,
        (_, start, quote) => { count++; return `${start}?package-fields-${version}${quote}`; }
      );
      if (count !== 1) throw Error(`Expected exactly one owned registration script in ${file}, found ${count}`);
      changes.push({ file, before, data: Buffer.from(text) });
    }
    // Stage every file, lint the actual staged bytes and verify all baselines before activation.
    for (const change of changes) {
      const filename = path.join(backup, "staged", change.file);
      await fs.mkdir(path.dirname(filename), { recursive: true });
      await fs.writeFile(filename, change.data, { mode: 0o600 });
      const original = path.join(backup, "before", change.file);
      await fs.mkdir(path.dirname(original), { recursive: true });
      await fs.writeFile(original, change.before, { mode: 0o600 });
      if (change.file.endsWith(".php")) execFileSync("php", ["-l", filename], { stdio: "pipe" });
      if (change.file.endsWith(".js")) execFileSync("node", ["--check", filename], { stdio: "pipe" });
    }
    console.log(`Staged ${changes.length} HU-only files, syntax checked. Backup: ${backup}`);
    if (!process.argv.includes("--activate")) return;
    for (const change of changes) {
      const current = await read(client, `${remoteRoot}/${change.file}`);
      if (!current?.equals(change.before)) throw Error(`Live baseline changed: ${change.file}`);
    }
    for (const change of changes) {
      if (change.before.equals(change.data)) continue;
      const current = await read(client, `${remoteRoot}/${change.file}`);
      if (!current?.equals(change.before)) throw Error(`Concurrent change: ${change.file}`);
      const temporary = `${remoteRoot}/${change.file}.package-stage-${version}`;
      staged.push(temporary);
      await client.uploadFrom(Readable.from(change.data), temporary);
      if (!(await read(client, temporary))?.equals(change.data)) throw Error(`Staging mismatch: ${change.file}`);
      await client.rename(temporary, `${remoteRoot}/${change.file}`);
      if (!(await read(client, `${remoteRoot}/${change.file}`))?.equals(change.data)) throw Error(`Readback mismatch: ${change.file}`);
      console.log(`Verified live: ${change.file}`);
    }
    console.log(`HU registration package fields active: ${version}. No private records or other countries changed.`);
  } finally {
    for (const temporary of staged) await client.remove(temporary, true).catch(() => {});
    client.close();
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
