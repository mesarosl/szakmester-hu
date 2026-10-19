"use strict";
const fs = require("node:fs/promises"), path = require("node:path");
const { Readable } = require("node:stream"), { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html", out = "generated-artifacts/hu-residential-insurance";
async function save(name, data) {
  const file = path.join(out, name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
}
(async () => {
  const name = "js/hu-insurance-residential.js";
  const after = await fs.readFile("artifacts/szakmester/public/" + name);
  execFileSync("node", ["--check"], { input: after });
  const version = "residential-" + sha(after).slice(0, 12);
  const source = after.toString();
  const title = JSON.parse(source.match(/const title = ("[^"]*");/)[1]);
  const introduction = JSON.parse(source.match(/const introduction = ("[^"]*");/)[1]);
  const tag = '<script defer src="/js/hu-insurance-residential.js?v=' + version + '"></script>';
  const c = await connect();
  try {
    const entries = [{ name, before: await read(c, root + "/" + name), after }];
    for (const name of ["php/live-catalog-bootstrap.php", "index.html", "data/site-settings.json"]) {
      const before = await read(c, root + "/" + name);
      if (!before) throw Error("Missing live " + name);
      let text = before.toString();
      if (name.endsWith(".json")) {
        const settings = JSON.parse(text);
        settings.insurance_title = title;
        settings.insurance_description = introduction;
        text = JSON.stringify(settings, null, 2) + "\n";
      } else if (name.endsWith(".php")) {
        const start = "    /* HU_RESIDENTIAL_INSURANCE */", end = "    /* END_HU_RESIDENTIAL_INSURANCE */";
        const block = start + "\n    $html=preg_replace('~hu-insurance-residential\\.js(?:\\?[^\"\\'<>\\s]*)?~','hu-insurance-residential.js?v=" + version + "',$html);\n    if(!str_contains($html,'hu-insurance-residential.js')){\n        $insuranceEnd=stripos($html,'</head>');\n        if($insuranceEnd!==false)$html=substr_replace($html,'" + tag + "' . \"\\n\",$insuranceEnd,0);\n    }\n" + end + "\n";
        const a = text.indexOf(start), b = text.indexOf(end);
        if (a >= 0) {
          if (b < a) throw Error("Invalid existing insurance block");
          text = text.slice(0, a) + block + text.slice(b + end.length).replace(/^\r?\n/, "");
        } else {
          const anchor = "    $end=stripos($html,'</head>');";
          if (!text.includes(anchor)) throw Error("Unknown actual HTML output callback");
          text = text.replace(anchor, block + anchor);
        }
        execFileSync("php", ["-l"], { input: text });
      } else if (text.includes("hu-insurance-residential.js")) {
        text = text.replace(/hu-insurance-residential\.js(?:\?[^"'<> \t\r\n]*)?/g, "hu-insurance-residential.js?v=" + version);
      } else {
        if (!text.includes("</head>")) throw Error("Missing actual HTML head");
        text = text.replace("</head>", tag + "\n</head>");
      }
      entries.push({ name, before, after: Buffer.from(text) });
    }
    for (const e of entries) {
      const live = await read(c, root + "/" + e.name);
      if (e.before ? !live?.equals(e.before) : live !== null) throw Error("Concurrent live change " + e.name);
      if (e.before) await save("before/" + e.name, e.before);
      await save("after/" + e.name, e.after);
    }
    for (const e of entries) {
      if (e.before?.equals(e.after)) continue;
      const live = await read(c, root + "/" + e.name);
      if (e.before ? !live?.equals(e.before) : live !== null) throw Error("Concurrent live change " + e.name);
      const stage = root + "/" + e.name + ".residential-stage";
      try {
        await c.uploadFrom(Readable.from(e.after), stage);
        if (!(await read(c, stage))?.equals(e.after)) throw Error("Stage mismatch");
        await c.rename(stage, root + "/" + e.name);
        if (!(await read(c, root + "/" + e.name))?.equals(e.after)) throw Error("Readback mismatch");
      } finally { await c.remove(stage).catch(() => {}); }
    }
    await save("release.json", JSON.stringify({ version, files: entries.map(e => ({ name: e.name, sha: sha(e.after) })) }, null, 2));
    console.log("Published HU residential insurance copy with independent initialization. Existing bootstrap releases, forms and recipients preserved.");
  } finally { c.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
