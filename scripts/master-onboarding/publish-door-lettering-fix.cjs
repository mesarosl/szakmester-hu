"use strict";
// Surgical release: do not publish unrelated in-progress account/data adapters.
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const base = "/szakmester.hu/public_html/latvanytervek/mester-fiok-zene-20261015/";
const output = "generated-artifacts/master-account-preview-v2/";
const sandbox = "artifacts/mockup-sandbox/public/reviews/master-account/";
(async () => {
  const template = await fs.readFile("scripts/master-onboarding/imported-door-templates.js");
  if (template.includes(Buffer.from("drawArrow"))) throw Error("Arrow must be absent.");
  const client = await connect();
  try {
    const updates = [["print/imported-door-templates.js", template]];
    for (const file of ["print/latvanyterv.html", "fiok-attekintes.html"]) {
      const previous = await read(client, base + file);
      if (!previous) throw Error("Missing review entry: " + file);
      const html = previous.toString();
      const changed = html.replace(/src="(\.\/(?:print\/)?imported-door-templates\.js)(?:\?[^"]*)?"/g, 'src="$1?v=readable-no-arrow"');
      if (!changed.includes("imported-door-templates.js?v=readable-no-arrow")) throw Error("Missing template import: " + file);
      updates.push([file, Buffer.from(changed), previous]);
    }
    for (const [file, bytes, previous] of updates) {
      if (previous && sha(await read(client, base + file)) !== sha(previous)) throw Error("Concurrent review edit: " + file);
      await client.uploadFrom(Readable.from(bytes), base + file);
      if (sha(await read(client, base + file)) !== sha(bytes)) throw Error("Release mismatch: " + file);
      await fs.writeFile(output + file, bytes);
      await fs.writeFile(sandbox + file, bytes);
      console.log("Verified: " + file);
    }
  } finally { client.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
