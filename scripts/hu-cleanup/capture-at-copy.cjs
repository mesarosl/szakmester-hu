"use strict";
// Read-only source/target capture for the owner's unchanged Hungarian AT copy.
const fs = require("node:fs/promises");
const path = require("node:path");
const { connect: baseConnect, read, sha } = require("../daily-tips/remote.cjs");
const { enterPassiveModeIPv4 } = require("../node_modules/basic-ftp");
const OUT = "generated-artifacts/fachmeister-live-copy";
const ROOTS = { hu: "/szakmester.hu/public_html", fach: "/fachmeister.eu/public_html" };
async function connect() {
  const c = await baseConnect();
  c.prepareTransfer = enterPassiveModeIPv4;
  return c;
}
async function get(site, file) {
  const c = await connect();
  try {
    const bytes = await read(c, `${ROOTS[site]}/${file}`);
    if (bytes) {
      const dest = `${OUT}/snapshot/${site}/${file}`;
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, bytes, { mode: 0o600 });
    }
    return { site, file, bytes: bytes?.length || 0, sha256: bytes ? sha(bytes) : null };
  } finally { c.close(); }
}
async function main() {
  const items = [
    ["hu", "index.php"], ["hu", "index.html"], ["hu", ".htaccess"],
    ["fach", "index.php"], ["fach", "index.html"], ["fach", ".htaccess"],
    ["fach", "at/index.html"], ["fach", "at/index.php"], ["fach", "at/.htaccess"],
    ["fach", "de/index.html"],
  ];
  const result = [];
  let cursor = 0;
  await Promise.all([0, 1, 2].map(async () => {
    while (cursor < items.length) {
      const row = await get(...items[cursor++]);
      result.push(row);
      console.log(JSON.stringify(row));
    }
  }));
  await fs.writeFile(`${OUT}/entry-baseline.json`, JSON.stringify(result, null, 2));
  for (const site of ["hu", "fach"]) {
    const html = await fs.readFile(`${OUT}/snapshot/${site}/index.html`, "utf8");
    console.log(site, "public entry resources", [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
      .map(m => m[1]).filter(s => !s.includes("XXXXXXXX") && /\.(?:js|css)(?:\?|$)/.test(s)));
  }
}
if (require.main === module) main().catch(e => {
  console.error("Read-only capture failed:", e.code || e.message);
  process.exitCode = 1;
});
module.exports = { OUT, ROOTS, connect, get };
