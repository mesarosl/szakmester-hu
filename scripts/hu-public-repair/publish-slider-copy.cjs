"use strict";
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const assert = require("node:assert/strict");
const ftp = require("../node_modules/basic-ftp");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html/";
const out = "generated-artifacts/hu-slider";
const placement = process.argv.includes("--placement");
const names = placement ? ["js/banner-studio-live.js", "js/hu-approved-copy.js", "php/hu-approved-copy.php"] : ["data/home-hero-defaults.json", "data/approved-site-copy.json",
  "css/hu-approved-copy.css", "js/online-market-identity.js", "js/hu-approved-copy.js",
  "php/hu-approved-copy.php"];
async function main() {
  if (!process.argv.includes("--live")) throw Error("Explicit --live required");
  const c = await connect();
  c.prepareTransfer = ftp.enterPassiveModeIPv4;
  const stamp = new Date().toISOString().replace(/\D/g, "");
  const backup = "/szakmester.hu/private-data/slider-copy-backups/" + stamp;
  const receipt = [];
  try {
    const plans = [];
    for (const name of names) {
      const before = await fs.readFile(out + (placement ? "/placement-baseline/" : "/baseline/") + name);
      const next = await fs.readFile("artifacts/szakmester/public/" + name);
      assert.equal(sha(await read(c, root + name)), sha(before), "Concurrent live change: " + name);
      plans.push({ name, before, next });
    }
    // The reviewed live hero has no owner overrides; do not silently overwrite any.
    const configBefore = await fs.readFile(out + "/baseline/admin-data/site-config.json");
    assert.equal(sha(await read(c, root + "admin-data/site-config.json")), sha(configBefore));
    assert.equal(JSON.parse(configBefore).homeHero, undefined);
    await c.ensureDir(backup);
    for (const p of plans) {
      const dest = backup + "/" + p.name.replaceAll("/", "_");
      await c.uploadFrom(Readable.from(p.before), dest);
      assert.equal(sha(await read(c, dest)), sha(p.before), "Backup readback");
    }
    for (const p of plans) {
      const stage = root + p.name + ".slider-stage";
      try {
        await c.uploadFrom(Readable.from(p.next), stage);
        assert.equal(sha(await read(c, stage)), sha(p.next), "Stage readback");
        assert.equal(sha(await read(c, root + p.name)), sha(p.before), "Concurrent target change");
        await c.rename(stage, root + p.name);
        assert.equal(sha(await read(c, root + p.name)), sha(p.next), "Target readback");
        receipt.push({ name: p.name, before: sha(p.before), after: sha(p.next) });
        await fs.writeFile(out + (placement ? "/placement-release.json" : "/release.json"), JSON.stringify({ backup, files: receipt,
          scope: "HU homepage slider copy and SEO only; existing master ads, seekers, accounts, categories and admin settings preserved" }, null, 2));
      } finally { await c.remove(stage).catch(() => {}); }
    }
    assert.equal(sha(await read(c, root + "admin-data/site-config.json")), sha(configBefore));
    console.log("PASS: "+plans.length+" targeted files, verified private backups and readback; admin data untouched.");
  } finally { c.close(); }
}
main().catch(e => {
  console.error("Slider release stopped:", e.name, e.code || "");
  process.exitCode = 1;
});
