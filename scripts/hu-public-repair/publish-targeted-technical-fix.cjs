"use strict";
const fs = require("node:fs/promises");
const assert = require("node:assert/strict");
const { Readable } = require("node:stream");
const { connect } = require("../hu-cleanup/capture-at-copy.cjs");
const { read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html";
const out = "generated-artifacts/hu-targeted-technical-fix";
const changes = {
  ".htaccess": [
    ["RewriteRule ^regisztracio/mester/?$ /registration.php?country=hu&role=master [R=302,L,QSA]",
      "RewriteRule ^regisztracio/mester/?$ https://www.szakmester.hu/registration.php?country=hu&role=master [R=302,L,QSA]"],
    ["RewriteRule ^regisztracio/munkas/?$ /munkakereso-jelentkezes.php [R=302,L,QSA]",
      "RewriteRule ^regisztracio/munkas/?$ https://www.szakmester.hu/registration.php?country=hu&role=worker [R=302,L,QSA]"],
    ["RewriteRule ^munkaborze/?$ /munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok [R=301,L]",
      "RewriteRule ^munkaborze/?$ https://www.szakmester.hu/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok [R=301,L]"],
  ],
  "index.html": [
    ['<script src="./js/analytics-tracker-v2.js?v=2"></script>',
      '<script src="/js/analytics-tracker-v2.js?v=2"></script>'],
  ],
};
async function main() {
  const payloads = [];
  for (const [file, replacements] of Object.entries(changes)) {
    const before = await fs.readFile(`${out}/before/${file}`);
    const original = before.toString("utf8");
    let text = original;
    const local = await fs.readFile(`artifacts/szakmester/public/${file}`, "utf8");
    for (const [old, next] of replacements) {
      assert.equal(text.split(old).length - 1, 1, `Expected one reviewed source in ${file}`);
      assert.ok(local.includes(next), `Workspace is missing the approved fix in ${file}`);
      text = text.replace(old, next);
    }
    let reversed = text;
    for (const [old, next] of replacements) reversed = reversed.replace(next, old);
    assert.equal(reversed, original, `Unrelated change in ${file}`);
    const after = Buffer.from(text);
    await fs.mkdir(`${out}/after`, { recursive: true });
    await fs.writeFile(`${out}/after/${file}`, after);
    payloads.push({ file, before, after });
  }
  const html = payloads.find(row => row.file === "index.html");
  const css = text => [...text.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>|<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi)].map(m => m[0]);
  assert.deepEqual(css(html.after.toString()), css(html.before.toString()), "CSS markup changed");
  assert.equal((html.after.toString().match(/src="\/js\/analytics-tracker-v2\.js\?v=2"/g) || []).length, 1);
  for (const path of ["/a/b", "/a/b/c", "/a/b/", "/"]) {
    assert.equal(new URL("/js/analytics-tracker-v2.js?v=2", "https://www.szakmester.hu" + path).href,
      "https://www.szakmester.hu/js/analytics-tracker-v2.js?v=2");
  }
  const rules = payloads.find(row => row.file === ".htaccess").after.toString().split("\n")
    .filter(line => /^RewriteRule \^(?:regisztracio\/(?:mester|munkas)|munkaborze)\/\?\$ /.test(line));
  assert.equal(rules.length, 3);
  for (const line of rules) {
    const [, pattern, destination, flags] = line.split(/\s+/);
    assert.equal(new URL(destination).origin, "https://www.szakmester.hu");
    const route = pattern.includes("mester") ? "regisztracio/mester" : pattern.includes("munkas") ? "regisztracio/munkas" : "munkaborze";
    assert.ok(new RegExp(pattern).test(route));
    assert.ok(new RegExp(pattern).test(route + "/"));
    assert.ok(!new RegExp(pattern).test(route + "-other"));
    if (route.startsWith("regisztracio")) {
      assert.ok(flags.includes("QSA"));
      const target = new URL(destination);
      assert.equal(target.searchParams.get("country"), "hu");
      assert.equal(target.searchParams.get("role"), route.endsWith("mester") ? "master" : "worker");
    }
  }
  console.log("PASS exact bounded edits, unchanged CSS, one root-relative tracker, HTTPS routes, correct country/roles and QSA");
  if (!process.argv.includes("--publish")) return;
  const c = await connect();
  const staged = new Set();
  const receipt = { changed: [], protected: ["index.php"], scope: "Only 3 redirect targets and 1 analytics src; no CSS, database, engine or content changes." };
  try {
    const protectedBefore = await fs.readFile(`${out}/before/index.php`);
    assert.equal(sha(await read(c, root + "/index.php")), sha(protectedBefore), "Concurrent PHP entry change");
    for (const row of payloads) assert.equal(sha(await read(c, `${root}/${row.file}`)), sha(row.before), `Concurrent live change: ${row.file}`);
    for (const row of payloads) {
      const target = `${root}/${row.file}`;
      const stage = target + ".technical-fix-stage-" + sha(row.after).slice(0, 12);
      staged.add(stage);
      await c.uploadFrom(Readable.from(row.after), stage);
      assert.equal(sha(await read(c, stage)), sha(row.after), "Staging readback mismatch");
      assert.equal(sha(await read(c, target)), sha(row.before), `Concurrent promotion change: ${row.file}`);
      await c.rename(stage, target);
      staged.delete(stage);
      assert.equal(sha(await read(c, target)), sha(row.after), "Live readback mismatch");
      receipt.changed.push({ file: row.file, before: sha(row.before), after: sha(row.after) });
      await fs.writeFile(out + "/receipt.json", JSON.stringify(receipt, null, 2));
    }
    assert.equal(sha(await read(c, root + "/index.php")), sha(protectedBefore), "PHP entry unexpectedly changed");
  } finally {
    for (const stage of staged) await c.remove(stage).catch(() => {});
    c.close();
  }
  console.log("Verified Loopia publication: .htaccess and index.html only; PHP entry unchanged; no staging files retained");
}
main().catch(error => { console.error("Targeted repair stopped:", error.message); process.exitCode = 1; });
