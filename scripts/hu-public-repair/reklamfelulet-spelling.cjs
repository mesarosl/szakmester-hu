"use strict";
// Spelling-only release: transform current live bytes, never overwrite with a local build.
const fs = require("node:fs/promises");
const path = require("node:path");
const assert = require("node:assert/strict");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html";
const out = "generated-artifacts/reklamfelulet-spelling";
const names = ["js/paid-ads.js", "js/network-ad-slider.js", "css/ad-slider-trial.css", "admin/ad-surface-admin.php", "data/section-review.json"];
async function save(name, bytes) {
  const target = path.join(out, name);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, bytes);
}
(async () => {
  const client = await connect();
  const records = [];
  try {
    const changes = [];
    for (const name of names) {
      const before = await read(client, root + "/" + name);
      assert(before, "Missing live file: " + name);
      const source = before.toString("utf8");
      const after = Buffer.from(name.endsWith(".json")
        ? source.replace(/("title"\s*:\s*")Reklám felület/g, "$1Reklámfelület")
        : source.replace(/reklám[ \t]+felület/gi, (s) =>
          s[0] === "R" ? "Reklámfelület" : "reklámfelület"));
      await save("before/" + name, before);
      await save("after/" + name, after);
      if (name.endsWith(".js")) execFileSync(process.execPath, ["--check"], { input: after });
      if (name.endsWith(".php")) execFileSync("php", ["-l"], { input: after });
      changes.push({ name, before, after });
    }
    for (const { name, before, after } of changes) {
      assert((await read(client, root + "/" + name)).equals(before), "Concurrent edit: " + name);
      if (!before.equals(after)) {
        const stage = root + "/" + name + ".spelling-stage";
        assert.equal(await read(client, stage), null);
        try {
          await client.uploadFrom(Readable.from(after), stage);
          assert((await read(client, stage)).equals(after));
          await client.rename(stage, root + "/" + name);
        } finally { await client.remove(stage).catch(() => {}); }
      }
      assert((await read(client, root + "/" + name)).equals(after));
      if (!name.endsWith(".php")) {
        const response = await fetch("https://www.szakmester.hu/" + name + "?spelling=20261115", { signal: AbortSignal.timeout(30000) });
        assert.equal(response.status, 200);
        assert.equal(sha(Buffer.from(await response.arrayBuffer())), sha(after));
      }
      records.push({ name, before: sha(before), after: sha(after), changed: !before.equals(after) });
      console.log("Verified", name);
    }
    await save("receipt.json", JSON.stringify(records, null, 2));
  } finally { client.close(); }
})().catch(e => { console.error(e.message); process.exitCode = 1; });
