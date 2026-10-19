"use strict";
// HU-only, guarded asset release. Never writes managed pricing or account data.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html";
const out = "generated-artifacts/hu-packages-current";
const assets = [
  "js/package-modern.js", "css/package-modern.css",
  "js/package-panels.js", "js/hu-approved-package-prices.js",
  "js/network-ad-slider.js",
];
async function save(name, bytes) {
  const file = path.join(out, name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, bytes);
}
function versionHtml(html, versions) {
  for (const [name, version] of Object.entries(versions)) {
    const escaped = name.split("/").pop().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    html = html.replace(new RegExp(escaped + "(?:\\?[^\"'<>\\s]*)?", "g"), name.split("/").pop() + "?v=" + version);
  }
  return html;
}
(async () => {
  const entries = [], versions = {};
  const previous = await fs.readFile(path.join(out, "release.json"), "utf8")
    .then(JSON.parse).catch(error => { if (error.code === "ENOENT") return null; throw error; });
  for (const name of assets) {
    const before = await fs.readFile(path.join(out, "before", name));
    const after = await fs.readFile("artifacts/szakmester/public/" + name);
    if (name.endsWith(".js")) execFileSync("node", ["--check"], { input: after });
    versions[name] = "hu-offers-" + sha(after).slice(0, 12);
    entries.push({ name, before, after });
  }
  const client = await connect();
  try {
    if (process.argv.includes("--approved-details")) {
      if (await read(client, root + "/admin-data/pricing.json")) throw Error("New admin-managed pricing override: inspect before publication");
      const before = await fs.readFile("generated-artifacts/hu-package-details/pricing-before.json");
      const after = await fs.readFile("artifacts/szakmester/public/data/pricing-default.json");
      const pricing = JSON.parse(after);
      if (pricing.plans.length !== 3 || pricing.plans.some(plan => plan.features.length < 10)) throw Error("Incomplete approved package details");
      entries.push({ name: "data/pricing-default.json", before, after });
    }
    for (const entry of entries) {
      const current = await read(client, root + "/" + entry.name);
      const receipt = previous?.files?.find(file => file.name === entry.name);
      if (current && receipt && sha(current) === receipt.sha) entry.before = current;
    }
    for (const name of ["index.html", "index.php", "php/live-catalog-bootstrap.php"]) {
      const before = await read(client, root + "/" + name);
      if (!before) throw Error("Missing live entry point: " + name);
      await save("before/" + name, before);
      let text = before.toString();
      if (name.endsWith("live-catalog-bootstrap.php")) {
        const begin = "    /* HU_PACKAGE_OFFER_VERSIONS */";
        const finish = "    /* END_HU_PACKAGE_OFFER_VERSIONS */";
        const block = begin + "\n" + Object.entries(versions).map(([file, version]) => {
          const basename = file.split("/").pop();
          const pattern = basename.replace(/\./g, "\\.");
          return "    $html=preg_replace('~" + pattern + "(?:\\?[^\"\\'< >\\s]*)?~','" + basename + "?v=" + version + "',$html);";
        }).join("\n") + "\n" + finish + "\n";
        const start = text.indexOf(begin), end = text.indexOf(finish);
        if (start >= 0) {
          if (end < start) throw Error("Invalid existing package version block");
          text = text.slice(0, start) + block + text.slice(end + finish.length).replace(/^\r?\n/, "");
        } else {
          const anchor = "    $end=stripos($html,'</head>');";
          if (!text.includes(anchor)) throw Error("Unknown HTML output callback");
          text = text.replace(anchor, block + anchor);
        }
      } else text = versionHtml(text, versions);
      const after = Buffer.from(text);
      if (name.endsWith(".php")) execFileSync("php", ["-l"], { input: after });
      entries.push({ name, before, after });
    }
    for (const entry of entries) {
      const live = await read(client, root + "/" + entry.name);
      if (!live?.equals(entry.before) && !live?.equals(entry.after)) throw Error("Concurrent live change: " + entry.name);
      await save("after/" + entry.name, entry.after);
    }
    for (const entry of entries) {
      const live = await read(client, root + "/" + entry.name);
      if (live?.equals(entry.after)) continue;
      if (!live?.equals(entry.before)) throw Error("Concurrent live change: " + entry.name);
      const stage = root + "/" + entry.name + ".hu-offers-stage";
      try {
        await client.uploadFrom(Readable.from(entry.after), stage);
        if (!(await read(client, stage))?.equals(entry.after)) throw Error("Stage mismatch");
        await client.rename(stage, root + "/" + entry.name);
        if (!(await read(client, root + "/" + entry.name))?.equals(entry.after)) throw Error("Readback mismatch");
      } finally { await client.remove(stage).catch(() => {}); }
    }
    await save("release.json", JSON.stringify({
      scope: "HU three offers and six-month Profi trial information",
      versions, files: entries.map(e => ({ name: e.name, sha: sha(e.after) })),
    }, null, 2));
    console.log("HU offer assets and actual PHP/HTML loaders published and readback verified. Managed data untouched.");
  } finally { client.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
