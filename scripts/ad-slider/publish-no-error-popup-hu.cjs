"use strict";
const fs = require("node:fs/promises"), path = require("node:path");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html", out = "generated-artifacts/no-ad-popup";
async function save(name, bytes) {
  const file = path.join(out, name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, bytes);
}
(async () => {
  const after = await fs.readFile("artifacts/szakmester/public/js/banner-studio-live.js");
  execFileSync("node", ["--check"], { input: after });
  const before = await fs.readFile(out + "/banner-before.js");
  // A divergent live module must not be replaced with a stale local copy.
  const old = before.toString(), updated = after.toString();
  const a = old.indexOf("  function showError(message) {"), b = old.indexOf("  async function fetchBanners()", a);
  const c = updated.indexOf("  function clearError() {"), d = updated.indexOf("  async function fetchBanners()", c);
  if (a < 0 || b < a || c < 0 || d < c) throw Error("Unknown popup function boundary");
  let expected = old.slice(0, a) + updated.slice(c, d) + old.slice(b);
  expected = expected.replace("  let errorPanel = null;\n", "")
    .replace('      const reason = error instanceof Error ? error.message : "ismeretlen hiba";\n      showError("A hirdetések most nem tölthetők be (" + reason + "). A meglévő hirdetések változatlanok maradnak.");',
      '      clearError();\n      // Optional advertisements must never produce a popup or a fatal page error.\n      // Keep previously loaded banners; the existing timer/focus handlers retry.\n      console.warn("Advertisement list temporarily unavailable; retry remains enabled:", error?.message || "network failure");')
    .replace("    if (!document.documentElement) return;\n", "    if (!document.documentElement) return;\n    clearError();\n");
  if (expected !== updated) throw Error("Live/local differences beyond the requested popup removal");
  const version = "no-popup-" + sha(after).slice(0, 12);
  const entries = [{ name: "js/banner-studio-live.js", before, after }];
  const client = await connect();
  try {
    for (const name of ["index.html", "index.php", "php/live-catalog-bootstrap.php"]) {
      const before = await read(client, root + "/" + name);
      if (!before) throw Error("Missing live " + name);
      let text = before.toString();
      if (name.endsWith("live-catalog-bootstrap.php")) {
        const block = "    /* HU_BANNER_NO_ERROR_POPUP */\n    $html=preg_replace('~banner-studio-live\\.js(?:\\?[^\"\\'<>\\s]*)?~','banner-studio-live.js?v=" + version + "',$html);\n";
        const anchor = "    $end=stripos($html,'</head>');";
        if (text.includes("/* HU_BANNER_NO_ERROR_POPUP */") || !text.includes(anchor)) throw Error("Unexpected popup loader version state");
        text = text.replace(anchor, block + anchor);
      } else text = text.replace(/banner-studio-live\.js(?:\?[^"'<> \t\r\n]*)?/g, "banner-studio-live.js?v=" + version);
      const after = Buffer.from(text);
      if (name.endsWith(".php")) execFileSync("php", ["-l"], { input: after });
      entries.push({ name, before, after });
    }
    for (const e of entries) {
      if (!(await read(client, root + "/" + e.name))?.equals(e.before)) throw Error("Concurrent live change: " + e.name);
      await save("before/" + e.name, e.before);
      await save("after/" + e.name, e.after);
    }
    for (const e of entries) {
      if (e.before.equals(e.after)) continue;
      if (!(await read(client, root + "/" + e.name))?.equals(e.before)) throw Error("Concurrent live change: " + e.name);
      const stage = root + "/" + e.name + ".no-popup-stage";
      try {
        await client.uploadFrom(Readable.from(e.after), stage);
        if (!(await read(client, stage))?.equals(e.after)) throw Error("Stage mismatch");
        await client.rename(stage, root + "/" + e.name);
        if (!(await read(client, root + "/" + e.name))?.equals(e.after)) throw Error("Readback mismatch");
      } finally { await client.remove(stage).catch(() => {}); }
    }
    await save("release.json", JSON.stringify({ version, files: entries.map(e => ({ name: e.name, sha: sha(e.after) })) }, null, 2));
    console.log("HU advertisement-error popup constructor removed; actual PHP and HTML entry points cache-busted and readback verified.");
  } finally { client.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
