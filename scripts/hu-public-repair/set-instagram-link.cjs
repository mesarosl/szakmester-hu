"use strict";
// Change only the owner's HU Instagram setting, preserving current live data.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const url = "https://www.instagram.com/szakmester/";
const root = "/szakmester.hu/public_html/";
async function main() {
  if (!process.argv.includes("--live")) throw Error("Explicit --live required");
  const c = await connect();
  c.prepareTransfer = ftp.enterPassiveModeIPv4;
  const stamp = new Date().toISOString().replace(/\D/g, "");
  const backup = "/szakmester.hu/private-data/instagram-backups/" + stamp;
  const receipt = [];
  try {
    const plans = [];
    for (const name of ["admin-data/settings.json", "admin-data/site-config.json", "data/site-settings.json"]) {
      const before = await read(c, root + name);
      if (!before) throw Error("Required settings missing");
      const original = JSON.parse(before);
      const next = Buffer.from(before.toString().replace(
        /("instagram"\s*:\s*)"(?:[^"\\]|\\.)*"/,
        (_, prefix) => prefix + JSON.stringify(url)
      ));
      assert.deepEqual(JSON.parse(next), { ...original, instagram: url });
      if (!before.equals(next)) plans.push({ name, before, next });
    }
    if (plans.length) {
      await c.ensureDir(backup);
      for (const p of plans) {
        const dest = backup + "/" + p.name.replaceAll("/", "_");
        await c.uploadFrom(Readable.from(p.before), dest);
        assert.equal(sha(await read(c, dest)), sha(p.before));
      }
      for (const p of plans) {
        assert.equal(sha(await read(c, root + p.name)), sha(p.before), "Concurrent settings change");
        const stage = root + p.name + ".instagram-stage";
        try {
          await c.uploadFrom(Readable.from(p.next), stage);
          assert.equal(sha(await read(c, stage)), sha(p.next));
          assert.equal(sha(await read(c, root + p.name)), sha(p.before));
          await c.rename(stage, root + p.name);
          assert.equal(sha(await read(c, root + p.name)), sha(p.next));
          receipt.push({ name: p.name, before: sha(p.before), after: sha(p.next) });
        } finally {
          await c.remove(stage).catch(() => {});
        }
      }
    }
    const response = await fetch("https://www.szakmester.hu/data/site-settings.json?instagram-check=" + stamp);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).instagram, url);
    await fs.mkdir("generated-artifacts/hu-instagram", { recursive: true });
    await fs.writeFile("generated-artifacts/hu-instagram/release.json",
      JSON.stringify({ url, backup, files: receipt, liveHttpVerified: true }, null, 2));
    console.log("PASS: HU Instagram setting saved; private backups, unchanged other fields, FTPS readback and public HTTP verified.");
  } finally { c.close(); }
}
main().catch(e => {
  console.error("Instagram update failed:", e.code || e.name);
  process.exitCode = 1;
});
