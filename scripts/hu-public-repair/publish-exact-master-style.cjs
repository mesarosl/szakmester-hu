"use strict";
const fs = require("node:fs/promises"), path = require("node:path");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html", out = "generated-artifacts/master-exact-style";
async function save(name, bytes) {
  const file = path.join(out, name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, bytes);
}
(async () => {
  const entries = [];
  for (const name of ["js/hu-public-repair.js", "css/hu-public-repair.css"]) {
    const before = await fs.readFile(path.join(out, "before", name));
    const after = await fs.readFile("artifacts/szakmester/public/" + name);
    if (name.endsWith(".js")) execFileSync("node", ["--check"], { input: after });
    entries.push({ name, before, after });
  }
  const version = "master-exact-" + sha(Buffer.concat(entries.map(e => e.after))).slice(0, 12);
  const client = await connect();
  try {
    for (const name of ["index.php", "index.html", "php/live-catalog-bootstrap.php"]) {
      const before = await read(client, root + "/" + name);
      if (!before) throw Error("Missing live entry point: " + name);
      await save("before/" + name, before);
      let text = before.toString();
      if (name.endsWith("live-catalog-bootstrap.php")) {
        const start = "    /* HU_EXACT_MASTER_STYLE */", end = "    /* END_HU_EXACT_MASTER_STYLE */";
        const block = start + "\n    $html=preg_replace('~hu-public-repair\\.(js|css)(?:\\?[^\"\\'<>\\s]*)?~','hu-public-repair.$1?v=" + version + "',$html);\n" + end + "\n";
        const a = text.indexOf(start), b = text.indexOf(end);
        if (a >= 0) {
          if (b < a) throw Error("Invalid master-style output block");
          text = text.slice(0, a) + block + text.slice(b + end.length).replace(/^\r?\n/, "");
        } else {
          const anchor = "    $end=stripos($html,'</head>');";
          if (!text.includes(anchor)) throw Error("Unknown HTML output callback");
          text = text.replace(anchor, block + anchor);
        }
      } else {
        text = text.replace(/hu-public-repair\.(js|css)(?:\?[^"'<> \t\r\n]*)?/g, "hu-public-repair.$1?v=" + version);
      }
      const after = Buffer.from(text);
      if (name.endsWith(".php")) execFileSync("php", ["-l"], { input: after });
      entries.push({ name, before, after });
    }
    for (const e of entries) {
      if (!(await read(client, root + "/" + e.name))?.equals(e.before)) throw Error("Concurrent change: " + e.name);
      await save("after/" + e.name, e.after);
    }
    for (const e of entries) {
      if (e.before.equals(e.after)) continue;
      if (!(await read(client, root + "/" + e.name))?.equals(e.before)) throw Error("Concurrent change: " + e.name);
      const stage = root + "/" + e.name + ".exact-style-stage";
      try {
        await client.uploadFrom(Readable.from(e.after), stage);
        if (!(await read(client, stage))?.equals(e.after)) throw Error("Stage mismatch: " + e.name);
        await client.rename(stage, root + "/" + e.name);
        if (!(await read(client, root + "/" + e.name))?.equals(e.after)) throw Error("Readback mismatch: " + e.name);
      } finally { await client.remove(stage).catch(() => {}); }
    }
    await save("release.json", JSON.stringify({ version, files: entries.map(e => ({ name: e.name, sha: sha(e.after) })) }, null, 2));
    console.log("Published HU exact supplied master-card/modal styles; original handlers, managed data and prior output versions preserved.");
  } finally { client.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
